"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navigation, ScanLine, CheckCircle2, User, MapPin, Layers } from "lucide-react"
import { toast } from "sonner"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { TICKET } from "@/lib/mockData"
import CheckerStrip from "@/components/CheckerStrip"

const GRID = 21
const FINDER = 7

// Deterministic QR-lookalike (NOT a real QR code — decorative for the mock
// pass). Three finder squares + a hashed module grid seeded from the ref.
function qrCells(seedStr: string) {
  let seed = 0
  for (const c of seedStr) seed = (seed * 31 + c.charCodeAt(0)) % 9973
  const inFinder = (x: number, y: number) =>
    (x < FINDER && y < FINDER) ||
    (x >= GRID - FINDER && y < FINDER) ||
    (x < FINDER && y >= GRID - FINDER)
  const cells: { x: number; y: number }[] = []
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) {
      if (inFinder(x, y)) continue
      if ((x * 31 + y * 17 + seed) % 7 < 3) cells.push({ x, y })
    }
  return cells
}

function Finder({ ox, oy }: { ox: number; oy: number }) {
  return (
    <>
      <rect x={ox} y={oy} width={7} height={7} fill="#111" />
      <rect x={ox + 1} y={oy + 1} width={5} height={5} fill="#fff" />
      <rect x={ox + 2} y={oy + 2} width={3} height={3} fill="#111" />
    </>
  )
}

export default function TicketsPage() {
  const router = useRouter()
  const ticket = useGpStore((s) => s.ticket)
  const scanTicket = useGpStore((s) => s.scanTicket)
  const navigateTo = useGpStore((s) => s.navigateTo)

  useEffect(() => {
    trackEvent("view", { label: "tickets" })
  }, [])

  const onScan = () => {
    if (ticket.scanned) return
    scanTicket()
    trackEvent("ticket_scan", { label: TICKET.ref })
    toast.success("Pass scanned — welcome to Albert Park! 🏁")
  }

  const onNavigate = () => {
    navigateTo(TICKET.gatePoiId)
    trackEvent("navigate", { poiId: TICKET.gatePoiId, label: "to gate" })
    router.push("/map")
  }

  const cells = qrCells(TICKET.ref)

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-3">
        <h1 className="text-xl font-bold text-white">My Ticket</h1>
        <p className="text-sm text-white/40">Australian Grand Prix 2026 · Albert Park</p>
      </header>

      <div className="px-4 pb-6 space-y-3">
        {/* the pass */}
        <div className="rounded-2xl overflow-hidden border border-ax-border">
          <div className="bg-gradient-to-r from-ax-purple to-ax-magenta px-4 py-3">
            <p className="text-white font-extrabold tracking-wide">{TICKET.tier}</p>
            <p className="text-white/70 text-xs">{TICKET.ref}</p>
          </div>
          <CheckerStrip />
          <div className="bg-ax-panel p-4">
            {/* QR zone */}
            <div className="mx-auto w-48 rounded-xl bg-white p-3">
              <svg viewBox={`0 0 ${GRID} ${GRID}`} className="w-full h-auto" role="img" aria-label="Entry pass code">
                <Finder ox={0} oy={0} />
                <Finder ox={GRID - FINDER} oy={0} />
                <Finder ox={0} oy={GRID - FINDER} />
                {cells.map((c) => (
                  <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1} height={1} fill="#111" />
                ))}
              </svg>
            </div>

            {/* status */}
            <div className="mt-4 flex justify-center">
              {ticket.scanned ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/15 rounded-full px-3 py-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Inside venue · re-entry allowed
                  {ticket.scannedAt && (
                    <span suppressHydrationWarning className="font-normal text-emerald-300/70">
                      ·{" "}
                      {new Date(ticket.scannedAt).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-500/15 rounded-full px-3 py-1.5">
                  <ScanLine className="h-4 w-4" /> Valid — not yet scanned
                </span>
              )}
            </div>

            {/* details */}
            <div className="mt-4 space-y-2 text-sm">
              {[
                { icon: User, label: "Holder", value: TICKET.holder },
                { icon: Layers, label: "Zone", value: TICKET.zone },
                { icon: MapPin, label: "Entry", value: TICKET.gate },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-white/30 shrink-0" />
                  <span className="text-white/40 w-14 shrink-0 text-xs">{label}</span>
                  <span className="text-white/85">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* actions */}
        {!ticket.scanned && (
          <button
            onClick={onScan}
            className="w-full rounded-xl bg-gradient-to-r from-ax-purple to-ax-magenta text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(214,18,127,0.35)]"
          >
            <ScanLine className="h-4 w-4" /> Simulate gate scan
          </button>
        )}
        <button
          onClick={onNavigate}
          className="w-full rounded-xl bg-white/10 text-white font-semibold py-3 flex items-center justify-center gap-2"
        >
          <Navigation className="h-4 w-4" /> Navigate to {TICKET.gate.split(" · ")[0]}
        </button>

        <p className="text-center text-[11px] text-white/25 italic">
          Demo pass — the code above is decorative, not a scannable QR.
        </p>
      </div>
    </div>
  )
}
