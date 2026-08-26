import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Bell, Play, Square, Sparkles, Clock } from 'lucide-react';
import { PrayerTimeItem, UserSettings } from '../types';
import { isAudioAlertPlaying, playAdhan, playBeepChime, stopAudio } from '../services/audioService';

interface NextPrayerHeroProps {
  nextPrayer: PrayerTimeItem | null;
  timeUntilNextSec: number;
  progressPercent: number;
  settings: UserSettings;
  onOpenSettings: () => void;
}

export const NextPrayerHero: React.FC<NextPrayerHeroProps> = ({
  nextPrayer,
  timeUntilNextSec,
  progressPercent,
  settings,
  onOpenSettings,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  // Monitor audio playing state
  useEffect(() => {
    const interval = setInterval(() => {
      setIsPlaying(isAudioAlertPlaying());
    }, 500);
    return () => clearInterval(interval);
  }, []);

  if (!nextPrayer) {
    return (
      <div className="rounded-2xl bg-[#08281D] border border-[#144E39] p-6 text-center text-[#9BB5A9]">
        Calculating upcoming prayer...
      </div>
    );
  }

  // Format seconds into HH:MM:SS
  const hours = Math.floor(timeUntilNextSec / 3600);
  const minutes = Math.floor((timeUntilNextSec % 3600) / 60);
  const seconds = timeUntilNextSec % 60;

  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  const handleTestAudio = async () => {
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
    } else {
      if (nextPrayer.notificationMode === 'adhan') {
        setIsPlaying(true);
        await playAdhan(settings.adhanVoice);
        setIsPlaying(false);
      } else if (nextPrayer.notificationMode === 'beep') {
        setIsPlaying(true);
        await playBeepChime();
        setIsPlaying(false);
      }
    }
  };

  return (
    <div
      id="next-prayer-hero-card"
      className="relative overflow-hidden bg-[#062a22] border border-[#d4af37]/20 rounded-[2rem] p-6 sm:p-10 flex flex-col justify-between shadow-2xl transition-all"
    >
      {/* Subtle gold and emerald lighting auras */}
      <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-[#d4af37]/5 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 sm:w-64 h-48 sm:h-64 bg-emerald-500/5 rounded-full -ml-20 -mb-20 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Side: Upcoming Prayer Info */}
        <div className="flex-1 space-y-2">
          <p className="text-[#d4af37] text-xs font-bold uppercase tracking-[0.3em]">
            Upcoming Prayer
          </p>

          <div className="flex items-baseline gap-4 flex-wrap">
            <h2 className="text-5xl sm:text-7xl font-serif font-light italic tracking-tight text-[#e5e7eb]">
              {nextPrayer.name}
            </h2>
            <span className="font-arabic text-3xl sm:text-4xl text-[#d4af37] font-medium">
              {nextPrayer.arabicName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-emerald-400/70 pt-1">
            <Clock className="w-4 h-4 text-[#d4af37]" />
            <span className="uppercase tracking-wider text-xs">Scheduled At</span>
            <span className="text-[#e5e7eb] font-mono text-base font-semibold">{nextPrayer.formattedTime}</span>
          </div>

          {/* Action pills */}
          <div className="pt-2 flex items-center flex-wrap gap-2.5">
            <button
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#e5e7eb] transition-colors"
            >
              {nextPrayer.notificationMode === 'adhan' && (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Full Adhan Alert</span>
                </>
              )}
              {nextPrayer.notificationMode === 'beep' && (
                <>
                  <Bell className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Beep Tone Alert</span>
                </>
              )}
              {nextPrayer.notificationMode === 'silent' && (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-white/40" />
                  <span>Silent Mode</span>
                </>
              )}
            </button>

            {/* Test Audio Button */}
            {nextPrayer.notificationMode !== 'silent' && (
              <button
                id="test-audio-hero-btn"
                onClick={handleTestAudio}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                  isPlaying
                    ? 'bg-[#d4af37] text-[#041e19] shadow-lg animate-pulse'
                    : 'bg-[#d4af37]/15 hover:bg-[#d4af37]/25 text-[#d4af37] border border-[#d4af37]/30'
                }`}
                title="Preview sound alert"
              >
                {isPlaying ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop Adhan</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Preview Alert</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Professional Polish Countdown & Progress */}
        <div className="bg-white/5 border border-white/10 rounded-[1.5rem] p-5 sm:p-6 min-w-[260px] flex flex-col justify-center shadow-inner">
          <span className="text-[#d4af37] text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
            Remaining Countdown
          </span>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-mono font-medium text-[#d4af37] tracking-tight">
              {pad(hours)}:{pad(minutes)}:{pad(seconds)}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full mt-4 space-y-1.5">
            <div className="w-full h-2 bg-[#041e19] rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 via-[#d4af37] to-[#f4d068] transition-all duration-1000 ease-linear rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-emerald-400/50 uppercase tracking-wider font-medium">
              <span>{Math.round(progressPercent)}% interval elapsed</span>
              <span>Salah in {hours > 0 ? `${hours}h ` : ''}{minutes}m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
