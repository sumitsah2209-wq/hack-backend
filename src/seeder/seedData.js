import dotenv from "dotenv";
dotenv.config();

import connectDB from "../config/db.js";

import User from "../models/User.js";
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import RecurringPayment from "../models/RecurringPayment.js";
import Notification from "../models/Notification.js";
import PaymentSchedule from "../models/PaymentSchedule.js";

const seedDatabase = async () => {
  try {
    await connectDB();

    console.info("MongoDB connected for seeding...");

    // Clear old records
    await User.deleteMany();
    await Wallet.deleteMany();
    await Transaction.deleteMany();
    await RecurringPayment.deleteMany();
    await Notification.deleteMany();
    await PaymentSchedule.deleteMany();

    // Demo User
    const user = await User.create({
      name: "Demo User",
      email: "demo@esewa.com",
      password: "123456",
    });

    // Wallet
    await Wallet.create({
      user: user._id,
      balance: 12500,
      currency: "NPR",
    });

    // Transactions
    await Transaction.insertMany([
      {
        user: user._id,
        merchant: "WorldLink Internet",
        category: "Internet",
        amount: 1500,
        date: new Date("2026-01-05"),
        type: "DEBIT",
      },
      {
        user: user._id,
        merchant: "WorldLink Internet",
        category: "Internet",
        amount: 1500,
        date: new Date("2026-02-05"),
        type: "DEBIT",
      },
      {
        user: user._id,
        merchant: "WorldLink Internet",
        category: "Internet",
        amount: 1500,
        date: new Date("2026-03-05"),
        type: "DEBIT",
      },
      {
        user: user._id,
        merchant: "NEA Electricity",
        category: "Electricity",
        amount: 2300,
        date: new Date("2026-01-07"),
        type: "DEBIT",
      },
      {
        user: user._id,
        merchant: "NEA Electricity",
        category: "Electricity",
        amount: 2200,
        date: new Date("2026-02-08"),
        type: "DEBIT",
      },
      {
        user: user._id,
        merchant: "NTC Topup",
        category: "Mobile Recharge",
        amount: 200,
        date: new Date("2026-01-10"),
        type: "DEBIT",
      },
      {
        user: user._id,
        merchant: "NTC Topup",
        category: "Mobile Recharge",
        amount: 200,
        date: new Date("2026-02-09"),
        type: "DEBIT",
      }
    ]);

    // Recurring Payments
    const recurringPayments = await RecurringPayment.insertMany([
      {
        user: user._id,
        merchant: "WorldLink Internet",
        avgAmount: 1500,
        recurrenceType: "MONTHLY",
        nextDueDate: new Date("2026-06-05"),
        confidenceScore: 96,
        autoPayEnabled: true,
      },
      {
        user: user._id,
        merchant: "NEA Electricity",
        avgAmount: 2250,
        recurrenceType: "MONTHLY",
        nextDueDate: new Date("2026-06-07"),
        confidenceScore: 91,
        autoPayEnabled: false,
      },
      {
        user: user._id,
        merchant: "NTC Topup",
        avgAmount: 200,
        recurrenceType: "MONTHLY",
        nextDueDate: new Date("2026-06-09"),
        confidenceScore: 88,
        autoPayEnabled: true,
      }
    ]);

    // Notifications
    await Notification.insertMany([
      {
        user: user._id,
        title: "Upcoming Due Bill",
        message: "WorldLink Internet bill is due in 2 days.",
        type: "REMINDER",
      },
      {
        user: user._id,
        title: "Low Wallet Balance Risk",
        message: "Your wallet may be insufficient for NEA autopay.",
        type: "ALERT",
      }
    ]);

    // Payment Schedule
    await PaymentSchedule.insertMany([
      {
        user: user._id,
        recurringPayment: recurringPayments[0]._id,
        scheduledDate: new Date("2026-06-05"),
        amount: 1500,
      }
    ]);

    console.info("Seed data loaded successfully");
    console.info("DEMO USER ID:", user._id.toString());

    process.exit();
  } catch (error) {
    console.error("Seeding Error:", error);
    process.exit(1);
  }
};

seedDatabase();