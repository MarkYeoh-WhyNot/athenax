"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Map, Camera, BarChart3, CalendarDays, Siren } from "lucide-react"
import { useGpStore } from "@/lib/store"

// The tab bar is role-aware: fans get the visitor journey, authorised staff
// get the control room. Tickets / Notifications / Rewards hang off the top
// bar and Home rather than crowding the tab bar.
const FAN_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/map", label: "Map", icon: Map },
  { href: "/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/social", label: "Social", icon: Camera },
]

const OPERATOR_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/map", label: "Map", icon: Map },
  { href: "/incidents", label: "Incidents", icon: Siren },
  { href: "/insights", label: "Insights", icon: BarChart3 },
]

export default function BottomNav() {
  const pathname = usePathname()
  const role = useGpStore((s) => s.role)
  const tabs = role === "operator" ? OPERATOR_TABS : FAN_TABS
  return (
    <nav className="absolute bottom-0 inset-x-0 z-20 bg-ax-panel/95 backdrop-blur border-t border-ax-border h-[68px] flex items-stretch">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              active ? "text-ax-pink" : "text-white/40"
            }`}
          >
            <Icon
              className="h-5 w-5"
              strokeWidth={active ? 2.5 : 2}
              style={active ? { filter: "drop-shadow(0 0 6px rgba(238,42,140,0.7))" } : undefined}
            />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
