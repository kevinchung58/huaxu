# Feature Specification: Scene Play Interactions — 3–4 complete closed loops per walkable scene

**Feature Branch**: `001-3-4-complete`

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Add 3-4 complete closed-loop playful interactions to every walkable scene, grounded in what the real place has" (owner, 2026-12-01: 「不同場景 至少有三四個遊玩交互功能最好並且必須完整與閉環的。以那真實場景有的去設計。」)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Every scene offers at least three complete playful loops (Priority: P1)

A visitor walking any of the eight walkable pages finds at least three things to *play with* —
press something, watch a complete response happen, and be able to press it again. Each interaction
comes from something the real place actually has (a ride, a game, a demonstration, a mechanism),
not a generic mini-game dropped in to fill a count.

**Why this priority**: This is the owner's stated quality bar and the entire point of the feature;
scenes at zero (rooms, rooms-toronto, rooms-journey, rooms-goat) deliver no play at all today.

**Independent Test**: On one page, enumerate the playful presses from the generated HTML
(`data-game` / `data-ride` / `data-demo` / `try`/`use` props with a visible change), press each in
a browser, and confirm ≥3 of them run a full loop: promised → visible change → completes →
pressable again.

**Acceptance Scenarios**:

1. **Given** a visitor standing in any walkable scene, **When** they look for something to play
   with, **Then** they can find at least three distinct playful interactions.
2. **Given** a playful interaction has been pressed and its response is running, **When** the
   response completes, **Then** the prop is pressable again and repeats identically (or advances
   a small authored state, never dead-ends).
3. **Given** an interaction claims to demonstrate something real (a bridge opening, a ride, a
   mechanism), **When** the visitor presses it, **Then** a visible change happens on screen — a
   press that only prints a sentence fails this story (Falls Incline rule, ux-walkthrough).
4. **Given** a scene's real place, **When** each interaction is checked against its source,
   **Then** every interaction corresponds to a real behaviour/feature of that place, recorded per
   grounded-scene's evidence ladder (no invented mini-games).

---

### User Story 2 — Existing loops keep working; nothing regresses (Priority: P2)

The interactions that already exist — street's two games, niagara's rapids bell + incline +
carousel + wheel, fukuoka's drawbridge and basin ripples, cntower's lift doors and glass floor —
must keep working exactly as they do now while new ones are added.

**Why this priority**: A feature that adds play by breaking the plays the owner has already ruled
on is a net loss; the repo's owner-blocked constants and authored states exist for this reason.

**Independent Test**: Re-run the existing interaction gates/probes (`.verify/verify-games.mjs`,
`verify-ux`, `_propclick`) and the per-scene press walkthrough; counts and behaviours must match
their pre-feature baselines.

**Acceptance Scenarios**:

1. **Given** an interaction that worked before the feature, **When** the feature lands,
   **Then** it still passes its gate with the same count/behaviour.
2. **Given** a prop with an authored quiet rule (`data-quiet=1`) or an owner-blocked constant,
   **When** the feature adds interactions nearby, **Then** neither is changed without an explicit
   owner ruling.

---

### User Story 3 — The bar is machine-checkable, not remembered (Priority: P3)

A gate counts playful interactions per page and fails any walkable scene below three, so the bar
cannot silently erode the way unwired knobs and unlisted gates have before (dead-ballast's lesson:
not in the run block = not existing).

**Why this priority**: Without a count, "at least three" is a paragraph, and this repository has
already paid twice for requirements nobody could re-check.

**Independent Test**: Run the counting gate against the repository; it prints a per-page table and
exits non-zero when any page is below the bar. Temporarily remove one interaction and confirm the
gate goes red.

**Acceptance Scenarios**:

1. **Given** the gate exists, **When** it runs, **Then** it prints each walkable page's playful
   interaction count and passes only when every page is ≥3.
2. **Given** a page drops below three interactions, **When** the gate runs, **Then** it fails and
   names the page.
3. **Given** the gate is added, **When** the next full battery runs, **Then** it is listed in
   `TODO.md` §2.3 (a gate not in the list is treated as nonexistent).

---

### Edge Cases

- A scene whose real place plausibly offers fewer than three *distinct* playful behaviours: the
  design must reach three from real features of the place (mechanisms, demonstrations, states of
  real objects) before anything else is considered; inventing a game to fill the count is
  forbidden by grounded-scene. **Clarified (owner, 2026-12-01)**: fill the three from the
  mechanisms the place already has — e.g. journey's elevator descent, the portal's view of the
  falls, the deckwall's water — real behaviours of the place that simply are not pressable yet;
  evidence first, but make the place's existing mechanisms interactive before anything else.
- Reduced-motion (`prefers-reduced-motion`): every loop must still complete visibly under the
  repo's reduce() contract — no interaction may depend on motion the visitor has opted out of.
- Interaction count counting rules: photo reels (`photos`) and landmark records (`read`) are
  content, not play, and do not count toward the three; `leave` never counts.
  **Clarified (owner, 2026-12-01)**: `use`/`try` state machines with a visible change (cntower's
  lift doors, glass floor) DO count — a visible, repeatable loop is a closed loop.
