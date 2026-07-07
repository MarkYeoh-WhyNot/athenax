"use client"

import { useEffect, useState } from "react"
import {
  Siren,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Users,
  HeartPulse,
  ChevronDown,
  MapPin,
} from "lucide-react"
import { toast } from "sonner"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { poiById, type Incident, type IncidentStatus } from "@/lib/mockData"

const KIND_ICON = { sos: ShieldAlert, crowd: Users, medical: HeartPulse }

const SEVERITY_STYLE: Record<string, string> = {
  high: "bg-red-500/15 text-red-300",
  medium: "bg-amber-500/15 text-amber-300",
  low: "bg-emerald-500/15 text-emerald-300",
}

const STATUS_META: Record<IncidentStatus, { label: string; style: string; action?: string }> = {
  new: { label: "New", style: "bg-red-500/15 text-red-300", action: "Acknowledge" },
  acknowledged: { label: "Acknowledged", style: "bg-amber-500/15 text-amber-300", action: "Dispatch team" },
  dispatched: { label: "Dispatched", style: "bg-cyan-500/15 text-cyan-300", action: "Mark resolved" },
  resolved: { label: "Resolved", style: "bg-emerald-500/15 text-emerald-300" },
}

function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  return `${Math.round(m / 60)}h ago`
}

function IncidentCard({ incident }: { incident: Incident }) {
  const [open, setOpen] = useState(incident.status === "new")
  const advanceIncident = useGpStore((s) => s.advanceIncident)
  const Icon = KIND_ICON[incident.kind]
  const meta = STATUS_META[incident.status]
  const poi = poiById(incident.poiId)

  const onAction = () => {
    advanceIncident(incident.id)
    const nextMeta = STATUS_META[
      ({ new: "acknowledged", acknowledged: "dispatched", dispatched: "resolved" } as const)[
        incident.status as Exclude<IncidentStatus, "resolved">
      ]
    ]
    trackEvent("incident_update", { poiId: incident.poiId, label: `${incident.title} → ${nextMeta.label}` })
    toast(`${nextMeta.label}: ${incident.title}`)
  }

  return (
    <div
      className={`rounded-2xl bg-ax-panel border p-3.5 ${
        incident.status === "new" ? "border-red-500/40" : "border-ax-border"
      } ${incident.status === "resolved" ? "opacity-55" : ""}`}
    >
      <button onClick={() => setOpen((v) => !v)} className="w-full text-left">
        <div className="flex items-start gap-2.5">
          <span className={`mt-0.5 h-7 w-7 shrink-0 rounded-full flex items-center justify-center ${SEVERITY_STYLE[incident.severity]}`}>
            <Icon className="h-4 w-4" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white leading-snug">{incident.title}</p>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <span className={`text-[9px] font-bold uppercase rounded-full px-1.5 py-0.5 ${meta.style}`}>
                {meta.label}
              </span>
              <span className={`text-[9px] font-bold uppercase rounded-full px-1.5 py-0.5 ${SEVERITY_STYLE[incident.severity]}`}>
                {incident.severity}
              </span>
              {poi && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-white/40">
                  <MapPin className="h-2.5 w-2.5" /> {poi.name}
                </span>
              )}
              <span suppressHydrationWarning className="text-[10px] text-white/35 ml-auto">
                {ago(incident.createdAt)}
              </span>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-white/30 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {open && (
        <div className="mt-3 pl-9">
          {/* dispatch log timeline */}
          <ol className="space-y-1.5 border-l border-white/10 pl-3">
            {incident.log.map((entry, i) => (
              <li key={i} className="text-[11px] text-white/55">
                <span suppressHydrationWarning className="text-white/30">
                  {new Date(entry.ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </span>{" "}
                — {entry.text}
              </li>
            ))}
          </ol>

          {meta.action && (
            <button
              onClick={onAction}
              className="mt-3 w-full rounded-xl bg-gradient-to-r from-ax-purple to-ax-magenta text-white text-sm font-semibold py-2.5 shadow-[0_0_14px_rgba(214,18,127,0.3)]"
            >
              {meta.action}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default function IncidentsPage() {
  const role = useGpStore((s) => s.role)
  const openStaffUnlock = useGpStore((s) => s.openStaffUnlock)
  const incidents = useGpStore((s) => s.incidents)

  useEffect(() => {
    if (role === "operator") trackEvent("view", { label: "incidents" })
  }, [role])

  // Defense-in-depth: block direct /incidents access unless staff-authorised.
  if (role !== "operator") {
    return (
      <div className="min-h-full bg-ax-bg flex items-center justify-center px-6">
        <div className="w-full rounded-2xl bg-ax-panel border border-ax-border p-6 text-center">
          <span className="mx-auto h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center">
            <Lock className="h-6 w-6 text-white/50" />
          </span>
          <h2 className="mt-3 text-lg font-bold text-white">Staff access required</h2>
          <p className="mt-1 text-sm text-white/50">
            The Incident Manager is part of the Organiser control room. Unlock with your staff passcode to view.
          </p>
          <button
            onClick={openStaffUnlock}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-ax-purple to-ax-magenta text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(214,18,127,0.35)]"
          >
            <ShieldCheck className="h-4 w-4" /> Unlock control room
          </button>
        </div>
      </div>
    )
  }

  const active = incidents.filter((i) => i.status !== "resolved")
  const resolved = incidents.filter((i) => i.status === "resolved")

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-3">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Siren className="h-5 w-5 text-red-400" /> Incident Manager
        </h1>
        <p className="text-sm text-white/40">
          {active.length} active · {resolved.length} resolved
        </p>
      </header>

      <div className="px-4 pb-6 space-y-2.5">
        {active.length === 0 && (
          <p className="text-sm text-white/30 text-center py-6">
            No active incidents — all clear across the park.
          </p>
        )}
        {active.map((i) => (
          <IncidentCard key={i.id} incident={i} />
        ))}

        {resolved.length > 0 && (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-white/30 px-1 pt-2">
              Resolved
            </p>
            {resolved.map((i) => (
              <IncidentCard key={i.id} incident={i} />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
