'use client';

import { useState } from 'react';
import AirportAutocomplete from './AirportAutocomplete';
import { US_AIRLINES } from '@/lib/airlines';
import { FlightSearch, UserType, NotificationFrequency } from '@/types';

interface Props {
  userType: UserType;
  notificationFrequency: NotificationFrequency;
  onSearch: (search: FlightSearch, email: string) => void;
  loading: boolean;
}

const FLEXIBILITY_OPTIONS = [
  { value: 0, label: 'Exact date' },
  { value: 1, label: '±1 day' },
  { value: 2, label: '±2 days' },
  { value: 3, label: '±3 days' },
] as const;

export default function SearchForm({ userType, notificationFrequency, onSearch, loading }: Props) {
  const today = new Date().toISOString().split('T')[0];

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [flexibility, setFlexibility] = useState<0 | 1 | 2 | 3>(0);
  const [airlines, setAirlines] = useState<string[]>([]);
  const [passengers, setPassengers] = useState(1);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  function toggleAirline(code: string) {
    setAirlines((prev) =>
      prev.includes(code) ? prev.filter((a) => a !== code) : [...prev, code]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!origin || origin.length !== 3) { setError('Please select a valid origin airport.'); return; }
    if (!destination || destination.length !== 3) { setError('Please select a valid destination airport.'); return; }
    if (origin === destination) { setError('Origin and destination cannot be the same.'); return; }
    if (!departDate) { setError('Please select a departure date.'); return; }
    if (!email) { setError('Please enter your email for price alerts.'); return; }

    onSearch({ origin, destination, departDate, flexibility, airlines, passengers }, email);
  }

  const userTypeLabels: Record<UserType, string> = {
    business: '💼 Business',
    budget: '💰 Budget',
    frequent: '🏅 Frequent Flyer',
    leisure: '🌴 Leisure',
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Personalization chip */}
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
          {userTypeLabels[userType]} traveler
        </span>
        <span className="text-gray-400 text-sm">·</span>
        <span className="text-gray-500 text-sm">
          {notificationFrequency === 'immediate' && '⚡ Instant alerts'}
          {notificationFrequency === 'significant' && '🎯 Big deals only'}
          {notificationFrequency === 'daily' && '📅 Daily digest'}
        </span>
      </div>

      {/* Route */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AirportAutocomplete
          label="From"
          value={origin}
          onChange={setOrigin}
          placeholder="e.g. New York or JFK"
        />
        <AirportAutocomplete
          label="To"
          value={destination}
          onChange={setDestination}
          placeholder="e.g. Los Angeles or LAX"
        />
      </div>

      {/* Date + Flexibility */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Departure Date
          </label>
          <input
            type="date"
            min={today}
            value={departDate}
            onChange={(e) => setDepartDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-gray-900 transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Date Flexibility
          </label>
          <div className="grid grid-cols-4 gap-1">
            {FLEXIBILITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFlexibility(opt.value as 0 | 1 | 2 | 3)}
                className={`py-3 rounded-xl text-sm font-medium transition border-2 ${
                  flexibility === opt.value
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Passengers */}
      <div className="flex items-center gap-4">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Passengers
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPassengers(Math.max(1, passengers - 1))}
            className="w-8 h-8 rounded-full border border-gray-300 text-gray-700 flex items-center justify-center hover:bg-gray-50 transition"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold text-gray-900">{passengers}</span>
          <button
            type="button"
            onClick={() => setPassengers(Math.min(9, passengers + 1))}
            className="w-8 h-8 rounded-full border border-gray-300 text-gray-700 flex items-center justify-center hover:bg-gray-50 transition"
          >
            +
          </button>
        </div>
      </div>

      {/* Airline selector */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Airlines <span className="text-gray-400 font-normal normal-case">(optional — leave blank to search all)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {US_AIRLINES.map((airline) => (
            <button
              key={airline.code}
              type="button"
              onClick={() => toggleAirline(airline.code)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border-2 transition ${
                airlines.includes(airline.code)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
              }`}
            >
              <span>{airline.logo}</span>
              {airline.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Email for alerts */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
          Email for Price Alerts
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-gray-900 transition"
        />
        <p className="text-xs text-gray-400 mt-1">
          We'll notify you only when prices move — never spam.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-lg transition shadow-md"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Finding cheapest flights…
          </span>
        ) : (
          '🔍 Find Cheapest Flights'
        )}
      </button>
    </form>
  );
}
