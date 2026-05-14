import { useState } from "react"
import Sidebar from "./components/Sidebar"
import Topbar from "./components/Topbar"
import Dashboard from "./pages/Dashboard"
import Orders from "./pages/Orders"
import Production from "./pages/Production"
import Attendance from "./pages/Attendance"
import Performance from "./pages/Performance"
import LineEfficiency from "./pages/LineEfficiency"
import DelayPrediction from "./pages/DelayPrediction"
import Carbon from "./pages/Carbon"
import Reports from "./pages/Reports"
import SelfHealing from "./pages/SelfHealing"

export default function App() {
  const [activePage, setActivePage] = useState("dashboard")

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />

      case "orders":
        return <Orders />

      case "production":
        return <Production />

      case "attendance":
        return <Attendance />

      case "performance":
        return <Performance />

      case "efficiency":
        return <LineEfficiency />

      case "delay":
        return <DelayPrediction />

      case "carbon":
        return <Carbon />

      case "reports":
        return <Reports />

      case "selfheal":
        return <SelfHealing />

      default:
        return <Dashboard />
    }
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        overflow: "hidden",
      }}
    >
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div
        style={{
          flex: 1,
          minWidth: 0,
          maxWidth: "calc(100vw - 220px)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Topbar activePage={activePage} />

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px",
            boxSizing: "border-box",
          }}
        >
          {renderPage()}
        </div>
      </div>
    </div>
  )
}

