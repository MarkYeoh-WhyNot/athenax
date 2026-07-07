"use client"

import { useState } from "react"
import { Lock, X, ShieldCheck } from "lucide-react"
import { useGpStore } from "@/lib/store"

export default function StaffUnlock() {
  const open = useGpStore((s) => s.staffUnlockOpen)
  const close = useGpStore((s) => s.closeStaffUnlock)
  const unlock = useGpStore((s) => s.unlockOperator)

  const [code, setCode] = useState("")
  const [error, setError] = useState(false)

  if (!open) return null

  const submit = () => {
    if (unlock(code)) {
      setCode("")
      setError(false)
    } else {
      setError(true)
    }
  }

  const onCancel = () => {
    setCode("")
    setError(false)
    close()
  }

  return (
    <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full rounded-2xl bg-ax-panel border border-ax-border p-6 relative">
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 text-white/40 hover:text-white"
          aria-label="Cancel"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <span className="h-14 w-14 rounded-2xl bg-gradient-to-br from-ax-purple to-ax-magenta flex items-center justify-center shadow-[0_0_20px_rgba(214,18,127,0.45)]">
            <Lock className="h-6 w-6 text-white" />
          </span>
          <h2 className="mt-3 text-lg font-bold text-white">Authorised staff only</h2>
          <p className="mt-1 text-sm text-white/50">
            Enter your staff passcode to open the Organiser control room.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="mt-5"
        >
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              if (error) setError(false)
            }}
            placeholder="Staff passcode"
            className={`w-full text-center tracking-[0.3em] text-lg rounded-xl bg-white/5 border px-3 py-3 text-white placeholder:text-white/30 placeholder:tracking-normal placeholder:text-sm focus:outline-none focus:ring-2 ${
              error ? "border-red-500 focus:ring-red-500" : "border-ax-border focus:ring-ax-pink"
            }`}
          />
          {error && (
            <p className="mt-2 text-xs text-red-400 text-center">Incorrect passcode. Try again.</p>
          )}

          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-ax-purple to-ax-magenta text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(214,18,127,0.35)]"
          >
            <ShieldCheck className="h-4 w-4" /> Unlock control room
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-white/25">Demo passcode: 2026</p>
      </div>
    </div>
  )
}
