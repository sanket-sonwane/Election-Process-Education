import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb, closeDb } from "../src/db/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { LEARN_STEPS, CHECKLIST_TASKS, TIMELINE_STAGES, CHAT_RESPONSES, FALLBACK_RESPONSE } from "../src/data/content.js";

process.env.JWT_SECRET = "test-secret-key";

describe("Integration Tests — Full User Journey", () => {
  let db;
  let userId;
  let token;

  beforeAll(async () => {
    db = getDb();
    db.exec("DELETE FROM user_checklist");
    db.exec("DELETE FROM user_progress");
    db.exec("DELETE FROM users WHERE email = 'integration@test.com'");
  });

  afterAll(() => {
    if (userId) {
      db.exec(`DELETE FROM user_checklist WHERE user_id = ${userId}`);
      db.exec(`DELETE FROM user_progress WHERE user_id = ${userId}`);
      db.exec(`DELETE FROM users WHERE id = ${userId}`);
    }
    closeDb();
  });

  it("Step 1: Register a new user", async () => {
    const hash = await bcrypt.hash("testpass123", 12);
    const result = db.prepare(
      "INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)"
    ).run("integration@test.com", hash, "Integration Tester");

    userId = result.lastInsertRowid;
    token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

    expect(userId).toBeGreaterThan(0);
    expect(token).toBeDefined();
  });

  it("Step 2: Set user type to first-time voter", () => {
    db.prepare("UPDATE users SET user_type = ? WHERE id = ?").run("first-time", userId);
    const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(userId);
    expect(user.user_type).toBe("first-time");
  });

  it("Step 3: Get personalized learn steps", () => {
    const steps = LEARN_STEPS["first-time"];
    expect(steps.length).toBe(5);
    expect(steps[0].id).toBe("ft-1");
    expect(steps[0].title).toContain("Election");
  });

  it("Step 4: Complete first learn step", () => {
    db.prepare(
      "INSERT INTO user_progress (user_id, step_id, completed, completed_at) VALUES (?, ?, 1, ?)"
    ).run(userId, "ft-1", new Date().toISOString());

    const completed = db.prepare(
      "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND completed = 1"
    ).get(userId);

    expect(completed.count).toBe(1);
  });

  it("Step 5: Get updated timeline reflecting progress", () => {
    const stages = TIMELINE_STAGES["first-time"];
    const completedCount = db.prepare(
      "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND completed = 1"
    ).get(userId).count;

    const enrichedStages = stages.map((stage, index) => ({
      ...stage,
      status: index < completedCount ? "completed" : index === completedCount ? "current" : "upcoming",
    }));

    expect(enrichedStages[0].status).toBe("completed");
    expect(enrichedStages[1].status).toBe("current");
    expect(enrichedStages[2].status).toBe("upcoming");
  });

  it("Step 6: Toggle checklist tasks", () => {
    const tasks = CHECKLIST_TASKS["first-time"];
    // Complete first 3 tasks
    for (let i = 0; i < 3; i++) {
      db.prepare(
        "INSERT INTO user_checklist (user_id, task_id, checked, checked_at) VALUES (?, ?, 1, ?)"
      ).run(userId, tasks[i].id, new Date().toISOString());
    }

    const checkedCount = db.prepare(
      "SELECT COUNT(*) as count FROM user_checklist WHERE user_id = ? AND checked = 1"
    ).get(userId).count;

    expect(checkedCount).toBe(3);

    const progress = Math.round((checkedCount / tasks.length) * 100);
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(100);
  });

  it("Step 7: Chat keyword matching works", () => {
    const message = "how do I register to vote?";
    const lowerMessage = message.toLowerCase();

    let bestMatch = null;
    let bestScore = 0;
    for (const response of CHAT_RESPONSES) {
      let score = 0;
      for (const keyword of response.keywords) {
        if (lowerMessage.includes(keyword)) score += keyword.length;
      }
      if (score > bestScore) { bestScore = score; bestMatch = response; }
    }

    expect(bestMatch).not.toBeNull();
    expect(bestMatch.title).toContain("Register");
    expect(bestMatch.answer).toContain("vote.gov");
  });

  it("Step 8: Fallback response for unknown queries", () => {
    const message = "xyzzy random gibberish";
    const lowerMessage = message.toLowerCase();

    let bestScore = 0;
    for (const response of CHAT_RESPONSES) {
      let score = 0;
      for (const keyword of response.keywords) {
        if (lowerMessage.includes(keyword)) score += keyword.length;
      }
      if (score > bestScore) bestScore = score;
    }

    expect(bestScore).toBe(0);
    expect(FALLBACK_RESPONSE.title).toBe("I Can Help!");
  });

  it("Step 9: Complete all steps - Ready to Vote", () => {
    const steps = LEARN_STEPS["first-time"];
    for (const step of steps) {
      db.prepare(
        "INSERT OR REPLACE INTO user_progress (user_id, step_id, completed, completed_at) VALUES (?, ?, 1, ?)"
      ).run(userId, step.id, new Date().toISOString());
    }

    const completedCount = db.prepare(
      "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND completed = 1"
    ).get(userId).count;

    expect(completedCount).toBe(steps.length);
    const isComplete = completedCount >= steps.length;
    expect(isComplete).toBe(true);
  });

  it("Step 10: Switch user type resets perspective", () => {
    db.prepare("UPDATE users SET user_type = ? WHERE id = ?").run("student", userId);
    const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(userId);
    expect(user.user_type).toBe("student");

    const studentSteps = LEARN_STEPS["student"];
    expect(studentSteps[0].id).toBe("st-1");
    expect(studentSteps[0].id).not.toBe("ft-1");
  });
});
