import { NextRequest, NextResponse } from 'next/server';
import { aggregateFlights } from '@/lib/flight-aggregator';
import { FlightSearch } from '@/types';
import { z } from 'zod';

const schema = z.object({
  origin: z.string().length(3),
  destination: z.string().length(3),
  departDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  flexibility: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  airlines: z.array(z.string()).default([]),
  passengers: z.number().min(1).max(9).default(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const search: FlightSearch = schema.parse(body);
    const results = await aggregateFlights(search);
    return NextResponse.json({ results });
  } catch (err) {
    console.error('[flights]', err);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
