"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw } from "lucide-react"
import FeedCard from "@/components/FeedCard"
import FanTypeChooser from "@/components/FanTypeChooser"
import CrowdRightNow from "@/components/CrowdRightNow"
import { FEED_CARDS, fanTypeById, precinctById, type FeedCardData } from "@/lib/mockData"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"

export default function HomePage() {
  const router = useRouter()
  const navigateTo = useGpStore((s) => s.navigateTo)
  const fanType = useGpStore((s) => s.fanType)
  const setFanType = useGpStore((s) => s.setFanType)

  useEffect(() => {
    trackEvent("view", { label: "home" })
  }, [])

  const onCta = (card: FeedCardData) => {
    if (card.ctaPoiId) {
      navigateTo(card.ctaPoiId)
      trackEvent("navigate", { poiId: card.ctaPoiId, label: "from feed" })
      router.push("/map")
    }
  }

  const onChooseFanType = (id: string) => {
    setFanType(id)
    trackEvent("view", { label: `fan_type:${id}` })
  }

  if (!fanType) {
    return (
      <div className="min-h-full bg-ax-bg">
        <FanTypeChooser onChoose={onChooseFanType} />
      </div>
    )
  }

  const fan = fanTypeById(fanType)
  const recPrecinct = fan ? precinctById(fan.recommendedPrecinctId) : null

  const recommendedCard: FeedCardData | null = recPrecinct
    ? {
        id: "f-rec",
        kind: "recommended",
        title: "Recommended for you",
        emoji: fan!.emoji,
        body: `As a ${fan!.name}, you'll love ${recPrecinct.name} — ${
          recPrecinct.id === "motorsport-straight"
            ? "trackside racing action"
            : recPrecinct.id === "melbourne-junction"
            ? "premium dining and hospitality"
            : recPrecinct.id === "lakeside"
            ? "live music and festival vibes"
            : recPrecinct.id === "pitstop-park"
            ? "driver challenges and innovation"
            : "family-friendly activities"
        }.`,
        ctaPoiId: recPrecinct.id,
        cta: `See ${recPrecinct.name} on map`,
        color: recPrecinct.color,
      }
    : null

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-5 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">
              G'day, {fan?.name} {fan?.emoji}
            </h1>
            <p className="text-white/40 text-sm">Albert Park · Practice Day</p>
          </div>
          <button
            onClick={() => setFanType(null)}
            className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70"
            aria-label="Change fan type"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Change
          </button>
        </div>
      </header>

      <main className="px-4 pb-4 space-y-3">
        {recommendedCard && <FeedCard card={recommendedCard} onCta={onCta} />}

        <CrowdRightNow />

        <p className="text-xs font-semibold uppercase tracking-wide text-white/40 px-1 pt-1">
          Tailored for you
        </p>
        {FEED_CARDS.map((c) => (
          <FeedCard key={c.id} card={c} onCta={onCta} />
        ))}
      </main>
    </div>
  )
}
