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

      // Google Translate free API has URL length limits (around 2000-8000 chars)
      // Since we are batching small UI strings, joining them is usually safe.
      // For a massive app, we'd chunk these, but for this app size, one call is fine.
      const combined = texts.join(DELIMITER);
      
      const urlParams = new URLSearchParams();
      urlParams.append("client", "gtx");
      urlParams.append("sl", sourceLang);
      urlParams.append("tl", targetLang);
      urlParams.append("dt", "t");
      urlParams.append("q", combined);

      const url = `https://translate.googleapis.com/translate_a/single?${urlParams.toString()}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Translation API returned ${response.status}`);
      }

      const data = await response.json();

      let translatedText = "";
      if (data && data[0]) {
        for (const segment of data[0]) {
          if (segment[0]) {
            translatedText += segment[0];
          }
        }
      }

      // Split the translated text back into an array using the delimiter
      // Google sometimes adds spaces around the delimiter, so we use regex
      const translatedTexts = translatedText ? translatedText.split(/\s*\|\|\|\s*/).map(s => s.trim()) : texts;

      // Ensure the returned array length matches the input length to avoid misalignments
      if (translatedTexts.length !== texts.length) {
         console.warn("Translation alignment mismatch. Falling back to original texts.");
         return res.json({ translatedTexts: texts, source: sourceLang, target: targetLang, fallback: true });
      }

      res.json({
        translatedTexts,
        source: sourceLang,
        target: targetLang,
      });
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
