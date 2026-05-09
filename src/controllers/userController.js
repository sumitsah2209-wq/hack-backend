import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Wallet from '../models/Wallet.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

export const getUserProfile = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, 'Not authenticated', 401);
    }
    const user = await User.findById(req.user._id);
    const wallet = await Wallet.findOne({ user: req.user._id });
    
    if (user) {
      successResponse(res, {
        _id: user._id,
        name: user.name,
        email: user.email,
        walletBalance: wallet ? wallet.balance : user.wallet.balance,
        notificationPreferences: user.notificationPreferences,
        appSettings: user.appSettings
      });
    } else {
      errorResponse(res, 'User not found', 404);
    }
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const loadFunds = async (req, res) => {
  try {
    const { amount, userId } = req.body;
    console.log('LOAD FUNDS REQUEST:', { amount, userId, authUser: req.user?._id });
    
    if (!amount || isNaN(amount)) {
      return errorResponse(res, 'Valid amount is required', 400);
    }
    
    const user = await User.findById(userId || req.user?._id);
    if (!user) {
      console.warn('LOAD FUNDS: User not found');
      return errorResponse(res, 'User not found', 404);
    }

    if (!user.wallet) user.wallet = { balance: 0, esewaId: 'ESEWA-NEW' };
    if (typeof user.wallet.balance !== 'number' || isNaN(user.wallet.balance)) user.wallet.balance = 0;
    
    console.log('UPDATING BALANCE:', { current: user.wallet.balance, adding: amount });
    user.wallet.balance += Number(amount);
    user.markModified('wallet');
    await user.save();
    
    console.log('SYNCING WALLET MODEL');
    await Wallet.findOneAndUpdate(
      { user: user._id },
      { $set: { balance: user.wallet.balance } },
      { upsert: true, new: true }
    ).catch(err => console.warn('Wallet sync warning:', err.message));

    console.log('CREATING TRANSACTION');
    await Transaction.create({
      user: user._id,
      amount: Number(amount),
      merchant: 'Load Funds',
      type: 'CREDIT',
      category: 'Top Up',
      status: 'COMPLETED'
    }).catch(err => console.warn('Transaction creation warning:', err.message));

    successResponse(res, { balance: user.wallet.balance }, `Rs. ${amount} loaded successfully`);
  } catch (error) {
    console.error('LOAD FUNDS ERROR:', error.message);
    console.error('Stack:', error.stack);
    errorResponse(res, error.message || 'Failed to load funds');
  }
};

export const updatePreferences = async (req, res) => {
  try {
    const { userId, preferences, walletSettings } = req.body;
    const user = await User.findById(userId || req.user?._id);
    if (!user) return errorResponse(res, 'User not found', 404);

    if (preferences) {
      user.notificationPreferences = { ...user.notificationPreferences, ...preferences };
    }

    if (walletSettings) {
      user.appSettings = {
        ...user.appSettings,
        ...walletSettings
      };
    }

    await user.save();
    successResponse(res, {
      notificationPreferences: user.notificationPreferences,
      appSettings: user.appSettings
    }, 'Preferences updated successfully');
  } catch (error) {
    errorResponse(res, error.message);
  }
};


