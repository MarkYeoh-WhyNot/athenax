"use client"

import { useEffect } from "react"
import { Activity, MessageCircle, ShieldAlert, TrendingUp, Flame, Clock, Route, Lock, ShieldCheck } from "lucide-react"
import Bars, { type BarRow } from "@/components/Bars"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { poiById, POIS } from "@/lib/mockData"

const ENGAGE_LABEL: Record<string, string> = {
  view: "Screen views",
  poi_tap: "Place taps",
  navigate: "Navigations",
  post: "Posts",
  like: "Likes",
  push_open: "Push opens",
  schedule_add: "My Day adds",
  ticket_scan: "Gate scans",
  badge_unlock: "Badges earned",
  incident_update: "Incident actions",
  sos: "Safety",
}

export default function InsightsPage() {
  const events = useGpStore((s) => s.events)
  const zones = useGpStore((s) => s.crowdZones)
  const role = useGpStore((s) => s.role)
  const openStaffUnlock = useGpStore((s) => s.openStaffUnlock)

  useEffect(() => {
    if (role === "operator") trackEvent("view", { label: "insights" })
  }, [role])

  // Defense-in-depth: block direct /gp/insights access unless staff-authorised.
  if (role !== "operator") {
    return (
      <div className="min-h-full bg-ax-bg flex items-center justify-center px-6">
        <div className="w-full rounded-2xl bg-ax-panel border border-ax-border p-6 text-center">
          <span className="mx-auto h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center">
            <Lock className="h-6 w-6 text-white/50" />
          </span>
          <h2 className="mt-3 text-lg font-bold text-white">Staff access required</h2>
          <p className="mt-1 text-sm text-white/50">
            Fan Insights is part of the Organiser control room. Unlock with your staff passcode to view.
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

  const sosCount = events.filter((e) => e.type === "sos").length
  const postCount = events.filter((e) => e.type === "post").length

  // Engagement by interaction type.
  const byType = new Map<string, number>()
  events.forEach((e) => byType.set(e.type, (byType.get(e.type) ?? 0) + 1))
  const engageRows: BarRow[] = Object.keys(ENGAGE_LABEL)
    .map((t) => ({ label: ENGAGE_LABEL[t], value: byType.get(t) ?? 0 }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value)

  // Fan interest hotspots — which places drew interaction.
  const byPoi = new Map<string, number>()
  events.forEach((e) => {
    if (e.poiId) byPoi.set(e.poiId, (byPoi.get(e.poiId) ?? 0) + 1)
  })
  const hotspotRows: BarRow[] = [...byPoi.entries()]
    .map(([id, v]) => ({ label: poiById(id)?.name ?? id, value: v, color: "bg-fuchsia-500" }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  // Most-used routes — destinations fans navigated to most.
  const byRoute = new Map<string, number>()
  events
    .filter((e) => e.type === "navigate" && e.poiId)
    .forEach((e) => byRoute.set(e.poiId!, (byRoute.get(e.poiId!) ?? 0) + 1))
  const routeRows = [...byRoute.entries()]
    .map(([id, v]) => ({ id, name: poiById(id)?.name ?? id, count: v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  // Average queue time across food/booth/transport activations.
  const waitPois = POIS.filter((p) => p.waitMins != null && p.type !== "precinct" && p.type !== "amenity")
  const avgQueue = Math.round(
    waitPois.reduce((sum, p) => sum + (p.waitMins ?? 0), 0) / waitPois.length
  )

  // Live crowd density (from the simulator).
  const liveCrowd = [...zones].sort((a, b) => b.density - a.density).slice(0, 4)

  const stats = [
    { icon: Activity, label: "Interactions", value: events.length, color: "text-sky-400" },
    { icon: MessageCircle, label: "Fan posts", value: postCount, color: "text-fuchsia-400" },
    { icon: ShieldAlert, label: "SOS events", value: sosCount, color: "text-red-400" },
  ]

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-ax-pink" />
          <h1 className="text-xl font-bold text-white">Fan Insights</h1>
        </div>
        <p className="text-white/40 text-sm mt-0.5">Live fan-behaviour signals · Practice Day</p>
      </header>

      <main className="px-4 py-4 space-y-4">
        {/* stat tiles */}
        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-ax-panel border border-ax-border p-3">
              <s.icon className={`h-4 w-4 ${s.color}`} />
              <p className="mt-1 text-2xl font-bold text-white">{s.value}</p>
              <p className="text-[11px] text-white/40">{s.label}</p>
            </div>
          ))}
        </div>

        {/* engagement */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4">
          <h2 className="text-sm font-semibold text-white mb-3">Engagement mix</h2>
          {engageRows.length ? (
            <Bars rows={engageRows} />
          ) : (
            <p className="text-sm text-white/30">
              Interact with the app — taps, posts and navigations appear here live.
            </p>
          )}
        </section>

        {/* interest hotspots */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4">
          <h2 className="text-sm font-semibold text-white mb-3">Where fans are right now</h2>
          {hotspotRows.length ? (
            <Bars rows={hotspotRows} />
          ) : (
            <p className="text-sm text-white/30">
              Tap places on the map to build the interest profile.
            </p>
          )}
        </section>

        {/* most-used routes + avg queue time */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
              <Route className="h-4 w-4 text-ax-pink" /> Most-used routes
            </h2>
            <span className="flex items-center gap-1 text-[11px] text-white/40">
              <Clock className="h-3.5 w-3.5" /> avg queue {avgQueue}m
            </span>
          </div>
          {routeRows.length ? (
            <ol className="space-y-1.5">
              {routeRows.map((r, i) => (
                <li key={r.id} className="flex items-center gap-2 text-sm text-white/70">
                  <span className="text-white/30 text-xs w-3">{i + 1}</span>
                  {r.name}
                  <span className="ml-auto text-xs text-white/40">{r.count} navigations</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-white/30">No navigations logged yet.</p>
          )}
        </section>

        {/* live crowd */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4">
          <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-ax-pink" /> Live crowd density
          </h2>
          <div className="space-y-2">
            {liveCrowd.map((z) => {
              const pct = Math.round(z.density * 100)
              return (
                <div key={z.id} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-xs text-white/60 capitalize truncate">
                    {z.id.replace("cz-", "").replace(/-/g, " ")}
                  </span>
                  <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct > 75 ? "bg-red-500" : pct > 50 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${pct}%`, transition: "width 1s ease" }}
                    />
                  </div>
                  <span className="w-9 text-right text-xs font-semibold text-white/70">
                    {pct}%
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <p className="text-center text-[11px] text-white/25 italic px-4">
          All data shown is anonymised and aggregated.
        </p>
      </main>
    </div>
  )
}
