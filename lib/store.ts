import { create } from "zustand"
import {
  POIS,
  CROWD_ZONES,
  SEED_POSTS,
  START_LOC,
  type Poi,
  type Post,
  type CrowdZone,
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
}

const SOS_STEPS: SosStep[] = [
  { label: "Alert received by Event Control", done: false },
  { label: "Nearest security team notified", done: false },
  { label: "Officer dispatched to your pin", done: false },
  { label: "Backup en route — stay where you are", done: false },
]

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

  addEvent: (e) =>
    set((s) => ({
      events: [{ ...e, id: uid(), ts: Date.now() }, ...s.events].slice(0, 200),
    })),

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
}))
