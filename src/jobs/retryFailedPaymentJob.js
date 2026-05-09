import cron from 'node-cron';
import cronConfig from '../config/cronConfig.js';

const retryFailedPaymentJob = () => {
  cron.schedule(cronConfig.retrySchedule, () => {
    console.info('Running retry failed payments job...');
  });
};

export default retryFailedPaymentJob;
