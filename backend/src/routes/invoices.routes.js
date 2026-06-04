import { Router } from 'express'
import * as c from '../controllers/invoices.controller.js'

import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)
router.get('/', c.list)
router.post('/', c.create)
router.get('/:id', c.getOne)
router.put('/:id', c.update)
router.put('/:id/status', c.updateStatus)
router.delete('/:id', c.remove)
router.get('/:id/pdf', c.getPdf)
export default router
