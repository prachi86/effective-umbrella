import { NextRequest, NextResponse } from 'next/server';
import { createAlert, getAllAlerts, deleteAlert } from '@/lib/alerts-store';
import { z } from 'zod';

const createSchema = z.object({
  email: z.string().email(),
  userType: z.enum(['business', 'budget', 'frequent', 'leisure']),
  notificationFrequency: z.enum(['immediate', 'daily', 'significant']),
  search: z.object({
    origin: z.string().length(3),
    destination: z.string().length(3),
    departDate: z.string(),
    flexibility: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    airlines: z.array(z.string()),
    passengers: z.number(),
  }),
  baselinePrice: z.number(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = createSchema.parse(body);
    const alert = createAlert(data);
    return NextResponse.json({ alert }, { status: 201 });
  } catch (err) {
    console.error('[alerts POST]', err);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function GET() {
  const alerts = getAllAlerts();
  return NextResponse.json({ alerts });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  deleteAlert(id);
  return NextResponse.json({ success: true });
}
