import { describe, expect, it } from "vitest";
import {
  CONFIG_VERSION,
  DEFAULT_CONFIG,
  decodeConfig,
  encodeConfig,
  normalizeConfig,
  PALETTE,
} from "../src/state.svelte";

describe("character config", () => {
  it("round trips a versioned config through URL-safe base64", () => {
    const config = normalizeConfig({
      ...DEFAULT_CONFIG,
      mask: { ...DEFAULT_CONFIG.mask, pattern: "lightning" },
    });
    const encoded = encodeConfig(config);

    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeConfig(encoded)).toEqual(config);
  });

  it("rejects invalid versions and normalizes slider values", () => {
    expect(decodeConfig(encodeConfig({ ...DEFAULT_CONFIG, version: CONFIG_VERSION }))).toEqual(
      DEFAULT_CONFIG,
    );
    expect(
      normalizeConfig({ body: { height: 4, headSize: -1 }, mask: { primary: "#not-in-palette" } }),
    ).toMatchObject({
      body: { height: 1, headSize: 0 },
      mask: { primary: PALETTE[2] },
    });
    expect(decodeConfig("not-valid-json")).toBeNull();
  });
});
