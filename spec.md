# Lucha MVP Specification

## Outcome

Lucha is a browser-based, N64-style luchador customizer. A visitor adjusts a mask and body silhouette while an animated Three.js turntable provides immediate visual feedback.

## MVP

- Svelte 5 UI with a single versioned `CharacterConfig` object.
- Rigged GLB wrestler loaded from `public/models/luchador.glb`, with live body controls for height, torso, shoulders, arm thickness, leg thickness, and head size driven by scaling its Mixamo rig bones.
- Four selectable skin slots (mask, suit, trunks, boots) backed by committed 64x64 pixel-art PNG assets in `public/skins/` with a manifest-driven registry; each slot's average color is sampled and blended into one team-color tint applied to the wrestler's suit material; `bun scripts/gen-skins.ts` regenerates the starter set deterministically.
- N64 presentation: 240p internal render buffer upscaled by the browser, linear-filtered tiny textures, distance fog, flat-shaded Lambert materials with dithering, warm ambient plus single key light, and a blob shadow instead of shadow maps. PNG export intentionally captures the lo-fi buffer.
- Ring ropes, posts, and floor as the scene backdrop.
- Auto-rotating, drag-to-orbit camera and canvas-only PNG export.
- URL sharing through URL-safe base64-encoded JSON config.

## Deferred

Named local saves, cape/belt toggles, richer pattern variants, custom asset uploads, GLTF deformation, crowd scenery, and server APIs.

## Delivery

Vite builds a static asset bundle and Cloudflare Workers Static Assets serves `dist/` with SPA fallback. Bun is the package manager and Vitest covers pure state and skin-manifest behavior.
