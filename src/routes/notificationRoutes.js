import express from 'express';
import { getNotifications, markAsRead, generateNotifications, deleteNotification } from '../controllers/notificationController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/:userId').get(protect, getNotifications);
router.route('/:id/read').put(protect, markAsRead);
router.route('/:id').delete(protect, deleteNotification);
router.route('/generate').post(protect, generateNotifications);

export default router;
