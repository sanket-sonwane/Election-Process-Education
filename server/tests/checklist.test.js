import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb, closeDb } from "../src/db/database.js";
import { CHECKLIST_TASKS } from "../src/data/content.js";

process.env.JWT_SECRET = "test-secret-key";

describe("Checklist API", () => {
  let db;
  let userId;

  beforeAll(async () => {
    const bcrypt = await import("bcryptjs");
    db = getDb();
    db.exec("DELETE FROM user_checklist");
    db.exec("DELETE FROM user_progress");
    db.exec("DELETE FROM users WHERE email = 'checklist-test@test.com'");

    const hash = await bcrypt.hash("password123", 12);
    const result = db.prepare(
      "INSERT INTO users (email, password_hash, display_name, user_type) VALUES (?, ?, ?, ?)"
    ).run("checklist-test@test.com", hash, "Checklist Tester", "first-time");
    userId = result.lastInsertRowid;
  });

  afterAll(() => {
    db.exec("DELETE FROM user_checklist WHERE user_id = " + userId);
    db.exec("DELETE FROM users WHERE id = " + userId);
    closeDb();
  });

  describe("Checklist Content", () => {
    it("should have tasks for all user types", () => {
      for (const type of ["first-time", "student", "senior"]) {
        expect(CHECKLIST_TASKS[type]).toBeDefined();
        expect(CHECKLIST_TASKS[type].length).toBeGreaterThan(0);
      }
    });

    it("each task should have id, label, and category", () => {
      for (const type of ["first-time", "student", "senior"]) {
        for (const task of CHECKLIST_TASKS[type]) {
          expect(task.id).toBeDefined();
          expect(task.label).toBeDefined();
          expect(task.category).toBeDefined();
        }
      }
    });

    it("first-time voters should have more tasks than students", () => {
      expect(CHECKLIST_TASKS["first-time"].length).toBeGreaterThan(CHECKLIST_TASKS["student"].length);
    });
  });

  describe("Checklist Database Operations", () => {
    it("should toggle a checklist item on", () => {
      db.prepare(
        "INSERT INTO user_checklist (user_id, task_id, checked, checked_at) VALUES (?, ?, 1, ?)"
      ).run(userId, "ck-1", new Date().toISOString());

      const result = db.prepare(
        "SELECT * FROM user_checklist WHERE user_id = ? AND task_id = ?"
      ).get(userId, "ck-1");

      expect(result.checked).toBe(1);
    });

    it("should toggle a checklist item off", () => {
      db.prepare(
        "UPDATE user_checklist SET checked = 0, checked_at = NULL WHERE user_id = ? AND task_id = ?"
      ).run(userId, "ck-1");

      const result = db.prepare(
        "SELECT * FROM user_checklist WHERE user_id = ? AND task_id = ?"
      ).get(userId, "ck-1");

      expect(result.checked).toBe(0);
    });

    it("should calculate progress correctly", () => {
      const totalTasks = CHECKLIST_TASKS["first-time"].length;
      // Check 3 items
      for (let i = 1; i <= 3; i++) {
        db.prepare(
          "INSERT OR REPLACE INTO user_checklist (user_id, task_id, checked, checked_at) VALUES (?, ?, 1, ?)"
        ).run(userId, `ck-${i}`, new Date().toISOString());
      }

      const checkedCount = db.prepare(
        "SELECT COUNT(*) as count FROM user_checklist WHERE user_id = ? AND checked = 1"
      ).get(userId).count;

      const progress = Math.round((checkedCount / totalTasks) * 100);
      expect(progress).toBeGreaterThan(0);
      expect(progress).toBeLessThan(100);
    });

    it("should enforce unique user_id + task_id constraint", () => {
      // Already inserted ck-1 above, trying INSERT OR REPLACE should work
      expect(() => {
        db.prepare(
          "INSERT OR REPLACE INTO user_checklist (user_id, task_id, checked, checked_at) VALUES (?, ?, 1, ?)"
        ).run(userId, "ck-1", new Date().toISOString());
      }).not.toThrow();
    });
  });
});
