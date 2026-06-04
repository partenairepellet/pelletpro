import { Router } from 'express'
import * as c from '../controllers/clients.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)
router.get('/', c.list)
router.post('/', c.create)
router.get('/:id', c.getOne)
router.put('/:id', c.update)
router.delete('/:id', c.remove)
router.get('/:id/invoices', c.getInvoices)
router.get('/:id/quotes', c.getQuotes)
router.get('/:id/comments', c.getComments)
router.post('/:id/comments', c.addComment)
router.delete('/:id/comments/:commentId', c.deleteComment)
export default router
