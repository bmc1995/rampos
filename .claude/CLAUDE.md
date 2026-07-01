# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Vite dev server at http://localhost:5173
npm run build    # tsc -b (type-check, project references) then vite build
npm run lint     # eslint over the repo
npm run preview  # serve the production build locally
```

No test framework is configured — `npm run build` (it runs `tsc -b`) is the type-check gate (TypeScript). Demo credentials for manual login testing live in `src/auth/mockUsers.ts` (e.g. `admin@example.com` / `admin`).

## Architecture

Vite + React 19 + TypeScript SPA. The one real subsystem is **role-based access control (RBAC)**; the pages and layout are scaffolding around it.

### RBAC data flow

Permissions — not roles — are the unit of authorization. The chain:

`permissions.ts` (`ROLE_PERMISSIONS` table — single source of truth)
→ `AuthProvider` (holds `user`, derives `hasPermission` / `hasRole`)
→ `useAuth()` (consumer hook)
→ `<ProtectedRoute>` (route guards) and `<Can>` (UI guards)

To change what a role can do, edit `ROLE_PERMISSIONS` in `src/auth/permissions.ts` — no UI code references roles directly except the admin route. Permission strings are typed `<resource>:<action>` in `src/auth/types.ts`; add new ones to that union first so the table and call sites stay type-checked.

### Guard semantics (subtle)

`<ProtectedRoute roles={...} permissions={...}>`:
- `roles` → user must hold **any one** of them (OR, via `.includes`)
- `permissions` → user must hold **all** of them (AND, via `.every`)
- both omitted → only requires authentication

`<Can permission roles>` requires the permission AND (if given) one of the roles, otherwise renders `fallback` (default `null`).

### The `src/auth/` file split is deliberate

One concern is split across files to satisfy `eslint-plugin-react-refresh` (Fast Refresh requires component files to export only components):
- `AuthContext.ts` — `createContext` + the context's TS interface
- `AuthProvider.tsx` — the provider component
- `useAuth.ts` — the consumer hook

Keep these separate. Don't add non-component exports to `.tsx` component files, and don't merge the hook or context back into the provider, or lint / Fast Refresh breaks.

### Two auth paths: mock login + OIDC/OAuth SSO

The mock path is always available; OIDC is layered on top and activates only when configured.

- **Mock**: `mockUsers.ts` `authenticate(email, password)` is the stand-in backend; the session persists to `localStorage` under `bmc.auth.user`.
- **OIDC/OAuth** (`oidcConfig.ts`, `pkce.ts`, `jwt.ts`, `oidcClient.ts`): a hand-rolled Authorization Code + PKCE flow for a public SPA client (no client secret, no runtime deps), using `.well-known` discovery against any compliant IdP. Enabled when `VITE_OIDC_ISSUER` + `VITE_OIDC_CLIENT_ID` are set (`isOidcConfigured()` / `isOidcEnabled` gate the SSO button). Flow: `loginWithOidc()` redirects out → IdP returns to `/callback` (the `<Callback>` page) → `completeOidcLogin()` exchanges the code, validates state/nonce, persists the user.
- The OIDC user's app `Role` comes from an ID-token claim, mapped by `mapClaimToRole()` in `oidcClient.ts` (claim name configurable via `VITE_OIDC_ROLES_CLAIM`). This is the only OIDC-specific spot touching RBAC — everything downstream still keys off `User.role`. Customize the mapping there to match your IdP's role/group names.
- The ID token is decoded **without signature verification** (`jwt.ts`) — safe because it comes straight from the token endpoint over TLS. Verify against JWKS on a backend if your threat model needs it.
- `isReady` in the context is hardcoded `true` but is the seam for async session-restore (e.g. token validation/refresh on load). When wiring that up, gate on it rather than deleting it — guards already wait on it.

### Routing

`App.tsx` is the route map: public routes (`/login`, `/callback`, `/unauthorized`), then a `<ProtectedRoute>` → `<Layout>` shell wrapping authenticated pages, with nested `<ProtectedRoute>` wrappers adding per-route permission/role requirements. `<Layout>` renders the sidebar (nav items in `NAV_ITEMS` self-filter by permission) plus an `<Outlet>`.

## Adding a protected page

1. If it needs a new permission, add it to the `Permission` union in `types.ts` and grant it in `ROLE_PERMISSIONS`.
2. Create the page component in `src/pages/`.
3. Add a `<Route>` in `App.tsx`, wrapping it in `<ProtectedRoute permissions={[...]} />` (or `roles`) to gate it.
4. Add a `NAV_ITEMS` entry in `Layout.tsx` if it needs a sidebar link.
