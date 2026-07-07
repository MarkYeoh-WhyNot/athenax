"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Trophy, Gift, Lock, Navigation } from "lucide-react"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { LEVELS, BADGES, PRECINCTS } from "@/lib/mockData"

export default function RewardsPage() {
  const router = useRouter()
  const points = useGpStore((s) => s.points)
  const badges = useGpStore((s) => s.badges)
  const visited = useGpStore((s) => s.visitedPrecincts)
  const navigateTo = useGpStore((s) => s.navigateTo)

  useEffect(() => {
    trackEvent("view", { label: "rewards" })
  }, [])

  const levelIdx = LEVELS.reduce((acc, l, i) => (points >= l.min ? i : acc), 0)
  const level = LEVELS[levelIdx]
  const next = LEVELS[levelIdx + 1]
  const progress = next
    ? Math.min(1, (points - level.min) / (next.min - level.min))
    : 1

  const canRedeem = points >= 200

  const onRedeemVenue = () => {
    navigateTo("merch-superstore")
    trackEvent("navigate", { poiId: "merch-superstore", label: "from rewards" })
    router.push("/map")
  }

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-3">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" /> Paddock Points
        </h1>
        <p className="text-sm text-white/40">
          Explore, plan and share to climb the ranks.
        </p>
      </header>

      <div className="px-4 pb-6 space-y-3">
        {/* points + level */}
        <div className="rounded-2xl bg-gradient-to-br from-ax-purple to-ax-magenta p-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-4xl font-extrabold text-white">{points}</p>
              <p className="text-white/70 text-xs">Paddock Points</p>
            </div>
            <div className="text-right">
              <p className="text-white font-bold">{level.name}</p>
              {next && (
                <p className="text-white/70 text-[11px]">
                  {next.min - points} pts to {next.name}
                </p>
              )}
            </div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white"
              style={{ width: `${progress * 100}%`, transition: "width 0.5s ease" }}
            />
          </div>
        </div>

        {/* precinct explorer challenge */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4">
          <h2 className="text-sm font-semibold text-white">Circuit Explorer challenge</h2>
          <p className="text-xs text-white/40 mt-0.5">
            Tap into every precinct on the map — {visited.length}/{PRECINCTS.length} visited.
          </p>
          <div className="mt-3 flex items-center justify-between">
            {PRECINCTS.map((p) => {
              const done = visited.includes(p.id)
              return (
                <div key={p.id} className="flex flex-col items-center gap-1 w-[60px]">
                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      done ? "text-white" : "text-white/25 bg-white/5"
                    }`}
                    style={done ? { backgroundColor: p.color } : undefined}
                  >
                    {done ? "✓" : "·"}
                  </span>
                  <span className="text-[9px] text-white/40 text-center leading-tight">
                    {p.name.split(" ")[0]}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        {/* badges */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4">
          <h2 className="text-sm font-semibold text-white mb-3">Badges</h2>
          <div className="grid grid-cols-1 gap-2">
            {BADGES.map((b) => {
              const unlockedAt = badges[b.id]
              return (
                <div
                  key={b.id}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                    unlockedAt
                      ? "border-amber-400/40 bg-amber-400/5"
                      : "border-ax-border opacity-55"
                  }`}
                >
                  <span className="text-2xl">{unlockedAt ? b.emoji : <Lock className="h-5 w-5 text-white/30" />}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white">{b.name}</p>
                    <p className="text-[11px] text-white/45">{b.description}</p>
                  </div>
                  {unlockedAt ? (
                    <span
                      suppressHydrationWarning
                      className="shrink-0 text-[10px] font-bold text-amber-300"
                    >
                      {new Date(unlockedAt).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                  ) : null}
                </div>
              )
            })}
          </div>
        </section>

        {/* redemption */}
        <section className="rounded-2xl bg-ax-panel border border-ax-border p-4">
          <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
            <Gift className="h-4 w-4 text-ax-pink" /> Redeem
          </h2>
          <div className="mt-2.5 flex items-center gap-3">
            <span className="text-3xl">🧢</span>
            <div className="flex-1">
              <p className="text-sm font-bold text-white">20% off a team cap</p>
              <p className="text-[11px] text-white/45">
                200 pts · Merchandise Superstore, Melbourne Junction
              </p>
            </div>
          </div>
          <button
            onClick={onRedeemVenue}
            disabled={!canRedeem}
            className={`mt-3 w-full rounded-xl font-semibold py-2.5 text-sm flex items-center justify-center gap-2 ${
              canRedeem
                ? "bg-gradient-to-r from-ax-purple to-ax-magenta text-white shadow-[0_0_16px_rgba(214,18,127,0.35)]"
                : "bg-white/5 text-white/30"
            }`}
          >
            <Navigation className="h-4 w-4" />
            {canRedeem ? "Redeem at the Superstore" : `Earn ${200 - points} more pts to redeem`}
          </button>
        </section>

        <p className="text-center text-[11px] text-white/25 italic px-4">
          Points are earned for exploring, planning and sharing — never for safety features.
        </p>
      </div>
    </div>
  )
}
