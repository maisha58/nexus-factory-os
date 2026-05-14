// src/pages/Production.jsx
import { useEffect, useState } from 'react'
import {
  fetchLines,
  fetchLineDailySummary,
  fetchTodayAssignments,
  fetchOpenOrders,
  assignOrderToLine,
  updateLineTarget,
  updateAssignmentProgress,
} from '../lib/productionApi'

const SHIFTS = ['Morning', 'Evening', 'Night']
const SHIFT_LABELS = { Morning: 'Morning (06–14)', Evening: 'Evening (14–22)', Night: 'Night (22–06)' }

export default function Production() {
  const [lines,       setLines]       = useState([])
  const [summary,     setSummary]     = useState([])
  const [assignments, setAssignments] = useState([])
  const [openOrders,  setOpenOrders]  = useState([])
  const [loading,     setLoading]     = useState(true)

  // assign form
  const [assignOrder, setAssignOrder] = useState('')
  const [assignLine,  setAssignLine]  = useState('')
  const [assignShift, setAssignShift] = useState('Morning')
  const [assigning,   setAssigning]   = useState(false)

  // targets form (local state per line code)
  const [targets, setTargets] = useState({ A: 1500, B: 1300, C: 1200, D: 1400 })
  const [savingTargets, setSavingTargets] = useState(false)

  // progress update
  const [progressEdit, setProgressEdit] = useState({}) // { [assignment_id]: { progress, units_produced } }

  // toast
  const [toast, setToast] = useState({ show: false, icon: '', msg: '' })

  function showToast(icon, msg) {
    setToast({ show: true, icon, msg })
    setTimeout(() => setToast(t => ({ ...t, show: false })), 3000)
  }

  async function loadAll() {
    setLoading(true)
    try {
      const [l, s, a, o] = await Promise.all([
        fetchLines(),
        fetchLineDailySummary(),
        fetchTodayAssignments(),
        fetchOpenOrders(),
      ])
      setLines(l)
      setSummary(s)
      setAssignments(a)
      setOpenOrders(o)
      // init targets from DB
      const t = {}
      l.forEach(line => { t[line.code] = line.daily_target })
      setTargets(t)
      // init assign line default
      if (l.length && !assignLine) setAssignLine(l[0].id)
    } catch (e) {
      showToast('⚠️', e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  // ── Save targets ────────────────────────────────────────────
  async function handleSaveTargets() {
    setSavingTargets(true)
    try {
      await Promise.all(
        Object.entries(targets).map(([code, val]) => updateLineTarget(code, val))
      )
      showToast('🎯', 'Daily targets updated!')
      loadAll()
    } catch (e) {
      showToast('⚠️', e.message)
    } finally {
      setSavingTargets(false)
    }
  }

  // ── Assign order ────────────────────────────────────────────
  async function handleAssign() {
    if (!assignOrder || !assignLine) {
      showToast('⚠️', 'Order and Line select করো'); return
    }
    setAssigning(true)
    try {
      await assignOrderToLine({
        order_id: assignOrder,
        line_id:  assignLine,
        shift:    assignShift,
      })
      showToast('✅', 'Order assigned to line!')
      setAssignOrder('')
      loadAll()
    } catch (e) {
      showToast('⚠️', e.message)
    } finally {
      setAssigning(false)
    }
  }

  // ── Update progress ─────────────────────────────────────────
  async function handleProgressUpdate(asgId) {
    const vals = progressEdit[asgId]
    if (!vals) return
    try {
      await updateAssignmentProgress(asgId, vals)
      showToast('📊', 'Progress updated!')
      setProgressEdit(p => { const n={...p}; delete n[asgId]; return n })
      loadAll()
    } catch (e) {
      showToast('⚠️', e.message)
    }
  }

  // ── colour helpers ──────────────────────────────────────────
  const achievColor = (pct) =>
    pct >= 90 ? 'var(--green)' : pct >= 70 ? 'var(--cyan)' : pct >= 50 ? 'var(--amber)' : 'var(--red)'

  return (
    <div className="section">

      {/* ── Line KPI Gauges ── */}
      <div className="gauge-grid">
        {loading ? [1,2,3,4].map(i => (
          <div key={i} className="gauge-card">
            <div className="gauge-label">Line {['A','B','C','D'][i-1]}</div>
            <div className="gauge-val" style={{color:'var(--muted)'}}>…</div>
          </div>
        )) : summary.map(line => (
          <div key={line.line_code} className="gauge-card">
            <div className="gauge-label">{line.line_name}</div>
            <div className="gauge-val" style={{color: achievColor(line.achievement_pct)}}>
              {line.achievement_pct ?? 0}%
            </div>
            <div style={{fontSize:'11px',color:'var(--muted)',marginBottom:'4px'}}>
              {Number(line.units_today).toLocaleString()} / {Number(line.daily_target).toLocaleString()} units
            </div>
            <div className="gauge-bar">
              <div className="gauge-fill"
                style={{width:`${Math.min(line.achievement_pct ?? 0, 100)}%`,
                  background: achievColor(line.achievement_pct)}}/>
            </div>
            <div style={{fontSize:'10px',color:'var(--muted)',marginTop:'6px'}}>
              {line.active_orders} active order{line.active_orders !== 1 ? 's' : ''}
            </div>
          </div>
        ))}
      </div>

      {/* ── Today's Assignments ── */}
      <div className="card" style={{marginBottom:'16px'}}>
        <div className="card-title">📋 Today's Production Assignments</div>
        {loading ? (
          <div style={{color:'var(--muted)',fontSize:'12px',padding:'12px 0'}}>Loading…</div>
        ) : assignments.length === 0 ? (
          <div style={{color:'var(--muted)',fontSize:'12px',padding:'12px 0'}}>
            আজকে কোনো assignment নেই। নিচে assign করো।
          </div>
        ) : (
          <div style={{overflowX:'auto'}}>
            <table>
              <thead>
                <tr>
                  <th>Order</th><th>Customer</th><th>Product</th>
                  <th>Line</th><th>Shift</th><th>Progress</th>
                  <th>Units Done</th><th style={{textAlign:'center'}}>Update</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map(a => {
                  const edit = progressEdit[a.id] || {}
                  return (
                    <tr key={a.id}>
                      <td style={{fontFamily:'var(--font-mono)',color:'var(--cyan)'}}>
                        {a.orders?.order_no}
                      </td>
                      <td>{a.orders?.customer_name}</td>
                      <td>{a.orders?.product_name}</td>
                      <td>
                        <span className="pill pill-blue">
                          Line {a.production_lines?.code}
                        </span>
                      </td>
                      <td style={{color:'var(--muted2)',fontSize:'11px'}}>{a.shift}</td>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                          <div style={{flex:1,height:'4px',background:'var(--bg4)',borderRadius:'2px',minWidth:'60px'}}>
                            <div style={{height:'100%',borderRadius:'2px',
                              width:`${a.progress}%`,background:'var(--cyan)'}}/>
                          </div>
                          <span style={{fontSize:'11px',fontFamily:'var(--font-mono)',
                            color: a.progress===100 ? 'var(--green)' : 'var(--muted2)'}}>
                            {a.progress}%
                          </span>
                        </div>
                      </td>
                      <td style={{fontFamily:'var(--font-mono)'}}>
                        {Number(a.units_produced).toLocaleString()}
                      </td>
                      <td>
                        <div style={{display:'flex',gap:'4px',alignItems:'center',justifyContent:'center'}}>
                          <input type="number" placeholder="%" min="0" max="100"
                            value={edit.progress ?? ''}
                            onChange={e => setProgressEdit(p=>({...p,[a.id]:{...p[a.id],progress:e.target.value}}))}
                            style={{width:'52px',background:'var(--bg3)',border:'1px solid var(--border2)',
                              borderRadius:'6px',padding:'4px 6px',color:'var(--text)',fontSize:'11px',outline:'none'}}/>
                          <input type="number" placeholder="units" min="0"
                            value={edit.units_produced ?? ''}
                            onChange={e => setProgressEdit(p=>({...p,[a.id]:{...p[a.id],units_produced:e.target.value}}))}
                            style={{width:'64px',background:'var(--bg3)',border:'1px solid var(--border2)',
                              borderRadius:'6px',padding:'4px 6px',color:'var(--text)',fontSize:'11px',outline:'none'}}/>
                          <button onClick={() => handleProgressUpdate(a.id)}
                            style={{background:'var(--bg3)',border:'1px solid var(--cyan)',color:'var(--cyan)',
                              borderRadius:'6px',padding:'4px 8px',fontSize:'11px',cursor:'pointer',fontFamily:'var(--font-body)'}}>
                            Save
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Controls Panel ── */}
      <div className="card">
        {/* Set Daily Targets */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px'}}>
          <div className="card-title" style={{margin:0}}>⚙️ Set Daily Targets & Assign Orders</div>
          <button onClick={handleSaveTargets} disabled={savingTargets}
            style={{background:'var(--cyan)',color:'#0d0f14',border:'none',borderRadius:'8px',
              padding:'7px 16px',fontSize:'12px',fontWeight:600,cursor:'pointer',fontFamily:'var(--font-body)',
              opacity: savingTargets ? 0.7 : 1}}>
            {savingTargets ? 'Saving…' : 'Save Targets'}
          </button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr',gap:'12px',marginBottom:'20px'}}>
          {['A','B','C','D'].map(code => (
            <div key={code}>
              <label className="form-label">Line {code} Daily Target (units)</label>
              <input className="form-input" type="number" min="0"
                value={targets[code] || ''}
                onChange={e => setTargets(t => ({...t, [code]: e.target.value}))}/>
            </div>
          ))}
        </div>

        {/* Assign Order to Line */}
        <div style={{borderTop:'1px solid var(--border)',paddingTop:'14px'}}>
          <div className="card-title" style={{marginBottom:'10px'}}>Assign Order to Line</div>
          <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr auto',gap:'10px',alignItems:'end'}}>
            <div>
              <label className="form-label">Order ID</label>
              <select className="form-input" value={assignOrder}
                onChange={e => setAssignOrder(e.target.value)}>
                <option value="">Select order…</option>
                {openOrders.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.order_no} — {o.customer_name} ({Number(o.quantity).toLocaleString()} pcs)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Assign to Line</label>
              <select className="form-input" value={assignLine}
                onChange={e => setAssignLine(e.target.value)}>
                {lines.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Shift</label>
              <select className="form-input" value={assignShift}
                onChange={e => setAssignShift(e.target.value)}>
                {SHIFTS.map(s => <option key={s} value={s}>{SHIFT_LABELS[s]}</option>)}
              </select>
            </div>
            <button onClick={handleAssign} disabled={assigning}
              style={{background:'var(--bg3)',border:'1px solid var(--cyan)',color:'var(--cyan)',
                borderRadius:'8px',padding:'9px 14px',fontSize:'12px',cursor:'pointer',
                fontFamily:'var(--font-body)',whiteSpace:'nowrap',opacity:assigning?0.7:1}}>
              {assigning ? 'Assigning…' : 'Assign →'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Toast ── */}
      <div style={{position:'fixed',bottom:'24px',right:'24px',zIndex:2000,
        background:'var(--bg3)',border:'1px solid var(--border2)',borderRadius:'10px',
        padding:'12px 18px',fontSize:'13px',color:'var(--text)',boxShadow:'0 8px 24px #00000060',
        display:'flex',alignItems:'center',gap:'10px',
        transition:'all .3s',
        transform: toast.show ? 'translateY(0)' : 'translateY(80px)',
        opacity: toast.show ? 1 : 0,
        pointerEvents:'none'}}>
        <span>{toast.icon}</span><span>{toast.msg}</span>
      </div>
    </div>
  )
}




