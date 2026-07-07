"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { RefreshCw, Trophy, Ticket, CalendarDays, ChevronRight } from "lucide-react"
import FeedCard from "@/components/FeedCard"
import FanTypeChooser from "@/components/FanTypeChooser"
import CrowdRightNow from "@/components/CrowdRightNow"
import {
  FEED_CARDS,
  fanTypeById,
  precinctById,
  sessionById,
  formatMin,
  DEMO_DAY,
  LEVELS,
  type FeedCardData,
} from "@/lib/mockData"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"

export default function HomePage() {
  const router = useRouter()
  const navigateTo = useGpStore((s) => s.navigateTo)
  const fanType = useGpStore((s) => s.fanType)
  const setFanType = useGpStore((s) => s.setFanType)
  const points = useGpStore((s) => s.points)
  const ticket = useGpStore((s) => s.ticket)
  const myDay = useGpStore((s) => s.myDay)
  const demoNowMin = useGpStore((s) => s.demoNowMin)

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
  const levelName = LEVELS.reduce((acc, l) => (points >= l.min ? l.name : acc), LEVELS[0].name)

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

  // First starred session still ahead of the demo clock today.
  const upNext = myDay
    .map(sessionById)
    .filter((s) => s && s.day === DEMO_DAY && s.endMin > demoNowMin)
    .sort((a, b) => a!.startMin - b!.startMin)[0]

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
          <div className="flex flex-col items-end gap-1.5">
            <Link
              href="/rewards"
              className="flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-400/10 border border-amber-400/25 rounded-full px-2.5 py-1"
              aria-label={`${points} Paddock Points — open rewards`}
            >
              <Trophy className="h-3.5 w-3.5" /> {points} pts
            </Link>
            <button
              onClick={() => setFanType(null)}
              className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70"
              aria-label="Change fan type"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Change
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 pb-4 space-y-3">
        {/* quick access */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/tickets"
            className="rounded-2xl bg-ax-panel border border-ax-border p-3 flex items-center gap-2.5"
          >
            <Ticket className="h-5 w-5 text-ax-pink shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white">My Ticket</p>
              <p className="text-[10px] text-white/40 truncate">
                {ticket.scanned ? "Inside venue" : "Not yet scanned"}
              </p>
            </div>
          </Link>
          <Link
            href="/rewards"
            className="rounded-2xl bg-ax-panel border border-ax-border p-3 flex items-center gap-2.5"
          >
            <Trophy className="h-5 w-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white">Rewards</p>
              <p className="text-[10px] text-white/40 truncate">{levelName} rank</p>
            </div>
          </Link>
        </div>

        {/* up next from My Day */}
        {upNext && (
          <Link
            href="/schedule"
            className="flex items-center gap-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 px-3.5 py-3"
          >
            <CalendarDays className="h-5 w-5 text-cyan-300 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-cyan-300/70">
                {upNext.startMin <= demoNowMin ? "In your day — live now" : "Up next in your day"}
              </p>
              <p className="text-sm font-bold text-white truncate">
                {upNext.title} · {formatMin(upNext.startMin)}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-white/30 shrink-0" />
          </Link>
        )}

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
