import { useState, useEffect } from 'react'
import Chart from 'chart.js/auto'
import { C, baseOpts, ChartBox, KPICard, Card, Pill, Bar, EffRow, AlertItem, DataTable, Td } from './shared'

// ── Dashboard Screen ──────────────────────────────────────
const dashOutputFn = canvas => new Chart(canvas, { type: 'bar', data: { labels: ['06','07','08','09','10','11','12','13','14','15'], datasets: [{ label: 'Line A', data: [380,420,461,490,440,470,501,455,480,510], backgroundColor: '#FDDBD5', borderColor: '#FAB1A0', borderWidth: 1.5, borderRadius: 3 }, { label: 'Line B', data: [310,340,380,400,370,390,420,401,390,430], backgroundColor: 'rgba(190,233,232,.2)', borderColor: '#FDCB6E', borderWidth: 1.5, borderRadius: 3 }] }, options: { ...baseOpts(true) } })
const dashPieFn = canvas => new Chart(canvas, { type: 'doughnut', data: { labels: ['Complete','In Progress','Pending','Delayed'], datasets: [{ data: [42,28,22,8], backgroundColor: ['#B2EDE6','#FDDBD5','rgba(190,233,232,.2)','#FDD5CC'], borderColor: ['#00B894','#FAB1A0','#FDCB6E','#E17055'], borderWidth: 2 }] }, options: { ...baseOpts(true), cutout: '68%', scales: {}, plugins: { legend: { display: true, position: 'right', labels: { color: '#5FA8D3', font: { size: 10 }, boxWidth: 10, padding: 12 } }, tooltip: { backgroundColor: '#2D3436', borderColor: 'rgba(102,155,188,.18)', borderWidth: 1 } } } })

export function DashboardScreen() {
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Units Today"    value="4,821" sub="↑ 8.3% vs yesterday" color={C.cyan}  trend="up" />
        <KPICard label="OEE Score"      value="83.4%" sub="↑ 1.2% this week"    color={C.amber} trend="up" />
        <KPICard label="Defect Rate"    value="1.7%"  sub="↑ 0.3% from target"  color={C.red}   trend="down" />
        <KPICard label="Workers Active" value="142"   sub="of 160 scheduled"    color={C.green} trend="neutral" />
      </div>
      <div className="grid2 mb16">
        <Card title="Hourly Output — All Lines"><ChartBox factory={dashOutputFn} height={180} /></Card>
        <Card title="Order Status Split"><ChartBox factory={dashPieFn} height={180} /></Card>
      </div>
      <div className="grid3">
        <Card title="Line Status">
          {[['Line A','91',C.cyan,'cyan','Running'],['Line B','87',C.amber,'amber','Running'],['Line C','79',C.red,'red','Bottleneck'],['Line D','84',C.purple,'purple','Running']].map(([n,v,col,pc,s]) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(98,182,203,.1)' }}>
              <div style={{ fontSize: 12, width: 52, flexShrink: 0 }}>{n}</div>
              <div style={{ flex: 1 }}><Bar value={parseInt(v)} color={col} /></div>
              <Pill color={pc}>{s}</Pill>
            </div>
          ))}
        </Card>
        <Card title="Recent Alerts">
          <AlertItem dot={C.red}   text="M3 — High Temp (84°C)"         time="14:31" />
          <AlertItem dot={C.amber} text="Line C — Speed drop detected"   time="14:28" />
          <AlertItem dot={C.blue}  text="Maintenance due: Station 12"    time="14:19" />
          <AlertItem dot={C.green} text="Line A OEE restored to target"  time="13:55" />
        </Card>
        <Card title="Top Delays (Today)">
          {[['Material shortage','38min',C.red],['Changeover','22min',C.amber],['Machine fault','18min',C.amber],['QC hold','14min',C.blue]].map(([r,t,col]) => (
            <div key={r} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(98,182,203,.1)', fontSize: 12 }}>
              <span style={{ color: '#5FA8D3' }}>{r}</span>
              <span style={{ fontFamily: "'Share Tech Mono',monospace", color: col }}>{t}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

// ── Orders Screen ─────────────────────────────────────────
const ORDERS = [['ORD-2841','Apex Garments','Jersey Knit L','2,400','Apr 06','A',78,'In Prog'],['ORD-2842','Delta Textiles','Woven Check M','1,800','Apr 05','B',100,'Complete'],['ORD-2843','NovaTex Corp','Denim Heavy','3,200','Apr 08','C',45,'In Prog'],['ORD-2844','BlueFab Ltd','Stretch Jersey','960','Apr 04','D',12,'Delayed'],['ORD-2845','Zenith Wear','Cotton Pique','1,500','Apr 07','A',62,'In Prog'],['ORD-2846','Pioneer Cloth','Fleece Back','2,100','Apr 09','B',30,'In Prog'],['ORD-2847','Metro Fashion','Ribbed Knit','800','Apr 05','C',100,'Complete'],['ORD-2848','Coast Apparel','Twill Weave','1,200','Apr 03','D',88,'Delayed']]

export function OrdersScreen() {
  const sc = s => s === 'Complete' ? 'green' : s === 'Delayed' ? 'red' : s === 'In Prog' ? 'cyan' : 'amber'
  const lc = l => ({ A: 'cyan', B: 'amber', C: 'purple', D: 'blue' })[l] || 'muted'
  const scol = s => s === 'Complete' ? C.green : s === 'Delayed' ? C.red : C.cyan
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Open Orders"     value="38"  sub="14 high priority" color={C.amber} trend="neutral" />
        <KPICard label="Completed Today" value="21"  sub="↑ 3 vs target"    color={C.green} trend="up" />
        <KPICard label="Delayed Orders"  value="5"   sub="Needs attention"  color={C.red}   trend="down" />
        <KPICard label="On-Time Rate"    value="89%" sub="↑ 2% this week"   color={C.cyan}  trend="up" />
      </div>
      <Card title="Order Queue">
        <DataTable headers={['Order ID','Customer','Product','Qty','Due Date','Line','Progress','Status']}
          rows={ORDERS.map(([id,c,p,q,d,l,pr,s]) => [
            <Td key="id" mono accent={C.cyan}>{id}</Td>, <Td key="c">{c}</Td>, <Td key="p" muted>{p}</Td>, <Td key="q" mono>{q}</Td>, <Td key="d" muted>{d}</Td>,
            <Td key="l"><Pill color={lc(l)}>Line {l}</Pill></Td>,
            <Td key="pr"><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 64 }}><Bar value={pr} color={scol(s)} /></div><span style={{ fontSize: 10, fontFamily: "'Share Tech Mono',monospace", color: '#62B6CB' }}>{pr}%</span></div></Td>,
            <Td key="s"><Pill color={sc(s)}>{s}</Pill></Td>,
          ])} />
      </Card>
    </div>
  )
}

