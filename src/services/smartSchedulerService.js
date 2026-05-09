import RecurringPayment from '../models/RecurringPayment.js';
import PaymentSchedule from '../models/PaymentSchedule.js';

export const generateSchedules = async (userId) => {
  const recurring = await RecurringPayment.find({ user: userId, autoPayEnabled: true });
  const newSchedules = [];

  for (const payment of recurring) {
    const existing = await PaymentSchedule.findOne({
      user: userId,
      recurringPayment: payment._id,
      scheduledDate: payment.nextDueDate
    });

    if (!existing) {
      const schedule = await PaymentSchedule.create({
        user: userId,
        recurringPayment: payment._id,
        scheduledDate: payment.nextDueDate,
        amount: payment.avgAmount
      });
      newSchedules.push(schedule);
    }
  }

  return newSchedules;
};
