import { Router } from 'express';
import {
  getDashboardAnalytics,
  getInsights,
  getRankings,
} from '../controllers/analyticsController.ts';

const router = Router();

router.get('/analytics/dashboard', getDashboardAnalytics);
router.get('/rankings', getRankings);
router.get('/insights', getInsights);

export default router;
