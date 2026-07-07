import { toast } from "sonner"
import { useGpStore } from "./store"
import { trackEvent } from "./analytics"
import { PUSH_QUEUE, precinctById } from "./mockData"

// Fakes a "live" event: crowd density drifts, targeted-comms pushes arrive
// on a timer, the demo event clock ticks, and sustained crowd spikes raise
// incidents for the organiser control room. Started once from the app shell;
// guarded so it only runs once.
let started = false

export function startSimulators() {
  if (started) return
  started = true

  // Throttle for simulated crowd incidents — a demo shouldn't flood the
  // incident manager, so cap the count and space them out.
  let crowdIncidents = 0
  let lastCrowdIncidentAt = 0

  // Crowd density fluctuation every 2.5s.
  const crowdTimer = setInterval(() => {
    const state = useGpStore.getState()
    const next = state.crowdZones.map((z) => {
      const drift = (Math.random() - 0.5) * 0.14
      return { ...z, density: Math.min(1, Math.max(0.15, z.density + drift)) }
    })
    state.setCrowdZones(next)

    // Spawn an incident when a precinct zone spikes above 0.9 (max 2, ≥45s apart).
    const now = Date.now()
    if (crowdIncidents < 2 && now - lastCrowdIncidentAt > 45_000) {
      const spike = next.find((z) => z.density > 0.9 && precinctById(z.id.replace("cz-", "")))
      if (spike) {
        const precinct = precinctById(spike.id.replace("cz-", ""))!
        crowdIncidents++
        lastCrowdIncidentAt = now
        state.addIncident({
          kind: "crowd",
          title: `Crowd surge at ${precinct.name}`,
          poiId: precinct.id,
          severity: "high",
          firstLog: "Density sensors flagged a sustained spike",
        })
      }
    }
  }, 2500)

  // Demo event clock: +1 minute per real minute (drives schedule NOW/next).
  const clockTimer = setInterval(() => {
    useGpStore.getState().tickDemoClock()
  }, 60_000)

  // Targeted-comms pushes: first at 6s, then every 20s, cycling the queue.
  // Each push is both a transient toast and a persistent inbox notification.
  let pushIdx = 0
  const firePush = () => {
    const msg = PUSH_QUEUE[pushIdx % PUSH_QUEUE.length]
    pushIdx++
    useGpStore.getState().addNotification({
      title: msg.title,
      body: msg.body,
      poiId: msg.poiId,
    })
    toast(msg.title, {
      description: msg.body,
      duration: 6000,
      action: {
        label: "View",
        onClick: () => trackEvent("push_open", { label: msg.title }),
      },
    })
  }
  const first = setTimeout(firePush, 6000)
  const pushTimer = setInterval(firePush, 20000)

  return () => {
    clearInterval(crowdTimer)
    clearInterval(clockTimer)
    clearInterval(pushTimer)
    clearTimeout(first)
    started = false
  }
}
