import db from '../config/database.js'
import { generateClientCode } from '../utils/codeGenerator.js'

export async function list(req, res, next) {
  try {
    const { status, city, search, page = 1, limit = 20 } = req.query
    let where = []
    let params = []
    let i = 1
    if (status) { where.push(`status = $${i++}`); params.push(status) }
    if (city) { where.push(`city ILIKE $${i++}`); params.push(`%${city}%`) }
    if (search) {
      where.push(`(first_name ILIKE $${i} OR last_name ILIKE $${i} OR company ILIKE $${i} OR email ILIKE $${i} OR code ILIKE $${i})`)
      params.push(`%${search}%`); i++
    }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const offset = (parseInt(page) - 1) * parseInt(limit)
    const countRes = await db.query(`SELECT COUNT(*) FROM clients ${w}`, params)
    const rows = await db.query(
      `SELECT * FROM clients ${w} ORDER BY last_name, first_name LIMIT $${i} OFFSET $${i+1}`,
      [...params, parseInt(limit), offset]
    )
    res.json({ data: rows.rows, total: parseInt(countRes.rows[0].count), page: parseInt(page), limit: parseInt(limit) })
  } catch (err) { next(err) }
}

export async function getOne(req, res, next) {
  try {
    const result = await db.query('SELECT * FROM clients WHERE id = $1', [req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Client non trouvé' })
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function create(req, res, next) {
  try {
    const { civility, first_name, last_name, company, email, phone, address_line1, address_line2, zip_code, city, country, notes } = req.body
    const tmp = await db.query(
      `INSERT INTO clients (code,civility,first_name,last_name,company,email,phone,address_line1,address_line2,zip_code,city,country,notes)
       VALUES ('TMP',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      [civility, first_name, last_name, company, email, phone, address_line1, address_line2, zip_code, city, country || 'France', notes]
    )
    const id = tmp.rows[0].id
    const code = generateClientCode(last_name, id)
    const result = await db.query('UPDATE clients SET code = $1 WHERE id = $2 RETURNING *', [code, id])
    res.status(201).json(result.rows[0])
  } catch (err) { next(err) }
}

export async function update(req, res, next) {
  try {
    const { id } = req.params
    const { civility, first_name, last_name, company, email, phone, address_line1, address_line2, zip_code, city, country, status, notes } = req.body
    const result = await db.query(
      `UPDATE clients SET civility=$1,first_name=$2,last_name=$3,company=$4,email=$5,phone=$6,
       address_line1=$7,address_line2=$8,zip_code=$9,city=$10,country=$11,status=$12,notes=$13,updated_at=NOW()
       WHERE id=$14 RETURNING *`,
      [civility, first_name, last_name, company, email, phone, address_line1, address_line2, zip_code, city, country, status, notes, id]
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'Client non trouvé' })
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function remove(req, res, next) {
  try {
    await db.query(`UPDATE clients SET status = 'inactive', updated_at = NOW() WHERE id = $1`, [req.params.id])
    res.json({ message: 'Client archivé' })
  } catch (err) { next(err) }
}

export async function getInvoices(req, res, next) {
  try {
    const result = await db.query('SELECT * FROM invoices WHERE client_id = $1 ORDER BY created_at DESC', [req.params.id])
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function getQuotes(req, res, next) {
  try {
    const result = await db.query('SELECT * FROM quotes WHERE client_id = $1 ORDER BY created_at DESC', [req.params.id])
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function getComments(req, res, next) {
  try {
    const result = await db.query(
      `SELECT cc.*, u.name as user_name FROM client_comments cc
       JOIN users u ON u.id = cc.user_id
       WHERE cc.client_id = $1 ORDER BY cc.created_at DESC`,
      [req.params.id]
    )
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function addComment(req, res, next) {
  try {
    const { content } = req.body
    const result = await db.query(
      'INSERT INTO client_comments (client_id, user_id, content) VALUES ($1,$2,$3) RETURNING *',
      [req.params.id, req.user.id, content]
    )
    res.status(201).json(result.rows[0])
  } catch (err) { next(err) }
}

export async function deleteComment(req, res, next) {
  try {
    await db.query('DELETE FROM client_comments WHERE id = $1 AND client_id = $2', [req.params.commentId, req.params.id])
    res.json({ message: 'Commentaire supprimé' })
  } catch (err) { next(err) }
}
