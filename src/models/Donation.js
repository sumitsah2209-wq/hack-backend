import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalAmount: {
      type: Number,
      required: true,
    },
    roundedAmount: {
      type: Number,
      required: true,
    },
    donatedAmount: {
      type: Number,
      required: true,
    },
    province: {
      type: String,
      enum: [
        'Koshi',
        'Madhesh',
        'Bagmati',
        'Gandaki',
        'Lumbini',
        'Karnali',
        'Sudurpashchim',
      ],
      required: true,
    },
    cause: {
      type: String,
      enum: ['Wildlife Conservation', 'Forest Preservation', 'National Parks', 'Clean Rivers Nepal'],
      default: 'Wildlife Conservation',
    },
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'failed'],
      default: 'confirmed',
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
donationSchema.index({ user: 1, createdAt: -1 });
donationSchema.index({ province: 1, createdAt: -1 });

const Donation = mongoose.model('Donation', donationSchema);

export default Donation;
