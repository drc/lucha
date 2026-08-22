# Lucha

A Tony Hawk's Pro Skater-style character creator for **luchadores**.

Lucha is a browser-based, low-poly 3D customizer. Adjust the luchador's silhouette and mask, then spin the character on an animated turntable. No account or backend is required.

## Current MVP

- Live body controls for height, torso, shoulders, arm thickness, leg thickness, and head size
- Procedural mask textures with solid, stripes, lightning, diamond, and cross patterns
- Twelve-color retro palette with primary and accent mask colors
- Optional ink outline with adjustable width
- Flat-shaded Three.js character and wrestling-ring backdrop
- Auto-rotating, drag-to-orbit camera
- Canvas-only PNG export
- URL sharing through a versioned, URL-safe encoded character config

## Stack

- Svelte 5, Vite, and TypeScript
- Three.js without a React runtime
- Procedural canvas textures with no external art assets
- Primitive-built character geometry for live parametric updates
- Vitest tests for state normalization, URL encoding, and mask rendering behavior

## Development

```sh
bun install --frozen-lockfile
bun run dev
```

Run the checks in the same order as CI:

```sh
bun run check
bun run lint
bun run test
```

Build the production bundle with `bun run build`. Cloudflare Workers Static Assets serves `dist/` with SPA fallback; deployment configuration is in `wrangler.jsonc`.

## Deferred

Named local saves, cape and championship-belt toggles, richer mask variants, custom assets, GLTF deformation, crowd scenery, and server APIs are outside the current MVP.
