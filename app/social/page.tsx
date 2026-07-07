"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Camera, Send, MapPin } from "lucide-react"
import { toast } from "sonner"
import SocialPost from "@/components/SocialPost"
import { useGpStore } from "@/lib/store"
import { trackEvent } from "@/lib/analytics"

const EMOJIS = ["📸", "🏎️", "🍔", "🎶", "🕹️", "🍻"]
const COLORS = [
  "from-rose-400 to-red-600",
  "from-amber-300 to-orange-500",
  "from-sky-400 to-blue-600",
  "from-fuchsia-400 to-purple-600",
]

export default function SocialPage() {
  const router = useRouter()
  const posts = useGpStore((s) => s.posts)
  const addPost = useGpStore((s) => s.addPost)
  const navigateTo = useGpStore((s) => s.navigateTo)
  const userLoc = useGpStore((s) => s.userLoc)
  const pois = useGpStore((s) => s.pois)

  const [composing, setComposing] = useState(false)
  const [caption, setCaption] = useState("")
  const [emoji, setEmoji] = useState("📸")

  useEffect(() => {
    trackEvent("view", { label: "social" })
  }, [])

  // Nearest POI becomes the auto-tagged location.
  const nearest = [...pois]
    .map((p) => ({ p, d: Math.hypot(p.x - userLoc.x, p.y - userLoc.y) }))
    .sort((a, b) => a.d - b.d)[0]?.p

  const submit = () => {
    if (!nearest) return
    addPost({
      author: "you",
      avatar: "🫵",
      caption: caption.trim() || "Loving it at the GP!",
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      emoji,
      poiId: nearest.id,
    })
    trackEvent("post", { poiId: nearest.id })
    toast.success(`Shared from ${nearest.name}`)
    setCaption("")
    setComposing(false)
  }

  const onSeeOnMap = (poiId: string) => {
    navigateTo(poiId)
    trackEvent("poi_tap", { poiId, label: "from social" })
    router.push("/map")
  }

  return (
    <div className="min-h-full bg-ax-bg">
      <header className="px-5 pt-4 pb-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Fan Feed</h1>
        <button
          onClick={() => setComposing((v) => !v)}
          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-ax-purple to-ax-magenta text-white text-sm font-semibold rounded-full px-3 py-1.5 shadow-[0_0_12px_rgba(214,18,127,0.4)]"
        >
          <Camera className="h-4 w-4" /> Post
        </button>
      </header>

      {composing && (
        <div className="mx-4 mt-1 mb-3 rounded-2xl bg-ax-panel border border-ax-border p-4">
          <div className="flex items-center gap-1.5 text-xs text-white/50 mb-2">
            <MapPin className="h-3.5 w-3.5 text-ax-pink" />
            Auto-tagged at <b className="text-white/80">{nearest?.name}</b>
          </div>
          <div className="flex gap-1.5 mb-3">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`h-9 w-9 rounded-lg text-lg ${
                  emoji === e ? "bg-ax-pink/20 ring-2 ring-ax-pink" : "bg-white/10"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Say something…"
              className="flex-1 rounded-xl bg-white/5 border border-ax-border px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-ax-pink"
            />
            <button
              onClick={submit}
              className="rounded-xl bg-gradient-to-r from-ax-purple to-ax-magenta text-white px-3 flex items-center justify-center"
              aria-label="Share post"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="px-4 py-4 space-y-4">
        {posts.map((p) => (
          <SocialPost key={p.id} post={p} onSeeOnMap={onSeeOnMap} />
        ))}
      </main>
    </div>
  )
}
