import mongoose from 'mongoose';

const paymentScheduleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recurringPayment: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringPayment', required: true },
  scheduledDate: { type: Date, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED', 'SKIPPED'], default: 'PENDING' },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 3 },
  executionLogs: [{
    attemptedAt: Date,
    success: Boolean,
    message: String
  }]
}, { timestamps: true });

const PaymentSchedule = mongoose.model('PaymentSchedule', paymentScheduleSchema);
export default PaymentSchedule;