- Two interactions on one prop (a demo and a state): the count is per pressable loop, not per
  attribute; one prop may satisfy at most one of the three.
- A page reached only as a child space (rooms-cntower, rooms-goat, rooms-journey, niagara) is a
  "scene" for this bar — visitors walk it the same way.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every walkable page MUST offer at least three — ideally four where the real place
  affords them — distinct playful interactions (games, rides, demonstrations, or `try`/`use`
  mechanisms with a visible change).
- **FR-002**: Every interaction MUST be a complete closed loop: the press is promised before it
  is spent (verb/prompt), a visible change runs, the response completes, and the prop is
  pressable again with no dead end and no stuck card.
- **FR-003**: Every interaction MUST be grounded in what the real place actually has — a real
  ride, mechanism, demonstration or behaviour — evidenced per grounded-scene's ladder; invented
  mini-games added only to reach the count are out of scope.
- **FR-004**: Existing interactions MUST NOT regress: authored states, quiet props, owner-blocked
  constants, and previously ruled press behaviours stay exactly as they are.
- **FR-005**: Every new interaction MUST be reachable from the authored stops/views of its scene
  (a visitor at a station can find it) and MUST NOT break walk, collision, overlay, exit or
  mirror/box gates.
- **FR-006**: A counting gate MUST exist that prints per-page playful-interaction counts, fails
  any walkable page below three, and is registered in `TODO.md` §2.3.
- **FR-007**: All interactions MUST honour `prefers-reduced-motion` and the existing press model
  (walk-input: picture is look-only, bar is the verb, tap/`E` semantics unchanged).
- **FR-008**: The feature MUST route through the spec-kit chain (`.specify/commands/`), and its
  artifacts (this spec, plan, tasks) MUST be tracked in `specs/001-3-4-complete/`.

### Key Entities

- **Playful interaction**: one pressable loop on a walkable page; identified by `data-game`,
  `data-ride`, `data-demo`, or a `try`/`use` prop whose state change is visible; belongs to
  exactly one page; grounded in one real-place fact.
- **Scene**: one of the eight walkable pages (street, rooms, rooms-toronto, rooms-niagara,
  rooms-journey, rooms-cntower, rooms-goat, rooms-fukuoka), including child spaces.
- **Grounding record**: the source/claim for an interaction (place, behaviour, evidence level),
  kept with the scene's record the way other measurements are.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All eight walkable pages print a playful-interaction count ≥3 from the counting
  gate (baseline 2026-12-01: street 2, rooms 0, rooms-toronto 0, rooms-journey 0, rooms-goat 0,
  rooms-cntower 3 `use` loops, rooms-niagara 5, rooms-fukuoka 3).
- **SC-002**: Every newly added interaction passes an end-to-end press walk: promised → visible
  change → completes → pressable again, verified in a browser, not asserted.
- **SC-003**: Existing interaction gates keep their printed counts: `verify-games` 23/23,
  `verify-ux` 69/69, `verify-walk` 213/213, `verify-rooms-e2e` 0 failures (or better after the
  feature's own additions, never worse).
- **SC-004**: The counting gate is listed in `TODO.md` §2.3 and runs green in the full battery;
  removing any one interaction turns it red (tested once during implementation).
- **SC-005**: No owner-blocked constant, quiet prop, or authored stop view changes; the 57-stop
  authored view table and `scenehash` per stop stay identical.

## Assumptions

- "Playful interaction" counts `data-game`, `data-ride`, `data-demo`, and `try`/`use` mechanisms
  with a visible change; `photos`, `read`, and `leave` do not count (content and navigation).
- The bar applies to all eight pages, including child spaces — the owner said 「不同場景」.
- Grounding may reuse facts already authored in each scene's record/hints; no new external
  research is required beyond what the records already carry, though the evidence ladder applies
  if a new fact is needed.
- Implementation stays inside the no-build static-site contract: generator records + `js/site.js`
  behaviour + vendored Three.js only; no new runtime dependency.
- The existing DEMOS registry, games (`js/games.js`), ride machinery, and `states`/`leave` prop
  system are the extension points; new interaction *kinds* are added there, not beside them.
- **Clarified (owner, 2026-12-01)**: implementation order is plan-all-then-build — write the
  complete interaction design for all eight pages in plan/tasks first, then implement and verify
  uniformly, rather than finishing one page before planning the next.

## Clarifications (2026-12-01, speckit.clarify)

| # | Question | Resolution |
|---|---|---|
| Q1 | Scene whose evidence seems short of three real interactions? | Fill from the mechanisms the place already has (elevator, portal view, water) — make existing real behaviours pressable; no invented games. |
| Q2 | Do `use`/`try` state machines count toward the three? | Yes — visible change + repeatable = closed loop. |
| Q3 | Implementation order across the eight pages? | Plan all eight first, then implement and verify uniformly. |