// ── Production Screen ─────────────────────────────────────
const prodLineFn = canvas => new Chart(canvas, { type: 'bar', data: { labels: ['Line A','Line B','Line C','Line D'], datasets: [{ label: 'Actual', data: [1420,1180,980,1240], backgroundColor: ['#FDDBD5','rgba(190,233,232,.2)','#FDD5CC','#E9E7FF'], borderColor: ['#FAB1A0','#FDCB6E','#E17055','#A29BFE'], borderWidth: 1.5, borderRadius: 4 }, { label: 'Target', data: [1500,1300,1200,1400], type: 'line', borderColor: '#DFE6E9', borderDash: [4,4], backgroundColor: 'transparent', pointRadius: 0, tension: .4 }] }, options: { ...baseOpts(true) } })
const prodTargFn = canvas => new Chart(canvas, { type: 'line', data: { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], datasets: [{ label: 'Output', data: [4200,4580,4820,4390,4720,3900,4821], borderColor: C.cyan, backgroundColor: 'rgba(250,177,160,.12)', fill: true, tension: .4, pointRadius: 3, pointBackgroundColor: C.cyan }, { label: 'Target', data: [4500,4500,4500,4500,4500,4500,4500], borderColor: '#DFE6E9', borderDash: [4,4], pointRadius: 0 }] }, options: { ...baseOpts(true) } })
const STATIONS = [['S-01','A','Riya Khan','Panel Cut','38s',62,'Low','Online'],['S-02','A','Tariq Ali','Sewing','42s',71,'Low','Online'],['S-03','B','Nadia Hasan','Trim','45s',68,'Med','Online'],['S-04','C','Faruk Mia','QC Check','52s',75,'High','Warning'],['S-05','D','Sonia Begum','Packing','36s',65,'Low','Online']]

