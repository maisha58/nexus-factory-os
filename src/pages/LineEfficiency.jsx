import { useEffect, useRef } from "react"

const lines = [
  { name: 'Line A', efficiency: 91, output: 1420, target: 1500, downtime: 18, oee: 88.2, status: 'Running', color: '#00e5c8' },
  { name: 'Line B', efficiency: 87, output: 1180, target: 1300, downtime: 34, oee: 84.1, status: 'Running', color: '#f5a623' },
  { name: 'Line C', efficiency: 79, output: 980, target: 1200, downtime: 52, oee: 76.8, status: 'Bottleneck', color: '#ff4d6d' },
  { name: 'Line D', efficiency: 84, output: 1240, target: 1400, downtime: 28, oee: 81.5, status: 'Running', color: '#a78bfa' },
]

const bottlenecks = [
  { station: 'S-04 — QC Check', line: 'C', wait: '14 min', impact: 'High' },
  { station: 'S-07 — Trim', line: 'B', wait: '8 min', impact: 'Med' },
  { station: 'S-11 — Sewing', line: 'C', wait: '6 min', impact: 'Med' },
  { station: 'S-02 — Panel Cut', line: 'A', wait: '3 min', impact: 'Low' },
]

export default function LineEfficiency() {
  const barRef = useRef(null)
  const radarRef = useRef(null)
  const built = useRef(false)

  useEffect(() => {
    if (built.current) return
    built.current = true
    const build = () => {
      if (!window.Chart) { setTimeout(build, 100); return }
      const C = (el, type, data, opts = {}) => {
        if (!el) return
        new window.Chart(el, { type, data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, ...opts } })
      }

      C(barRef.current, 'bar', {
        labels: ['06','07','08','09','10','11','12','13','14','15','16'],
        datasets: [
          { label: 'Line A', data: [88,91,93,90,92,94,91,89,93,91,90], borderColor: '#00e5c8', backgroundColor: '#00e5c815', fill: false, tension: .4, type: 'line', pointRadius: 2 },
          { label: 'Line B', data: [84,86,88,85,87,89,87,85,88,86,85], borderColor: '#f5a623', backgroundColor: 'transparent', fill: false, tension: .4, type: 'line', pointRadius: 2 },
          { label: 'Line C', data: [74,78,80,76,79,81,78,75,80,77,76], borderColor: '#ff4d6d', backgroundColor: 'transparent', fill: false, tension: .4, type: 'line', pointRadius: 2 },
          { label: 'Line D', data: [81,84,86,83,85,87,84,82,86,83,82], borderColor: '#a78bfa', backgroundColor: 'transparent', fill: false, tension: .4, type: 'line', pointRadius: 2 },
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + '%' }, grid: { color: '#ffffff08' }, min: 60, max: 100 }
        }
      })

      C(radarRef.current, 'radar', {
        labels: ['OEE', 'Speed', 'Quality', 'Uptime', 'Output'],
        datasets: [
          { label: 'Line A', data: [88, 91, 98, 94, 95], borderColor: '#00e5c8', backgroundColor: '#00e5c815', pointBackgroundColor: '#00e5c8' },
          { label: 'Line C', data: [77, 79, 94, 82, 82], borderColor: '#ff4d6d', backgroundColor: '#ff4d6d15', pointBackgroundColor: '#ff4d6d' },
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: { r: { ticks: { display: false }, grid: { color: '#ffffff12' }, pointLabels: { color: '#94a3b8', font: { size: 10 } }, min: 60, max: 100 } }
      })
    }
    build()
  }, [])

  const impactColor = { High: '#ff4d6d', Med: '#f5a623', Low: '#2ecc71' }

  return (
    <div>
      {/* Line Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {lines.map(l => (
          <div key={l.name} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: l.color }}>{l.name}</span>
              <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '20px', background: l.color + '20', color: l.color }}>{l.status}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '36px', color: l.color, marginBottom: '6px' }}>{l.efficiency}%</div>
            <div style={{ height: '4px', background: 'var(--bg4)', borderRadius: '2px', marginBottom: '10px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: l.efficiency + '%', background: l.color, borderRadius: '2px' }}></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '10px', color: 'var(--muted2)' }}>
              <div>Output: <span style={{ color: 'var(--text)' }}>{l.output.toLocaleString()}</span></div>
              <div>Target: <span style={{ color: 'var(--text)' }}>{l.target.toLocaleString()}</span></div>
              <div>Downtime: <span style={{ color: 'var(--amber)' }}>{l.downtime}min</span></div>
              <div>OEE: <span style={{ color: 'var(--cyan)' }}>{l.oee}%</span></div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Hourly Efficiency — All Lines</div>
          <div style={{ height: '200px' }}><canvas ref={barRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Line A vs Line C — Radar</div>
          <div style={{ height: '200px' }}><canvas ref={radarRef}></canvas></div>
        </div>
      </div>

      {/* Bottleneck Table */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>⚠️ Bottleneck Analysis</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr>{['Station','Line','Wait Time','Impact'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '8px 16px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {bottlenecks.map(b => (
              <tr key={b.station} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 16px', color: 'var(--text)' }}>{b.station}</td>
                <td style={{ padding: '10px 16px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: '#60a5fa20', color: '#60a5fa' }}>{b.line}</span></td>
                <td style={{ padding: '10px 16px', fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>{b.wait}</td>
                <td style={{ padding: '10px 16px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: impactColor[b.impact] + '20', color: impactColor[b.impact] }}>{b.impact}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}