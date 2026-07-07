"use client"

import { FAN_TYPES } from "@/lib/mockData"

export default function FanTypeChooser({
  onChoose,
}: {
  onChoose: (id: string) => void
}) {
  return (
    <div className="px-5 pt-6 pb-8">
      <h1 className="text-xl font-extrabold text-white">What kind of fan are you?</h1>
      <p className="text-sm text-white/50 mt-1">
        We'll tailor your feed and recommendations around Albert Park.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {FAN_TYPES.map((f) => (
          <button
            key={f.id}
            onClick={() => onChoose(f.id)}
            className="rounded-2xl bg-ax-panel border border-ax-border p-4 text-center flex flex-col items-center gap-1.5 active:scale-[0.97] transition-transform hover:border-ax-pink/50"
          >
            <span className="text-3xl">{f.emoji}</span>
            <span className="text-sm font-bold text-white">{f.name}</span>
            <span className="text-[11px] text-white/45 leading-snug">{f.description}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
