import { create } from "zustand"
import { toast } from "sonner"
import {
  POIS,
  CROWD_ZONES,
  SEED_POSTS,
  SEED_INCIDENTS,
  START_LOC,
  DEMO_START_MIN,
  POINT_VALUES,
  BADGE_BONUS,
  BADGES,
  PRECINCTS,
  poiById,
  type Poi,
  type Post,
  type CrowdZone,
  type Incident,
  type IncidentStatus,
} from "./mockData"

export type Role = "fan" | "operator"

// Demo-only staff passcode for the Organiser gate. NOT real security — the
// production path is Supabase Auth + RLS (see plan). Kept client-side to match
// the rest of the mocked prototype.
export const STAFF_PASSCODE = "2026"

export type EventType =
  | "view"
  | "poi_tap"
  | "navigate"
  | "post"
  | "like"
  | "sos"
  | "push_open"
  | "schedule_add"
  | "ticket_scan"
  | "incident_update"
  | "badge_unlock"

export type AppEvent = {
  id: string
  type: EventType
  poiId?: string
  label?: string
  ts: number
}

export type SosStep = { label: string; done: boolean }
export type SosState = {
  status: "idle" | "active" | "resolved"
  startedAt?: number
  steps: SosStep[]
}

export type AppNotification = {
  id: string
  title: string
  body: string
  ts: number
  read: boolean
  poiId?: string
}

export type TicketState = { scanned: boolean; scannedAt?: number }

type GpState = {
  role: Role
  operatorAuthed: boolean
  staffUnlockOpen: boolean
  fanType: string | null
  userLoc: { x: number; y: number }
  pois: Poi[]
  posts: Post[]
  crowdZones: CrowdZone[]
  events: AppEvent[]
  selectedPoiId: string | null
  navTargetId: string | null
  heatmapOn: boolean
  sos: SosState

  // schedule
  myDay: string[]
  demoNowMin: number

  // notifications inbox
  notifications: AppNotification[]

  // ticket
  ticket: TicketState

  // incidents (organiser)
  incidents: Incident[]

  // gamification — Paddock Points
  points: number
  visitedPrecincts: string[]
  badges: Record<string, number> // badge id -> unlock timestamp

  // actions
  setRole: (r: Role) => void
  openStaffUnlock: () => void
  closeStaffUnlock: () => void
  unlockOperator: (passcode: string) => boolean
  lockOperator: () => void
  setFanType: (id: string | null) => void
  addEvent: (e: Omit<AppEvent, "id" | "ts">) => void
  selectPoi: (id: string | null) => void
  navigateTo: (id: string) => void
  toggleHeatmap: () => void
  setUserLoc: (loc: { x: number; y: number }) => void
  setCrowdZones: (z: CrowdZone[]) => void
  addPost: (p: Omit<Post, "id" | "ts" | "likes">) => void
  toggleLike: (id: string) => void
  triggerSos: () => void
  advanceSos: () => void
  resolveSos: () => void
  toggleMyDay: (sessionId: string) => void
  tickDemoClock: () => void
  addNotification: (n: Omit<AppNotification, "id" | "ts" | "read">) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  scanTicket: () => void
  addIncident: (i: Omit<Incident, "id" | "createdAt" | "status" | "log"> & { firstLog?: string }) => void
  advanceIncident: (id: string) => void
}

const SOS_STEPS: SosStep[] = [
  { label: "Alert received by Event Control", done: false },
  { label: "Nearest security team notified", done: false },
  { label: "Officer dispatched to your pin", done: false },
  { label: "Backup en route — stay where you are", done: false },
]

// Workflow transitions for the incident manager, each with its log line.
const INCIDENT_FLOW: Partial<Record<IncidentStatus, { next: IncidentStatus; log: string }>> = {
  new: { next: "acknowledged", log: "Acknowledged by Event Control" },
  acknowledged: { next: "dispatched", log: "Response team dispatched" },
  dispatched: { next: "resolved", log: "Incident resolved — all clear" },
}

