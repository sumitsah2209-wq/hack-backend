import cron from 'node-cron';
import { checkAndSendReminders } from '../services/reminderService.js';
import { cronConfig } from '../config/cronConfig.js';

cron.schedule(cronConfig.reminder, async () => {
  console.info('Running reminder job...');
  try {
    await checkAndSendReminders();
    console.info('Reminders sent.');
  } catch (error) {
    console.error('Error in reminderJob:', error);
  }
});
