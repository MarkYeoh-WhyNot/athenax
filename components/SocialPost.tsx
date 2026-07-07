"use client"

import { Heart, MapPin } from "lucide-react"
import { useGpStore } from "@/lib/store"
import { poiById, type Post } from "@/lib/mockData"
import { trackEvent } from "@/lib/analytics"

function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  return `${Math.round(m / 60)}h ago`
}

export default function SocialPost({
  post,
  onSeeOnMap,
}: {
  post: Post
  onSeeOnMap: (poiId: string) => void
}) {
  const toggleLike = useGpStore((s) => s.toggleLike)
  const poi = poiById(post.poiId)

  return (
    <div className="rounded-2xl bg-ax-panel border border-ax-border overflow-hidden">
      {/* mock image */}
      <div
        className={`h-44 bg-gradient-to-br ${post.color} flex items-center justify-center relative`}
      >
        <span className="text-6xl">{post.emoji}</span>
        {poi && (
          <button
            onClick={() => onSeeOnMap(post.poiId)}
            className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-black/45 text-white text-[11px] rounded-full px-2 py-1 backdrop-blur"
          >
            <MapPin className="h-3 w-3" /> {poi.name}
          </button>
        )}
      </div>

      <div className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-sm">
            {post.avatar}
          </span>
          <span className="text-sm font-semibold text-white">@{post.author}</span>
          <span suppressHydrationWarning className="text-xs text-white/40 ml-auto">
            {ago(post.ts)}
          </span>
        </div>
        <p className="mt-2 text-sm text-white/70">{post.caption}</p>

        <div className="mt-2 flex items-center gap-4">
          <button
            onClick={() => {
              toggleLike(post.id)
              if (!post.liked) trackEvent("like", { poiId: post.poiId })
            }}
            className={`inline-flex items-center gap-1 text-sm ${
              post.liked ? "text-ax-pink" : "text-white/40"
            }`}
          >
            <Heart className="h-4 w-4" fill={post.liked ? "currentColor" : "none"} />
            {post.likes}
          </button>
        </div>
      </div>
    </div>
  )
}
