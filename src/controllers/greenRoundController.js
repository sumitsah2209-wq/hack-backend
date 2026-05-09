import Donation from '../models/Donation.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';
import mongoose from 'mongoose';

// Helper function to calculate smart round-up
const calculateSmartRoundUp = (amount) => {
  const amountNum = Number(amount);
  const remainder = amountNum % 5;

  // Check if rounding to nearest 5 or 10 is better
  const roundTo5 = remainder === 0 ? amountNum : amountNum + (5 - remainder);
  const roundTo10 =
    amountNum % 10 === 0 ? amountNum : Math.ceil(amountNum / 10) * 10;

  // Prefer rounding to 5 if it's closer, otherwise 10
  const roundedAmount = roundTo5 <= roundTo10 ? roundTo5 : roundTo10;
  const donatedAmount = roundedAmount - amountNum;

  return {
    originalAmount: amountNum,
    roundedAmount,
    donatedAmount,
  };
};

/**
 * Create a donation (called after a payment)
 */
export const createDonation = async (req, res) => {
  try {
    const { amount, province, cause, transactionId } = req.body;
    const userId = req.user?._id || req.body.userId;

    if (!userId) return errorResponse(res, 'User ID required', 400);
    if (!amount || !province)
      return errorResponse(res, 'Amount and province are required', 400);

    const user = await User.findById(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    const roundUpData = calculateSmartRoundUp(amount);

    const donation = await Donation.create({
      user: userId,
      originalAmount: roundUpData.originalAmount,
      roundedAmount: roundUpData.roundedAmount,
      donatedAmount: roundUpData.donatedAmount,
      province,
      cause: cause || 'Environmental Sustainability',
      transaction: transactionId,
      status: 'confirmed',
    });

    // Add donation to user's contribution stats
    if (!user.appSettings) user.appSettings = {};
    if (!user.appSettings.totalDonated) user.appSettings.totalDonated = 0;
    user.appSettings.totalDonated += roundUpData.donatedAmount;
    user.markModified('appSettings');
    await user.save();

    successResponse(res, donation, 'Donation recorded successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * Get donations for a user
 */
export const getUserDonations = async (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId;
    const { page = 1, limit = 10 } = req.query;

    if (!userId) return errorResponse(res, 'User ID required', 400);

    const skip = (Number(page) - 1) * Number(limit);

    const donations = await Donation.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Donation.countDocuments({ user: userId });

    successResponse(res, {
      donations,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * Get province leaderboard
 */
export const getProvinceLeaderboard = async (req, res) => {
  try {
    const { period = 'monthly', province } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate;

    if (period === 'weekly') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      startDate = new Date(0); // All time
    }

    const matchStage = {
      createdAt: { $gte: startDate },
      status: 'confirmed',
    };

    if (province) {
      matchStage.province = province;
    }

    const leaderboard = await Donation.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$province',
          totalDonated: { $sum: '$donatedAmount' },
          donationCount: { $sum: 1 },
          uniqueContributors: { $addToSet: '$user' },
        },
      },
      {
        $project: {
          _id: 1,
          province: '$_id',
          totalDonated: 1,
          donationCount: 1,
          contributorCount: { $size: '$uniqueContributors' },
        },
      },
      { $sort: { totalDonated: -1 } },
    ]);

    successResponse(res, {
      leaderboard,
      period,
      generatedAt: new Date(),
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * Get user contribution statistics
 */
export const getUserContributionStats = async (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId;

    if (!userId) return errorResponse(res, 'User ID required', 400);
    const userObjectId = new mongoose.Types.ObjectId(userId.toString());

    const user = await User.findById(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    // Total donations
    const totalDonated =
      user.appSettings?.totalDonated || 0;

    // Donations by month (last 6 months)
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

    const monthlyDonations = await Donation.aggregate([
      {
        $match: {
          user: userObjectId,
          createdAt: { $gte: sixMonthsAgo },
          status: 'confirmed',
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          amount: { $sum: '$donatedAmount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Donations by cause
    const donationsByCause = await Donation.aggregate([
      {
        $match: {
          user: userObjectId,
          status: 'confirmed',
        },
      },
      {
        $group: {
          _id: '$cause',
          amount: { $sum: '$donatedAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Donations by province
    const donationsByProvince = await Donation.aggregate([
      {
        $match: {
          user: userObjectId,
          status: 'confirmed',
        },
      },
      {
        $group: {
          _id: '$province',
          amount: { $sum: '$donatedAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // User rank by total donations
    const userRank = await Donation.aggregate([
      {
        $match: { status: 'confirmed' },
      },
      {
        $group: {
          _id: '$user',
          totalDonated: { $sum: '$donatedAmount' },
        },
      },
      { $sort: { totalDonated: -1 } },
      {
        $group: {
          _id: null,
          users: { $push: '$_id' },
        },
      },
      {
        $project: {
          rank: {
            $indexOfArray: ['$users', userObjectId],
          },
        },
      },
    ]);

    let rank = 0;
    if (userRank[0] && userRank[0].rank !== -1) {
      rank = userRank[0].rank + 1;
    }

    successResponse(res, {
      totalDonated,
      monthlyDonations,
      donationsByCause,
      donationsByProvince,
      rank,
      profile: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * Get dashboard analytics for GreenRound
 */
export const getGreenRoundAnalytics = async (req, res) => {
  try {
    // Total donations across platform
    const totalStats = await Donation.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: null,
          totalDonated: { $sum: '$donatedAmount' },
          totalRoundedAmount: { $sum: '$roundedAmount' },
          totalDonations: { $sum: 1 },
          uniqueUsers: { $addToSet: '$user' },
        },
      },
      {
        $project: {
          totalDonated: 1,
          totalRoundedAmount: 1,
          totalDonations: 1,
          contributorCount: { $size: '$uniqueUsers' },
        },
      },
    ]);

    // Top provinces this month
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const topProvinces = await Donation.aggregate([
      {
        $match: {
          createdAt: { $gte: monthStart },
          status: 'confirmed',
        },
      },
      {
        $group: {
          _id: '$province',
          totalDonated: { $sum: '$donatedAmount' },
          donationCount: { $sum: 1 },
        },
      },
      { $sort: { totalDonated: -1 } },
      { $limit: 5 },
    ]);

    // Donations by cause
    const donationsByCause = await Donation.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: '$cause',
          amount: { $sum: '$donatedAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    successResponse(res, {
      platformStats: totalStats[0] || {
        totalDonated: 0,
        totalDonations: 0,
        contributorCount: 0,
      },
      topProvinces,
      donationsByCause,
      generatedAt: new Date(),
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * Enable/toggle GreenRound for user
 */
export const toggleGreenRound = async (req, res) => {
  try {
    const userId = req.user?._id || req.body.userId;
    const { enabled } = req.body;
    
    console.log('TOGGLE GREENROUND REQUEST:', { userId, enabled, authUser: req.user?._id });

    if (!userId) return errorResponse(res, 'User ID required', 400);
    if (typeof enabled !== 'boolean')
      return errorResponse(res, 'Enabled flag is required', 400);

    const user = await User.findById(userId);
    if (!user) {
      console.warn('TOGGLE GREENROUND: User not found', userId);
      return errorResponse(res, 'User not found', 404);
    }

    if (!user.appSettings) user.appSettings = {};
    user.appSettings.greenRoundEnabled = enabled;
    
    console.log('UPDATING PREFERENCE');
    user.markModified('appSettings');
    await user.save();

    successResponse(res, user.appSettings, 'GreenRound preference updated');
  } catch (error) {
    console.error('TOGGLE GREENROUND ERROR:', error.message);
    console.error('Stack:', error.stack);
    errorResponse(res, error.message || 'Failed to update GreenRound settings');
  }
};

/**
 * Get user GreenRound settings
 */
export const getGreenRoundSettings = async (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId;

    if (!userId) return errorResponse(res, 'User ID required', 400);

    const user = await User.findById(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    const settings = {
      greenRoundEnabled: user.appSettings?.greenRoundEnabled ?? true,
      preferredProvince: user.appSettings?.preferredProvince || 'Bagmati',
      preferredCause: user.appSettings?.preferredCause || 'Environmental Sustainability',
      totalDonated: user.appSettings?.totalDonated || 0,
    };

    successResponse(res, settings);
  } catch (error) {
    errorResponse(res, error.message);
  }
};
