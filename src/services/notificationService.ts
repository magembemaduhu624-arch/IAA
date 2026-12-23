export function isPushSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getPushPermission(): NotificationPermission | 'unsupported' {
  if (!isPushSupported()) return 'unsupported';
  return window.Notification.permission;
}

export async function requestPushPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isPushSupported()) return 'unsupported';
  try {
    return await window.Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  if (!isPushSupported() || window.Notification.permission !== 'granted') return;
  try {
    new window.Notification(title, {
      body,
      tag: `iaa-timetable-${Date.now()}`,
    });
  } catch {
    // Ignore notification restrictions in embedded iframes
  }
}
