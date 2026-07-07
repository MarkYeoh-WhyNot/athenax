# AGPC Companion App

*A fan and organiser companion for the Australian Grand Prix at Albert Park —
personalised content, live navigation, and event-control insights.*

**A two-sided event companion for the Australian Grand Prix at Albert Park** — one app,
two experiences: a personalised fan companion, and a passcode-gated Organiser control room.

Built as a rapid prototype for an event-tech challenge brief: *elevate the fan experience
through tailored content, targeted communications, and insights-driven engagement, while
giving organisers a real-time read on crowd behaviour.* Everything below is fully interactive
— it's a mocked, client-side simulation (no backend), designed to demonstrate the product
and interaction design end-to-end rather than production infrastructure.

![Personalised home feed](docs/screenshots/02-home-personalized.png)

## Fan experience

| Personalise on first visit | Navigation + live crowd heatmap | Location-pinned social feed |
|---|---|---|
| ![Onboarding](docs/screenshots/01-onboarding.png) | ![Heatmap](docs/screenshots/04-map-heatmap.png) | ![Social feed](docs/screenshots/06-social.png) |

- **Onboarding** — six real AGP audience segments (F1 Fanatic, Premium Seeker, Culture
  Vulture, Sports Fan, Family, First-Timer), each mapped to a recommended precinct that
  personalises the Home feed from the very first tap.
- **Home** — a live "Crowd right now" panel across all five official precincts
  (Trackside Green, Pit Stop Park, Lakeside, Melbourne Junction, Motorsport Straight),
  a dynamically-generated recommendation card, quick access to ticket and rewards, and an
  "up next in your day" card driven by the schedule.
- **Race Weekend schedule** — the full Thu–Sun timetable (F1, Supercars, Porsche Cup,
  concerts) with a ticking event clock, live **NOW** / **UP NEXT** highlighting, and a
  starrable "My Day" personal itinerary.
- **Tickets & entry pass** — a 4-day park pass with gate and zone details and a simulated
  gate scan that flips the pass to "Inside venue · re-entry allowed".
- **Notification centre** — every targeted-comms push also lands in a persistent inbox
  (unread bell badge in the top bar) with map deep-links, so a missed toast is never lost.
- **Navigation** — a geographically-accurate map of Albert Park, traced from real
  OpenStreetMap circuit, lake and parkland data (see [`lib/albertParkGeo.ts`](lib/albertParkGeo.ts))
  and rendered in the app's own dark, neon-accented style. Search bar, routing callouts
  ("Shortest route: 6 min walk, via Pedestrian Bridge 2 — avoids crossing the live track"),
  and amenity pins for toilets, first aid and water.
