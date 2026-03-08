import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { PricePrediction } from '@/types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const schema = z.object({
  origin: z.string().length(3),
  destination: z.string().length(3),
  departDate: z.string(),
  airlines: z.array(z.string()).default([]),
  flexibility: z.number().default(0),
  currentPrice: z.number().optional(),
  userType: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const params = schema.parse(body);

    const today = new Date().toISOString().split('T')[0];
    const daysUntilFlight = Math.round(
      (new Date(params.departDate).getTime() - Date.now()) / 86_400_000
    );

    const prompt = `You are an expert flight price analyst with deep knowledge of US domestic airfare pricing patterns.

Flight Search Details:
- Route: ${params.origin} → ${params.destination} (one-way, domestic US)
- Departure Date: ${params.departDate}
- Days Until Flight: ${daysUntilFlight}
- Airlines Requested: ${params.airlines.length ? params.airlines.join(', ') : 'Any airline'}
- Date Flexibility: ±${params.flexibility} days
- Current Lowest Price Found: ${params.currentPrice ? `$${params.currentPrice}` : 'unknown'}
- Traveler Type: ${params.userType ?? 'general'}
- Analysis Date: ${today}

Analyze this flight search using:
1. Historical seasonal pricing patterns for this route and travel month
2. Day-of-week pricing (Tuesday/Wednesday departures are typically 10-20% cheaper)
3. Advance booking window: flights often peak 1-3 weeks before departure
4. Route competition level between airlines on this specific corridor
5. Whether the current price represents good, average, or poor value
6. Holiday/peak travel periods that could affect pricing in the next 10 days

Provide your forecast as a JSON object with EXACTLY these fields:
{
  "trend": "increasing" | "decreasing" | "stable",
  "trendPercent": <number: expected % change in next 10 days, positive = going up>,
  "confidence": <integer 0-100: your confidence in this prediction>,
  "recommendation": "book_now" | "wait",
  "waitDays": <integer: days to wait if recommendation is "wait"; 0 if "book_now">,
  "reasoning": "<2-3 concise sentences explaining your recommendation for this specific route and date>",
  "bestDayToBook": "<specific actionable advice, e.g. 'Book on Tuesday morning' or 'Wait until next Wednesday'>",
  "priceFactors": ["<factor 1>", "<factor 2>", "<factor 3>"]
}

Return ONLY the JSON object — no markdown fences, no extra text.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = (message.content[0] as { type: string; text: string }).text.trim();
    const prediction: PricePrediction = JSON.parse(raw);

    return NextResponse.json(prediction);
  } catch (err) {
    console.error('[predict]', err);
    // Return a sensible fallback so the UI never breaks
    const fallback: PricePrediction = {
      trend: 'stable',
      trendPercent: 0,
      confidence: 40,
      recommendation: 'book_now',
      waitDays: 0,
      reasoning: 'Unable to generate a real-time prediction. Based on general patterns, booking sooner is usually safer for domestic US flights within 30 days.',
      bestDayToBook: 'Tuesday or Wednesday mornings typically offer the best fares.',
      priceFactors: ['Booking window', 'Seasonal demand', 'Route competition'],
    };
    return NextResponse.json(fallback);
  }
}
