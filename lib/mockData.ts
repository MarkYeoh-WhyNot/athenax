// Mock data for the Australian Grand Prix companion prototype.
// Coordinates are on a 0-100 grid overlaid on the real, geographically-accurate
// Albert Park SVG map (see lib/albertParkGeo.ts) — each x/y is placed against
// the actual traced circuit, lake and park boundary rather than an abstract layout.
// Precinct names, colours and activations are drawn from the official 2026
// AGP Visitor Map (Trackside Green / Pit Stop Park / Lakeside / Melbourne
// Junction / Motorsport Straight).

export type PoiType = "precinct" | "food" | "booth" | "transport" | "amenity"

export type AmenityKind = "toilets" | "first-aid" | "water"

export type Poi = {
  id: string
  name: string
  type: PoiType
  x: number
  y: number
  blurb: string
  waitMins?: number
  precinctId?: string // which official precinct this activation sits within
  color?: string // hex — used for precinct pins/zones, matches the official map legend
  amenityKind?: AmenityKind
}

export type FanType = {
  id: string
  name: string
  description: string
  emoji: string
  recommendedPrecinctId: string
}

export type Post = {
  id: string
  author: string
  avatar: string // emoji stand-in
  caption: string
  color: string // gradient class for the mock image
  emoji: string // hero emoji for the mock image
  poiId: string
  likes: number
  liked?: boolean
  ts: number
}

export type CrowdZone = {
  id: string
  x: number
  y: number
  density: number // 0..1
}

export type FeedCardData = {
  id: string
  kind: "session" | "recommended" | "offer" | "alert"
  title: string
  body: string
  emoji: string
  ctaPoiId?: string
  cta?: string
  color?: string // hex override — used for the precinct-personalised "recommended" card
}

export type PushMessage = {
  title: string
  body: string
  poiId?: string // deep-link target for the notification centre
}

export type Precinct = {
  id: string
  name: string
  color: string
  x: number
  y: number
}

// The five official AGP precincts, coloured to match the Visitor Map legend.
// Spread well apart around the loop so activation pins don't collide.
export const PRECINCTS: Precinct[] = [
  { id: "trackside-green", name: "Trackside Green", color: "#0e9f8e", x: 40, y: 15 },
  { id: "pitstop-park", name: "Pit Stop Park", color: "#f2c14e", x: 37, y: 56 },
  { id: "lakeside", name: "Lakeside", color: "#e0559b", x: 25, y: 40 },
  { id: "melbourne-junction", name: "Melbourne Junction", color: "#9b8bd9", x: 56, y: 85 },
  { id: "motorsport-straight", name: "Motorsport Straight", color: "#155b3e", x: 68, y: 65 },
]

export const precinctById = (id: string) => PRECINCTS.find((p) => p.id === id)

// Crowd status label for a 0..1 density, used on the Home "right now" panel.
export function crowdStatus(density: number): "Quiet" | "Moderate" | "Busy" {
  if (density > 0.7) return "Busy"
  if (density > 0.4) return "Moderate"
  return "Quiet"
}

// The six official AGP audience segments — chosen once at onboarding to
// personalise recommendations across Home and the feed.
export const FAN_TYPES: FanType[] = [
  { id: "f1-fanatic", name: "F1 Fanatic", emoji: "🏎️", description: "Here for the racing — every lap, every strategy call.", recommendedPrecinctId: "motorsport-straight" },
  { id: "premium-seeker", name: "Premium Seeker", emoji: "🥂", description: "Hospitality, lounges and the best seat in the house.", recommendedPrecinctId: "melbourne-junction" },
  { id: "culture-vulture", name: "Culture Vulture", emoji: "🎶", description: "Live music, art and the festival atmosphere.", recommendedPrecinctId: "lakeside" },
  { id: "sports-fan", name: "Sports Fan", emoji: "🏆", description: "All motorsport — Supercars, Porsche Cup, the lot.", recommendedPrecinctId: "pitstop-park" },
  { id: "family", name: "Family", emoji: "👨‍👩‍👧", description: "Activities and easy spaces for all ages.", recommendedPrecinctId: "trackside-green" },
  { id: "first-timer", name: "First-Timer", emoji: "✨", description: "New here — show me around Albert Park.", recommendedPrecinctId: "trackside-green" },
]

export const fanTypeById = (id: string) => FAN_TYPES.find((f) => f.id === id)

