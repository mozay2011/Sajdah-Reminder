export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha' | 'Qiyam';

export type NotificationMode = 'silent' | 'beep' | 'adhan';

export type AdhanVoice = 'makkah' | 'madinah' | 'alaqsa' | 'soft_melodious';

export type CalculationMethodKey = 
  | 'MWL' // Muslim World League
  | 'ISNA' // Islamic Society of North America
  | 'Egypt' // Egyptian General Authority of Survey
  | 'Makkah' // Umm Al-Qura University, Makkah
  | 'Karachi' // University of Islamic Sciences, Karachi (India, Pakistan, Bangladesh)
  | 'Tehran' // Institute of Geophysics, University of Tehran
  | 'Jafari' // Shia Ithna-Ashari (Jafari)
  | 'Gulf' // Gulf Region
  | 'Kuwait' // Kuwait
  | 'Qatar' // Qatar
  | 'Dubai' // Dubai / UAE
  | 'Singapore' // MUIS Singapore
  | 'Turkey' // Diyanet Turkey
  | 'France' // UOIF France
  | 'Custom'; // Custom Angles

export type MadhabKey = 'shafi' | 'hanafi';

export type HighLatitudeRuleKey = 'middleOfTheNight' | 'seventhOfTheNight' | 'twilightAngle';

export interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  state?: string;
  source: 'gps' | 'search' | 'preset';
}

export interface CustomAngleSettings {
  fajrAngle: number;
  ishaAngle: number;
  ishaIntervalMinutes?: number;
  maghribAngle?: number;
}

export interface UserSettings {
  calculationMethod: CalculationMethodKey;
  madhab: MadhabKey;
  highLatitudeRule: HighLatitudeRuleKey;
  adhanVoice: AdhanVoice;
  prePrayerReminderMinutes: number; // 0 for off, 5, 10, 15 min
  timeFormat24h: boolean;
  hijriOffset: number; // -2 to +2 days
  notifications: Record<PrayerName, NotificationMode>;
  minuteAdjustments: Record<PrayerName, number>;
  customAngles?: CustomAngleSettings;
  vibrateOnAlert: boolean;
}

export interface PrayerTimeItem {
  id: PrayerName;
  name: string;
  arabicName: string;
  time: Date;
  formattedTime: string;
  isNext: boolean;
  isCurrent: boolean;
  isPast: boolean;
  notificationMode: NotificationMode;
  isSunnahOrOptional?: boolean;
  minuteAdjustment?: number;
}

export interface HijriDateInfo {
  day: number;
  monthName: string;
  monthArabic: string;
  year: number;
  formatted: string;
}

export interface QiblaInfo {
  angle: number; // Bearing in degrees from North (0 - 360)
  compassDirection: string;
  distanceKm: number;
}

export interface CompletedPrayersRecord {
  date: string; // YYYY-MM-DD
  prayers: Partial<Record<PrayerName, boolean>>;
}

