import { Router, Response } from 'express';
import { 
  createTransactionSchema, 
  updateTransactionSchema, 
  transactionQuerySchema 
} from '@expense-tracker/shared/validations';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// All transaction routes require authentication
router.use(requireAuth);

// GET /api/transactions
router.get('/', async (req: AuthRequest, res: Response) => {
  const filters = transactionQuerySchema.parse(req.query);
  const result = await getTransactions({
    userId: req.user!.userId,
    ...filters,
  });
  res.json(result);
});

// POST /api/transactions
router.post('/', async (req: AuthRequest, res: Response) => {
  const data = createTransactionSchema.parse(req.body);
  const transaction = await createTransaction({
    userId: req.user!.userId,
    ...data,
  });
  res.status(201).json({ transaction });
});

// GET /api/transactions/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const transaction = await getTransactionById(req.params.id, req.user!.userId);
  res.json({ transaction });
});

// PUT /api/transactions/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const data = updateTransactionSchema.parse(req.body);
  const transaction = await updateTransaction(req.params.id, req.user!.userId, data);
  res.json({ transaction });
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  await deleteTransaction(req.params.id, req.user!.userId);
  res.status(204).send();
});

export default router;
