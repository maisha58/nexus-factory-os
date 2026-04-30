import { useRef, useEffect } from 'react'
import Chart from 'chart.js/auto'

export const C = {
  cyan: '#FAB1A0', amber: '#FDCB6E', red: '#E17055',
  green: '#00B894', purple: '#A29BFE', blue: '#FAB1A0',
  muted: '#5a7a9e', muted2: '#8baabf', grid: '#ffffff0c',
}

export function baseOpts(legend = false) {
  return {
    responsive: true, maintainAspectRatio: false, animation: { duration: 500 },
    plugins: {
      legend: { display: legend, labels: { color: '#5FA8D3', font: { size: 10 }, boxWidth: 10, padding: 14 } },
      tooltip: { backgroundColor: '#2D3436', borderColor: 'rgba(102,155,188,.18)', borderWidth: 1, titleColor: '#B2BEC3', bodyColor: '#FAFAFA', padding: 8 }
    },
    scales: {
      x: { ticks: { color: '#5FA8D3', font: { size: 9 } }, grid: { color: 'rgba(98,182,203,.15)' }, border: { display: false } },
      y: { ticks: { color: '#5FA8D3', font: { size: 9 } }, grid: { color: 'rgba(98,182,203,.15)' }, border: { display: false } },
    }
  }
}

export function ChartBox({ factory, height = 180 }) {
  const ref = useRef(null)
  const fr = useRef(factory)
  useEffect(() => {
    if (!ref.current) return
    const c = fr.current(ref.current)
    return () => { try { c.destroy() } catch (_) {} }
  }, [])
  return <div style={{ position: 'relative', height }}><canvas ref={ref} /></div>
}

export function KPICard({ label, value, sub, color, trend }) {
  const tc = trend === 'up' ? C.green : trend === 'down' ? C.red : C.muted2
  return (
    <div className="kpi-card">
      <div className="kpi-glow" style={{ background: `radial-gradient(130px at 0% 0%,${color}15,transparent)` }} />
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={{ color }}>{value}</div>
      {sub && <div className="kpi-sub" style={{ color: tc }}>{sub}</div>}
    </div>
  )
}

export function Card({ title, action, children, className = '' }) {
  return (
    <div className={`panel ${className}`}>
      {(title || action) && <div className="panel-header">
        {title && <span className="panel-title">{title}</span>}
        {action && <span style={{ fontSize: 11, color: C.cyan, cursor: 'pointer' }}>{action}</span>}
      </div>}
      {children}
    </div>
  )
}

export function Pill({ children, color = 'muted' }) {
  const p = {
    cyan: ['#00e5c813', '#FAB1A0', '#FDDBD5'],
    green: ['#2ecc7113', '#00B894', '#B2EDE6'],
    amber: ['#f5a62313', '#FDCB6E', 'rgba(190,233,232,.2)'],
    red: ['#ff4d6d13', '#E17055', '#FDD5CC'],
    blue: ['#60a5fa13', '#FAB1A0', '#FDDBD5'],
    purple: ['#a78bfa13', '#A29BFE', '#E9E7FF'],
    muted: ['rgba(95,168,211,.1)', '#5FA8D3', 'rgba(95,168,211,.25)']
  }[color] || ['rgba(95,168,211,.1)', '#5FA8D3', 'rgba(95,168,211,.25)']
  return <span className="pill" style={{ background: p[0], color: p[1], border: `1px solid ${p[2]}` }}>{children}</span>
}

export function Bar({ value, color = C.cyan, height = 4 }) {
  return (
    <div style={{ height, background: 'rgba(98,182,203,.12)', borderRadius: 99, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 99, transition: 'width .7s ease' }} />
    </div>
  )
}

export function EffRow({ label, pct, color = C.cyan }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
      <div style={{ width: 96, fontSize: 12, color: '#5FA8D3', flexShrink: 0 }}>{label}</div>
      <div style={{ flex: 1 }}><Bar value={pct} color={color} /></div>
      <div style={{ width: 36, textAlign: 'right', fontSize: 12, fontFamily: "'Share Tech Mono',monospace", color }}>{pct}%</div>
    </div>
  )
}

