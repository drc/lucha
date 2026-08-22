# Repository Guide

## Verify Changes

- Use Bun; `bun.lock` is authoritative. Install reproducibly with `bun install --frozen-lockfile`.
- Run the same checks as CI, in order: `bun run check`, `bun run lint`, `bun run test`.
- Use `bun run build` to verify the production bundle. Run one focused test with, for example, `bunx vitest run tests/state.test.ts`.
- `bun run format` runs Oxfmt across the repository; lint and format ignore `dist/` and `node_modules/`.

## Structure

- `src/App.svelte` wires the page, Three.js stage, controls, sharing, and PNG export.
- `src/state.svelte.ts` owns the versioned `CharacterConfig`, defaults, validation, and URL-safe encoding/decoding. Keep config changes normalized and update the pure state tests.
- `src/scene/` owns the Three.js camera, lighting, ring, character construction, and live character updates. `Scene.svelte` owns renderer/OrbitControls lifecycle and resource disposal.
- `src/mask/` contains procedural canvas mask drawing; its rendering logic is covered by pure tests in `tests/mask.test.ts`.
- `tests/` is for Vitest tests of state and mask behavior. There is no configured backend or external test service.

## Product Boundary

- `spec.md` is the current MVP scope. It defines the static Vite bundle and Cloudflare Workers Static Assets deployment; deferred features include named local saves, cape/belt toggles, custom assets, and server APIs.
- `wrangler.jsonc` serves `./dist` with SPA fallback, so build before validating deployment-related changes.
- `README.md` contains the original project overview and has a stale "Pre-code" status; do not use that status to infer implementation state.
