import { useEffect, useState } from 'react'

const COLORS = ['#6C4CF1', '#FF8A3D', '#1BA7E0', '#1FB864', '#FFD233', '#FF5D8F']

/** قصاصات احتفال تظهر عند النجاح ثم تختفي وحدها */
export default function Confetti({ fire }: { fire: number }) {
  const [burst, setBurst] = useState(0)

  useEffect(() => {
    if (fire > 0) setBurst(fire)
  }, [fire])

  useEffect(() => {
    if (!burst) return
    const t = window.setTimeout(() => setBurst(0), 2600)
    return () => window.clearTimeout(t)
  }, [burst])

  if (!burst) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {Array.from({ length: 44 }).map((_, i) => (
        <span
          key={`${burst}-${i}`}
          className="confetti-piece"
          style={{
            insetInlineStart: `${(i * 2.3 + (i % 5) * 4) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDuration: `${1.5 + (i % 7) * 0.22}s`,
            animationDelay: `${(i % 11) * 0.055}s`,
          }}
        />
      ))}
    </div>
  )
}
