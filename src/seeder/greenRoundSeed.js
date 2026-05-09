import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Donation from '../models/Donation.js';
import Wallet from '../models/Wallet.js';
import connectDB from '../config/db.js';

dotenv.config();

const PROVINCES = [
  'Koshi',
  'Madhesh',
  'Bagmati',
  'Gandaki',
  'Lumbini',
  'Karnali',
  'Sudurpashchim',
];

const MERCHANTS = [
  'WorldLink',
  'NTC',
  'Daraz',
  'Foodmandu',
  'Pathao',
  'Spotify',
  'Netflix',
  'NEA',
];

const CAUSES = [
  'Wildlife Conservation',
  'Forest Preservation',
  'National Parks',
  'Clean Rivers Nepal',
];

const CATEGORIES = [
  'Internet',
  'Telecom',
  'Shopping',
  'Food',
  'Transport',
  'Entertainment',
  'Utilities',
];

// Helper to calculate round-up (matching greenRoundHelper.js logic)
const calculateRoundUp = (amount) => {
  const remainder = amount % 5;
  const roundTo5 = remainder === 0 ? amount : amount + (5 - remainder);
  const roundTo10 = amount % 10 === 0 ? amount : Math.ceil(amount / 10) * 10;
  const roundedAmount = roundTo5 <= roundTo10 ? roundTo5 : roundTo10;
  const donatedAmount = roundedAmount - amount;

  return {
    original: amount,
    rounded: donatedAmount > 0 ? roundedAmount : amount + 5,
    donated: donatedAmount > 0 ? donatedAmount : 5,
  };
};

// Helper to get random date
const getRandomDate = (period) => {
  const now = new Date();
  if (period === 'weekly') {
    return new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);
  } else if (period === 'monthly') {
    return new Date(now.getFullYear(), now.getMonth(), 1 + Math.random() * 28);
  } else if (period === 'previous') {
    return new Date(now.getFullYear(), now.getMonth() - 1, 1 + Math.random() * 28);
  }
  return now;
};

const seedData = async () => {
  try {
    await connectDB();

    console.log('Cleaning existing data...');
    await User.deleteMany({});
    await Transaction.deleteMany({});
    await Donation.deleteMany({});
    await Wallet.deleteMany({});

    console.log('Creating users...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = [];
    
    // Add the specific Demo User first
    users.push({
      _id: '69fdabbcf923adec7bd512ad',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@email.com',
      password: hashedPassword,
      wallet: { balance: 25450, esewaId: 'ESEWA-9841-0001' },
      appSettings: {
        greenRoundEnabled: true,
        preferredProvince: 'Bagmati',
        preferredCause: 'Wildlife Conservation',
        totalDonated: 0,
      }
    });

    const nepaliNames = [
      'Bipul Chettri', 'Sita Ram', 'Maya Devi', 'Arjun Thapa', 'Priya Rai',
      'Sameer Gurung', 'Anjali Lama', 'Ramesh Magar', 'Kiran Shrestha', 'Sunita Joshi',
      'Bibek Poudel', 'Sarita Khatri', 'Nitesh Yadav', 'Rashmi Shah', 'Umesh Mahato',
      'Deepa Kc', 'Prakash Oli', 'Gita Biswakarma', 'Suman Tamang'
    ];

    for (let i = 0; i < nepaliNames.length; i++) {
      users.push({
        name: nepaliNames[i],
        email: `user${i}@example.com`,
        password: hashedPassword,
        wallet: { 
          balance: Math.floor(Math.random() * 50000) + 5000,
          esewaId: `ESEWA-9841-00${i + 10}`
        },
        appSettings: {
          greenRoundEnabled: Math.random() > 0.2,
          preferredProvince: PROVINCES[Math.floor(Math.random() * PROVINCES.length)],
          preferredCause: CAUSES[Math.floor(Math.random() * CAUSES.length)],
          totalDonated: 0,
        }
      });
    }

    const createdUsers = await User.insertMany(users);
    console.log(`${createdUsers.length} users created.`);

    // Create Wallets for users
    const wallets = createdUsers.map(user => ({
      user: user._id,
      balance: user.wallet.balance
    }));
    await Wallet.insertMany(wallets);

    console.log('Generating transactions and donations...');
    const allTransactions = [];
    const allDonations = [];

    for (const user of createdUsers) {
      // 5-10 transactions per user
      const txCount = Math.floor(Math.random() * 6) + 5;
      let userTotalDonated = 0;

      for (let j = 0; j < txCount; j++) {
        const merchantIdx = Math.floor(Math.random() * MERCHANTS.length);
        const amount = Math.floor(Math.random() * 4500) + 50;
        const period = j < 2 ? 'weekly' : j < 5 ? 'monthly' : 'previous';
        const date = getRandomDate(period);
        
        const tx = {
          user: user._id,
          type: 'DEBIT',
          amount: amount,
          merchant: MERCHANTS[merchantIdx],
          category: CATEGORIES[merchantIdx] || 'General',
          status: 'COMPLETED',
          date: date,
          createdAt: date
        };

        allTransactions.push(tx);

        // If GreenRound enabled, maybe create a donation
        if (user.appSettings.greenRoundEnabled && Math.random() > 0.3) {
          const roundUp = calculateRoundUp(amount);
          
          allDonations.push({
            user: user._id,
            originalAmount: roundUp.original,
            roundedAmount: roundUp.rounded,
            donatedAmount: roundUp.donated,
            province: user.appSettings.preferredProvince,
            cause: user.appSettings.preferredCause,
            status: 'confirmed',
            createdAt: date
          });
          
          userTotalDonated += roundUp.donated;
        }
      }
      
      // Update user total donated
      await User.findByIdAndUpdate(user._id, { 'appSettings.totalDonated': userTotalDonated });
    }

    // Insert transactions first to get IDs for donations (though we didn't link them yet in this batch)
    const createdTransactions = await Transaction.insertMany(allTransactions);
    
    // Link some donations to transactions for realism
    for (let k = 0; k < Math.min(allDonations.length, createdTransactions.length); k++) {
      allDonations[k].transaction = createdTransactions[k]._id;
    }
    
    await Donation.insertMany(allDonations);

    console.log(`${allTransactions.length} transactions created.`);
    console.log(`${allDonations.length} donations created.`);
    
    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
