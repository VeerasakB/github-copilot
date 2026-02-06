import { Router, Response } from 'express';
import { createCategorySchema, updateCategorySchema } from '@expense-tracker/shared/validations';
import {
  createCategory,
  getCategoriesByUserId,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '../services/categoryService';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// All category routes require authentication
router.use(requireAuth);

// GET /api/categories
router.get('/', async (req: AuthRequest, res: Response) => {
  const includeInactive = req.query.includeInactive === 'true';
  const categories = await getCategoriesByUserId(req.user!.userId, includeInactive);
  res.json({ categories });
});

// POST /api/categories
router.post('/', async (req: AuthRequest, res: Response) => {
  const data = createCategorySchema.parse(req.body);
  const category = await createCategory({
    userId: req.user!.userId,
    ...data,
  });
  res.status(201).json({ category });
});

// GET /api/categories/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const category = await getCategoryById(req.params.id, req.user!.userId);
  res.json({ category });
});

// PUT /api/categories/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const data = updateCategorySchema.parse(req.body);
  const category = await updateCategory(req.params.id, req.user!.userId, data);
  res.json({ category });
});

// DELETE /api/categories/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  await deleteCategory(req.params.id, req.user!.userId);
  res.status(204).send();
});

export default router;
