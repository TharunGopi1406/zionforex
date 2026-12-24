const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const currencyRoutes = require("./routes/currencyRoutes");
const exchangeRoutes = require("./routes/exchangeRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const alertRoutes = require("./routes/alertRoutes");
const supportAdminRoutes = require("./routes/supportAdminRoutes");

connectDB();
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Zion Forex Backend API",
    mode: "enquiry-first",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/currencies", currencyRoutes);
app.use("/api/exchanges", exchangeRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/support-admin", supportAdminRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Zion Forex API running on http://localhost:${PORT}`);
});