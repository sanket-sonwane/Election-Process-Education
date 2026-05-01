import { Router } from "express";
import { param } from "express-validator";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getDb } from "../db/database.js";
import { LEARN_STEPS } from "../data/content.js";

const router = Router();

// GET /api/learn/steps
router.get("/steps", authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(req.userId);

    if (!user || !user.user_type) {
      return res.status(400).json({ error: "Please select a user type first" });
    }

    const steps = LEARN_STEPS[user.user_type];
    if (!steps) {
      return res.status(400).json({ error: "Invalid user type" });
    }

    // Get user's completed steps
    const completedSteps = db
      .prepare("SELECT step_id, completed_at FROM user_progress WHERE user_id = ? AND completed = 1")
      .all(req.userId);
    const completedMap = new Map(completedSteps.map((r) => [r.step_id, r.completed_at]));

    const enrichedSteps = steps.map((step, index) => ({
      ...step,
      completed: completedMap.has(step.id),
      completedAt: completedMap.get(step.id) || null,
      stepNumber: index + 1,
      totalSteps: steps.length,
    }));

    const completedCount = completedSteps.length;

    res.json({
      steps: enrichedSteps,
      userType: user.user_type,
      completedCount,
      totalSteps: steps.length,
      progress: Math.round((completedCount / steps.length) * 100),
      isComplete: completedCount === steps.length,
    });
  } catch (err) {
    console.error("Learn steps error:", err.message);
    res.status(500).json({ error: "Failed to load learning steps" });
  }
});

// PATCH /api/learn/steps/:stepId/complete
router.patch(
  "/steps/:stepId/complete",
  authMiddleware,
  validate([
    param("stepId").matches(/^(ft|st|sr)-\d+$/).withMessage("Invalid step ID format"),
  ]),
  (req, res) => {
    try {
      const db = getDb();
      const { stepId } = req.params;
      const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(req.userId);

      if (!user || !user.user_type) {
        return res.status(400).json({ error: "Please select a user type first" });
      }

      const steps = LEARN_STEPS[user.user_type];
      const step = steps?.find((s) => s.id === stepId);
      if (!step) {
        return res.status(404).json({ error: "Step not found" });
      }

      // Mark step as completed (upsert)
      const existing = db
        .prepare("SELECT id FROM user_progress WHERE user_id = ? AND step_id = ?")
        .get(req.userId, stepId);

      if (existing) {
        db.prepare(
          "UPDATE user_progress SET completed = 1, completed_at = ? WHERE id = ?"
        ).run(new Date().toISOString(), existing.id);
      } else {
        db.prepare(
          "INSERT INTO user_progress (user_id, step_id, completed, completed_at) VALUES (?, ?, 1, ?)"
        ).run(req.userId, stepId, new Date().toISOString());
      }

      const completedCount = db
        .prepare("SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND completed = 1")
        .get(req.userId).count;

      const isComplete = completedCount >= steps.length;

      res.json({
        stepId,
        completed: true,
        completedCount,
        totalSteps: steps.length,
        progress: Math.round((completedCount / steps.length) * 100),
        isComplete,
        nextStep: isComplete ? null : steps[completedCount]?.id || null,
      });
    } catch (err) {
      console.error("Complete step error:", err.message);
      res.status(500).json({ error: "Failed to complete step" });
    }
  }
);

export default router;
