"use client"

import Link from "next/link"
import { ShieldAlert, AlertTriangle, CheckCircle2, Siren, ChevronRight } from "lucide-react"
import { useGpStore } from "@/lib/store"
import { PRECINCTS } from "@/lib/mockData"

type Severity = "high" | "medium" | "low"

const SEVERITY_STYLE: Record<Severity, string> = {
  high: "bg-red-500/15 text-red-300 border-red-500/30",
  medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
}

const SEVERITY_ICON: Record<Severity, typeof ShieldAlert> = {
  high: ShieldAlert,
  medium: AlertTriangle,
  low: CheckCircle2,
}

export default function OperatorPanel() {
  const zones = useGpStore((s) => s.crowdZones)
  const sos = useGpStore((s) => s.sos)
  const incidents = useGpStore((s) => s.incidents)

  const precinctZones = PRECINCTS.map((pr) => ({
    precinct: pr,
    density: zones.find((z) => z.id === `cz-${pr.id}`)?.density ?? 0,
  }))
  const busiest = [...precinctZones].sort((a, b) => b.density - a.density)[0]
  const avg = zones.reduce((s, z) => s + z.density, 0) / zones.length

  const openIncidents = incidents.filter((i) => i.status !== "resolved").length
  const attendance = Math.round(38000 + avg * 9000)

  type Alert = { id: string; severity: Severity; text: string }
  const alerts: Alert[] = []

  if (sos.status === "active") {
    alerts.push({ id: "a-sos", severity: "high", text: "Safety ping active — officer dispatched to fan location" })
  }
  precinctZones
    .filter((z) => z.density > 0.85)
    .forEach((z) =>
      alerts.push({ id: `a-crush-${z.precinct.id}`, severity: "high", text: `Crush risk building at ${z.precinct.name} entrance` })
    )
  precinctZones
    .filter((z) => z.density > 0.6 && z.density <= 0.85)
    .forEach((z) =>
      alerts.push({ id: `a-cap-${z.precinct.id}`, severity: "medium", text: `${z.precinct.name} approaching capacity` })
    )
  if (alerts.length === 0) {
    alerts.push({ id: "a-calm", severity: "low", text: "No active alerts — all precincts nominal" })
  }

  return (
    <div className="rounded-2xl bg-ax-panel border border-ax-border p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-white/40 mb-3 flex items-center gap-1.5">
        <ShieldAlert className="h-3.5 w-3.5 text-ax-pink" /> Operations dashboard
      </p>

      <div className="flex gap-4">
        <div>
          <p className="text-2xl font-bold text-white">{attendance.toLocaleString()}</p>
          <p className="text-[11px] text-white/40">total attendance</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-white truncate max-w-[120px]">{busiest?.precinct.name}</p>
          <p className="text-[11px] text-white/40">busiest precinct</p>
        </div>
        <div>
          <p className={`text-2xl font-bold ${openIncidents > 0 ? "text-red-400" : "text-white"}`}>{openIncidents}</p>
          <p className="text-[11px] text-white/40">open incidents</p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {alerts.slice(0, 4).map((a) => {
          const Icon = SEVERITY_ICON[a.severity]
          return (
            <div
              key={a.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${SEVERITY_STYLE[a.severity]}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {a.text}
            </div>
          )
        })}
      </div>

      <Link
        href="/incidents"
        className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 text-white text-sm font-semibold py-2.5"
      >
        <Siren className="h-4 w-4 text-red-400" /> Open incident manager
        <ChevronRight className="h-4 w-4 text-white/40" />
      </Link>
    </div>
  )
}
