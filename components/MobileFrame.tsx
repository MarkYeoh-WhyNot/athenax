export default function MobileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-zinc-950 to-black flex items-center justify-center py-6 px-4">
      <div className="relative w-full max-w-[390px] h-[812px] bg-black rounded-[44px] p-2.5 shadow-2xl ring-1 ring-fuchsia-500/10 shadow-[0_0_60px_-15px_rgba(214,18,127,0.35)]">
        {/* notch */}
        <div className="absolute left-1/2 -translate-x-1/2 top-2.5 z-30 h-6 w-32 rounded-b-2xl bg-black" />
        <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-ax-bg">
          {children}
        </div>
      </div>
    </div>
  )
}
