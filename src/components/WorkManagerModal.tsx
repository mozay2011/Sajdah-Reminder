import React, { useState, useEffect } from 'react';
import { Bell, X, CheckCircle, Clock, ShieldCheck, Play, Radio, AlertTriangle } from 'lucide-react';
import { NotificationMode, PrayerName, UserSettings } from '../types';
import {
  generateWorkManagerQueue,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  triggerPrayerAlert,
  WorkManagerTask,
} from '../services/notificationService';

interface WorkManagerModalProps {
  prayerItems: { id: PrayerName; name: string; arabicName: string; time: Date; notificationMode: NotificationMode }[];
  settings: UserSettings;
  onClose: () => void;
}

export const WorkManagerModal: React.FC<WorkManagerModalProps> = ({
  prayerItems,
  settings,
  onClose,
}) => {
  const [tasks, setTasks] = useState<WorkManagerTask[]>([]);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [testMode, setTestMode] = useState<NotificationMode>('adhan');
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    setPermission(getNotificationPermissionStatus());
    const queue = generateWorkManagerQueue(
      prayerItems.map((p) => ({ name: p.id, time: p.time, notificationMode: p.notificationMode })),
      settings
    );
    setTasks(queue);
  }, [prayerItems, settings]);

  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setPermission(perm);
  };

  const handleTriggerTestNotification = () => {
    triggerPrayerAlert('Asr', 'العصر', testMode, settings, false);
    setTestSent(true);
    setTimeout(() => setTestSent(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#041e19]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div
        id="workmanager-modal"
        className="relative w-full max-w-lg bg-[#062a22] border border-[#d4af37]/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Decorative gold aura */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#d4af37]/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-[#d4af37]/30 flex items-center justify-center">
              <Bell className="w-5 h-5 text-[#d4af37]" />
            </div>
            <div>
              <p className="text-[#d4af37] text-xs font-bold uppercase tracking-[0.25em]">
                Background Service
              </p>
              <h3 className="text-xl font-serif font-light italic text-[#e5e7eb]">
                Android WorkManager Scheduler
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Push Notification Permission Status */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#e5e7eb] flex items-center gap-1.5 uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>System Notification Permission</span>
            </div>
            <div className="text-[11px] text-emerald-400/60 mt-0.5">
              Status:{' '}
              <strong
                className={
                  permission === 'granted'
                    ? 'text-[#d4af37]'
                    : permission === 'denied'
                    ? 'text-rose-400'
                    : 'text-amber-300'
                }
              >
                {permission.toUpperCase()}
              </strong>
            </div>
          </div>

          {permission !== 'granted' && (
            <button
              onClick={handleRequestPermission}
              className="px-3.5 py-2 rounded-xl bg-[#d4af37] text-[#041e19] font-bold text-xs uppercase tracking-wider shadow hover:bg-[#b8860b] transition-all cursor-pointer"
            >
              Grant Permission
            </button>
          )}
        </div>

        {/* Live Test Alert Trigger */}
        <div className="p-4 rounded-2xl bg-[#041e19] border border-white/10 space-y-3">
          <div className="text-xs font-bold text-[#d4af37] flex items-center gap-1.5 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Test Prayer Alert Dispatch</span>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={testMode}
              onChange={(e) => setTestMode(e.target.value as NotificationMode)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[#e5e7eb] text-xs focus:outline-none focus:border-[#d4af37]/60"
            >
              <option value="adhan" className="bg-[#062a22] text-[#e5e7eb]">Full Adhan Sound + Banner</option>
              <option value="beep" className="bg-[#062a22] text-[#e5e7eb]">Gentle Beep Chime + Banner</option>
              <option value="silent" className="bg-[#062a22] text-[#e5e7eb]">Silent Banner Only</option>
            </select>

            <button
              onClick={handleTriggerTestNotification}
              className="px-4 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#b8860b] text-[#041e19] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Fire Alert</span>
            </button>
          </div>

          {testSent && (
            <div className="text-[11px] text-[#d4af37] font-semibold flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Alert dispatched successfully! Audio playing if enabled.</span>
            </div>
          )}
        </div>

        {/* Scheduled Tasks List (WorkManager Queue) */}
        <div className="space-y-2 flex-1 overflow-y-auto pr-1 max-h-[220px]">
          <div className="flex items-center justify-between text-[10px] uppercase font-bold text-emerald-400/50 tracking-wider px-1">
            <span>WorkManager Worker Queue ({tasks.length})</span>
            <span>Trigger Time</span>
          </div>

          {tasks.map((task) => (
            <div
              key={task.id}
              className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs"
            >
              <div className="space-y-0.5">
                <div className="font-semibold text-[#e5e7eb] flex items-center gap-2">
                  <span>
                    {task.isPreReminder ? `⏳ ${task.prayerName} (Pre-Reminder)` : `🕌 ${task.prayerName}`}
                  </span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      task.status === 'COMPLETED'
                        ? 'bg-white/5 text-emerald-400/50'
                        : 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
                <div className="text-[10px] text-emerald-400/50 font-mono truncate max-w-[240px]">
                  {task.tag}
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono text-sm font-medium text-[#d4af37]">
                  {task.scheduledTime.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
                <div className="text-[10px] text-emerald-400/50 uppercase tracking-wider">
                  Mode: <strong className="text-[#e5e7eb]">{task.mode.toUpperCase()}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
