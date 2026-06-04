import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../config/database.js'

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis' })

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email])
    const user = result.rows[0]
    if (!user) return res.status(401).json({ error: 'Identifiants invalides' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: 'Identifiants invalides' })

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
  } catch (err) { next(err) }
}

export async function me(req, res, next) {
  try {
    const result = await db.query('SELECT id, email, name, role, created_at FROM users WHERE id = $1', [req.user.id])
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body
    const result = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id])
    const user = result.rows[0]
    const valid = await bcrypt.compare(current_password, user.password)
    if (!valid) return res.status(400).json({ error: 'Mot de passe actuel incorrect' })
    const hash = await bcrypt.hash(new_password, 12)
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hash, req.user.id])
    res.json({ message: 'Mot de passe mis à jour' })
  } catch (err) { next(err) }
}

// User management (admin only)
export async function listUsers(req, res, next) {
  try {
    const result = await db.query('SELECT id, email, name, role, created_at FROM users ORDER BY id')
    res.json(result.rows)
  } catch (err) { next(err) }
}

export async function createUser(req, res, next) {
  try {
    const { email, password, name, role } = req.body
    if (!email || !password || !name) return res.status(400).json({ error: 'Email, mot de passe et nom requis' })
    const hash = await bcrypt.hash(password, 12)
    const result = await db.query(
      'INSERT INTO users (email, password, name, role) VALUES ($1,$2,$3,$4) RETURNING id, email, name, role, created_at',
      [email, hash, name, role || 'user']
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Email déjà utilisé' })
    next(err)
  }
}

export async function updateUser(req, res, next) {
  try {
    const { id } = req.params
    const { email, name, role, password } = req.body
    let hash
    if (password) hash = await bcrypt.hash(password, 12)
    const result = await db.query(
      `UPDATE users SET
        email = COALESCE($1, email),
        name = COALESCE($2, name),
        role = COALESCE($3, role)
        ${hash ? ', password = $5' : ''}
      WHERE id = $4 RETURNING id, email, name, role, created_at`,
      hash ? [email, name, role, id, hash] : [email, name, role, id]
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'Utilisateur non trouvé' })
    res.json(result.rows[0])
  } catch (err) { next(err) }
}

export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params
    if (parseInt(id) === req.user.id) return res.status(400).json({ error: 'Impossible de supprimer votre propre compte' })
    await db.query('DELETE FROM users WHERE id = $1', [id])
    res.json({ message: 'Utilisateur supprimé' })
  } catch (err) { next(err) }
}
