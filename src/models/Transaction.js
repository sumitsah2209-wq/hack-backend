import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['CREDIT', 'DEBIT'], required: true },
  amount: { type: Number, required: true },
  merchant: { type: String, required: true },
  date: { type: Date, default: Date.now },
  category: { type: String, default: 'General' },
  status: { type: String, enum: ['COMPLETED', 'FAILED', 'PENDING'], default: 'COMPLETED' },
  referenceId: { type: String }
}, { timestamps: true });

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
