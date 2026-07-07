// A thin checkered-flag accent strip — used sparingly as a divider, never as a background.
export default function CheckerStrip({ className = "" }: { className?: string }) {
  const squares = Array.from({ length: 24 })
  return (
    <div className={`flex h-1.5 w-full overflow-hidden rounded-full ${className}`}>
      {squares.map((_, i) => (
        <span key={i} className={`flex-1 ${i % 2 === 0 ? "bg-white" : "bg-black"}`} />
      ))}
    </div>
  )
}
