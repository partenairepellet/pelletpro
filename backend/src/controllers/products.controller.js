import db from '../config/database.js'
import { tva } from '../utils/tva.js'

export async function list(req, res, next) {
  try {
    const { brand, category, stock_alert, search, page = 1, limit = 20 } = req.query
    let where = ['is_active = true']
    let params = []
    let i = 1
    if (brand) { where.push(`brand ILIKE $${i++}`); params.push(`%${brand}%`) }
    if (category) { where.push(`category ILIKE $${i++}`); params.push(`%${category}%`) }
    if (stock_alert === 'true') { where.push(`stock <= stock_alert`) }
    if (search) { where.push(`(title ILIKE $${i} OR sku ILIKE $${i})`); params.push(`%${search}%`); i++ }

    const offset = (parseInt(page) - 1) * parseInt(limit)
    const countRes = await db.query(`SELECT COUNT(*) FROM products WHERE ${where.join(' AND ')}`, params)
    const rows = await db.query(
      `SELECT * FROM products WHERE ${where.join(' AND ')} ORDER BY title LIMIT $${i} OFFSET $${i+1}`,
      [...params, parseInt(limit), offset]
    )
    res.json({ data: rows.rows, total: parseInt(countRes.rows[0].count), page: parseInt(page), limit: parseInt(limit) })
  } catch (err) { next(err) }
}

export async function search(req, res, next) {
  try {
    const { q } = req.query
    const rows = await db.query(
      `SELECT id, sku, title, sale_price_ht, tva_rate, stock FROM products WHERE is_active = true AND (title ILIKE $1 OR sku ILIKE $1) LIMIT 10`,
      [`%${q}%`]
    )
    res.json(rows.rows)
  } catch (err) { next(err) }
}

export async function getOne(req, res, next) {
  try {
    const result = await db.query('SELECT * FROM products WHERE id = $1', [req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Produit non trouvé' })
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function create(req, res, next) {
  try {
    const { sku, title, description, brand, category, price_ht, sale_price_ht, tva_rate: tr, stock, stock_alert, website_url, supplier_url } = req.body
    const result = await db.query(
      `INSERT INTO products (sku,title,description,brand,category,price_ht,sale_price_ht,tva_rate,stock,stock_alert,website_url,supplier_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [sku, title, description, brand, category, price_ht, sale_price_ht, tr || 20, stock || 0, stock_alert || 5, website_url, supplier_url]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'SKU déjà existant' })
    next(err)
  }
}

export async function update(req, res, next) {
  try {
    const { id } = req.params
    const { sku, title, description, brand, category, price_ht, sale_price_ht, tva_rate: tr, stock, stock_alert, website_url, supplier_url, is_active } = req.body
    const result = await db.query(
      `UPDATE products SET sku=$1,title=$2,description=$3,brand=$4,category=$5,price_ht=$6,sale_price_ht=$7,
       tva_rate=$8,stock=$9,stock_alert=$10,website_url=$11,supplier_url=$12,is_active=$13,updated_at=NOW()
       WHERE id=$14 RETURNING *`,
      [sku, title, description, brand, category, price_ht, sale_price_ht, tr, stock, stock_alert, website_url, supplier_url, is_active !== false, id]
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'Produit non trouvé' })
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function remove(req, res, next) {
  try {
    await db.query('UPDATE products SET is_active = false, updated_at = NOW() WHERE id = $1', [req.params.id])
    res.json({ message: 'Produit archivé' })
  } catch (err) { next(err) }
}
