import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true }
  },
  wallet: {
    balance: { type: Number, default: 25450 },
    esewaId: { type: String, default: 'ESEWA-9841-0001' }
  },
  appSettings: {
    autoPayEnabled: { type: Boolean, default: true },
    notificationsEnabled: { type: Boolean, default: true },
    useBankFallback: { type: Boolean, default: true },
    notifyBefore: { type: Boolean, default: true },
    maxLimit: { type: Number, default: 5000 },
    greenRoundEnabled: { type: Boolean, default: true },
    preferredProvince: { type: String, default: 'Bagmati' },
    preferredCause: { type: String, default: 'Environmental Sustainability' },
    totalDonated: { type: Number, default: 0 }
  }
}, { timestamps: true });

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);
export default User;
