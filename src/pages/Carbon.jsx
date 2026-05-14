import { useEffect, useRef, useState } from "react"

const initEnergy = { grid: 2112, solar: 1075, gas: 461, diesel: 192 }

export default function Carbon() {
  const donutRef = useRef(null)
  const trendRef = useRef(null)
  const built = useRef(false)
  const donutChart = useRef(null)

  const [energy, setEnergy] = useState(initEnergy)
  const [waste, setWaste] = useState('')
  const [initiative, setInitiative] = useState('LED Upgrade')
  const [note, setNote] = useState('')
  const [wasteLog, setWasteLog] = useState([
    { time: '08:14', waste: 142, initiative: 'Solar Expansion', note: 'Panel B added' },
    { time: '06:30', waste: 98, initiative: 'LED Upgrade', note: 'Zone 3 complete' },
  ])
  const [toast, setToast] = useState(null)

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600) }

  const total = Object.values(energy).reduce((a, b) => a + Number(b), 0)
  const co2 = Math.round((Number(energy.grid) * 0.82 + Number(energy.gas) * 0.49 + Number(energy.diesel) * 0.74) / 1000 * 10) / 10
  const renewable = total > 0 ? Math.round((Number(energy.solar) / total) * 100) : 0

  useEffect(() => {
    if (built.current) return
    built.current = true
    const build = () => {
      if (!window.Chart) { setTimeout(build, 100); return }

      donutChart.current = new window.Chart(donutRef.current, {
        type: 'doughnut',
        data: {
          labels: ['Grid', 'Solar', 'Gas', 'Diesel'],
          datasets: [{
            data: [initEnergy.grid, initEnergy.solar, initEnergy.gas, initEnergy.diesel],
            backgroundColor: ['#60a5fa40','#2ecc7140','#f5a62340','#ff4d6d40'],
            borderColor: ['#60a5fa','#2ecc71','#f5a623','#ff4d6d'],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '65%',
          plugins: { legend: { display: true, position: 'right', labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } }
        }
      })

      new window.Chart(trendRef.current, {
        type: 'line',
        data: {
          labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
          datasets: [
            { label: 'CO₂ (tonnes)', data: [4.2, 3.8, 4.1, 3.6, 3.9, 3.2, 3.5], borderColor: '#2ecc71', backgroundColor: '#2ecc7115', fill: true, tension: .4, pointRadius: 3 },
            { label: 'Target', data: [4.0,4.0,4.0,4.0,4.0,4.0,4.0], borderColor: '#ffffff25', borderDash: [4,4], pointRadius: 0, tension: 0 }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
          scales: {
            x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
            y: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } }
          }
        }
      })
    }
    build()
  }, [])

  const updateEnergy = () => {
    if (donutChart.current) {
      donutChart.current.data.datasets[0].data = [
        Number(energy.grid), Number(energy.solar), Number(energy.gas), Number(energy.diesel)
      ]
      donutChart.current.update()
    }
    showToast('⚡ Energy mix updated!')
  }

  const logWaste = () => {
    if (!waste) { showToast('⚠️ Enter waste amount'); return }
    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    setWasteLog(l => [{ time: now, waste: parseInt(waste), initiative, note }, ...l])
    setWaste('')
    setNote('')
    showToast('✅ Waste logged')
  }

  const inputStyle = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '9px 12px', color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-body)', outline: 'none' }
  const labelStyle = { display: 'block', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }

  return (
    <div>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'CO₂ Today', value: co2 + 't', sub: '↓ 0.4t from yesterday', color: 'var(--green)' },
          { label: 'Energy Used', value: total.toLocaleString() + ' kWh', sub: 'All sources combined', color: 'var(--cyan)' },
          { label: 'Renewable %', value: renewable + '%', sub: 'Solar contribution', color: 'var(--amber)' },
          { label: 'Waste Today', value: wasteLog.reduce((a, b) => a + b.waste, 0) + ' kg', sub: wasteLog.length + ' log entries', color: 'var(--purple)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '28px', color: k.color }}>{k.value}</div>
            <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--muted2)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Energy Mix</div>
          <div style={{ height: '180px' }}><canvas ref={donutRef}></canvas></div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>CO₂ Emission Trend (7 Days)</div>
          <div style={{ height: '180px' }}><canvas ref={trendRef}></canvas></div>
        </div>
      </div>

      {/* Energy Input */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>⚡ Update Energy Sources</div>
          <button onClick={updateEnergy} style={{ background: 'var(--cyan)', color: '#0d0f14', border: 'none', borderRadius: '8px', padding: '7px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Update Chart</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' }}>
          {[
            { key: 'grid', label: 'Grid Power (kWh)', color: '#60a5fa' },
            { key: 'solar', label: 'Solar Power (kWh)', color: '#2ecc71' },
            { key: 'gas', label: 'Gas (kWh)', color: '#f5a623' },
            { key: 'diesel', label: 'Diesel (kWh)', color: '#ff4d6d' },
          ].map(({ key, label, color }) => (
            <div key={key}>
              <label style={{ ...labelStyle, color }}>{label}</label>
              <input style={{ ...inputStyle, borderColor: color + '40' }} type="number" value={energy[key]}
                onChange={e => setEnergy(en => ({ ...en, [key]: e.target.value }))} />
            </div>
          ))}
        </div>
      </div>

      {/* Waste Log Input */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>🗑 Log Today's Waste</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 2fr auto', gap: '10px', alignItems: 'end', marginBottom: '14px' }}>
          <div>
            <label style={labelStyle}>Waste (kg)</label>
            <input style={inputStyle} type="number" placeholder="e.g. 142" value={waste} onChange={e => setWaste(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Initiative</label>
            <select style={inputStyle} value={initiative} onChange={e => setInitiative(e.target.value)}>
              {['LED Upgrade','Solar Expansion','Waste Reduction','Water Recycling','Other'].map(i => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Note (optional)</label>
            <input style={inputStyle} type="text" placeholder="e.g. Zone 3 complete" value={note} onChange={e => setNote(e.target.value)} />
          </div>
          <button onClick={logWaste} style={{ background: 'var(--bg3)', border: '1px solid var(--green)', color: 'var(--green)', borderRadius: '8px', padding: '9px 14px', fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>Log →</button>
        </div>

        {/* Waste Log Table */}
        {wasteLog.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr>{['Time','Waste (kg)','Initiative','Note'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 10px', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {wasteLog.map((l, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>{l.time}</td>
                    <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>{l.waste} kg</td>
                    <td style={{ padding: '8px 10px', color: 'var(--muted2)' }}>{l.initiative}</td>
                    <td style={{ padding: '8px 10px', color: 'var(--muted)' }}>{l.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 2000, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '12px 18px', fontSize: '13px', color: 'var(--text)', boxShadow: '0 8px 24px #00000060' }}>
          {toast}
        </div>
      )}
    </div>
  )
}