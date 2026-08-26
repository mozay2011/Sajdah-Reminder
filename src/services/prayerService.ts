import * as adhan from 'adhan';
import {
  CalculationMethodKey,
  HighLatitudeRuleKey,
  HijriDateInfo,
  LocationData,
  MadhabKey,
  PrayerName,
  PrayerTimeItem,
  QiblaInfo,
  UserSettings,
} from '../types';

export const PRAYER_NAMES_ARABIC: Record<PrayerName, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
  Qiyam: 'قيام الليل',
};

const HIJRI_MONTHS = [
  { name: 'Muharram', arabic: 'مُحَرَّم' },
  { name: 'Safar', arabic: 'صَفَر' },
  { name: "Rabi' al-Awwal", arabic: 'رَبِيع الأَوَّل' },
  { name: "Rabi' al-Thani", arabic: 'رَبِيع الآخِر' },
  { name: 'Jumada al-Ula', arabic: 'جُمَادَى الأُولَى' },
  { name: 'Jumada al-Akhirah', arabic: 'جُمَادَى الآخِرَة' },
  { name: 'Rajab', arabic: 'رَجَب' },
  { name: "Sha'ban", arabic: 'شَعْبَان' },
  { name: 'Ramadan', arabic: 'رَمَضَان' },
  { name: 'Shawwal', arabic: 'شَوَّال' },
  { name: "Dhu al-Qi'dah", arabic: 'ذُو القَعْدَة' },
  { name: 'Dhu al-Hijjah', arabic: 'ذُو الحِجَّة' },
];

/**
 * Resolves adhan calculation parameters based on method key, madhab, and high latitude rule
 */
export function getCalculationParameters(
  methodKey: CalculationMethodKey,
  madhabKey: MadhabKey,
  highLatKey: HighLatitudeRuleKey,
  customAngles?: UserSettings['customAngles']
): adhan.CalculationParameters {
  let params: adhan.CalculationParameters;

  switch (methodKey) {
    case 'ISNA':
      params = adhan.CalculationMethod.NorthAmerica();
      break;
    case 'Egypt':
      params = adhan.CalculationMethod.Egyptian();
      break;
    case 'Makkah':
      params = adhan.CalculationMethod.UmmAlQura();
      break;
    case 'Karachi':
      params = adhan.CalculationMethod.Karachi();
      break;
    case 'Tehran':
      params = adhan.CalculationMethod.Tehran();
      break;
    case 'Dubai':
      params = adhan.CalculationMethod.Dubai();
      break;
    case 'Kuwait':
      params = adhan.CalculationMethod.Kuwait();
      break;
    case 'Qatar':
      params = adhan.CalculationMethod.Qatar();
      break;
    case 'Singapore':
      params = adhan.CalculationMethod.Singapore();
      break;
    case 'Turkey':
      params = adhan.CalculationMethod.Turkey();
      break;
    case 'France':
      params = adhan.CalculationMethod.Other();
      params.fajrAngle = 12;
      params.ishaAngle = 12;
      break;
    case 'Jafari':
      params = adhan.CalculationMethod.Other();
      params.fajrAngle = 16;
      params.maghribAngle = 4;
      params.ishaAngle = 14;
      break;
    case 'Gulf':
      params = adhan.CalculationMethod.Other();
      params.fajrAngle = 19.5;
      params.ishaInterval = 90;
      break;
    case 'Custom':
      params = adhan.CalculationMethod.Other();
      params.fajrAngle = customAngles?.fajrAngle || 18;
      if (customAngles?.ishaIntervalMinutes) {
        params.ishaInterval = customAngles.ishaIntervalMinutes;
      } else {
        params.ishaAngle = customAngles?.ishaAngle || 18;
      }
      if (customAngles?.maghribAngle) {
        params.maghribAngle = customAngles.maghribAngle;
      }
      break;
    case 'MWL':
    default:
      params = adhan.CalculationMethod.MuslimWorldLeague();
      break;
  }

  // Set Madhab
  if (madhabKey === 'hanafi') {
    params.madhab = adhan.Madhab.Hanafi;
  } else {
    params.madhab = adhan.Madhab.Shafi;
  }

  // Set High Latitude Rule
  if (highLatKey === 'middleOfTheNight') {
    params.highLatitudeRule = adhan.HighLatitudeRule.MiddleOfTheNight;
  } else if (highLatKey === 'seventhOfTheNight') {
    params.highLatitudeRule = adhan.HighLatitudeRule.SeventhOfTheNight;
  } else {
    params.highLatitudeRule = adhan.HighLatitudeRule.TwilightAngle;
  }

  return params;
}

/**
 * Format a Date object into 12-hour or 24-hour string format
 */
export function formatPrayerTime(date: Date, is24h: boolean): string {
  if (!date || isNaN(date.getTime())) return '--:--';
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const paddedMin = minutes < 10 ? `0${minutes}` : `${minutes}`;

  if (is24h) {
    const paddedHour = hours < 10 ? `0${hours}` : `${hours}`;
    return `${paddedHour}:${paddedMin}`;
  } else {
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 === 0 ? 12 : hours % 12;
    return `${displayHour}:${paddedMin} ${period}`;
  }
}

