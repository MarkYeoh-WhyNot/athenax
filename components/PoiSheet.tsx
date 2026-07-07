"use client"

import { X, Navigation, Clock, Users, ShieldPlus } from "lucide-react"
import { useGpStore } from "@/lib/store"
import { poiById, precinctById } from "@/lib/mockData"
import { trackEvent } from "@/lib/analytics"
import { toast } from "sonner"

const TYPE_LABEL: Record<string, string> = {
  precinct: "Precinct",
  food: "Food & Drink",
  booth: "Booth",
  transport: "Transport",
  amenity: "Amenity",
}

export default function PoiSheet({ poiId }: { poiId: string }) {
  const poi = poiById(poiId)
  const selectPoi = useGpStore((s) => s.selectPoi)
  const navigateTo = useGpStore((s) => s.navigateTo)
  const role = useGpStore((s) => s.role)
  const zones = useGpStore((s) => s.crowdZones)
  if (!poi) return null

  const precinctColor =
    poi.color ?? (poi.precinctId ? precinctById(poi.precinctId)?.color : undefined) ?? "#ee2a8c"
  const zone = zones.find((z) => z.x === poi.x && z.y === poi.y)
  const crowd = zone ? Math.round(zone.density * 100) : null

  const onNavigate = () => {
    navigateTo(poi.id)
    trackEvent("navigate", { poiId: poi.id })
    toast.success(`Routing to ${poi.name}`)
  }

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 p-3">
      <div className="rounded-2xl bg-ax-panel border border-ax-border shadow-2xl p-4">
        <div className="flex items-start justify-between">
          <div>
            <span
              className="text-[11px] font-semibold uppercase tracking-wide"
              style={{ color: precinctColor }}
            >
              {TYPE_LABEL[poi.type]}
            </span>
            <h3 className="text-lg font-bold text-white">{poi.name}</h3>
          </div>
          <button
            onClick={() => selectPoi(null)}
            className="text-white/40 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-sm text-white/60">{poi.blurb}</p>

        <div className="mt-3 flex gap-2 text-xs">
          {poi.waitMins != null && (
            <span className="inline-flex items-center gap-1 bg-white/10 rounded-full px-2.5 py-1 text-white/70">
              <Clock className="h-3.5 w-3.5" /> ~{poi.waitMins} min wait
            </span>
          )}
          {crowd != null && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                crowd > 75
                  ? "bg-red-500/15 text-red-300"
                  : crowd > 50
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-emerald-500/15 text-emerald-300"
              }`}
            >
              <Users className="h-3.5 w-3.5" /> {crowd}% busy
            </span>
          )}
        </div>

        <button
          onClick={onNavigate}
          className="mt-4 w-full rounded-xl bg-gradient-to-r from-ax-purple to-ax-magenta text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(214,18,127,0.35)]"
        >
          <Navigation className="h-4 w-4" /> Navigate here
        </button>

        {role === "operator" && (
          <button
            onClick={() => {
              trackEvent("sos", { poiId: poi.id, label: "guard dispatched" })
              toast(`Security dispatched to ${poi.name}`)
              selectPoi(null)
            }}
            className="mt-2 w-full rounded-xl bg-white/10 text-white font-semibold py-2.5 flex items-center justify-center gap-2 text-sm"
          >
            <ShieldPlus className="h-4 w-4" /> Dispatch guard here
          </button>
        )}
      </div>
    </div>
  )
}
