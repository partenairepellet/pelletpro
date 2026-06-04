import db from '../config/database.js'
import { generateInvoiceNumber } from '../utils/codeGenerator.js'
import { tva } from '../utils/tva.js'
import { generateInvoicePdf } from '../services/pdf.service.js'

export async function list(req, res, next) {
  try {
    const { status, client_id, page = 1, limit = 20 } = req.query
    let where = []
    let params = []
    let i = 1
    if (status) { where.push(`i.status = $${i++}`); params.push(status) }
    if (client_id) { where.push(`i.client_id = $${i++}`); params.push(client_id) }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const offset = (parseInt(page) - 1) * parseInt(limit)
    const countRes = await db.query(`SELECT COUNT(*) FROM invoices i ${w}`, params)
    const rows = await db.query(
      `SELECT i.*, c.first_name, c.last_name, c.company, c.code as client_code
       FROM invoices i LEFT JOIN clients c ON c.id = i.client_id
       ${w} ORDER BY i.created_at DESC LIMIT $${i} OFFSET $${i+1}`,
      [...params, parseInt(limit), offset]
    )
    res.json({ data: rows.rows, total: parseInt(countRes.rows[0].count) })
  } catch (err) { next(err) }
}

export async function getOne(req, res, next) {
  try {
    const inv = await db.query(
      `SELECT i.*, c.first_name, c.last_name, c.company, c.email as client_email, c.address_line1, c.address_line2, c.zip_code, c.city, c.country
       FROM invoices i LEFT JOIN clients c ON c.id = i.client_id WHERE i.id = $1`,
      [req.params.id]
    )
    if (!inv.rows[0]) return res.status(404).json({ error: 'Facture non trouvée' })
    const lines = await db.query('SELECT * FROM invoice_lines WHERE invoice_id = $1 ORDER BY sort_order', [req.params.id])
    res.json({ ...inv.rows[0], lines: lines.rows })
  } catch (err) { next(err) }
}

export async function create(req, res, next) {
  try {
    const { client_id, due_date, discount_pct, notes, lines } = req.body
    const number = await generateInvoiceNumber()

    let total_ht = 0, total_tva = 0
    const processedLines = (lines || []).map((l, idx) => {
      const line_ht = +(l.quantity * l.unit_price_ht).toFixed(2)
      const line_tva = tva.montantTva(line_ht, l.tva_rate)
      total_ht += line_ht
      total_tva += line_tva
      return { ...l, total_ht: line_ht, sort_order: idx }
    })

    const disc = parseFloat(discount_pct) || 0
    if (disc > 0) {
      total_ht = +(total_ht * (1 - disc / 100)).toFixed(2)
      total_tva = +(total_tva * (1 - disc / 100)).toFixed(2)
    }
    const total_ttc = +(total_ht + total_tva).toFixed(2)

    const result = await db.query(
      `INSERT INTO invoices (number,client_id,user_id,due_date,total_ht,total_tva,total_ttc,discount_pct,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [number, client_id, req.user.id, due_date, total_ht, total_tva, total_ttc, disc, notes]
    )
    const invoice = result.rows[0]

    for (const l of processedLines) {
      await db.query(
        `INSERT INTO invoice_lines (invoice_id,product_id,sku,title,quantity,unit_price_ht,tva_rate,total_ht,sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [invoice.id, l.product_id, l.sku, l.title, l.quantity, l.unit_price_ht, l.tva_rate, l.total_ht, l.sort_order]
      )
    }
    res.status(201).json(invoice)
  } catch (err) { next(err) }
}

