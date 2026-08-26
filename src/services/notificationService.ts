import { NotificationMode, PrayerName, UserSettings } from '../types';
import { playAdhan, playBeepChime } from './audioService';

export interface WorkManagerTask {
  id: string;
  prayerName: PrayerName;
  scheduledTime: Date;
  mode: NotificationMode;
  isPreReminder: boolean;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'CANCELLED';
  tag: string;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    const perm = await Notification.requestPermission();
    return perm;
  } catch {
    return 'denied';
  }
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermissionStatus(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

/**
 * Trigger an actual notification and sound alert
 */
export function triggerPrayerAlert(
  prayerName: PrayerName,
  arabicName: string,
  mode: NotificationMode,
  settings: UserSettings,
  isPreReminder: boolean = false
): void {
  const title = isPreReminder
    ? `⏳ Upcoming: ${prayerName} in ${settings.prePrayerReminderMinutes} min`
    : `🕌 Time for ${prayerName} (${arabicName})`;

  const body = isPreReminder
    ? `Prepare for ${prayerName} prayer. Wudu & preparation time.`
    : `“Indeed, prayer has been decreed upon the believers a decree of specified times.” (Quran 4:103)`;

  // Show HTML5 Notification if permitted
  if (isNotificationSupported() && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: 'https://cdn-icons-png.flaticon.com/512/3233/3233497.png',
        badge: 'https://cdn-icons-png.flaticon.com/512/3233/3233497.png',
        tag: `sajdah-${prayerName.toLowerCase()}-${Date.now()}`,
        requireInteraction: mode === 'adhan',
      });
    } catch {}
  }

  // Play audio according to mode
  if (mode === 'adhan' && !isPreReminder) {
    playAdhan(settings.adhanVoice);
  } else if (mode === 'beep' || isPreReminder) {
    playBeepChime();
  }
}

/**
 * Generate simulated Android WorkManager tasks for today's prayer schedule
 */
export function generateWorkManagerQueue(
  prayerTimes: { name: PrayerName; time: Date; notificationMode: NotificationMode }[],
  settings: UserSettings
): WorkManagerTask[] {
  const tasks: WorkManagerTask[] = [];
  const now = new Date();

  prayerTimes.forEach((p) => {
    // 1. Pre-prayer reminder task if enabled
    if (settings.prePrayerReminderMinutes > 0 && p.notificationMode !== 'silent') {
      const preTime = new Date(p.time.getTime() - settings.prePrayerReminderMinutes * 60000);
      tasks.push({
        id: `wm-pre-${p.name.toLowerCase()}`,
        prayerName: p.name,
        scheduledTime: preTime,
        mode: 'beep',
        isPreReminder: true,
        status: preTime < now ? 'COMPLETED' : 'PENDING',
        tag: `androidx.work.PeriodicWorkRequest:${p.name}_PreAlarm`,
      });
    }

    // 2. Exact Salah Time task
    tasks.push({
      id: `wm-exact-${p.name.toLowerCase()}`,
      prayerName: p.name,
      scheduledTime: p.time,
      mode: p.notificationMode,
      isPreReminder: false,
      status: p.time < now ? 'COMPLETED' : 'PENDING',
      tag: `androidx.work.OneTimeWorkRequest:${p.name}_AdhanWorker`,
    });
  });

  return tasks.sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());
}
