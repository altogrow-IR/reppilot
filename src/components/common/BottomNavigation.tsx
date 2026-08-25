import { NavLink } from 'react-router-dom'

const items = [{ to: '/', label: '今日', icon: '●' }, { to: '/progress', label: '成長', icon: '↗' }, { to: '/history', label: '履歴', icon: '▤' }, { to: '/settings', label: '設定', icon: '⚙' }]

export function BottomNavigation() {
  return <nav className="bottom-nav" aria-label="メインナビゲーション">{items.map((item) => <NavLink key={item.to} to={item.to} end={item.to === '/'}><span aria-hidden="true">{item.icon}</span>{item.label}</NavLink>)}</nav>
}
