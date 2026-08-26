import React, { useState } from 'react';
import {
  X,
  Sliders,
  Bell,
  Volume2,
  Calendar,
  Clock,
  Play,
  Square,
  Shield,
  RotateCcw,
  Globe,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  AdhanVoice,
  CalculationMethodKey,
  HighLatitudeRuleKey,
  MadhabKey,
  PrayerName,
  UserSettings,
} from '../types';
import { CALCULATION_METHODS_META, COUNTRY_RECOMMENDATIONS } from '../data/cities';
import { isAudioAlertPlaying, playAdhan, stopAudio } from '../services/audioService';

interface SettingsDrawerProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onClose: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'calc' | 'countries' | 'adjust' | 'alerts'>('calc');
  const [playingVoice, setPlayingVoice] = useState<AdhanVoice | null>(null);

  // Custom Angle Inputs State
  const [customFajrAngle, setCustomFajrAngle] = useState(
    settings.customAngles?.fajrAngle?.toString() || '18'
  );
  const [customIshaAngle, setCustomIshaAngle] = useState(
    settings.customAngles?.ishaAngle?.toString() || '18'
  );
  const [customIshaInterval, setCustomIshaInterval] = useState(
    settings.customAngles?.ishaIntervalMinutes?.toString() || ''
  );

  const handleVoicePreview = async (voice: AdhanVoice) => {
    if (playingVoice === voice && isAudioAlertPlaying()) {
      stopAudio();
      setPlayingVoice(null);
    } else {
      stopAudio();
      setPlayingVoice(voice);
      await playAdhan(voice);
      setPlayingVoice(null);
    }
  };

  const handleApplyCountryRecommendation = (
    method: CalculationMethodKey,
    madhab: MadhabKey
  ) => {
    onUpdateSettings({
      ...settings,
      calculationMethod: method,
      madhab: madhab,
    });
  };

  const handleSaveCustomAngles = () => {
    const fAngle = parseFloat(customFajrAngle) || 18;
    const iAngle = parseFloat(customIshaAngle) || 18;
    const iInterval = customIshaInterval ? parseInt(customIshaInterval, 10) : undefined;

    onUpdateSettings({
      ...settings,
      calculationMethod: 'Custom',
      customAngles: {
        fajrAngle: fAngle,
        ishaAngle: iAngle,
        ishaIntervalMinutes: iInterval,
      },
    });
  };

  const handleResetAdjustments = () => {
    onUpdateSettings({
      ...settings,
      minuteAdjustments: {
        Fajr: 0,
        Sunrise: 0,
        Dhuhr: 0,
        Asr: 0,
        Maghrib: 0,
        Isha: 0,
        Qiyam: 0,
      },
    });
  };

  const handleApplyPresetOffset = (preset: 'fastingSafety' | 'plus2All' | 'minus2All') => {
    if (preset === 'fastingSafety') {
      onUpdateSettings({
        ...settings,
        minuteAdjustments: {
          ...settings.minuteAdjustments,
          Fajr: -3, // 3 mins earlier for Imsak
          Maghrib: 2, // 2 mins later for verified sunset
        },
      });
    } else if (preset === 'plus2All') {
      const updated: Record<PrayerName, number> = { ...settings.minuteAdjustments };
      (['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Qiyam'] as PrayerName[]).forEach(
        (p) => {
          updated[p] = (updated[p] || 0) + 2;
        }
      );
      onUpdateSettings({ ...settings, minuteAdjustments: updated });
    } else if (preset === 'minus2All') {
      const updated: Record<PrayerName, number> = { ...settings.minuteAdjustments };
      (['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Qiyam'] as PrayerName[]).forEach(
        (p) => {
          updated[p] = (updated[p] || 0) - 2;
        }
      );
      onUpdateSettings({ ...settings, minuteAdjustments: updated });
    }
  };

  const handleResetDefaults = () => {
    const defaultSettings: UserSettings = {
      calculationMethod: 'Karachi',
      madhab: 'hanafi',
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
    onUpdateSettings(defaultSettings);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#041e19]/90 backdrop-blur-md flex items-center justify-end">
      <div
        id="settings-drawer"
        className="w-full max-w-lg h-full bg-[#062a22] border-l border-[#d4af37]/20 p-5 sm:p-7 shadow-2xl flex flex-col justify-between overflow-hidden relative"
      >
        {/* Decorative gold aura */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#d4af37]/5 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />

        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-[#d4af37]/30 flex items-center justify-center">
              <Sliders className="w-5 h-5 text-[#d4af37]" />
            </div>
            <div>
              <p className="text-[#d4af37] text-xs font-bold uppercase tracking-[0.25em]">
                Calculation & Adjustments
              </p>
              <h3 className="text-xl font-serif font-light italic text-[#e5e7eb]">
                Adjust Salah Times
              </h3>
            </div>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 my-3 rounded-2xl bg-white/5 border border-white/5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('countries')}
            className={`flex-1 py-2 px-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
              activeTab === 'countries'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Countries</span>
          </button>

          <button
            onClick={() => setActiveTab('adjust')}
            className={`flex-1 py-2 px-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
              activeTab === 'adjust'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Offsets (±Min)</span>
          </button>

          <button
            onClick={() => setActiveTab('calc')}
            className={`flex-1 py-2 px-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
              activeTab === 'calc'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Methods</span>
          </button>

          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex-1 py-2 px-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb]'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Adhan</span>
          </button>
        </div>

        {/* Tab Contents (Scrollable) */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[60vh]">
          {/* TAB: COUNTRY RECOMMENDATIONS */}
          {activeTab === 'countries' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-emerald-200/80">
                Tap your country below to automatically apply the official astronomical calculation convention and standard Madhab.
              </div>

              <div className="space-y-2">
                {COUNTRY_RECOMMENDATIONS.map((c) => {
                  const isCurrent =
                    settings.calculationMethod === c.recommendedMethod &&
                    settings.madhab === c.recommendedMadhab;

                  return (
                    <button
                      key={c.country}
                      onClick={() =>
                        handleApplyCountryRecommendation(
                          c.recommendedMethod,
                          c.recommendedMadhab
                        )
                      }
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isCurrent
                          ? 'bg-[#d4af37]/15 border-[#d4af37]/60 text-[#d4af37]'
                          : 'bg-white/5 hover:bg-white/10 border-white/5 text-[#e5e7eb]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{c.flag}</span>
                        <div>
                          <div className="text-sm font-semibold flex items-center gap-2">
                            <span>{c.country}</span>
                            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-[#d4af37]">
                              {c.recommendedMethod}
                            </span>
                          </div>
                          <p className="text-[11px] text-emerald-400/60 mt-0.5">
                            {c.description}
                          </p>
                        </div>
                      </div>

                      {isCurrent && (
                        <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/20 px-2.5 py-1 rounded-full shrink-0">
                          <Check className="w-3 h-3" />
                          <span>Applied</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: MANUAL MINUTE ADJUSTMENTS */}
          {activeTab === 'adjust' && (
            <div className="space-y-4">
              {/* Quick Offset Presets */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37] flex items-center justify-between">
                  <span>Quick Adjustment Presets</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleApplyPresetOffset('fastingSafety')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left cursor-pointer transition-all"
                  >
                    <div className="text-[11px] font-bold text-[#d4af37]">Fasting Buffer</div>
                    <div className="text-[9px] text-emerald-400/50">-3m Fajr / +2m Maghrib</div>
                  </button>

                  <button
                    onClick={() => handleApplyPresetOffset('plus2All')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left cursor-pointer transition-all"
                  >
                    <div className="text-[11px] font-bold text-[#e5e7eb]">+2 Min All</div>
                    <div className="text-[9px] text-emerald-400/50">Mosque safety delay</div>
                  </button>

                  <button
                    onClick={handleResetAdjustments}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left cursor-pointer transition-all"
                  >
                    <div className="text-[11px] font-bold text-rose-300">Reset to 0</div>
                    <div className="text-[9px] text-emerald-400/50">Exact astronomical</div>
                  </button>
                </div>
              </div>

              {/* Minute Offsets per prayer */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  Adjust Each Prayer (Minutes ±)
                </label>
                {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Qiyam'] as PrayerName[]).map(
                  (pName) => {
                    const currentOffset = settings.minuteAdjustments[pName] || 0;
                    return (
                      <div
                        key={pName}
                        className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5"
                      >
                        <div>
                          <span className="text-xs font-semibold text-[#e5e7eb]">{pName}</span>
                          {currentOffset !== 0 && (
                            <span className="ml-2 text-[10px] font-mono text-[#d4af37]">
                              ({currentOffset > 0 ? `+${currentOffset}` : currentOffset} min)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              onUpdateSettings({
                                ...settings,
                                minuteAdjustments: {
                                  ...settings.minuteAdjustments,
                                  [pName]: currentOffset - 5,
                                },
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-300 font-mono text-[10px] cursor-pointer"
                            title="Decrease 5 minutes"
                          >
                            -5
                          </button>
                          <button
                            onClick={() =>
                              onUpdateSettings({
                                ...settings,
                                minuteAdjustments: {
                                  ...settings.minuteAdjustments,
                                  [pName]: currentOffset - 1,
                                },
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-[#d4af37] font-bold text-xs flex items-center justify-center cursor-pointer"
                            title="Decrease 1 minute"
                          >
                            -
                          </button>
                          <span className="font-mono text-xs w-9 text-center text-[#d4af37] font-bold">
                            {currentOffset > 0 ? `+${currentOffset}` : currentOffset}m
                          </span>
                          <button
                            onClick={() =>
                              onUpdateSettings({
                                ...settings,
                                minuteAdjustments: {
                                  ...settings.minuteAdjustments,
                                  [pName]: currentOffset + 1,
                                },
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-[#d4af37] font-bold text-xs flex items-center justify-center cursor-pointer"
                            title="Increase 1 minute"
                          >
                            +
                          </button>
                          <button
                            onClick={() =>
                              onUpdateSettings({
                                ...settings,
                                minuteAdjustments: {
                                  ...settings.minuteAdjustments,
                                  [pName]: currentOffset + 5,
                                },
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-300 font-mono text-[10px] cursor-pointer"
                            title="Increase 5 minutes"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Hijri Moon Sighting Adjustment */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Hijri Date Moon Calibration</span>
                </label>
                <div className="flex items-center gap-2">
                  {[-2, -1, 0, 1, 2].map((offset) => (
                    <button
                      key={offset}
                      onClick={() => onUpdateSettings({ ...settings, hijriOffset: offset })}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        settings.hijriOffset === offset
                          ? 'bg-[#d4af37] text-[#041e19] border-[#d4af37]'
                          : 'bg-white/5 text-emerald-400/60 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {offset > 0 ? `+${offset}d` : `${offset}d`}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-emerald-400/50">
                  Calibrate Hijri day to match your regional moon sighting announcement.
                </p>
              </div>
            </div>
          )}

          {/* TAB: CALCULATION METHODS */}
          {activeTab === 'calc' && (
            <div className="space-y-5">
              {/* Calculation Method Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  Calculation Method (طريقة الحساب)
                </label>
                <div className="space-y-2">
                  {CALCULATION_METHODS_META.map((method) => {
                    const isSelected = settings.calculationMethod === method.key;
                    return (
                      <button
                        key={method.key}
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            calculationMethod: method.key as CalculationMethodKey,
                          })
                        }
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#d4af37]/15 border-[#d4af37]/50 text-[#d4af37]'
                            : 'bg-white/5 hover:bg-white/10 border-white/5 text-[#e5e7eb]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm">
                            {method.name}
                          </span>
                          <span className="text-xs font-arabic text-[#d4af37]">
                            {method.arabic}
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-400/60 mt-1">{method.description}</p>
                        {method.recommendedFor && (
                          <div className="mt-1.5 inline-block text-[10px] font-medium text-[#d4af37]/80 bg-[#d4af37]/10 px-2 py-0.5 rounded">
                            Standard: {method.recommendedFor}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Angles Inputs if Custom is Selected */}
              {settings.calculationMethod === 'Custom' && (
                <div className="p-4 rounded-2xl bg-white/5 border border-[#d4af37]/40 space-y-3">
                  <span className="text-xs font-bold uppercase text-[#d4af37] tracking-wider block">
                    Custom Solar Angles
                  </span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] text-emerald-400/60 block mb-1">
                        Fajr Angle (Degrees)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={customFajrAngle}
                        onChange={(e) => setCustomFajrAngle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400/60 block mb-1">
                        Isha Angle (Degrees)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={customIshaAngle}
                        onChange={(e) => setCustomIshaAngle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-emerald-400/60 block mb-1">
                      Fixed Isha Interval (Minutes after Maghrib, optional)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 90"
                      value={customIshaInterval}
                      onChange={(e) => setCustomIshaInterval(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <button
                    onClick={handleSaveCustomAngles}
                    className="w-full py-2 rounded-xl bg-[#d4af37] text-[#041e19] font-bold text-xs uppercase"
                  >
                    Apply Custom Angles
                  </button>
                </div>
              )}

              {/* Madhab for Asr */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  Asr Calculation Madhab (المذهب الفقهي)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() =>
                      onUpdateSettings({ ...settings, madhab: 'shafi' as MadhabKey })
                    }
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      settings.madhab === 'shafi'
                        ? 'bg-[#d4af37]/15 border-[#d4af37]/50 text-[#d4af37]'
                        : 'bg-white/5 border-white/5 text-emerald-400/70'
                    }`}
                  >
                    <div className="text-xs font-bold">Standard (Shafi&apos;i, Maliki, Hanbali)</div>
                    <div className="text-[10px] text-emerald-400/50 mt-1">Shadow = 1x Object</div>
                  </button>

                  <button
                    onClick={() =>
                      onUpdateSettings({ ...settings, madhab: 'hanafi' as MadhabKey })
                    }
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      settings.madhab === 'hanafi'
                        ? 'bg-[#d4af37]/15 border-[#d4af37]/50 text-[#d4af37]'
                        : 'bg-white/5 border-white/5 text-emerald-400/70'
                    }`}
                  >
                    <div className="text-xs font-bold">Hanafi (المذهب الحنفي)</div>
                    <div className="text-[10px] text-emerald-400/50 mt-1">
                      Shadow = 2x Object (Standard India/Pak)
                    </div>
                  </button>
                </div>
              </div>

              {/* High Latitude Rule */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  High Latitude Adjustment (المناطق القطبية)
                </label>
                <select
                  value={settings.highLatitudeRule}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      highLatitudeRule: e.target.value as HighLatitudeRuleKey,
                    })
                  }
                  className="w-full px-3.5 py-3 rounded-2xl bg-white/5 border border-white/10 text-[#e5e7eb] text-xs focus:outline-none focus:border-[#d4af37]/60"
                >
                  <option value="twilightAngle" className="bg-[#062a22]">Twilight Angle (Standard)</option>
                  <option value="middleOfTheNight" className="bg-[#062a22]">Middle of the Night</option>
                  <option value="seventhOfTheNight" className="bg-[#062a22]">One-Seventh of the Night</option>
                </select>
              </div>
            </div>
          )}

          {/* TAB: ALERTS & ADHAN */}
          {activeTab === 'alerts' && (
            <div className="space-y-5">
              {/* Adhan Voice Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37] flex items-center justify-between">
                  <span>Adhan Voice & Audio</span>
                  <Volume2 className="w-3.5 h-3.5 text-[#d4af37]" />
                </label>

                <div className="space-y-2.5">
                  {[
                    { key: 'makkah', title: 'Makkah Al-Mukarramah', sub: 'Majestic Haram Adhan' },
                    { key: 'madinah', title: 'Madinah Al-Munawwarah', sub: 'Prophet’s Mosque Adhan' },
                    { key: 'alaqsa', title: 'Al-Masjid Al-Aqsa', sub: 'Jerusalem Traditional' },
                    { key: 'soft_melodious', title: 'Cairo / Melodious', sub: 'Maqam Rast / Bayati' },
                  ].map((voice) => (
                    <div
                      key={voice.key}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                        settings.adhanVoice === voice.key
                          ? 'bg-[#d4af37]/15 border-[#d4af37]/50'
                          : 'bg-white/5 border-white/5'
                      }`}
                    >
                      <div
                        onClick={() =>
                          onUpdateSettings({ ...settings, adhanVoice: voice.key as AdhanVoice })
                        }
                        className="flex-1 cursor-pointer"
                      >
                        <div className="text-xs font-bold text-[#e5e7eb]">{voice.title}</div>
                        <div className="text-[10px] text-emerald-400/60">{voice.sub}</div>
                      </div>

                      <button
                        onClick={() => handleVoicePreview(voice.key as AdhanVoice)}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#d4af37] border border-white/10 cursor-pointer"
                        title="Preview audio"
                      >
                        {playingVoice === voice.key ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pre-Prayer Reminder Minutes */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  Pre-Salah Reminder (تذكير مسبق)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 5, 10, 15].map((mins) => (
                    <button
                      key={mins}
                      onClick={() =>
                        onUpdateSettings({ ...settings, prePrayerReminderMinutes: mins })
                      }
                      className={`py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                        settings.prePrayerReminderMinutes === mins
                          ? 'bg-[#d4af37] text-[#041e19] border-[#d4af37]'
                          : 'bg-white/5 text-emerald-400/60 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {mins === 0 ? 'Off' : `${mins}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Format */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#e5e7eb] uppercase tracking-wider">24-Hour Time Format</div>
                  <div className="text-[10px] text-emerald-400/50">e.g. 15:30 instead of 3:30 PM</div>
                </div>
                <button
                  onClick={() =>
                    onUpdateSettings({ ...settings, timeFormat24h: !settings.timeFormat24h })
                  }
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.timeFormat24h ? 'bg-[#d4af37]' : 'bg-white/10'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-[#041e19] transition-transform ${
                      settings.timeFormat24h ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 text-xs text-emerald-400/60 hover:text-[#d4af37] uppercase tracking-wider font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-[#d4af37] hover:bg-[#b8860b] text-[#041e19] font-bold text-xs uppercase tracking-widest shadow-lg transition-all cursor-pointer"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
