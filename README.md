# BMC React Starter

A React + TypeScript + Vite starter boilerplate with **role-based access control
(RBAC)**, a user **dashboard**, and an **admin dashboard** wired up and ready to
extend.

## Features

- 🔐 **Authentication** — mock login with session persistence in `localStorage`.
- 🛡️ **RBAC** — a central role → permission table drives both route guards and
  component-level rendering.
- 🧭 **Routing** — `react-router-dom` with nested protected routes.
- 📊 **Dashboard** — landing page for any authenticated user, with widgets that
  appear based on the user's permissions.
- ⚙️ **Admin Dashboard** — admin-only area with a user-management table and a
  settings panel.
- 🎨 Light/dark theme via CSS variables, no UI dependency.

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm run lint     # run eslint
```

### Demo logins

The login screen has quick-login buttons. Credentials (`mockUsers.ts`):

| Role          | Email                 | Password  |
| ------------- | --------------------- | --------- |
| Administrator | `admin@example.com`   | `admin`   |
| Manager       | `manager@example.com` | `manager` |
| User          | `user@example.com`    | `user`    |

## How RBAC works

Permissions are the unit of authorization; roles are just bundles of
permissions. The UI checks **permissions**, never roles directly (except for the
admin route), so you can re-map what a role can do in one place.

```
src/auth/
  types.ts          Role, Permission, User types
  permissions.ts    ROLE_PERMISSIONS table  ← edit access here
  mockUsers.ts      stand-in auth backend
  AuthContext.ts    React context shape
  AuthProvider.tsx  provider: login/logout + permission helpers
  useAuth.ts        useAuth() hook
  oidcConfig.ts     OIDC env config + isOidcConfigured()
  oidcClient.ts     PKCE flow + claim → Role mapping  ← edit SSO role mapping here
  pkce.ts           PKCE / random-value helpers
  jwt.ts            ID-token payload decode
```

### Guarding routes

`<ProtectedRoute>` is a layout route that redirects to `/login` when logged out
and to `/unauthorized` when the user lacks the required role/permissions:

```tsx
{/* any authenticated user */}
<Route element={<ProtectedRoute />}>...</Route>

{/* requires a permission */}
<Route element={<ProtectedRoute permissions={['analytics:view']} />}>...</Route>

{/* requires a role */}
<Route element={<ProtectedRoute roles={['admin']} />}>...</Route>
```

### Guarding UI

`<Can>` conditionally renders children based on a permission and/or role:

```tsx
<Can permission="users:manage">
  <button>Delete user</button>
</Can>

<Can roles={['admin', 'manager']} fallback={<span>—</span>}>
  <AdminOnlyWidget />
</Can>
```

You can also read the helpers directly: `const { hasPermission, hasRole } = useAuth()`.

## Single sign-on (OIDC / OAuth2)

SSO is built in and **optional** — it turns on only when configured. Copy
`.env.example` to `.env.local` and set your IdP's issuer and client id:

```bash
VITE_OIDC_ISSUER=https://your-tenant.example.com
VITE_OIDC_CLIENT_ID=your-spa-client-id
```

When these are set, the login screen shows a **Sign in with SSO** button. It
runs a standards-based Authorization Code + PKCE flow (public client, no client
secret, no extra dependencies) against any OIDC-compliant provider — Auth0,
Okta, Keycloak, Entra ID, Google, etc. — discovered via
`/.well-known/openid-configuration`. Register `http://localhost:5173/callback`
as a redirect URI with your provider.

The signed-in user's app **role** is read from an ID-token claim (`roles` by
default; override with `VITE_OIDC_ROLES_CLAIM`) and mapped onto the app's
`Role` union by `mapClaimToRole()` in `src/auth/oidcClient.ts` — edit that to
match your provider's role/group names. Everything else (route guards, `<Can>`)
is unchanged, since RBAC still keys off the user's role.

See `.env.example` for all options (scopes, redirect URIs, logout). The mock
login below remains available for local development regardless.

## Swapping in a real (password) backend

Replace the body of `authenticate()` in `src/auth/mockUsers.ts` (and the
`login`/`logout` calls in `AuthProvider.tsx`) with real API requests. The
`isReady` flag in the auth context exists so you can gate rendering on an async
session-restore (e.g. validating a token) without touching consumers.

## Project structure

```
src/
  auth/         RBAC core (see above)
  components/   ProtectedRoute, Can, Layout
  pages/        Login, Dashboard, Analytics, AdminDashboard, Unauthorized, NotFound
  App.tsx       routing + providers
  main.tsx      entry point
```
