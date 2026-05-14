
import { useEffect, useRef } from "react"

const predictions = [
  { order: 'ORD-2844', customer: 'BlueFab Ltd', risk: 94, delay: '4.2 hrs', reason: 'Material shortage + slow QC', line: 'D', color: '#ff4d6d' },
  { order: 'ORD-2843', customer: 'NovaTex Corp', risk: 71, delay: '1.8 hrs', reason: 'Line C bottleneck', line: 'C', color: '#f5a623' },
  { order: 'ORD-2848', customer: 'Coast Apparel', risk: 68, delay: '1.2 hrs', reason: 'Changeover delay', line: 'D', color: '#f5a623' },
  { order: 'ORD-2841', customer: 'Apex Garments', risk: 32, delay: '0.4 hrs', reason: 'Minor speed variance', line: 'A', color: '#2ecc71' },
  { order: 'ORD-2845', customer: 'Zenith Wear', risk: 18, delay: '—', reason: 'On track', line: 'A', color: '#2ecc71' },
  { order: 'ORD-2846', customer: 'Pioneer Cloth', risk: 44, delay: '0.8 hrs', reason: 'Worker attendance gap', line: 'B', color: '#f5a623' },
]

const factors = [
  { label: 'Machine Fault History', value: 72, color: '#ff4d6d' },
  { label: 'Material Availability', value: 85, color: '#f5a623' },
  { label: 'Worker Attendance', value: 91, color: '#2ecc71' },
  { label: 'Changeover Frequency', value: 60, color: '#f5a623' },
  { label: 'QC Rejection Rate', value: 78, color: '#a78bfa' },
]

export default function DelayPrediction() {
  const riskRef = useRef(null)
  const histRef = useRef(null)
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

      C(riskRef.current, 'doughnut', {
        labels: ['High Risk', 'Medium Risk', 'Low Risk'],
        datasets: [{
          data: [2, 3, 1],
          backgroundColor: ['#ff4d6d40', '#f5a62340', '#2ecc7140'],
          borderColor: ['#ff4d6d', '#f5a623', '#2ecc71'],
          borderWidth: 2
        }]
      }, {
        cutout: '65%',
        plugins: { legend: { display: true, position: 'right', labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } }
      })

      C(histRef.current, 'bar', {
        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
        datasets: [{
          label: 'Delays (hrs)',
          data: [3.2, 1.8, 4.1, 2.4, 3.8, 1.2, 2.9],
          backgroundColor: '#ff4d6d40',
          borderColor: '#ff4d6d',
          borderWidth: 1.5,
          borderRadius: 4
        }]
      }, {
        scales: {
          x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + 'h' }, grid: { color: '#ffffff08' } }
        }
      })
    }
    build()
  }, [])

  return (
    <div>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'High Risk Orders', value: '2', sub: 'Immediate action needed', color: 'var(--red)' },
          { label: 'Avg Predicted Delay', value: '2.1h', sub: 'Across all orders', color: 'var(--amber)' },
          { label: 'AI Confidence', value: '89%', sub: 'Model accuracy', color: 'var(--cyan)' },
          { label: 'On-Time Forecast', value: '67%', sub: '↓ Below 80% target', color: 'var(--purple)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '32px', color: k.color }}>{k.value}</div>
            <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted2)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Risk Distribution</div>
          <div style={{ height: '180px' }}><canvas ref={riskRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Delay History (7 Days)</div>
          <div style={{ height: '180px' }}><canvas ref={histRef}></canvas></div>
        </div>
      </div>

      {/* AI Prediction Table */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden', marginBottom: '16px' }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>🤖 AI Delay Predictions</span>
          <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '20px', background: '#00e5c820', color: 'var(--cyan)', border: '1px solid #00e5c830' }}>LIVE MODEL</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr>{['Order','Customer','Line','Risk Score','Predicted Delay','Root Cause'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {predictions.map(p => (
              <tr key={p.order} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 14px', color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>{p.order}</td>
                <td style={{ padding: '10px 14px', color: 'var(--muted2)' }}>{p.customer}</td>
                <td style={{ padding: '10px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: '#60a5fa20', color: '#60a5fa' }}>{p.line}</span></td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '60px', height: '4px', background: 'var(--bg4)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: p.risk + '%', background: p.color, borderRadius: '2px' }}></div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: p.color }}>{p.risk}%</span>
                  </div>
                </td>
                <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', color: p.color }}>{p.delay}</td>
                <td style={{ padding: '10px 14px', color: 'var(--muted2)', fontSize: '11px' }}>{p.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Risk Factors */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>📊 Risk Factor Analysis</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {factors.map(f => (
            <div key={f.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '12px' }}>
                <span style={{ color: 'var(--muted2)' }}>{f.label}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: f.color }}>{f.value}%</span>
              </div>
              <div style={{ height: '5px', background: 'var(--bg4)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: f.value + '%', background: f.color, borderRadius: '3px', transition: 'width .6s' }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
