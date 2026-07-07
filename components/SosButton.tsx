"use client"

import { useEffect, useRef, useState } from "react"
import { ShieldAlert, X, Check, MapPin } from "lucide-react"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"
import { poiById } from "@/lib/mockData"

const HOLD_MS = 1200

export default function SosButton() {
  const sos = useGpStore((s) => s.sos)
  const trigger = useGpStore((s) => s.triggerSos)
  const advance = useGpStore((s) => s.advanceSos)
  const resolve = useGpStore((s) => s.resolveSos)
  const userLoc = useGpStore((s) => s.userLoc)
  const addIncident = useGpStore((s) => s.addIncident)

  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const raf = useRef<number>()
  const startRef = useRef(0)

  const active = sos.status === "active"

  // Nearest POI for a human-readable location label.
  const nearest = poiById(
    useGpStore
      .getState()
      .pois.map((p) => ({ p, d: Math.hypot(p.x - userLoc.x, p.y - userLoc.y) }))
      .sort((a, b) => a.d - b.d)[0]?.p.id ?? ""
  )

  const step = () => {
    const t = Math.min(1, (performance.now() - startRef.current) / HOLD_MS)
    setProgress(t)
    if (t >= 1) {
      trigger()
      trackEvent("sos", { label: "SOS activated" })
      // Raise a live incident in the organiser control room.
      addIncident({
        kind: "sos",
        title: `SOS ping — fan near ${nearest?.name ?? "Albert Park"}`,
        poiId: nearest?.id ?? "melbourne-junction",
        severity: "high",
        firstLog: "SOS ping received from fan app with shared location",
      })
      setHolding(false)
      setProgress(0)
      return
    }
    raf.current = requestAnimationFrame(step)
  }

  const onDown = () => {
    if (active) return
    setHolding(true)
    startRef.current = performance.now()
    raf.current = requestAnimationFrame(step)
  }
  const onUp = () => {
    setHolding(false)
    setProgress(0)
    if (raf.current) cancelAnimationFrame(raf.current)
  }

  // Auto-advance the dispatch timeline once active.
  useEffect(() => {
    if (!active) return
    const allDone = sos.steps.every((s) => s.done)
    if (allDone) return
    const t = setTimeout(advance, 1400)
    return () => clearTimeout(t)
  }, [active, sos.steps, advance])

  return (
    <>
      {/* Floating trigger, sits above the tab bar */}
      <button
        onMouseDown={onDown}
        onMouseUp={onUp}
        onMouseLeave={onUp}
        onTouchStart={onDown}
        onTouchEnd={onUp}
        className="absolute bottom-[84px] right-4 z-30 h-16 w-16 rounded-full bg-red-600 text-white shadow-lg ring-4 ring-red-600/25 flex flex-col items-center justify-center active:scale-95 select-none"
        style={{
          background: holding
            ? `conic-gradient(#7f1d1d ${progress * 360}deg, #dc2626 0deg)`
            : undefined,
        }}
        aria-label="Emergency SOS — hold to activate"
      >
        <ShieldAlert className="h-6 w-6" />
        <span className="text-[10px] font-bold leading-none mt-0.5">SOS</span>
      </button>
      {holding && !active && (
        <div className="absolute bottom-[104px] right-[86px] z-30 text-[10px] text-white/90 bg-black/50 rounded px-2 py-1 pointer-events-none">
          Hold for help
        </div>
      )}

      {active && (
        <div className="absolute inset-0 z-40 bg-black/70 flex items-end">
          <div className="w-full bg-ax-panel border-t border-ax-border rounded-t-3xl p-5 pb-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
                </span>
                <h2 className="text-lg font-bold text-white">Help is coming</h2>
              </div>
              <button
                onClick={resolve}
                className="text-white/40 hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-sm text-white/60 bg-white/5 rounded-xl px-3 py-2">
              <MapPin className="h-4 w-4 text-red-400 shrink-0" />
              <span>
                Location shared: near <b className="text-white/80">{nearest?.name ?? "Albert Park"}</b> ·
                grid {userLoc.x.toFixed(0)},{userLoc.y.toFixed(0)}
              </span>
            </div>

            <ol className="mt-4 space-y-3">
              {sos.steps.map((s, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-white text-xs ${
                      s.done ? "bg-green-600" : "bg-white/15"
                    }`}
                  >
                    {s.done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <span
                    className={`text-sm ${
                      s.done ? "text-white font-medium" : "text-white/40"
                    }`}
                  >
                    {s.label}
                  </span>
                </li>
              ))}
            </ol>

            <button
              onClick={resolve}
              className="mt-5 w-full rounded-xl bg-white/10 text-white font-semibold py-3"
            >
              I'm safe now
            </button>
          </div>
        </div>
      )}
    </>
  )
}