export function ProductionScreen() {
  const tc = t => t > 73 ? 'red' : t > 68 ? 'amber' : 'green'
  const vc = v => v === 'High' ? 'red' : v === 'Med' ? 'amber' : 'green'
  const lc = l => ({ A: 'cyan', B: 'amber', C: 'purple', D: 'blue' })[l] || 'muted'
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Active Lines"   value="4/4"   sub="All running"      color={C.green} trend="up" />
        <KPICard label="Cycle Time Avg" value="42s"   sub="↓ 3s optimized"   color={C.cyan}  trend="up" />
        <KPICard label="WIP Inventory"  value="1,240" sub="units in process" color={C.amber} trend="neutral" />
        <KPICard label="Scrap Units"    value="83"    sub="↑ 12 from avg"    color={C.red}   trend="down" />
      </div>
      <div className="grid2 mb16">
        <Card title="Production by Line (This Shift)"><ChartBox factory={prodLineFn} height={180} /></Card>
        <Card title="Daily Output vs Target"><ChartBox factory={prodTargFn} height={180} /></Card>
      </div>
      <Card title="Workstation Status">
        <DataTable headers={['Station','Line','Operator','Part','Cycle Time','Temp','Vibration','Status']}
          rows={STATIONS.map(([s,l,op,p,c,t,v,st]) => [
            <Td key="s" mono accent={C.cyan}>{s}</Td>, <Td key="l"><Pill color={lc(l)}>{l}</Pill></Td>, <Td key="op">{op}</Td>, <Td key="p" muted>{p}</Td>, <Td key="c" mono>{c}</Td>,
            <Td key="t"><Pill color={tc(t)}>{t}°C</Pill></Td>, <Td key="v"><Pill color={vc(v)}>{v}</Pill></Td>, <Td key="st"><Pill color={st === 'Warning' ? 'amber' : 'green'}>{st}</Pill></Td>,
          ])} />
      </Card>
    </div>
  )
}

// ── Monitoring Screen ─────────────────────────────────────
const GAUGES = [['Line A Speed','91','rpm',92,'cyan'],['Temperature','74','°C',65,'amber'],['Pressure','3.2','bar',82,'cyan'],['Vibration','0.4','mm/s',20,'green'],['Power Draw','82','kW',82,'amber'],['Humidity','58','%',70,'cyan'],['Line C OEE','79','%',79,'red'],['Uptime','99.2','%',99,'green']]
const monitorFn = canvas => { const pts = Array.from({ length: 24 }, (_, i) => Math.round(78 + Math.sin(i / 3) * 5 + Math.random() * 5)); return new Chart(canvas, { type: 'line', data: { labels: pts.map(() => ''), datasets: [{ data: pts, borderColor: C.cyan, backgroundColor: 'rgba(250,177,160,.09)', fill: true, tension: .5, pointRadius: 0, borderWidth: 1.5 }] }, options: { ...baseOpts(), scales: { x: { display: false }, y: { ticks: { color: '#5FA8D3', font: { size: 9 } }, grid: { color: 'rgba(98,182,203,.15)' }, border: { display: false } } } } }) }