// Rough walk-time + pedestrian-bridge estimate for the routing callout.
// Purely illustrative — deterministic so the same destination always reads the same.
export function estimateWalk(from: { x: number; y: number }, to: Poi) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const mins = Math.max(2, Math.round(distance / 6))
  const bridge = (Math.abs(Math.round(to.x + to.y)) % 4) + 1
  return { mins, bridge }
}

// You-are-here starting position — near Gate 1, the main entrance.
export const START_LOC = { x: 50, y: 92 }

export const POIS: Poi[] = [
  // The 5 precincts themselves, tappable as headline destinations.
  { id: "trackside-green", name: "Trackside Green", type: "precinct", x: 40, y: 15, blurb: "Doritos Tower, Kit Kat Break Zone and the Sports and Chill Zone.", waitMins: 2, color: "#0e9f8e" },
  { id: "pitstop-park", name: "Pit Stop Park", type: "precinct", x: 37, y: 56, blurb: "Innovation Hub presented by Engineers Australia + Driver Academy.", waitMins: 3, color: "#f2c14e" },
  { id: "lakeside", name: "Lakeside", type: "precinct", x: 25, y: 40, blurb: "American Express Lakeside Festival, Fan Forum and Heineken Fan Zone.", waitMins: 4, color: "#e0559b" },
  { id: "melbourne-junction", name: "Melbourne Junction", type: "precinct", x: 56, y: 85, blurb: "Melbourne Walk, Merchandise Superstore and Chin Chin.", waitMins: 6, color: "#9b8bd9" },
  { id: "motorsport-straight", name: "Motorsport Straight", type: "precinct", x: 68, y: 65, blurb: "Supercars Paddock & Podium and the Porsche Carrera Cup Paddock.", waitMins: 3, color: "#155b3e" },

  // Food & Beverage — activations near each precinct
  { id: "doritos-tower", name: "Doritos Tower & Food Truck", type: "food", x: 26, y: 19, blurb: "Loaded nachos and the tallest food truck on site.", waitMins: 10, precinctId: "trackside-green" },
  { id: "planet-pepsi-bar", name: "Planet Pepsi Bar", type: "food", x: 22, y: 52, blurb: "Cocktails and share plates by the lake.", waitMins: 8, precinctId: "lakeside" },
  { id: "chin-chin", name: "Chin Chin presented by American Express", type: "food", x: 62, y: 84, blurb: "Melbourne icon serving trackside — cardholders skip the line.", waitMins: 15, precinctId: "melbourne-junction" },

  // Booths / activations
  { id: "kitkat-break-zone", name: "Kit Kat Break Zone", type: "booth", x: 54, y: 19, blurb: "Grab a break and a free snack between sessions.", waitMins: 3, precinctId: "trackside-green" },
  { id: "innovation-hub", name: "Innovation Hub — Engineers Australia", type: "booth", x: 32, y: 46, blurb: "Interactive F1 engineering exhibits.", waitMins: 5, precinctId: "pitstop-park" },
  { id: "driver-academy", name: "Driver Academy", type: "booth", x: 48, y: 64, blurb: "Junior driver skills challenges and meet-and-greets.", waitMins: 18, precinctId: "pitstop-park" },
  { id: "heineken-fan-zone", name: "Heineken Fan Zone", type: "booth", x: 23, y: 26, blurb: "Live music and big-screen replays.", waitMins: 4, precinctId: "lakeside" },
  { id: "merch-superstore", name: "Merchandise Superstore", type: "booth", x: 44, y: 80, blurb: "Official team caps, tees and diecast cars.", waitMins: 15, precinctId: "melbourne-junction" },
  { id: "supercars-podium", name: "Supercars Paddock & Podium", type: "booth", x: 73, y: 77, blurb: "Get trackside for the Supercars podium celebrations.", waitMins: 12, precinctId: "motorsport-straight" },
  { id: "porsche-paddock", name: "Porsche Carrera Cup Paddock", type: "booth", x: 71, y: 56, blurb: "Walk the Porsche Carrera Cup garages.", waitMins: 9, precinctId: "motorsport-straight" },

  // Transport
  { id: "anzac-station", name: "ANZAC Station", type: "transport", x: 58, y: 11, blurb: "Trains to Flinders St. Trams to city (Gate 5).", waitMins: 6 },
  { id: "southern-cross-trams", name: "Trams to Southern Cross", type: "transport", x: 66, y: 90, blurb: "Route trams from Gate 1 / Canterbury Road.", waitMins: 8 },
  { id: "gate10-pickup", name: "Rideshare Pickup — Gate 10", type: "transport", x: 63, y: 50, blurb: "Designated Uber/DiDi pickup point.", waitMins: 10 },

  // Amenities
  { id: "amenity-toilets-1", name: "Toilets — Trackside Green", type: "amenity", amenityKind: "toilets", x: 40, y: 27, blurb: "Nearest accessible toilets to Trackside Green." },
  { id: "amenity-first-aid-1", name: "First Aid — Pit Stop Park", type: "amenity", amenityKind: "first-aid", x: 30, y: 66, blurb: "St John first aid post." },
  { id: "amenity-water-1", name: "Water Station — Melbourne Walk", type: "amenity", amenityKind: "water", x: 56, y: 94, blurb: "Free water refill point." },
  { id: "amenity-toilets-2", name: "Toilets — Motorsport Straight", type: "amenity", amenityKind: "toilets", x: 63, y: 72, blurb: "Toilets near the pit straight grandstands." },
]

