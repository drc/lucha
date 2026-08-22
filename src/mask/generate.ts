import { DEFAULT_CONFIG, type MaskConfig } from "@/state.svelte";
import { drawPattern, type PatternContext } from "@/mask/patterns";

export interface MaskRenderOptions extends MaskConfig {
  width?: number;
  height?: number;
  background?: string;
}

export function renderMask(
  ctx: PatternContext,
  width: number,
  height: number,
  options: MaskConfig,
) {
  ctx.fillStyle = options.outline ? options.outlineColor : options.primary;
  ctx.fillRect(0, 0, width, height);
  const inset = options.outline ? options.outlineWidth * Math.min(width, height) : 0;
  ctx.save();
  ctx.translate(inset, inset);
  drawPattern(ctx, width - inset * 2, height - inset * 2, options.pattern, options);
  ctx.restore();
  if (options.eyeCutout) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000000";
    const eyeWidth = width * 0.16;
    const eyeHeight = height * 0.1;
    ctx.fillRect(width * 0.22, height * 0.43, eyeWidth, eyeHeight);
    ctx.fillRect(width * 0.62, height * 0.43, eyeWidth, eyeHeight);
    ctx.restore();
  }
}

export function generateMaskCanvas(options: Partial<MaskRenderOptions> = {}): HTMLCanvasElement {
  if (typeof document === "undefined")
    throw new Error("generateMaskCanvas requires a browser document");
  const canvas = document.createElement("canvas");
  canvas.width = options.width ?? 512;
  canvas.height = options.height ?? 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context is unavailable");
  if (options.background) {
    ctx.fillStyle = options.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  renderMask(ctx, canvas.width, canvas.height, { ...DEFAULT_CONFIG.mask, ...options });
  return canvas;
}
