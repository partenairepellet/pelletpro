import { Router } from 'express'
import * as c from '../controllers/quotes.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)
router.get('/', c.list)
router.post('/', c.create)
router.get('/:id', c.getOne)
router.put('/:id/status', c.updateStatus)
router.post('/:id/convert', c.convertToInvoice)
export default router
