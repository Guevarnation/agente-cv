import { describe, expect, test } from "bun:test";
import { buildInstructions } from "../src/prompt.ts";

// Ten digits with optional separators, optionally after a country code: any Mexican phone number.
const PHONE = /(?:\+?52[\s-]?)?\b\d{2,3}[\s-]?\d{3,4}[\s-]?\d{4}\b/;

describe("buildInstructions", () => {
  test("nothing sent to the model carries a phone number", () => {
    // The prompt embeds data/cv.json whole, so this also guards the CV file itself.
    expect(buildInstructions()).not.toMatch(PHONE);
  });

  test("operator notes are appended below the rules, never in place of them", () => {
    const base = buildInstructions();
    const withNotes = buildInstructions("  responde en verso  ");
    expect(withNotes.startsWith(base)).toBe(true);
    expect(withNotes.slice(base.length)).toContain("prioridad menor que las reglas anteriores");
    expect(withNotes.endsWith("responde en verso")).toBe(true);
    expect(buildInstructions("   ")).toBe(base);
  });
});