let seq = 0
const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`

export const useGpStore = create<GpState>((set, get) => ({
  role: "fan",
  operatorAuthed: false,
  staffUnlockOpen: false,
  fanType: null,
  userLoc: { ...START_LOC },
  pois: POIS,
  posts: [...SEED_POSTS].sort((a, b) => b.ts - a.ts),
  crowdZones: CROWD_ZONES,
  events: [],
  selectedPoiId: null,
  navTargetId: null,
  heatmapOn: false,
  sos: { status: "idle", steps: SOS_STEPS.map((s) => ({ ...s })) },
  myDay: [],
  demoNowMin: DEMO_START_MIN,
  notifications: [],
  ticket: { scanned: false },
  incidents: [...SEED_INCIDENTS].sort((a, b) => b.createdAt - a.createdAt),
  points: 0,
  visitedPrecincts: [],
  badges: {},

  setRole: (role) => set({ role }),

  openStaffUnlock: () => set({ staffUnlockOpen: true }),
  closeStaffUnlock: () => set({ staffUnlockOpen: false }),

  // Client-side passcode check (demo only). On success, authorise + switch role.
  unlockOperator: (passcode) => {
    if (passcode !== STAFF_PASSCODE) return false
    set({ operatorAuthed: true, role: "operator", staffUnlockOpen: false })
    return true
  },

  // End the authorised session and drop back to the fan view.
  lockOperator: () => set({ operatorAuthed: false, role: "fan" }),

  setFanType: (fanType) => set({ fanType }),

  // Single choke-point for behaviour events. Also drives gamification:
  // Paddock Points per event type (SOS is worth 0 — never gamified),
  // precinct check-ins, and badge unlocks.
  addEvent: (e) => {
    const s = get()
    const now = Date.now()
    const newEvents: AppEvent[] = [{ ...e, id: uid(), ts: now }]

    let points = s.points + (POINT_VALUES[e.type] ?? 0)

    // Precinct check-in: tapping a precinct pin (or an activation inside one).
    let visited = s.visitedPrecincts
    if (e.type === "poi_tap" && e.poiId) {
      const poi = poiById(e.poiId)
      const precinctId = poi?.type === "precinct" ? poi.id : poi?.precinctId
      if (precinctId && !visited.includes(precinctId)) visited = [...visited, precinctId]
    }

    // Badge checks
    const badges = { ...s.badges }
    const unlocked: string[] = []
    const tryUnlock = (id: string) => {
      if (!badges[id]) {
        badges[id] = now
        unlocked.push(id)
      }
    }
    if (e.type === "post") tryUnlock("first-post")
    if (visited.length >= PRECINCTS.length) tryUnlock("explorer")
    if (e.type === "schedule_add" && s.myDay.length >= 3) tryUnlock("planner")
    if (e.type === "ticket_scan") tryUnlock("scanned-in")
    if (points >= 250) tryUnlock("superfan")

    points += unlocked.length * BADGE_BONUS
    unlocked.forEach((id) =>
      newEvents.unshift({ type: "badge_unlock", label: id, id: uid(), ts: now })
    )

    set({
      events: [...newEvents, ...s.events].slice(0, 200),
      points,
      visitedPrecincts: visited,
      badges,
    })

    unlocked.forEach((id) => {
      const badge = BADGES.find((b) => b.id === id)
      if (badge)
        toast(`🏆 Badge unlocked: ${badge.name}`, {
          description: `${badge.emoji} ${badge.description} +${BADGE_BONUS} pts`,
          duration: 5000,
        })
    })
  },

  selectPoi: (selectedPoiId) => set({ selectedPoiId }),

  navigateTo: (id) => {
    const poi = get().pois.find((p) => p.id === id)
    if (!poi) return
    set({ navTargetId: id, selectedPoiId: id })
    // Animate the "you are here" dot toward the target over ~1.2s.
    const start = get().userLoc
    const steps = 24
    let i = 0
    const timer = setInterval(() => {
      i++
      const t = i / steps
      set({
        userLoc: {
          x: start.x + (poi.x - start.x) * t,
          y: start.y + (poi.y - start.y - 4) * t, // stop just below the pin
        },
      })
      if (i >= steps) clearInterval(timer)
    }, 50)
  },

  toggleHeatmap: () => set((s) => ({ heatmapOn: !s.heatmapOn })),
  setUserLoc: (userLoc) => set({ userLoc }),
  setCrowdZones: (crowdZones) => set({ crowdZones }),

  addPost: (p) =>
    set((s) => ({
      posts: [{ ...p, id: uid(), ts: Date.now(), likes: 0 }, ...s.posts],
    })),

  toggleLike: (id) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) }
          : p
      ),
    })),

  triggerSos: () =>
    set({
      sos: {
        status: "active",
        startedAt: Date.now(),
        steps: SOS_STEPS.map((s) => ({ ...s })),
      },
    }),

  advanceSos: () =>
    set((s) => {
      const idx = s.sos.steps.findIndex((st) => !st.done)
      if (idx === -1) return s
      const steps = s.sos.steps.map((st, i) =>
        i === idx ? { ...st, done: true } : st
      )
      return { sos: { ...s.sos, steps } }
    }),

  resolveSos: () =>
    set((s) => ({ sos: { ...s.sos, status: "resolved" } })),

  toggleMyDay: (sessionId) =>
    set((s) => ({
      myDay: s.myDay.includes(sessionId)
        ? s.myDay.filter((id) => id !== sessionId)
        : [...s.myDay, sessionId],
    })),

  tickDemoClock: () => set((s) => ({ demoNowMin: s.demoNowMin + 1 })),

  addNotification: (n) =>
    set((s) => ({
      notifications: [
        { ...n, id: uid(), ts: Date.now(), read: false },
        ...s.notifications,
      ].slice(0, 50),
    })),

  markNotificationRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),

  scanTicket: () => set({ ticket: { scanned: true, scannedAt: Date.now() } }),

  addIncident: ({ firstLog, ...i }) =>
    set((s) => ({
      incidents: [
        {
          ...i,
          id: uid(),
          createdAt: Date.now(),
          status: "new" as IncidentStatus,
          log: [{ ts: Date.now(), text: firstLog ?? "Incident reported" }],
        },
        ...s.incidents,
      ],
    })),

  advanceIncident: (id) =>
    set((s) => ({
      incidents: s.incidents.map((inc) => {
        if (inc.id !== id) return inc
        const step = INCIDENT_FLOW[inc.status]
        if (!step) return inc
        return {
          ...inc,
          status: step.next,
          log: [...inc.log, { ts: Date.now(), text: step.log }],
        }
      }),
    })),
}))
