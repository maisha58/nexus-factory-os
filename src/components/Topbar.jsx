import { C, Icon } from './shared'

export default function Topbar({ title }) {
  return (
    <header style={{ height: 52, background: 'rgba(6,12,24,0.75)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: '1px solid #EAE8E7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', flexShrink: 0 }}>
      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 18, letterSpacing: '.14em' }}>{title.toUpperCase()}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px', background: '#FAFAFA', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 12, color: '#62B6CB', cursor: 'text' }}>
          <Icon id="search" size={13} /><span>Search…</span><span style={{ fontSize: 10, padding: '1px 5px', background: 'rgba(102,155,188,.12)', borderRadius: 4, color: '#a8c4d4' }}>⌘K</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: '#FFF5F3', border: '1px solid #BFDBFE', borderRadius: 99, fontSize: 11, color: '#FAB1A0' }}>
          <div className="live-dot" />LIVE
        </div>
        <button className="icon-btn" style={{ position: 'relative' }}>
          <Icon id="bell" size={15} />
          <span style={{ position: 'absolute', top: -2, right: -2, width: 14, height: 14, borderRadius: '50%', background: C.red, fontSize: 8, fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
        </button>
        <div style={{ padding: '4px 10px', background: '#FAFAFA', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 11, color: '#5FA8D3' }}>Plant 01 — Dhaka</div>
        <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#780000,#C1121F)', border: '1px solid rgba(193,18,31,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#FDF0D5', cursor: 'pointer' }}>RM</div>
      </div>
    </header>
  )
}
