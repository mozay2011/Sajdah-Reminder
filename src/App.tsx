import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculatePrayerTimes,
  calculateQibla,
  getHijriDate,
} from './services/prayerService';
import {
  LocationData,
  NotificationMode,
  PrayerName,
  UserSettings,
} from './types';
import { Header } from './components/Header';
import { NextPrayerHero } from './components/NextPrayerHero';
import { PrayerList } from './components/PrayerList';
import { QiblaCompass } from './components/QiblaCompass';
import { LocationSetupModal } from './components/LocationSetupModal';
import { SettingsDrawer } from './components/SettingsDrawer';
import { WorkManagerModal } from './components/WorkManagerModal';
import { DailyDuasAndAyah } from './components/DailyDuasAndAyah';
import { triggerPrayerAlert } from './services/notificationService';
import { PRESET_CITIES } from './data/cities';
import { Compass, Sparkles, Volume2, ShieldCheck, MapPin, Bell, Sliders } from 'lucide-react';

const DEFAULT_SETTINGS: UserSettings = {
  calculationMethod: 'MWL',
  madhab: 'shafi',
  highLatitudeRule: 'twilightAngle',
  adhanVoice: 'makkah',
  prePrayerReminderMinutes: 10,
  timeFormat24h: false,
  hijriOffset: 0,
  vibrateOnAlert: true,
  notifications: {
    Fajr: 'adhan',
    Sunrise: 'silent',
    Dhuhr: 'adhan',
    Asr: 'adhan',
    Maghrib: 'adhan',
    Isha: 'adhan',
    Qiyam: 'beep',
  },
  minuteAdjustments: {
    Fajr: 0,
    Sunrise: 0,
    Dhuhr: 0,
    Asr: 0,
    Maghrib: 0,
    Isha: 0,
    Qiyam: 0,
  },
};

const DEFAULT_LOCATION: LocationData = PRESET_CITIES[0]; // Makkah

