export type PatternName = "solid" | "stripes" | "lightning" | "diamond" | "cross";

export interface PatternOptions {
  primary: string;
  secondary: string;
  symmetric?: boolean;
}

export interface PatternContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  closePath(): void;
  fill(): void;
  fillRect(x: number, y: number, width: number, height: number): void;
  globalCompositeOperation?: string;
  save(): void;
  restore(): void;
  translate(x: number, y: number): void;
  scale(x: number, y: number): void;
}

function polygon(ctx: PatternContext, points: Array<[number, number]>, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function symmetric(ctx: PatternContext, width: number, draw: () => void, enabled: boolean) {
  if (!enabled) return draw();
  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  draw();
  ctx.restore();
  draw();
}

export function drawPattern(
  ctx: PatternContext,
  width: number,
  height: number,
  pattern: PatternName,
  options: PatternOptions,
) {
  ctx.fillStyle = options.primary;
  ctx.fillRect(0, 0, width, height);
  if (pattern === "solid") return;
  const symmetricPattern = options.symmetric !== false;
  if (pattern === "stripes") {
    const drawStripes = () => {
      for (let x = -height; x < width / 2 + height; x += height * 0.28) {
        polygon(
          ctx,
          [
            [x, 0],
            [x + height * 0.14, 0],
            [x - height * 0.86, height],
            [x - height, height],
          ],
          options.secondary,
        );
      }
    };
    symmetric(ctx, width, drawStripes, symmetricPattern);
  } else if (pattern === "lightning") {
    const bolt = [
      [width * 0.5, 0],
      [width * 0.38, height * 0.38],
      [width * 0.51, height * 0.34],
      [width * 0.4, height],
      [width * 0.7, height * 0.48],
      [width * 0.55, height * 0.5],
    ] as Array<[number, number]>;
    polygon(ctx, bolt, options.secondary);
    if (symmetricPattern)
      polygon(
        ctx,
        bolt.map(([x, y]) => [width - x, y]),
        options.secondary,
      );
  } else if (pattern === "diamond") {
    polygon(
      ctx,
      [
        [width / 2, 0],
        [width, height / 2],
        [width / 2, height],
        [0, height / 2],
      ],
      options.secondary,
    );
  } else if (pattern === "cross") {
    ctx.fillStyle = options.secondary;
    ctx.fillRect(width * 0.4, 0, width * 0.2, height);
    ctx.fillRect(0, height * 0.4, width, height * 0.2);
  }
}
