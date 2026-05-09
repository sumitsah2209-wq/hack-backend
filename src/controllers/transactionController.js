import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Wallet from '../models/Wallet.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

export const getUserTransactions = async (req, res) => {
  try {
    const userId = req.user?._id || req.params.userId;
    if (!userId) return errorResponse(res, 'User ID is required', 400);

    const transactions = await Transaction.find({ user: userId }).sort({ date: -1 });
    const user = await User.findById(userId);
    const wallet = await Wallet.findOne({ user: userId });
    
    successResponse(res, {
      transactions: transactions || [],
      balance: wallet ? wallet.balance : (user ? user.wallet.balance : 25450),
      esewaId: user ? user.wallet.esewaId : 'ESEWA-9841-0001'
    });
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const addTransaction = async (req, res) => {
  try {
    const { amount, merchant, type, category } = req.body;
    const transaction = await Transaction.create({
      user: req.user._id,
      amount,
      merchant,
      type,
      category,
      status: 'COMPLETED'
    });
    successResponse(res, transaction, 'Transaction added successfully', 201);
  } catch (error) {
    errorResponse(res, error.message);
  }
};
