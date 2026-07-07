import type { CrowdZone } from "@/lib/mockData"

// Renders as an SVG <g>, so it must be placed inside the map's <svg>.
// All zone circles are drawn as solid fills into one blur-filtered group:
// the gaussian blur smears each circle so neighbouring zones fuse into a
// continuous heat field, and the alpha transfer re-sharpens the falloff so
// the field has body instead of washing out. Density drives both radius
// and colour (green → amber → red).
function colorFor(d: number) {
  if (d > 0.75) return "#ef4444"
  if (d > 0.5) return "#f59e0b"
  return "#22c55e"
}

export default function CrowdHeatmap({ zones }: { zones: CrowdZone[] }) {
  return (
    <g>
      <defs>
        <filter id="heat-fuse" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0 0.3 0.55 0.7" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter="url(#heat-fuse)" opacity="0.5">
        {zones.map((z) => (
          <circle
            key={z.id}
            cx={z.x}
            cy={z.y}
            r={6 + z.density * 14}
            fill={colorFor(z.density)}
            style={{ transition: "r 1s ease, fill 1s ease" }}
          />
        ))}
      </g>
    </g>
  )
}
