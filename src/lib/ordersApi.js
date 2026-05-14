// src/lib/ordersApi.js
import { supabase } from './supabase'

// ── Fetch all orders (with optional filters) ──────────────────
export async function fetchOrders({ status = '', line = '', search = '' } = {}) {
  let query = supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  if (search) {
    query = query.or(
      `order_no.ilike.%${search}%,customer_name.ilike.%${search}%,product_name.ilike.%${search}%`
    )
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

// ── Fetch order KPI summary ───────────────────────────────────
export async function fetchOrderSummary() {
  const { data, error } = await supabase.from('order_summary').select('*').single()
  if (error) throw error
  return data
}

// ── Create new order ──────────────────────────────────────────
export async function createOrder({ customer_name, product_name, quantity, due_date, line, status, priority, notes }) {
  const { data, error } = await supabase
    .from('orders')
    .insert([{
      order_no: '',          // trigger will fill this
      customer_name,
      product_name,
      quantity: parseInt(quantity),
      due_date,
      status,
      priority,
      notes: notes || null,
    }])
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Update existing order ─────────────────────────────────────
export async function updateOrder(id, fields) {
  const { data, error } = await supabase
    .from('orders')
    .update(fields)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Delete order ──────────────────────────────────────────────
export async function deleteOrder(id) {
  const { error } = await supabase.from('orders').delete().eq('id', id)
  if (error) throw error
}