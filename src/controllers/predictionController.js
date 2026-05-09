import User from '../models/User.js';
import RecurringPayment from '../models/RecurringPayment.js';
import Transaction from '../models/Transaction.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * Get predictions for user
 * GET /api/predictions/
 */
export const getPredictions = async (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId;
    if (!userId) return errorResponse(res, 'User ID required', 400);

    const recurringPayments = await RecurringPayment.find({ user: userId });
    const upcomingPayments = recurringPayments.filter(p => p.nextDueDate > new Date());
    
    successResponse(res, {
      upcomingPayments,
      totalCount: upcomingPayments.length,
      predictedSpend: upcomingPayments.reduce((sum, p) => sum + p.amount, 0)
    }, 'Predictions retrieved successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * Get wallet forecast
 * GET /api/predictions/forecast
 */
export const getForecast = async (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId;
    if (!userId) return errorResponse(res, 'User ID required', 400);

    const user = await User.findById(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    const currentBalance = user.wallet?.balance || 0;
    const transactions = await Transaction.find({ user: userId, type: 'DEBIT' }).sort({ date: -1 }).limit(30);
    const recurringPayments = await RecurringPayment.find({ user: userId });

    // Calculate average monthly spend
    const avgMonthlySpend = transactions.length > 0 
      ? transactions.reduce((sum, t) => sum + t.amount, 0) / Math.max(transactions.length / 30, 1)
      : 0;

    // Predict next 3 months
    const forecast = [];
    for (let month = 0; month < 3; month++) {
      const date = new Date();
      date.setMonth(date.getMonth() + month);
      forecast.push({
        month: date.toISOString().split('T')[0],
        predictedBalance: Math.max(currentBalance - (avgMonthlySpend * (month + 1)), 0),
        predictedSpend: avgMonthlySpend * (month + 1)
      });
    }

    successResponse(res, {
      currentBalance,
      avgMonthlySpend: Math.round(avgMonthlySpend),
      recurringPaymentsCount: recurringPayments.length,
      forecast
    }, 'Wallet forecast retrieved successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};
