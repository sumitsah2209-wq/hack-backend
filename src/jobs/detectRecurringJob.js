import cron from 'node-cron';
import User from '../models/User.js';
import { detectRecurringForUser } from '../services/recurringDetectionService.js';
import { cronConfig } from '../config/cronConfig.js';

cron.schedule(cronConfig.detectRecurring, async () => {
  console.info('Running recurring payment detection job...');
  try {
    const users = await User.find({});
    for (const user of users) {
      await detectRecurringForUser(user._id);
    }
    console.info('Recurring payment detection completed.');
  } catch (error) {
    console.error('Error in detectRecurringJob:', error);
  }
});
