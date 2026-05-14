// src/pages/Orders.jsx
import { useEffect, useState, useCallback } from 'react'
import {
  fetchOrders,
  fetchOrderSummary,
  createOrder,
  updateOrder,
  deleteOrder,
} from '../lib/ordersApi'

// ── helpers ────────────────────────────────────────────────────
const STATUSES = ['Pending', 'In Prog', 'Complete', 'Delayed']
const PRIORITIES = ['Normal', 'High', 'Urgent']
const LINES = ['A', 'B', 'C', 'D']

const pillClass = {
  Pending:  'pill pill-amber',
  'In Prog':'pill pill-blue',
  Complete: 'pill pill-green',
  Delayed:  'pill pill-red',
  Normal:   'pill pill-cyan',
  High:     'pill pill-amber',
  Urgent:   'pill pill-red',
}

const EMPTY_FORM = {
  customer_name: '', product_name: '', quantity: '',
  due_date: '', line: 'A', status: 'Pending', priority: 'Normal', notes: '',
}

export default function Orders() {
  // ── state ────────────────────────────────────────────────────
  const [orders,   setOrders]   = useState([])
  const [summary,  setSummary]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterLine,   setFilterLine]   = useState('')

  // modal
  const [modalOpen,  setModalOpen]  = useState(false)
  const [editId,     setEditId]     = useState(null)
  const [form,       setForm]       = useState(EMPTY_FORM)
  const [formError,  setFormError]  = useState('')
  const [saving,     setSaving]     = useState(false)

  // delete modal
  const [deleteId,   setDeleteId]   = useState(null)
  const [deleting,   setDeleting]   = useState(false)

  // toast
  const [toast, setToast] = useState({ show: false, icon: '', msg: '' })

  // ── data loading ─────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [rows, sum] = await Promise.all([
        fetchOrders({ status: filterStatus, search }),
        fetchOrderSummary(),
      ])
      setOrders(rows)
      setSummary(sum)
    } catch (e) {
      showToast('⚠️', e.message)
    } finally {
      setLoading(false)
    }
  }, [filterStatus, search])

  useEffect(() => { loadAll() }, [loadAll])

  // ── toast helper ─────────────────────────────────────────────
  function showToast(icon, msg) {
    setToast({ show: true, icon, msg })
    setTimeout(() => setToast(t => ({ ...t, show: false })), 3000)
  }

  // ── form helpers ─────────────────────────────────────────────
  function openAdd() {
    setForm(EMPTY_FORM); setEditId(null); setFormError(''); setModalOpen(true)
  }
  function openEdit(order) {
    setForm({
      customer_name: order.customer_name,
      product_name:  order.product_name,
      quantity:      order.quantity,
      due_date:      order.due_date,
      line:          'A',
      status:        order.status,
      priority:      order.priority,
      notes:         order.notes || '',
    })
    setEditId(order.id); setFormError(''); setModalOpen(true)
  }
  function closeModal() { setModalOpen(false); setEditId(null); setForm(EMPTY_FORM) }

  async function saveOrder() {
    if (!form.customer_name || !form.product_name || !form.quantity || !form.due_date) {
      setFormError('Customer, Product, Quantity আর Due Date দিতে হবে।'); return
    }
    setSaving(true); setFormError('')
    try {
      if (editId) {
        await updateOrder(editId, {
          customer_name: form.customer_name,
          product_name:  form.product_name,
          quantity:      parseInt(form.quantity),
          due_date:      form.due_date,
          status:        form.status,
          priority:      form.priority,
          notes:         form.notes || null,
        })
        showToast('✏️', 'Order updated successfully')
      } else {
        await createOrder(form)
        showToast('✅', 'New order created!')
      }
      closeModal(); loadAll()
    } catch (e) {
      setFormError(e.message)
    } finally {
      setSaving(false)
    }
  }

  // ── delete helpers ───────────────────────────────────────────
  async function confirmDelete() {
    setDeleting(true)
    try {
      await deleteOrder(deleteId)
      showToast('🗑', 'Order deleted')
      setDeleteId(null); loadAll()
    } catch (e) {
      showToast('⚠️', e.message)
    } finally {
      setDeleting(false)
    }
  }

  // ── client-side line filter (line not stored in orders) ──────
  const displayed = filterLine
    ? orders // no line column in orders — filter on assignments later
    : orders

  // ── render ───────────────────────────────────────────────────
  return (
    <div className="section">

      {/* ── KPI Cards ── */}
      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Open Orders</div>
          <div className="kpi-value" style={{color:'var(--amber)'}}>
            {summary ? Number(summary.pending) + Number(summary.in_progress) : '…'}
          </div>
          <div className="kpi-sub neutral">{summary ? `${summary.pending} pending` : ''}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Completed</div>
          <div className="kpi-value" style={{color:'var(--green)'}}>
            {summary ? summary.completed : '…'}
          </div>
          <div className="kpi-sub up">{summary ? `of ${summary.total_orders} total` : ''}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Delayed Orders</div>
          <div className="kpi-value" style={{color:'var(--red)'}}>
            {summary ? summary.delayed : '…'}
          </div>
          <div className="kpi-sub down">Needs attention</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">On-Time Rate</div>
          <div className="kpi-value" style={{color:'var(--cyan)'}}>
            {summary ? `${summary.on_time_rate_pct}%` : '…'}
          </div>
          <div className="kpi-sub up">↑ completion rate</div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'14px',flexWrap:'wrap'}}>
        <div style={{position:'relative',flex:1,minWidth:'180px'}}>
          <input
            type="text" placeholder="Search order, customer, product…"
            value={search} onChange={e => setSearch(e.target.value)}
            style={{width:'100%',background:'var(--bg2)',border:'1px solid var(--border2)',borderRadius:'8px',
              padding:'8px 12px 8px 32px',color:'var(--text)',fontSize:'12px',fontFamily:'var(--font-body)',outline:'none'}}
          />
          <svg style={{position:'absolute',left:'10px',top:'50%',transform:'translateY(-50%)',opacity:.4}}
            width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="white" strokeWidth="1.5"/>
            <line x1="11" y1="11" x2="15" y2="15" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          style={{background:'var(--bg2)',border:'1px solid var(--border2)',borderRadius:'8px',
            padding:'8px 10px',color:'var(--muted2)',fontSize:'12px',fontFamily:'var(--font-body)',outline:'none',cursor:'pointer'}}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterLine} onChange={e => setFilterLine(e.target.value)}
          style={{background:'var(--bg2)',border:'1px solid var(--border2)',borderRadius:'8px',
            padding:'8px 10px',color:'var(--muted2)',fontSize:'12px',fontFamily:'var(--font-body)',outline:'none',cursor:'pointer'}}>
          <option value="">All Lines</option>
          {LINES.map(l => <option key={l} value={l}>Line {l}</option>)}
        </select>
        <button onClick={openAdd}
          style={{background:'var(--cyan)',color:'#0d0f14',border:'none',borderRadius:'8px',
            padding:'8px 16px',fontSize:'12px',fontWeight:600,fontFamily:'var(--font-body)',
            cursor:'pointer',display:'flex',alignItems:'center',gap:'6px',whiteSpace:'nowrap'}}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <line x1="6" y1="1" x2="6" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="1" y1="6" x2="11" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Add Order
        </button>
      </div>

      {/* ── Orders Table ── */}
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:'14px 16px 10px',borderBottom:'1px solid var(--border)',
          display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <span className="card-title" style={{margin:0}}>Order Queue</span>
          <span style={{fontSize:'11px',color:'var(--muted)'}}>
            {loading ? 'Loading…' : `${displayed.length} orders`}
          </span>
        </div>
        <div style={{overflowX:'auto'}}>
          <table>
            <thead>
              <tr>
                <th>Order ID</th><th>Customer</th><th>Product</th>
                <th>Qty</th><th>Due Date</th><th>Status</th>
                <th>Priority</th><th style={{textAlign:'center'}}>Actions</th>
              </tr>



            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{textAlign:'center',padding:'32px',color:'var(--muted)'}}>
                  Loading orders…
                </td></tr>
              ) : displayed.length === 0 ? (
                <tr><td colSpan={8} style={{textAlign:'center',padding:'32px',color:'var(--muted)'}}>
                  No orders found
                </td></tr>
              ) : displayed.map(order => (
                <tr key={order.id}>
                  <td style={{fontFamily:'var(--font-mono)',color:'var(--cyan)'}}>{order.order_no}</td>
                  <td>{order.customer_name}</td>
                  <td>{order.product_name}</td>
                  <td style={{fontFamily:'var(--font-mono)'}}>{Number(order.quantity).toLocaleString()}</td>
                  <td style={{fontFamily:'var(--font-mono)',color:'var(--muted2)'}}>{order.due_date}</td>
                  <td><span className={pillClass[order.status] || 'pill'}>{order.status}</span></td>
                  <td><span className={pillClass[order.priority] || 'pill'}>{order.priority}</span></td>
                  <td style={{textAlign:'center',display:'flex',gap:'6px',justifyContent:'center'}}>
                    <button className="action-btn" onClick={() => openEdit(order)}>Edit</button>
                    <button className="action-btn del" onClick={() => setDeleteId(order.id)}>Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Add/Edit Modal ── */}
      {modalOpen && (
        <div style={{display:'flex',position:'fixed',inset:0,zIndex:1000,
          background:'#00000088',backdropFilter:'blur(4px)',
          alignItems:'center',justifyContent:'center'}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border2)',
            borderRadius:'14px',width:'520px',maxWidth:'95vw',maxHeight:'90vh',
            overflowY:'auto',boxShadow:'0 20px 60px #00000060'}}>
            <div style={{padding:'18px 20px',borderBottom:'1px solid var(--border)',
              display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <span style={{fontFamily:'var(--font-head)',fontSize:'18px',letterSpacing:'1px'}}>
                {editId ? 'EDIT ORDER' : 'NEW ORDER'}
              </span>
              <button onClick={closeModal}
                style={{background:'var(--bg3)',border:'1px solid var(--border)',
                  borderRadius:'6px',color:'var(--muted2)',cursor:'pointer',padding:'4px 10px',fontSize:'13px'}}>✕</button>
            </div>
            <div style={{padding:'20px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
              {/* Customer */}
              <div style={{gridColumn:'1/-1'}}>
                <label className="form-label">Customer Name *</label>
                <input className="form-input" type="text" placeholder="e.g. Apex Garments"
                  value={form.customer_name} onChange={e => setForm(f=>({...f,customer_name:e.target.value}))}/>
              </div>
              {/* Product */}
              <div>
                <label className="form-label">Product Type *</label>
                <input className="form-input" type="text" placeholder="e.g. Jersey Knit L"
                  value={form.product_name} onChange={e => setForm(f=>({...f,product_name:e.target.value}))}/>
              </div>
              {/* Qty */}
              <div>
                <label className="form-label">Quantity (pcs) *</label>
                <input className="form-input" type="number" placeholder="e.g. 2400" min="1"
                  value={form.quantity} onChange={e => setForm(f=>({...f,quantity:e.target.value}))}/>
              </div>
              {/* Due date */}
              <div>
                <label className="form-label">Due Date *</label>
                <input className="form-input" type="date"
                  value={form.due_date} onChange={e => setForm(f=>({...f,due_date:e.target.value}))}/>
              </div>
              {/* Status */}
              <div>
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status}
                  onChange={e => setForm(f=>({...f,status:e.target.value}))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {/* Priority */}
              <div>
                <label className="form-label">Priority</label>
                <select className="form-input" value={form.priority}
                  onChange={e => setForm(f=>({...f,priority:e.target.value}))}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              {/* Notes */}
              <div style={{gridColumn:'1/-1'}}>
                <label className="form-label">Notes (optional)</label>
                <input className="form-input" type="text" placeholder="Any remarks…"
                  value={form.notes} onChange={e => setForm(f=>({...f,notes:e.target.value}))}/>
              </div>
            </div>
            {formError && (
              <div style={{margin:'0 20px',padding:'10px 12px',background:'#ff4d6d18',
                border:'1px solid #ff4d6d40',borderRadius:'8px',color:'var(--red)',fontSize:'12px'}}>
                {formError}
              </div>
            )}
            <div style={{padding:'16px 20px',borderTop:'1px solid var(--border)',
              display:'flex',gap:'10px',justifyContent:'flex-end'}}>
              <button onClick={closeModal}
                style={{background:'var(--bg3)',border:'1px solid var(--border2)',borderRadius:'8px',
                  padding:'8px 18px',color:'var(--muted2)',fontSize:'13px',cursor:'pointer',fontFamily:'var(--font-body)'}}>
                Cancel
              </button>
              <button onClick={saveOrder} disabled={saving}
                style={{background:'var(--cyan)',color:'#0d0f14',border:'none',borderRadius:'8px',
                  padding:'8px 20px',fontSize:'13px',fontWeight:600,cursor:'pointer',fontFamily:'var(--font-body)',
                  opacity: saving ? 0.7 : 1}}>
                {saving ? 'Saving…' : editId ? 'Update Order' : 'Save Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteId && (
        <div style={{display:'flex',position:'fixed',inset:0,zIndex:1001,
          background:'#00000099',backdropFilter:'blur(4px)',
          alignItems:'center',justifyContent:'center'}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border2)',
            borderRadius:'14px',width:'380px',maxWidth:'95vw',padding:'24px',
            textAlign:'center',boxShadow:'0 20px 60px #00000060'}}>
            <div style={{width:'48px',height:'48px',background:'#ff4d6d18',
              border:'1px solid #ff4d6d40',borderRadius:'50%',display:'flex',
              alignItems:'center',justifyContent:'center',margin:'0 auto 14px',fontSize:'22px'}}>🗑</div>
            <div style={{fontFamily:'var(--font-head)',fontSize:'18px',marginBottom:'8px'}}>DELETE ORDER</div>
            <div style={{fontSize:'12px',color:'var(--muted)',marginBottom:'20px'}}>
              This action cannot be undone.
            </div>
            <div style={{display:'flex',gap:'10px',justifyContent:'center'}}>
              <button onClick={() => setDeleteId(null)}
                style={{background:'var(--bg3)',border:'1px solid var(--border2)',borderRadius:'8px',
                  padding:'8px 20px',color:'var(--muted2)',fontSize:'13px',cursor:'pointer',fontFamily:'var(--font-body)'}}>
                Cancel
              </button>
              <button onClick={confirmDelete} disabled={deleting}
                style={{background:'var(--red)',color:'white',border:'none',borderRadius:'8px',
                  padding:'8px 20px',fontSize:'13px',fontWeight:600,cursor:'pointer',fontFamily:'var(--font-body)'}}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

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
