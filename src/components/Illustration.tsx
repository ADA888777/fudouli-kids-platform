import type { WorldId } from '../types/content'

/** رسومات SVG مرسومة خصيصاً لكل عالم — تُظهر للطفل مضمون العالم قبل أن يقرأ اسمه */
export function WorldArt({ world, className = '' }: { world: WorldId; className?: string }) {
  const common = { viewBox: '0 0 200 130', className, 'aria-hidden': true } as const

  if (world === 'science') {
    return (
      <svg {...common}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3A2693" /><stop offset="100%" stopColor="#6C4CF1" />
          </linearGradient>
        </defs>
        <rect width="200" height="130" rx="18" fill="url(#sky)" />
        {[[22,20],[48,38],[150,22],[176,52],[92,16],[128,96],[30,100]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 2.6} fill="#fff" opacity=".85" />
        ))}
        <circle cx="52" cy="78" r="26" fill="#FFD233" />
        <circle cx="52" cy="78" r="26" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
        <ellipse cx="140" cy="62" rx="30" ry="9" fill="none" stroke="#FFBE7B" strokeWidth="4" />
        <circle cx="140" cy="62" r="17" fill="#FF8A3D" />
        <circle cx="134" cy="56" r="4" fill="#fff" opacity=".45" />
        <path d="M96 118c6-14 16-22 28-26" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".6" />
      </svg>
    )
  }

  if (world === 'life') {
    return (
      <svg {...common}>
        <rect width="200" height="130" rx="18" fill="#FFE6D5" />
        <circle cx="158" cy="26" r="16" fill="#FFD233" />
        <rect x="26" y="58" width="72" height="54" rx="8" fill="#fff" />
        <path d="M18 60 62 28l44 32z" fill="#FF8A3D" />
        <rect x="52" y="82" width="22" height="30" rx="4" fill="#C2541A" />
        <circle cx="140" cy="84" r="24" fill="#fff" />
        <circle cx="140" cy="84" r="24" fill="none" stroke="#FF8A3D" strokeWidth="3" />
        <path d="M140 70v28M132 77h12a6 6 0 010 12h-8a6 6 0 000 12h12"
              stroke="#C2541A" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    )
  }

  if (world === 'engineer') {
    return (
      <svg {...common}>
        <rect width="200" height="130" rx="18" fill="#D9F2FF" />
        <rect x="22" y="76" width="34" height="36" rx="4" fill="#1BA7E0" />
        <rect x="60" y="56" width="34" height="56" rx="4" fill="#0A5F85" />
        <rect x="98" y="88" width="30" height="24" rx="4" fill="#6FD2FF" />
        <path d="M18 112h164" stroke="#0A5F85" strokeWidth="5" strokeLinecap="round" />
        <circle cx="152" cy="52" r="22" fill="#fff" />
        <circle cx="152" cy="52" r="22" fill="none" stroke="#1BA7E0" strokeWidth="3" />
        <circle cx="145" cy="48" r="3.5" fill="#0A5F85" /><circle cx="159" cy="48" r="3.5" fill="#0A5F85" />
        <path d="M145 60h14" stroke="#0A5F85" strokeWidth="3" strokeLinecap="round" />
        <path d="M152 30v-8M140 26l-4-6M164 26l4-6" stroke="#1BA7E0" strokeWidth="3" strokeLinecap="round" />
        <path d="M28 44l12 12 12-12" stroke="#FFD233" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <rect width="200" height="130" rx="18" fill="#DCF8E6" />
      <circle cx="58" cy="52" r="20" fill="#fff" />
      <path d="M38 112c0-14 9-24 20-24s20 10 20 24z" fill="#1FB864" />
      <rect x="50" y="46" width="16" height="6" rx="3" fill="#0C713A" />
      <circle cx="140" cy="52" r="20" fill="#fff" />
      <path d="M120 112c0-14 9-24 20-24s20 10 20 24z" fill="#1BA7E0" />
      <path d="M128 44a12 12 0 0124 0z" fill="#0A5F85" />
      <rect x="86" y="74" width="28" height="22" rx="4" fill="#FF8A3D" />
      <path d="M94 74v-5h12v5" stroke="#C2541A" strokeWidth="3" fill="none" />
    </svg>
  )
}

/** مشهد مصوّر لأي موضوع: رسمته الكبيرة مع رموز دروسه حولها */
export function TopicScene({
  emoji,
  items,
  tint,
}: {
  emoji: string
  items: string[]
  tint: string
}) {
  return (
    <div
      className="relative grid h-32 w-full place-items-center overflow-hidden rounded-blob sm:h-40"
      style={{ background: `${tint}1f` }}
      aria-hidden
    >
      <span className="absolute -right-3 -top-3 text-5xl opacity-25">{items[0] ?? emoji}</span>
      <span className="absolute -left-2 bottom-1 text-5xl opacity-25">{items[1] ?? emoji}</span>
      <span className="absolute left-10 top-2 text-3xl opacity-20">{items[2] ?? emoji}</span>
      <span className="animate-float text-7xl sm:text-8xl">{emoji}</span>
    </div>
  )
}
