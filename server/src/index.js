import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path, { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirnameSrc = dirname(__filename);
dotenv.config({ path: join(__dirnameSrc, "..", "..", ".env") });

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.js";
import timelineRoutes from "./routes/timeline.js";
import checklistRoutes from "./routes/checklist.js";
import learnRoutes from "./routes/learn.js";
import chatRoutes from "./routes/chat.js";
import translateRoutes from "./routes/translate.js";
import { getDb } from "./db/database.js";
import { errorHandler } from "./middleware/errorHandler.js";

// ── Environment Validation ──
if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "super-secret-key") {
  console.warn("SECURITY WARNING: JWT_SECRET is not securely configured. Using default for development.");
  if (process.env.NODE_ENV === "production") {
    console.error("FATAL: JWT_SECRET must be configured in production.");
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'"],
      connectSrc: ["'self'", "https://translate.googleapis.com", "http://localhost:*", "ws://localhost:*"],
      imgSrc: ["'self'", "data:"],
    },
  },
}));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10kb" })); // Stricter payload limit

// ── Rate Limiting ──
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // Strict limit for auth
  message: { error: "Too many attempts. Please try again later." }
});

const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10, // 10 messages per minute
  message: { error: "Chat rate limit exceeded." }
});

// ── Static Files ──
const publicPath = path.join(process.cwd(), "server", "public");
app.use(express.static(publicPath));

// ── Routes ──
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/timeline", timelineRoutes);
app.use("/api/checklist", checklistRoutes);
app.use("/api/learn", learnRoutes);
app.use("/api/chat", chatLimiter, chatRoutes);
app.use("/api/translate", translateRoutes);

// ── SPA Fallback ──
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API route not found" });
  res.sendFile(path.join(publicPath, "index.html"));
});

// ── Health check ──
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", version: "1.0.0" });
});

// ── Centralized Error Handling ──
app.use(errorHandler);

// ── Initialize DB and start server ──
try {
  getDb(); 
  console.log("Database initialized");
  app.listen(PORT, () => {
    console.log(`ElectionGuide Production Server running on port ${PORT}`);
  });
} catch (err) {
  console.error("Critical Startup Failure:", err.message);
  process.exit(1);
}

export default app;
