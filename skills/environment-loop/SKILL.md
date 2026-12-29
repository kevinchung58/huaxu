---
name: environment-loop
description: The completeness loop for every walkable environment on this site — sense all pages and stops, classify what is incomplete (wrong-subject stops, flat or occluded subjects, idle protagonists, text-only loops, dead nights, broken routes), fix in one batch, verify scoped to the change, and repeat until the queue is empty or owner-blocked. Use whenever a room is judged "not complete yet", which is the owner's standing verdict on most pages (2026-12-27, Shibuya named first).
---

# Environment loop — complete every environment, stop by stop

## Why this skill exists

Green gates proved repeatedly that a page can pass every instrument and still not be a
finished place: Shibuya had signal/vend/screens loops and a full manifest row set while the
room itself was, in the owner's words, 「根本沒有完整」 (2026-12-27). Gates measure the
contracts they were written from; completeness is a wider claim — that at every stop a
visitor arrives facing the thing the stop's label promises, that the place's own protagonists
can be pressed (or are refused on the record with a reason), and that the room reads at day
and at night. This skill is the loop that closes that wider claim, page by page, until the
queue is empty. It runs under `AGENTS.md`'s autonomous loop and `SKILLS.md` §7's ordering:
build first, verify once at the end, scoped to the change.

## The defect classes (classify before touching anything)

Every incompleteness found by sensing lands in exactly one class, with its evidence attached:

1. **Wrong-subject stop** — the authored station frames sky, paving, a wall, or a neighbour
   instead of its label's subject (`_stopview` GRID centre class; `.preview` stopsheet).
2. **Occluded subject** — the subject is in the frame's bearing but geometry hides it
   (parapets, walls, wrong stop position; `_ray.mjs` heading sweeps).
3. **Flat or fake subject** — the named thing is there but reads as a plane, card, slab or
   ruled tile (`_what.mjs` pin + frame).
4. **Idle protagonist** — the place's own main object has no press, or its press changes
   nothing in the world (record scan: no `demo`/`game`/`ride`/`states`, or a state-only
   toggle where the real thing moves).
