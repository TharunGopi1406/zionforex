require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const SubscriptionPlan = require("./models/SubscriptionPlan");
const CurrencyRate = require("./models/CurrencyRate");

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      SubscriptionPlan.deleteMany(),
      CurrencyRate.deleteMany(),
    ]);

    const plans = await SubscriptionPlan.insertMany([
      {
        plan_name: "Basic",
        plan_price: 0,
        discount_percentage: 0,
        alert_limit: 2,
        support_priority: "Standard Support",
        duration_days: 30,
        benefits: ["0% Fee Discount", "2 Rate Alerts", "Standard Support"],
        popular: false,
      },
      {
        plan_name: "Silver",
        plan_price: 199,
        discount_percentage: 5,
        alert_limit: 5,
        support_priority: "Priority Email Support",
        duration_days: 30,
        benefits: ["5% Fee Discount", "5 Rate Alerts", "Priority Email Support"],
        popular: false,
      },
      {
        plan_name: "Gold",
        plan_price: 499,
        discount_percentage: 10,
        alert_limit: 15,
        support_priority: "Dedicated Desk Support",
        duration_days: 30,
        benefits: ["10% Fee Discount", "15 Rate Alerts", "Dedicated Desk Support"],
        popular: true,
      },
      {
        plan_name: "Platinum",
        plan_price: 999,
        discount_percentage: 15,
        alert_limit: "Unlimited",
        support_priority: "24/7 VIP Representative",
        duration_days: 30,
        benefits: ["15% Fee Discount", "Unlimited Rate Alerts", "24/7 VIP Representative"],
        popular: false,
      },
    ]);

    const goldPlan = plans.find((p) => p.plan_name === "Gold");
    const hashedPassword = await bcrypt.hash("Zion@123", 10);

    await User.insertMany([
      {
        full_name: "Priya Sharma",
        email: "customer@zionforex.com",
        password: hashedPassword,
        phone: "+91 98765 43210",
        role: "customer",
        verification_status: "approved",
        active_plan_id: goldPlan._id,
        watchlist: ["USD", "EUR", "GBP"],
      },
      {
        full_name: "Rohan Nair",
        email: "employee@zionforex.com",
        password: hashedPassword,
        phone: "+91 98765 11111",
        role: "employee",
        verification_status: "approved",
      },
      {
        full_name: "Arjun Menon",
        email: "admin@zionforex.com",
        password: hashedPassword,
        phone: "+91 98765 00000",
        role: "admin",
        verification_status: "approved",
      },
    ]);

    await CurrencyRate.insertMany([
      {
        currency_code: "USD",
        currency_name: "US Dollar",
        flag: "🇺🇸",
        current_rate: 84.85,
        change_24h: 0.24,
        high_24h: 85.1,
        low_24h: 84.55,
        service_charge_percent: 1.25,
        history: [
          { label: "Mon", rate: 84.4 },
          { label: "Tue", rate: 84.55 },
          { label: "Wed", rate: 84.7 },
          { label: "Thu", rate: 84.65 },
          { label: "Fri", rate: 84.85 },
        ],
      },
      {
        currency_code: "EUR",
        currency_name: "Euro",
        flag: "🇪🇺",
        current_rate: 91.2,
        change_24h: -0.15,
        high_24h: 91.6,
        low_24h: 90.9,
        service_charge_percent: 1.5,
        history: [
          { label: "Mon", rate: 91.4 },
          { label: "Tue", rate: 91.35 },
          { label: "Wed", rate: 91.1 },
          { label: "Thu", rate: 91.25 },
          { label: "Fri", rate: 91.2 },
        ],
      },
      {
        currency_code: "GBP",
        currency_name: "British Pound",
        flag: "🇬🇧",
        current_rate: 107.4,
        change_24h: 0.42,
        high_24h: 107.8,
        low_24h: 106.9,
        service_charge_percent: 1.5,
        history: [
          { label: "Mon", rate: 106.8 },
          { label: "Tue", rate: 107.0 },
          { label: "Wed", rate: 107.15 },
          { label: "Thu", rate: 107.3 },
          { label: "Fri", rate: 107.4 },
        ],
      },
      {
        currency_code: "AED",
        currency_name: "UAE Dirham",
        flag: "🇦🇪",
        current_rate: 23.1,
        change_24h: 0.05,
        high_24h: 23.18,
        low_24h: 23.02,
        service_charge_percent: 1.0,
        history: [
          { label: "Mon", rate: 23.02 },
          { label: "Tue", rate: 23.05 },
          { label: "Wed", rate: 23.08 },
          { label: "Thu", rate: 23.09 },
          { label: "Fri", rate: 23.1 },
        ],
      },
    ]);

    console.log("Seed complete: 4 plans, 3 demo users (Password: Zion@123), and 4 currencies added.");
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
};

seedDatabase();