/**
 * Calculate all prayer times for a given date and settings
 */
export function calculatePrayerTimes(
  date: Date,
  location: LocationData,
  settings: UserSettings
): {
  items: PrayerTimeItem[];
  nextPrayer: PrayerTimeItem | null;
  currentPrayer: PrayerTimeItem | null;
  timeUntilNextSec: number;
  progressPercent: number;
  sunnahTimes: { midnight: Date; lastThird: Date };
} {
  const coordinates = new adhan.Coordinates(location.latitude, location.longitude);
  const params = getCalculationParameters(
    settings.calculationMethod,
    settings.madhab,
    settings.highLatitudeRule,
    settings.customAngles
  );

  const rawTimes = new adhan.PrayerTimes(coordinates, date, params);
  const sunnahTimesRaw = new adhan.SunnahTimes(rawTimes);

  // Apply minute adjustments
  const applyAdjustment = (time: Date, prayerKey: PrayerName): Date => {
    const adj = settings.minuteAdjustments[prayerKey] || 0;
    return new Date(time.getTime() + adj * 60000);
  };

  const fajr = applyAdjustment(rawTimes.fajr, 'Fajr');
  const sunrise = applyAdjustment(rawTimes.sunrise, 'Sunrise');
  const dhuhr = applyAdjustment(rawTimes.dhuhr, 'Dhuhr');
  const asr = applyAdjustment(rawTimes.asr, 'Asr');
  const maghrib = applyAdjustment(rawTimes.maghrib, 'Maghrib');
  const isha = applyAdjustment(rawTimes.isha, 'Isha');
  const qiyam = sunnahTimesRaw.lastThirdOfTheNight;

  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const currentTime = now.getTime();

  // Create standard items
  const mainPrayers: { id: PrayerName; time: Date; isSunnah?: boolean }[] = [
    { id: 'Fajr', time: fajr },
    { id: 'Sunrise', time: sunrise, isSunnah: true },
    { id: 'Dhuhr', time: dhuhr },
    { id: 'Asr', time: asr },
    { id: 'Maghrib', time: maghrib },
    { id: 'Isha', time: isha },
  ];

  // Find next upcoming prayer among main obligatory prayers + sunrise
  let nextPrayerId: PrayerName | null = null;
  let currentPrayerId: PrayerName | null = null;

  if (isToday) {
    if (currentTime < fajr.getTime()) {
      nextPrayerId = 'Fajr';
      currentPrayerId = 'Qiyam';
    } else if (currentTime < sunrise.getTime()) {
      nextPrayerId = 'Sunrise';
      currentPrayerId = 'Fajr';
    } else if (currentTime < dhuhr.getTime()) {
      nextPrayerId = 'Dhuhr';
      currentPrayerId = 'Sunrise';
    } else if (currentTime < asr.getTime()) {
      nextPrayerId = 'Asr';
      currentPrayerId = 'Dhuhr';
    } else if (currentTime < maghrib.getTime()) {
      nextPrayerId = 'Maghrib';
      currentPrayerId = 'Asr';
    } else if (currentTime < isha.getTime()) {
      nextPrayerId = 'Isha';
      currentPrayerId = 'Maghrib';
    } else {
      // Past Isha -> Next is tomorrow's Fajr
      nextPrayerId = 'Fajr';
      currentPrayerId = 'Isha';
    }
  }

  const items: PrayerTimeItem[] = mainPrayers.map((p) => {
    const isPast = isToday ? currentTime > p.time.getTime() : date < now;
    const isNext = isToday && p.id === nextPrayerId;
    const isCurrent = isToday && p.id === currentPrayerId;

    return {
      id: p.id,
      name: p.id,
      arabicName: PRAYER_NAMES_ARABIC[p.id],
      time: p.time,
      formattedTime: formatPrayerTime(p.time, settings.timeFormat24h),
      isNext,
      isCurrent,
      isPast,
      notificationMode: settings.notifications[p.id] || 'adhan',
      isSunnahOrOptional: p.isSunnah,
      minuteAdjustment: settings.minuteAdjustments[p.id] || 0,
    };
  });

  // Calculate countdown and progress
  let timeUntilNextSec = 0;
  let progressPercent = 0;
  let nextPrayerObj: PrayerTimeItem | null = null;
  let currentPrayerObj: PrayerTimeItem | null = null;

  if (isToday && nextPrayerId) {
    let nextTargetTime: Date;
    let prevTargetTime: Date;

    if (currentTime > isha.getTime()) {
      // Next is tomorrow's Fajr
      const tomorrow = new Date(date);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowRaw = new adhan.PrayerTimes(coordinates, tomorrow, params);
      nextTargetTime = applyAdjustment(tomorrowRaw.fajr, 'Fajr');
      prevTargetTime = isha;

      nextPrayerObj = {
        id: 'Fajr',
        name: 'Fajr (Tomorrow)',
        arabicName: PRAYER_NAMES_ARABIC.Fajr,
        time: nextTargetTime,
        formattedTime: formatPrayerTime(nextTargetTime, settings.timeFormat24h),
        isNext: true,
        isCurrent: false,
        isPast: false,
        notificationMode: settings.notifications.Fajr || 'adhan',
      };
    } else {
      const foundNext = items.find((i) => i.id === nextPrayerId);
      nextPrayerObj = foundNext || null;
      nextTargetTime = nextPrayerObj ? nextPrayerObj.time : isha;

      // Find previous prayer time for progress bar
      const foundCurrent = items.find((i) => i.id === currentPrayerId);
      currentPrayerObj = foundCurrent || null;
      prevTargetTime = currentPrayerObj ? currentPrayerObj.time : new Date(nextTargetTime.getTime() - 4 * 3600000);
    }

    const diffMs = nextTargetTime.getTime() - currentTime;
    timeUntilNextSec = Math.max(0, Math.floor(diffMs / 1000));

    const totalWindowMs = nextTargetTime.getTime() - prevTargetTime.getTime();
    const elapsedMs = currentTime - prevTargetTime.getTime();
    if (totalWindowMs > 0) {
      progressPercent = Math.min(100, Math.max(0, (elapsedMs / totalWindowMs) * 100));
    }
  }

  return {
    items,
    nextPrayer: nextPrayerObj,
    currentPrayer: currentPrayerObj,
    timeUntilNextSec,
    progressPercent,
    sunnahTimes: {
      midnight: sunnahTimesRaw.middleOfTheNight,
      lastThird: sunnahTimesRaw.lastThirdOfTheNight,
    },
  };
}

