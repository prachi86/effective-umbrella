'use client';

import { useState } from 'react';
import Onboarding from '@/components/Onboarding';
import SearchForm from '@/components/SearchForm';
import FlightResults from '@/components/FlightResults';
import PricePrediction from '@/components/PricePrediction';
import AlertConfirmation from '@/components/AlertConfirmation';
import { UserType, NotificationFrequency, AggregatedResult, PricePrediction as Prediction, PriceAlert, FlightSearch } from '@/types';
import { getAirport } from '@/lib/airports';

interface Prefs {
  userType: UserType;
  notificationFrequency: NotificationFrequency;
}

type Phase = 'onboarding' | 'search' | 'results';

export default function Home() {
  const [phase, setPhase] = useState<Phase>('onboarding');
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AggregatedResult[] | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [alert, setAlert] = useState<PriceAlert | null>(null);
  const [lastSearch, setLastSearch] = useState<{ search: FlightSearch; email: string } | null>(null);
  const [error, setError] = useState('');

  function handleOnboardingComplete(p: Prefs) {
    setPrefs(p);
    setPhase('search');
  }

  async function handleSearch(search: FlightSearch, email: string) {
    setLoading(true);
    setError('');
    setResults(null);
    setPrediction(null);
    setAlert(null);
    setLastSearch({ search, email });

    try {
      // 1. Fetch flight results + prediction in parallel
      const [flightsRes, predictRes] = await Promise.all([
        fetch('/api/flights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(search),
        }),
        fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...search,
            userType: prefs?.userType,
          }),
        }),
      ]);

      if (!flightsRes.ok) throw new Error('Failed to load flight data');

      const { results: flightData }: { results: AggregatedResult[] } = await flightsRes.json();
      const pred: Prediction = await predictRes.json();

      setResults(flightData);
      setPrediction(pred);
      setPhase('results');

      // 2. Register price alert
      if (flightData.length > 0) {
        const cheapestPrice = Math.min(...flightData.map((r) => r.cheapest.price));
        const alertRes = await fetch('/api/alerts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            userType: prefs?.userType ?? 'leisure',
            notificationFrequency: prefs?.notificationFrequency ?? 'significant',
            search,
            baselinePrice: cheapestPrice,
          }),
        });
        if (alertRes.ok) {
          const { alert: newAlert } = await alertRes.json();
          setAlert(newAlert);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (phase === 'onboarding') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const origin = lastSearch ? getAirport(lastSearch.search.origin) : null;
  const destination = lastSearch ? getAirport(lastSearch.search.destination) : null;
  const routeLabel = origin && destination
    ? `${origin.city} (${origin.code}) → ${destination.city} (${destination.code})`
    : '';

  const cheapestOverall = results
    ? Math.min(...results.map((r) => r.cheapest.price))
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => { setPhase('search'); setResults(null); setPrediction(null); setAlert(null); }}
            className="flex items-center gap-2 font-bold text-gray-900 hover:text-blue-700 transition"
          >
            <span className="text-xl">✈️</span>
            <span>FlightWatch</span>
          </button>
          {prefs && (
            <button
              onClick={() => setPhase('onboarding')}
              className="text-sm text-gray-500 hover:text-blue-600 transition"
            >
              Change preferences
            </button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {phase === 'search' && prefs && (
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Find Your Flight</h1>
              <p className="text-gray-500 mt-1">
                One-way US domestic routes · AI price prediction included
              </p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <SearchForm
                userType={prefs.userType}
                notificationFrequency={prefs.notificationFrequency}
                onSearch={handleSearch}
                loading={loading}
              />
            </div>
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {phase === 'results' && results && prediction && prefs && lastSearch && (
          <>
            {/* Route summary + new search button */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{routeLabel}</h2>
                <p className="text-sm text-gray-500">
                  {lastSearch.search.departDate}
                  {lastSearch.search.flexibility > 0 && ` ±${lastSearch.search.flexibility} days`}
                  {' · '}{lastSearch.search.passengers} passenger{lastSearch.search.passengers !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => { setPhase('search'); setResults(null); setPrediction(null); setAlert(null); }}
                className="text-sm px-3 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
              >
                ← New Search
              </button>
            </div>

            {/* Alert confirmation */}
            {alert && (
              <AlertConfirmation alert={alert} onDismiss={() => setAlert(null)} />
            )}

            {/* Price prediction */}
            <PricePrediction
              prediction={prediction}
              route={routeLabel}
              currentPrice={cheapestOverall}
            />

            {/* Flight result cards */}
            <FlightResults
              results={results}
              targetDate={lastSearch.search.departDate}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-200 bg-white">
        <div className="max-w-2xl mx-auto px-4 py-6 text-center text-xs text-gray-400 space-y-1">
          <p>FlightWatch · AI-powered price predictions for busy professionals</p>
          <p>Prices shown are from multiple OTAs. Always verify on the booking site before purchasing.</p>
        </div>
      </footer>
    </div>
  );
}
