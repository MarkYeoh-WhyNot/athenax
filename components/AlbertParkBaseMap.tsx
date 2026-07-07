import { ALBERT_PARK_GEO as G } from "@/lib/albertParkGeo"

// The static, geographically-accurate Albert Park base map, drawn as an SVG group
// so it can sit inside the same viewBox="0 0 100 100" as the live pin/heatmap layers.
// Everything traces real OpenStreetMap geometry (see lib/albertParkGeo.ts).

// A few decorative tree clusters in the parkland margins for texture. Positioned
// by eye in the green gaps between the track and the lake — purely cosmetic.
const TREES: { x: number; y: number; r: number }[] = [
  { x: 28, y: 24, r: 1.6 },
  { x: 31, y: 30, r: 1.2 },
  { x: 25, y: 45, r: 1.4 },
  { x: 28, y: 52, r: 1.1 },
  { x: 62, y: 30, r: 1.5 },
  { x: 66, y: 40, r: 1.2 },
  { x: 64, y: 52, r: 1.3 },
  { x: 52, y: 70, r: 1.4 },
  { x: 45, y: 14, r: 1.2 },
  { x: 38, y: 70, r: 1.1 },
]

export default function AlbertParkBaseMap() {
  return (
    <g>
      {/* deep background */}
      <rect width="100" height="100" fill="#0b1510" />

      {/* parkland */}
      <path d={G.park} fill="#14291d" stroke="#245239" strokeWidth="0.3" />
      <path d={G.park} fill="#173420" opacity="0.5" />

      {/* tree / garden texture */}
      {TREES.map((t, i) => (
        <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="#1f4a2e" opacity="0.7" />
      ))}

      {/* Albert Park Lake */}
      <path d={G.lake} fill="#16324f" stroke="#2f5580" strokeWidth="0.5" />
      <path d={G.lake} fill="#1b3a5c" opacity="0.4" />
      <text
        x={G.lakeLabel.x}
        y={G.lakeLabel.y}
        fontSize="2.6"
        fill="#6d8fbd"
        fontStyle="italic"
        textAnchor="middle"
      >
        Albert Park Lake
      </text>

      {/* the circuit — dark casing, light surface, pink racing line */}
      <path d={G.circuit} fill="none" stroke="#0a120d" strokeWidth="3" strokeLinejoin="round" />
      <path
        d={G.circuit}
        fill="none"
        stroke="#e8e8ee"
        strokeWidth="2"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <path
        d={G.circuit}
        fill="none"
        stroke="#ee2a8c"
        strokeWidth="0.45"
        strokeDasharray="1.6 1.6"
        strokeLinejoin="round"
      />

      {/* pit lane */}
      <path d={G.pit} fill="none" stroke="#f4b740" strokeWidth="0.7" opacity="0.85" />

      {/* pit building + a couple of grandstands along the main straight */}
      <rect x="35.5" y="55.5" width="4.6" height="1.8" rx="0.3" fill="#3a3f4a" transform="rotate(41 37.8 56.4)" />
      <rect x="43" y="62" width="3.2" height="1.4" rx="0.3" fill="#3a3f4a" transform="rotate(41 44.6 62.7)" />
      <rect x="30" y="40" width="1.4" height="3" rx="0.3" fill="#3a3f4a" opacity="0.8" />

      {/* start/finish line */}
      <g transform={`translate(${G.startFinish.x} ${G.startFinish.y}) rotate(-49)`}>
        <rect x="-0.5" y="-2.2" width="1" height="4.4" fill="#fff" opacity="0.9" />
        <rect x="-0.5" y="-2.2" width="1" height="1.1" fill="#111" />
        <rect x="-0.5" y="0" width="1" height="1.1" fill="#111" />
      </g>
    </g>
  )
}
