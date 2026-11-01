export default function ProgressBar({
  percent,
  color = '#6C4CF1',
  label,
  size = 'md',
}: {
  percent: number
  color?: string
  label?: string
  size?: 'sm' | 'md'
}) {
  const p = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex items-center justify-between text-sm font-bold text-ink/70">
          <span>{label}</span>
          <span>{p}%</span>
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-ink/10 ${size === 'sm' ? 'h-2.5' : 'h-4'}`}
        role="progressbar"
        aria-valuenow={p}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'نسبة التقدم'}
      >
        <div
          className="bar-fill h-full rounded-full"
          style={{ width: `${p}%`, background: `linear-gradient(90deg, ${color}, ${color}bb)` }}
        />
      </div>
    </div>
  )
}
