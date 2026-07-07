# AGPC Companion App

*A fan and organiser companion for the Australian Grand Prix at Albert Park —
personalised content, live wayfinding, and event-control insights.*

**A two-sided event companion for the Australian Grand Prix at Albert Park** — one app,
two experiences: a personalised fan companion, and a passcode-gated Organiser control room.

Built as a rapid prototype for an event-tech challenge brief: *elevate the fan experience
through tailored content, targeted communications, and insights-driven engagement, while
giving organisers a real-time read on crowd behaviour.* Everything below is fully interactive
— it's a mocked, client-side simulation (no backend), designed to demonstrate the product
and interaction design end-to-end rather than production infrastructure.

![Personalised home feed](docs/screenshots/02-home-personalized.png)

## Fan experience

| Personalise on first visit | Wayfinding + live crowd heatmap | Location-pinned social feed |
|---|---|---|
| ![Onboarding](docs/screenshots/01-onboarding.png) | ![Heatmap](docs/screenshots/04-map-heatmap.png) | ![Social feed](docs/screenshots/06-social.png) |

- **Onboarding** — six real AGP audience segments (F1 Fanatic, Premium Seeker, Culture
  Vulture, Sports Fan, Family, First-Timer), each mapped to a recommended precinct that
  personalises the Home feed from the very first tap.
- **Home** — a live "Crowd right now" panel across all five official precincts
  (Trackside Green, Pit Stop Park, Lakeside, Melbourne Junction, Motorsport Straight),
  a dynamically-generated recommendation card, and scheduled targeted-comms push notifications.
- **Wayfinding** — a stylised, colour-coded map of Albert Park with a search bar, routing
  callouts ("Shortest route: 6 min walk, via Pedestrian Bridge 2 — avoids crossing the live
  track"), and amenity pins for toilets, first aid and water.
- **Crowd heatmap** — the same map re-rendered as a live density heatmap, with a fan-facing
  tip banner ("X is busy — try Y instead") when a precinct is over capacity.
- **Social feed** — location-tagged posts auto-pinned to the nearest precinct, with likes
  and a "post from here" composer.
- **Safety SOS** — a persistent hold-to-confirm button that opens a live dispatch timeline
  ("Alert received → security notified → officer dispatched → backup en route") with the
  fan's shared location.

<p align="center">
  <img src="docs/screenshots/05-poi-sheet.png" width="270" alt="Precinct detail sheet" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/07-sos.png" width="270" alt="SOS dispatch timeline" />
</p>

## Organiser control room

Gated behind a staff passcode — Fan is the default and always free; Organiser mode (and
the Insights tab entirely) only unlocks after entering the staff passcode.

<p align="center">
  <img src="docs/screenshots/08-staff-unlock.png" width="270" alt="Staff passcode gate" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/09-organiser-map.png" width="270" alt="Operations dashboard" />
</p>

- **Operations dashboard** — live attendance, busiest precinct, and active safety-alert
  counts, plus a severity-coloured alert feed generated from real-time crowd density and
  SOS events ("Crush risk building at Lakeside entrance", "Melbourne Junction approaching
  capacity").
- **Fan Insights** — engagement mix, where fans are engaging right now, most-used routes,
  average queue time, and live crowd density — all derived from the same in-app event
  stream that every fan interaction feeds into.

![Fan Insights dashboard](docs/screenshots/10-insights.png)

## Why it's built this way

This is a **prototype for demonstrating product and interaction design**, not a production
system — every design choice reflects that:

- **No backend, no persistence.** All data is mocked in [`lib/mockData.ts`](lib/mockData.ts)
  and held in a single Zustand store ([`lib/store.ts`](lib/store.ts)). "Live" behaviour —
  crowd density drifting, push notifications arriving, the map's location dot moving — is
  simulated with timers in [`lib/simulate.ts`](lib/simulate.ts).
- **One event stream powers personalisation *and* analytics.** Every interaction — a POI
  tap, a navigation, a post, an SOS — flows through a single `trackEvent()` call
  ([`lib/analytics.ts`](lib/analytics.ts)). The Organiser Insights dashboard is a pure
  reducer over that same stream, which is the point: the fan experience and the
  organiser's understanding of fan behaviour are the same data, viewed from two sides.
- **The Organiser gate is intentionally honest about its limits.** The staff passcode
  (demo: `2026`) is a client-side check — it demonstrates the access-control *UX*, not real
  security. In production this becomes Supabase Auth with a staff role claim, Row-Level
  Security on the analytics payload, and TLS end-to-end. That boundary is documented, not
  hidden, because knowing the difference matters more than pretending a prototype is secure.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand · Sonner · Lucide icons

No backend, no database, no external APIs — the whole app runs client-side.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Pick a fan type, then explore Home →
Map → Social. Tap **Organiser** in the top bar and enter `2026` to see the control room.

## Project structure

```
app/            # Home, Map, Social, Insights routes (Next.js App Router)
components/     # UI: map, feed cards, SOS, staff unlock, organiser panel, app shell
lib/            # Zustand store, mock data, event simulation, analytics
docs/           # Screenshots used in this README
```

## Path to production

What's mocked here and what it would take to make it real:

| Prototype | Production |
|---|---|
| Client-side passcode gate | Supabase Auth, staff role claim, Row-Level Security |
| In-memory Zustand store | Postgres + realtime subscriptions (e.g. Supabase Realtime) |
| Simulated crowd density | Venue sensor / turnstile data feeding a live density service |
| Hand-drawn SVG map | Real GIS layer (Mapbox/Google Maps) with georeferenced precincts |
| Local push toasts | Actual push notification infrastructure (FCM/APNs) |
| Mocked social posts | Real image upload + moderation pipeline |

## License

MIT — see [LICENSE](LICENSE).
