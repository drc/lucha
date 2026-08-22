export const CONFIG_VERSION = 1 as const;

export const PALETTE = [
  "#111111",
  "#f5f1e8",
  "#d62828",
  "#f77f00",
  "#fcbf49",
  "#2a9d8f",
  "#0077b6",
  "#264653",
  "#6a4c93",
  "#c1126b",
  "#7f5539",
  "#8ac926",
] as const;

export type MaskPattern =
  "solid" | "stripes" | "lightning" | "diamond" | "cross";

export interface BodyConfig {
  height: number;
  torso: number;
  shoulders: number;
  armThickness: number;
  legThickness: number;
  headSize: number;
}

export interface MaskConfig {
  pattern: MaskPattern;
  primary: string;
  secondary: string;
  symmetric: boolean;
  eyeCutout: boolean;
  outline: boolean;
  outlineColor: string;
  outlineWidth: number;
}

export interface CharacterConfig {
  version: typeof CONFIG_VERSION;
  body: BodyConfig;
  mask: MaskConfig;
}

const clamp = (value: unknown, min: number, max: number, fallback: number) => {
  const number =
    typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, number));
};

export const DEFAULT_CONFIG: CharacterConfig = {
  version: CONFIG_VERSION,
  body: {
    height: 0.5,
    torso: 0.5,
    shoulders: 0.5,
    armThickness: 0.5,
    legThickness: 0.5,
    headSize: 0.5,
  },
  mask: {
    pattern: "solid",
    primary: PALETTE[2],
    secondary: PALETTE[1],
    symmetric: true,
    eyeCutout: true,
    outline: true,
    outlineColor: PALETTE[0],
    outlineWidth: 0.035,
  },
};

export function createDefaultConfig(): CharacterConfig {
  return normalizeConfig(DEFAULT_CONFIG);
}

export function normalizeConfig(input: unknown): CharacterConfig {
  const value =
    input && typeof input === "object"
      ? (input as Partial<CharacterConfig>)
      : {};
  const body =
    value.body && typeof value.body === "object"
      ? (value.body as Partial<BodyConfig>)
      : {};
  const mask =
    value.mask && typeof value.mask === "object"
      ? (value.mask as Partial<MaskConfig>)
      : {};
  const pattern = [
    "solid",
    "stripes",
    "lightning",
    "diamond",
    "cross",
  ].includes(mask.pattern as string)
    ? (mask.pattern as MaskPattern)
    : DEFAULT_CONFIG.mask.pattern;
  const color = (candidate: unknown, fallback: string) =>
    typeof candidate === "string" &&
    PALETTE.includes(candidate as (typeof PALETTE)[number])
      ? candidate
      : fallback;

  return {
    version: CONFIG_VERSION,
    body: {
      height: clamp(body.height, 0, 1, DEFAULT_CONFIG.body.height),
      torso: clamp(body.torso, 0, 1, DEFAULT_CONFIG.body.torso),
      shoulders: clamp(body.shoulders, 0, 1, DEFAULT_CONFIG.body.shoulders),
      armThickness: clamp(
        body.armThickness,
        0,
        1,
        DEFAULT_CONFIG.body.armThickness,
      ),
      legThickness: clamp(
        body.legThickness,
        0,
        1,
        DEFAULT_CONFIG.body.legThickness,
      ),
      headSize: clamp(body.headSize, 0, 1, DEFAULT_CONFIG.body.headSize),
    },
    mask: {
      pattern,
      primary: color(mask.primary, DEFAULT_CONFIG.mask.primary),
      secondary: color(mask.secondary, DEFAULT_CONFIG.mask.secondary),
      symmetric:
        typeof mask.symmetric === "boolean"
          ? mask.symmetric
          : DEFAULT_CONFIG.mask.symmetric,
      eyeCutout:
        typeof mask.eyeCutout === "boolean"
          ? mask.eyeCutout
          : DEFAULT_CONFIG.mask.eyeCutout,
      outline:
        typeof mask.outline === "boolean"
          ? mask.outline
          : DEFAULT_CONFIG.mask.outline,
      outlineColor: color(mask.outlineColor, DEFAULT_CONFIG.mask.outlineColor),
      outlineWidth: clamp(
        mask.outlineWidth,
        0,
        0.2,
        DEFAULT_CONFIG.mask.outlineWidth,
      ),
    },
  };
}

// Base64url avoids query-string escaping and has no dependency on browser globals.
export function encodeConfig(config: CharacterConfig): string {
  const json = JSON.stringify(normalizeConfig(config));
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeConfig(encoded: string): CharacterConfig | null {
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (character) =>
      character.charCodeAt(0),
    );
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (
      !parsed ||
      typeof parsed !== "object" ||
      (parsed as { version?: unknown }).version !== CONFIG_VERSION
    )
      return null;
    return normalizeConfig(parsed);
  } catch {
    return null;
  }
}

export function createState(initial: unknown = DEFAULT_CONFIG) {
  return { config: normalizeConfig(initial) };
}
