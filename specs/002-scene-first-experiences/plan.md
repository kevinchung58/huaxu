# Scene-first interactive experiences Implementation Plan

> **For agentic workers:** Use the inline `executing-plans` workflow in this Arena session; execute every task without asking for per-task approval. Steps use checkbox syntax.

**Goal:** Turn every walkable page's registered activities into grounded, reachable, visibly responsive, repeatable experiences in its actual place, with Niagara Falls as the first complete spatial journey.

**Architecture:** Keep the current generated static pages and pinned Three.js scene runtime. Author per-place intent in `experience-plans/`; make minimal record/scene/input changes in existing owners; extend a real-browser experience audit whose generated target inventory must equal the explicit route manifest. Retain explicitly-labelled overlay toys as supplemental activities, not evidence of place traversal.

**Tech Stack:** Python generator/data, classic JS scene runtime, CSS, Puppeteer browser gates, Node tests, existing Three.js 0.186.1. No new dependencies or build system.

**Spec:** [spec.md](spec.md)

## Global Constraints

- Generated HTML is regenerated with `python3 _gen_html.py`; never hand-edit generated pages.
- Keep all work on the current Arena branch; no merge, push, publish, or branch switch.
- Preserve real-place grounding, authored units, reach/bar contract, accessible input, and reduced-motion behavior.
- Scene work requires real browser movement and full-size frame inspection; DOM-only checks cannot sign off the experience.
- TODO.md contains current open work and testable acceptance only; no round log.
- Every new experience must have an explicit start, action, scene response, settled state, and return/replay.

## Review Focus

1. A control is technically reachable but occluded by a competing target — test authored stop, true reach and visible bar.
2. World motion continues during a press — separate ambient animation from action envelope and prove replay.
3. A ride reports arrival without legal scene position — test actual height, depth, lateral coordinate and collider legality at both endpoints.
4. An overlay game hides the place — inspect context before/after and prove its toy labeling and return path.
5. Reduced motion or touch changes visibility/operation — test static response and actual touch input.

---

## Task 1: Establish every page's experience contract

**Files:** `experience-plans/*.md`, `data-model.md`, `TODO.md`.

- [ ] Verify the 8 page plans against generated targets and actual authored route/stops. Correct target ids and claims based on source data; distinguish current verified behavior from planned work.
- [ ] Add actual Niagara baseline route, both ride endpoints, field of view requirements, and acceptance views to the project plan. Confirm fictional Rapids Bell remains explicitly toy-labeled.
- [ ] Review all claims for source/record support; do not introduce unsupported dimensions or access.
- [ ] Check: exact generated target counts equal 24 demos + 3 games + 2 rides + 3 stateful uses; `git diff --check`.

## Task 2: Build an exhaustive closed-loop audit (TDD)

**Files:** `.verify/verify-experience-demos.mjs`, new `.verify/verify-experience.mjs` if needed, `tests/arrival-reach.test.cjs`, `.verify/verify-games.mjs`, `.verify/verify-demo.mjs`, `TODO.md` §2.3 if a durable gate is added.

- [ ] Add failing inventory assertions that discover generated `data-demo`, `data-game`, `data-ride`, and `data-states` targets across all eight pages, and compare exact ids against the source-backed route manifest.
- [ ] Add real-browser scenarios for stateful uses: reach from authored position, press the visible bar, verify world digest/scene response, reverse state, and replay.
- [ ] Add real-browser scenarios for games and rides: use actual pointer/touch controls; verify live playfield change, close and resume walking; test both incline directions and legal endpoints.
- [ ] Adapt ambient-motion targets to assert action envelope end and replay without requiring byte-identical environment frames.
- [ ] Save before/active/settled captures under ignored `.preview/`; reject missing or invisible active evidence.
- [ ] Run the new tests red before implementation, then green; run `verify-games`, `verify-demo`, `verify-targets`, and `verify-ux`.

## Task 3: Complete Niagara's scene-traversal flagship

**Files:** `gen/districts.py`, `js/site.js`, optional `css/site.css`, `tests/arrival-reach.test.cjs`, `.verify/verify-demo.mjs`, `experience-plans/niagara.md`, generated `rooms-niagara.html`.

- [ ] Capture and inspect lower station, ride transit, deck and return frames at exact authored position/height before altering behavior.
- [ ] Add regression coverage for a genuine lower-to-upper ride and upper-to-lower return, including actual body position, safe landing, ride prompt, and replay.
- [ ] Make the incline interaction read as one understandable journey: entry at a reachable station, visible transit through the authored track, disclosed compressed duration, distinct deck arrival and a real reverse trip; resolve misleading duplicate ride targets if evidence shows one cannot be used.
- [ ] Preserve the waterfall's sightline and current safe route; avoid inventing a raft ride or unsupported attraction.
- [ ] Regenerate pages; recapture and inspect start/transit/deck/return frames; run the ride/movement/scene gates.

## Task 4: Complete grounded place-specific activity chains

**Files:** `gen/districts.py`, `js/site.js`, `js/games.js`, `css/site.css` only where required; tests and affected generated pages; all `experience-plans/*.md`.

- [ ] Fukuoka: compare boat route with drawbridge-open interval in scene. Couple them if the record supports it; otherwise ensure clear model-demo copy and verify both independently. Test basin/strait responses from the actual nearest stops.
- [ ] Journey: verify entry, descent, tunnel/portal/deck viewpoints and return to owner; repair any inaccessible transition or scene-only-in-copy action.
- [ ] CN Tower: verify all three stateful targets as actual reachable scene states, examine glass-floor view, allow toggle/replay and normal walking; do not call door toggles vertical travel.
- [ ] Goat: verify water/mist world effects, location marker response and HUD clearance in standard/reduced-motion view; marker is not the sole representation if the water can be rendered in the visible frame.
- [ ] Toronto: verify roof, lake/wind and ferry route in scene; distinguish ambient boat motion from pressed action.
- [ ] Tokyo: verify every shutter, vending and postbox in-world response; maintain uninterrupted street navigation and reachable actions.
- [ ] Street: test the goldfish, mask-target and vending activity paths; close game to same active lane, keep doors/route operable, and preserve explicit toy labeling.
- [ ] For each fix: failing test first, minimum source change, generator, affected browser tests, and full-size active view inspection.

## Task 5: Accessibility, visual acceptance, and coverage

**Files:** `.verify/verify-experience.mjs`, new/updated unit tests, `TODO.md`, all experience plan docs.

- [ ] Exercise touch through actual touch input for common bar controls and game-specific controls; record dimensions and any target-specific exclusions.
- [ ] Inspect every active/settled frame at full size for all genuinely changed interactions; inspect context and HUD occlusion, not only contact sheets/digests.
- [ ] Run the full target equality check; every exception is explicit with evidence, not silently omitted.
- [ ] Run all relevant movement, play, game, demo, UX, box, target, generator, source and CSS-live gates; then run `python3 bin/gate-all.py` without skips.
- [ ] Update TODO to current open items/evidence only and verify no unsupported completion claim.

## Execution Choice

Inline execution is selected by the owner: complete all page plans and tasks in this session, continue without intermediate approval/report prompts, and deliver one evidence-based final status. If the full battery or visual criteria remain incomplete, preserve them as open rather than declare success.
