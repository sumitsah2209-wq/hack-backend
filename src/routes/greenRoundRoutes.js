import express from 'express';
import {
  createDonation,
  getUserDonations,
  getProvinceLeaderboard,
  getUserContributionStats,
  getGreenRoundAnalytics,
  toggleGreenRound,
  getGreenRoundSettings,
} from '../controllers/greenRoundController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

// Public analytics
router.get('/analytics', asyncHandler(getGreenRoundAnalytics));
router.get('/leaderboard', asyncHandler(getProvinceLeaderboard));

// User-specific routes (auth required)
router.post('/donations', asyncHandler(protect), asyncHandler(createDonation));
router.get('/donations', asyncHandler(protect), asyncHandler(getUserDonations));
router.get('/stats', asyncHandler(protect), asyncHandler(getUserContributionStats));
router.get('/settings', asyncHandler(protect), asyncHandler(getGreenRoundSettings));
router.post('/settings/toggle', asyncHandler(protect), asyncHandler(toggleGreenRound));

export default router;
