# Lucha

A Tony Hawk's Pro Skater–style character creator, but for **luchadores**.

Built with **Vite + TypeScript + Three.js**.

## Concept

Spin the dials. Pull the levers. Suit up.

A 3D turntable customizer inspired by THPS's create-a-skater screen — but the canvas is a luchador. Mask patterns, singlet colors, body proportions, cape, boots, championship belt, all tweaked live in the browser. No install, no account, just vibes.

## Planned customization slots

- **Mask** — procedural patterns (solid, stripes, lightning, diamond, cross), primary + secondary colors, eye shape, outline
- **Body** — height, torso, shoulders, arm/leg thickness, head size (THPS-style sliders)
- **Outfit** — singlet primary + accent, trunks color
- **Gear** — boots, cape, championship belt (each toggleable + colorable)

## Beyond the customize screen

- Auto-rotating turntable with drag-to-orbit
- Save / load characters to `localStorage`
- Export the current pose as a PNG screenshot
- Share via URL (state encoded in the query string — no backend)

## Stack

- Vite + TypeScript
- Three.js (vanilla, no React runtime)
- Procedural canvas textures for the mask — no external art assets required
- Character assembled from Three.js primitives (capsules, boxes, torus) for full parametric control

## Status

Pre-code. Repo scaffolded, idea committed. Implementation to follow.
