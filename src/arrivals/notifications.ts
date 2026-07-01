// Thin wrapper over the browser Notification API for arrival proximity alerts.
//
// This is the in-browser, foreground path. True background push (waking a
// closed device when an arrival is 15/5 min out, per the plan) needs a service
// worker + Web Push, which arrives with the PWA work in Phase 1 — the hook that
// calls these helpers is already structured to drive that later.

export type PermissionState = NotificationPermission | 'unsupported'

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function notificationPermission(): PermissionState {
  return notificationsSupported() ? Notification.permission : 'unsupported'
}

/** Ask the user to allow notifications. Must be called from a user gesture. */
export async function requestNotificationPermission(): Promise<PermissionState> {
  if (!notificationsSupported()) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission
  }
}

/** Show a system notification if — and only if — permission was granted. */
export function showBrowserNotification(title: string, body: string): void {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  try {
    new Notification(title, { body, icon: '/favicon.svg' })
  } catch {
    // Some browsers only allow notifications from a service worker; the in-app
    // banner still covers the user, so a failure here is non-fatal.
  }
}