export async function update(req, res, next) {
  try {
    const { id } = req.params
    const inv = await db.query('SELECT status FROM invoices WHERE id = $1', [id])
    if (!inv.rows[0]) return res.status(404).json({ error: 'Facture non trouvée' })
    if (inv.rows[0].status !== 'draft') return res.status(400).json({ error: 'Seules les factures brouillon peuvent être modifiées' })

    const { client_id, due_date, discount_pct, notes, lines } = req.body
    let total_ht = 0, total_tva = 0
    const processedLines = (lines || []).map((l, idx) => {
      const line_ht = +(l.quantity * l.unit_price_ht).toFixed(2)
      const line_tva = tva.montantTva(line_ht, l.tva_rate)
      total_ht += line_ht; total_tva += line_tva
      return { ...l, total_ht: line_ht, sort_order: idx }
    })
    const disc = parseFloat(discount_pct) || 0
    if (disc > 0) { total_ht = +(total_ht * (1 - disc / 100)).toFixed(2); total_tva = +(total_tva * (1 - disc / 100)).toFixed(2) }
    const total_ttc = +(total_ht + total_tva).toFixed(2)

    await db.query(
      `UPDATE invoices SET client_id=$1,due_date=$2,total_ht=$3,total_tva=$4,total_ttc=$5,discount_pct=$6,notes=$7,updated_at=NOW() WHERE id=$8`,
      [client_id, due_date, total_ht, total_tva, total_ttc, disc, notes, id]
    )
    await db.query('DELETE FROM invoice_lines WHERE invoice_id = $1', [id])
    for (const l of processedLines) {
      await db.query(
        `INSERT INTO invoice_lines (invoice_id,product_id,sku,title,quantity,unit_price_ht,tva_rate,total_ht,sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id, l.product_id, l.sku, l.title, l.quantity, l.unit_price_ht, l.tva_rate, l.total_ht, l.sort_order]
      )
    }
    res.json({ message: 'Facture mise à jour' })
  } catch (err) { next(err) }
}

export async function updateStatus(req, res, next) {
  try {
    const { id } = req.params
    const { status } = req.body
    const validStatuses = ['draft', 'sent', 'paid', 'overdue', 'cancelled']
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Statut invalide' })

    const sent_at = status === 'sent' ? new Date() : null
    const paid_at = status === 'paid' ? new Date() : null

    const result = await db.query(
      `UPDATE invoices SET status=$1,
        sent_at = CASE WHEN $2::timestamptz IS NOT NULL THEN $2::timestamptz ELSE sent_at END,
        paid_at = CASE WHEN $3::timestamptz IS NOT NULL THEN $3::timestamptz ELSE paid_at END,
        updated_at = NOW()
       WHERE id=$4 RETURNING *`,
      [status, sent_at, paid_at, id]
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'Facture non trouvée' })

    if (status === 'paid') {
      try { await onInvoicePaid(id, result.rows[0].client_id) } catch (e) { console.error('onInvoicePaid error:', e) }
    }
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function getPdf(req, res, next) {
  try {
    const inv = await db.query(
      `SELECT i.*, c.first_name, c.last_name, c.company, c.code, c.email as client_email,
              c.phone, c.address_line1, c.address_line2, c.zip_code, c.city as city_client, c.country
       FROM invoices i LEFT JOIN clients c ON c.id = i.client_id WHERE i.id = $1`,
      [req.params.id]
    )
    if (!inv.rows[0]) return res.status(404).json({ error: 'Facture non trouvée' })
    const lines = await db.query('SELECT * FROM invoice_lines WHERE invoice_id = $1 ORDER BY sort_order', [req.params.id])
    const data = { ...inv.rows[0], lines: lines.rows }
    const pdf = await generateInvoicePdf(data)
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Facture-${inv.rows[0].number}.pdf"`,
      'Content-Length': pdf.length,
    })
    res.send(pdf)
  } catch (err) { next(err) }
}

async function onInvoicePaid(invoiceId, clientId) {
  const lines = await db.query('SELECT * FROM invoice_lines WHERE invoice_id = $1', [invoiceId])
  for (const l of lines.rows) {
    if (l.product_id) {
      await db.query(
        `UPDATE products SET stock = stock - $1, total_sold = total_sold + $2, updated_at = NOW() WHERE id = $3`,
        [l.quantity, l.quantity, l.product_id]
      )
    }
  }
  await db.query(
    `UPDATE clients SET total_revenue = (
      SELECT COALESCE(SUM(total_ttc), 0) FROM invoices WHERE client_id = clients.id AND status = 'paid'
    ) WHERE id = $1`,
    [clientId]
  )
}

export async function remove(req, res, next) {
  try {
    const inv = await db.query('SELECT status FROM invoices WHERE id = $1', [req.params.id])
    if (!inv.rows[0]) return res.status(404).json({ error: 'Facture non trouvée' })
    if (inv.rows[0].status !== 'draft') return res.status(400).json({ error: 'Seules les brouillons peuvent être supprimés' })
    await db.query('DELETE FROM invoices WHERE id = $1', [req.params.id])
    res.json({ message: 'Facture supprimée' })
  } catch (err) { next(err) }
}