export function MonitoringScreen() {
  const gcol = c => ({ cyan: C.cyan, amber: C.amber, green: C.green, red: C.red })[c] || C.cyan
  const [logs, setLogs] = useState(['[14:32:01] S-04 TEMP 75.1°C ⚠','[14:32:00] S-01 RPM 1420 — OK','[14:31:59] S-03 VIBR 0.41 — OK','[14:31:58] S-05 PWR 83kW — OK','[14:31:57] S-02 TEMP 71.2°C — OK'])
  useEffect(() => {
    const id = setInterval(() => {
      const t = new Date().toTimeString().slice(0, 8)
      const s = ['S-01','S-02','S-03','S-04','S-05'][Math.floor(Math.random() * 5)]
      const v = (70 + Math.random() * 8).toFixed(1)
      const w = parseFloat(v) > 76
      setLogs(p => [`[${t}] ${s} TEMP ${v}°C ${w ? '⚠' : '— OK'}`, ...p.slice(0, 11)])
    }, 2500)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="screen-in">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 16 }}>
        {GAUGES.map(([l,v,u,pct,c]) => (
          <div key={l} style={{ background: 'rgba(255,255,255,.06)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 13, padding: '14px 16px' }}>
            <div style={{ fontSize: 10, letterSpacing: '.16em', textTransform: 'uppercase', color: '#62B6CB', marginBottom: 6 }}>{l}</div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.9rem', letterSpacing: '.06em', color: gcol(c), lineHeight: 1, marginBottom: 6 }}>{v}<span style={{ fontSize: 12, marginLeft: 4, color: '#62B6CB' }}>{u}</span></div>
            <Bar value={pct} color={gcol(c)} height={3} />
          </div>
        ))}
      </div>
      <div className="grid2">
        <Card title="Machine Health — Real-Time"><ChartBox factory={monitorFn} height={180} /></Card>
        <Card title="Sensor Feed Log">
          <div style={{ fontFamily: "'Share Tech Mono',monospace", fontSize: 11, height: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {logs.map((l, i) => <div key={i} style={{ padding: '3px 0', color: l.includes('⚠') ? C.red : '#5FA8D3', borderBottom: '1px solid rgba(98,182,203,.07)' }}>{l}</div>)}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ── Attendance Screen ─────────────────────────────────────
const attendFn = canvas => new Chart(canvas, { type: 'line', data: { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], datasets: [{ label: 'Present', data: [148,152,149,155,142,138,142], borderColor: C.green, backgroundColor: 'rgba(0,184,148,.1)', fill: true, tension: .4, pointRadius: 3, pointBackgroundColor: C.green }, { label: 'Scheduled', data: [160,160,160,160,160,160,160], borderColor: '#DFE6E9', borderDash: [4,4], pointRadius: 0 }] }, options: { ...baseOpts(true) } })
const deptFn = canvas => new Chart(canvas, { type: 'bar', data: { labels: ['Cutting','Sewing','QC','Packing','Finishing'], datasets: [{ label: 'Present', data: [28,62,18,24,10], backgroundColor: 'rgba(0,184,148,.25)', borderColor: C.green, borderWidth: 1.5, borderRadius: 4 }] }, options: { ...baseOpts() } })

export function AttendanceScreen() {
  const cfg = { Online: { bg: 'rgba(0,184,148,.12)', col: C.green, border: 'rgba(0,184,148,.3)' }, Late: { bg: 'rgba(253,203,110,.1)', col: C.amber, border: 'rgba(253,203,110,.3)' }, Absent: { bg: 'rgba(225,112,85,.1)', col: C.red, border: 'rgba(225,112,85,.3)' }, OT: { bg: 'rgba(162,155,254,.1)', col: C.purple, border: 'rgba(162,155,254,.3)' } }
  const workers = Array.from({ length: 160 }, (_, i) => ({ id: i + 1, s: i < 142 ? (i < 3 ? 'Late' : 'Online') : (i < 149 ? 'OT' : 'Absent') }))
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Present"     value="142" sub="88.8% attendance"  color={C.green} trend="up" />
        <KPICard label="Absent"      value="11"  sub="6.9% today"        color={C.red}   trend="down" />
        <KPICard label="Late Arrival" value="7"  sub="4.4% late rate"    color={C.amber} trend="neutral" />
        <KPICard label="Overtime"    value="28"  sub="workers today"      color={C.cyan}  trend="neutral" />
      </div>
      <Card title="Worker Grid" className="mb16">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16,1fr)', gap: 5 }}>
          {workers.map(w => (
            <div key={w.id} title={`Worker ${w.id}: ${w.s}`} style={{ aspectRatio: '1', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, cursor: 'pointer', border: `1px solid ${cfg[w.s].border}`, background: cfg[w.s].bg, color: cfg[w.s].col, transition: 'transform .15s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>{String(w.id).padStart(2, '0')}</div>
          ))}
        </div>
      </Card>
      <div className="grid2">
        <Card title="Attendance Trend (7 Days)"><ChartBox factory={attendFn} height={160} /></Card>
        <Card title="Department Breakdown"><ChartBox factory={deptFn} height={160} /></Card>
      </div>
    </div>
  )
}

// ── Performance Screen ────────────────────────────────────
const oeeFn = canvas => new Chart(canvas, { type: 'line', data: { labels: Array.from({ length: 30 }, (_, i) => `${i + 1}`), datasets: [{ label: 'OEE', data: Array.from({ length: 30 }, () => Math.round(78 + Math.random() * 10)), borderColor: C.purple, backgroundColor: 'rgba(162,155,254,.1)', fill: true, tension: .4, pointRadius: 0 }, { label: 'Target', data: Array(30).fill(85), borderColor: '#DFE6E9', borderDash: [4,4], pointRadius: 0 }] }, options: { ...baseOpts(true) } })
const wperfFn = canvas => new Chart(canvas, { type: 'bar', data: { labels: ['90–100','80–89','70–79','60–69','<60'], datasets: [{ data: [28,52,38,18,6], backgroundColor: '#00e5c820', borderColor: C.cyan, borderWidth: 1.5, borderRadius: 4 }] }, options: { ...baseOpts() } })
const PERF = [['1','Riya Khan','A','1,842','99.2%','100%','97.4'],['2','Faruk Mia','D','1,790','98.8%','98%','95.1'],['3','Nadia Hasan','B','1,751','98.1%','100%','94.2'],['4','Sonia Begum','C','1,700','97.9%','96%','93.0'],['5','Tariq Ali','A','1,680','97.5%','98%','91.8']]

export function PerformanceScreen() {
  const lc = l => ({ A: 'cyan', B: 'amber', C: 'purple', D: 'blue' })[l] || 'muted'
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Availability"     value="94.2%" sub="↑ 0.5% this week" color={C.green}  trend="up" />
        <KPICard label="Performance Rate" value="88.1%" sub="↑ 1.1% this week" color={C.cyan}   trend="up" />
        <KPICard label="Quality Rate"     value="98.3%" sub="Stable"            color={C.amber}  trend="neutral" />
        <KPICard label="OEE"              value="83.4%" sub="↑ 1.2% this week" color={C.purple} trend="up" />
      </div>
      <div className="grid2 mb16">
        <Card title="OEE Trend — 30 Days"><ChartBox factory={oeeFn} height={180} /></Card>
        <Card title="Worker Score Distribution"><ChartBox factory={wperfFn} height={180} /></Card>
      </div>
      <Card title="Top Performers This Month">
        <DataTable headers={['Rank','Worker','Line','Units','Quality','Attendance','Score']}
          rows={PERF.map(([r,n,l,u,q,a,s]) => [
            <Td key="r"><span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, color: '#62B6CB' }}>{r}</span></Td>,
            <Td key="n">{n}</Td>, <Td key="l"><Pill color={lc(l)}>{l}</Pill></Td>, <Td key="u" mono>{u}</Td>, <Td key="q" accent={C.green}>{q}</Td>, <Td key="a" muted>{a}</Td>, <Td key="s"><Pill color="cyan">{s}</Pill></Td>,
          ])} />
      </Card>
    </div>
  )
}

// ── Efficiency Screen ─────────────────────────────────────
const bneckFn = canvas => new Chart(canvas, { type: 'bar', data: { labels: ['S-04','S-07','S-02','S-05','S-08'], datasets: [{ label: 'Idle %', data: [28,21,12,15,11], backgroundColor: '#FDD5CC', borderColor: C.red, borderWidth: 1.5, borderRadius: 4 }] }, options: { ...baseOpts(), indexAxis: 'y' } })
const effTimeFn = canvas => new Chart(canvas, { type: 'line', data: { labels: ['06h','07h','08h','09h','10h','11h','12h','13h','14h'], datasets: [{ label: 'A', data: [88,90,92,91,90,93,91,92,91], borderColor: C.cyan, tension: .4, pointRadius: 2 }, { label: 'B', data: [84,86,88,85,87,88,86,87,87], borderColor: C.amber, tension: .4, pointRadius: 2 }, { label: 'C', data: [76,78,80,77,75,79,78,79,79], borderColor: C.red, tension: .4, pointRadius: 2 }, { label: 'D', data: [82,84,85,83,84,85,84,84,84], borderColor: C.purple, tension: .4, pointRadius: 2 }] }, options: { ...baseOpts(true) } })
const EFF_ST = [['Station 01',94,C.green],['Station 02',88,C.cyan],['Station 03',91,C.green],['Station 04',72,C.red],['Station 05',85,C.cyan],['Station 06',96,C.green],['Station 07',79,C.amber],['Station 08',89,C.cyan]]

export function EfficiencyScreen() {
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Line A" value="91%" sub="↑ 2.1% this shift"  color={C.green}  trend="up" />
        <KPICard label="Line B" value="87%" sub="↑ 0.8% this shift"  color={C.cyan}   trend="up" />
        <KPICard label="Line C" value="79%" sub="↓ 1.4% bottleneck"  color={C.red}    trend="down" />
        <KPICard label="Line D" value="84%" sub="On target"           color={C.purple} trend="neutral" />
      </div>
      <div className="grid2 mb16">
        <Card title="Station-Level Efficiency">{EFF_ST.map(([n,v,c]) => <EffRow key={n} label={n} pct={v} color={c} />)}</Card>
        <Card title="Bottleneck Analysis"><ChartBox factory={bneckFn} height={240} /></Card>
      </div>
      <Card title="Efficiency Timeline (Hourly)"><ChartBox factory={effTimeFn} height={160} /></Card>
    </div>
  )
}

