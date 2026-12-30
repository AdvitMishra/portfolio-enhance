# Performance Budget, Accessibility & Pre-Submission QA

## R3F Performance Guardrails
- Keep ONE active 3D scene mounted at a time inside a sticky `100dvh` `<Canvas>`.
- Use `<Canvas frameloop="demand" dpr={[1, 2]}>` and call `invalidate()` on state/interaction updates.
- Aim for under 100–150 draw calls per scene; use `<Instances>` for repeated city buildings, timeline markers, and background particles.
- Limit shadow-casting lights to 1 (`shadow.mapSize={[1024, 1024]}` or `512`).
- Wrap `<Canvas>` content in `@react-three/drei` `<PerformanceMonitor onDecline={() => setQuality('low')} onIncline={() => setQuality('high')}>`.
- In `Low` quality mode (or mobile), disable `@react-three/postprocessing` `<Bloom>`, halve particle count, and allow hiding background YouTube iframes.
- Call `.dispose()` on any imperatively created Three.js geometries, materials, or textures on unmount.
- Provide a clean static HTML/CSS fallback view if WebGL context creation fails.

## Accessibility Safeguards
- Gate custom 3D follower drone cursor inside `@media (pointer: fine) and (hover: hover)`.
- Respect `prefers-reduced-motion: reduce`: snap camera/GSAP transitions instantly, disable glitch sweeps and continuous parallax, and default background video to paused/poster.
- All interactive controls must be keyboard-reachable with visible Ice Cyan focus rings.

## Pre-Submission QA Checklist
1. Open live URL cold in an incognito window at 390px mobile width.
2. Verify zero broken images (game logos cleanly fall back if PNG/SVG missing).
3. Test Ch 0 Hold-to-Power audio unlock on real mobile browser + confirm Mute switch persists on reload.
4. Click through ALL chapters, verify choices update Trust/Efficiency and never block access to projects.
5. Verify every external link (JanPramaan, ElectIQ, Dentalworld, ResolveX, Human Capital Exchange, Archon UI, Magical World, GitHub, LeetCode, Linktree, Portfolio).
6. Confirm NO placeholder stats or AI-generated images exist anywhere in the build.