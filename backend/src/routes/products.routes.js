import { Router } from 'express'
import * as c from '../controllers/products.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)
router.get('/search', c.search)
router.get('/', c.list)
router.get('/:id', c.getOne)
router.post('/', c.create)
router.put('/:id', c.update)
router.delete('/:id', c.remove)
export default router
