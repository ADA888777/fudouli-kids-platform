import type { ActivityResult } from '../shared'

export interface SimProps {
  goal: string
  instructions: string
  onFinish: (r: ActivityResult) => void
  resetKey: number
}

export function GoalBar({ goal, done, total }: { goal: string; done: number; total: number }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-white/70 px-4 py-3 ring-2 ring-ink/5">
      <span className="font-bold text-ink/75">🎯 {goal}</span>
      <span className="chip mr-auto bg-ink/5 text-ink/70">{done} / {total}</span>
    </div>
  )
}
