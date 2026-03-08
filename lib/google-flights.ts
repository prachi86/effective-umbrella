import { FlightSearch } from '@/types';
import { addDays, format } from 'date-fns';

/**
 * Builds a Google Flights search URL for a specific date.
 * Uses the query-string format which works without encoding the tfs protobuf blob.
 */
export function buildGoogleFlightsUrl(params: {
  origin: string;
  destination: string;
  departDate: string;
  airlines?: string[];
}): string {
  const { origin, destination, departDate, airlines } = params;

  // Simple, human-readable Google Travel query
  const queryParts = [
    `Flights from ${origin} to ${destination} on ${departDate}`,
    airlines?.length ? `on ${airlines.join(' or ')}` : '',
  ].filter(Boolean);

  const q = encodeURIComponent(queryParts.join(' '));
  return `https://www.google.com/travel/flights?q=${q}`;
}

/**
 * Expedia one-way search URL (direct link format).
 */
export function buildExpediaUrl(params: {
  origin: string;
  destination: string;
  departDate: string;
  passengers?: number;
}): string {
  const { origin, destination, departDate, passengers = 1 } = params;
  const dateParts = departDate.split('-');
  // Expedia format: /Flights-Search?trip=oneway&leg1=from:JFK,to:LAX,departure:03/15/2026TANYT&passengers=adults:1
  const expediaDate = `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}TANYT`;
  return (
    `https://www.expedia.com/Flights-Search?trip=oneway` +
    `&leg1=from:${origin},to:${destination},departure:${expediaDate}` +
    `&passengers=adults:${passengers}&options=cabinclass:economy`
  );
}

/**
 * Kayak one-way search URL.
 */
export function buildKayakUrl(params: {
  origin: string;
  destination: string;
  departDate: string;
  passengers?: number;
}): string {
  const { origin, destination, departDate, passengers = 1 } = params;
  // Kayak format: /flights/JFK-LAX/2026-03-15/1adults
  return `https://www.kayak.com/flights/${origin}-${destination}/${departDate}/${passengers}adults`;
}

/**
 * Priceline search URL.
 */
export function buildPricelineUrl(params: {
  origin: string;
  destination: string;
  departDate: string;
}): string {
  const { origin, destination, departDate } = params;
  const q = encodeURIComponent(`${origin} to ${destination} ${departDate}`);
  return `https://www.priceline.com/fly/search?q=${q}`;
}

/**
 * Generates all booking URLs for a given date across all OTAs.
 */
export function buildAllOtaUrls(params: {
  origin: string;
  destination: string;
  departDate: string;
  airlines?: string[];
  passengers?: number;
}) {
  return {
    google_flights: buildGoogleFlightsUrl(params),
    expedia: buildExpediaUrl(params),
    kayak: buildKayakUrl(params),
    priceline: buildPricelineUrl(params),
  };
}

/**
 * Returns the array of departure dates to search, incorporating date flexibility.
 */
export function getSearchDates(search: FlightSearch): string[] {
  const base = new Date(search.departDate + 'T12:00:00');
  const dates: string[] = [];

  for (let offset = -search.flexibility; offset <= search.flexibility; offset++) {
    dates.push(format(addDays(base, offset), 'yyyy-MM-dd'));
  }

  return dates;
}
