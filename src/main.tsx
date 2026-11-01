import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App'
import { ProgressProvider } from './store/progress'
import './index.css'

// يُستخدم HashRouter فقط في نسخة المعاينة السريعة (استضافة بدون إعادة توجيه)
const Router = import.meta.env.VITE_HASH_ROUTER === '1' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </Router>
  </StrictMode>,
)
