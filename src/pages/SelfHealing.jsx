import { useEffect, useRef, useState } from "react"

const initEvents = [
  { id: 'SH-001', time: '09:14', machine: 'M3 — Sewing Unit', issue: 'Temperature spike (84°C)', action: 'Speed reduced 15%', status: 'Resolved', severity: 'High' },
  { id: 'SH-002', time: '08:47', machine: 'S-04 — QC Station', issue: 'Cycle time +28% above norm', action: 'Rerouted to S-06', status: 'Resolved', severity: 'Med' },
  { id: 'SH-003', time: '08:22', machine: 'Line C — Conveyor', issue: 'Speed variance detected', action: 'Auto-calibrated', status: 'Resolved', severity: 'Low' },
  { id: 'SH-004', time: '07:55', machine: 'M7 — Trim Unit', issue: 'Vibration anomaly', action: 'Monitoring increased', status: 'Watching', severity: 'Med' },
  { id: 'SH-005', time: '07:30', machine: 'S-11 — Sewing', issue: 'Quality drop (94.1%)', action: 'Alert sent to supervisor', status: 'Watching', severity: 'High' },
]

const healthData = [
  { machine: 'M1 — Panel Cutter', health: 94, temp: 61, vib: 'Low', uptime: '99.1%', nextMaint: '12 days' },
  { machine: 'M2 — Sewing A1', health: 88, temp: 68, vib: 'Low', uptime: '97.4%', nextMaint: '5 days' },
  { machine: 'M3 — Sewing A2', health: 62, temp: 84, vib: 'High', uptime: '91.2%', nextMaint: 'NOW' },
  { machine: 'M4 — Overlock', health: 91, temp: 65, vib: 'Low', uptime: '98.8%', nextMaint: '18 days' },
  { machine: 'M5 — Trim Unit', health: 79, temp: 72, vib: 'Med', uptime: '95.3%', nextMaint: '3 days' },
]

