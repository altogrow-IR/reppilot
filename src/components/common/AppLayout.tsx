import { Outlet } from 'react-router-dom'
import { BottomNavigation } from './BottomNavigation'

export function AppLayout() {
  return <div className="app-shell"><main className="page"><Outlet /></main><BottomNavigation /></div>
}
