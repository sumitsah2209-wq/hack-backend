import PaymentSchedule from '../models/PaymentSchedule.js';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';
import Notification from '../models/Notification.js';

export const executeAutopay = async (scheduleId) => {
  const schedule = await PaymentSchedule.findById(scheduleId).populate('recurringPayment');
  if (!schedule) throw new Error('Schedule not found');
  
  const wallet = await Wallet.findOne({ user: schedule.user });
  
  if (wallet.balance >= schedule.amount) {
    wallet.balance -= schedule.amount;
    await wallet.save();
    
    // Also sync with User model balance
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(schedule.user);
    if (user) {
      user.wallet.balance = wallet.balance;
      await user.save();
    }
    
    schedule.status = 'SUCCESS';
    schedule.executionLogs.push({
      attemptedAt: new Date(),
      success: true,
      message: 'Payment executed successfully'
    });
    await schedule.save();
    
    const transaction = await Transaction.create({
      user: schedule.user,
      type: 'DEBIT',
      amount: schedule.amount,
      merchant: schedule.recurringPayment.merchant,
      status: 'COMPLETED',
      category: schedule.recurringPayment.category
    });
    
    // TRIGGER AUTO ROUND-UP
    if (user.appSettings?.greenRoundEnabled) {
      const { processRoundUp } = await import('../utils/greenRoundHelper.js');
      await processRoundUp(user, schedule.amount, transaction._id);
    }
    
    await Notification.create({
      user: schedule.user,
      type: 'SUCCESS',
      title: 'Autopay Successful',
      message: `Successfully paid Rs. ${schedule.amount} to ${schedule.recurringPayment.merchant}`
    });
    
    return { success: true };
  } else {
    schedule.status = 'FAILED';
    schedule.retryCount += 1;
    schedule.executionLogs.push({
      attemptedAt: new Date(),
      success: false,
      message: 'Insufficient balance'
    });
    await schedule.save();
    
    await Notification.create({
      user: schedule.user,
      type: 'ERROR',
      title: 'Autopay Failed',
      message: `Failed to pay ${schedule.recurringPayment.merchant} due to insufficient balance.`
    });
    
    return { success: false, reason: 'Insufficient balance' };
  }
};
