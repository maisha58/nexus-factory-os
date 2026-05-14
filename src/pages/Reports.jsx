import { useState } from "react"

const quickReports = [
  { label: 'Daily Production', icon: '🏭', color: '#00e5c8' },
  { label: 'OEE Summary', icon: '📊', color: '#f5a623' },
  { label: 'Attendance Log', icon: '👤', color: '#2ecc71' },
  { label: 'Delay Report', icon: '⚠️', color: '#ff4d6d' },
  { label: 'Carbon Report', icon: '🌿', color: '#a78bfa' },
  { label: 'Order Status', icon: '📦', color: '#60a5fa' },
]

const initReports = [
  { name: 'Daily Production', type: 'Production', date: '2025-04-05', format: 'PDF', size: '1.2 MB', status: 'Ready' },
  { name: 'OEE Summary', type: 'Performance', date: '2025-04-04', format: 'Excel', size: '0.8 MB', status: 'Ready' },
  { name: 'Attendance Log', type: 'Attendance', date: '2025-04-03', format: 'CSV', size: '0.3 MB', status: 'Ready' },
]

const initSchedules = [
  { type: 'Daily Production', frequency: 'Daily', email: 'manager@nexusmfg.com', status: 'Active' },
  { type: 'OEE Summary', frequency: 'Weekly', email: 'ceo@nexusmfg.com', status: 'Active' },
]

export default function Reports() {
  const [reports, setReports] = useState(initReports)
  const [schedules, setSchedules] = useState(initSchedules)
  const [form, setForm] = useState({ type: 'Production', from: '', to: '', format: 'PDF' })
  const [schedForm, setSchedForm] = useState({ type: 'Production', frequency: 'Daily', email: '' })
  const [toast, setToast] = useState(null)

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600) }

  const generateReport = (name, type, format) => {
    const now = new Date()
    const date = now.toISOString().split('T')[0]
    const size = (Math.random() * 1.5 + 0.2).toFixed(1) + ' MB'
    setReports(r => [{ name, type, date, format, size, status: 'Ready' }, ...r])
    showToast(`📄 ${name} generated!`)
  }

  const handleCustomGenerate = () => {
    if (!form.from || !form.to) { showToast('⚠️ Select date range'); return }
    generateReport(`${form.type} Report`, form.type, form.format)
  }

  const handleSchedule = () => {
    if (!schedForm.email) { showToast('⚠️ Enter email address'); return }
    setSchedules(s => [...s, { ...schedForm, status: 'Active' }])
    setSchedForm({ type: 'Production', frequency: 'Daily', email: '' })
    showToast(`📅 Schedule set for ${schedForm.email}`)
  }

  const inputStyle = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '9px 12px', color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-body)', outline: 'none' }
  const labelStyle = { display: 'block', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }
  const statusColor = { Ready: '#2ecc71', Generating: '#f5a623', Active: '#00e5c8' }

  return (
    <div>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Reports Generated', value: reports.length, sub: 'This month', color: 'var(--cyan)' },
          { label: 'Scheduled Reports', value: schedules.length, sub: 'Auto-running', color: 'var(--green)' },
          { label: 'Last Generated', value: reports[0]?.name || '—', sub: reports[0]?.date || '', color: 'var(--amber)', small: true },
          { label: 'Formats', value: 'PDF · XLS · CSV', sub: 'Available exports', color: 'var(--purple)', small: true },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontFamily: k.small ? 'var(--font-body)' : 'var(--font-head)', fontSize: k.small ? '14px' : '32px', color: k.color, fontWeight: k.small ? 600 : 400 }}>{k.value}</div>
            <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted2)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Generate */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>⚡ Quick Generate</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '10px' }}>
          {quickReports.map(r => (
            <button key={r.label} onClick={() => generateReport(r.label, r.label, 'PDF')}
              style={{ background: r.color + '12', border: '1px solid ' + r.color + '30', borderRadius: '10px', padding: '14px 8px', cursor: 'pointer', textAlign: 'center', transition: 'all .2s', fontFamily: 'var(--font-body)' }}>
              <div style={{ fontSize: '22px', marginBottom: '6px' }}>{r.icon}</div>
              <div style={{ fontSize: '11px', color: r.color, fontWeight: 600 }}>{r.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Report */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>📋 Custom Report</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Report Type</label>
            <select style={inputStyle} value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {['Production','Attendance','Performance','Orders','Carbon','OEE'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Date From</label>
            <input style={inputStyle} type="date" value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Date To</label>
            <input style={inputStyle} type="date" value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Format</label>
            <select style={inputStyle} value={form.format} onChange={e => setForm(f => ({ ...f, format: e.target.value }))}>
              {['PDF','Excel','CSV'].map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <button onClick={handleCustomGenerate}
            style={{ background: 'var(--cyan)', color: '#0d0f14', border: 'none', borderRadius: '8px', padding: '9px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>
            Generate →
          </button>
        </div>
      </div>

      {/* Auto Schedule */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>📅 Auto-Schedule Report</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 2fr auto', gap: '10px', alignItems: 'end', marginBottom: '14px' }}>
          <div>
            <label style={labelStyle}>Report Type</label>
            <select style={inputStyle} value={schedForm.type} onChange={e => setSchedForm(f => ({ ...f, type: e.target.value }))}>
              {['Production','Attendance','Performance','Orders','Carbon','OEE'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Frequency</label>
            <select style={inputStyle} value={schedForm.frequency} onChange={e => setSchedForm(f => ({ ...f, frequency: e.target.value }))}>
              {['Daily','Weekly','Monthly'].map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Email Address</label>
            <input style={inputStyle} type="email" placeholder="e.g. manager@nexusmfg.com" value={schedForm.email} onChange={e => setSchedForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <button onClick={handleSchedule}
            style={{ background: 'var(--bg3)', border: '1px solid var(--purple)', color: 'var(--purple)', borderRadius: '8px', padding: '9px 14px', fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>
            Schedule →
          </button>
        </div>

        {/* Schedule List */}
        {schedules.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr>{['Report Type','Frequency','Email','Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 10px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {schedules.map((s, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 10px', color: 'var(--text)' }}>{s.type}</td>
                    <td style={{ padding: '8px 10px', color: 'var(--muted2)' }}>{s.frequency}</td>
                    <td style={{ padding: '8px 10px', color: 'var(--muted2)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{s.email}</td>
                    <td style={{ padding: '8px 10px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: statusColor[s.status] + '20', color: statusColor[s.status] }}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Reports */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Recent Reports</span>
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{reports.length} total</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr>{['Report Name','Type','Date','Format','Size','Status','Action'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {reports.map((r, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '9px 14px', color: 'var(--text)' }}>{r.name}</td>
                <td style={{ padding: '9px 14px', color: 'var(--muted2)' }}>{r.type}</td>
                <td style={{ padding: '9px 14px', color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{r.date}</td>
                <td style={{ padding: '9px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: '#60a5fa20', color: '#60a5fa' }}>{r.format}</span></td>
                <td style={{ padding: '9px 14px', color: 'var(--muted)', fontSize: '11px' }}>{r.size}</td>
                <td style={{ padding: '9px 14px' }}><span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '10px', background: statusColor[r.status] + '20', color: statusColor[r.status] }}>{r.status}</span></td>
                <td style={{ padding: '9px 14px' }}>
                  <button onClick={() => showToast(`⬇️ Downloading ${r.name}...`)}
                    style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', cursor: 'pointer', color: 'var(--muted2)', fontFamily: 'var(--font-body)' }}>
                    ⬇ Download
                  </button>
                </td>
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