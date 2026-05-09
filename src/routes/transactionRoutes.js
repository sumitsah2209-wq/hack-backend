import express from 'express';
import { getUserTransactions, addTransaction } from '../controllers/transactionController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/:userId').get(protect, getUserTransactions);
router.route('/add').post(protect, addTransaction);

export default router;
