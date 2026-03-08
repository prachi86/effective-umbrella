'use client';

import { useState, useRef, useEffect } from 'react';
import { Airport, searchAirports } from '@/lib/airports';

interface Props {
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
  label: string;
}

export default function AirportAutocomplete({ value, onChange, placeholder, label }: Props) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<Airport[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleInput(val: string) {
    setQuery(val);
    if (val.length >= 1) {
      setResults(searchAirports(val));
      setOpen(true);
    } else {
      setResults([]);
      setOpen(false);
    }
    // Clear selection if user is typing
    if (value && val !== value) onChange('');
  }

  function select(airport: Airport) {
    setQuery(`${airport.city} (${airport.code})`);
    onChange(airport.code);
    setOpen(false);
    setResults([]);
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
        {label}
      </label>
      <input
        type="text"
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => query.length >= 1 && setOpen(true)}
        placeholder={placeholder ?? 'City or airport code'}
        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-gray-900 bg-white transition"
      />
      {open && results.length > 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          {results.map((airport) => (
            <button
              key={airport.code}
              type="button"
              onMouseDown={() => select(airport)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 text-left transition"
            >
              <span className="text-sm font-bold text-blue-700 w-10">{airport.code}</span>
              <div>
                <div className="text-sm font-medium text-gray-900">{airport.city}</div>
                <div className="text-xs text-gray-400">{airport.name}, {airport.state}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
