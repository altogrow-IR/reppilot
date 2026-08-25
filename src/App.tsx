import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/common/AppLayout'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { SettingsPage } from './pages/SettingsPage'
import { WorkoutCompletePage } from './pages/WorkoutCompletePage'
import { WorkoutPage } from './pages/WorkoutPage'

const ProgressPage = lazy(() => import('./pages/ProgressPage').then((module) => ({ default: module.ProgressPage })))

export default function App() {
  return <Routes>
    <Route element={<AppLayout />}><Route path="/" element={<HomePage />} /><Route path="/progress" element={<Suspense fallback={<div className="loading">成長データを読み込み中…</div>}><ProgressPage /></Suspense>} /><Route path="/history" element={<HistoryPage />} /><Route path="/settings" element={<SettingsPage />} /></Route>
    <Route path="/workout" element={<WorkoutPage />} /><Route path="/complete/:id" element={<WorkoutCompletePage />} />
  </Routes>
}