export const poiById = (id: string) => POIS.find((p) => p.id === id)

export const CROWD_ZONES: CrowdZone[] = [
  { id: "cz-trackside-green", x: 40, y: 15, density: 0.6 },
  { id: "cz-pitstop-park", x: 37, y: 56, density: 0.82 },
  { id: "cz-lakeside", x: 25, y: 40, density: 0.7 },
  { id: "cz-melbourne-junction", x: 56, y: 85, density: 0.88 },
  { id: "cz-motorsport-straight", x: 68, y: 65, density: 0.5 },
  { id: "cz-anzac", x: 58, y: 11, density: 0.45 },
  { id: "cz-southern-cross", x: 66, y: 90, density: 0.55 },
  { id: "cz-gate10", x: 63, y: 50, density: 0.38 },
]

export const SEED_POSTS: Post[] = [
  { id: "p1", author: "mia_r", avatar: "🏎️", caption: "Ferrari just rolled out of the garage 😮‍💨🔴", color: "from-rose-400 to-red-600", emoji: "🏎️", poiId: "motorsport-straight", likes: 128, ts: Date.now() - 1000 * 60 * 4 },
  { id: "p2", author: "deano", avatar: "🍔", caption: "The Doritos Tower food truck is unreal", color: "from-amber-300 to-orange-500", emoji: "🌮", poiId: "doritos-tower", likes: 54, ts: Date.now() - 1000 * 60 * 12 },
  { id: "p3", author: "priya.k", avatar: "🎧", caption: "Heineken Fan Zone live set is going OFF right now", color: "from-fuchsia-400 to-purple-600", emoji: "🎶", poiId: "heineken-fan-zone", likes: 203, ts: Date.now() - 1000 * 60 * 20 },
  { id: "p4", author: "jayce", avatar: "🏁", caption: "Driver Academy challenge — beat my mate by 0.3s 🏁", color: "from-sky-400 to-blue-600", emoji: "🕹️", poiId: "driver-academy", likes: 76, ts: Date.now() - 1000 * 60 * 33 },
]

export const FEED_CARDS: FeedCardData[] = [
  { id: "f-session", kind: "session", title: "Practice 2 starts in 25 min", emoji: "🏎️", body: "Head to Motorsport Straight for the best pit-exit view.", ctaPoiId: "motorsport-straight", cta: "Navigate to Motorsport Straight" },
  { id: "f-offer", kind: "offer", title: "Short wait at Chin Chin", emoji: "🥡", body: "Beat the mid-session rush at Melbourne Junction.", ctaPoiId: "chin-chin", cta: "Find Chin Chin" },
]

// Scheduled targeted-comms pushes (fired on a timer by the simulator).
export const PUSH_QUEUE: PushMessage[] = [
  { title: "🏁 Grid walk in 10 minutes", body: "Drivers on track soon — Motorsport Straight filling fast.", poiId: "motorsport-straight" },
  { title: "🎁 Flash giveaway at Melbourne Junction", body: "First 50 fans get a team cap. Low wait right now!", poiId: "melbourne-junction" },
  { title: "🚦 Practice 2 is GO", body: "Cars are on track. Pit Stop Park has the best sightlines.", poiId: "pitstop-park" },
]

// ---------------------------------------------------------------------------
// Event schedule
// ---------------------------------------------------------------------------

export type EventDay = "thu" | "fri" | "sat" | "sun"
export type SessionCategory = "f1" | "supercars" | "support" | "entertainment"

export type ScheduleSession = {
  id: string
  day: EventDay
  startMin: number // minutes since midnight
  endMin: number
  title: string
  category: SessionCategory
  poiId: string
}

