import cron from 'node-cron';
import PaymentSchedule from '../models/PaymentSchedule.js';
import { executeAutopay } from '../services/autoPayService.js';
import { cronConfig } from '../config/cronConfig.js';

cron.schedule(cronConfig.paymentExecution, async () => {
  console.info('Running payment execution job...');
  try {
    const today = new Date();
    const dueSchedules = await PaymentSchedule.find({
      status: 'PENDING',
      scheduledDate: { $lte: today }
    });

    for (const schedule of dueSchedules) {
      await executeAutopay(schedule._id);
    }
    console.info(`Executed ${dueSchedules.length} due payments.`);
  } catch (error) {
    console.error('Error in paymentExecutionJob:', error);
  }
});
