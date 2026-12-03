# Huaxu Constitution

The principles below are already true of this repository (AGENTS.md, SKILLS.md, TODO.md §4–5).
This file restates them for the spec-kit SDD chain; it does not create new rules and does not
override the owner.

## Core Principles

### I. Grounded in the real place (NON-NEGOTIABLE)

Every scene, object, bearing, measurement, behaviour and sentence comes from evidence — the
ladder in `skills/grounded-scene/SKILL.md` (owner's photos → official material → satellite/map →
Street View → photographs). Nothing is invented: no bearings, objects, scale, history, signage or
personal attendance. Uncertainty is recorded, not smoothed over. Details may shrink; sequence,
relative scale, sightlines and distinctive geometry must not.

### II. Generated output is never hand-edited

All page content routes through `_gen_html.py` and `gen/`; renderer behaviour lives in
`js/site.js`. Never hand-edit a generated `*.html`. A scene change is a record/renderer change
followed by `python3 _gen_html.py`.

### III. Measure, never assert

A claim carries the command that produced it. Gates print counts as printed; a flaky gate is never
re-baselined. One build → one verification batch → all applicable gates (`TODO.md` §2.3), reported
honestly including anything not inspected. Fresh evidence before any completion claim (PUA).

### IV. Owner rulings are constraints

Blocked constants (TODO §5: glow `r`/`k`, night fold 0.62, `DRAG_DEG_PER_PX 0.065`, prim `a`/`dg`),
authored stop views (all 57 stations; a stop click returns to the page default), the press model,
PR boundaries (#23 untouched, #22 landed), and every decision recorded in TODO §4 are inputs a
plan must route around, never re-litigate.

### V. Static-site contract

No framework, no `package.json`, no `npm run build`, no CDN, no new runtime dependency. The sole
approved runtime library is the pinned, vendored MIT Three.js 0.186.1. The album stays CSS 3D.

### VI. Every scene ships complete closed-loop interactions

A walkable scene is not finished until it offers at least three — ideally four — playful
interactions (`data-game` / `data-ride` / `data-demo` / a `try` or `use` that visibly changes
something), each designed from what the real place actually has, each a complete loop: the press
is promised before it is spent, it produces a visible change, it completes, and it can be pressed
again. A ride that announces itself and moves nothing fails this principle (Falls Incline, round
74). Photo reels and text records are content, not playful interactions, and do not count toward
the three.

## Development workflow

- Feature-sized work runs the spec-kit SDD chain from `.specify/commands/speckit.*.md`:
  constitution → specify → clarify → plan → tasks → analyze → implement → converge until
  `Converged`. Artifacts live in `specs/NNN-<slug>/` and are tracked.
- Skills register in three places (`skills/README.md`, `SKILLS.md` routing, `AGENTS.md` where the
  index changes) and pass `.verify/verify-skills.mjs`. A new or rewritten skill is a proposal
  until the owner has read it.
- Before any PR operation, `TODO.md` §3 states the current open work (`pr-handoff`); round logs
  are forbidden anywhere in the repository.

## Governance

Owner instructions — AGENTS.md, SKILLS.md, TODO.md §4–5, and what the owner says in the session —
outrank this constitution. Where an upstream skill or template (spec-kit, superpowers) conflicts
with a repo skill, the repo skill wins: PUA over `systematic-debugging`, `skill-authoring` and
`skill-creator` over `writing-skills`, SKILLS.md §7 over `verification-before-completion`.

Amendments: edit this file in the same commit as the practice it changes, and say why in the
commit message.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
