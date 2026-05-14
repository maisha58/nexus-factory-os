export default function Topbar({ activePage }) {
  const titles = {
    dashboard: "Dashboard",
    orders: "Orders",
    production: "Production",
    monitoring: "Live Monitoring",
    attendance: "Attendance",
    performance: "Performance",
    efficiency: "Line Efficiency",
    delay: "Delay Prediction",
    carbon: "Carbon Footprint",
    reports: "Reports",
    selfheal: "Self Healing",
  }

  return (
    <div style={{
      background: "var(--bg2)",
      borderBottom: "1px solid var(--border)",
      padding: "0 24px",
      height: "52px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexShrink: 0
    }}>
      <div style={{
        fontFamily: "var(--font-head)",
        fontSize: "20px",
        letterSpacing: "1.5px",
        color: "var(--text)"
      }}>
        {titles[activePage]?.toUpperCase() || "DASHBOARD"}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{
          background: "var(--bg3)",
          border: "1px solid var(--border2)",
          padding: "4px 10px",
          borderRadius: "20px",
          fontSize: "11px",
          color: "var(--cyan)",
          background: "#00e5c81a",
          borderColor: "#00e5c830"
        }}>● LIVE</div>
        <div style={{
          background: "var(--bg3)",
          border: "1px solid var(--border2)",
          padding: "4px 10px",
          borderRadius: "20px",
          fontSize: "11px",
          color: "var(--muted2)"
        }}>Line A · B · C · D</div>
        <div style={{
          background: "var(--bg3)",
          border: "1px solid var(--border2)",
          padding: "4px 10px",
          borderRadius: "20px",
          fontSize: "11px",
          color: "var(--muted2)"
        }}>Plant 01 — Dhaka</div>
      </div>
    </div>
  )
}