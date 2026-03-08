'use client';

import { AggregatedResult, OTASource } from '@/types';
import { format, parseISO } from 'date-fns';

interface Props {
  results: AggregatedResult[];
  targetDate: string; // The originally requested date
}

const OTA_LABELS: Record<OTASource, { name: string; color: string }> = {
  google_flights: { name: 'Google Flights', color: 'bg-blue-100 text-blue-700' },
  expedia: { name: 'Expedia', color: 'bg-yellow-100 text-yellow-700' },
  kayak: { name: 'Kayak', color: 'bg-orange-100 text-orange-700' },
  orbitz: { name: 'Orbitz', color: 'bg-purple-100 text-purple-700' },
  priceline: { name: 'Priceline', color: 'bg-green-100 text-green-700' },
};

export default function FlightResults({ results, targetDate }: Props) {
  // Find the overall cheapest date
  const cheapestOverall = results.reduce((min, r) =>
    r.cheapest.price < min.cheapest.price ? r : min
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Cheapest Options {results.length > 1 && `across ${results.length} dates`}
        </h2>
        <span className="text-sm text-gray-500">
          Best: <strong className="text-green-600">${cheapestOverall.cheapest.price}</strong> on{' '}
          {format(parseISO(cheapestOverall.date), 'MMM d')}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {results.map((result) => {
          const { date, cheapest, allOffers } = result;
          const isTarget = date === targetDate;
          const isCheapest = date === cheapestOverall.date;
          const dayLabel = format(parseISO(date), 'EEEE, MMM d');
          const otaMeta = OTA_LABELS[cheapest.source] ?? OTA_LABELS.google_flights;

          return (
            <div
              key={date}
              className={`rounded-2xl border-2 overflow-hidden transition ${
                isCheapest
                  ? 'border-green-400 shadow-md'
                  : isTarget
                  ? 'border-blue-200'
                  : 'border-gray-100'
              }`}
            >
              {/* Card header */}
              <div
                className={`px-5 py-3 flex items-center justify-between ${
                  isCheapest ? 'bg-green-50' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800">{dayLabel}</span>
                  {isTarget && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      Your date
                    </span>
                  )}
                  {isCheapest && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-200 text-green-800 font-semibold">
                      ✨ Best Price
                    </span>
                  )}
                </div>
                <span className="text-2xl font-bold text-gray-900">${cheapest.price}</span>
              </div>

              {/* Card body */}
              <div className="px-5 py-4 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-semibold text-gray-900">{cheapest.airline}</div>
                    <div className="text-sm text-gray-500">
                      {cheapest.departureTime} → {cheapest.arrivalTime} · {cheapest.duration} ·{' '}
                      {cheapest.stops === 0 ? 'Nonstop' : `${cheapest.stops} stop`}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${otaMeta.color}`}>
                    {otaMeta.name}
                  </span>
                </div>

                {/* Other airline prices (collapsed) */}
                {allOffers.length > 1 && (
                  <details className="mb-3">
                    <summary className="text-sm text-blue-600 cursor-pointer hover:text-blue-800">
                      Compare {allOffers.length} airlines
                    </summary>
                    <div className="mt-2 space-y-1">
                      {allOffers.slice(0, 6).map((offer) => (
                        <div
                          key={offer.airline + offer.price}
                          className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0"
                        >
                          <span className="text-gray-700">{offer.airline}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-gray-500 text-xs">{offer.stops === 0 ? 'Nonstop' : `${offer.stops} stop`}</span>
                            <span className="font-semibold text-gray-900">${offer.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                {/* CTA */}
                <a
                  href={cheapest.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
                >
                  View Cheapest on {otaMeta.name} →
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