// ── Delay Screen ──────────────────────────────────────────
const delayCauseFn = canvas => new Chart(canvas, { type: 'doughnut', data: { labels: ['Material','Maintenance','Scheduling','Skill','Machine','Other'], datasets: [{ data: [32,24,18,12,9,5], backgroundColor: ['#FDD5CC','rgba(190,233,232,.2)','#E9E7FF','#FDDBD5','#FDDBD5','#B2EDE6'], borderColor: [C.red,C.amber,C.purple,C.blue,C.cyan,C.green], borderWidth: 1.5 }] }, options: { ...baseOpts(true), cutout: '60%', scales: {}, plugins: { legend: { display: true, position: 'right', labels: { color: '#5FA8D3', font: { size: 10 }, boxWidth: 8, padding: 10 } }, tooltip: { backgroundColor: '#2D3436', borderColor: 'rgba(102,155,188,.18)', borderWidth: 1 } } } })
const predTimeFn = canvas => new Chart(canvas, { type: 'line', data: { labels: ['06','08','10','12','14','16','18','20'], datasets: [{ label: 'Risk Score', data: [22,31,45,68,72,58,42,30], borderColor: C.red, backgroundColor: 'rgba(225,112,85,.1)', fill: true, tension: .4, pointRadius: 4, pointBackgroundColor: C.red }, { label: 'Threshold', data: [60,60,60,60,60,60,60,60], borderColor: '#DFE6E9', borderDash: [4,4], pointRadius: 0 }] }, options: { ...baseOpts(true), scales: { x: { ticks: { color: '#5FA8D3', font: { size: 9 } }, grid: { color: 'rgba(98,182,203,.15)' }, border: { display: false } }, y: { ticks: { color: '#5FA8D3', font: { size: 9 } }, grid: { color: 'rgba(98,182,203,.15)' }, border: { display: false }, max: 100 } } } })
const PREDS = [{ n: 'ORD-2843 — Line C', r: 'Material shortage predicted', risk: 82, c: 'red' }, { n: 'Station S-04 — Temp rise', r: 'Maintenance needed in ~2h', risk: 74, c: 'red' }, { n: 'ORD-2848 — Line D', r: 'Schedule conflict detected', risk: 68, c: 'red' }, { n: 'ORD-2841 — Line A', r: 'Minor throughput gap', risk: 48, c: 'amber' }, { n: 'Line B Changeover', r: '15min overrun likely', risk: 41, c: 'amber' }, { n: 'ORD-2846 — Line B', r: 'Operator skill mismatch', risk: 35, c: 'amber' }]