export default function App() {
  // 1. Persisted Location State
  const [location, setLocation] = useState<LocationData>(() => {
    try {
      const saved = localStorage.getItem('sajdah_location');
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  // 2. Persisted Settings State
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('sajdah_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // 3. Persisted Daily Prayed Records
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [prayedRecord, setPrayedRecord] = useState<Partial<Record<PrayerName, boolean>>>(() => {
    try {
      const saved = localStorage.getItem(`sajdah_prayed_${todayStr}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Modals state
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);
  const [showQiblaModal, setShowQiblaModal] = useState<boolean>(false);
  const [showWorkManagerModal, setShowWorkManagerModal] = useState<boolean>(false);

  // Live timer tick
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Track fired alerts to prevent duplicate triggers in the same minute
  const firedAlertsRef = useRef<Set<string>>(new Set());

  // Persist state updates
  useEffect(() => {
    try {
      localStorage.setItem('sajdah_location', JSON.stringify(location));
    } catch {}
  }, [location]);

  useEffect(() => {
    try {
      localStorage.setItem('sajdah_settings', JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(`sajdah_prayed_${todayStr}`, JSON.stringify(prayedRecord));
    } catch {}
  }, [prayedRecord, todayStr]);

  // Real-time ticking (every second)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute Prayer Times & Qibla for current date
  const prayerData = useMemo(() => {
    return calculatePrayerTimes(currentTime, location, settings);
  }, [currentTime, location, settings]);

  const qiblaData = useMemo(() => {
    return calculateQibla(location.latitude, location.longitude);
  }, [location.latitude, location.longitude]);

  const hijriDate = useMemo(() => {
    return getHijriDate(currentTime, settings.hijriOffset);
  }, [currentTime, settings.hijriOffset]);

  const gregorianDateStr = useMemo(() => {
    return currentTime.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }, [currentTime]);

  // Automated notification scheduler check (runs every 10 seconds)
  useEffect(() => {
    const nowMs = currentTime.getTime();
    prayerData.items.forEach((p) => {
      const pTimeMs = p.time.getTime();
      const diffMinutes = (pTimeMs - nowMs) / 60000;

      // 1. Check Exact Prayer Time (within 0 to 1 min after prayer)
      if (diffMinutes <= 0 && diffMinutes > -1) {
        const key = `exact_${p.id}_${todayStr}`;
        if (!firedAlertsRef.current.has(key)) {
          firedAlertsRef.current.add(key);
          if (p.notificationMode !== 'silent') {
            triggerPrayerAlert(p.id, p.arabicName, p.notificationMode, settings, false);
          }
        }
      }

      // 2. Check Pre-Prayer Reminder
      if (settings.prePrayerReminderMinutes > 0) {
        if (
          diffMinutes > 0 &&
          diffMinutes <= settings.prePrayerReminderMinutes &&
          diffMinutes > settings.prePrayerReminderMinutes - 1
        ) {
          const key = `pre_${p.id}_${todayStr}`;
          if (!firedAlertsRef.current.has(key)) {
            firedAlertsRef.current.add(key);
            if (p.notificationMode !== 'silent') {
              triggerPrayerAlert(p.id, p.arabicName, 'beep', settings, true);
            }
          }
        }
      }
    });
  }, [currentTime, prayerData.items, settings, todayStr]);

  // Handle toggling prayer completion
  const handleTogglePrayed = (prayer: PrayerName) => {
    setPrayedRecord((prev) => ({
      ...prev,
      [prayer]: !prev[prayer],
    }));
  };

  // Handle updating notification mode per prayer
  const handleUpdateNotificationMode = (prayer: PrayerName, mode: NotificationMode) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [prayer]: mode,
      },
    }));
  };

  const obligatoryPrayers: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const prayedCount = obligatoryPrayers.filter((p) => Boolean(prayedRecord[p])).length;

  return (
    <div className="min-h-screen bg-[#041e19] text-[#e5e7eb] flex flex-col font-sans selection:bg-[#d4af37]/30 selection:text-[#d4af37]">
      {/* Top Application Bar */}
      <Header
        location={location}
        hijriDate={hijriDate}
        gregorianDateStr={gregorianDateStr}
        onOpenLocation={() => setShowLocationModal(true)}
        onOpenSettings={() => setShowSettingsDrawer(true)}
        onOpenQibla={() => setShowQiblaModal(true)}
        onOpenWorkManager={() => setShowWorkManagerModal(true)}
        prayedCount={prayedCount}
        totalPrayers={obligatoryPrayers.length}
      />

      {/* Main Container - 12-Column Responsive Dashboard Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Hero, Metrics & Spiritual Center (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Dynamic Hero: Next Upcoming Prayer & Live Countdown */}
            <NextPrayerHero
              nextPrayer={prayerData.nextPrayer}
              timeUntilNextSec={prayerData.timeUntilNextSec}
              progressPercent={prayerData.progressPercent}
              settings={settings}
              onOpenSettings={() => setShowSettingsDrawer(true)}
            />

            {/* Metric Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Qibla Direction Metric Card */}
              <div
                id="qibla-metric-card"
                onClick={() => setShowQiblaModal(true)}
                className="bg-[#062a22] border border-white/5 rounded-[2rem] p-6 sm:p-7 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:border-[#d4af37]/40 transition-all cursor-pointer"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4af37]/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-[#d4af37]/10 transition-all" />
                
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d4af37]">
                    Qibla Direction
                  </span>
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37] group-hover:scale-110 transition-transform">
                    <Compass className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-light font-mono text-[#e5e7eb]">
                      {qiblaData.angle}°
                    </span>
                    <span className="text-sm font-semibold uppercase tracking-wider text-[#d4af37]">
                      {qiblaData.compassDirection}
                    </span>
                  </div>
                  <div className="text-xs text-emerald-400/50 uppercase tracking-wider mt-1.5 flex items-center justify-between">
                    <span>Bearing from True North</span>
                    <span className="font-mono">{qiblaData.distanceKm.toLocaleString()} km</span>
                  </div>
                </div>
              </div>

              {/* Calculation Method Metric Card */}
              <div
                id="calc-metric-card"
                onClick={() => setShowSettingsDrawer(true)}
                className="bg-[#062a22] border border-white/5 rounded-[2rem] p-6 sm:p-7 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:border-[#d4af37]/40 transition-all cursor-pointer"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4af37]/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-[#d4af37]/10 transition-all" />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d4af37]">
                    Methodology
                  </span>
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37] group-hover:scale-110 transition-transform">
                    <Sliders className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-lg sm:text-xl font-serif font-light italic text-[#e5e7eb] truncate">
                    {settings.calculationMethod}
                  </div>
                  <div className="text-xs text-emerald-400/50 uppercase tracking-wider mt-1.5 flex items-center justify-between">
                    <span>Madhab: <strong className="text-white/80">{settings.madhab === 'hanafi' ? 'Hanafi' : 'Standard'}</strong></span>
                    <span className="capitalize">{settings.adhanVoice}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Navigation Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                id="quick-qibla-card"
                onClick={() => setShowQiblaModal(true)}
                className="p-3 rounded-2xl bg-[#062a22] hover:bg-white/5 border border-white/5 hover:border-[#d4af37]/30 text-left flex items-center gap-3 transition-all group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-[#d4af37]/20 flex items-center justify-center text-[#d4af37] group-hover:scale-105 transition-transform">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#e5e7eb]">Compass</div>
                  <div className="text-[11px] text-[#d4af37] font-mono">
                    {qiblaData.angle}°
                  </div>
                </div>
              </button>

              <button
                id="quick-location-card"
                onClick={() => setShowLocationModal(true)}
                className="p-3 rounded-2xl bg-[#062a22] hover:bg-white/5 border border-white/5 hover:border-[#d4af37]/30 text-left flex items-center gap-3 transition-all group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-[#d4af37]/20 flex items-center justify-center text-[#d4af37] group-hover:scale-105 transition-transform">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-[#e5e7eb] truncate">{location.city}</div>
                  <div className="text-[11px] text-emerald-400/50 truncate">{location.country}</div>
                </div>
              </button>

              <button
                id="quick-audio-card"
                onClick={() => setShowSettingsDrawer(true)}
                className="p-3 rounded-2xl bg-[#062a22] hover:bg-white/5 border border-white/5 hover:border-[#d4af37]/30 text-left flex items-center gap-3 transition-all group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-[#d4af37]/20 flex items-center justify-center text-[#d4af37] group-hover:scale-105 transition-transform">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#e5e7eb]">Adhan Audio</div>
                  <div className="text-[11px] text-emerald-400/50 capitalize truncate">{settings.adhanVoice}</div>
                </div>
              </button>

              <button
                id="quick-workmanager-card"
                onClick={() => setShowWorkManagerModal(true)}
                className="p-3 rounded-2xl bg-[#062a22] hover:bg-white/5 border border-white/5 hover:border-[#d4af37]/30 text-left flex items-center gap-3 transition-all group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-[#d4af37]/20 flex items-center justify-center text-[#d4af37] group-hover:scale-105 transition-transform">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#e5e7eb]">Scheduler</div>
                  <div className="text-[11px] text-emerald-400/50">WorkManager</div>
                </div>
              </button>
            </div>

            {/* Spiritual Reflections, Duas & Digital Tasbih */}
            <DailyDuasAndAyah />
          </div>

          {/* Right Column: 5 Daily Prayers List (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <PrayerList
              items={prayerData.items}
              sunnahTimes={prayerData.sunnahTimes}
              prayedRecord={prayedRecord}
              onTogglePrayed={handleTogglePrayed}
              onUpdateNotificationMode={handleUpdateNotificationMode}
              onOpenSettings={() => setShowSettingsDrawer(true)}
            />

            {/* Settings Quick Trigger */}
            <button
              onClick={() => setShowSettingsDrawer(true)}
              className="w-full py-4 rounded-2xl bg-[#d4af37] hover:bg-[#b8860b] text-[#041e19] font-bold text-xs uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Modify Calculation & Sound Settings</span>
            </button>
          </div>
        </div>
      </main>

      {/* Modals & Drawers */}
      {showLocationModal && (
        <LocationSetupModal
          currentLocation={location}
          onSelectLocation={(newLoc, recommendedMethod) => {
            setLocation(newLoc);
            if (recommendedMethod) {
              setSettings((prev) => ({
                ...prev,
                calculationMethod: recommendedMethod,
                madhab: recommendedMethod === 'Karachi' ? 'hanafi' : prev.madhab,
              }));
            }
          }}
          onClose={() => setShowLocationModal(false)}
        />
      )}

      {showSettingsDrawer && (
        <SettingsDrawer
          settings={settings}
          onUpdateSettings={setSettings}
          onClose={() => setShowSettingsDrawer(false)}
        />
      )}

      {showQiblaModal && (
        <QiblaCompass
          qibla={qiblaData}
          userCity={location.city}
          onClose={() => setShowQiblaModal(false)}
        />
      )}

      {showWorkManagerModal && (
        <WorkManagerModal
          prayerItems={prayerData.items}
          settings={settings}
          onClose={() => setShowWorkManagerModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center text-xs text-emerald-400/50 space-y-2 mt-8">
        <div className="flex items-center justify-center gap-2 text-[#d4af37] font-serif italic text-sm">
          <span>“Prayer is better than sleep” (الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ)</span>
        </div>
        <div className="flex items-center justify-center gap-4 text-[11px] uppercase tracking-wider text-emerald-400/40">
          <span>Android WorkManager Active</span>
          <span>•</span>
          <span>Astronomical Calculations Lib 2.0</span>
          <span>•</span>
          <span>Qibla Verified</span>
        </div>
      </footer>
    </div>
  );
}
