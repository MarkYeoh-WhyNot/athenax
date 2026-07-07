"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Toaster } from "sonner"
import { Flag, Lock, LockOpen, Bell } from "lucide-react"
import MobileFrame from "@/components/MobileFrame"
import BottomNav from "@/components/BottomNav"
import SosButton from "@/components/SosButton"
import StaffUnlock from "@/components/StaffUnlock"
import CheckerStrip from "@/components/CheckerStrip"
import { startSimulators } from "@/lib/simulate"
import { useGpStore } from "@/lib/store"

function TopBar() {
  const role = useGpStore((s) => s.role)
  const operatorAuthed = useGpStore((s) => s.operatorAuthed)
  const setRole = useGpStore((s) => s.setRole)
  const openStaffUnlock = useGpStore((s) => s.openStaffUnlock)
  const lockOperator = useGpStore((s) => s.lockOperator)
  const unreadCount = useGpStore(
    (s) => s.notifications.filter((n) => !n.read).length
  )

  // Fan is always free. Organiser requires a passcode until authorised for the session.
  const onSelectOrganiser = () => {
    if (operatorAuthed) setRole("operator")
    else openStaffUnlock()
  }

  return (
    <div className="shrink-0 z-20 relative pt-9 pb-2.5 px-4 bg-gradient-to-r from-ax-purple via-ax-magenta to-ax-pink">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Flag className="h-4 w-4 text-white" />
          <span className="text-white font-extrabold tracking-wide text-[15px]">
            AGPC <span className="text-white/70 font-semibold">Companion</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {role === "fan" && (
            <Link
              href="/notifications"
              aria-label={`Notifications${unreadCount ? ` — ${unreadCount} unread` : ""}`}
              className="relative h-7 w-7 shrink-0 rounded-full bg-black/25 text-white/90 flex items-center justify-center"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 rounded-full bg-white text-ax-magenta text-[9px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}
          <div className="flex bg-black/25 rounded-full p-0.5 text-[11px] font-semibold">
            <button
              onClick={() => setRole("fan")}
              className={`px-3 py-1 rounded-full transition-all ${
                role === "fan"
                  ? "bg-white text-ax-purple shadow-[0_0_12px_rgba(255,255,255,0.5)]"
                  : "text-white/70"
              }`}
            >
              Fan
            </button>
            <button
              onClick={onSelectOrganiser}
              className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
                role === "operator"
                  ? "bg-white text-ax-purple shadow-[0_0_12px_rgba(255,255,255,0.5)]"
                  : "text-white/70"
              }`}
            >
              {!operatorAuthed && <Lock className="h-3 w-3" />}
              Organiser
            </button>
          </div>

          {operatorAuthed && (
            <button
              onClick={lockOperator}
              className="h-7 w-7 shrink-0 rounded-full bg-black/25 text-white/80 flex items-center justify-center"
              aria-label="Lock — sign out of staff access"
              title="Sign out of staff access"
            >
              <LockOpen className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <CheckerStrip className="mt-2.5 opacity-90" />
    </div>
  )
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const stop = startSimulators()
    return () => stop?.()
  }, [])

  return (
    <MobileFrame>
      <div className="relative h-full w-full flex flex-col">
        <TopBar />
        {/* scrollable content area, leaving room for the tab bar */}
        <div className="flex-1 overflow-y-auto pb-[68px]">{children}</div>
        <SosButton />
        <BottomNav />
        <StaffUnlock />
        <Toaster
          position="top-center"
          offset={16}
          closeButton
          toastOptions={{
            style: { borderRadius: "14px" },
            className: "!w-[330px]",
          }}
        />
      </div>
    </MobileFrame>
  )
}