5. **Text-only loop** — a press is answered only by the record line / HUD text
   (`ux-walkthrough`'s class (c)).
6. **Dead night (or dead day)** — the page reads at one hour and collapses at the other.
7. **Broken route** — a stop cannot be reached, or two stops promise the same subject.

A class with no evidence is a guess, not a task. Sensing produces the evidence; the pin
(`_what`/`_hide`/`_ray`) names the object; only then does the queue get a row.

## The loop

1. **Sense — the whole site, fast.** `_stopview` GRID census over every walkable page (centre
   class per stop), `verify-play` for loop counts, the manifest inventory
   (`tests/experience-inventory.test.cjs`), and a record scan for idle protagonists
   (objects whose kind or `story` makes them a place's subject but which carry no press).
   Full-size stop sheets (`_stopsheet`, `?render=full`) for the page being worked that round,
   day and night.
2. **Classify and queue.** Write the page's defects into `TODO.md` §3 in the T0 table shape:
   symptom (frame), cause (pinned object), class, status. Prune finished rows; the queue is
   the plan, and it is the only plan — no round log anywhere (`pr-handoff`).
3. **Build in one pass.** All queued fixes for the page: stop reframes or moves, painter and
   record repairs, new demos for idle protagonists (grounded in the real place; a place that
   offers no fourth loop gets its three deepened, never a fabricated fourth —
   `real-place-builder`). Surgical changes (`karpathy-guidelines`); one sequential patch
   script per file, anchors asserted exactly once — parallel same-file edits race and have
   corrupted a file tail once already.
4. **Verify once, scoped.** The gates the change touches (inventory/demo-words if a demo was
   added, the new demo's manifest row in `verify-experience-demos`, `verify-ux` if verbs
   moved, shapes/geometry/clash for record changes), `node --test`, idempotent regeneration,
   and representative full-size frames of every stop touched. Name what did not run, per
   `SKILLS.md` §8. Frame evidence rules in `frame-evidence` govern every number quoted.
5. **Repeat until the queue is empty.** A page is complete when: every stop's GRID centre
   names its labelled subject (or the stop is re-labelled to what it honestly frames), every
   protagonist is pressable or carries a recorded refusal with its measurement, day and
   night sheets have been eyeballed, and its demo rows are green. Then the next page.
   Owner-blocked items (a real device, the owner's vote on a framing) stay named in the
   queue — they block that row, never the loop.

## Phase order (hard rule — environment and function first, E2E last)

The owner named this order on 2026-12-28 after a round spent the opposite way: a full
battery was launched while the fix queue still held latent defects, burning hours of
sandbox time on failures that were really unfinished work. The phases are sequential;
do not interleave them.

- **Phase A — sense and fix (the round's whole body).** Census, then *every* stop's
  full-size frame eyeballed day and night — GRID centres classify, they do not read;
  off-centre defects (the Shibuya shard) are invisible to centres. Fix everything the
  queue holds: framings, painters, records, routes, builder defects. Scoped checks
  only, and only the cheap ones that prove the fix itself: the touched demos,
  `node --test`, shapes, idempotent regeneration. Minutes, foreground.
- **Phase B — commit.** The fixes land (with their TODO queue updates) before any long
  verification starts. A red long gate found against an uncommitted tree is
  uninterpretable; a green one teaches nothing until the tree under it is the tree
  that ships.
- **Phase C — E2E once, at the end.** The full battery (`bin/gate-all.py`; the list
  lives in `TODO.md` §2.3 — read it and each gate's own header first, they document
  sandbox splits, budgets and exclusivity: STRICT is split by `ROOMS=` here, bench /
  island / experience run 10–30 min each on this box, so they run in the background,
  once). A Phase-C failure that is real goes back to Phase A: fix, commit, re-run
  only that gate. A timing failure that passes twice scoped is recorded as a
  box-speed note, not chased inside the chain.

Refusals that follow from the order: never run the full battery while the queue is
non-empty; never debug E2E timing during Phase A; never let a long gate's failure
list substitute for reading the frames. The repo already carries most of this
guidance (`TODO.md` §2.3, the gates' own headers, `frame-evidence`) — reading it
first is part of the loop, not overhead.

## Cadence

- **Round start:** the fast census (step 1, text only) over all pages — minutes, not sheets.
- **One page deep per round** in site order, Shibuya first (owner-named 2026-12-27), then by
  open queue size. A page with an empty queue is skipped by evidence, not by memory.
- The loop never ends a round by declaring the site complete; it ends by the queue's state
  plus the mandatory `always-ask-next` question.

## Refusals

- **Never call a page complete on green gates alone.** The stop sheets are the claim; the
  gates are its instruments.
- **Never fabricate a loop to empty a queue.** If the real place offers no further pressable
  thing, record the refusal with its evidence (`SCENE`/`SKILLS.md` §5) — a refused row with a
  measurement closes; a parked row does not.
- **Never weaken a gate, pool, or threshold to clear a row.** Fix the authored stop, painter,
  or record the measurement indicts.
- **Never re-baseline around a flaky census.** A stop that frames its subject on one run and
  sky on the next is a defect with a hole in the instrument — fix the hole, then believe it.

## Procedure (one round)

1. Census: `GRID=1 PAGES=<all walkable> node .verify/_stopview.mjs` (via `sh bin/gate`);
   `node .verify/verify-play.mjs`; read the queue in `TODO.md` §3.
2. Pick the page (owner-named first, else longest queue). Stopsheets day+night, GRID=1.
3. Classify every bad stop/object into the seven classes; pin each to its object.
4. Queue the rows in `TODO.md`; build one batch fixing all of them.
5. Regenerate; idempotence; scoped gates; `node --test`; representative frames.
6. Update the queue (finished rows deleted, refusals recorded with evidence), commit, push,
   PR comment — then `always-ask-next`.
