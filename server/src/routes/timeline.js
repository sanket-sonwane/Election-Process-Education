import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getDb } from "../db/database.js";
import { TIMELINE_STAGES } from "../data/content.js";

const router = Router();

// GET /api/timeline
router.get("/", authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(req.userId);

    if (!user || !user.user_type) {
      return res.status(400).json({ error: "Please select a user type first" });
    }

    const stages = TIMELINE_STAGES[user.user_type];
    if (!stages) {
      return res.status(400).json({ error: "Invalid user type" });
    }

    // Get user's completed steps to dynamically update timeline status
    const completedSteps = db
      .prepare("SELECT step_id FROM user_progress WHERE user_id = ? AND completed = 1")
      .all(req.userId)
      .map((r) => r.step_id);

    const completedCount = completedSteps.length;
    const enrichedStages = stages.map((stage, index) => {
      let status;
      if (index < completedCount) {
        status = "completed";
      } else if (index === completedCount) {
        status = "current";
      } else {
        status = "upcoming";
      }
      return { ...stage, status };
    });

    res.json({
      stages: enrichedStages,
      userType: user.user_type,
      progress: Math.round((completedCount / stages.length) * 100),
    });
  } catch (err) {
    console.error("Timeline error:", err.message);
    res.status(500).json({ error: "Failed to load timeline" });
  }
});

export default router;
