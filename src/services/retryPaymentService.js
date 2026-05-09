import PaymentSchedule from '../models/PaymentSchedule.js';
import { executeAutopay } from './autoPayService.js';

export const retryFailedPayments = async () => {
  const failedSchedules = await PaymentSchedule.find({
    status: 'FAILED',
    $expr: { $lt: ['$retryCount', '$maxRetries'] }
  });

  for (const schedule of failedSchedules) {
    try {
      await executeAutopay(schedule._id);
    } catch (error) {
      console.error(`Retry failed for schedule ${schedule._id}:`, error);
    }
  }
};
