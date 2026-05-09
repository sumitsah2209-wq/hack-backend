import cron from 'node-cron';

const walletPredictionJob = () => {
  cron.schedule('0 1 * * *', () => {
    console.info('Running wallet prediction job...');
  });
};

export default walletPredictionJob;
