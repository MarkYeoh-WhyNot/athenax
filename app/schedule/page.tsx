"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Star, MapPin, Clock } from "lucide-react"
import { toast } from "sonner"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import {
  SCHEDULE_SESSIONS,
  EVENT_DAYS,
  CATEGORY_META,
  DEMO_DAY,
  formatMin,
  poiById,
  type EventDay,
  type ScheduleSession,
} from "@/lib/mockData"

type LiveStatus = "past" | "live" | "next" | "upcoming" | null

export default function SchedulePage() {
  const router = useRouter()
  const [day, setDay] = useState<EventDay>(DEMO_DAY)
  const [myDayOnly, setMyDayOnly] = useState(false)
  const myDay = useGpStore((s) => s.myDay)
  const toggleMyDay = useGpStore((s) => s.toggleMyDay)
  const demoNowMin = useGpStore((s) => s.demoNowMin)
  const navigateTo = useGpStore((s) => s.navigateTo)

  useEffect(() => {
    trackEvent("view", { label: "schedule" })
  }, [])

  const daySessions = SCHEDULE_SESSIONS.filter((s) => s.day === day).sort(
    (a, b) => a.startMin - b.startMin
  )
  const visible = myDayOnly ? daySessions.filter((s) => myDay.includes(s.id)) : daySessions

  // Live/next highlighting only applies to the demo day's ticking clock.
  const nextId =
    day === DEMO_DAY ? daySessions.find((s) => s.startMin > demoNowMin)?.id : undefined
  const statusOf = (s: ScheduleSession): LiveStatus => {
    if (day !== DEMO_DAY) return null
    if (s.endMin <= demoNowMin) return "past"
    if (s.startMin <= demoNowMin) return "live"
    if (s.id === nextId) return "next"
    return "upcoming"
  }

  const onStar = (s: ScheduleSession) => {
    const adding = !myDay.includes(s.id)
    toggleMyDay(s.id)
    if (adding) {
      trackEvent("schedule_add", { label: s.title, poiId: s.poiId })
      toast.success(`Added to My Day: ${s.title}`)
    }
  }

  const onVenue = (s: ScheduleSession) => {
    navigateTo(s.poiId)
    trackEvent("navigate", { poiId: s.poiId, label: "from schedule" })
    router.push("/map")
  }

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Race Weekend</h1>
          <span className="flex items-center gap-1 text-xs text-white/40">
            <Clock className="h-3.5 w-3.5" />
            Fri · {formatMin(demoNowMin)}
          </span>
        </div>
      </header>

      <div className="px-4 space-y-3">
        {/* day tabs + My Day filter */}
        <div className="flex items-center gap-2">
          <div className="flex bg-ax-panel border border-ax-border rounded-full p-0.5 text-xs font-semibold">
            {EVENT_DAYS.map((d) => (
              <button
                key={d.id}
                onClick={() => setDay(d.id)}
                className={`px-3 py-1.5 rounded-full transition-colors ${
                  day === d.id ? "bg-ax-pink text-white" : "text-white/50"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setMyDayOnly((v) => !v)}
            className={`ml-auto flex items-center gap-1 text-xs font-semibold rounded-full px-3 py-1.5 ${
              myDayOnly ? "bg-amber-400 text-black" : "bg-white/10 text-white/60"
            }`}
          >
            <Star className="h-3.5 w-3.5" fill={myDayOnly ? "currentColor" : "none"} />
            My Day{myDay.length > 0 && ` (${myDay.length})`}
          </button>
        </div>

        {/* sessions */}
        <div className="space-y-2.5 pb-4">
          {visible.length === 0 && (
            <p className="text-sm text-white/30 text-center py-8">
              {myDayOnly
                ? "Nothing starred for this day yet — tap ★ on a session."
                : "No sessions scheduled."}
            </p>
          )}
          {visible.map((s) => {
            const cat = CATEGORY_META[s.category]
            const status = statusOf(s)
            const starred = myDay.includes(s.id)
            const poi = poiById(s.poiId)
            return (
              <div
                key={s.id}
                className={`rounded-2xl bg-ax-panel border p-3.5 flex gap-3 ${
                  status === "live"
                    ? "border-ax-pink shadow-[0_0_14px_rgba(238,42,140,0.25)]"
                    : "border-ax-border"
                } ${status === "past" ? "opacity-45" : ""}`}
              >
                <span
                  className="w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white truncate">{s.title}</p>
                    {status === "live" && (
                      <span className="shrink-0 text-[9px] font-bold bg-ax-pink text-white rounded-full px-1.5 py-0.5 animate-pulse">
                        LIVE NOW
                      </span>
                    )}
                    {status === "next" && (
                      <span className="shrink-0 text-[9px] font-bold bg-cyan-500/20 text-cyan-300 rounded-full px-1.5 py-0.5">
                        UP NEXT
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/40 mt-0.5">
                    {formatMin(s.startMin)} – {formatMin(s.endMin)} ·{" "}
                    <span style={{ color: cat.color }}>{cat.label}</span>
                  </p>
                  {poi && (
                    <button
                      onClick={() => onVenue(s)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-white/60 bg-white/5 rounded-full px-2 py-0.5"
                    >
                      <MapPin className="h-3 w-3" /> {poi.name}
                    </button>
                  )}
                </div>
                <button
                  onClick={() => onStar(s)}
                  aria-label={starred ? `Remove ${s.title} from My Day` : `Add ${s.title} to My Day`}
                  className={`self-start ${starred ? "text-amber-400" : "text-white/25"}`}
                >
                  <Star className="h-5 w-5" fill={starred ? "currentColor" : "none"} />
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
