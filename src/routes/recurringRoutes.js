import express from 'express';
import { getRecurringPayments, detectRecurring, toggleAutopay } from '../controllers/recurringController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/:userId').get(protect, getRecurringPayments);
router.route('/detect').post(protect, detectRecurring);
router.route('/enable-autopay').post(protect, toggleAutopay);

export default router;
