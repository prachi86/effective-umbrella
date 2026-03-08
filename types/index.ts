// ─── User Preferences ────────────────────────────────────────────────────────

export type UserType =
  | 'business'      // Corporate traveler — prioritizes reliability & speed
  | 'budget'        // Price-first traveler
  | 'frequent'      // Loyalty-points maximizer
  | 'leisure';      // Occasional traveler, flexible on timing

export type NotificationFrequency =
  | 'immediate'     // Any price drop
  | 'daily'         // Daily digest
  | 'significant';  // Only 20%+ drops

export interface UserPreferences {
  userType: UserType;
  notificationFrequency: NotificationFrequency;
  email: string;
}

// ─── Search ───────────────────────────────────────────────────────────────────

export interface FlightSearch {
  origin: string;         // IATA code e.g. "JFK"
  destination: string;    // IATA code e.g. "LAX"
  departDate: string;     // "YYYY-MM-DD"
  flexibility: 0 | 1 | 2 | 3; // ± days
  airlines: string[];     // airline codes; empty = any
  passengers: number;
}

// ─── Flight Data ─────────────────────────────────────────────────────────────

export interface FlightOffer {
  date: string;           // "YYYY-MM-DD"
  airline: string;        // e.g. "Delta Air Lines"
  airlineCode: string;    // e.g. "DL"
  price: number;          // USD
  duration: string;       // e.g. "5h 15m"
  stops: number;
  source: OTASource;
  bookingUrl: string;
  departureTime: string;  // e.g. "8:30 AM"
  arrivalTime: string;    // e.g. "11:45 AM"
}

export type OTASource = 'google_flights' | 'expedia' | 'kayak' | 'orbitz' | 'priceline';

export interface AggregatedResult {
  date: string;
  cheapest: FlightOffer;
  allOffers: FlightOffer[];
}

// ─── Price Prediction ─────────────────────────────────────────────────────────

export interface PricePrediction {
  trend: 'increasing' | 'decreasing' | 'stable';
  trendPercent: number;       // positive = going up
  confidence: number;         // 0–100
  recommendation: 'book_now' | 'wait';
  waitDays: number;
  reasoning: string;
  bestDayToBook: string;
  priceFactors: string[];
}

// ─── Price Alert ──────────────────────────────────────────────────────────────

export interface PriceAlert {
  id: string;
  email: string;
  search: FlightSearch;
  userType: UserType;
  notificationFrequency: NotificationFrequency;
  baselinePrice: number;
  lastCheckedAt: string;
  createdAt: string;
}
