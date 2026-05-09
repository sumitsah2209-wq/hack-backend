import Transaction from '../models/Transaction.js';
import PaymentSchedule from '../models/PaymentSchedule.js';
import RecurringPayment from '../models/RecurringPayment.js';
import { getWalletForecast } from '../services/walletForecastService.js';
import { calculateCarbonImpact } from '../services/carbonImpactService.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

export const getDashboardData = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const transactions = await Transaction.find({
      user: userId,
      type: 'DEBIT',
      status: 'COMPLETED',
      date: {
        $gte: new Date(currentYear, currentMonth, 1),
        $lt: new Date(currentYear, currentMonth + 1, 1)
      }
    });
    
    const recurringPayments = await RecurringPayment.find({ user: userId });
    const recurringMerchants = recurringPayments.map(rp => rp.merchant);
    
    const monthlyRecurringSpend = transactions
      .filter(t => recurringMerchants.includes(t.merchant))
      .reduce((sum, t) => sum + t.amount, 0);
      
    const categoryBreakdown = transactions.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
    
    const missedPayments = await PaymentSchedule.countDocuments({
      user: userId,
      status: 'FAILED'
    });
    
    const totalSchedules = await PaymentSchedule.countDocuments({ user: userId, status: { $in: ['SUCCESS', 'FAILED'] } });
    const successSchedules = await PaymentSchedule.countDocuments({ user: userId, status: 'SUCCESS' });
    const autopaySuccessRate = totalSchedules === 0 ? 100 : Math.round((successSchedules / totalSchedules) * 100);
    
    const walletForecast = await getWalletForecast(userId);
    
    const carbonImpact = await calculateCarbonImpact(userId);

    successResponse(res, {
      monthlyRecurringSpend,
      categoryBreakdown,
      missedPayments,
      autopaySuccessRate,
      walletForecast,
      carbonImpact
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};
