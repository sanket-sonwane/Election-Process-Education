import { Router } from "express";
import { param } from "express-validator";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getDb } from "../db/database.js";
import { CHECKLIST_TASKS } from "../data/content.js";

const router = Router();

// GET /api/checklist
router.get("/", authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(req.userId);

    if (!user || !user.user_type) {
      return res.status(400).json({ error: "Please select a user type first" });
    }

    const tasks = CHECKLIST_TASKS[user.user_type];
    if (!tasks) {
      return res.status(400).json({ error: "Invalid user type" });
    }

    // Get user's checked items
    const checkedItems = db
      .prepare("SELECT task_id, checked_at FROM user_checklist WHERE user_id = ? AND checked = 1")
      .all(req.userId);
    const checkedMap = new Map(checkedItems.map((r) => [r.task_id, r.checked_at]));

    const enrichedTasks = tasks.map((task) => ({
      ...task,
      checked: checkedMap.has(task.id),
      checkedAt: checkedMap.get(task.id) || null,
    }));

    const checkedCount = checkedItems.length;
    const totalCount = tasks.length;
    const progress = Math.round((checkedCount / totalCount) * 100);

    res.json({
      tasks: enrichedTasks,
      userType: user.user_type,
      progress,
      checkedCount,
      totalCount,
      isComplete: checkedCount === totalCount,
    });
  } catch (err) {
    console.error("Checklist error:", err.message);
    res.status(500).json({ error: "Failed to load checklist" });
  }
});

// PATCH /api/checklist/:taskId
router.patch(
  "/:taskId",
  authMiddleware,
  validate([
    param("taskId").matches(/^ck-\d+$/).withMessage("Invalid task ID format"),
  ]),
  (req, res) => {
    try {
      const db = getDb();
      const { taskId } = req.params;
      const user = db.prepare("SELECT user_type FROM users WHERE id = ?").get(req.userId);

      if (!user || !user.user_type) {
        return res.status(400).json({ error: "Please select a user type first" });
      }

      // Verify task exists for this user type
      const tasks = CHECKLIST_TASKS[user.user_type];
      const task = tasks?.find((t) => t.id === taskId);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }

      // Toggle the checked state
      const existing = db
        .prepare("SELECT id, checked FROM user_checklist WHERE user_id = ? AND task_id = ?")
        .get(req.userId, taskId);

      if (existing) {
        const newChecked = existing.checked ? 0 : 1;
        db.prepare(
          "UPDATE user_checklist SET checked = ?, checked_at = ? WHERE id = ?"
        ).run(newChecked, newChecked ? new Date().toISOString() : null, existing.id);
      } else {
        db.prepare(
          "INSERT INTO user_checklist (user_id, task_id, checked, checked_at) VALUES (?, ?, 1, ?)"
        ).run(req.userId, taskId, new Date().toISOString());
      }

      // Return updated state
      const checkedCount = db
        .prepare("SELECT COUNT(*) as count FROM user_checklist WHERE user_id = ? AND checked = 1")
        .get(req.userId).count;
      const totalCount = tasks.length;

      res.json({
        taskId,
        checked: existing ? !existing.checked : true,
        progress: Math.round((checkedCount / totalCount) * 100),
        checkedCount,
        totalCount,
        isComplete: checkedCount === totalCount,
      });
    } catch (err) {
      console.error("Toggle checklist error:", err.message);
      res.status(500).json({ error: "Failed to update checklist" });
    }
  }
);

export default router;
