import Wallet from '../models/Wallet.js';
import PaymentSchedule from '../models/PaymentSchedule.js';

export const getWalletForecast = async (userId) => {
  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) return null;

  const upcomingSchedules = await PaymentSchedule.find({
    user: userId,
    status: 'PENDING',
    scheduledDate: { $gte: new Date(), $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
  }).populate('recurringPayment').sort({ scheduledDate: 1 });

  let projectedBalance = wallet.balance;
  let riskOfInsufficientFunds = false;
  let riskDate = null;
  const projections = [];

  for (const schedule of upcomingSchedules) {
    projectedBalance -= schedule.amount;
    
    projections.push({
      date: schedule.scheduledDate,
      merchant: schedule.recurringPayment.merchant,
      amount: schedule.amount,
      balanceAfter: projectedBalance
    });

    if (projectedBalance < 0 && !riskOfInsufficientFunds) {
      riskOfInsufficientFunds = true;
      riskDate = schedule.scheduledDate;
    }
  }

  return {
    currentBalance: wallet.balance,
    upcomingPaymentsCount: upcomingSchedules.length,
    projectedBalance,
    riskOfInsufficientFunds,
    riskDate,
    projections
  };
};