export default function SelfHealing() {
  const healthRef = useRef(null)
  const eventRef = useRef(null)
  const built = useRef(false)
  const [events, setEvents] = useState(initEvents)
  const [toast, setToast] = useState(null)

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600) }

  useEffect(() => {
    if (built.current) return
    built.current = true
    const build = () => {
      if (!window.Chart) { setTimeout(build, 100); return }
      const C = (el, type, data, opts = {}) => {
        if (!el) return
        new window.Chart(el, { type, data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, ...opts } })
      }

      C(healthRef.current, 'bar', {
        labels: healthData.map(h => h.machine.split('—')[0].trim()),
        datasets: [{
          data: healthData.map(h => h.health),
          backgroundColor: healthData.map(h => h.health >= 85 ? '#2ecc7140' : h.health >= 70 ? '#f5a62340' : '#ff4d6d40'),
          borderColor: healthData.map(h => h.health >= 85 ? '#2ecc71' : h.health >= 70 ? '#f5a623' : '#ff4d6d'),
          borderWidth: 1.5, borderRadius: 4
        }]
      }, {
        scales: {
          x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + '%' }, grid: { color: '#ffffff08' }, max: 100 }
        }
      })

      C(eventRef.current, 'line', {
        labels: ['00','02','04','06','07','08','09','10','11','12','13','14'],
        datasets: [
          { label: 'Auto-Healed', data: [0,0,1,0,2,3,2,1,2,1,0,1], borderColor: '#2ecc71', backgroundColor: '#2ecc7115', fill: true, tension: .4, pointRadius: 3 },
          { label: 'Watching', data: [0,0,0,1,1,2,1,1,0,1,0,0], borderColor: '#f5a623', backgroundColor: 'transparent', tension: .4, pointRadius: 3 }
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } }
        }
      })
    }
    build()
  }, [])

  const severityColor = { High: '#ff4d6d', Med: '#f5a623', Low: '#2ecc71' }
  const statusColor = { Resolved: '#2ecc71', Watching: '#f5a623', Active: '#ff4d6d' }

  const resolved = events.filter(e => e.status === 'Resolved').length
  const watching = events.filter(e => e.status === 'Watching').length

  return (
    <div>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Auto-Healed Today', value: resolved, sub: 'No manual action needed', color: 'var(--green)' },
          { label: 'Watching', value: watching, sub: 'Under AI monitoring', color: 'var(--amber)' },
          { label: 'System Health', value: '87%', sub: 'Overall plant score', color: 'var(--cyan)' },
          { label: 'MTTR', value: '4.2 min', sub: '↓ 1.1min from last week', color: 'var(--purple)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '32px', color: k.color }}>{k.value}</div>
            <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted2)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Machine Health Scores</div>
          <div style={{ height: '180px' }}><canvas ref={healthRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Healing Events (Today)</div>
          <div style={{ height: '180px' }}><canvas ref={eventRef}></canvas></div>
        </div>
      </div>

      {/* Machine Health Table */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden', marginBottom: '16px' }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>🔧 Machine Health Monitor</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr>{['Machine','Health','Temp °C','Vibration','Uptime','Next Maint'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {healthData.map(m => {
              const hc = m.health >= 85 ? '#2ecc71' : m.health >= 70 ? '#f5a623' : '#ff4d6d'
              const vc = m.vib === 'High' ? '#ff4d6d' : m.vib === 'Med' ? '#f5a623' : '#2ecc71'
              const tc = m.temp > 75 ? '#ff4d6d' : m.temp > 68 ? '#f5a623' : '#2ecc71'
              const mc = m.nextMaint === 'NOW' ? '#ff4d6d' : m.nextMaint.includes('3') ? '#f5a623' : 'var(--muted2)'
              return (
                <tr key={m.machine} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 14px', color: 'var(--text)' }}>{m.machine}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '50px', height: '4px', background: 'var(--bg4)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: m.health + '%', background: hc }}></div>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: hc }}>{m.health}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: tc + '20', color: tc }}>{m.temp}°</span></td>
                  <td style={{ padding: '10px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: vc + '20', color: vc }}>{m.vib}</span></td>
                  <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', color: 'var(--muted2)', fontSize: '11px' }}>{m.uptime}</td>
                  <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: mc, fontWeight: m.nextMaint === 'NOW' ? 700 : 400 }}>{m.nextMaint}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Event Log */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>🤖 AI Healing Event Log</span>
            <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '20px', background: '#00e5c820', color: 'var(--cyan)', border: '1px solid #00e5c830' }}>LIVE</span>
          </div>
          <button onClick={() => {
            const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
            const newEvent = {
              id: 'SH-00' + (events.length + 1),
              time: now,
              machine: 'M2 — Sewing A1',
              issue: 'Minor speed variance',
              action: 'Auto-corrected',
              status: 'Resolved',
              severity: 'Low'
            }
            setEvents(e => [newEvent, ...e])
            showToast('🤖 AI healed a new event!')
          }} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: 'var(--muted2)', borderRadius: '7px', padding: '5px 12px', fontSize: '11px', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
            Simulate Event
          </button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr>{['ID','Time','Machine','Issue','Action Taken','Severity','Status'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {events.map(e => (
              <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '9px 14px', color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>{e.id}</td>
                <td style={{ padding: '9px 14px', color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{e.time}</td>
                <td style={{ padding: '9px 14px', color: 'var(--text)' }}>{e.machine}</td>
                <td style={{ padding: '9px 14px', color: 'var(--muted2)', fontSize: '11px' }}>{e.issue}</td>
                <td style={{ padding: '9px 14px', color: 'var(--muted2)', fontSize: '11px' }}>{e.action}</td>
                <td style={{ padding: '9px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: severityColor[e.severity] + '20', color: severityColor[e.severity] }}>{e.severity}</span></td>
                <td style={{ padding: '9px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: statusColor[e.status] + '20', color: statusColor[e.status] }}>{e.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 2000, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '12px 18px', fontSize: '13px', color: 'var(--text)', boxShadow: '0 8px 24px #00000060' }}>
          {toast}
        </div>
      )}
    </div>
  )
}