import Notification from '../models/Notification.js';
import { checkAndSendReminders } from '../services/reminderService.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.params.userId }).sort({ date: -1 });
    successResponse(res, notifications);
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(req.params.id, { readStatus: true }, { new: true });
    successResponse(res, notification);
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return errorResponse(res, 'Notification not found', 404);
    if (notification.user.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Not authorized', 401);
    }

    await Notification.findByIdAndDelete(req.params.id);
    successResponse(res, null, 'Notification deleted successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const generateNotifications = async (req, res) => {
  try {
    await checkAndSendReminders();
    successResponse(res, null, 'Reminders generated successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};
