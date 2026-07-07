// Mock data for the Australian Grand Prix companion prototype.
// Coordinates are on a 0-100 grid overlaid on the stylised Albert Park SVG map.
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
  { id: "trackside-green", name: "Trackside Green", color: "#0e9f8e", x: 28, y: 24 },
  { id: "pitstop-park", name: "Pit Stop Park", color: "#f2c14e", x: 66, y: 26 },
  { id: "lakeside", name: "Lakeside", color: "#e0559b", x: 23, y: 80 },
  { id: "melbourne-junction", name: "Melbourne Junction", color: "#9b8bd9", x: 48, y: 89 },
  { id: "motorsport-straight", name: "Motorsport Straight", color: "#155b3e", x: 75, y: 75 },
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
export const START_LOC = { x: 44, y: 95 }

export const POIS: Poi[] = [
  // The 5 precincts themselves, tappable as headline destinations.
  { id: "trackside-green", name: "Trackside Green", type: "precinct", x: 28, y: 24, blurb: "Doritos Tower, Kit Kat Break Zone and the Sports and Chill Zone.", waitMins: 2, color: "#0e9f8e" },
  { id: "pitstop-park", name: "Pit Stop Park", type: "precinct", x: 66, y: 26, blurb: "Innovation Hub presented by Engineers Australia + Driver Academy.", waitMins: 3, color: "#f2c14e" },
  { id: "lakeside", name: "Lakeside", type: "precinct", x: 23, y: 80, blurb: "American Express Lakeside Festival, Fan Forum and Heineken Fan Zone.", waitMins: 4, color: "#e0559b" },
  { id: "melbourne-junction", name: "Melbourne Junction", type: "precinct", x: 48, y: 89, blurb: "Melbourne Walk, Merchandise Superstore and Chin Chin.", waitMins: 6, color: "#9b8bd9" },
  { id: "motorsport-straight", name: "Motorsport Straight", type: "precinct", x: 75, y: 75, blurb: "Supercars Paddock & Podium and the Porsche Carrera Cup Paddock.", waitMins: 3, color: "#155b3e" },

  // Food & Beverage — activations near each precinct
  { id: "doritos-tower", name: "Doritos Tower & Food Truck", type: "food", x: 18, y: 18, blurb: "Loaded nachos and the tallest food truck on site.", waitMins: 10, precinctId: "trackside-green" },
  { id: "planet-pepsi-bar", name: "Planet Pepsi Bar", type: "food", x: 14, y: 70, blurb: "Cocktails and share plates by the lake.", waitMins: 8, precinctId: "lakeside" },
  { id: "chin-chin", name: "Chin Chin presented by American Express", type: "food", x: 60, y: 87, blurb: "Melbourne icon serving trackside — cardholders skip the line.", waitMins: 15, precinctId: "melbourne-junction" },

  // Booths / activations
  { id: "kitkat-break-zone", name: "Kit Kat Break Zone", type: "booth", x: 38, y: 17, blurb: "Grab a break and a free snack between sessions.", waitMins: 3, precinctId: "trackside-green" },
  { id: "innovation-hub", name: "Innovation Hub — Engineers Australia", type: "booth", x: 74, y: 18, blurb: "Interactive F1 engineering exhibits.", waitMins: 5, precinctId: "pitstop-park" },
  { id: "driver-academy", name: "Driver Academy", type: "booth", x: 76, y: 35, blurb: "Junior driver skills challenges and meet-and-greets.", waitMins: 18, precinctId: "pitstop-park" },
  { id: "heineken-fan-zone", name: "Heineken Fan Zone", type: "booth", x: 16, y: 89, blurb: "Live music and big-screen replays.", waitMins: 4, precinctId: "lakeside" },
  { id: "merch-superstore", name: "Merchandise Superstore", type: "booth", x: 36, y: 85, blurb: "Official team caps, tees and diecast cars.", waitMins: 15, precinctId: "melbourne-junction" },
  { id: "supercars-podium", name: "Supercars Paddock & Podium", type: "booth", x: 84, y: 66, blurb: "Get trackside for the Supercars podium celebrations.", waitMins: 12, precinctId: "motorsport-straight" },
  { id: "porsche-paddock", name: "Porsche Carrera Cup Paddock", type: "booth", x: 84, y: 85, blurb: "Walk the Porsche Carrera Cup garages.", waitMins: 9, precinctId: "motorsport-straight" },

  // Transport
  { id: "anzac-station", name: "ANZAC Station", type: "transport", x: 13, y: 12, blurb: "Trains to Flinders St. Trams to city (Gate 5).", waitMins: 6 },
  { id: "southern-cross-trams", name: "Trams to Southern Cross", type: "transport", x: 63, y: 95, blurb: "Route trams from Gate 1 / Canterbury Road.", waitMins: 8 },
  { id: "gate10-pickup", name: "Rideshare Pickup — Gate 10", type: "transport", x: 90, y: 55, blurb: "Designated Uber/DiDi pickup point.", waitMins: 10 },

  // Amenities
  { id: "amenity-toilets-1", name: "Toilets — Trackside Green", type: "amenity", amenityKind: "toilets", x: 45, y: 20, blurb: "Nearest accessible toilets to Trackside Green." },
  { id: "amenity-first-aid-1", name: "First Aid — Pit Stop Park", type: "amenity", amenityKind: "first-aid", x: 55, y: 40, blurb: "St John first aid post." },
  { id: "amenity-water-1", name: "Water Station — Melbourne Walk", type: "amenity", amenityKind: "water", x: 40, y: 78, blurb: "Free water refill point." },
  { id: "amenity-toilets-2", name: "Toilets — Motorsport Straight", type: "amenity", amenityKind: "toilets", x: 70, y: 60, blurb: "Toilets near the pit straight grandstands." },
]

export const poiById = (id: string) => POIS.find((p) => p.id === id)

export const CROWD_ZONES: CrowdZone[] = [
  { id: "cz-trackside-green", x: 28, y: 24, density: 0.6 },
  { id: "cz-pitstop-park", x: 66, y: 26, density: 0.82 },
  { id: "cz-lakeside", x: 23, y: 80, density: 0.7 },
  { id: "cz-melbourne-junction", x: 48, y: 89, density: 0.88 },
  { id: "cz-motorsport-straight", x: 75, y: 75, density: 0.5 },
  { id: "cz-anzac", x: 13, y: 12, density: 0.45 },
  { id: "cz-southern-cross", x: 63, y: 95, density: 0.55 },
  { id: "cz-gate10", x: 90, y: 55, density: 0.38 },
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
  { title: "🏁 Grid walk in 10 minutes", body: "Drivers on track soon — Motorsport Straight filling fast." },
  { title: "🎁 Flash giveaway at Melbourne Junction", body: "First 50 fans get a team cap. Low wait right now!" },
  { title: "🚦 Practice 2 is GO", body: "Cars are on track. Pit Stop Park has the best sightlines." },
]
