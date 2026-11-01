import type { Topic, WorldId } from '../types/content'
import { scienceTopics } from './science'
import { lifeTopics } from './life'
import { engineerTopics } from './engineer'
import { careerTopics } from './careers'

export { WORLDS, THEME } from './worlds'
export { BADGES } from './badges'

export const ALL_TOPICS: Topic[] = [...scienceTopics, ...lifeTopics, ...engineerTopics, ...careerTopics]

export const TOPICS_BY_WORLD: Record<WorldId, Topic[]> = {
  science: scienceTopics,
  life: lifeTopics,
  engineer: engineerTopics,
  careers: careerTopics,
}

export function getTopic(topicId: string | undefined): Topic | undefined {
  if (!topicId) return undefined
  return ALL_TOPICS.find((t) => t.id === topicId)
}

export function getActivity(topicId: string | undefined, activityId: string | undefined) {
  const topic = getTopic(topicId)
  if (!topic || !activityId) return undefined
  return topic.activities.find((a) => a.id === activityId)
}

/** كل معرّفات الأنشطة في عالم معيّن (الأنشطة + الاختبارات) */
export function worldActivityIds(worldId: WorldId): string[] {
  return TOPICS_BY_WORLD[worldId].flatMap((t) => t.activities.map((a) => a.id))
}

export function worldQuizIds(worldId: WorldId): string[] {
  return TOPICS_BY_WORLD[worldId].map((t) => t.quiz.id)
}
