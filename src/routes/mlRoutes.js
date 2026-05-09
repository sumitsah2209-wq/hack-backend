/**
 * ML Service Routes
 */

import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import {
  checkMLHealth,
  getMLInfo,
  testML,
  getHighConfidence,
  predictRecurring,
  directPrediction
} from '../controllers/mlController.js';

const router = express.Router();

// Public routes
router.route('/health').get(checkMLHealth);
router.route('/info').get(getMLInfo);
router.route('/test').post(testML);

// Protected routes
router.route('/predict/recurring').post(protect, predictRecurring);
router.route('/predict/direct').post(protect, directPrediction);
router.route('/predictions/high-confidence').get(protect, getHighConfidence);

export default router;
