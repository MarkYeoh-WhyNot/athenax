"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { BellOff, MapPin, CheckCheck } from "lucide-react"
import { useGpStore, type AppNotification } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { poiById } from "@/lib/mockData"

function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  return `${Math.round(m / 60)}h ago`
}

export default function NotificationsPage() {
  const router = useRouter()
  const notifications = useGpStore((s) => s.notifications)
  const markRead = useGpStore((s) => s.markNotificationRead)
  const markAllRead = useGpStore((s) => s.markAllNotificationsRead)
  const navigateTo = useGpStore((s) => s.navigateTo)

  const unread = notifications.filter((n) => !n.read).length

  useEffect(() => {
    trackEvent("view", { label: "notifications" })
  }, [])

  const onOpen = (n: AppNotification) => {
    if (!n.read) {
      markRead(n.id)
      trackEvent("push_open", { label: n.title, poiId: n.poiId })
    }
  }

  const onSeeOnMap = (n: AppNotification) => {
    onOpen(n)
    if (n.poiId) {
      navigateTo(n.poiId)
      router.push("/map")
    }
  }

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Notifications</h1>
          <p className="text-sm text-white/40">
            {unread > 0 ? `${unread} unread` : "All caught up"}
          </p>
        </div>
        {unread > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs font-semibold text-white/60 bg-white/10 rounded-full px-3 py-1.5"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </header>

      <div className="px-4 pb-6 space-y-2.5">
        {notifications.length === 0 && (
          <div className="text-center py-16">
            <BellOff className="h-8 w-8 text-white/15 mx-auto" />
            <p className="mt-3 text-sm text-white/30">
              No notifications yet — targeted comms will land here as the event unfolds.
            </p>
          </div>
        )}

        {notifications.map((n) => {
          const poi = n.poiId ? poiById(n.poiId) : undefined
          return (
            <button
              key={n.id}
              onClick={() => onOpen(n)}
              className={`w-full text-left rounded-2xl border p-3.5 transition-colors ${
                n.read
                  ? "bg-ax-panel/60 border-ax-border opacity-70"
                  : "bg-ax-panel border-ax-pink/40"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ax-pink" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-bold text-white truncate">{n.title}</p>
                    <span suppressHydrationWarning className="shrink-0 text-[11px] text-white/35">
                      {ago(n.ts)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-white/55">{n.body}</p>
                  {poi && (
                    <span
                      role="link"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSeeOnMap(n)
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-ax-pink"
                    >
                      <MapPin className="h-3 w-3" /> View {poi.name} on map
                    </span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
