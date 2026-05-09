import PaymentSchedule from '../models/PaymentSchedule.js';
import Wallet from '../models/Wallet.js';
import Notification from '../models/Notification.js';

export const checkAndSendReminders = async () => {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 3);
  
  const schedules = await PaymentSchedule.find({
    status: 'PENDING',
    scheduledDate: {
      $gte: new Date(new Date().setHours(0,0,0,0)),
      $lte: targetDate
    }
  }).populate('recurringPayment');

  for (const schedule of schedules) {
    const wallet = await Wallet.findOne({ user: schedule.user });
    
    let type = 'REMINDER';
    let title = 'Upcoming Payment Reminder';
    let message = `You have an upcoming payment of Rs. ${schedule.amount} to ${schedule.recurringPayment.merchant} on ${new Date(schedule.scheduledDate).toDateString()}`;
    
    if (wallet && wallet.balance < schedule.amount) {
      type = 'ALERT';
      title = 'Low Balance Alert';
      message = `Your wallet balance (Rs. ${wallet.balance}) is lower than your upcoming payment of Rs. ${schedule.amount} to ${schedule.recurringPayment.merchant}. Please top up!`;
    }
    
    const existingNotif = await Notification.findOne({
      user: schedule.user,
      type,
      title,
      date: { $gte: new Date(new Date().setHours(0,0,0,0)) }
    });
    
    if (!existingNotif) {
      await Notification.create({
        user: schedule.user,
        type,
        title,
        message,
        actionLink: '/dashboard/wallet'
      });
    }
  }
};
