import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "../src/state.svelte";
import { renderMask } from "../src/mask/generate";
import { drawPattern, type PatternContext } from "../src/mask/patterns";

function mockContext() {
  const calls: string[] = [];
  let savedCompositeOperation = "source-over";
  const context: PatternContext = {
    fillStyle: "",
    globalCompositeOperation: "source-over",
    beginPath: () => calls.push("beginPath"),
    moveTo: () => calls.push("moveTo"),
    lineTo: () => calls.push("lineTo"),
    closePath: () => calls.push("closePath"),
    fill: () => calls.push("fill"),
    fillRect: () => calls.push("fillRect"),
    save: () => {
      savedCompositeOperation = context.globalCompositeOperation ?? "source-over";
      calls.push("save");
    },
    restore: () => {
      context.globalCompositeOperation = savedCompositeOperation;
      calls.push("restore");
    },
    translate: () => calls.push("translate"),
    scale: () => calls.push("scale"),
  };
  return { context, calls };
}

describe("mask renderer", () => {
  it("draws every supported pattern and mirrors symmetric stripes", () => {
    for (const pattern of ["solid", "stripes", "lightning", "diamond", "cross"] as const) {
      const { context, calls } = mockContext();
      drawPattern(context, 100, 100, pattern, {
        primary: "#000",
        secondary: "#fff",
        symmetric: true,
      });
      expect(calls).toContain("fillRect");
    }
    const { context, calls } = mockContext();
    drawPattern(context, 100, 100, "stripes", {
      primary: "#000",
      secondary: "#fff",
      symmetric: true,
    });
    expect(calls).toContain("scale");
  });

  it("uses destination-out for enabled eye cutouts and honors outline settings", () => {
    const { context, calls } = mockContext();
    renderMask(context, 200, 200, { ...DEFAULT_CONFIG.mask, outline: true, eyeCutout: true });
    expect(calls.filter((call) => call === "fillRect").length).toBeGreaterThanOrEqual(3);
    expect(context.globalCompositeOperation).toBe("source-over");
  });
});
