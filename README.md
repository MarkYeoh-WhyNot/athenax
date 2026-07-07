# AthenaX

A two-sided event companion prototype for the Australian Grand Prix at Albert Park —
a fan-facing app (personalised feed, wayfinding, live crowd heatmap, social feed, safety SOS)
plus an Organiser control room (operations dashboard, live alert feed, fan insights) gated
behind a staff passcode.

Entirely client-side and mocked — no backend, no real GPS/maps, no persistence. "Live"
behaviour (crowd shifts, push notifications, moving location dot) is simulated with timers,
and fan-behaviour analytics are derived from an in-memory event stream.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand · Sonner · Lucide icons

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

```
app/            # Home, Map, Social, Insights routes
components/     # UI: map, feed cards, SOS, staff unlock, organiser panel
lib/            # Zustand store, mock data, event simulation, analytics
```

## Demo notes

- Pick a fan type on first load to personalise the feed and recommendations.
- Organiser mode is behind a passcode gate (demo passcode: `2026`) — not real security,
  a placeholder for the production path (Supabase Auth + RLS).
