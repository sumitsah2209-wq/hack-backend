import cron from 'node-cron';
import User from '../models/User.js';
import { getWalletForecast } from '../services/walletForecastService.js';
import Notification from '../models/Notification.js';
import { cronConfig } from '../config/cronConfig.js';

cron.schedule(cronConfig.walletForecast, async () => {
  console.info('Running wallet forecast job...');
  try {
    const users = await User.find({});
    for (const user of users) {
      const forecast = await getWalletForecast(user._id);
      if (forecast && forecast.riskOfInsufficientFunds) {
        const existingAlert = await Notification.findOne({
          user: user._id,
          type: 'ALERT',
          title: 'Upcoming Low Balance Warning',
          date: { $gte: new Date(new Date().setHours(0,0,0,0)) }
        });
        
        if (!existingAlert) {
          await Notification.create({
            user: user._id,
            type: 'ALERT',
            title: 'Upcoming Low Balance Warning',
            message: `Your forecast shows you might not have enough funds for upcoming payments around ${new Date(forecast.riskDate).toDateString()}. Please review your wallet.`,
            actionLink: '/dashboard/wallet'
          });
        }
      }
    }
    console.info('Wallet forecast completed.');
  } catch (error) {
    console.error('Error in walletForecastJob:', error);
  }
});