/**
 * Calculates Qibla direction bearing (0 to 360 degrees) and distance to Kaaba in Makkah
 */
export function calculateQibla(latitude: number, longitude: number): QiblaInfo {
  const coords = new adhan.Coordinates(latitude, longitude);
  const qiblaAngle = adhan.Qibla(coords);

  // Calculate Great Circle Distance to Kaaba (21.4225° N, 39.8262° E)
  const kaabaLat = 21.4225;
  const kaabaLng = 39.8262;

  const R = 6371; // Earth radius in km
  const dLat = ((kaabaLat - latitude) * Math.PI) / 180;
  const dLon = ((kaabaLng - longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((latitude * Math.PI) / 180) *
      Math.cos((kaabaLat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  // Get 16-point compass cardinal
  const directions = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW',
  ];
  const index = Math.round(qiblaAngle / 22.5) % 16;
  const compassDirection = directions[index];

  return {
    angle: Math.round(qiblaAngle * 10) / 10,
    compassDirection,
    distanceKm,
  };
}

/**
 * Accurate Hijri Date conversion algorithm with adjustable moon offset (+/- 2 days)
 */
export function getHijriDate(date: Date, dayOffset: number = 0): HijriDateInfo {
  // Use Intl.DateTimeFormat with islamic-umalqura calendar
  try {
    const adjustedDate = new Date(date.getTime() + dayOffset * 86400000);
    const formatter = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });

    const parts = formatter.formatToParts(adjustedDate);
    const day = parseInt(parts.find((p) => p.type === 'day')?.value || '1', 10);
    const monthIndex = parseInt(parts.find((p) => p.type === 'month')?.value || '1', 10) - 1;
    const year = parseInt(parts.find((p) => p.type === 'year')?.value || '1448', 10);

    const safeMonthIndex = Math.max(0, Math.min(11, monthIndex));
    const monthObj = HIJRI_MONTHS[safeMonthIndex] || HIJRI_MONTHS[0];

    return {
      day,
      monthName: monthObj.name,
      monthArabic: monthObj.arabic,
      year,
      formatted: `${day} ${monthObj.name} ${year} AH`,
    };
  } catch {
    // Fallback mathematical Kuwaitee calculation
    const adjustedDate = new Date(date.getTime() + dayOffset * 86400000);
    const jd = Math.floor((adjustedDate.getTime() / 86400000) + 2440587.5);
    const l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const l2 = l - 10631 * n + 354;
    const j = (Math.floor((10985 - l2) / 5316)) * (Math.floor((50 * l2) / 17719)) + (Math.floor(l2 / 5670)) * (Math.floor((43 * l2) / 15238));
    const l3 = l2 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const month = Math.floor((24 * l3) / 709);
    const day = l3 - Math.floor((709 * month) / 24);
    const year = 30 * n + j - 30;

    const safeMonthIndex = Math.max(0, Math.min(11, month - 1));
    const monthObj = HIJRI_MONTHS[safeMonthIndex];

    return {
      day,
      monthName: monthObj.name,
      monthArabic: monthObj.arabic,
      year,
      formatted: `${day} ${monthObj.name} ${year} AH`,
    };
  }
}
