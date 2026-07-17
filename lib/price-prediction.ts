import type { Booking, Flight } from './types';
import {
  cabinTierMultiplier,
  getDestinationProfile,
  leadTimeMultiplier,
  popularityMultiplier,
  scarcityMultiplier,
  seasonAtDestination,
  stopsMultiplier,
} from './price-factors';

export type LeadTimeBucketId = '0-7' | '8-14' | '15-30' | '31+';

export const LEAD_TIME_BUCKET_ORDER: LeadTimeBucketId[] = ['31+', '15-30', '8-14', '0-7'];

export const LEAD_TIME_BUCKET_LABEL: Record<LeadTimeBucketId, string> = {
  '0-7': '0–7 days before departure',
  '8-14': '8–14 days before departure',
  '15-30': '15–30 days before departure',
  '31+': '31+ days before departure',
};

export function routeKey(flight: Flight): string {
  return `${flight.departure.code}-${flight.arrival.code}`;
}

export function leadTimeBucketFromDays(daysBeforeDeparture: number): LeadTimeBucketId {
  const d = Math.max(0, Math.floor(daysBeforeDeparture));
  if (d <= 7) return '0-7';
  if (d <= 14) return '8-14';
  if (d <= 30) return '15-30';
  return '31+';
}

/** Mock catalog dates can be in the past; roll the departure forward until it is on/after the anchor so lead times stay meaningful. */
function alignDepartureAfter(anchor: Date, departure: Date): Date {
  const d = new Date(departure);
  const t = anchor.getTime();
  while (d.getTime() < t) {
    d.setFullYear(d.getFullYear() + 1);
  }
  return d;
}

function parseBookingDates(b: Booking): Booking {
  return {
    ...b,
    createdAt: new Date(b.createdAt as unknown as string | Date),
    updatedAt: new Date(b.updatedAt as unknown as string | Date),
  };
}

/** Reads every stored booking (all users) for aggregate price insights. Client-only. */
export function loadAllBookingsFromStorage(): Booking[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem('bookings') || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.map((b: Booking) => parseBookingDates(b));
  } catch {
    return [];
  }
}

export interface BookingSample {
  booking: Booking;
  flight: Flight;
  routeKey: string;
  listPrice: number;
  paidPerTicket: number;
  daysBeforeDeparture: number;
  bucket: LeadTimeBucketId;
}

export function buildSamplesFromBookings(bookings: Booking[], flights: Flight[]): BookingSample[] {
  const byId = new Map(flights.map((f) => [f.id, f]));
  const out: BookingSample[] = [];

  for (const booking of bookings) {
    const flight = byId.get(booking.flightId);
    if (!flight) continue;

    const booked = new Date(booking.createdAt);
    const depAligned = alignDepartureAfter(booked, new Date(flight.departure.time));
    const dayMs = 24 * 60 * 60 * 1000;
    const daysBeforeDeparture = Math.max(0, (depAligned.getTime() - booked.getTime()) / dayMs);

    const n = Math.max(booking.passengers?.length ?? 1, 1);
    const paidPerTicket = booking.totalPrice / n;

    out.push({
      booking,
      flight,
      routeKey: routeKey(flight),
      listPrice: flight.price,
      paidPerTicket,
      daysBeforeDeparture,
      bucket: leadTimeBucketFromDays(daysBeforeDeparture),
    });
  }

  return out;
}

export interface RouteBucketStats {
  bucket: LeadTimeBucketId;
  count: number;
  avgPaidPerTicket: number;
  avgRatio: number;
}

export function aggregateByRouteAndBucket(samples: BookingSample[], rk: string): RouteBucketStats[] {
  const buckets = LEAD_TIME_BUCKET_ORDER;
  return buckets.map((bucket) => {
    const subset = samples.filter((s) => s.routeKey === rk && s.bucket === bucket);
    if (subset.length === 0) {
      return { bucket, count: 0, avgPaidPerTicket: 0, avgRatio: 0 };
    }
    const avgPaid = subset.reduce((a, s) => a + s.paidPerTicket, 0) / subset.length;
    const avgRatio =
      subset.reduce((a, s) => a + s.paidPerTicket / s.listPrice, 0) / subset.length;
    return { bucket, count: subset.length, avgPaidPerTicket: avgPaid, avgRatio };
  });
}

