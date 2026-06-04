import { Router } from 'express'
import { login, me, changePassword, listUsers, createUser, updateUser, deleteUser } from '../controllers/auth.controller.js'
import { authMiddleware, adminOnly } from '../middleware/auth.js'

const router = Router()

router.post('/login', login)
router.get('/me', authMiddleware, me)
router.put('/password', authMiddleware, changePassword)

// User management (admin only)
router.get('/users', authMiddleware, adminOnly, listUsers)
router.post('/users', authMiddleware, adminOnly, createUser)
router.put('/users/:id', authMiddleware, adminOnly, updateUser)
router.delete('/users/:id', authMiddleware, adminOnly, deleteUser)

export default router
