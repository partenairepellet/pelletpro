import db from '../config/database.js'
import { generateQuoteNumber, generateInvoiceNumber } from '../utils/codeGenerator.js'
import { tva } from '../utils/tva.js'

export async function list(req, res, next) {
  try {
    const { status, client_id, page = 1, limit = 20 } = req.query
    let where = [], params = [], i = 1
    if (status) { where.push(`q.status = $${i++}`); params.push(status) }
    if (client_id) { where.push(`q.client_id = $${i++}`); params.push(client_id) }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const offset = (parseInt(page) - 1) * parseInt(limit)
    const countRes = await db.query(`SELECT COUNT(*) FROM quotes q ${w}`, params)
    const rows = await db.query(
      `SELECT q.*, c.first_name, c.last_name, c.company FROM quotes q LEFT JOIN clients c ON c.id = q.client_id
       ${w} ORDER BY q.created_at DESC LIMIT $${i} OFFSET $${i+1}`,
      [...params, parseInt(limit), offset]
    )
    res.json({ data: rows.rows, total: parseInt(countRes.rows[0].count) })
  } catch (err) { next(err) }
}

export async function getOne(req, res, next) {
  try {
    const q = await db.query(
      `SELECT q.*, c.first_name, c.last_name, c.company, c.email as client_email, c.address_line1, c.zip_code, c.city
       FROM quotes q LEFT JOIN clients c ON c.id = q.client_id WHERE q.id = $1`,
      [req.params.id]
    )
    if (!q.rows[0]) return res.status(404).json({ error: 'Devis non trouvé' })
    const lines = await db.query('SELECT * FROM quote_lines WHERE quote_id = $1 ORDER BY sort_order', [req.params.id])
    res.json({ ...q.rows[0], lines: lines.rows })
  } catch (err) { next(err) }
}

export async function create(req, res, next) {
  try {
    const { client_id, valid_until, discount_pct, notes, lines } = req.body
    const number = await generateQuoteNumber()
    let total_ht = 0, total_tva = 0
    const processedLines = (lines || []).map((l, idx) => {
      const line_ht = +(l.quantity * l.unit_price_ht).toFixed(2)
      total_ht += line_ht; total_tva += tva.montantTva(line_ht, l.tva_rate)
      return { ...l, total_ht: line_ht, sort_order: idx }
    })
    const disc = parseFloat(discount_pct) || 0
    if (disc > 0) { total_ht = +(total_ht * (1 - disc / 100)).toFixed(2); total_tva = +(total_tva * (1 - disc / 100)).toFixed(2) }
    const total_ttc = +(total_ht + total_tva).toFixed(2)

    const result = await db.query(
      `INSERT INTO quotes (number,client_id,user_id,valid_until,total_ht,total_tva,total_ttc,discount_pct,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [number, client_id, req.user.id, valid_until, total_ht, total_tva, total_ttc, disc, notes]
    )
    const quote = result.rows[0]
    for (const l of processedLines) {
      await db.query(
        `INSERT INTO quote_lines (quote_id,product_id,sku,title,quantity,unit_price_ht,tva_rate,total_ht,sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [quote.id, l.product_id, l.sku, l.title, l.quantity, l.unit_price_ht, l.tva_rate, l.total_ht, l.sort_order]
      )
    }
    res.status(201).json(quote)
  } catch (err) { next(err) }
}

export async function updateStatus(req, res, next) {
  try {
    const { id } = req.params
    const { status } = req.body
    const validStatuses = ['draft', 'sent', 'accepted', 'refused', 'expired']
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Statut invalide' })
    const result = await db.query('UPDATE quotes SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING *', [status, id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Devis non trouvé' })
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function convertToInvoice(req, res, next) {
  try {
    const { id } = req.params
    const q = await db.query('SELECT * FROM quotes WHERE id = $1', [id])
    if (!q.rows[0]) return res.status(404).json({ error: 'Devis non trouvé' })
    const quote = q.rows[0]
    if (quote.converted_to_invoice_id) return res.status(400).json({ error: 'Devis déjà converti' })

    const lines = await db.query('SELECT * FROM quote_lines WHERE quote_id = $1 ORDER BY sort_order', [id])
    const number = await generateInvoiceNumber()
    const invResult = await db.query(
      `INSERT INTO invoices (number,client_id,user_id,total_ht,total_tva,total_ttc,discount_pct,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [number, quote.client_id, req.user.id, quote.total_ht, quote.total_tva, quote.total_ttc, quote.discount_pct, quote.notes]
    )
    const invoice = invResult.rows[0]
    for (const l of lines.rows) {
      await db.query(
        `INSERT INTO invoice_lines (invoice_id,product_id,sku,title,quantity,unit_price_ht,tva_rate,total_ht,sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [invoice.id, l.product_id, l.sku, l.title, l.quantity, l.unit_price_ht, l.tva_rate, l.total_ht, l.sort_order]
      )
    }
    await db.query(
      `UPDATE quotes SET status='accepted', converted_to_invoice_id=$1, updated_at=NOW() WHERE id=$2`,
      [invoice.id, id]
    )
    res.json({ invoice_id: invoice.id, invoice_number: invoice.number })
  } catch (err) { next(err) }
}
