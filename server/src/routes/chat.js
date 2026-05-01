import { Router } from "express";
import { body } from "express-validator";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { CHAT_RESPONSES, FALLBACK_RESPONSE } from "../data/content.js";

import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

// POST /api/chat
router.post(
  "/",
  authMiddleware,
  validate([
    body("message").trim().isLength({ min: 1, max: 1000 }).withMessage("Message is required (max 1000 chars)"),
  ]),
  asyncHandler(async (req, res) => {
    const { message } = req.body;
    const lowerMessage = message.toLowerCase();

    // Find best matching response using keyword scoring
    let bestMatch = null;
    let bestScore = 0;

    for (const response of CHAT_RESPONSES) {
      let score = 0;
      for (const keyword of response.keywords) {
        if (lowerMessage.includes(keyword)) {
          score += keyword.length;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = response;
      }
    }

    const response = bestMatch && bestScore > 0 ? bestMatch : FALLBACK_RESPONSE;

    res.json({
      reply: {
        title: response.title,
        answer: response.answer,
        followUp: response.followUp,
        nextAction: response.nextAction,
      },
      matched: bestScore > 0,
    });
  })
);

export default router;
