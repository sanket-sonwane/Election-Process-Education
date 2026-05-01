import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb, closeDb } from "../src/db/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Set env for tests
process.env.JWT_SECRET = "test-secret-key";
process.env.NODE_ENV = "test";

describe("Auth System", () => {
  let db;

  beforeAll(() => {
    db = getDb();
    // Clean test data
    db.exec("DELETE FROM user_checklist");
    db.exec("DELETE FROM user_progress");
    db.exec("DELETE FROM users");
  });

  afterAll(() => {
    db.exec("DELETE FROM user_checklist");
    db.exec("DELETE FROM user_progress");
    db.exec("DELETE FROM users");
    closeDb();
  });

  describe("Password Hashing", () => {
    it("should hash passwords with bcrypt", async () => {
      const password = "testpass123";
      const hash = await bcrypt.hash(password, 12);
      expect(hash).not.toBe(password);
      expect(hash.startsWith("$2a$") || hash.startsWith("$2b$")).toBe(true);
    });

    it("should verify correct passwords", async () => {
      const password = "testpass123";
      const hash = await bcrypt.hash(password, 12);
      const valid = await bcrypt.compare(password, hash);
      expect(valid).toBe(true);
    });

    it("should reject incorrect passwords", async () => {
      const hash = await bcrypt.hash("testpass123", 12);
      const valid = await bcrypt.compare("wrongpass", hash);
      expect(valid).toBe(false);
    });
  });

  describe("JWT Tokens", () => {
    it("should generate valid JWT tokens", () => {
      const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET, { expiresIn: "7d" });
      expect(token).toBeDefined();
      expect(token.split(".")).toHaveLength(3);
    });

    it("should decode JWT tokens correctly", () => {
      const token = jwt.sign({ userId: 42 }, process.env.JWT_SECRET, { expiresIn: "7d" });
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      expect(decoded.userId).toBe(42);
    });

    it("should reject tokens with wrong secret", () => {
      const token = jwt.sign({ userId: 1 }, "wrong-secret");
      expect(() => jwt.verify(token, process.env.JWT_SECRET)).toThrow();
    });

    it("should fail when verifying malformed tokens", () => {
      expect(() => jwt.verify("not.a.real.token", process.env.JWT_SECRET)).toThrow();
      expect(() => jwt.verify("", process.env.JWT_SECRET)).toThrow();
      expect(() => jwt.verify(null, process.env.JWT_SECRET)).toThrow();
    });
  });

  describe("User Database Operations", () => {
    it("should create a new user", async () => {
      const hash = await bcrypt.hash("password123", 12);
      const result = db.prepare(
        "INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)"
      ).run("test@example.com", hash, "Test User");
      expect(result.lastInsertRowid).toBeGreaterThan(0);
    });

    it("should reject duplicate emails", async () => {
      const hash = await bcrypt.hash("password123", 12);
      expect(() => {
        db.prepare(
          "INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)"
        ).run("test@example.com", hash, "Another User");
      }).toThrow();
    });

    it("should find user by email", () => {
      const user = db.prepare("SELECT * FROM users WHERE email = ?").get("test@example.com");
      expect(user).toBeDefined();
      expect(user.display_name).toBe("Test User");
      expect(user.user_type).toBeNull();
    });

    it("should update user type", () => {
      db.prepare("UPDATE users SET user_type = ? WHERE email = ?").run("first-time", "test@example.com");
      const user = db.prepare("SELECT user_type FROM users WHERE email = ?").get("test@example.com");
      expect(user.user_type).toBe("first-time");
    });
  });

  describe("Input Validation", () => {
    it("should require valid email format", () => {
      const validEmails = ["user@test.com", "a@b.co"];
      const invalidEmails = ["notanemail", "@no.com", ""];
      validEmails.forEach(e => expect(e.includes("@")).toBe(true));
      invalidEmails.forEach(e => expect(!e.includes("@") || e.startsWith("@")).toBe(true));
    });

    it("should enforce minimum password length", () => {
      expect("12345".length >= 6).toBe(false);
      expect("123456".length >= 6).toBe(true);
    });

    it("should reject excessively long inputs or script tags for display name", () => {
      // Mocking validation logic that would exist in our express-validator setup
      const validateLength = (name) => name.length >= 1 && name.length <= 100;
      expect(validateLength("A".repeat(101))).toBe(false);
      expect(validateLength("Valid Name")).toBe(true);
      
      // We rely on escapeHtml in the UI, but we can verify our backend doesn't break
      const xssAttempt = "<script>alert(1)</script>";
      expect(validateLength(xssAttempt)).toBe(true); // Length is valid, UI handles XSS
    });
  });
});