export interface PredictionFactorStep {
  key: string;
  title: string;
  detail: string;
  multiplier: number;
  priceAfter: number;
}

export interface PricePrediction {
  listPricePerTicket: number;
  /** After destination, season, lead time, seats, routing, cabin — before booking history. */
  modelPricePerTicket: number;
  predictedPerTicket: number;
  steps: PredictionFactorStep[];
  historyBlend?: {
    weight: number;
    observedRatio: number;
    impliedFromHistory: number;
    source: 'same-lead-time' | 'route-wide' | 'single-booking';
    detail: string;
  };
  destinationSummary: string;
  seasonSummary: string;
  confidence: 'high' | 'medium' | 'low';
  daysUntilDeparture: number;
  currentBucket: LeadTimeBucketId;
  explanation: string;
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

function pushStep(
  steps: PredictionFactorStep[],
  key: string,
  title: string,
  detail: string,
  multiplier: number,
  running: number
): number {
  const next = roundMoney(running * multiplier);
  steps.push({ key, title, detail, multiplier, priceAfter: next });
  return next;
}

function resolveHistoryRatio(
  currentBucket: LeadTimeBucketId,
  routeSamples: BookingSample[],
  bucketSamples: BookingSample[]
): { ratio: number; source: NonNullable<PricePrediction['historyBlend']>['source']; detail: string } | null {
  if (bucketSamples.length >= 1) {
    const avgRatio =
      bucketSamples.reduce((a, s) => a + s.paidPerTicket / s.listPrice, 0) / bucketSamples.length;
    return {
      ratio: avgRatio,
      source: 'same-lead-time',
      detail: `Average paid ÷ list for this route when booking ${LEAD_TIME_BUCKET_LABEL[currentBucket].toLowerCase()}.`,
    };
  }
  if (routeSamples.length >= 2) {
    const avgRatio =
      routeSamples.reduce((a, s) => a + s.paidPerTicket / s.listPrice, 0) / routeSamples.length;
    return {
      ratio: avgRatio,
      source: 'route-wide',
      detail: 'Average paid ÷ list across all lead times on this route (your window had no samples).',
    };
  }
  if (routeSamples.length === 1) {
    const r = routeSamples[0].paidPerTicket / routeSamples[0].listPrice;
    return {
      ratio: r,
      source: 'single-booking',
      detail: 'Single past booking on this route.',
    };
  }
  return null;
}

/**
 * Multi-factor estimate: destination popularity, local travel season at arrival, lead time, seat scarcity,
 * stops, cabin tier; then a weighted blend with observed paid/list ratios from prior bookings when available.
 */
export function predictPriceForFlight(
  flight: Flight,
  referenceDate: Date,
  samples: BookingSample[]
): PricePrediction {
  const listPricePerTicket = flight.price;
  const rk = routeKey(flight);
  const depAligned = alignDepartureAfter(referenceDate, new Date(flight.departure.time));
  const refMs = referenceDate.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  const daysUntilDeparture = Math.max(0, (depAligned.getTime() - refMs) / dayMs);
  const currentBucket = leadTimeBucketFromDays(daysUntilDeparture);

  const dest = getDestinationProfile(flight.arrival.code);
  const season = seasonAtDestination(depAligned, dest.climate);
  const popMult = popularityMultiplier(dest.popularity);
  const lead = leadTimeMultiplier(daysUntilDeparture);
  const scarce = scarcityMultiplier(flight);
  const stops = stopsMultiplier(flight.stops);
  const cabin = cabinTierMultiplier(flight.cabin);

  const steps: PredictionFactorStep[] = [];
  let running = listPricePerTicket;

  steps.push({
    key: 'base',
    title: 'Catalog list fare',
    detail: 'Per-passenger list price for this cabin and itinerary.',
    multiplier: 1,
    priceAfter: roundMoney(running),
  });

  running = pushStep(
    steps,
    'destination',
    'Destination popularity',
    `${dest.cityLabel}: global demand index ${(dest.popularity * 100).toFixed(0)}% → fare pressure ×${popMult.toFixed(3)}`,
    popMult,
    running
  );

  running = pushStep(
    steps,
    'season',
    `Season at destination (${season.monthName})`,
    `${season.label} → ×${season.multiplier.toFixed(3)}`,
    season.multiplier,
    running
  );

  running = pushStep(
    steps,
    'lead',
    'Booking timing',
    `${lead.label} → ×${lead.multiplier.toFixed(3)}`,
    lead.multiplier,
    running
  );

  running = pushStep(
    steps,
    'scarcity',
    'Seat availability',
    `${scarce.label} → ×${scarce.multiplier.toFixed(3)}`,
    scarce.multiplier,
    running
  );

  running = pushStep(
    steps,
    'stops',
    'Routing',
    `${stops.label} → ×${stops.multiplier.toFixed(3)}`,
    stops.multiplier,
    running
  );

  running = pushStep(
    steps,
    'cabin',
    'Cabin positioning',
    `${cabin.label} → ×${cabin.multiplier.toFixed(3)}`,
    cabin.multiplier,
    running
  );

  const modelPricePerTicket = running;

  const routeSamples = samples.filter((s) => s.routeKey === rk);
  const bucketSamples = routeSamples.filter((s) => s.bucket === currentBucket);
  const hist = resolveHistoryRatio(currentBucket, routeSamples, bucketSamples);

  let predictedPerTicket = modelPricePerTicket;
  let historyBlend: PricePrediction['historyBlend'];
  let confidence: PricePrediction['confidence'] = 'low';

  if (hist) {
    const impliedFromHistory = roundMoney(listPricePerTicket * hist.ratio);
    const n =
      hist.source === 'same-lead-time'
        ? bucketSamples.length
        : hist.source === 'route-wide'
          ? routeSamples.length
          : 1;
    const weight = Math.min(0.42, 0.12 + n * 0.07);
    predictedPerTicket = roundMoney(
      modelPricePerTicket * (1 - weight) + impliedFromHistory * weight
    );
    const blendMult = modelPricePerTicket > 0 ? predictedPerTicket / modelPricePerTicket : 1;
    historyBlend = {
      weight,
      observedRatio: hist.ratio,
      impliedFromHistory,
      source: hist.source,
      detail: hist.detail,
    };
    steps.push({
      key: 'history',
      title: 'Past bookings (market anchor)',
      detail: `${hist.detail} Blend weight ${(weight * 100).toFixed(0)}% toward ${formatUsd(impliedFromHistory)} (×${blendMult.toFixed(3)} vs model).`,
      multiplier: blendMult,
      priceAfter: predictedPerTicket,
    });
    confidence =
      hist.source === 'same-lead-time' && n >= 3
        ? 'high'
        : hist.source === 'same-lead-time' || n >= 3
          ? 'medium'
          : 'low';
  } else {
    confidence = 'low';
  }

  const destinationSummary = `${dest.cityLabel} (${dest.code}) · popularity-driven demand adjustment`;
  const seasonSummary = `${season.monthName}: ${season.label}`;

  const explanation =
    'The model starts from the list fare, then adjusts for how popular the destination is, what month you travel there, how soon you fly, how full the flight looks, connections, and cabin. ' +
    (historyBlend
      ? 'Finally it pulls the result slightly toward what people recently paid on this route in your browser.'
      : 'Add completed bookings to anchor the estimate to real paid fares for this route.');

  return {
    listPricePerTicket,
    modelPricePerTicket,
    predictedPerTicket,
    steps,
    historyBlend,
    destinationSummary,
    seasonSummary,
    confidence,
    daysUntilDeparture,
    currentBucket,
    explanation,
  };
}

function formatUsd(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}
