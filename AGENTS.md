# Repository Guide

## Tooling and Verification

- Bun is required; `bun.lock` is authoritative. Install with `bun install --frozen-lockfile`.
- CI runs `bun run check`, then `bun run lint`, then `bun run test`; preserve that order when reproducing CI.
- Use `bun run build` for the production bundle and `bunx vitest run tests/state.test.ts` or `bunx vitest run tests/mask.test.ts` for focused tests.
- `bun run format` runs Oxfmt and changes files; both Oxfmt and Oxlint ignore `dist/` and `node_modules/`.

## Architecture

- `src/main.ts` mounts `src/App.svelte`; `App.svelte` wires controls, the Three.js stage, URL sharing, and PNG export.
- `src/state.svelte.ts` owns the versioned `CharacterConfig`, normalization, defaults, and URL-safe encoding/decoding. Config changes must remain normalized and update `tests/state.test.ts`.
- `src/scene/` owns Three.js camera, lighting, ring, character construction, and updates. `src/scene/Scene.svelte` owns renderer/OrbitControls lifecycle and resource disposal.
- `src/mask/` contains procedural canvas mask drawing; behavior is covered by `tests/mask.test.ts`. There is no backend or external test service.

## Deployment Boundary

- `spec.md` defines the current MVP; named saves, cape/belt toggles, custom assets, GLTF deformation, crowd scenery, and server APIs are deferred.
- `wrangler.jsonc` serves the static `dist/` directory with SPA fallback. Build before validating or deploying the Cloudflare Workers Static Assets output.
