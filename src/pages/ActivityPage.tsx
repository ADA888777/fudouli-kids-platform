import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { THEME, WORLDS, getTopic } from '../data'
import ActivityRunner from '../components/ActivityRunner'

export default function ActivityPage() {
  const { worldId, topicId, activityId } = useParams()
  const navigate = useNavigate()
  const topic = getTopic(topicId)
  const world = WORLDS.find((w) => w.id === worldId)
  const index = topic?.activities.findIndex((a) => a.id === activityId) ?? -1
  if (!topic || !world || index < 0) return <Navigate to="/" replace />

  const activity = topic.activities[index]
  const next = topic.activities[index + 1]
  const t = THEME[world.theme]

  return (
    <div className="space-y-5">
      <Link to={`/world/${world.id}/${topic.id}`} className="inline-flex items-center gap-1 text-sm font-extrabold text-ink/60 hover:text-ink">
        <ArrowRight size={16} aria-hidden /> {topic.emoji} {topic.title}
      </Link>

      <p className="text-sm font-extrabold text-ink/50">النشاط {index + 1} من {topic.activities.length}</p>

      <ActivityRunner
        key={activity.id}
        activity={activity}
        themeHex={t.hex}
        nextLabel={next ? 'النشاط التالي' : 'اذهب للاختبار'}
        onNext={() =>
          navigate(
            next
              ? `/world/${world.id}/${topic.id}/activity/${next.id}`
              : `/world/${world.id}/${topic.id}/quiz`,
          )
        }
      />
    </div>
  )
}
