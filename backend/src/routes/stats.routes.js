import { Router } from 'express'
import * as c from '../controllers/stats.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)
router.get('/dashboard', c.dashboard)
router.get('/sales', c.sales)
router.get('/top-products', c.topProducts)
router.get('/new-clients', c.newClients)
router.get('/revenue', c.revenue)
export default router