export function AlertItem({ dot, text, sub, time }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '9px 0', borderBottom: '1px solid rgba(98,182,203,.1)' }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: dot, marginTop: 4, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: '#CAE9FF' }}>{text}</div>
        {sub && <div style={{ fontSize: 11, color: '#62B6CB', marginTop: 2 }}>{sub}</div>}
      </div>
      {time && <div style={{ fontSize: 10, fontFamily: "'Share Tech Mono',monospace", color: '#62B6CB', flexShrink: 0 }}>{time}</div>}
    </div>
  )
}

export function DataTable({ headers, rows }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
      <thead>
        <tr>{headers.map((h, i) => <th key={i} style={{ textAlign: 'left', padding: '7px 12px', fontSize: 10, letterSpacing: '.15em', textTransform: 'uppercase', color: '#62B6CB', borderBottom: '1px solid rgba(98,182,203,.12)', fontWeight: 500 }}>{h}</th>)}</tr>
      </thead>
      <tbody>{rows.map((cells, i) => <tr key={i} className="trow">{cells}</tr>)}</tbody>
    </table>
  )
}

export function Td({ children, mono, accent, muted }) {
  const col = accent ? accent : muted ? C.muted2 : '#e2e8f0'
  return <td style={{ padding: '9px 12px', color: col, fontFamily: mono ? "'Share Tech Mono',monospace" : undefined, borderBottom: '1px solid rgba(98,182,203,.1)' }}>{children}</td>
}

export function Icon({ id, size = 15 }) {
  const p = {
    grid: <><rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" opacity=".7" /><rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" opacity=".7" /><rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" opacity=".7" /><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" opacity=".7" /></>,
    file: <><rect x="2" y="1" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.2" fill="none" /><line x1="5" y1="5" x2="11" y2="5" stroke="currentColor" strokeWidth="1.1" /><line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="1.1" /><line x1="5" y1="11" x2="9" y2="11" stroke="currentColor" strokeWidth="1.1" /></>,
    bar: <><rect x="1" y="9" width="3" height="6" rx="1" fill="currentColor" /><rect x="6" y="5" width="3" height="10" rx="1" fill="currentColor" /><rect x="11" y="2" width="3" height="13" rx="1" fill="currentColor" /></>,
    pulse: <polyline points="1,8 4,8 5.5,3 7.5,13 9,8 11,8 12.5,5 15,8" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="none" />,
    users: <><circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.2" fill="none" /><path d="M1 13c0-3 2-5 5-5s5 2 5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" /><path d="M11 6l1.5 1.5L15 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" /></>,
    trend: <path d="M1 13L5 8l3 3 3-5 4 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
    list: <><rect x="1" y="4" width="14" height="2" rx="1" fill="currentColor" opacity=".35" /><rect x="1" y="8" width="10" height="2" rx="1" fill="currentColor" opacity=".65" /><rect x="1" y="12" width="6" height="2" rx="1" fill="currentColor" /></>,
    clock: <><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" fill="none" /><path d="M8 4v4l3 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" /></>,
    leaf: <><path d="M8 1C4 1 2 4 3 7c.5 1.5 2 3 5 4 3-1 4.5-2.5 5-4 1-3-1-6-5-6z" stroke="currentColor" strokeWidth="1.2" fill="none" /><line x1="8" y1="11" x2="7" y2="15" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></>,
    doc: <><rect x="2" y="1" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.2" fill="none" /><line x1="5" y1="5" x2="11" y2="5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 1.5" /><line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 1.5" /><line x1="5" y1="11" x2="8" y2="11" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 1.5" /></>,
    star: <path d="M8 1l1.6 3.6L13.5 5l-2.7 2.6.6 3.8L8 9.5 4.6 11.4l.6-3.8L2.5 5l3.9-.4z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill="none" />,
    bell: <><path d="M8 1.5A4.5 4.5 0 003.5 6v4L2 12h12l-1.5-2V6A4.5 4.5 0 008 1.5z" stroke="currentColor" strokeWidth="1.2" fill="none" /><path d="M6.5 12.5a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" /></>,
    search: <><circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.2" fill="none" /><path d="M10 10l3.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></>,
    menu: <><line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /><line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /><line x1="2" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></>,
  }
  return <svg viewBox="0 0 16 16" fill="none" width={size} height={size} style={{ display: 'block' }}>{p[id]}</svg>
}
