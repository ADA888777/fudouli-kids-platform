/**
 * يولّد supabase/seed.sql من ملفات المحتوى في src/data
 * التشغيل:  npm run seed:sql
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WORLDS } from '../src/data/worlds'
import { BADGES } from '../src/data/badges'
import { ALL_TOPICS } from '../src/data'
import type { Activity, Quiz } from '../src/types/content'

const SETUP_HEADER = `-- ============================================================================
--  منصة فُضولي التعليمية للأطفال — ملف إعداد قاعدة البيانات
--  افتحي Supabase ← SQL Editor ← New query، والصقي هذا الملف كاملاً ثم Run.
--  ينشئ: الجداول العشرة + سياسات RLS + المشغّلات + العوالم والشارات.
--  (الدروس والأنشطة في src/data؛ لنسخها للقاعدة شغّلي supabase/content.sql)
--  آمن للتشغيل أكثر من مرة.
-- ============================================================================
`

const SETUP_FOOTER = `
-- ============================================================================
--  تم ✅ — ثم ضعي في .env:
--     VITE_SUPABASE_URL=...
--     VITE_SUPABASE_ANON_KEY=...
-- ============================================================================
`

const CONTENT_HEADER = `-- ============================================================================
--  محتوى منصة فُضولي (اختياري) — شغّلي setup.sql أولاً.
--  مولّد آلياً بالأمر npm run seed:sql — لا تعدّليه يدوياً.
-- ============================================================================
`

const q = (v: unknown) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`)
const j = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`

function activityPayload(a: Activity) {
  const { id, title, description, instructions, points, difficulty, type, ...rest } = a
  void id; void title; void description; void instructions; void points; void difficulty; void type
  return rest
}

const lines: string[] = [
  '-- ملف بذور المحتوى — مولّد آلياً من src/data (لا تعدّله يدوياً)',
  'begin;',
  '',
]

lines.push('-- العوالم')
WORLDS.forEach((w, i) => {
  lines.push(
    `insert into public.learning_worlds (id, title, tagline, description, emoji, theme, sort_order) values (${q(w.id)}, ${q(w.title)}, ${q(w.tagline)}, ${q(w.description)}, ${q(w.emoji)}, ${q(w.theme)}, ${i}) on conflict (id) do update set title = excluded.title, tagline = excluded.tagline, description = excluded.description, emoji = excluded.emoji, theme = excluded.theme, sort_order = excluded.sort_order;`,
  )
})

lines.push('', '-- الدروس والأنشطة والأسئلة')
ALL_TOPICS.forEach((t, ti) => {
  lines.push(
    `insert into public.lessons (id, world_id, title, subtitle, emoji, intro, cards, career, sort_order) values (${q(t.id)}, ${q(t.worldId)}, ${q(t.title)}, ${q(t.subtitle)}, ${q(t.emoji)}, ${q(t.intro)}, ${j(t.lessons)}, ${t.career ? j(t.career) : 'null'}, ${ti}) on conflict (id) do update set title = excluded.title, subtitle = excluded.subtitle, emoji = excluded.emoji, intro = excluded.intro, cards = excluded.cards, career = excluded.career;`,
  )

  t.activities.forEach((a, ai) => {
    lines.push(
      `insert into public.activities (id, lesson_id, world_id, title, description, instructions, type, difficulty, points, payload, sort_order) values (${q(a.id)}, ${q(t.id)}, ${q(t.worldId)}, ${q(a.title)}, ${q(a.description)}, ${q(a.instructions)}, ${q(a.type)}, ${q(a.difficulty)}, ${a.points}, ${j(activityPayload(a))}, ${ai}) on conflict (id) do update set title = excluded.title, description = excluded.description, instructions = excluded.instructions, type = excluded.type, difficulty = excluded.difficulty, points = excluded.points, payload = excluded.payload;`,
    )

    if (a.type === 'mcq') {
      a.questions.forEach((que, qi) =>
        lines.push(
          `insert into public.questions (id, activity_id, scope, kind, prompt, options, correct_value, explanation, points, sort_order) values (${q(que.id)}, ${q(a.id)}, 'activity', 'mcq', ${q(que.prompt)}, ${j(que.options)}, ${q(que.correctId)}, ${q(que.explanation)}, 0, ${qi}) on conflict (id) do update set prompt = excluded.prompt, options = excluded.options, correct_value = excluded.correct_value, explanation = excluded.explanation;`,
        ),
      )
    }
    if (a.type === 'truefalse') {
      a.questions.forEach((que, qi) =>
        lines.push(
          `insert into public.questions (id, activity_id, scope, kind, prompt, options, correct_value, explanation, points, sort_order) values (${q(que.id)}, ${q(a.id)}, 'activity', 'truefalse', ${q(que.statement)}, '[]'::jsonb, ${q(String(que.answer))}, ${q(que.explanation)}, 0, ${qi}) on conflict (id) do update set prompt = excluded.prompt, correct_value = excluded.correct_value, explanation = excluded.explanation;`,
        ),
      )
    }
    if (a.type === 'fillblank') {
      a.questions.forEach((que, qi) =>
        lines.push(
          `insert into public.questions (id, activity_id, scope, kind, prompt, options, correct_value, explanation, points, sort_order) values (${q(que.id)}, ${q(a.id)}, 'activity', 'fillblank', ${q(`${que.before} ____ ${que.after}`)}, ${j(que.options)}, ${q(que.correct)}, ${q(que.explanation)}, 0, ${qi}) on conflict (id) do update set prompt = excluded.prompt, options = excluded.options, correct_value = excluded.correct_value, explanation = excluded.explanation;`,
        ),
      )
    }
  })

  const quiz: Quiz = t.quiz
  quiz.questions.forEach((que, qi) => {
    const prompt = que.kind === 'mcq' ? que.prompt : que.statement
    const options = que.kind === 'mcq' ? j(que.options) : "'[]'::jsonb"
    const correct = que.kind === 'mcq' ? que.correctId : String(que.answer)
    lines.push(
      `insert into public.questions (id, lesson_id, scope, kind, prompt, options, correct_value, explanation, points, sort_order) values (${q(`${quiz.id}-${que.id}`)}, ${q(t.id)}, 'quiz', ${q(que.kind)}, ${q(prompt)}, ${options}, ${q(correct)}, ${q(que.explanation)}, ${quiz.pointsPerQuestion}, ${qi}) on conflict (id) do update set prompt = excluded.prompt, options = excluded.options, correct_value = excluded.correct_value, explanation = excluded.explanation, points = excluded.points;`,
    )
  })
})

lines.push('', '-- الشارات')
BADGES.forEach((b, i) =>
  lines.push(
    `insert into public.badges (id, title, description, emoji, sort_order) values (${q(b.id)}, ${q(b.title)}, ${q(b.description)}, ${q(b.emoji)}, ${i}) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;`,
  ),
)

lines.push('', 'commit;')

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../supabase')
mkdirSync(dir, { recursive: true })

const body = lines.filter((l) => l.startsWith('insert into public.'))
const small = body.filter((l) => l.startsWith('insert into public.learning_worlds ') || l.startsWith('insert into public.badges '))
const content = body.filter((l) => !small.includes(l))

const schema = ['schema.sql', 'progress-codes.sql'].map((f) => readFileSync(resolve(dir, f), 'utf8')).join('\n')

writeFileSync(
  resolve(dir, 'setup.sql'),
  `${SETUP_HEADER}\n${schema}\n\n-- ============================================================================\n--  العوالم الأربعة والشارات\n-- ============================================================================\n\nbegin;\n\n${small.join('\n')}\n\ncommit;\n${SETUP_FOOTER}`,
  'utf8',
)
writeFileSync(resolve(dir, 'content.sql'), `${CONTENT_HEADER}\nbegin;\n\n${content.join('\n')}\n\ncommit;\n`, 'utf8')
console.log(`✅ تم توليد setup.sql و content.sql — ${ALL_TOPICS.length} موضوعاً، ${ALL_TOPICS.reduce((s, t) => s + t.activities.length, 0)} نشاطاً.`)
