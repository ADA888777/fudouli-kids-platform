import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="card-surface mx-auto max-w-lg p-10 text-center">
      <span className="text-6xl" aria-hidden>🧭</span>
      <h1 className="mt-3 font-display text-2xl font-extrabold">ضِعنا في الطريق!</h1>
      <p className="mt-2 font-bold text-ink/65">الصفحة التي تبحث عنها غير موجودة. لنعد إلى العوالم الأربعة.</p>
      <Link to="/" className="btn-primary mt-5">العودة للرئيسية</Link>
    </div>
  )
}
