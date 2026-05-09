import RecurringPayment from '../models/RecurringPayment.js';
import { detectRecurringForUser } from '../services/recurringDetectionService.js';
import { generateSchedules } from '../services/smartSchedulerService.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

export const getRecurringPayments = async (req, res) => {
  try {
    const payments = await RecurringPayment.find({ user: req.params.userId }).sort({ nextDueDate: 1 });
    successResponse(res, payments);
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const detectRecurring = async (req, res) => {
  try {
    const detected = await detectRecurringForUser(req.user._id);
    successResponse(res, detected, 'Recurring payments detected successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const toggleAutopay = async (req, res) => {
  try {
    const { recurringId, enable } = req.body;
    const payment = await RecurringPayment.findById(recurringId);
    
    if (!payment) return errorResponse(res, 'Recurring payment not found', 404);
    if (payment.user.toString() !== req.user._id.toString()) return errorResponse(res, 'Not authorized', 401);
    
    payment.autoPayEnabled = enable;
    await payment.save();
    
    if (enable) {
      await generateSchedules(req.user._id);
    }
    
    successResponse(res, payment, `Autopay ${enable ? 'enabled' : 'disabled'} successfully`);
  } catch (error) {
    errorResponse(res, error.message);
  }
};