export function DelayScreen() {
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="High Risk Items" value="3"     sub="Needs action now"  color={C.red}    trend="down" />
        <KPICard label="Med Risk Items"  value="7"     sub="Monitor closely"   color={C.amber}  trend="neutral" />
        <KPICard label="AI Accuracy"     value="94.8%" sub="Last 30-day model" color={C.cyan}   trend="up" />
        <KPICard label="Avg Delay"       value="2.3h"  sub="when triggered"    color={C.purple} trend="neutral" />
      </div>
      <div className="grid2 mb16">
        <Card title="Predicted Delays — Next 24h">
          {PREDS.map(p => (
            <div key={p.n} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid rgba(98,182,203,.1)' }}>
              <div><div style={{ fontSize: 12, color: '#CAE9FF' }}>{p.n}</div><div style={{ fontSize: 11, color: '#62B6CB', marginTop: 2 }}>{p.r}</div></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 12, flexShrink: 0 }}><div style={{ width: 56 }}><Bar value={p.risk} color={p.c === 'red' ? C.red : C.amber} /></div><Pill color={p.c}>{p.risk}%</Pill></div>
            </div>
          ))}
        </Card>
        <Card title="Delay Root Causes"><ChartBox factory={delayCauseFn} height={280} /></Card>
      </div>
      <Card title="AI Risk Score — Timeline"><ChartBox factory={predTimeFn} height={160} /></Card>
    </div>
  )
}