export const EVENT_DAYS: { id: EventDay; label: string }[] = [
  { id: "thu", label: "Thu" },
  { id: "fri", label: "Fri" },
  { id: "sat", label: "Sat" },
  { id: "sun", label: "Sun" },
]

export const CATEGORY_META: Record<SessionCategory, { label: string; color: string }> = {
  f1: { label: "Formula 1", color: "#ee2a8c" },
  supercars: { label: "Supercars", color: "#f2c14e" },
  support: { label: "Support", color: "#0e9f8e" },
  entertainment: { label: "Entertainment", color: "#9b8bd9" },
}

// The demo clock starts on Practice Day at 12:45pm (F1 Practice 1 is live)
// and ticks forward one minute per real minute via the simulator.
export const DEMO_DAY: EventDay = "fri"
export const DEMO_START_MIN = 765 // 12:45

export const SCHEDULE_SESSIONS: ScheduleSession[] = [
  // Thursday — opening day
  { id: "thu-forum", day: "thu", startMin: 660, endMin: 720, title: "F1 Fan Forum", category: "entertainment", poiId: "lakeside" },
  { id: "thu-sc-p1", day: "thu", startMin: 790, endMin: 850, title: "Supercars Practice 1", category: "supercars", poiId: "motorsport-straight" },
  { id: "thu-academy", day: "thu", startMin: 900, endMin: 945, title: "Driver Academy Showcase", category: "support", poiId: "driver-academy" },
  { id: "thu-concert", day: "thu", startMin: 1080, endMin: 1200, title: "Opening Night Concert", category: "entertainment", poiId: "lakeside" },

  // Friday — Practice Day (demo day)
  { id: "fri-porsche-p", day: "fri", startMin: 585, endMin: 615, title: "Porsche Carrera Cup Practice", category: "support", poiId: "porsche-paddock" },
  { id: "fri-sc-p2", day: "fri", startMin: 645, endMin: 705, title: "Supercars Practice 2", category: "supercars", poiId: "motorsport-straight" },
  { id: "fri-signing", day: "fri", startMin: 720, endMin: 765, title: "Driver Signing Session", category: "entertainment", poiId: "melbourne-junction" },
  { id: "fri-f1-p1", day: "fri", startMin: 750, endMin: 810, title: "F1 Practice 1", category: "f1", poiId: "motorsport-straight" },
  { id: "fri-sc-q", day: "fri", startMin: 845, endMin: 875, title: "Supercars Qualifying", category: "supercars", poiId: "motorsport-straight" },
  { id: "fri-porsche-r1", day: "fri", startMin: 910, endMin: 940, title: "Porsche Carrera Cup Race 1", category: "support", poiId: "motorsport-straight" },
  { id: "fri-f1-p2", day: "fri", startMin: 960, endMin: 1020, title: "F1 Practice 2", category: "f1", poiId: "motorsport-straight" },
  { id: "fri-fanforum", day: "fri", startMin: 1050, endMin: 1110, title: "Fan Forum — Team Principals", category: "entertainment", poiId: "lakeside" },
  { id: "fri-concert", day: "fri", startMin: 1140, endMin: 1260, title: "Lakeside Festival Headliner", category: "entertainment", poiId: "lakeside" },

  // Saturday — Qualifying Day
  { id: "sat-porsche-r2", day: "sat", startMin: 720, endMin: 750, title: "Porsche Carrera Cup Race 2", category: "support", poiId: "motorsport-straight" },
  { id: "sat-f1-p3", day: "sat", startMin: 780, endMin: 840, title: "F1 Practice 3", category: "f1", poiId: "motorsport-straight" },
  { id: "sat-sc-r1", day: "sat", startMin: 885, endMin: 915, title: "Supercars Race 1", category: "supercars", poiId: "motorsport-straight" },
  { id: "sat-f1-q", day: "sat", startMin: 960, endMin: 1020, title: "F1 Qualifying", category: "f1", poiId: "motorsport-straight" },
  { id: "sat-concert", day: "sat", startMin: 1110, endMin: 1230, title: "Saturday Night Concert", category: "entertainment", poiId: "lakeside" },

  // Sunday — Race Day
  { id: "sun-parade", day: "sun", startMin: 690, endMin: 720, title: "Drivers' Parade", category: "f1", poiId: "motorsport-straight" },
  { id: "sun-porsche-r3", day: "sun", startMin: 750, endMin: 780, title: "Porsche Carrera Cup Race 3", category: "support", poiId: "motorsport-straight" },
  { id: "sun-sc-r2", day: "sun", startMin: 795, endMin: 825, title: "Supercars Race 2", category: "supercars", poiId: "motorsport-straight" },
  { id: "sun-gp", day: "sun", startMin: 900, endMin: 1020, title: "FORMULA 1 AUSTRALIAN GRAND PRIX", category: "f1", poiId: "motorsport-straight" },
  { id: "sun-podium", day: "sun", startMin: 1035, endMin: 1065, title: "Podium Celebrations", category: "f1", poiId: "motorsport-straight" },
]

