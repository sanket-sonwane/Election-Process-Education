import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body } from "express-validator";
import { getDb } from "../db/database.js";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// POST /api/auth/register
router.post(
  "/register",
  validate([
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("displayName").trim().isLength({ min: 1, max: 100 }).withMessage("Display name is required"),
  ]),
  async (req, res) => {
    try {
      const { email, password, displayName } = req.body;
      const db = getDb();

      const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
      if (existing) {
        return res.status(409).json({ error: "Email already registered" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const result = db.prepare(
        "INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)"
      ).run(email, passwordHash, displayName);

      const token = jwt.sign({ userId: result.lastInsertRowid }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.status(201).json({
        token,
        user: {
          id: result.lastInsertRowid,
          email,
          displayName,
          userType: null,
          language: "en",
        },
      });
    } catch (err) {
      console.error("Register error:", err.message);
      res.status(500).json({ error: "Registration failed" });
    }
  }
);

// POST /api/auth/login
router.post(
  "/login",
  validate([
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ]),
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const db = getDb();

      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          userType: user.user_type,
          language: user.language,
        },
      });
    } catch (err) {
      console.error("Login error:", err.message);
      res.status(500).json({ error: "Login failed" });
    }
  }
);

// GET /api/auth/me
router.get("/me", authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare("SELECT id, email, display_name, user_type, language, created_at FROM users WHERE id = ?").get(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      userType: user.user_type,
      language: user.language,
      createdAt: user.created_at,
    });
  } catch (err) {
    console.error("Get profile error:", err.message);
    res.status(500).json({ error: "Failed to get profile" });
  }
});

// PATCH /api/auth/profile
router.patch(
  "/profile",
  authMiddleware,
  validate([
    body("userType").optional().isIn(["first-time", "student", "senior"]).withMessage("Invalid user type"),
    body("language").optional().isLength({ min: 2, max: 5 }).withMessage("Invalid language code"),
    body("displayName").optional().trim().isLength({ min: 1, max: 100 }).withMessage("Invalid display name"),
  ]),
  (req, res) => {
    try {
      const db = getDb();
      const updates = [];
      const values = [];

      if (req.body.userType !== undefined) {
        updates.push("user_type = ?");
        values.push(req.body.userType);
      }
      if (req.body.language !== undefined) {
        updates.push("language = ?");
        values.push(req.body.language);
      }
      if (req.body.displayName !== undefined) {
        updates.push("display_name = ?");
        values.push(req.body.displayName);
      }

      if (updates.length === 0) {
        return res.status(400).json({ error: "No fields to update" });
      }

      values.push(req.userId);
      db.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).run(...values);

      const user = db.prepare("SELECT id, email, display_name, user_type, language FROM users WHERE id = ?").get(req.userId);
      res.json({
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        userType: user.user_type,
        language: user.language,
      });
    } catch (err) {
      console.error("Update profile error:", err.message);
      res.status(500).json({ error: "Failed to update profile" });
    }
  }
);

export default router;
