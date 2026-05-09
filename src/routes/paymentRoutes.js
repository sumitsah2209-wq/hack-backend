import express from 'express';
import { executePayment, getSchedules, retryPayment, getPaymentHistory } from '../controllers/paymentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/execute').post(protect, executePayment);
router.route('/schedule/:userId').get(protect, getSchedules);
router.route('/retry-payment').post(protect, retryPayment);
router.route('/history/:userId').get(protect, getPaymentHistory);

export default router;