export const sessionById = (id: string) => SCHEDULE_SESSIONS.find((s) => s.id === id)

export const formatMin = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  const ampm = h >= 12 ? "pm" : "am"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${m.toString().padStart(2, "0")}${ampm}`
}

// ---------------------------------------------------------------------------
// Ticket / entry pass
// ---------------------------------------------------------------------------

export const TICKET = {
  holder: "Alex Nguyen",
  tier: "4-Day Park Pass",
  zone: "General Admission — all precincts",
  gate: "Gate 1 · Canterbury Road",
  gatePoiId: "southern-cross-trams", // nearest mapped point to Gate 1
  ref: "AGP26-441972",
}

// ---------------------------------------------------------------------------
// Incidents (organiser control room)
// ---------------------------------------------------------------------------

export type IncidentKind = "sos" | "crowd" | "medical"
export type IncidentStatus = "new" | "acknowledged" | "dispatched" | "resolved"
export type IncidentSeverity = "high" | "medium" | "low"
export type IncidentLogEntry = { ts: number; text: string }

export type Incident = {
  id: string
  kind: IncidentKind
  title: string
  poiId: string
  severity: IncidentSeverity
  status: IncidentStatus
  createdAt: number
  log: IncidentLogEntry[]
}

const m = (mins: number) => Date.now() - mins * 60_000

export const SEED_INCIDENTS: Incident[] = [
  {
    id: "inc-seed-1",
    kind: "crowd",
    title: "Crush risk at Melbourne Junction entrance",
    poiId: "melbourne-junction",
    severity: "high",
    status: "new",
    createdAt: m(3),
    log: [{ ts: m(3), text: "Density sensors flagged sustained overcrowding" }],
  },
  {
    id: "inc-seed-2",
    kind: "crowd",
    title: "Congestion at Gate 1 tram stop",
    poiId: "southern-cross-trams",
    severity: "medium",
    status: "acknowledged",
    createdAt: m(9),
    log: [
      { ts: m(9), text: "Queue length exceeded threshold at tram boarding" },
      { ts: m(7), text: "Acknowledged by Event Control" },
    ],
  },
  {
    id: "inc-seed-3",
    kind: "medical",
    title: "Fan feeling faint near First Aid post",
    poiId: "amenity-first-aid-1",
    severity: "medium",
    status: "dispatched",
    createdAt: m(18),
    log: [
      { ts: m(18), text: "Reported via roaming steward radio" },
      { ts: m(16), text: "Acknowledged by Event Control" },
      { ts: m(14), text: "St John responders dispatched" },
    ],
  },
]

// ---------------------------------------------------------------------------
// Gamification — Paddock Points
// ---------------------------------------------------------------------------

// Points per tracked event type. SOS is deliberately 0 — emergencies are
// never gamified. (Keyed by string to avoid a circular import with store.ts.)
export const POINT_VALUES: Record<string, number> = {
  view: 1,
  poi_tap: 5,
  navigate: 10,
  like: 5,
  post: 25,
  push_open: 10,
  schedule_add: 10,
  ticket_scan: 50,
  sos: 0,
  incident_update: 0,
  badge_unlock: 0,
}

export const BADGE_BONUS = 25 // extra points per badge unlocked

export const LEVELS: { name: string; min: number }[] = [
  { name: "Rookie", min: 0 },
  { name: "Front Row", min: 100 },
  { name: "Podium Contender", min: 250 },
  { name: "Race Legend", min: 500 },
]

export type BadgeDef = { id: string; name: string; emoji: string; description: string }

export const BADGES: BadgeDef[] = [
  { id: "first-post", name: "Paddock Papped", emoji: "📸", description: "Share your first post on the Fan Feed." },
  { id: "explorer", name: "Circuit Explorer", emoji: "🧭", description: "Check in at all five precincts on the map." },
  { id: "planner", name: "Race Strategist", emoji: "📋", description: "Add three sessions to My Day." },
  { id: "scanned-in", name: "Lights Out", emoji: "🎟️", description: "Scan your pass at the gate." },
  { id: "superfan", name: "Superfan", emoji: "🏆", description: "Earn 250 Paddock Points." },
]
