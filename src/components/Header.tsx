import React from 'react';
import { Compass, MapPin, Moon, Settings, Bell, CheckCircle2 } from 'lucide-react';
import { HijriDateInfo, LocationData } from '../types';

interface HeaderProps {
  location: LocationData;
  hijriDate: HijriDateInfo;
  gregorianDateStr: string;
  onOpenLocation: () => void;
  onOpenSettings: () => void;
  onOpenQibla: () => void;
  onOpenWorkManager: () => void;
  prayedCount: number;
  totalPrayers: number;
}

export const Header: React.FC<HeaderProps> = ({
  location,
  hijriDate,
  gregorianDateStr,
  onOpenLocation,
  onOpenSettings,
  onOpenQibla,
  onOpenWorkManager,
  prayedCount,
  totalPrayers,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#041e19]/95 backdrop-blur-md border-b border-[#d4af37]/15 px-4 py-3.5 sm:px-8 shadow-lg shadow-[#041e19]/80">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* App Title & Spiritual Identity */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#062a22] border border-[#d4af37]/30 flex items-center justify-center shadow-md">
            <Moon className="w-5 h-5 text-[#d4af37] fill-[#d4af37]/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-[#d4af37]">
                Sajdah <span className="text-[#e5e7eb] font-normal">Reminder</span>
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30">
                PRO
              </span>
            </div>
            <p className="text-emerald-400/80 text-xs font-medium uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <span>{location.city}, {location.country}</span>
              <span className="text-emerald-400/40">•</span>
              <span className="text-emerald-400/70">{location.isManual ? 'Custom Coordinates' : 'Automated GPS'}</span>
            </p>
          </div>
        </div>

        {/* Date on Medium+ screens */}
        <div className="hidden md:block text-right">
          <p className="text-base sm:text-lg font-light text-[#e5e7eb]">{hijriDate.formatted}</p>
          <p className="text-emerald-400/60 text-xs font-medium uppercase tracking-wider">{gregorianDateStr}</p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Location Quick Button */}
          <button
            id="header-location-btn"
            onClick={onOpenLocation}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#062a22] hover:bg-[#093a2f] border border-[#d4af37]/20 text-xs text-[#e5e7eb] transition-all group shadow-sm"
            title="Change Location"
          >
            <MapPin className="w-3.5 h-3.5 text-[#d4af37] group-hover:scale-110 transition-transform" />
            <span className="max-w-[90px] sm:max-w-[140px] truncate font-medium">
              {location.city || 'Set Location'}
            </span>
          </button>

          {/* Qibla Quick Button */}
          <button
            id="header-qibla-btn"
            onClick={onOpenQibla}
            className="p-2 sm:p-2.5 rounded-xl bg-[#062a22] hover:bg-[#093a2f] border border-white/10 hover:border-[#d4af37]/40 text-[#d4af37] transition-all shadow-sm"
            title="Qibla Compass"
          >
            <Compass className="w-4 h-4" />
          </button>

          {/* WorkManager Background Tasks Button */}
          <button
            id="header-workmanager-btn"
            onClick={onOpenWorkManager}
            className="p-2 sm:p-2.5 rounded-xl bg-[#062a22] hover:bg-[#093a2f] border border-white/10 hover:border-[#d4af37]/40 text-emerald-400/70 hover:text-[#d4af37] transition-all relative shadow-sm"
            title="Android WorkManager Scheduler"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#d4af37] animate-ping" />
          </button>

          {/* Settings Button */}
          <button
            id="header-settings-btn"
            onClick={onOpenSettings}
            className="p-2 sm:p-2.5 rounded-xl bg-[#062a22] hover:bg-[#093a2f] border border-white/10 hover:border-[#d4af37]/40 text-[#e5e7eb] hover:text-[#d4af37] transition-all shadow-sm"
            title="Calculation & Alert Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Sub-bar for Hijri & Gregorian date + tracker */}
      <div className="max-w-6xl mx-auto mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-emerald-400/70 md:hidden">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>
            Salah Track:{' '}
            <strong className="text-[#e5e7eb]">
              {prayedCount}/{totalPrayers}
            </strong>
          </span>
        </div>
        <div className="text-[11px] text-[#e5e7eb] font-medium">
          {hijriDate.formatted}
        </div>
      </div>
    </header>
  );
};
