import type { CrowdZone } from "@/lib/mockData"

// Renders as an SVG <g>, so it must be placed inside the map's <svg>.
// Density drives both radius and colour (green → amber → red).
function colorFor(d: number) {
  if (d > 0.75) return "#ef4444"
  if (d > 0.5) return "#f59e0b"
  return "#22c55e"
}

export default function CrowdHeatmap({ zones }: { zones: CrowdZone[] }) {
  return (
    <g>
      <defs>
        {zones.map((z) => (
          <radialGradient key={z.id} id={`heat-${z.id}`}>
            <stop offset="0%" stopColor={colorFor(z.density)} stopOpacity={0.7} />
            <stop offset="100%" stopColor={colorFor(z.density)} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      {zones.map((z) => (
        <circle
          key={z.id}
          cx={z.x}
          cy={z.y}
          r={6 + z.density * 14}
          fill={`url(#heat-${z.id})`}
          style={{ transition: "r 1s ease, fill 1s ease" }}
        />
      ))}
    </g>
  )
}
