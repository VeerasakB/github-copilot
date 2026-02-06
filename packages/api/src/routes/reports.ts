import { Router, Response } from 'express';
import { reportQuerySchema } from '@expense-tracker/shared/validations';
import {
  getSummaryReport,
  getByCategoryReport,
  getTrendsReport,
} from '../services/reportService';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// All report routes require authentication
router.use(requireAuth);

// GET /api/reports/summary
router.get('/summary', async (req: AuthRequest, res: Response) => {
  const filters = reportQuerySchema.parse(req.query);
  const summary = await getSummaryReport({
    userId: req.user!.userId,
    ...filters,
  });
  res.json({ summary });
});

// GET /api/reports/by-category
router.get('/by-category', async (req: AuthRequest, res: Response) => {
  const filters = reportQuerySchema.parse(req.query);
  const categories = await getByCategoryReport({
    userId: req.user!.userId,
    ...filters,
  });
  res.json({ categories });
});

// GET /api/reports/trends
router.get('/trends', async (req: AuthRequest, res: Response) => {
  const filters = reportQuerySchema.parse(req.query);
  const trends = await getTrendsReport({
    userId: req.user!.userId,
    ...filters,
  });
  res.json({ trends });
});

export default router;
