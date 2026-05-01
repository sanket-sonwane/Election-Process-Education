import { describe, it, expect } from "vitest";
import { TIMELINE_STAGES } from "../src/data/content.js";

describe("Timeline API", () => {
  describe("Content by User Type", () => {
    it("should have timeline stages for first-time voters", () => {
      const stages = TIMELINE_STAGES["first-time"];
      expect(stages).toBeDefined();
      expect(stages.length).toBeGreaterThanOrEqual(5);
      expect(stages[0].title).toBeDefined();
      expect(stages[0].date).toBeDefined();
      expect(stages[0].description).toBeDefined();
    });

    it("should have timeline stages for students", () => {
      const stages = TIMELINE_STAGES["student"];
      expect(stages).toBeDefined();
      expect(stages.length).toBeGreaterThanOrEqual(4);
    });

    it("should have timeline stages for seniors", () => {
      const stages = TIMELINE_STAGES["senior"];
      expect(stages).toBeDefined();
      expect(stages.length).toBeGreaterThanOrEqual(4);
    });

    it("should have different content for each user type", () => {
      const ft = TIMELINE_STAGES["first-time"][0].title;
      const st = TIMELINE_STAGES["student"][0].title;
      const sr = TIMELINE_STAGES["senior"][0].title;
      // At least some should differ
      const allSame = ft === st && st === sr;
      expect(allSame).toBe(false);
    });

    it("should have valid status values in default stages", () => {
      const validStatuses = ["completed", "current", "upcoming"];
      for (const type of ["first-time", "student", "senior"]) {
        for (const stage of TIMELINE_STAGES[type]) {
          expect(validStatuses).toContain(stage.status);
        }
      }
    });

    it("each stage should have a unique ID within its type", () => {
      for (const type of ["first-time", "student", "senior"]) {
        const ids = TIMELINE_STAGES[type].map(s => s.id);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(ids.length);
      }
    });
  });
});
