import { toast } from "sonner"
import { useGpStore } from "./store"
import { trackEvent } from "./analytics"
import { PUSH_QUEUE } from "./mockData"

// Fakes a "live" event: crowd density drifts, and targeted-comms pushes arrive
// on a timer. Started once from the GP layout; guarded so it only runs once.
let started = false

export function startSimulators() {
  if (started) return
  started = true

  // Crowd density fluctuation every 2.5s.
  const crowdTimer = setInterval(() => {
    const zones = useGpStore.getState().crowdZones
    const next = zones.map((z) => {
      const drift = (Math.random() - 0.5) * 0.14
      return { ...z, density: Math.min(1, Math.max(0.15, z.density + drift)) }
    })
    useGpStore.getState().setCrowdZones(next)
  }, 2500)

  // Targeted-comms pushes: first at 6s, then every 20s, cycling the queue.
  let pushIdx = 0
  const firePush = () => {
    const msg = PUSH_QUEUE[pushIdx % PUSH_QUEUE.length]
    pushIdx++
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
    clearInterval(pushTimer)
    clearTimeout(first)
    started = false
  }
}
