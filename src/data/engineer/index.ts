import type { Topic } from '../../types/content'
import { buildTopic } from './build'
import { circuitTopic } from './circuit'
import { robotTopic } from './robot'
import { solveTopic } from './solve'

export const engineerTopics: Topic[] = [buildTopic, circuitTopic, robotTopic, solveTopic]
