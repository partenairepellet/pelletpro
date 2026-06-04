import db from '../config/database.js'

export function generateClientCode(lastName, id) {
  const clean = lastName.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 8)
  const padded = String(id).padStart(4, '0')
  return `CLI-${clean}-${padded}`
}

export async function generateInvoiceNumber() {
  const year = new Date().getFullYear()
  const result = await db.query(
    `SELECT COUNT(*) FROM invoices WHERE EXTRACT(YEAR FROM created_at) = $1`, [year]
  )
  const n = parseInt(result.rows[0].count) + 1
  return `FAC-${year}-${String(n).padStart(4, '0')}`
}

export async function generateQuoteNumber() {
  const year = new Date().getFullYear()
  const result = await db.query(
    `SELECT COUNT(*) FROM quotes WHERE EXTRACT(YEAR FROM created_at) = $1`, [year]
  )
  const n = parseInt(result.rows[0].count) + 1
  return `DEV-${year}-${String(n).padStart(4, '0')}`
}
