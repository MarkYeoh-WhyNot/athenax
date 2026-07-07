"use client"

import { ChevronRight } from "lucide-react"
import type { FeedCardData } from "@/lib/mockData"

const KIND_STYLES: Record<FeedCardData["kind"], string> = {
  session: "from-ax-purple to-ax-magenta",
  recommended: "from-ax-purple to-ax-magenta",
  offer: "from-amber-500 to-orange-600",
  alert: "from-zinc-700 to-zinc-900",
}

export default function FeedCard({
  card,
  onCta,
}: {
  card: FeedCardData
  onCta?: (card: FeedCardData) => void
}) {
  return (
    <div className="rounded-2xl bg-ax-panel border border-ax-border overflow-hidden">
      <div
        style={card.color ? { backgroundColor: card.color } : undefined}
        className={`${card.color ? "" : `bg-gradient-to-r ${KIND_STYLES[card.kind]}`} px-4 py-3 flex items-center gap-3`}
      >
        <span className="text-2xl">{card.emoji}</span>
        <h3 className="text-white font-semibold text-[15px]">{card.title}</h3>
      </div>
      <div className="px-4 py-3">
        <p className="text-sm text-white/60">{card.body}</p>
        {card.cta && (
          <button
            onClick={() => onCta?.(card)}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-ax-pink"
          >
            {card.cta}
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
