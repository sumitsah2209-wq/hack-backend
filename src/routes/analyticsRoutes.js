import express from 'express';
import { getDashboardData } from '../controllers/analyticsController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/dashboard/:userId').get(protect, getDashboardData);

export default router;
