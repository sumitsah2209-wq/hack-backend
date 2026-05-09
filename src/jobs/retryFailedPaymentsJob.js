import cron from 'node-cron';
import { retryFailedPayments } from '../services/retryPaymentService.js';
import { cronConfig } from '../config/cronConfig.js';

cron.schedule(cronConfig.retryFailed, async () => {
  console.info('Running retry failed payments job...');
  try {
    await retryFailedPayments();
    console.info('Retry processing completed.');
  } catch (error) {
    console.error('Error in retryFailedPaymentsJob:', error);
  }
});
