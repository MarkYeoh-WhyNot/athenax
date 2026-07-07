"use client"

import { useGpStore } from "@/lib/store"
import { PRECINCTS, crowdStatus } from "@/lib/mockData"

const STATUS_STYLES: Record<string, string> = {
  Busy: "text-red-300 bg-red-500/15",
  Moderate: "text-amber-300 bg-amber-500/15",
  Quiet: "text-emerald-300 bg-emerald-500/15",
}

export default function CrowdRightNow() {
  const zones = useGpStore((s) => s.crowdZones)

  return (
    <div className="rounded-2xl bg-ax-panel border border-ax-border p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-white/40 mb-3">
        Crowd right now
      </p>
      <div className="space-y-2.5">
        {PRECINCTS.map((pr) => {
          const zone = zones.find((z) => z.id === `cz-${pr.id}`)
          const pct = Math.round((zone?.density ?? 0) * 100)
          const status = crowdStatus(zone?.density ?? 0)
          return (
            <div key={pr.id} className="flex items-center gap-2.5">
              <span className="w-[92px] shrink-0 text-xs text-white/70 truncate">{pr.name}</span>
              <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: pr.color,
                    transition: "width 1s ease",
                  }}
                />
              </div>
              <span
                className={`w-[70px] shrink-0 text-[10px] font-bold text-center rounded-full py-0.5 ${STATUS_STYLES[status]}`}
              >
                {status}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
