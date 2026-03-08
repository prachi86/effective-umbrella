# ✈️ FlightWatch

**AI-powered flight price tracker for busy US professionals.**

FlightWatch helps you find the cheapest one-way domestic flights, tracks prices in the background, and sends you an email only when something relevant changes — no spam, no noise.

---

## Features

| Feature | Details |
|---|---|
| **2-step onboarding** | Traveler type + notification preference before anything else |
| **Smart flight search** | Origin, destination, date, ±1–3 day flexibility, airline filter |
| **Multi-OTA results** | Aggregates prices from Google Flights, Expedia, Kayak, Priceline |
| **Card-based results** | Cheapest option per date, compare all airlines inline |
| **AI price prediction** | Claude analyzes the 10-day price trend for your route |
| **Book Now / Wait** | Clear recommendation with confidence level and reasoning |
| **Price alerts** | Email you when prices move — controlled by your notification preference |

---

## Tech Stack

- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Anthropic Claude** (`claude-sonnet-4-6`) — price prediction
- **SerpAPI** — real Google Flights data (optional)
- **Resend** — transactional email for price alerts

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

| Variable | Where to get it | Required? |
|---|---|---|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) | Yes — for price predictions |
| `RESEND_API_KEY` | [resend.com](https://resend.com) (free: 100 emails/day) | For email alerts |
| `SERPAPI_KEY` | [serpapi.com](https://serpapi.com) (free tier) | For real flight data |
| `NEXT_PUBLIC_APP_URL` | Your deployed URL | For email links |

> Without `SERPAPI_KEY`, the app uses realistic mock flight data. Price predictions always require `ANTHROPIC_API_KEY`.

### 3. Run

```bash
npm run dev
# → http://localhost:3000
```

---

## Architecture

```
app/
├── page.tsx                  # Main page — onboarding → search → results
└── api/
    ├── flights/route.ts      # Aggregates flight offers across OTAs
    ├── predict/route.ts      # Claude price prediction endpoint
    ├── alerts/route.ts       # Create / list / delete price alerts
    └── cron/route.ts         # Price monitoring job (call on a schedule)

components/
├── Onboarding.tsx            # 2-step user type + notification pref
├── SearchForm.tsx            # Route, date, flexibility, airlines, email
├── FlightResults.tsx         # Card-based results with OTA booking links
├── PricePrediction.tsx       # AI trend + Book Now / Wait recommendation
└── AlertConfirmation.tsx     # Post-search alert registration confirmation

lib/
├── airports.ts               # 50 US airports with search
├── airlines.ts               # 10 US carriers
├── google-flights.ts         # OTA URL builders (Google, Expedia, Kayak, Priceline)
├── flight-aggregator.ts      # SerpAPI + mock data fallback
├── alerts-store.ts           # In-memory alert store (swap with DB for production)
└── email.ts                  # Resend email + smart send logic
```

---

## Price Monitoring (Cron)

To enable background price monitoring, call `POST /api/cron` on a schedule:

```bash
# Hourly via curl
curl -X POST https://your-app.com/api/cron \
  -H "Authorization: Bearer $CRON_SECRET"
```

Or use [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs) — add to `vercel.json`:

```json
{
  "crons": [{ "path": "/api/cron", "schedule": "0 * * * *" }]
}
```

---

## Notification Logic

| Preference | When email is sent |
|---|---|
| **Any Price Drop** | Immediately on any price decrease |
| **Big Savings Only** | Only when price drops ≥ 20% |
| **Daily Digest** | At most once per day, if price dropped |

---

## Production Upgrade Checklist

- [ ] Replace `lib/alerts-store.ts` with Prisma + PostgreSQL/SQLite
- [ ] Add `CRON_SECRET` env var and schedule the cron endpoint
- [ ] Verify your Resend sending domain
- [ ] Add a real SerpAPI key for live flight data
- [ ] Deploy to Vercel or any Node.js host
