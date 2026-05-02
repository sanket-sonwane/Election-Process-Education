import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";

const router = Router();

const DELIMITER = " \n|||\n ";

// POST /api/translate
router.post(
  "/",
  validate([
    body("texts").isArray({ min: 1 }).withMessage("Texts array is required"),
    body("texts.*").isString().withMessage("Texts must be an array of strings"),
    body("targetLang").isLength({ min: 2, max: 5 }).withMessage("Target language code is required"),
    body("sourceLang").optional().isLength({ min: 2, max: 5 }),
  ]),
  async (req, res) => {
    try {
      const { texts, targetLang, sourceLang = "en" } = req.body;

      if (targetLang === sourceLang) {
        return res.json({ translatedTexts: texts, source: sourceLang, target: targetLang });
      }

      const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
      if (!apiKey) {
        console.warn("GOOGLE_TRANSLATE_API_KEY not set — returning original texts");
        return res.json({ translatedTexts: texts, source: sourceLang, target: targetLang, fallback: true });
      }

      // Official Cloud Translation API v2 (RELIABILITY-1)
      // Batch all texts in a single request; each element maps 1:1 to a translated result.
      const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: texts,
          source: sourceLang,
          target: targetLang,
          format: "text",
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Cloud Translation API error ${response.status}: ${errBody}`);
      }

      const data = await response.json();
      const translatedTexts = data.data.translations.map(t => t.translatedText);

      if (translatedTexts.length !== texts.length) {
        console.warn("Translation alignment mismatch. Falling back to original texts.");
        return res.json({ translatedTexts: texts, source: sourceLang, target: targetLang, fallback: true });
      }

      res.json({ translatedTexts, source: sourceLang, target: targetLang });
    } catch (err) {
      console.error("Translation error:", err.message);
      // Return original texts as fallback
      res.json({
        translatedTexts: req.body.texts,
        source: req.body.sourceLang || "en",
        target: req.body.targetLang,
        fallback: true,
      });
    }
  }
);

export default router;
