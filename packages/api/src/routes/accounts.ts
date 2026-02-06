import { Router, Response } from 'express';
import { createAccountSchema, updateAccountSchema } from '@expense-tracker/shared/validations';
import {
  createAccount,
  getAccountsByUserId,
  getAccountById,
  updateAccount,
  deleteAccount,
} from '../services/accountService';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// All account routes require authentication
router.use(requireAuth);

// GET /api/accounts
router.get('/', async (req: AuthRequest, res: Response) => {
  const accounts = await getAccountsByUserId(req.user!.userId);
  res.json({ accounts });
});

// POST /api/accounts
router.post('/', async (req: AuthRequest, res: Response) => {
  const data = createAccountSchema.parse(req.body);
  const account = await createAccount({
    userId: req.user!.userId,
    ...data,
  });
  res.status(201).json({ account });
});

// GET /api/accounts/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const account = await getAccountById(req.params.id, req.user!.userId);
  res.json({ account });
});

// PUT /api/accounts/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const data = updateAccountSchema.parse(req.body);
  const account = await updateAccount(req.params.id, req.user!.userId, data);
  res.json({ account });
});

// DELETE /api/accounts/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  await deleteAccount(req.params.id, req.user!.userId);
  res.status(204).send();
});

export default router;
