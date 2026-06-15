import "./config/env.js";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import uploadRoutes from "./routes/uploads.js";
import adminRoutes from "./routes/admin.js";
import userRoutes from "./routes/users.js";
import paymentRoutes from "./routes/payments.js";
import marketerRoutes from "./routes/marketers.js";
import { seedDemoSeller } from "./seed/seedDemoSeller.js";
import { seedDemoCustomer } from "./seed/seedDemoCustomer.js";
import { seedDemoProducts } from "./seed/seedDemoProducts.js";
import { seedDemoAdmin } from "./seed/seedDemoAdmin.js";

const app = express();
const port = Number(process.env.PORT || 5000);
const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:8080")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(hpp());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { message: "Too many requests, please try again later." }
});

app.use(cors({ origin: clientOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/", apiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/marketers", marketerRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);
  
  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV !== "production" ? { stack: err.stack } : {})
  });
});

const start = async () => {
  const mongoUri = process.env.MONGODB_URI;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!resendApiKey) {
    throw new Error("RESEND_API_KEY is required");
  }

  await mongoose.connect(mongoUri);
  await seedDemoAdmin();
  const demoSeller = await seedDemoSeller();
  await seedDemoCustomer();
  await seedDemoProducts(demoSeller);

  app.listen(port, () => {
    console.log(`API listening on ${port}`);
  });
};

start().catch(error => {
  console.error("Failed to start API", error);
  process.exit(1);
});
