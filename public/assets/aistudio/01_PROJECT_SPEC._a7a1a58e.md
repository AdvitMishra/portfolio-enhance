# Project Spec: "Unfinished" — 3D Story Portfolio

## Identity
- Owner: Advit Mishra (2nd-year B.Tech CSE '29, SIRT Bhopal)
- Primary Tagline: "I build AI systems that save time."
- Secondary Tagline: "Engineer by Choice. Gamer by Passion."
- Concept: Visitors repair an unfinished android across interactive 3D chapters (Wake -> Who Are You? -> Eyes -> Voice -> Hands -> Memory Room -> Gamer DNA -> Decision Flowchart & Contact Capsule).

## Strict Asset Rule (NO AI IMAGES)
- DO NOT generate, fabricate, or link AI-generated images.
- Use procedural Three.js/R3F geometry, shader grids, CSS gradients, real HTML typography, official YouTube iframe embeds (muted/looped background gameplay), and local transparent logos in `/public/assets/logos/` with styled typographic wordmark fallbacks if a logo file is missing.

## Tech Stack
- React, TypeScript, Vite, Tailwind CSS
- React Three Fiber (`@react-three/fiber`), `@react-three/drei`
- `@react-three/postprocessing` (Bloom — enabled in High mode, off in Low mode)
- GSAP (`ScrollTrigger`) for camera choreography
- `howler` (Howler.js) for scene-by-scene music crossfades and UI SFX sprites

## Visual Palette & Readability
- Obsidian Charcoal (Background): `#1b1f24`
- Steel Blue (Surface / Fog / Inactive Nodes): `#3a6a8a`
- Ice Cyan (Active Energy / Restored Android Core / Highlights): `#a7e3f2`
- All story text, labels, buttons, and case studies MUST be real HTML over subtle dark scrims (`rgba(27,31,36,0.78)` or similar) maintaining >= 4.5:1 contrast for body text and >= 3:1 for large headings/UI.

## Persistent Global Controls (Always Visible)
1. Mute / Unmute toggle (`role="switch"`, `aria-checked`) synced to `Howler.mute()`.
2. Skip story button (jumps straight to project proof / contact view).
3. Resume button (returns to last visited chapter saved in `localStorage`).
4. Compact floating Background Control Panel drawer:
   - Quality Tier: `High` / `Low`
   - Motion: `Full` / `Reduced` (auto-reads OS `prefers-reduced-motion`)
   - Grid: `On` / `Off`
   - Reset Camera
   - Ambient Track Switcher
   - Credits Drawer trigger (Music CC BY 4.0 + Game Media notice)

## Interactive Background Features
- Instanced glowing particle/data-node field (`<Instances>`, 1 draw call).
- Perspective circuit grid floor shifting slightly with pointer parallax.
- Click/tap anywhere on empty canvas to emit an expanding Ice Cyan ripple pulse.
- Small 3D follower drone cursor strictly gated behind `@media (pointer: fine) and (hover: hover)`.
- Smooth scroll-linked camera drift reading a React `ref` (`0` to `1`) inside `useFrame` (NEVER React state).

## Footer & Contact Links
- GitHub: https://github.com/AdvitMishra
- LeetCode: https://leetcode.com/u/advitmishra/
- Linktree (Email, LinkedIn, Credly): https://linktr.ee/AdvitMishra
- Live Portfolio: https://portfolio-flax-rho-73.vercel.app/
- X (Twitter) & Instagram: @qx_advit