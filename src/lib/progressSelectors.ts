import type { BadgeContext, Topic, WorldId } from '../types/content'
import type { ProgressState } from '../store/progress'
import { ALL_TOPICS, TOPICS_BY_WORLD, WORLDS } from '../data'
import { BADGES } from '../data/badges'

export interface WorldStats {
  done: number
  total: number
  percent: number
  points: number
}

/** عدد الخطوات في عالم = الأنشطة + الاختبارات */
export function worldStats(state: ProgressState, worldId: WorldId): WorldStats {
  const topics = TOPICS_BY_WORLD[worldId]
  const activityIds = topics.flatMap((t) => t.activities.map((a) => a.id))
  const quizIds = topics.map((t) => t.quiz.id)
  const total = activityIds.length + quizIds.length
  const doneActs = activityIds.filter((id) => state.activities[id]?.done).length
  const doneQuiz = quizIds.filter((id) => state.quizzes[id]).length
  const points =
    activityIds.reduce((s, id) => s + (state.activities[id]?.points ?? 0), 0) +
    quizIds.reduce((s, id) => s + (state.quizzes[id]?.points ?? 0), 0)
  const done = doneActs + doneQuiz
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0, points }
}

export function topicStats(state: ProgressState, topic: Topic): WorldStats {
  const total = topic.activities.length + 1
  const done =
    topic.activities.filter((a) => state.activities[a.id]?.done).length +
    (state.quizzes[topic.quiz.id] ? 1 : 0)
  const points =
    topic.activities.reduce((s, a) => s + (state.activities[a.id]?.points ?? 0), 0) +
    (state.quizzes[topic.quiz.id]?.points ?? 0)
  return { done, total, percent: Math.round((done / total) * 100), points }
}

export function badgeContext(state: ProgressState): BadgeContext {
  const completedActivityIds = Object.entries(state.activities)
    .filter(([, r]) => r.done)
    .map(([id]) => id)

  const completedByWorld = {} as Record<WorldId, number>
  const totalByWorld = {} as Record<WorldId, number>
  for (const w of WORLDS) {
    const ids = TOPICS_BY_WORLD[w.id].flatMap((t) => t.activities.map((a) => a.id))
    totalByWorld[w.id] = ids.length
    completedByWorld[w.id] = ids.filter((id) => state.activities[id]?.done).length
  }

  const quizValues = Object.values(state.quizzes)
  return {
    totalPoints: state.points,
    completedActivityIds,
    completedByWorld,
    totalByWorld,
    quizzesPassed: quizValues.filter((q) => q.percent >= 60).length,
    perfectQuizzes: quizValues.filter((q) => q.percent === 100).length,
    savingsGoalReached: !!state.savings && state.savings.saved >= state.savings.target && state.savings.target > 0,
  }
}

export function earnedBadges(state: ProgressState) {
  const ctx = badgeContext(state)
  return BADGES.map((b) => ({ badge: b, earned: b.check(ctx) }))
}

export function overallStats(state: ProgressState) {
  const totalSteps = ALL_TOPICS.reduce((s, t) => s + t.activities.length + 1, 0)
  const doneSteps =
    Object.values(state.activities).filter((a) => a.done).length + Object.keys(state.quizzes).length
  return {
    totalSteps,
    doneSteps,
    percent: totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0,
    badges: earnedBadges(state).filter((b) => b.earned).length,
  }
}
