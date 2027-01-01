import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import WorldPage from './pages/WorldPage'
import TopicPage from './pages/TopicPage'
import ActivityPage from './pages/ActivityPage'
import QuizPage from './pages/QuizPage'
import Achievements from './pages/Achievements'
import Profile from './pages/Profile'
import EnterCode from './pages/EnterCode'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/world/:worldId" element={<WorldPage />} />
        <Route path="/world/:worldId/:topicId" element={<TopicPage />} />
        <Route path="/world/:worldId/:topicId/activity/:activityId" element={<ActivityPage />} />
        <Route path="/world/:worldId/:topicId/quiz" element={<QuizPage />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/code" element={<EnterCode />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
