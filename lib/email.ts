import { PriceAlert, FlightOffer } from '@/types';

interface EmailPayload {
  alert: PriceAlert;
  currentOffer: FlightOffer;
  previousPrice: number;
  recommendation: string;
  reasoning: string;
}

/**
 * Sends a price drop email via Resend.
 * Only called when the drop is meaningful relative to user's notification preference.
 */
export async function sendPriceAlertEmail(payload: EmailPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey === 'your_resend_api_key_here') {
    console.log('[Email] Resend not configured — skipping email send.');
    return;
  }

  const { alert, currentOffer, previousPrice, recommendation, reasoning } = payload;
  const drop = previousPrice - currentOffer.price;
  const dropPct = Math.round((drop / previousPrice) * 100);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const subject =
    recommendation === 'book_now'
      ? `✈️ Book Now — ${currentOffer.airline} ${alert.search.origin}→${alert.search.destination} dropped $${drop} (${dropPct}% off)`
      : `📉 Price Alert — ${alert.search.origin}→${alert.search.destination} down ${dropPct}%`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, sans-serif; background: #f3f4f6; margin: 0; padding: 20px; }
    .card { background: white; border-radius: 12px; max-width: 520px; margin: 0 auto; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
    .header { background: #1e3a5f; color: white; padding: 24px; }
    .header h1 { margin: 0; font-size: 22px; }
    .header p { margin: 4px 0 0; opacity: .75; font-size: 14px; }
    .body { padding: 24px; }
    .price-row { display: flex; align-items: baseline; gap: 12px; margin: 16px 0; }
    .price-new { font-size: 40px; font-weight: 700; color: #16a34a; }
    .price-old { font-size: 18px; color: #9ca3af; text-decoration: line-through; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; }
    .badge-green { background: #dcfce7; color: #15803d; }
    .badge-amber { background: #fef9c3; color: #b45309; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
    .cta { display: block; background: #2563eb; color: white; text-align: center; padding: 14px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px; }
    .reasoning { background: #eff6ff; border-radius: 8px; padding: 14px; font-size: 14px; color: #1e40af; margin-top: 16px; line-height: 1.5; }
    .footer { padding: 16px 24px; background: #f9fafb; font-size: 12px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>✈️ FlightWatch Alert</h1>
      <p>${alert.search.origin} → ${alert.search.destination} · ${currentOffer.date}</p>
    </div>
    <div class="body">
      <span class="badge ${recommendation === 'book_now' ? 'badge-green' : 'badge-amber'}">
        ${recommendation === 'book_now' ? '🟢 Book Now' : '⏳ Wait for Better Price'}
      </span>

      <div class="price-row">
        <span class="price-new">$${currentOffer.price}</span>
        <span class="price-old">$${previousPrice}</span>
        <span style="color:#16a34a;font-weight:600;">↓ $${drop} (${dropPct}%)</span>
      </div>

      <div class="detail-row"><span>Airline</span><strong>${currentOffer.airline}</strong></div>
      <div class="detail-row"><span>Departure</span><strong>${currentOffer.departureTime}</strong></div>
      <div class="detail-row"><span>Arrival</span><strong>${currentOffer.arrivalTime}</strong></div>
      <div class="detail-row"><span>Duration</span><strong>${currentOffer.duration}</strong></div>
      <div class="detail-row"><span>Stops</span><strong>${currentOffer.stops === 0 ? 'Nonstop' : `${currentOffer.stops} stop`}</strong></div>

      <div class="reasoning">
        <strong>AI Analysis:</strong> ${reasoning}
      </div>

      <a href="${currentOffer.bookingUrl}" class="cta">View &amp; Book This Flight →</a>
      <a href="${appUrl}" class="cta" style="background:#f3f4f6;color:#374151;margin-top:8px;">Manage My Alerts</a>
    </div>
    <div class="footer">
      You're receiving this because you set up a price alert on FlightWatch.<br/>
      <a href="${appUrl}/unsubscribe?id=${alert.id}" style="color:#6b7280;">Unsubscribe from this alert</a>
    </div>
  </div>
</body>
</html>`;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL ?? 'alerts@flightwatch.io',
      to: alert.email,
      subject,
      html,
    }),
  });
}

/**
 * Determines whether to send an email based on user's notification preference.
 */
export function shouldSendEmail(params: {
  previousPrice: number;
  currentPrice: number;
  frequency: string;
  lastCheckedAt: string;
}): boolean {
  const { previousPrice, currentPrice, frequency, lastCheckedAt } = params;
  const drop = previousPrice - currentPrice;
  const dropPct = (drop / previousPrice) * 100;

  if (drop <= 0) return false; // Price didn't drop

  const hoursSinceLastCheck =
    (Date.now() - new Date(lastCheckedAt).getTime()) / 3_600_000;

  switch (frequency) {
    case 'immediate':
      return drop > 0; // Any drop
    case 'daily':
      return hoursSinceLastCheck >= 23 && drop > 0;
    case 'significant':
      return dropPct >= 20;
    default:
      return false;
  }
}
