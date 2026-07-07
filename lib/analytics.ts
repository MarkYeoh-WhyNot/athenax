import { useGpStore, type EventType } from "./store"

// Single choke-point for behaviour tracking. Every interactive surface calls
// this, and the Insights dashboard reads the resulting event stream. This is
// the "understand fan behaviour" loop made concrete.
export function trackEvent(type: EventType, opts?: { poiId?: string; label?: string }) {
  useGpStore.getState().addEvent({ type, poiId: opts?.poiId, label: opts?.label })
}
