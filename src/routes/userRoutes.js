import express from 'express';
import { getUserProfile, loadFunds, updatePreferences } from '../controllers/userController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/profile', asyncHandler(protect), asyncHandler(getUserProfile));
router.post('/load-funds', asyncHandler(protect), asyncHandler(loadFunds));
router.post('/update-preferences', asyncHandler(protect), asyncHandler(updatePreferences));

export default router;


