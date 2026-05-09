import express from 'express';
import { getPredictions, getForecast } from '../controllers/predictionController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getPredictions);
router.get('/forecast', protect, getForecast);

export default router;
