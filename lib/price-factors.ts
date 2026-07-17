import type { Flight } from './types';

/** Rough climate band for “season” at the arrival city (monthly demand pattern). */
export type DestinationClimate = 'northern' | 'southern' | 'tropical';

export interface DestinationProfile {
  code: string;
  cityLabel: string;
  climate: DestinationClimate;
  /** 0–1; higher = more globally popular / hub pressure on fares */
  popularity: number;
}

const DEFAULT_PROFILE: Omit<DestinationProfile, 'code' | 'cityLabel'> = {
  climate: 'northern',
  popularity: 0.72,
};

/** Arrival airports used in mock catalog + common codes for search UI. */
const DESTINATION_PROFILES: Record<string, Omit<DestinationProfile, 'code'>> = {
  LHR: { cityLabel: 'London', climate: 'northern', popularity: 0.94 },
  CDG: { cityLabel: 'Paris', climate: 'northern', popularity: 0.91 },
  JFK: { cityLabel: 'New York', climate: 'northern', popularity: 0.9 },
  LAX: { cityLabel: 'Los Angeles', climate: 'northern', popularity: 0.86 },
  SFO: { cityLabel: 'San Francisco', climate: 'northern', popularity: 0.84 },
  HND: { cityLabel: 'Tokyo', climate: 'northern', popularity: 0.92 },
  SYD: { cityLabel: 'Sydney', climate: 'southern', popularity: 0.88 },
  DXB: { cityLabel: 'Dubai', climate: 'tropical', popularity: 0.89 },
  SIN: { cityLabel: 'Singapore', climate: 'tropical', popularity: 0.87 },
  BCN: { cityLabel: 'Barcelona', climate: 'northern', popularity: 0.85 },
};

export function getDestinationProfile(arrivalCode: string): DestinationProfile {
  const code = arrivalCode.toUpperCase();
  const row = DESTINATION_PROFILES[code];
  return {
    code,
    cityLabel: row?.cityLabel ?? code,
    climate: row?.climate ?? DEFAULT_PROFILE.climate,
    popularity: row?.popularity ?? DEFAULT_PROFILE.popularity,
  };
}

/** Map popularity 0–1 into a mild fare pressure multiplier (~0.96–1.10). */
export function popularityMultiplier(popularity: number): number {
  const p = Math.min(1, Math.max(0, popularity));
  return 0.96 + p * 0.14;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export type SeasonBand = 'peak' | 'shoulder' | 'low';

export interface SeasonAtDestination {
  month: number; // 1–12
  monthName: string;
  band: SeasonBand;
  label: string;
  multiplier: number;
}

/**
 * Seasonal demand at the destination for the month of travel (arrival city),
 * not the origin.
 */
export function seasonAtDestination(
  travelDate: Date,
  climate: DestinationClimate
): SeasonAtDestination {
  const month = travelDate.getMonth() + 1;
  const monthName = MONTH_NAMES[month - 1];

  if (climate === 'southern') {
    // Southern hemisphere: local summer Dec–Feb is peak; Jun–Aug cooler / lower leisure demand
    if (month === 12 || month <= 2) {
      return {
        month,
        monthName,
        band: 'peak',
        label: 'Local summer & holidays (high demand)',
        multiplier: 1.09,
      };
    }
    if ([3, 4, 10, 11].includes(month)) {
      return {
        month,
        monthName,
        band: 'shoulder',
        label: 'Shoulder season',
        multiplier: 1.02,
      };
    }
    return {
      month,
      monthName,
      band: 'low',
      label: 'Local winter (typically quieter for inbound tourism)',
      multiplier: 0.95,
    };
  }

  if (climate === 'tropical') {
    // Hot/humid hubs: mild high season around year-end travel & spring breaks
    if ([11, 12, 1, 2, 3].includes(month)) {
      return {
        month,
        monthName,
        band: 'peak',
        label: 'Peak travel window (holidays / winter sun)',
        multiplier: 1.08,
      };
    }
    if ([4, 5, 9, 10].includes(month)) {
      return {
        month,
        monthName,
        band: 'shoulder',
        label: 'Shoulder season',
        multiplier: 1.01,
      };
    }
    return {
      month,
      monthName,
      band: 'low',
      label: 'Hot season / lower inbound demand',
      multiplier: 0.97,
    };
  }

  // Northern temperate (US, UK, Japan, much of EU)
  if ([6, 7, 8, 12].includes(month)) {
    return {
      month,
      monthName,
      band: 'peak',
      label: 'Summer or year-end holidays (high demand)',
      multiplier: 1.1,
    };
  }
  if ([4, 5, 9, 10, 11].includes(month)) {
    return {
      month,
      monthName,
      band: 'shoulder',
      label: 'Shoulder season',
      multiplier: 1.03,
    };
  }
  return {
    month,
    monthName,
    band: 'low',
    label: 'Post-holiday / off-peak months',
    multiplier: 0.96,
  };
}

/** How booking lead time shifts typical fares vs a neutral baseline. */
export function leadTimeMultiplier(daysUntilDeparture: number): { multiplier: number; label: string } {
  const d = Math.max(0, daysUntilDeparture);
  if (d <= 7) {
    return { multiplier: 1.11, label: 'Very close to departure (urgency premium)' };
  }
  if (d <= 14) {
    return { multiplier: 1.05, label: 'Short booking window' };
  }
  if (d <= 30) {
    return { multiplier: 1.0, label: 'Medium advance purchase' };
  }
  if (d <= 60) {
    return { multiplier: 0.97, label: 'Good advance purchase' };
  }
  return { multiplier: 0.93, label: 'Early booking (often softer pricing)' };
}

/** Seat scarcity: fuller flights → slightly higher expected clearing price. */
export function scarcityMultiplier(flight: Flight): { multiplier: number; label: string } {
  const total = Math.max(1, flight.totalSeats);
  const avail = Math.min(total, Math.max(0, flight.availableSeats));
  const load = 1 - avail / total;
  const mult = 1 + Math.min(0.14, load * 0.18);
  const pct = Math.round(load * 100);
  return {
    multiplier: Math.round(mult * 1000) / 1000,
    label: `Cabin load ~${pct}% full (${avail} seats left)`,
  };
}

export function stopsMultiplier(stops: number): { multiplier: number; label: string } {
  if (stops <= 0) {
    return { multiplier: 1.02, label: 'Nonstop (small premium vs connections)' };
  }
  return {
    multiplier: 0.98,
    label: `${stops} stop${stops > 1 ? 's' : ''} (often priced lower than nonstop)`,
  };
}

/** Cabin tier vs economy baseline — light nudge on top of list price tiering. */
export function cabinTierMultiplier(cabin: Flight['cabin']): { multiplier: number; label: string } {
  switch (cabin) {
    case 'economy':
      return { multiplier: 1.0, label: 'Economy baseline' };
    case 'premium-economy':
      return { multiplier: 1.02, label: 'Premium economy positioning' };
    case 'business':
      return { multiplier: 1.03, label: 'Business cabin demand' };
    case 'first':
      return { multiplier: 1.04, label: 'First class / ultra-limited inventory' };
    default:
      return { multiplier: 1.0, label: 'Cabin' };
  }
}
