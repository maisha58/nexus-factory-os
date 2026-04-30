import { useState } from 'react'
import Sidebar, { NAV_GROUPS } from './components/Sidebar'
import Topbar from './components/Topbar'
import {
  DashboardScreen, OrdersScreen, ProductionScreen, MonitoringScreen,
  AttendanceScreen, PerformanceScreen, EfficiencyScreen, DelayScreen,
  CarbonScreen, ReportsScreen, SelfHealScreen
} from './components/Screens'

const SCREEN_MAP = {
  dashboard: DashboardScreen,
  orders: OrdersScreen,
  production: ProductionScreen,
  monitoring: MonitoringScreen,
  attendance: AttendanceScreen,
  performance: PerformanceScreen,
  efficiency: EfficiencyScreen,
  delay: DelayScreen,
  carbon: CarbonScreen,
  reports: ReportsScreen,
  selfheal: SelfHealScreen,
}

export default function App() {
  const [screen, setScreen] = useState('dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [navKey, setNavKey] = useState(0)

  const handleNav = id => { setScreen(id); setNavKey(k => k + 1) }
  const Screen = SCREEN_MAP[screen] || DashboardScreen
  const title = NAV_GROUPS.flatMap(g => g.items).find(i => i.id === screen)?.label || 'Dashboard'

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', color: '#CAE9FF', fontFamily: "'DM Sans',sans-serif" }}>
      <Sidebar active={screen} onNav={handleNav} collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <Topbar title={title} />
        <div key={navKey} style={{ flex: 1, overflowY: 'auto', padding: 20 }} className="dot-bg">
          <Screen />
        </div>
      </div>
    </div>
  )
}
