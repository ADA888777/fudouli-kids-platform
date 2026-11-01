// ===== نماذج بيانات المحتوى التعليمي =====
// كل المحتوى (دروس / أنشطة / اختبارات) يتبع هذه الأنواع، ومنفصل تماماً عن واجهات العرض.

export type WorldId = 'science' | 'life' | 'engineer' | 'careers'

export type Difficulty = 'easy' | 'medium' | 'hard'

export interface World {
  id: WorldId
  title: string
  tagline: string
  description: string
  emoji: string
  /** اسم لون Tailwind المخصص لهذا العالم: science | life | build | jobs */
  theme: 'science' | 'life' | 'build' | 'jobs'
}

/** بطاقة معلومة داخل درس — نص قصير مناسب لعمر الطفل */
export interface LessonCard {
  id: string
  title: string
  body: string
  emoji: string
  /** معلومة طريفة تظهر في شريط ملوّن */
  funFact?: string
  /** تنبيه سلامة — يظهر بتصميم تحذيري ويطلب إشراف شخص بالغ */
  safetyNote?: string
}

// ---------- الأنشطة ----------

interface ActivityBase {
  id: string
  title: string
  description: string
  /** تعليمات واضحة وبسيطة للطفل */
  instructions: string
  points: number
  difficulty: Difficulty
}

export interface McqQuestion {
  id: string
  prompt: string
  options: { id: string; text: string; emoji?: string }[]
  correctId: string
  explanation: string
}

export interface TrueFalseQuestion {
  id: string
  statement: string
  answer: boolean
  explanation: string
}

export interface FillBlankQuestion {
  id: string
  before: string
  after: string
  options: string[]
  correct: string
  explanation: string
}

export interface McqActivity extends ActivityBase {
  type: 'mcq'
  questions: McqQuestion[]
}

export interface TrueFalseActivity extends ActivityBase {
  type: 'truefalse'
  questions: TrueFalseQuestion[]
}

export interface FillBlankActivity extends ActivityBase {
  type: 'fillblank'
  questions: FillBlankQuestion[]
}

/** سحب وإفلات: توزيع عناصر على سلال/مجموعات */
export interface SortActivity extends ActivityBase {
  type: 'sort'
  buckets: { id: string; label: string; emoji: string }[]
  items: { id: string; label: string; emoji: string; bucketId: string; why: string }[]
}

/** توصيل العناصر: يسار ↔ يمين */
export interface MatchActivity extends ActivityBase {
  type: 'match'
  pairs: { id: string; left: string; leftEmoji: string; right: string; why: string }[]
}

/** ترتيب الخطوات أو العناصر بالسحب */
export interface OrderActivity extends ActivityBase {
  type: 'order'
  /** مرتّبة هنا بالترتيب الصحيح، وتُخلط عند العرض */
  items: { id: string; label: string; emoji: string }[]
  explanation: string
}

/** اكتشاف الأخطاء: اختيار العناصر الخاطئة فقط */
export interface FindErrorActivity extends ActivityBase {
  type: 'finderror'
  scene: string
  items: { id: string; text: string; emoji: string; isError: boolean; why: string }[]
}

/** مواقف حياتية: اختيار التصرف ومعرفة النتيجة */
export interface ScenarioActivity extends ActivityBase {
  type: 'scenario'
  steps: {
    id: string
    situation: string
    emoji: string
    choices: { id: string; text: string; outcome: string; isBest: boolean }[]
  }[]
}

/** محاكاة تفاعلية — المفتاح يحدد المكوّن المرئي المستخدم */
export type SimKey =
  | 'color-mix'
  | 'states-matter'
  | 'magnet'
  | 'water-air'
  | 'circuit'
  | 'robot-path'
  | 'tower'
  | 'bridge-test'
  | 'piggy-bank'
  | 'day-planner'
  | 'shop'
  | 'solar-system'

export interface SimActivity extends ActivityBase {
  type: 'sim'
  sim: SimKey
  /** إعدادات خاصة بكل محاكاة */
  config?: Record<string, unknown>
  goal: string
}

export type Activity =
  | McqActivity
  | TrueFalseActivity
  | FillBlankActivity
  | SortActivity
  | MatchActivity
  | OrderActivity
  | FindErrorActivity
  | ScenarioActivity
  | SimActivity

export type ActivityType = Activity['type']

// ---------- الاختبار ----------

export type QuizQuestion =
  | ({ kind: 'mcq' } & McqQuestion)
  | ({ kind: 'truefalse' } & TrueFalseQuestion)

export interface Quiz {
  id: string
  title: string
  pointsPerQuestion: number
  questions: QuizQuestion[]
}

// ---------- الموضوع ----------

export interface Topic {
  id: string
  worldId: WorldId
  title: string
  subtitle: string
  emoji: string
  intro: string
  lessons: LessonCard[]
  activities: Activity[]
  quiz: Quiz
  /** خاص بعالم المهن */
  career?: {
    whatTheyDo: string[]
    tools: { name: string; emoji: string }[]
    skills: string[]
  }
}

// ---------- الشارات ----------

export interface Badge {
  id: string
  title: string
  description: string
  emoji: string
  /** يُحسب من حالة التقدم */
  check: (ctx: BadgeContext) => boolean
}

export interface BadgeContext {
  totalPoints: number
  completedActivityIds: string[]
  completedByWorld: Record<WorldId, number>
  totalByWorld: Record<WorldId, number>
  quizzesPassed: number
  perfectQuizzes: number
  savingsGoalReached: boolean
}