// ── Carbon Screen ─────────────────────────────────────────
const co2Fn = canvas => new Chart(canvas, { type: 'line', data: { labels: Array.from({ length: 30 }, (_, i) => `${i + 1}`), datasets: [{ label: 'CO₂', data: Array.from({ length: 30 }, () => +(17 + Math.random() * 5).toFixed(1)), borderColor: C.green, backgroundColor: '#2ecc7110', fill: true, tension: .4, pointRadius: 0 }, { label: 'Target', data: Array(30).fill(20), borderColor: '#DFE6E9', borderDash: [4,4], pointRadius: 0 }] }, options: { ...baseOpts(true) } })
const energyFn = canvas => new Chart(canvas, { type: 'doughnut', data: { labels: ['Grid','Solar','Gas','Diesel'], datasets: [{ data: [55,28,12,5], backgroundColor: ['#FDDBD5','rgba(190,233,232,.2)','#FDD5CC','#EAE8E7'], borderColor: [C.blue,C.amber,C.red,'#94a3b8'], borderWidth: 1.5 }] }, options: { ...baseOpts(true), cutout: '62%', scales: {}, plugins: { legend: { display: true, position: 'right', labels: { color: '#5FA8D3', font: { size: 10 }, boxWidth: 8, padding: 10 } }, tooltip: { backgroundColor: '#2D3436', borderColor: 'rgba(102,155,188,.18)', borderWidth: 1 } } } })
const CSRC = [['Machinery','8.2t',C.red,82],['HVAC','4.1t',C.amber,41],['Lighting','2.8t',C.cyan,28],['Transport','2.1t',C.purple,21],['Waste','1.2t',C.green,12]]

export function CarbonScreen() {
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="CO₂ Today"    value="18.4t"     sub="↓ 2.1t vs yesterday" color={C.green}  trend="up" />
        <KPICard label="Energy Used"  value="3,840 kWh" sub="↓ 4.2% vs yesterday" color={C.cyan}   trend="up" />
        <KPICard label="Waste Rate"   value="0.8%"      sub="Improved"             color={C.amber}  trend="up" />
        <KPICard label="Carbon Score" value="B+"        sub="Target: A"            color={C.purple} trend="neutral" />
      </div>
      <div className="grid2 mb16">
        <Card title="CO₂ Emissions (30 Days)"><ChartBox factory={co2Fn} height={180} /></Card>
        <Card title="Energy Mix"><ChartBox factory={energyFn} height={180} /></Card>
      </div>
      <Card title="Emission by Source">
        {CSRC.map(([n,v,c,p]) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 80, fontSize: 12, color: '#5FA8D3', flexShrink: 0 }}>{n}</div>
            <div style={{ flex: 1 }}><Bar value={p} color={c} /></div>
            <div style={{ width: 36, textAlign: 'right', fontSize: 12, fontFamily: "'Share Tech Mono',monospace", color: c }}>{v}</div>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ── Reports Screen ────────────────────────────────────────
const RBTNS = ['Daily Production','OEE Summary','Attendance Log','Carbon Report','Delay Analysis','Quality Check','Cost Report','Compliance']
const RROWS = [['Daily OEE Report','Apr 4','Auto','Complete'],['Attendance Summary','Apr 4','Manual','Complete'],['Carbon Footprint','Apr 3','Auto','Complete'],['Delay Analysis','Apr 3','Auto','Complete'],['Quality Report','Apr 2','Manual','Pending']]

export function ReportsScreen() {
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Reports This Month" value="48"     sub="Auto-generated" color={C.cyan}   trend="neutral" />
        <KPICard label="Scheduled"          value="12"     sub="Pending export" color={C.amber}  trend="neutral" />
        <KPICard label="Compliance"         value="100%"   sub="All submitted"  color={C.green}  trend="up" />
        <KPICard label="Last Export"        value="2h ago" sub="Auto-PDF"       color={C.purple} trend="neutral" />
      </div>
      <div className="grid2">
        <Card title="Quick Generate">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {RBTNS.map(r => (
              <button key={r} className="report-btn">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><rect x=".5" y=".5" width="8" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.1" /><line x1="2.5" y1="4" x2="6.5" y2="4" stroke="currentColor" strokeWidth="1" /><line x1="2.5" y1="6.5" x2="6.5" y2="6.5" stroke="currentColor" strokeWidth="1" /></svg>
                {r}
              </button>
            ))}
          </div>
        </Card>
        <Card title="Recent Reports">
          <DataTable headers={['Report','Date','Type','Status']}
            rows={RROWS.map(([n,d,t,s]) => [
              <Td key="n">{n}</Td>, <Td key="d" mono muted>{d}</Td>,
              <Td key="t"><Pill color="blue">{t}</Pill></Td>,
              <Td key="s"><Pill color={s === 'Complete' ? 'green' : 'amber'}>{s}</Pill></Td>
            ])} />
        </Card>
      </div>
    </div>
  )
}

