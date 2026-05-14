// src/lib/productionApi.js
import { supabase } from './supabase'

// ── Fetch all production lines ────────────────────────────────
export async function fetchLines() {
  const { data, error } = await supabase
    .from('production_lines')
    .select('*')
    .order('code')
  if (error) throw error
  return data
}

// ── Fetch today's line summary (view) ────────────────────────
export async function fetchLineDailySummary() {
  const { data, error } = await supabase
    .from('line_daily_summary')
    .select('*')
  if (error) throw error
  return data
}

// ── Update line daily target ──────────────────────────────────
export async function updateLineTarget(code, daily_target) {
  const { error } = await supabase
    .from('production_lines')
    .update({ daily_target: parseInt(daily_target) })
    .eq('code', code)
  if (error) throw error
}

// ── Fetch all assignments for today ──────────────────────────
export async function fetchTodayAssignments() {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('production_assignments')
    .select(`
      *,
      orders (order_no, customer_name, product_name, quantity, status),
      production_lines (name, code)
    `)
    .eq('assigned_date', today)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// ── Assign order to a line ────────────────────────────────────
export async function assignOrderToLine({ order_id, line_id, shift, assigned_by = 'Admin' }) {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('production_assignments')
    .insert([{
      order_id,
      line_id,
      shift,
      assigned_date: today,
      progress: 0,
      units_produced: 0,
      assigned_by,
    }])
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Update assignment progress ────────────────────────────────
export async function updateAssignmentProgress(id, { progress, units_produced }) {
  const { data, error } = await supabase
    .from('production_assignments')
    .update({ progress: parseInt(progress), units_produced: parseInt(units_produced) })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Fetch open (non-complete) orders for assign dropdown ──────
export async function fetchOpenOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('id, order_no, customer_name, product_name, quantity')
    .in('status', ['Pending', 'In Prog'])
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}