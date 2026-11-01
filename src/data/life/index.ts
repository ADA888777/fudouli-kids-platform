import type { Topic } from '../../types/content'
import { moneyTopic } from './money'
import { savingTopic } from './saving'
import { safetyTopic } from './safety'
import { timeTopic } from './time'
import { decideTopic } from './decide'

export const lifeTopics: Topic[] = [moneyTopic, savingTopic, safetyTopic, timeTopic, decideTopic]