// ── Self Heal Screen ──────────────────────────────────────
const radarFn = canvas => new Chart(canvas, { type: 'radar', data: { labels: ['Availability','Performance','Quality','Thermal','Power','Network'], datasets: [{ label: 'Now', data: [94,88,98,82,91,97], borderColor: C.cyan, backgroundColor: '#00e5c810', pointBackgroundColor: C.cyan, pointRadius: 3 }, { label: 'Target', data: [95,90,99,85,92,99], borderColor: '#DFE6E9', backgroundColor: 'transparent', pointBackgroundColor: '#DFE6E9', borderDash: [4,4], pointRadius: 2 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { r: { ticks: { display: false, stepSize: 20 }, grid: { color: 'rgba(98,182,203,.15)' }, pointLabels: { color: '#5FA8D3', font: { size: 10 } }, angleLines: { color: 'rgba(98,182,203,.15)' } } }, plugins: { legend: { display: true, labels: { color: '#5FA8D3', font: { size: 10 }, boxWidth: 8, padding: 12 } }, tooltip: { backgroundColor: '#2D3436', borderColor: 'rgba(102,155,188,.18)', borderWidth: 1 } } } })
const HEAL = [{ icon: '🔧', bg: '#FFF5F3', title: 'Temperature spike auto-corrected', meta: 'M03 Line A · Fan speed adjusted', s: 'Resolved', c: 'green' }, { icon: '⚡', bg: '#FFFBF0', title: 'Power fluctuation stabilized', meta: 'UPS failover triggered · 0.3s', s: 'Resolved', c: 'green' }, { icon: '🤖', bg: '#F6F5FF', title: 'Speed imbalance rebalanced', meta: 'Line C · Auto PID tuning', s: 'Active', c: 'cyan' }, { icon: '🌡️', bg: '#FFF4F2', title: 'Predictive maintenance queued', meta: 'S-04 bearing wear detected', s: 'Pending', c: 'amber' }, { icon: '📦', bg: '#F0FDFB', title: 'Buffer refilled automatically', meta: 'WIP station 07 · Replenished', s: 'Resolved', c: 'green' }]
const TL = [{ t: '14:31:05', tx: 'Thermal runaway prevented — S-04 cooling activated' }, { t: '14:28:42', tx: 'Line C speed variance corrected via servo adjustment' }, { t: '14:19:11', tx: 'Material buffer depleted — auto-replenish triggered' }, { t: '13:55:30', tx: 'UPS failover test — 0.28s recovery time logged' }, { t: '13:12:00', tx: 'PLC anomaly detected and reset on Line B Station 3' }]

export function SelfHealScreen() {
  return (
    <div className="screen-in">
      <div className="grid4 mb16">
        <KPICard label="Auto-Fixes Today"   value="24"    sub="↑ 6 vs yesterday"  color={C.green}  trend="up" />
        <KPICard label="Prevented Failures" value="7"     sub="Est. 14h saved"    color={C.cyan}   trend="up" />
        <KPICard label="Active Healers"     value="12"    sub="AI agents running" color={C.amber}  trend="neutral" />
        <KPICard label="System Health"      value="97.3%" sub="Optimal"           color={C.purple} trend="up" />
      </div>
      <div className="grid2 mb16">
        <Card title="Self-Healing Activity Log">
          {HEAL.map((h, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(98,182,203,.1)' }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', background: h.bg, fontSize: 15, flexShrink: 0 }}>{h.icon}</div>
              <div style={{ flex: 1 }}><div style={{ fontSize: 12, color: '#CAE9FF' }}>{h.title}</div><div style={{ fontSize: 11, color: '#62B6CB', marginTop: 2 }}>{h.meta}</div></div>
              <Pill color={h.c}>{h.s}</Pill>
            </div>
          ))}
        </Card>
        <Card title="System Health Radar"><ChartBox factory={radarFn} height={300} /></Card>
      </div>
      <Card title="Healing Timeline">
        <div style={{ position: 'relative', paddingLeft: 20 }}>
          <div style={{ position: 'absolute', left: 6, top: 0, bottom: 0, width: 1, background: 'rgba(98,182,203,.12)' }} />
          {TL.map((item, i) => (
            <div key={i} style={{ position: 'relative', marginBottom: 14 }}>
              <div style={{ position: 'absolute', left: -14, top: 4, width: 8, height: 8, borderRadius: '50%', border: `1.5px solid ${C.cyan}`, background: '#0a1e2e' }} />
              <div style={{ fontSize: 10, fontFamily: "'Share Tech Mono',monospace", color: '#62B6CB', marginBottom: 2 }}>{item.t}</div>
              <div style={{ fontSize: 12, color: '#5FA8D3' }}>{item.tx}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
