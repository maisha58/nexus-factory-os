import { useEffect, useRef, useState } from "react"

const initMachines = [
  { id: 'M1', name: 'Panel Cutter', line: 'A', temp: 61, rpm: 1420, status: 'Running', health: 94 },
  { id: 'M2', name: 'Sewing A1', line: 'A', temp: 68, rpm: 1380, status: 'Running', health: 88 },
  { id: 'M3', name: 'Sewing A2', line: 'A', temp: 84, rpm: 1200, status: 'Warning', health: 62 },
  { id: 'M4', name: 'Overlock', line: 'B', temp: 65, rpm: 1450, status: 'Running', health: 91 },
  { id: 'M5', name: 'Trim Unit', line: 'B', temp: 72, rpm: 1310, status: 'Running', health: 79 },
  { id: 'M6', name: 'QC Station', line: 'C', temp: 58, rpm: 0, status: 'Running', health: 96 },
  { id: 'M7', name: 'Conveyor C', line: 'C', temp: 70, rpm: 890, status: 'Warning', health: 71 },
  { id: 'M8', name: 'Packing A', line: 'D', temp: 63, rpm: 1100, status: 'Running', health: 85 },
]

const alerts = [
  { time: '09:14', msg: 'M3 temp spike — 84°C', color: '#ff4d6d' },
  { time: '08:47', msg: 'M7 vibration anomaly detected', color: '#f5a623' },
  { time: '08:22', msg: 'Line C speed variance — auto-corrected', color: '#2ecc71' },
  { time: '07:55', msg: 'M5 maintenance due in 3 days', color: '#60a5fa' },
]

export default function LiveMonitoring() {
  const tempRef = useRef(null)
  const rpmRef = useRef(null)
  const built = useRef(false)
  const [machines, setMachines] = useState(initMachines)
  const [tick, setTick] = useState(0)

  // Simulate live data
  useEffect(() => {
    const interval = setInterval(() => {
      setMachines(prev => prev.map(m => ({
        ...m,
        temp: Math.max(55, Math.min(90, m.temp + (Math.random() - 0.5) * 2)),
        rpm: m.rpm > 0 ? Math.max(800, Math.min(1600, m.rpm + (Math.random() - 0.5) * 30)) : 0,
      })))
      setTick(t => t + 1)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (built.current) return
    built.current = true
    const build = () => {
      if (!window.Chart) { setTimeout(build, 100); return }
      const C = (el, type, data, opts = {}) => {
        if (!el) return
        new window.Chart(el, { type, data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, ...opts } })
      }

      C(tempRef.current, 'line', {
        labels: Array.from({ length: 20 }, (_, i) => ''),
        datasets: [
          { label: 'M3 Temp', data: Array.from({ length: 20 }, () => 78 + Math.random() * 8), borderColor: '#ff4d6d', backgroundColor: '#ff4d6d15', fill: true, tension: .4, pointRadius: 0 },
          { label: 'Safe Limit', data: Array(20).fill(75), borderColor: '#ffffff25', borderDash: [4, 4], pointRadius: 0, tension: 0 }
        ]
      }, {
        animation: false,
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { display: false }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + '°' }, grid: { color: '#ffffff08' } }
        }
      })

      C(rpmRef.current, 'line', {
        labels: Array.from({ length: 20 }, () => ''),
        datasets: [
          { label: 'Line A RPM', data: Array.from({ length: 20 }, () => 1350 + Math.random() * 100), borderColor: '#00e5c8', backgroundColor: '#00e5c815', fill: true, tension: .4, pointRadius: 0 },
          { label: 'Line B RPM', data: Array.from({ length: 20 }, () => 1280 + Math.random() * 80), borderColor: '#f5a623', backgroundColor: 'transparent', tension: .4, pointRadius: 0 },
        ]
      }, {
        animation: false,
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { display: false }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } }
        }
      })
    }
    build()
  }, [])

  const statusColor = { Running: '#2ecc71', Warning: '#f5a623', Stopped: '#ff4d6d' }

  return (
    <div>
      {/* Live indicator + KPIs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#2ecc71', display: 'inline-block', boxShadow: '0 0 8px #2ecc71' }}></span>
        <span style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase' }}>Live Feed — Updates every 2s</span>
        <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginLeft: 'auto' }}>Tick #{tick}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Machines Online', value: machines.filter(m => m.status === 'Running').length + '/' + machines.length, sub: 'Running normally', color: 'var(--green)' },
          { label: 'Warnings', value: machines.filter(m => m.status === 'Warning').length, sub: 'Need attention', color: 'var(--amber)' },
          { label: 'Avg Temperature', value: Math.round(machines.reduce((a, m) => a + m.temp, 0) / machines.length) + '°C', sub: 'Across all machines', color: 'var(--cyan)' },
          { label: 'Avg Health', value: Math.round(machines.reduce((a, m) => a + m.health, 0) / machines.length) + '%', sub: 'Plant score', color: 'var(--purple)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '32px', color: k.color }}>{k.value}</div>
            <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted2)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Live Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>🌡 M3 Temperature Feed</div>
          <div style={{ height: '160px' }}><canvas ref={tempRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>⚙️ RPM Feed — Line A & B</div>
          <div style={{ height: '160px' }}><canvas ref={rpmRef}></canvas></div>
        </div>
      </div>

      {/* Machine Grid */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>Machine Status Grid</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px' }}>
          {machines.map(m => {
            const sc = statusColor[m.status]
            const tc = m.temp > 75 ? '#ff4d6d' : m.temp > 68 ? '#f5a623' : '#2ecc71'
            return (
              <div key={m.id} style={{ background: 'var(--bg3)', border: '1px solid ' + sc + '30', borderRadius: '10px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cyan)' }}>{m.id}</span>
                  <span style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '20px', background: sc + '20', color: sc }}>{m.status}</span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text)', marginBottom: '8px', fontWeight: 600 }}>{m.name}</div>
                <div style={{ fontSize: '10px', color: 'var(--muted2)', marginBottom: '6px' }}>Line {m.line}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '10px' }}>
                  <div style={{ color: 'var(--muted)' }}>Temp: <span style={{ color: tc }}>{Math.round(m.temp)}°</span></div>
                  <div style={{ color: 'var(--muted)' }}>RPM: <span style={{ color: 'var(--text)' }}>{m.rpm > 0 ? Math.round(m.rpm) : '—'}</span></div>
                </div>
                <div style={{ marginTop: '8px', height: '3px', background: 'var(--bg4)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: m.health + '%', background: m.health >= 85 ? '#2ecc71' : m.health >= 70 ? '#f5a623' : '#ff4d6d', borderRadius: '2px' }}></div>
                </div>
                <div style={{ fontSize: '9px', color: 'var(--muted)', marginTop: '3px' }}>Health: {m.health}%</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Alert Feed */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>🔔 Live Alert Feed</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {alerts.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg3)', border: '1px solid ' + a.color + '25', borderRadius: '8px', padding: '10px 14px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: a.color, flexShrink: 0 }}></span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted)', minWidth: '40px' }}>{a.time}</span>
              <span style={{ fontSize: '12px', color: 'var(--muted2)' }}>{a.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}