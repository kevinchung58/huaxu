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

## Huaxu toy and kind checklist
Each line was a failure on the X1 (Moji Port) tree before it was a rule.
- **A new kind lands whole in one commit:** `OBJ_SIZE` (`gen/world.py`), a `SHAPE` key and its painter branch, `PROP_TINT`, and `WALK_SOLID_KINDS` when a body stands in it (`verify-shapes` fails on a key with no branch). A new record field needs both the `extra_attr` whitelist in `gen/render.py` and the meta mapping in `js/site.js`, or it never reaches the painter. A new demo needs a `DEMOS` row with its own sentence and a painter reading `__demoAt` that still moves under reduced motion.
- **A costume hides the body.** A game's button wears `.walk-stall` (awning, counter, basin), and `.walk-hits` (z 3) sits over the renderer (z 1), so the costume covers whatever the lane paints inside the button. Before the rule in `gen/render.py`, the banana board's three bunches left 0 green pixels in `foodstall-mj`'s 514 x 708 button, and the helm console would have worn an awning. Only a `board` or `foodstall` game without `goods` wears the costume. Check a new toy body with `verify-box`: the tint branch (`cover 100%`) means the lane's own paint is what the visitor sees.
- **A toy round is seeded per round, not per machine.** A fixed seed made every helm round the same fairway. Before tuning difficulty, measure it with a scripted pilot over many rounds (X1 helm: a careful pilot docks 18/40, a naive one 1/40; v1 docked 8/8 and was too easy). Every round is bounded by a clock or a count.
- **Painter locals never reuse a top-level name** (`box`, `a`): `verify-sources` fails, and the shadowing is how one helper starts drawing another's geometry.
- **A `LOOK_KINDS` kind** (`foodstall`) answers from `FAR`, so its record carries `reach`, and the demos gate keeps its own copy of that list.

## Huaxu boundaries
- Source data remains authored and attributable; no invented geographic facts.
- The player remains in the walkable lane; obstacles are solved by collision and route design, never test-only teleport.
- Reuse the site's scene, action envelope, and audit patterns; do not add a runtime dependency for one effect.
- Respect accessibility: meaningful labels, visible focus, usable touch targets, and reduced-motion behavior.
