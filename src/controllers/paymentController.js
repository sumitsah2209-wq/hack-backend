import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Donation from '../models/Donation.js';
import Wallet from '../models/Wallet.js';
import { executeAutopay } from '../services/autoPayService.js';
import PaymentSchedule from '../models/PaymentSchedule.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';
import { processRoundUp } from '../utils/greenRoundHelper.js';

export const executePayment = async (req, res) => {
  try {
    const { scheduleId, userId, amount, merchant } = req.body;
    
    if (scheduleId) {
      const result = await executeAutopay(scheduleId);
      return result.success ? successResponse(res, result) : errorResponse(res, result.reason, 400);
    }

    // Direct payment from frontend
    const user = await User.findById(userId || req.user?._id);
    if (!user) return errorResponse(res, 'User not found', 404);

    if (user.wallet.balance < amount) return errorResponse(res, 'Insufficient balance', 400);

    // Initial deduction for the primary payment
    user.wallet.balance -= amount;
    
    // Save first to ensure primary payment is recorded
    await user.save();
    await Wallet.findOneAndUpdate(
      { user: user._id },
      { $set: { balance: user.wallet.balance } },
      { upsert: true, new: true }
    );

    const transaction = await Transaction.create({
      user: user._id,
      amount,
      merchant: merchant || 'Payment',
      type: 'DEBIT',
      category: 'Utilities',
      status: 'COMPLETED'
    });

    // TRIGGER AUTO ROUND-UP
    let donation = null;
    if (user.appSettings?.greenRoundEnabled) {
      donation = await processRoundUp(user, amount, transaction._id);
    }

    successResponse(res, { 
      balance: user.wallet.balance, 
      transaction,
      donation 
    }, 'Payment executed successfully' + (donation ? ' with GreenRound' : ''));
  } catch (error) {
    errorResponse(res, error.message);
  }
};


export const getSchedules = async (req, res) => {
  try {
    const schedules = await PaymentSchedule.find({ user: req.params.userId }).populate('recurringPayment').sort({ scheduledDate: 1 });
    successResponse(res, schedules);
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const retryPayment = async (req, res) => {
  try {
    const { scheduleId } = req.body;
    const schedule = await PaymentSchedule.findById(scheduleId);
    if (!schedule) return errorResponse(res, 'Schedule not found', 404);
    
    // Logic for retry: if it's failed, try executing it again
    const result = await executeAutopay(scheduleId);
    if (result.success) {
      successResponse(res, result, 'Retry successful');
    } else {
      errorResponse(res, result.reason || 'Retry failed', 400);
    }
  } catch (error) {
    errorResponse(res, error.message);
  }
};

/**
 * GET /api/payments/history/:userId
 * Returns merged transaction + donation history with summary stats.
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.params.userId || req.user?._id;
    const { filter = 'all' } = req.query;

    if (!userId) return errorResponse(res, 'User ID is required', 400);

    // Build date filter
    const now = new Date();
    let dateFilter = {};
    if (filter === 'weekly') {
      dateFilter = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
    } else if (filter === 'monthly') {
      dateFilter = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
    }

    // Fetch transactions
    const txQuery = { user: userId };
    if (dateFilter.$gte) txQuery.date = dateFilter;
    const transactions = await Transaction.find(txQuery).sort({ date: -1 }).lean();

    // Fetch donations (GreenRound)
    const donQuery = { user: userId, status: 'confirmed' };
    if (dateFilter.$gte) donQuery.createdAt = dateFilter;
    const donations = await Donation.find(donQuery).sort({ createdAt: -1 }).lean();

    // Merge into unified history
    const history = [];

    for (const tx of transactions) {
      history.push({
        _id: tx._id,
        type: tx.type,
        amount: tx.amount,
        merchant: tx.merchant,
        date: tx.date || tx.createdAt,
        status: tx.status,
        category: tx.category,
        isGreenRound: false,
      });
    }

    for (const don of donations) {
      history.push({
        _id: don._id,
        type: 'DEBIT',
        amount: don.donatedAmount,
        originalAmount: don.originalAmount,
        roundedAmount: don.roundedAmount,
        donatedAmount: don.donatedAmount,
        merchant: don.cause || 'GreenRound Donation',
        date: don.createdAt,
        status: 'COMPLETED',
        category: 'GreenRound',
        isGreenRound: true,
        province: don.province,
      });
    }

    // Sort combined by date descending
    history.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Compute summary
    const totalDonated = donations.reduce((sum, d) => sum + (d.donatedAmount || 0), 0);
    const totalRoundedPayments = donations.length;

    // Monthly contribution (current month donations)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyContribution = donations
      .filter((d) => new Date(d.createdAt) >= monthStart)
      .reduce((sum, d) => sum + (d.donatedAmount || 0), 0);

    successResponse(res, {
      history,
      summary: {
        totalDonated,
        totalRoundedPayments,
        monthlyContribution,
      },
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};


