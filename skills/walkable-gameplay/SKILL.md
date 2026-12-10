---
name: walkable-gameplay
description: Build and verify walkable scenes as authored, collision-safe places with readable interactions, real animated consequences, and replayable loops. Use when adding or revising a Huaxu room, prop, ride, toy, or traversal mechanic.
---

# Walkable gameplay

## Intent
Make a place worth moving through. A control is not an experience until the player can approach it naturally, understand its affordance, trigger a visible world change, observe it settle, and repeat it while remaining in the same explorable place.

## Route
1. Read `AGENTS.md`, `SKILLS.md`, the relevant district record in `gen/districts.py`, scene renderer, and existing gates. Identify the scene's real scale, authored route, collision solids, motion owner, reduced-motion behavior, and touch/keyboard controls.
2. State what the visitor sees and does before editing. Inspect a visitor-authored stop at full viewport size; don't aim the camera to manufacture evidence. Preserve factual caveats and distinguish model scale from full scale.
3. Give each facility a verb with a concrete animated consequence: moving mechanism, changing water/light/weather, passing vehicle, or playable toy. Prefer the mechanism belonging to the facility; avoid marker-only pulses or HUD-only success.
4. Keep motion in the owning scene/runtime. It must be time-based, bounded, collision-safe where relevant, stop/reset cleanly, respect reduced-motion, remain keyboard and touch operable, and support replay. Avoid teleportation and unearned claims about surveyed reality.
5. Generate outputs using the repository's generator; do not hand-edit generated HTML when a source record or renderer owns it. Refresh content hashes as prescribed.
6. Verify the action in real browser input and capture full-size before, active/transit, and settled frames. Check normal and reduced motion, keyboard and touch, walk-away/return, replay, target reach, and console/page errors. Automation is evidence for contracts, not a substitute for visual review.
7. Run relevant tests/gates, `git diff --check`, and the gate inventory check. Record unresolved visual failures as open work; never call them complete on test-green alone.

## Huaxu boundaries
- Source data remains authored and attributable; no invented geographic facts.
- The player remains in the walkable lane; obstacles are solved by collision and route design, never test-only teleport.
- Reuse the site's scene, action envelope, and audit patterns; do not add a runtime dependency for one effect.
- Respect accessibility: meaningful labels, visible focus, usable touch targets, and reduced-motion behavior.
