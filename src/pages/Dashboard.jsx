import { useEffect, useRef } from "react"

const KPI = ({ label, value, sub, color, subColor }) => (
  <div style={{
    background: "var(--bg2)", border: "1px solid var(--border)",
    borderRadius: "10px", padding: "16px"
  }}>
    <div style={{ fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase", color: "var(--muted)", marginBottom: "8px" }}>{label}</div>
    <div style={{ fontFamily: "var(--font-head)", fontSize: "32px", letterSpacing: "1px", color }}>{value}</div>
    <div style={{ fontSize: "11px", marginTop: "4px", color: subColor || "var(--muted2)" }}>{sub}</div>
  </div>
)

export default function Dashboard() {
  const outputRef = useRef(null)
  const pieRef = useRef(null)
  const chartsBuilt = useRef(false)

  useEffect(() => {
    if (chartsBuilt.current) return
    chartsBuilt.current = true
    const build = () => {
      if (!window.Chart) { setTimeout(build, 100); return }
      const C = (el, type, data, opts = {}) => {
        if (!el) return
        new window.Chart(el, { type, data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, ...opts } })
      }
      const hrs = ['06','07','08','09','10','11','12','13','14','15','16']
      C(outputRef.current, 'bar', {
        labels: hrs,
        datasets: [
          { label: 'A', data: [380,420,461,490,440,470,501,455,480,510,430], backgroundColor: '#00e5c840', borderColor: '#00e5c8', borderWidth: 1.5, borderRadius: 3 },
          { label: 'B', data: [310,340,380,400,370,390,420,401,390,430,360], backgroundColor: '#f5a62340', borderColor: '#f5a623', borderWidth: 1.5, borderRadius: 3 }
        ]
      }, {
        plugins: { legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } },
        scales: {
          x: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } },
          y: { ticks: { color: '#475569', font: { size: 9 } }, grid: { color: '#ffffff08' } }
        }
      })
      C(pieRef.current, 'doughnut', {
        labels: ['Complete', 'In Progress', 'Pending', 'Delayed'],
        datasets: [{
          data: [42, 28, 22, 8],
          backgroundColor: ['#2ecc7140','#00e5c840','#f5a62340','#ff4d6d40'],
          borderColor: ['#2ecc71','#00e5c8','#f5a623','#ff4d6d'],
          borderWidth: 2
        }]
      }, {
        cutout: '65%',
        plugins: { legend: { display: true, position: 'right', labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 } } }
      })
    }
    build()
  }, [])

  const lineStatus = [
    ['Line A', '91%', '#2ecc71', 'Running'],
    ['Line B', '87%', '#00e5c8', 'Running'],
    ['Line C', '79%', '#f5a623', 'Bottleneck'],
    ['Line D', '84%', '#a78bfa', 'Running'],
  ]

  const alerts = [
    ['#ff4d6d', 'M3 — High Temp (84°C)'],
    ['#f5a623', 'Line C — Speed drop'],
    ['#60a5fa', 'Maint due: Station 12'],
    ['#2ecc71', 'Line A — OEE restored'],
  ]

  const delays = [
    ['Material shortage', '38min'],
    ['Changeover', '22min'],
    ['Machine fault', '18min'],
    ['QC hold', '14min'],
  ]

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px", marginBottom: "20px" }}>
        <KPI label="Units Today" value="4,821" sub="↑ 8.3% vs yesterday" color="var(--cyan)" subColor="var(--green)" />
        <KPI label="OEE Score" value="83.4%" sub="↑ 1.2% this week" color="var(--amber)" subColor="var(--green)" />
        <KPI label="Defect Rate" value="1.7%" sub="↑ 0.3% from target" color="var(--red)" subColor="var(--red)" />
        <KPI label="Workers Active" value="142" sub="of 160 scheduled" color="var(--green)" subColor="var(--muted2)" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "var(--muted)", marginBottom: "12px" }}>Hourly Output — All Lines</div>
          <div style={{ height: "180px" }}><canvas ref={outputRef}></canvas></div>
        </div>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "var(--muted)", marginBottom: "12px" }}>Order Status Split</div>
          <div style={{ height: "180px" }}><canvas ref={pieRef}></canvas></div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "var(--muted)", marginBottom: "12px" }}>Line Status</div>
          {lineStatus.map(([name, val, color, status]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: "12px" }}>{name}</span>
              <div style={{ flex: 1, margin: "0 12px", height: "4px", background: "var(--bg4)", borderRadius: "2px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: val, background: color, borderRadius: "2px" }}></div>
              </div>
              <span style={{ fontSize: "10px", padding: "3px 8px", borderRadius: "20px", background: color + "20", color }}>{status}</span>
            </div>
          ))}
        </div>

        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "var(--muted)", marginBottom: "12px" }}>Recent Alerts</div>
          {alerts.map(([color, text]) => (
            <div key={text} style={{ background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: "8px", padding: "10px 14px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px", fontSize: "12px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: color, flexShrink: 0, display: "inline-block" }}></span>
              {text}
            </div>
          ))}
        </div>

        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "var(--muted)", marginBottom: "12px" }}>Top Delays (Today)</div>
          {delays.map(([reason, time]) => (
            <div key={reason} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "12px" }}>
              <span style={{ color: "var(--muted2)" }}>{reason}</span>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--amber)" }}>{time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}