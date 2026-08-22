# Lucha MVP Specification

## Outcome

Lucha is a browser-based, low-poly luchador customizer. A visitor adjusts a mask and body silhouette while an animated Three.js turntable provides immediate visual feedback.

## MVP

- Svelte 5 UI with a single versioned `CharacterConfig` object.
- Primitive-built character with live body controls for height, torso, shoulders, arm thickness, leg thickness, and head size.
- Procedural 2D mask texture with solid, stripes, lightning, diamond, and cross patterns; bilateral symmetry, eye cutout, and configurable ink outline.
- Twelve-color retro palette, flat-shaded geometry, single directional key light plus ambient fill.
- Ring ropes, posts, and floor as the scene backdrop.
- Auto-rotating, drag-to-orbit camera and canvas-only PNG export.
- URL sharing through URL-safe base64-encoded JSON config.

## Deferred

Named local saves, cape/belt toggles, richer pattern variants, custom assets, GLTF deformation, crowd scenery, and server APIs.

## Delivery

Vite builds a static asset bundle and Cloudflare Workers Static Assets serves `dist/` with SPA fallback. Bun is the package manager and Vitest covers pure state and mask behavior.
