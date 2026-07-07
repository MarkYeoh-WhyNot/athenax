"use client"

import { Utensils, ShoppingBag, TrainFront, Flag, Droplets, HeartPulse, DoorClosed } from "lucide-react"
import CrowdHeatmap from "./CrowdHeatmap"
import { useGpStore } from "@/lib/store"
import { poiById, PRECINCTS, type AmenityKind, type Poi, type PoiType } from "@/lib/mockData"

const ICON_BY_TYPE: Record<Exclude<PoiType, "amenity">, typeof Flag> = {
  precinct: Flag,
  food: Utensils,
  booth: ShoppingBag,
  transport: TrainFront,
}

const AMENITY_ICON: Record<AmenityKind, typeof Flag> = {
  toilets: DoorClosed,
  "first-aid": HeartPulse,
  water: Droplets,
}

const TYPE_BG: Record<Exclude<PoiType, "precinct" | "amenity">, string> = {
  food: "bg-amber-500",
  booth: "bg-fuchsia-600",
  transport: "bg-sky-600",
}

export default function AlbertParkMap({
  onPoiTap,
}: {
  onPoiTap: (poi: Poi) => void
}) {
  const pois = useGpStore((s) => s.pois)
  const heatmapOn = useGpStore((s) => s.heatmapOn)
  const zones = useGpStore((s) => s.crowdZones)
  const userLoc = useGpStore((s) => s.userLoc)
  const navTargetId = useGpStore((s) => s.navTargetId)
  const target = navTargetId ? poiById(navTargetId) : null

  return (
    <div className="relative w-full aspect-square rounded-2xl overflow-hidden ring-1 ring-ax-border">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {/* parkland */}
        <rect width="100" height="100" fill="#0f1a13" />
        <rect width="100" height="100" fill="#132a1f" opacity="0.6" />

        {/* the lake */}
        <path
          d="M38 34 Q52 26 60 40 Q66 52 56 60 Q44 66 36 56 Q30 46 38 34 Z"
          fill="#1a2b4a"
          stroke="#2d4470"
          strokeWidth="0.6"
        />
        <text x="46" y="48" fontSize="3.2" fill="#5b7aa5" fontStyle="italic">
          Albert Park Lake
        </text>

        {/* the circuit */}
        <path
          d="M22 82 L22 40 Q22 30 32 28 L64 22 Q76 20 80 32 L86 62 Q88 76 76 82 L30 88 Q22 88 22 82 Z"
          fill="none"
          stroke="#e8e8ee"
          strokeWidth="2.2"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d="M22 82 L22 40 Q22 30 32 28 L64 22 Q76 20 80 32 L86 62 Q88 76 76 82 L30 88 Q22 88 22 82 Z"
          fill="none"
          stroke="#ee2a8c"
          strokeWidth="0.5"
          strokeDasharray="1.5 1.5"
        />
        {/* start/finish */}
        <rect x="34" y="82" width="4" height="4" fill="#fff" opacity="0.9" />

        {/* official precinct zones, coloured per the Visitor Map legend */}
        <defs>
          {PRECINCTS.map((pr) => (
            <radialGradient key={pr.id} id={`precinct-${pr.id}`}>
              <stop offset="0%" stopColor={pr.color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={pr.color} stopOpacity={0} />
            </radialGradient>
          ))}
        </defs>
        {!heatmapOn &&
          PRECINCTS.map((pr) => (
            <circle key={pr.id} cx={pr.x} cy={pr.y} r={11} fill={`url(#precinct-${pr.id})`} />
          ))}

        {/* crowd heatmap overlay */}
        {heatmapOn && <CrowdHeatmap zones={zones} />}

        {/* navigation route */}
        {target && (
          <line
            x1={userLoc.x}
            y1={userLoc.y}
            x2={target.x}
            y2={target.y}
            stroke="#22d3ee"
            strokeWidth="1"
            strokeDasharray="2 1.5"
            strokeLinecap="round"
          />
        )}

        {/* you-are-here */}
        <g style={{ transition: "transform 0.05s linear" }}>
          <circle cx={userLoc.x} cy={userLoc.y} r="3.2" fill="#22d3ee" opacity="0.3">
            <animate attributeName="r" values="3.2;5;3.2" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={userLoc.x} cy={userLoc.y} r="1.8" fill="#22d3ee" stroke="#fff" strokeWidth="0.6" />
        </g>
      </svg>

      {/* POI pins as HTML for crisp icons + easy taps */}
      {pois.map((p) => {
        const isPrecinct = p.type === "precinct"
        const isAmenity = p.type === "amenity"
        const Icon = isAmenity
          ? AMENITY_ICON[p.amenityKind!]
          : ICON_BY_TYPE[p.type as Exclude<PoiType, "amenity">]
        const isTarget = p.id === navTargetId
        return (
          <button
            key={p.id}
            onClick={() => onPoiTap(p)}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group ${
              isTarget ? "z-20" : "z-10"
            }`}
            aria-label={p.name}
          >
            <span
              style={isPrecinct ? { backgroundColor: p.color } : undefined}
              className={`${isPrecinct ? "h-8 w-8" : isAmenity ? "h-4 w-4" : "h-6 w-6"} rounded-full ${
                isPrecinct
                  ? ""
                  : isAmenity
                  ? "bg-white/90 text-ax-bg"
                  : `${TYPE_BG[p.type as Exclude<PoiType, "precinct" | "amenity">]} text-white`
              } flex items-center justify-center shadow ring-2 ring-black/40 ${
                isTarget ? "scale-125" : ""
              } transition-transform`}
            >
              <Icon className={isPrecinct ? "h-4 w-4 text-white" : isAmenity ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
            </span>
            {isPrecinct && (
              <span className="mt-0.5 text-[9px] font-bold text-white bg-black/60 rounded px-1 whitespace-nowrap">
                {p.name}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
