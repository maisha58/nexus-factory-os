import { useState, useEffect } from "react"

const navItems = [
  { id: "dashboard", label: "Dashboard", section: "Overview" },
  { id: "orders", label: "Orders", section: "Overview" },
  { id: "production", label: "Production", section: "Operations" },
  { id: "monitoring", label: "Live Monitoring", section: "Operations" },
  { id: "attendance", label: "Attendance", section: "Operations" },
  { id: "performance", label: "Performance", section: "Operations" },
  { id: "efficiency", label: "Line Efficiency", section: "Analytics" },
  { id: "delay", label: "Delay Prediction", section: "Analytics" },
  { id: "carbon", label: "Carbon Footprint", section: "Analytics" },
  { id: "reports", label: "Reports", section: "System" },
  { id: "selfheal", label: "Self Healing", section: "System" },
]

const sections = ["Overview", "Operations", "Analytics", "System"]

export default function Sidebar({ activePage, setActivePage }) {
  const [time, setTime] = useState(new Date().toLocaleTimeString("en-GB"))

  useEffect(() => {
    const t = setInterval(() => {
      setTime(new Date().toLocaleTimeString("en-GB"))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{
      width: "220px", minWidth: "220px",
      background: "var(--bg2)",
      borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column",
      overflowY: "auto"
    }}>
      {/* Logo */}
      <div style={{
        padding: "20px 16px 12px",
        borderBottom: "1px solid var(--border)"
      }}>
        <div style={{
          fontFamily: "var(--font-head)",
          fontSize: "22px",
          letterSpacing: "2px",
          color: "var(--cyan)"
        }}>NEXUS MFG</div>
        <div style={{
          fontSize: "10px",
          color: "var(--muted)",
          letterSpacing: "3px",
          marginTop: "2px",
          textTransform: "uppercase"
        }}>Smart Factory OS</div>
      </div>

      {/* Nav */}
      {sections.map(section => (
        <div key={section} style={{ padding: "8px 0" }}>
          <div style={{
            fontSize: "9px",
            letterSpacing: "3px",
            color: "var(--muted)",
            padding: "8px 16px 4px",
            textTransform: "uppercase"
          }}>{section}</div>
          {navItems.filter(i => i.section === section).map(item => (
            <div
              key={item.id}
              onClick={() => setActivePage(item.id)}
              style={{
                display: "flex", alignItems: "center",
                gap: "10px", padding: "8px 16px",
                cursor: "pointer",
                borderLeft: activePage === item.id
                  ? "2px solid var(--cyan)"
                  : "2px solid transparent",
                background: activePage === item.id
                  ? "var(--bg3)" : "transparent",
                color: activePage === item.id
                  ? "var(--cyan)" : "var(--muted2)",
                fontSize: "13px",
                transition: "all .2s"
              }}
            >
              {item.label}
            </div>
          ))}
        </div>
      ))}

      {/* Status */}
      <div style={{
        marginTop: "auto",
        padding: "12px 16px",
        borderTop: "1px solid var(--border)",
        fontSize: "11px"
      }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: "4px" }}>
          <span style={{
            width: "6px", height: "6px",
            background: "var(--green)",
            borderRadius: "50%",
            display: "inline-block",
            marginRight: "6px"
          }}></span>
          <span style={{ color: "var(--muted2)" }}>All systems online</span>
        </div>
        <div style={{
          fontSize: "10px",
          color: "var(--muted)",
          fontFamily: "var(--font-mono)"
        }}>{time}</div>
      </div>
    </div>
  )
}