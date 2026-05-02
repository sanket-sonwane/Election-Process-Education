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

  describe("Input Validation (via Express routes)", () => {
    it("should reject invalid email format with 400", async () => {
      const res = await (await import("supertest")).default(
        (await import("../src/index.js")).default
      )
        .post("/api/auth/register")
        .send({ email: "notanemail", password: "validpass", displayName: "Test" });
      expect(res.status).toBe(400);
    });

    it("should reject short password with 400", async () => {
      const res = await (await import("supertest")).default(
        (await import("../src/index.js")).default
      )
        .post("/api/auth/register")
        .send({ email: "valid@test.com", password: "123", displayName: "Test" });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/password/i);
    });

    it("should reject display name longer than 100 chars with 400", async () => {
      const res = await (await import("supertest")).default(
        (await import("../src/index.js")).default
      )
        .post("/api/auth/register")
        .send({ email: "valid2@test.com", password: "validpass", displayName: "A".repeat(101) });
      expect(res.status).toBe(400);
    });
  });
});
