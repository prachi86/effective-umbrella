export interface Airline {
  code: string;
  name: string;
  logo: string; // emoji placeholder
}

export const US_AIRLINES: Airline[] = [
  { code: 'AA', name: 'American Airlines', logo: '🦅' },
  { code: 'DL', name: 'Delta Air Lines', logo: '✈️' },
  { code: 'UA', name: 'United Airlines', logo: '🌐' },
  { code: 'WN', name: 'Southwest Airlines', logo: '🤠' },
  { code: 'B6', name: 'JetBlue Airways', logo: '💙' },
  { code: 'AS', name: 'Alaska Airlines', logo: '🏔️' },
  { code: 'NK', name: 'Spirit Airlines', logo: '💛' },
  { code: 'F9', name: 'Frontier Airlines', logo: '🦁' },
  { code: 'G4', name: 'Allegiant Air', logo: '🎲' },
  { code: 'SY', name: 'Sun Country Airlines', logo: '☀️' },
];

export function getAirline(code: string): Airline | undefined {
  return US_AIRLINES.find((a) => a.code === code);
}
