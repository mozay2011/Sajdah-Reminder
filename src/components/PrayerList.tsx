import React from 'react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX, Bell, Check, Sun, Moon, Sparkles, SlidersHorizontal } from 'lucide-react';
import { NotificationMode, PrayerName, PrayerTimeItem } from '../types';

interface PrayerListProps {
  items: PrayerTimeItem[];
  sunnahTimes: { midnight: Date; lastThird: Date };
  prayedRecord: Partial<Record<PrayerName, boolean>>;
  onTogglePrayed: (prayer: PrayerName) => void;
  onUpdateNotificationMode: (prayer: PrayerName, mode: NotificationMode) => void;
  onOpenSettings?: () => void;
}

export const PrayerList: React.FC<PrayerListProps> = ({
  items,
  sunnahTimes,
  prayedRecord,
  onTogglePrayed,
  onUpdateNotificationMode,
  onOpenSettings,
}) => {
  const triggerConfetti = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { x, y },
      colors: ['#E2B858', '#F3D079', '#1B5E43', '#FFFFFF'],
      ticks: 150,
    });
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 sm:p-8 flex flex-col shadow-inner space-y-5">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-[#d4af37] text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2">
          <Moon className="w-4 h-4 text-[#d4af37]" />
          <span>Daily Salah Schedule</span>
        </h3>
        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 text-[11px] text-[#d4af37] hover:text-[#b8860b] uppercase tracking-wider font-semibold transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Adjust Offsets</span>
          </button>
        )}
      </div>

      <div className="space-y-3 flex-1">
        {items.map((item) => {
          const isPrayed = Boolean(prayedRecord[item.id]);
          const offset = item.minuteAdjustment || 0;

          return (
            <div
              key={item.id}
              id={`prayer-card-${item.id.toLowerCase()}`}
              className={`flex items-center justify-between p-4 sm:p-5 rounded-2xl transition-all duration-300 border ${
                item.isNext
                  ? 'bg-[#d4af37]/10 border-[#d4af37]/40 shadow-lg scale-[1.01] text-[#d4af37]'
                  : isPrayed
                  ? 'bg-white/5 border-white/5 opacity-75'
                  : 'bg-white/5 border-white/5 hover:border-white/15'
              }`}
            >
              {/* Left: Checkbox & Names */}
              <div className="flex items-center gap-3 sm:gap-4">
                {!item.isSunnahOrOptional ? (
                  <button
                    id={`pray-check-${item.id.toLowerCase()}`}
                    onClick={(e) => {
                      onTogglePrayed(item.id);
                      if (!isPrayed) triggerConfetti(e);
                    }}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                      isPrayed
                        ? 'bg-[#d4af37] border-[#d4af37] text-[#041e19] shadow-md shadow-[#d4af37]/20 font-bold'
                        : item.isNext
                        ? 'border-[#d4af37]/60 bg-[#041e19] text-transparent hover:border-[#d4af37]'
                        : 'border-white/20 bg-black/20 text-transparent hover:border-white/40'
                    }`}
                    title={isPrayed ? 'Mark as not prayed' : 'Mark as prayed'}
                  >
                    <Check className={`w-4 h-4 stroke-[3] ${isPrayed ? 'block' : 'hidden'}`} />
                  </button>
                ) : (
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center bg-white/5 text-[#d4af37]/80 border border-white/10">
                    <Sun className="w-4 h-4" />
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-base sm:text-lg font-medium tracking-tight ${
                        item.isNext
                          ? 'text-[#d4af37] font-bold'
                          : isPrayed
                          ? 'text-emerald-100/60 line-through decoration-[#d4af37]/50'
                          : 'text-[#e5e7eb]'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="font-arabic text-sm sm:text-base text-[#d4af37] font-medium">
                      {item.arabicName}
                    </span>
                    {item.isNext && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#d4af37] text-[#041e19] tracking-wider uppercase">
                        <Sparkles className="w-2.5 h-2.5" />
                        Next
                      </span>
                    )}
                    {offset !== 0 && (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-white/10 text-emerald-300">
                        {offset > 0 ? `+${offset}m` : `${offset}m`}
                      </span>
                    )}
                  </div>
                  {item.isSunnahOrOptional && (
                    <span className="text-[10px] text-emerald-400/50 uppercase tracking-wider">Sunnah / Ishraq time</span>
                  )}
                </div>
              </div>

              {/* Right: Formatted Time & Notification Badge Controls */}
              <div className="flex items-center gap-3 sm:gap-5">
                <span
                  className={`font-mono text-lg sm:text-xl font-medium tracking-tight ${
                    item.isNext ? 'text-[#d4af37]' : 'text-emerald-100'
                  }`}
                >
                  {item.formattedTime}
                </span>

                {/* 3-Mode Toggle Badge */}
                {!item.isSunnahOrOptional && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onUpdateNotificationMode(item.id, 'silent')}
                      className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                        item.notificationMode === 'silent'
                          ? 'bg-white/15 border border-white/30 text-white shadow-sm'
                          : 'bg-white/5 text-white/40 hover:text-white/70'
                      }`}
                      title="Silent"
                    >
                      SILENT
                    </button>

                    <button
                      onClick={() => onUpdateNotificationMode(item.id, 'beep')}
                      className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                        item.notificationMode === 'beep'
                          ? 'bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#d4af37]'
                          : 'bg-white/5 text-white/40 hover:text-[#d4af37]'
                      }`}
                      title="Beep Tone"
                    >
                      BEEP
                    </button>

                    <button
                      onClick={() => onUpdateNotificationMode(item.id, 'adhan')}
                      className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                        item.notificationMode === 'adhan'
                          ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                          : 'bg-white/5 text-white/40 hover:text-[#d4af37]'
                      }`}
                      title="Full Adhan"
                    >
                      ADHAN
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sunnah & Qiyam Footer Info */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-400/70 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
          <span>
            <strong>Last Third of Night (Tahajjud):</strong>{' '}
            <span className="font-mono text-emerald-200">
              {sunnahTimes.lastThird
                ? sunnahTimes.lastThird.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '--:--'}
            </span>
          </span>
        </div>
        <div className="text-[11px] text-emerald-400/50 uppercase tracking-wider font-medium">
          Islamic Midnight:{' '}
          <span className="font-mono text-emerald-200">
            {sunnahTimes.midnight
              ? sunnahTimes.midnight.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '--:--'}
          </span>
        </div>
      </div>
    </div>
  );
};