- **Crowd heatmap** — the same map re-rendered as a live density field: per-zone readings
  are gaussian-blurred and alpha-fused into one continuous heatmap (rather than separate
  blobs), the base map dims to let the heat pop, and a fan-facing tip banner ("X is busy —
  try Y instead") appears when a precinct is over capacity.
- **Social feed** — location-tagged posts auto-pinned to the nearest precinct, with likes
  and a "post from here" composer.
- **Safety SOS** — a persistent hold-to-confirm button that opens a live dispatch timeline
  ("Alert received → security notified → officer dispatched → backup en route") with the
  fan's shared location — and raises a live incident in the organiser control room.

<p align="center">
  <img src="docs/screenshots/07-sos.png" width="270" alt="Safety SOS live dispatch timeline, showing location shared and a step-by-step response from Event Control" />
</p>

| Race Weekend schedule | Entry pass + gate scan | Notification inbox |
|---|---|---|
| ![Schedule](docs/screenshots/11-schedule.png) | ![Tickets](docs/screenshots/12-tickets.png) | ![Notifications](docs/screenshots/13-notifications.png) |

### Paddock Points (gamification)

Every fan interaction already flows through one event stream — gamification is a thin
layer on top of it. Exploring precincts, planning My Day, posting, and scanning in all
earn **Paddock Points**, which climb levels (Rookie → Front Row → Podium Contender →
Race Legend), unlock badges (Circuit Explorer, Race Strategist, Lights Out…), and build
toward a mock sponsor redemption at the Merchandise Superstore. One deliberate rule:
**safety features never earn points** — the SOS button is worth zero, always.

<p align="center">
  <img src="docs/screenshots/14-rewards.png" width="270" alt="Paddock Points rewards screen" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/05-poi-sheet.png" width="270" alt="Precinct detail sheet" />
</p>

## Organiser control room

Gated behind a staff passcode — Fan is the default and always free; the entire control
room (Incidents and Insights tabs) only appears after entering the staff passcode. The
tab bar itself is role-aware: fans see Home · Map · Schedule · Social, authorised staff
see Home · Map · Incidents · Insights.

<p align="center">
  <img src="docs/screenshots/08-staff-unlock.png" width="270" alt="Staff passcode gate" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/09-organiser-map.png" width="270" alt="Operations dashboard" />
</p>

- **Operations dashboard** — live attendance, busiest precinct, and open-incident counts,
  plus a severity-coloured alert feed generated from real-time crowd density and SOS
  events ("Crush risk building at Lakeside entrance", "Melbourne Junction approaching
  capacity").
- **Incident Manager** — a live acknowledge → dispatch → resolve workflow. Incidents flow
  in from real app activity: a fan holding the SOS button raises one instantly with their
  shared location, and sustained crowd-density spikes raise congestion incidents. Every
  action appends to a timestamped dispatch log.
- **Fan Insights** — engagement mix (now including My Day adds, gate scans and badges),
  where fans are engaging right now, most-used routes, average queue time, and live crowd
  density — all derived from the same in-app event stream that every fan interaction
  feeds into.

<p align="center">
  <img src="docs/screenshots/15-incidents.png" width="270" alt="Incident manager workflow" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/10-insights.png" width="270" alt="Fan Insights dashboard" />
</p>

## Why it's built this way

This is a **prototype for demonstrating product and interaction design**, not a production
system — every design choice reflects that:

- **No backend, no persistence.** All data is mocked in [`lib/mockData.ts`](lib/mockData.ts)
  and held in a single Zustand store ([`lib/store.ts`](lib/store.ts)). "Live" behaviour —
  crowd density drifting, push notifications arriving, the map's location dot moving — is
  simulated with timers in [`lib/simulate.ts`](lib/simulate.ts).
- **The map is real geography, not an abstract layout.** Circuit, lake and parkland
  boundaries are traced from actual OpenStreetMap relations and projected into the app's
  shared 0–100 coordinate grid ([`lib/albertParkGeo.ts`](lib/albertParkGeo.ts)), so every
  precinct, POI and crowd zone in `mockData.ts` is calibrated against the real park layout
  rather than a stylised placeholder.
- **One event stream powers personalisation, gamification *and* analytics.** Every
  interaction — a POI tap, a navigation, a post, a gate scan, an SOS — flows through a
  single `trackEvent()` call ([`lib/analytics.ts`](lib/analytics.ts)). Paddock Points,
  badge unlocks and the Organiser Insights dashboard are all derived from that same
  stream, which is the point: the fan experience, the engagement loop, and the
  organiser's understanding of fan behaviour are the same data, viewed from three sides.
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
Schedule (star some sessions) → Map (visit all five precincts) → Tickets (scan in) →
Rewards. Tap **Organiser** in the top bar and enter `2026` to open the control room —
then hold the SOS button as a fan and watch it appear in the Incident Manager.

## Project structure

```
app/            # Home, Map, Schedule, Social, Tickets, Notifications,
                #   Rewards, Incidents, Insights routes (Next.js App Router)
components/     # UI: map, feed cards, SOS, staff unlock, organiser panel, app shell
lib/            # Zustand store, mock data, event simulation, analytics + gamification
docs/           # Screenshots used in this README
```

## Path to production

What's mocked here and what it would take to make it real:

| Prototype | Production |
|---|---|
| Client-side passcode gate | Supabase Auth, staff role claim, Row-Level Security |
| In-memory Zustand store | Postgres + realtime subscriptions (e.g. Supabase Realtime) |
| Simulated crowd density | Venue sensor / turnstile data feeding a live density service |
| Real-geography SVG map (static) | Live GIS layer (Mapbox/Google Maps) with georeferenced, pannable/zoomable precincts |
| Local push toasts | Actual push notification infrastructure (FCM/APNs) |
| Mocked social posts | Real image upload + moderation pipeline |
| Decorative SVG entry pass | Signed, rotating QR codes validated at gate hardware |
| Client-side points/badges | Server-side points ledger with anti-abuse validation |

## License

MIT — see [LICENSE](LICENSE).
