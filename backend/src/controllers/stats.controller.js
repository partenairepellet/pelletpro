import db from '../config/database.js'

export async function dashboard(req, res, next) {
  try {
    const [clients, invoices, ca_month, ca_year, pending_quotes] = await Promise.all([
      db.query(`SELECT COUNT(*) FROM clients WHERE status = 'active'`),
      db.query(`SELECT COUNT(*) FROM invoices WHERE status NOT IN ('cancelled')`),
      db.query(`SELECT COALESCE(SUM(total_ttc),0) as val FROM invoices WHERE status='paid' AND DATE_TRUNC('month', paid_at) = DATE_TRUNC('month', NOW())`),
      db.query(`SELECT COALESCE(SUM(total_ttc),0) as val FROM invoices WHERE status='paid' AND EXTRACT(YEAR FROM paid_at) = EXTRACT(YEAR FROM NOW())`),
      db.query(`SELECT COUNT(*) FROM quotes WHERE status IN ('draft','sent')`),
    ])
    res.json({
      clients_count: parseInt(clients.rows[0].count),
      invoices_count: parseInt(invoices.rows[0].count),
      ca_month: parseFloat(ca_month.rows[0].val),
      ca_year: parseFloat(ca_year.rows[0].val),
      pending_quotes: parseInt(pending_quotes.rows[0].count),
    })
  } catch (err) { next(err) }
}

export async function sales(req, res, next) {
  try {
    const days = parseInt(req.query.days) || 30
    const result = await db.query(`
      SELECT DATE(paid_at) as date, COALESCE(SUM(total_ttc),0) as ca
      FROM invoices WHERE status='paid' AND paid_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(paid_at) ORDER BY date
    `)
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function topProducts(req, res, next) {
  try {
    const result = await db.query(`
      SELECT p.sku, p.title, SUM(il.quantity) as qty_sold, SUM(il.total_ht) as revenue
      FROM invoice_lines il
      JOIN products p ON p.id = il.product_id
      JOIN invoices i ON i.id = il.invoice_id AND i.status = 'paid'
      GROUP BY p.id, p.sku, p.title ORDER BY qty_sold DESC LIMIT 10
    `)
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function newClients(req, res, next) {
  try {
    const result = await db.query(`
      SELECT DATE_TRUNC('week', created_at) as week, COUNT(*) as count
      FROM clients WHERE created_at >= NOW() - INTERVAL '3 months'
      GROUP BY week ORDER BY week
    `)
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function revenue(req, res, next) {
  try {
    const result = await db.query(`
      SELECT TO_CHAR(DATE_TRUNC('month', paid_at), 'YYYY-MM') as month, COALESCE(SUM(total_ttc),0) as ca
      FROM invoices WHERE status='paid' AND paid_at >= NOW() - INTERVAL '12 months'
      GROUP BY month ORDER BY month
    `)
    res.json(result.rows)
  } catch (err) { next(err) }
}
