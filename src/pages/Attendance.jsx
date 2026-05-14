import { useEffect, useRef, useState } from "react"

const initWorkers = () => Array.from({ length: 80 }, (_, i) => {
  const r = Math.random()
  return { id: String(i + 1).padStart(2, '0'), status: r < .12 ? 'absent' : r < .2 ? 'late' : 'present' }
})

const statusColor = { present: '#2ecc71', absent: '#ff4d6d', late: '#f5a623' }
const cycle = ['present', 'late', 'absent']

const todayStr = () => new Date().toISOString().split('T')[0]

export default function Attendance() {
  const [workers, setWorkers] = useState(initWorkers)
  const [workerInput, setWorkerInput] = useState('')
  const [statusInput, setStatusInput] = useState('present')
  const [noteInput, setNoteInput] = useState('')
  const [toast, setToast] = useState(null)
  const attendRef = useRef(null)
  const deptRef = useRef(null)
  const built = useRef(false)

  // ── Date & History ──────────────────────────────────────────
  const [selectedDate, setSelectedDate] = useState(todayStr())
  const [filterStatus, setFilterStatus] = useState('all')
  const [history, setHistory] = useState(() => {
    // seed some past records for demo
    const records = []
    const statuses = ['present','present','present','present','late','absent']
    const names = ['Riya Khan','Tariq Ali','Nadia Hasan','Faruk Mia','Sonia Begum','Kamal Hossain','Mitu Begum','Rafiq Ahmed']
    for (let d = 6; d >= 0; d--) {
      const date = new Date(); date.setDate(date.getDate() - d)
      const dateStr = date.toISOString().split('T')[0]
      names.forEach((name, i) => {
        records.push({
          date: dateStr,
          workerId: String(i + 1).padStart(2, '0'),
          workerName: name,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          note: ''
        })
      })
    }
    return records
  })

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600) }

  const present = workers.filter(w => w.status === 'present').length
  const absent = workers.filter(w => w.status === 'absent').length
  const late = workers.filter(w => w.status === 'late').length

  const toggleWorker = (id) => {
    setWorkers(prev => prev.map(w => {
      if (w.id !== id) return w
      const next = cycle[(cycle.indexOf(w.status) + 1) % cycle.length]
      return { ...w, status: next }
    }))
  }

  const markAll = (status) => {
    setWorkers(prev => prev.map(w => ({ ...w, status })))
    showToast(`✅ All workers marked ${status}`)
  }

  const markSingle = () => {
    if (!workerInput.trim()) { showToast('⚠️ Enter worker ID or name'); return }
    const now = new Date().toLocaleTimeString('en-GB')
    const newRecord = {
      date: todayStr(),
      workerId: workerInput.trim(),
      workerName: workerInput.trim(),
      status: statusInput,
      note: noteInput
    }
    setHistory(h => [newRecord, ...h])
    setWorkerInput('')
    setNoteInput('')
    showToast(`👤 ${workerInput} marked ${statusInput}`)
  }

  const saveAttendance = () => {
    // save today's worker grid to history
    const todayRecords = workers.map(w => ({
      date: todayStr(),
      workerId: w.id,
      workerName: `Worker ${w.id}`,
      status: w.status,
      note: ''
    }))
    setHistory(h => {
      const filtered = h.filter(r => r.date !== todayStr())
      return [...todayRecords, ...filtered]
    })
    showToast(`💾 Attendance saved — P:${present} A:${absent} L:${late}`)
  }

  // filtered history by date + status
  const filteredHistory = history.filter(r => {
    const dateMatch = r.date === selectedDate
    const statusMatch = filterStatus === 'all' || r.status === filterStatus
    return dateMatch && statusMatch
  })

  const historyPresent = history.filter(r => r.date === selectedDate && r.status === 'present').length
  const historyAbsent = history.filter(r => r.date === selectedDate && r.status === 'absent').length
  const historyLate = history.filter(r => r.date === selectedDate && r.status === 'late').length

  useEffect(() => {
    if (built.current) return
    built.current = true
    const build = () => {
      if (!window.Chart) { setTimeout(build, 100); return }
      const C = (el, type, data, opts = {}) => {
        if (!el) return
        new window.Chart(el, { type, data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, ...opts } })
      }
      C(attendRef.current, 'line', {
        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
        datasets: [
          { label: 'Present', data: [148,151,144,155,142,128,138], borderColor: '#2ecc71', backgroundColor: '#2ecc7115', fill: true, tension: .4 },
          { label: 'Target', data: [160,160,160,160,160,140,140], borderColor: '#ffffff25', borderDash: [4,4], tension: 0, pointRadius: 0 }
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: { x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } }, y: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } } }
      })
      C(deptRef.current, 'bar', {
        labels: ['Cutting','Sewing','Trim','QC','Pack'],
        datasets: [{ data: [95,88,91,84,92], backgroundColor: ['#00e5c840','#f5a62340','#a78bfa40','#ff4d6d40','#2ecc7140'], borderColor: ['#00e5c8','#f5a623','#a78bfa','#ff4d6d','#2ecc71'], borderWidth: 1.5, borderRadius: 4 }]
      }, {
        scales: { x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } }, y: { ticks: { color: '#475569', font: { size: 9 }, callback: v => v + '%' }, grid: { color: '#ffffff08' }, max: 100 } }
      })
    }
    build()
  }, [])

  const inputStyle = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '9px 12px', color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-body)', outline: 'none' }
  const labelStyle = { display: 'block', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }

  const pillStyle = (s) => ({
    padding: '3px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: 600,
    background: statusColor[s] + '20', color: statusColor[s],
    border: '1px solid ' + statusColor[s] + '40',
    textTransform: 'uppercase'
  })

  return (
    <div>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Present', value: present, sub: Math.round(present / 80 * 100) + '%', color: 'var(--green)' },
          { label: 'Absent', value: absent, sub: Math.round(absent / 80 * 100) + '%', color: 'var(--red)' },
          { label: 'Late Arrival', value: late, sub: Math.round(late / 80 * 100) + '%', color: 'var(--amber)' },
          { label: 'Overtime', value: 28, sub: 'workers', color: 'var(--cyan)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '32px', color: k.color }}>{k.value}</div>
            <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted2)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Mark Attendance */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>👤 Mark Attendance</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => markAll('present')} style={{ background: '#2ecc7118', border: '1px solid #2ecc7140', color: 'var(--green)', borderRadius: '7px', padding: '6px 12px', fontSize: '11px', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>✓ Mark All Present</button>
            <button onClick={() => markAll('absent')} style={{ background: '#ff4d6d18', border: '1px solid #ff4d6d40', color: 'var(--red)', borderRadius: '7px', padding: '6px 12px', fontSize: '11px', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>✗ Mark All Absent</button>
            <button onClick={saveAttendance} style={{ background: 'var(--cyan)', color: '#0d0f14', border: 'none', borderRadius: '7px', padding: '6px 14px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Save</button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Worker ID / Name</label>
            <input style={inputStyle} type="text" placeholder="e.g. 04 or name…" value={workerInput} onChange={e => setWorkerInput(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={statusInput} onChange={e => setStatusInput(e.target.value)}>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Note (optional)</label>
            <input style={inputStyle} type="text" placeholder="e.g. sick leave…" value={noteInput} onChange={e => setNoteInput(e.target.value)} />
          </div>
          <button onClick={markSingle} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: 'var(--muted2)', borderRadius: '8px', padding: '9px 14px', fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>Mark →</button>
        </div>
      </div>

      {/* ── DATE FILTER + HISTORY TABLE ── */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        {/* Header + filters */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>📅 Attendance History</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Date picker */}
            <div>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                style={{ ...inputStyle, width: 'auto', padding: '7px 12px', fontSize: '12px', colorScheme: 'dark' }}
              />
            </div>
            {/* Status dropdown */}
            <div>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                style={{ ...inputStyle, width: 'auto', padding: '7px 12px', fontSize: '12px' }}
              >
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary for selected date */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
          {[
            { label: 'Present', count: historyPresent, color: '#2ecc71' },
            { label: 'Absent', count: historyAbsent, color: '#ff4d6d' },
            { label: 'Late', count: historyLate, color: '#f5a623' },
          ].map(s => (
            <div key={s.label} style={{ background: s.color + '12', border: '1px solid ' + s.color + '30', borderRadius: '8px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: '22px', color: s.color }}>{s.count}</span>
              <span style={{ fontSize: '11px', color: 'var(--muted2)', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</span>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--muted)', alignSelf: 'center' }}>
            {filteredHistory.length} record{filteredHistory.length !== 1 ? 's' : ''} found
          </div>
        </div>

        {/* Table */}
        {filteredHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--muted)', fontSize: '13px' }}>
            No records found for this date / filter
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr>
                  {['Worker ID', 'Name', 'Date', 'Status', 'Note'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '9px 14px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>{r.workerId}</td>
                    <td style={{ padding: '9px 14px', color: 'var(--text)' }}>{r.workerName}</td>
                    <td style={{ padding: '9px 14px', color: 'var(--muted2)', fontFamily: 'var(--font-mono)' }}>{r.date}</td>
                    <td style={{ padding: '9px 14px' }}><span style={pillStyle(r.status)}>{r.status}</span></td>
                    <td style={{ padding: '9px 14px', color: 'var(--muted)' }}>{r.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Worker Grid */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Worker Grid — Click to Toggle Status</div>
          <span style={{ fontSize: '10px', color: 'var(--muted)' }}>🟢 Present &nbsp;🔴 Absent &nbsp;🟡 Late</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: '8px' }}>
          {workers.map(w => (
            <div key={w.id} onClick={() => toggleWorker(w.id)} style={{ aspectRatio: '1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 600, cursor: 'pointer', transition: 'transform .15s', background: statusColor[w.status] + '18', border: '1px solid ' + statusColor[w.status] + '30', color: statusColor[w.status] }}>{w.id}</div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Attendance Trend (7 Days)</div>
          <div style={{ height: '180px' }}><canvas ref={attendRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Department Breakdown</div>
          <div style={{ height: '180px' }}><canvas ref={deptRef}></canvas></div>
        </div>
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 2000, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '12px 18px', fontSize: '13px', color: 'var(--text)', boxShadow: '0 8px 24px #00000060' }}>
          {toast}
        </div>
      )}
    </div>
  )
}