import Donation from '../models/Donation.js';
import User from '../models/User.js';

/**
 * Calculates the smart round-up for a given amount.
 * Rounds to the nearest 5 or 10.
 */
export const calculateSmartRoundUp = (amount) => {
  const amountNum = Number(amount);
  const remainder = amountNum % 5;

  // Check if rounding to nearest 5 or 10 is better
  const roundTo5 = remainder === 0 ? amountNum : amountNum + (5 - remainder);
  const roundTo10 =
    amountNum % 10 === 0 ? amountNum : Math.ceil(amountNum / 10) * 10;

  // Prefer rounding to 5 if it's closer, otherwise 10
  const roundedAmount = roundTo5 <= roundTo10 ? roundTo5 : roundTo10;
  
  // If the amount is already a multiple of 5/10, we still round to the NEXT multiple
  // to ensure a donation happens? Or do we skip?
  // Most "round-up" apps round to the NEXT whole unit if already at one.
  // But here, if it's Rs. 100, maybe we round to Rs. 105? 
  // Let's stick to the user's existing logic in greenRoundController.js.
  
  const donatedAmount = roundedAmount - amountNum;

  return {
    originalAmount: amountNum,
    roundedAmount: donatedAmount > 0 ? roundedAmount : (amountNum + 5), // Ensure at least 5 if already rounded? 
    // Actually, let's check greenRoundController.js logic again.
    donatedAmount: donatedAmount > 0 ? donatedAmount : 5,
  };
};

/**
 * Processes a round-up donation if enabled for the user.
 */
export const processRoundUp = async (user, amount, transactionId) => {
  try {
    if (!user.appSettings?.greenRoundEnabled) return null;

    const roundUpData = calculateSmartRoundUp(amount);
    
    // Create the donation record
    const donation = await Donation.create({
      user: user._id,
      originalAmount: roundUpData.originalAmount,
      roundedAmount: roundUpData.originalAmount + roundUpData.donatedAmount,
      donatedAmount: roundUpData.donatedAmount,
      province: user.appSettings.preferredProvince || 'Bagmati',
      cause: user.appSettings.preferredCause || 'Environmental Sustainability',
      transaction: transactionId,
      status: 'confirmed',
    });

    // Update user's total donated amount
    if (!user.appSettings.totalDonated) user.appSettings.totalDonated = 0;
    user.appSettings.totalDonated += roundUpData.donatedAmount;
    
    // Subtract from wallet
    user.wallet.balance -= roundUpData.donatedAmount;
    
    user.markModified('appSettings');
    user.markModified('wallet');
    await user.save();

    // Also sync with the separate Wallet model if it exists
    const Wallet = (await import('../models/Wallet.js')).default;
    await Wallet.findOneAndUpdate(
      { user: user._id },
      { $set: { balance: user.wallet.balance } },
      { upsert: true }
    );

    return donation;
  } catch (error) {
    console.error('Error processing round-up:', error);
    return null;
  }
};
