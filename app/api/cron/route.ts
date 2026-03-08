/**
 * Price monitoring cron endpoint.
 * Call this route on a schedule (e.g. every hour via Vercel Cron or an external scheduler).
 * POST /api/cron  with header  Authorization: Bearer <CRON_SECRET>
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAllAlerts, updateAlertCheckedAt } from '@/lib/alerts-store';
import { aggregateFlights } from '@/lib/flight-aggregator';
import { sendPriceAlertEmail, shouldSendEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  // Simple bearer-token guard for the cron endpoint
  const auth = req.headers.get('authorization');
  const secret = process.env.CRON_SECRET;
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const alerts = getAllAlerts();
  const results: { id: string; status: string }[] = [];

  for (const alert of alerts) {
    try {
      const aggregated = await aggregateFlights(alert.search);
      if (!aggregated.length) continue;

      // Find the cheapest offer across all dates for this alert
      const allOffers = aggregated.flatMap((r) => r.allOffers);
      const cheapest = allOffers.sort((a, b) => a.price - b.price)[0];

      const send = shouldSendEmail({
        previousPrice: alert.baselinePrice,
        currentPrice: cheapest.price,
        frequency: alert.notificationFrequency,
        lastCheckedAt: alert.lastCheckedAt,
      });

      if (send) {
        await sendPriceAlertEmail({
          alert,
          currentOffer: cheapest,
          previousPrice: alert.baselinePrice,
          recommendation: cheapest.price < alert.baselinePrice ? 'book_now' : 'wait',
          reasoning: `The price dropped from $${alert.baselinePrice} to $${cheapest.price} on ${cheapest.airline}. This is a ${Math.round(((alert.baselinePrice - cheapest.price) / alert.baselinePrice) * 100)}% decrease.`,
        });
        results.push({ id: alert.id, status: 'emailed' });
      } else {
        results.push({ id: alert.id, status: 'no_change' });
      }

      updateAlertCheckedAt(alert.id, cheapest.price);
    } catch (err) {
      console.error(`[cron] Alert ${alert.id} failed:`, err);
      results.push({ id: alert.id, status: 'error' });
    }
  }

  return NextResponse.json({ checked: alerts.length, results });
}
