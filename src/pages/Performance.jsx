import { useEffect, useRef, useState } from "react"

const initialRows = [
  { id: 1, worker: 'Riya Khan', line: 'A', units: 420, quality: 98.2, score: 91 },
  { id: 2, worker: 'Tariq Ali', line: 'A', units: 390, quality: 96.8, score: 87 },
  { id: 3, worker: 'Nadia Hasan', line: 'B', units: 445, quality: 99.1, score: 94 },
  { id: 4, worker: 'Faruk Mia', line: 'C', units: 310, quality: 94.5, score: 78 },
  { id: 5, worker: 'Sonia Begum', line: 'D', units: 401, quality: 97.3, score: 89 },
]

export default function Performance() {
  const oeeRef = useRef(null)
  const trendRef = useRef(null)
  const built = useRef(false)

  const [targets, setTargets] = useState({ oee: 85, avail: 95, quality: 99, perf: 74 })
  const [rows, setRows] = useState(initialRows)
  const [form, setForm] = useState({ worker: '', line: 'A', units: '', quality: '' })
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
      C(oeeRef.current, 'bar', {
        labels: ['OEE', 'Availability', 'Quality', 'Performance'],
        datasets: [
          { label: 'Actual', data: [83.4, 91.2, 97.8, 73.1], backgroundColor: ['#00e5c840','#2ecc7140','#a78bfa40','#f5a62340'], borderColor: ['#00e5c8','#2ecc71','#a78bfa','#f5a623'], borderWidth: 1.5, borderRadius: 4 },
          { label: 'Target', data: [85, 95, 99, 74], backgroundColor: 'transparent', borderColor: '#ffffff30', borderWidth: 1, type: 'line' }
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { color: '#475569', font: { size: 10 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + '%' }, grid: { color: '#ffffff08' }, max: 100 }
        }
      })
      C(trendRef.current, 'line', {
        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
        datasets: [
          { label: 'OEE', data: [81, 84, 83, 86, 82, 79, 83.4], borderColor: '#00e5c8', backgroundColor: '#00e5c815', fill: true, tension: .4, pointRadius: 3 },
          { label: 'Target', data: [85,85,85,85,85,85,85], borderColor: '#ffffff25', borderDash: [4,4], pointRadius: 0, tension: 0 }
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + '%' }, grid: { color: '#ffffff08' } }
        }
      })
    }
    build()
  }, [])

  const inputStyle = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '9px 12px', color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-body)', outline: 'none' }
  const labelStyle = { display: 'block', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }

  const addRow = () => {
    if (!form.worker || !form.units || !form.quality) { showToast('⚠️ Fill all fields'); return }
    const score = Math.round((parseFloat(form.quality) / 100) * 0.5 * 100 + (parseInt(form.units) / 500) * 0.5 * 100)
    setRows(r => [...r, { id: Date.now(), worker: form.worker, line: form.line, units: parseInt(form.units), quality: parseFloat(form.quality), score: Math.min(score, 100) }])
    setForm({ worker: '', line: 'A', units: '', quality: '' })
    showToast('✅ Entry added')
  }

  return (
    <div>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'OEE Score', value: '83.4%', sub: '↑ 1.2% this week', color: 'var(--cyan)' },
          { label: 'Availability', value: '91.2%', sub: '↓ 3.8% from target', color: 'var(--amber)' },
          { label: 'Quality Rate', value: '97.8%', sub: '↑ On track', color: 'var(--green)' },
          { label: 'Perf Rate', value: '73.1%', sub: '↓ 0.9% from target', color: 'var(--red)' },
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
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>OEE Breakdown vs Target</div>
          <div style={{ height: '180px' }}><canvas ref={oeeRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>OEE Trend (7 Days)</div>
          <div style={{ height: '180px' }}><canvas ref={trendRef}></canvas></div>
        </div>
      </div>

      {/* Target Setter */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>🎯 Set Performance Targets</div>
          <button onClick={() => showToast('🎯 Targets applied!')} style={{ background: 'var(--cyan)', color: '#0d0f14', border: 'none', borderRadius: '8px', padding: '7px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Apply Targets</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' }}>
          {[
            { key: 'oee', label: 'OEE Target (%)' },
            { key: 'avail', label: 'Availability Target (%)' },
            { key: 'quality', label: 'Quality Rate Target (%)' },
            { key: 'perf', label: 'Performance Rate Target (%)' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label style={labelStyle}>{label}</label>
              <input style={inputStyle} type="number" min="0" max="100" value={targets[key]}
                onChange={e => setTargets(t => ({ ...t, [key]: e.target.value }))} />
            </div>
          ))}
        </div>
      </div>

      {/* Manual Entry */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>✏️ Manual Performance Entry</div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Worker Name</label>
            <input style={inputStyle} type="text" placeholder="e.g. Riya Khan" value={form.worker} onChange={e => setForm(f => ({ ...f, worker: e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Line</label>
            <select style={inputStyle} value={form.line} onChange={e => setForm(f => ({ ...f, line: e.target.value }))}>
              {['A','B','C','D'].map(l => <option key={l} value={l}>Line {l}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Units Produced</label>
            <input style={inputStyle} type="number" placeholder="e.g. 420" value={form.units} onChange={e => setForm(f => ({ ...f, units: e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Quality Rate (%)</label>
            <input style={inputStyle} type="number" placeholder="e.g. 98.2" value={form.quality} onChange={e => setForm(f => ({ ...f, quality: e.target.value }))} />
          </div>
          <button onClick={addRow} style={{ background: 'var(--bg3)', border: '1px solid var(--cyan)', color: 'var(--cyan)', borderRadius: '8px', padding: '9px 14px', fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>Add →</button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Worker Performance Log</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr>{['Worker','Line','Units','Quality Rate','Score'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {rows.map(r => {
              const sc = r.score >= 90 ? '#2ecc71' : r.score >= 75 ? '#f5a623' : '#ff4d6d'
              return (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '9px 14px', color: 'var(--text)' }}>{r.worker}</td>
                  <td style={{ padding: '9px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: '#60a5fa20', color: '#60a5fa' }}>{r.line}</span></td>
                  <td style={{ padding: '9px 14px', fontFamily: 'var(--font-mono)' }}>{r.units}</td>
                  <td style={{ padding: '9px 14px', fontFamily: 'var(--font-mono)' }}>{r.quality}%</td>
                  <td style={{ padding: '9px 14px' }}><span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', background: sc + '20', color: sc, fontFamily: 'var(--font-mono)' }}>{r.score}</span></td>
                </tr>
              )
            })}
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