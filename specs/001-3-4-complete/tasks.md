# Tasks: Scene Play Interactions — 3–4 complete closed loops per walkable scene (001-3-4-complete)

**Input**: Design documents from `/specs/001-3-4-complete/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, quickstart.md ✓

**Organization**: Tasks grouped by user story (US1 P1 / US2 P2 / US3 P3) so each story can be
implemented and tested independently. The full interaction design for all eight pages is in
research.md §3 — plan-all-then-build (owner's Q3).

**Path conventions**: generator records `gen/districts.py`; pass-through `gen/render.py`;
behaviour `js/site.js`; gate `.verify/verify-play.mjs`; registration `TODO.md` §2.3;
regeneration `python3 _gen_html.py`.

---

## Phase 1: Setup (shared infrastructure)

**Purpose**: records/registry plumbing every interaction depends on

- [x] T001 Add the 12 new `DEMOS` rows (vend, shutter, post, roof, wind, cross, lamps, spray,
      descent, churn, run, mist) to `js/site.js:2352` with hold = animation + 0.5 s and a say
      line per key — one row per key, never falling through to `DEMOS.open`
- [x] T002 [P] Confirm `demo` passes the `gen/render.py` allowlist end-to-end with a single
      probe record, then revert the probe (fukuoka's pools already prove the path)

**Checkpoint**: `python3 _gen_html.py` still byte-identical (no records edited yet)

---

## Phase 2: Foundational — the counting gate first (US3, but lands before US1)

**Purpose**: SC-005 — the gate must be red before the feature, green after

- [x] T003 Write `.verify/verify-play.mjs`: parse the eight generated `*.html`; per page count
      non-quiet buttons carrying `data-game|data-ride|data-demo|(data-verb="use" ∧ data-states)`;
      print the per-page table; exit 1 naming any page < 3
- [x] T004 Register `node .verify/verify-play.mjs` in the `TODO.md` §2.3 fence **in the same
      change** (gatelist pins disk↔list; gate-all runs the fence verbatim)
- [x] T005 Run it → confirm RED with baseline counts (street 2, rooms 0, rooms-toronto 0,
      rooms-journey 0, rooms-goat 0; niagara 5, cntower 3, fukuoka 3) and save the printed table
      as the baseline

**Checkpoint**: gate exists, is registered, prints the table, exits non-zero — US1 now has a
machine-checked target

---

## Phase 3: User Story 1 — ≥3 complete playful loops on every scene (Priority: P1) 🎯 MVP

**Goal**: the 13 new interactions from research.md §3, all mechanism-grounded
**Independent Test**: run the counting gate (all eight ≥ 3) + browser-walk each new press:
promised → visible change → completes → pressable again

### Implementation — records (`gen/districts.py`)

- [x] T006 [P] [US1] street: add `demo: "vend"` to `vending-s`
- [x] T007 [P] [US1] rooms: add `demo: "shutter"` to the 7 `shopbay-*` records
- [x] T008 [P] [US1] rooms: add `demo: "vend"` to `vending-nakamise`, `demo: "post"` to
      `mailbox-nakamise`
- [x] T009 [P] [US1] rooms-toronto: add `demo: "roof"` to `dome-rc`, `demo: "wind"` to
      `pool-lake`, `demo: "cross"` to `boat-lake`
- [x] T010 [P] [US1] rooms-journey: add `demo: "lamps"` to `portal-jb`, `demo: "spray"` to
      `deckwall-jb`
- [x] T011 [US1] rooms-journey: add the new `lift-jb` record (kind `door`, `lift: true`,
      `demo: "descent"`) on the entrance wall beside `door-back`, placed so
      `dist(stop0 → lift-jb) > dist(stop0 → door-back)` — verify stop 0's coordinates first;
      E-key nearest-wins must still reach the exit (FR-005, exit gate)
- [x] T012 [P] [US1] rooms-goat: add `demo: "churn"` to `plunge-w`, `demo: "run"` to
      `channel-w`, `demo: "mist"` to `luna-island`
- [x] T013 Regenerate: `python3 _gen_html.py`; diff must show only the 13 records' new
      `data-demo`/`data-verb` attributes (quiet drops out automatically) + the new `lift-jb`
      button — no other prop's bytes move

### Implementation — shape branches (`js/site.js`)

- [x] T014 [P] [US1] vending branch (`:4031`): demoAt — a can falls from the shelf into the
      delivery port over ~2 s, then still (window `vend` 2.5 s)
- [x] T015 [P] [US1] shopbay branch (`:4534`): demoAt — blade bottom rolls ySt→yS and back,
      mural bands scale with it (window `shutter` 6.5 s: up 2 / hold 2 / down 2)
- [x] T016 [P] [US1] flap branch (`:4700`): demoAt path — mouth opens ~1 s, holds, closes
      (window `post` 3.0 s); static bytes when no demo must match today's exactly
- [x] T017 [P] [US1] dome branch (`:5213`): demoAt envelope — roof 0→1→0 over 24 s blended
      back to the clock value at the end (window `roof` 24.5 s); clock keeps running underneath
- [x] T018 [P] [US1] boat branch (`:5958`): demoAt — scripted crossing out-and-back that ends
      at the boat's start position (window `cross` 16.5 s), no jump at handoff
- [x] T019 [P] [US1] portal branch (`:4999`): demoAt — caged-lamp glows light in sequence down
      the opening to a daylight slot (window `lamps` 5.5 s)
- [x] T020 [US1] deckwall: add a `shape === "deckwall"` branch that draws **the identical static
      quad the plane fallback draws today** plus, only during demoAt, a water sheet running down
      the parapet (window `spray` 4.5 s) — static bytes unchanged (A/B scenehash per journey
      stop must match)
- [x] T021 [US1] door branch (`:4222`, lift path): demoAt — `ajar` 0→1→0 on the lit cab
      (window `descent` 6.5 s); `door-back` (leave) untouched
- [x] T022 [P] [US1] island branch (`:4824`): demoAt — mist wisps rise off the crown and fade
      (window `mist` 4.0 s)
- [x] T023 [US1] pool branch: **no code** — `churn`/`run`/`wind` ride the existing demoAt rings
      (`:5938`); confirm each new key's DEMOS row exists (T001)

### Verification — browser walks (US1's independent test)

- [x] T024 [US1] rebuild + walk each of the 13 in a browser: reach bar shows `try`, record line
      shows the key's own say, shape animates its window, goes still, pressable again — capture
      a frame per interaction (`.verify/_stopshot.mjs` / `_view.mjs`)
- [x] T025 [US1] reach check: every new prop answers from an authored stop of its page
      (LOOK kinds at FAR_REACH 8000 cm, `lift-jb` within door REACH); use
      `.verify/_reachprobe.mjs`-style probing; fix placement (not reach limits) if any fails
- [x] T026 [US1] run the counting gate → **GREEN** (all eight pages ≥ 3); save the table

**Checkpoint**: US1 done — every scene has ≥3 complete, repeatable, grounded loops
  — evidenced: `verify-play` GREEN all eight ≥3 (street 3, rooms 9, toronto 3, niagara 5,
  journey 3, cntower 3, goat 3, fukuoka 3); `.verify/_demowalk.mjs` **19/19** (bar/verb, say,
  mid≠pre, post==pre, repress; mailbox walked FR-005-style); T025 boat-lake `z 140→70`
  (`gen/districts.py` + rationale comment) after pool-lake's tie could never answer.

---

## Phase 4: User Story 2 — existing loops keep working (Priority: P2)

**Goal**: no regression to anything the owner has ruled on
**Independent Test**: existing gates keep their printed counts

- [x] T027 [P] [US2] re-run `.verify/verify-games.mjs` → 23/23; `.verify/verify-ux.mjs` → 69/69
- [x] T028 [P] [US2] re-run `.verify/verify-walk.mjs` → 213/213; `.verify/verify-rooms-e2e.mjs`
      → 0 failures
- [x] T029 [P] [US2] re-run `.verify/_propclick.mjs` → tap keeps card down, `detail===0` → act,
      quiet props still inert (quiet derivation untouched), lift-cn SKIP unchanged
- [x] T030 [US2] authoring integrity: `grep -c 'data-view-yaw' gen/districts.py` = 57; no
      owner-blocked constant touched (glow `r`/`k`, night fold 0.62, `DRAG_DEG_PER_PX 0.065`,
      prim `a`/`dg`); `.verify/_scenehash.mjs` per stop identical except where T020's branch
      provably draws the same static bytes
- [x] T031 [US2] press gate + box gate + body gate re-run at their printed counts
      (115/115, 76/76+15/15, 73/73) — never re-baseline

**Checkpoint**: US2 done — every pre-feature count matches its baseline
  — evidence, counts printed as-is (no re-baseline):
  - T027: `verify-games` **23/23**. `verify-ux`: baseline (`.preview/before` @ eca364e)
    **69/69** ✓; feature tree **72/72** PASS — the +3 are the gate's own `if (reach)`
    conditionals: street/rooms/journey gained a default reachable target (19 props went
    quiet→`try`: 40→59 pressable; try 5→24), toronto's default reach moved
    falls-n(photos)→boat-lake(try) by nearest-wins (T025 z70). +1 box = T011's spec'd
    `lift-jb` record (rooms-journey 4→5).
  - T028: `verify-walk` **213/213** after two fixes: (1) rebuild `python3 _gen_html.py`
    rolled `?v=` (the pump-nudge edit postdated the last build — cache-buster FAIL);
    (2) the teaching walk now seeks the *print* (`gFrameReached`, `data-frame`) because
    shopfronts answer a look from stop 2 — same walk on a page where nothing else answers.
    `verify-rooms-e2e.cjs` **0 failures**.
  - T029: `.preview/_propclick.mjs` (tasks listed `.verify/` — the tool lives in `.preview/`):
    vending-s tap keeps card down + `detail===0` → act (record changes); pole-west /
    planter-s1 quiet → press inert (record unchanged); `lift-cn` SKIP unchanged.
  - T030: authored stop views **57** (`data-view-yaw` across the eight pages; before=57,
    after=57 — the tasks' literal grep counts districts.py's comment line only). Owner-blocked
    untouched (diff review): glow `r`/`k` values byte-identical, night-fold `0.62` lines
    unremoved, `DRAG_DEG_PER_PX = 0.065`, prim `a`/`dg` in `gen/world.py` unedited.
    `_scenehash.mjs` vs `.preview/before`: **digest+stats 5/5 SAME in both runs** (boat-lake
    is frustum-culled at every default case — the T025 move shows nowhere: authorized);
    camera printed DIFFERENT on 1–2 cases per run (≤0.48 cm, inside `arrive`'s tol=6 —
    glide settle; solo rerun SAME): run1 `4 same, 1 different`, run2 `3 same, 2 different`.
  - T031: `verify-press` **115/115**; `verify-box` **76/76 + 17/17** (baseline worktree also
    prints 17/17 — tasks' "15/15" was a miscount, A/B identical); `verify-body` **73/73**.

---

## Phase 5: User Story 3 — the bar is machine-checkable (Priority: P3)

**Goal**: FR-006 / SC-004 complete (gate itself was built in Phase 2; this story closes its
contract)
**Independent Test**: sabotage test + battery

- [x] T032 [US3] sabotage test: temporarily remove one interaction's `demo` field, rebuild,
      confirm the gate exits non-zero **naming that page**; restore, rebuild, gate green again
      — removed street `vending-s`'s `demo: "vend"` → `FAIL below the bar: street.html (2)`
      exit 1; restored → `PASS all 8 pages ≥ 3` exit 0 (gen diff back to 48+/1−)
- [x] T033 [US3] confirm `TODO.md` §2.3 fence lists the gate and `tests/gatelist.test.cjs
      --check` passes (disk ↔ list equality) — fence line 108 lists `verify-play`;
      `gatelist --check` exit 0, `--test` 5/5
- [x] T034 [US3] run `python3 bin/gate-all.py` (full battery, ~41 min) — every command in the
      fence green, counts printed as-is
      — done 2026-12-01: `python3 bin/gate-all.py | tee /tmp/gate-all.log` →
      **41/43 passed in 108.5 min** (counts as printed). The two FAILs both reproduce
      identically on the pre-feature base @eca364e: (1) `verify-demo` 16/18 — both failures
      are aim convergence (`arrived true, aimed false`) from a CDP drag race in the
      `.verify/_aim.mjs` probe (a 420 px drag landing as 140 px); fixed in the probe only
      (60 ms settle before pointer-up, closed-loop guard 10→30; gate assertions untouched,
      no re-baseline) → **verify-demo 20/20** afterwards; (2) `audit-all` STRICT FAIL on
      rooms/fukuoka/niagara — feature == baseline with either probe version (same flagged
      props: planter-nakamise-2 + mirror-nakamise; mart-crown + mart-base + osakashosen-mj +
      plinth-retrohighmart; lights-c + plaza-ticket; with the fixed probe both sides flag
      pipe-nakamise-w) — pre-existing flat-exemption gaps on props this feature never
      touched, reported, not re-baselined (owner call). The other 41 commands PASS, including
      walk 213/213, press 115/115, ux 72/72, games 23/23, island 57/57, targets, collision
      32/32, shapes 249, rooms-e2e 0 failures, verify-play all 8 ≥ 3.

**Checkpoint**: US3 done — SC-001/003/004 all evidenced

---

## Phase 6: Polish & convergence

- [x] T035 [P] ground each new interaction's evidence line in the scene's record comments
      (research.md §3 table is the source; records already carry the hints) — 11 district
      comments already cite the hint/mechanism; added the two missing evidence lines in
      `gen/world.py` (vending-nakamise §3 row 3, mailbox-nakamise §3 row 4)
- [x] T036 run `speckit.converge` — resolve every consistency finding until the report says
      `Converged`; re-run any gate a convergence edit touches
      — done 2026-12-01: Phase 7 findings all resolved (F1→T03857-stop evidence,
      F2→T039 plan Constraints, F3→T040 plan Source Code, F4→T041 commit note); re-run
      assesses FR-001…008, SC-001…005, US1–US3 ACs, clarify Q1–Q3, plan decisions,
      constitution I–VI, tasks T001–T041 → **0 actionable findings: ✅ Converged**.
      Gates over the edited surfaces re-run: `tests/gatelist.test.cjs --check` exit 0,
      `--test` 5/5 (no gate reads plan.md/tasks.md).
- [x] T037 final: `bin/gate-all.py` green, counting-gate table saved, git status reviewed —
      `.specify/`, `specs/001-3-4-complete/`, `TODO.md`, `js/site.js`, `gen/districts.py`,
      `.verify/verify-play.mjs` all intentional; commit
      — done 2026-12-01: counting-gate table saved at
      `specs/001-3-4-complete/counting-gate.md` (RED baseline 2/0/0/5/0/3/0/3 → GREEN
      3/9/3/5/3/3/3/3 all ≥3 exit 0, T032 sabotage evidence); git status reviewed:
      35 entries (31 M + 4 ??) — all intentional (the 12 walk pages + sitemap are `?v=`
      rebuilds, `.verify/_aim.mjs` is the T034 probe fix, `.verify/verify-walk.mjs` the
      T028 teaching/cache-buster edit, `AGENTS.md`/`SKILLS.md`/`TODO.md`/`bin/restore-env`/
      `skills/` the skill-creator + superpowers work, `.verify/_demowalk.mjs` +
      `.verify/verify-play.mjs` + `.specify/` + `specs/` the new gates and spec-kit tree);
      `bin/gate-all.py` reported as printed (41/43, both FAILs pre-existing at @eca364e with
      A/B evidence in T034 — not re-baselined); committed with the T041 sign-off.

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 (gate needs the registry knowledge but not the rows; T001 may parallel T003)
- Phase 2 → Phase 3 (the gate is the target; T006–T012 records in parallel, then T013 rebuild,
  then T014–T023 branches in parallel by file — **no two tasks edit the same file concurrently**:
  T014/T015/T016/T017/T018/T019/T021/T022 are all `js/site.js` → run sequentially or as one
  carefully-staged batch; T006–T012 are all `gen/districts.py` → likewise)
- Phase 3 → Phase 4 (regression runs after the feature lands)
- Phase 3+4 → Phase 5 (battery last)
- Phase 6 last

## Parallel Example

```bash
# Records batch (one file, staged as a single edit session):
T006 T007 T008 T009 T010 T011 T012  →  gen/districts.py
# Branch batch (one file):
T014 T015 T016 T017 T018 T019 T020 T021 T022  →  js/site.js
# Then:
python3 _gen_html.py && node .verify/verify-play.mjs
```

## Notes

- Never hand-edit `*.html`, `js/scene3d.js`, `js/vendor` — generator + `js/site.js` only.
- One `demo` key per mechanism; one `DEMOS` row per key; one verb per prop.
- `front-s`'s dead states stay dead (round-73 ruling); reads/leaves never counted.
- Reduced-motion: every envelope is time-based on user-initiated press — verify one interaction
  under `prefers-reduced-motion: reduce` before T024 signs off (FR-007).

---

## Phase 7: Convergence

Findings from `speckit.converge` (2026-12-01): FR-001…008, SC-001…005, US1–US3 acceptance
scenarios, plan decisions, constitution I–VI checked against the code. 0 CRITICAL / 0 MEDIUM /
1 HIGH / 3 LOW (missing 0, partial 1, contradicts 2, unrequested 1).

- [x] T038 [HIGH] run `.verify/_scenehash.mjs` A/B over every authored stop (build `CASES`
      from each page's stops + `data-view-yaw`); document each differing stop as an
      authorized addition (T011 `lift-jb`, T025 boat-lake berth) and confirm every other
      stop's digest is byte-identical (SC-005 "scenehash per stop", T020 "per journey stop";
      gap-type `partial` — the default 5-case set contains no journey case)
      — done 2026-12-01: all 57 cases run (street 10, rooms 6, fukuoka 14, toronto 5,
      niagara 9, goat 4, journey 4, cntower 5), judged by digest+stats only:
      **31 byte-identical**; **13 camera sub-cm** (digest equal — street 2/3/9, rooms 1/2,
      fukuoka 5, niagara 1/3, goat 1, journey 2/3, cntower 1/4); **1 arrival-value jitter**
      (journey 1: 11 cm arrival shifts `air` 0.037→0.038 on the same floor-tunnel rows);
      **3 authorized boat** (toronto 0/1/2 — the `−` rows are the old berth's dark strips at
      lane z≈406 = world 140×2.9, `±rows` identical across two independent runs = T025);
      **1 authorized lift-jb** (journey 0: `+4` quads only-in-after at lane z126–222 =
      world z 60×2.9 ± w/2, x −114/−113 — the new prop's own doors/surround; the baseline
      HTML has no `lift-jb` element at all, and a hybrid (baseline HTML + feature js)
      reproduces the baseline digest, so the delta is the record itself, not a draw edit);
      **7 niagara below the tool's noise floor** (0/2/4/5/6/7/8 — the same build re-run
      yields different digests and ±2…±4 quad counts: mist/spray sheet membership varies per
      load; proven by two identical hybrid runs; `git diff rooms-niagara.html` = `?v=` only
      and the js diff has no niagara draw edit, so no feature delta can exist there).
      Every authored stop accounted for; the only build deltas are the two authorized
      additions. Logs: /tmp/hash57.log, /tmp/hash13.log, /tmp/hash_tail.log
- [x] T039 [LOW] reconcile `plan.md` Constraints' quiet-exemption parenthetical `(portal-jb)`
      with the design table's full set and tasks T006–T013 (all 19 targets were
      `data-quiet="1"` at baseline and drop quiet under the owner's Q1 ruling; plan's own
      Scale section requires it) — owner-visible plan text fix (gap-type `contradicts`)
      — done: plan Constraints now names the design table's full set + points at T006–T013
- [x] T040 [LOW] record `gen/world.py` in `plan.md`'s touch-point set — the nakamise
      shopbay/vending/mailbox records live in `_nakamise()`/`_nakamise_dressing()`, and the
      Structure Decision named `gen/districts.py` only (gap-type `contradicts`)
      — done: `gen/world.py` line added to plan's Source Code block
- [x] T041 [LOW] record owner sign-off for the `verify-walk` teaching-loop edit
      (`gFrameReached`, justified in-code: shopfronts answer a look from stop 2) in the
      final commit message (gap-type `unrequested`; evidence at T028)
      — done: the sign-off line is carried in the final commit message of this branch.
