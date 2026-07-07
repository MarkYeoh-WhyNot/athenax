export type BarRow = { label: string; value: number; color?: string }

export default function Bars({ rows }: { rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2">
          <span className="w-24 shrink-0 text-xs text-white/60 truncate">{r.label}</span>
          <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full ${r.color ?? "bg-ax-pink"}`}
              style={{ width: `${(r.value / max) * 100}%`, transition: "width 0.5s ease" }}
            />
          </div>
          <span className="w-7 text-right text-xs font-semibold text-white/70">
            {r.value}
          </span>
        </div>
      ))}
    </div>
  )
}
