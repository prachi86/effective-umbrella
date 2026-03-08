/**
 * Flight price aggregator.
 *
 * Strategy:
 *  1. Primary: SerpAPI Google Flights (structured data, no scraping).
 *  2. Fallback: Mock data seeded from realistic pricing patterns.
 *
 * To enable real data: set SERPAPI_KEY in .env.local
 */

import { FlightOffer, FlightSearch, OTASource, AggregatedResult } from '@/types';
import { buildAllOtaUrls, getSearchDates } from './google-flights';
import { US_AIRLINES } from './airlines';

// ─── SerpAPI ──────────────────────────────────────────────────────────────────

async function fetchSerpApiFlights(params: {
  origin: string;
  destination: string;
  date: string;
  airlines?: string[];
}): Promise<FlightOffer[]> {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey || apiKey === 'your_serpapi_key_here') return [];

  try {
    const searchParams = new URLSearchParams({
      engine: 'google_flights',
      api_key: apiKey,
      departure_id: params.origin,
      arrival_id: params.destination,
      outbound_date: params.date,
      type: '2', // one-way
      currency: 'USD',
      hl: 'en',
    });

    const res = await fetch(
      `https://serpapi.com/search?${searchParams.toString()}`,
      { next: { revalidate: 300 } } // cache 5 min
    );

    if (!res.ok) return [];

    const data = await res.json();
    const bestFlights: FlightOffer[] = [];

    const itineraries = [
      ...(data.best_flights || []),
      ...(data.other_flights || []),
    ];

    for (const itinerary of itineraries.slice(0, 10)) {
      const leg = itinerary.flights?.[0];
      if (!leg) continue;

      const airlineCode = leg.airline_logo
        ? leg.airline
        : (params.airlines?.[0] ?? 'AA');

      // Filter by selected airlines if specified
      if (
        params.airlines?.length &&
        !params.airlines.some((a) => a === airlineCode)
      ) {
        continue;
      }

      const urls = buildAllOtaUrls({
        origin: params.origin,
        destination: params.destination,
        departDate: params.date,
        airlines: params.airlines,
      });

      bestFlights.push({
        date: params.date,
        airline: leg.airline || 'Unknown',
        airlineCode,
        price: itinerary.price,
        duration: itinerary.total_duration
          ? `${Math.floor(itinerary.total_duration / 60)}h ${itinerary.total_duration % 60}m`
          : '—',
        stops: (itinerary.flights?.length ?? 1) - 1,
        source: 'google_flights',
        bookingUrl: urls.google_flights,
        departureTime: leg.departure_airport?.time ?? '—',
        arrivalTime:
          itinerary.flights?.[itinerary.flights.length - 1]?.arrival_airport
            ?.time ?? '—',
      });
    }

    return bestFlights;
  } catch {
    return [];
  }
}

// ─── Realistic mock prices ────────────────────────────────────────────────────

const ROUTE_BASE_PRICES: Record<string, number> = {
  'JFK-LAX': 280, 'LAX-JFK': 280, 'JFK-MIA': 180, 'MIA-JFK': 180,
  'ORD-LAX': 220, 'LAX-ORD': 220, 'ATL-JFK': 160, 'JFK-ATL': 160,
  'SFO-JFK': 310, 'JFK-SFO': 310, 'DFW-LAX': 190, 'LAX-DFW': 190,
  'BOS-MIA': 170, 'MIA-BOS': 170, 'SEA-LAX': 150, 'LAX-SEA': 150,
  'DEN-LAX': 130, 'LAX-DEN': 130, 'LAS-LAX': 80,  'LAX-LAS': 80,
};

function seedRandom(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) / 2147483648;
}

function getMockPrice(origin: string, destination: string, date: string): number {
  const key = `${origin}-${destination}`;
  const base = ROUTE_BASE_PRICES[key] ?? Math.floor(150 + seedRandom(key) * 300);
  // Add date-based variance ±30%
  const variance = (seedRandom(date + key) - 0.5) * 0.6;
  return Math.round(base * (1 + variance) / 5) * 5; // round to $5
}

function getMockOffers(
  origin: string,
  destination: string,
  date: string,
  airlines: string[]
): FlightOffer[] {
  const targetAirlines =
    airlines.length > 0
      ? US_AIRLINES.filter((a) => airlines.includes(a.code))
      : US_AIRLINES.slice(0, 4);

  const urls = buildAllOtaUrls({ origin, destination, departDate: date, airlines });

  const hours = [6, 8, 10, 14, 17, 20];
  const otaSources: OTASource[] = ['google_flights', 'expedia', 'kayak', 'priceline'];
  const otaUrls = [urls.google_flights, urls.expedia, urls.kayak, urls.priceline];

  return targetAirlines.map((airline, i) => {
    const basePrice = getMockPrice(origin, destination, date);
    const airlineVariance = (seedRandom(airline.code + date) - 0.3) * 0.2;
    const price = Math.round(basePrice * (1 + airlineVariance) / 5) * 5;

    const deptHour = hours[i % hours.length];
    const durationMinutes =
      120 + Math.floor(seedRandom(origin + destination + airline.code) * 240);
    const arrivalHour = Math.floor(
      (deptHour * 60 + durationMinutes) / 60
    ) % 24;

    const fmt = (h: number) =>
      `${h === 0 ? 12 : h > 12 ? h - 12 : h}:${String(Math.floor(seedRandom(h + airline.code) * 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;

    const otaIdx = i % otaSources.length;

    return {
      date,
      airline: airline.name,
      airlineCode: airline.code,
      price,
      duration: `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`,
      stops: durationMinutes > 300 ? 1 : 0,
      source: otaSources[otaIdx],
      bookingUrl: otaUrls[otaIdx],
      departureTime: fmt(deptHour),
      arrivalTime: fmt(arrivalHour),
    };
  });
}

// ─── Main aggregator ──────────────────────────────────────────────────────────

export async function aggregateFlights(
  search: FlightSearch
): Promise<AggregatedResult[]> {
  const dates = getSearchDates(search);

  const results = await Promise.all(
    dates.map(async (date): Promise<AggregatedResult> => {
      // Try real API first
      let offers = await fetchSerpApiFlights({
        origin: search.origin,
        destination: search.destination,
        date,
        airlines: search.airlines,
      });

      // Fallback to mock data
      if (offers.length === 0) {
        offers = getMockOffers(
          search.origin,
          search.destination,
          date,
          search.airlines
        );
      }

      const sorted = offers.sort((a, b) => a.price - b.price);

      return {
        date,
        cheapest: sorted[0],
        allOffers: sorted,
      };
    })
  );

  return results.sort((a, b) => a.date.localeCompare(b.date));
}
