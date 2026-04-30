import { useState, useEffect } from 'react'
import { Icon } from './shared'

export const NAV_GROUPS = [
  { section: 'Overview', items: [{ id: 'dashboard', label: 'Dashboard', icon: 'grid' }, { id: 'orders', label: 'Orders', icon: 'file' }] },
  { section: 'Operations', items: [{ id: 'production', label: 'Production', icon: 'bar' }, { id: 'monitoring', label: 'Live Monitoring', icon: 'pulse' }, { id: 'attendance', label: 'Attendance', icon: 'users' }, { id: 'performance', label: 'Performance', icon: 'trend' }] },
  { section: 'Analytics', items: [{ id: 'efficiency', label: 'Line Efficiency', icon: 'list' }, { id: 'delay', label: 'Delay Prediction', icon: 'clock' }, { id: 'carbon', label: 'Carbon Footprint', icon: 'leaf' }] },
  { section: 'System', items: [{ id: 'reports', label: 'Reports', icon: 'doc' }, { id: 'selfheal', label: 'Self Healing', icon: 'star' }] },
]

export default function Sidebar({ active, onNav, collapsed, onToggle }) {
  const [clock, setClock] = useState('')
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-GB'))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <aside style={{ width: collapsed ? 52 : 220, minWidth: collapsed ? 52 : 220, background: '#002030', borderRight: '1px solid rgba(102,155,188,.2)', display: 'flex', flexDirection: 'column', transition: 'width .25s ease,min-width .25s ease', overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ padding: '16px 12px 14px', borderBottom: '1px solid rgba(98,182,203,.2)', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', gap: 8 }}>
        {!collapsed && (
          <div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 20, letterSpacing: '.14em', color: '#C1121F', lineHeight: 1 }}>NEXUS MFG</div>
            <div style={{ fontSize: 9, letterSpacing: '.28em', textTransform: 'uppercase', color: '#62B6CB', marginTop: 2 }}>Garment OS</div>
          </div>
        )}
        <button onClick={onToggle} className="icon-btn" title={collapsed ? 'Expand' : 'Collapse'}><Icon id="menu" size={14} /></button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {NAV_GROUPS.map(({ section, items }) => (
          <div key={section} style={{ marginBottom: 4 }}>
            {!collapsed && <div style={{ fontSize: 9, letterSpacing: '.24em', textTransform: 'uppercase', color: '#3d6478', padding: '8px 14px 4px', fontWeight: 600 }}>{section}</div>}
            {items.map(({ id, label, icon }) => {
              const isActive = active === id
              return (
                <button key={id} onClick={() => onNav(id)} title={collapsed ? label : ''} className="nav-btn"
                  style={{ borderLeft: `2px solid ${isActive ? '#C1121F' : 'transparent'}`, background: isActive ? 'linear-gradient(90deg,rgba(193,18,31,.18) 0%,transparent 100%)' : 'transparent', color: isActive ? '#FDF0D5' : '#a8c4d4', justifyContent: collapsed ? 'center' : 'flex-start', paddingLeft: collapsed ? 0 : 12 }}>
                  <span style={{ opacity: isActive ? 1 : .55, flexShrink: 0 }}><Icon id={icon} size={14} /></span>
                  {!collapsed && <span style={{ fontSize: 12, fontWeight: 500 }}>{label}</span>}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(98,182,203,.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: collapsed ? 0 : 5, justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <div className="live-dot" />
          {!collapsed && <span style={{ fontSize: 11, color: '#a8c4d4' }}>All systems online</span>}
        </div>
        {!collapsed && <div style={{ fontSize: 10, fontFamily: "'Share Tech Mono',monospace", color: '#3d6478' }}>{clock}</div>}
      </div>
    </aside>
  )
}
