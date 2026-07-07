"use client"

import { useEffect, useMemo, useState } from "react"
import { Flame, Search, Route, ShieldOff } from "lucide-react"
import AlbertParkMap from "@/components/AlbertParkMap"
import PoiSheet from "@/components/PoiSheet"
import OperatorPanel from "@/components/OperatorPanel"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { PRECINCTS, poiById, estimateWalk, type Poi } from "@/lib/mockData"

const LEGEND = [
  { c: "bg-amber-500", label: "Food" },
  { c: "bg-fuchsia-600", label: "Booth" },
  { c: "bg-sky-600", label: "Transport" },
]

export default function MapPage() {
  const selectedPoiId = useGpStore((s) => s.selectedPoiId)
  const selectPoi = useGpStore((s) => s.selectPoi)
  const heatmapOn = useGpStore((s) => s.heatmapOn)
  const toggleHeatmap = useGpStore((s) => s.toggleHeatmap)
  const role = useGpStore((s) => s.role)
  const zones = useGpStore((s) => s.crowdZones)
  const pois = useGpStore((s) => s.pois)
  const navTargetId = useGpStore((s) => s.navTargetId)
  const userLoc = useGpStore((s) => s.userLoc)
  const navigateTo = useGpStore((s) => s.navigateTo)

  const [query, setQuery] = useState("")

  useEffect(() => {
    trackEvent("view", { label: "map" })
  }, [])

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return pois.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5)
  }, [query, pois])

  const precinctZones = PRECINCTS.map((pr) => ({
    precinct: pr,
    density: zones.find((z) => z.id === `cz-${pr.id}`)?.density ?? 0,
  }))
  const busiestPrecinct = [...precinctZones].sort((a, b) => b.density - a.density)[0]
  const quietestPrecinct = [...precinctZones].sort((a, b) => a.density - b.density)[0]

  const target = navTargetId ? poiById(navTargetId) : null
  const walk = target ? estimateWalk(userLoc, target) : null

  const onPoiTap = (poi: Poi) => {
    selectPoi(poi.id)
    trackEvent("poi_tap", { poiId: poi.id })
    setQuery("")
  }

  const onSearchSelect = (poi: Poi) => {
    navigateTo(poi.id)
    trackEvent("navigate", { poiId: poi.id, label: "from search" })
    setQuery("")
  }

  return (
    <div className="min-h-full bg-ax-bg">
      <div className="px-4 pt-4 pb-4 space-y-3">
        <h1 className="text-lg font-bold text-white px-1">Wayfinding</h1>

        {/* search bar */}
        <div className="relative">
          <div className="flex items-center gap-2 rounded-xl bg-ax-panel border border-ax-border px-3 py-2.5">
            <Search className="h-4 w-4 text-white/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Where do you want to go?"
              className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
            />
          </div>
          {results.length > 0 && (
            <div className="absolute inset-x-0 top-full mt-1 z-30 rounded-xl bg-ax-panel border border-ax-border overflow-hidden">
              {results.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSearchSelect(p)}
                  className="w-full text-left px-3 py-2.5 text-sm text-white/80 hover:bg-white/5 border-b border-ax-border last:border-b-0"
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* official precinct legend */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {PRECINCTS.map((pr) => (
            <span
              key={pr.id}
              className="flex items-center gap-1.5 shrink-0 text-[11px] font-semibold text-white rounded-full pl-1.5 pr-2.5 py-1"
              style={{ backgroundColor: pr.color }}
            >
              <span className="h-2 w-2 rounded-full bg-white/70" />
              {pr.name}
            </span>
          ))}
        </div>

        {/* controls */}
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            {LEGEND.map((l) => (
              <span key={l.label} className="flex items-center gap-1 text-[11px] text-white/50">
                <span className={`h-2.5 w-2.5 rounded-full ${l.c}`} />
                {l.label}
              </span>
            ))}
          </div>
          <button
            onClick={toggleHeatmap}
            className={`flex items-center gap-1.5 text-xs font-semibold rounded-full px-3 py-1.5 transition-colors ${
              heatmapOn ? "bg-ax-pink text-white shadow-[0_0_12px_rgba(238,42,140,0.5)]" : "bg-white/10 text-white/60"
            }`}
          >
            <Flame className="h-3.5 w-3.5" /> Heatmap
          </button>
        </div>

        <AlbertParkMap onPoiTap={onPoiTap} />

        {/* heatmap tip, fan-facing */}
        {heatmapOn && busiestPrecinct && quietestPrecinct && busiestPrecinct.precinct.id !== quietestPrecinct.precinct.id && (
          <div className="rounded-xl bg-white/5 border border-ax-border px-3 py-2.5 text-xs text-white/70">
            <b className="text-white">{busiestPrecinct.precinct.name}</b> is busy. Try{" "}
            <b className="text-white">{quietestPrecinct.precinct.name}</b> instead.
          </div>
        )}

        {/* routing callout */}
        {target && walk && (
          <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/25 px-3 py-2.5">
            <p className="text-xs text-cyan-300 font-semibold flex items-center gap-1.5">
              <Route className="h-3.5 w-3.5" />
              Shortest route: {walk.mins} min walk, via Pedestrian Bridge {walk.bridge}
            </p>
            <p className="text-[11px] text-white/40 flex items-center gap-1.5 mt-1">
              <ShieldOff className="h-3 w-3" /> Route avoids crossing the live track
            </p>
          </div>
        )}

        {/* operator ops dashboard */}
        {role === "operator" && <OperatorPanel />}
      </div>

      {selectedPoiId && <PoiSheet poiId={selectedPoiId} />}
    </div>
  )
}
