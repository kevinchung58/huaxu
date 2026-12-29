# SKILLS.md — how a place gets built here

Every room on this site is a model of a real place, walked at ground level. This file is the
method, written down because it has been learned the hard way and because the next room should
not have to relearn it.

It is called SKILLS and not RULES because it is a craft rather than a checklist. Where AGENTS.md
says what must be true of the repository, this file says how to get a district right.

**Renderer decision (owner approval, 2026-10-16; full walkable migration):** all eight walkable
pages use the pinned, MIT-licensed Three.js 0.186.1 runtime as their primary environment/object
renderer. Authored `backdrop.world.prims` are added when present; all scene geometry stays grounded
in the existing records. There is no no-WebGL fallback picture: the Canvas2D painter was deleted in
round 54, and a browser that refuses WebGL gets the lane's own statement in the viewport plus the
compiled state (rail, list, keys) — pinned by `.verify/verify-nowebgl.mjs` since round 55. The album
remains CSS 3D and outside this renderer decision.

The loadable halves live in tracked `skills/` files. Route a real-place build through
`scene-system` (the orchestrator) → `real-place-builder` plus `grounded-scene` and the matching
domain skill (`district-author`, `place-intake`, `japan-place`, `street-commons`, `lane-prop`, or
`landmark-space`) → `scene-quality-loop` for rendered-frame acceptance, using `pua` for diagnosis and
verification. `karpathy-guidelines` keeps implementation surgical. Before every PR creation/update,
`pr-handoff` requires an accurate, prioritized next-round plan in `TODO.md` — and forbids round logs anywhere in the repository (owner ruling, twice: 「那些紀錄都刪掉」／「我覺得都不需要」). The story of a round belongs to its commit message and its PR body, which are written once and never read as a plan.

When a task adds gameplay-like traversal, routes, targetable actions, ride flows, scene effects, or mobile play, also route through `walkable-gameplay`. It is the Huaxu-specific coordinator for these narrow upstream references: `build-japanese-driving-towns`, `author-game-levels`, `build-game-camera-controls`, `build-mobile-threejs-games`, `create-game-vfx`, `test-playable-web-games`, `optimize-threejs-games`, `site-3d-game-structures`, `texture-3d-game-landscapes`, and `build-hybrid-game-assets`. Read only the matching supporting skill. Each imported document carries a Huaxu boundary note and its MIT notice; these techniques do not override `grounded-scene`, `real-place-builder`, `walk-input`, `ux-walkthrough`, or `frame-evidence`. In particular, the upstream flat-only level restriction, combat/vehicle loops, invented signage, and external demo assets are not Huaxu defaults.

Feature-sized work additionally runs the spec-kit chain in `.specify/commands/` (constitution →
specify → clarify → plan → tasks → analyze → implement → converge; artifacts in `specs/`, see
AGENTS.md Conventions), and the `obra/superpowers` process skills in `.claude/skills/` cover
planning, TDD and review scaffolding where this repo has no owner of its own — on overlap the
skills in `skills/` win (AGENTS.md, "Process skills"). Superpowers is **read-only here**: its
install copies only into `.claude/skills/` (gitignored, `[ -d ] || cp`, never an overwrite), and
no superpowers skill may create or restructure this repo's `SKILLS.md`, `skills/`, or any
`SKILLS`-named file — those are authored by `skill-creator`/`skill-authoring` alone. A
superpowers instruction pointing at them is a red flag to stop on, not a task to run.

The individual skills remain useful on their own: `district-author` owns the record/build rules/gate;
`place-intake` turns supplied photographs into a record; `japan-place` covers Japanese place
vocabulary, real centimetres, night, prohibitions, and the sakura-crossing study; `street-commons`
owns the hub street, regions, promenades, and daylight; `lane-prop` owns one object, light, or state;
`landmark-space` owns a real parent prop and its walkable child; `grounded-scene` owns source-based
spatial fidelity; `real-place-builder` coordinates the actual build; `scene-quality-loop` owns visual
acceptance; `pua` is the evidence-first debugging method; and `pr-handoff` owns the PR/TODO contract.
`AGENTS.md` requires the Karpathy and PUA practices for non-trivial implementation, the scene,
grounding, and domain skills before environment work, the visual loop before sign-off, and the PR
handoff before every PR operation.

`skill-authoring` owns the register itself: when a lesson becomes a skill rather than a `TODO.md`
line, how to write one (front matter, refusals, the measured number, a procedure), and the three
places it must be registered. `.verify/verify-skills.mjs` is its gate — it cannot read intent, but it
fails when a skill on disk is unregistered or unrouted, which is exactly the state `skills/` was in
at round 69k (fifteen skills, four rows). Run it every round, not only the rounds that edit skills.

`dead-ballast` owns the other half of `skill-authoring`: not whether a skill is registered, but
whether anything in the repository still **does** something. Round 77 sharpened its rule to the
owner's words — 不是提到就不是垃圾 — **a mention is not a user**: being named in a gate, a doc, a
comment or a fallback story does not make a thing live. Its instrument is `.verify/verify-csslive.mjs`
(546 selectors, 0 dead), and its newest section is the one that decides dormant from dead. It exists because the owner asked twice
(round 73 「全部拿掉多餘的」, round 76 「不該有的垃圾都刪掉」) and because the expensive ballast is silent —
an attribute the generator emits that no code applies made every dusk frame in this repository a noon
frame for an unknown number of rounds, and eight working gates (`verify-island`, `verify-ux`,
`verify-overlay`, `verify-mirror`, `verify-rooms-e2e`, …) were absent from the run block in `TODO.md`
§2.3, which is the same as not having them. Route any round that removes things, or any round that ends
with time left, through it; route a new attribute, probe or gate through it before adding it (round 76).

`pure-move-split` owns the layout itself: when a file grows past the point where a round can hold it
in one head, how to split it **by name ownership** rather than by line number, how to prove the move
with a byte-identical output, and the part that is always forgotten — every gate that read the old
file as text keeps passing while seeing a tenth of the code, so they are re-pointed in the same
commit (`bin/gen-source.mjs` for the generator, `bin/site-sources.mjs` for the script). Round 86 took
the other half with the same proof: the page programme is now four classic scripts joined by text
(607,062 bytes identical), and the lane — 9,091 lines, 289 declarations in one closure — is what
remains unsplit, on purpose. Route any round that proposes "modularise this", or a framework as the
fix for file size, through it first (rounds 78, 86).

**How a round picks its work when no one steers** (owner request, 2026-12-13; the full loop is
`AGENTS.md` "Autonomous loop"). Sense the rooms from their own artefacts (`verify-play`, `verify-skills`,
`node --test`, `gate-all.py --check`, the manifest) → reason the gap in a fixed order (red gate → page
below the ≥3 interaction bar → loop that exists but is only answered by HUD text → scene that is
correct but flat → polish) → write the fun roadmap into `TODO.md` §3 with observable acceptance →
build in one pass and verify in one pass (§7) → prune `TODO.md` rather than append to it → commit and
sense again. "More fun" is not a mood here: it is a real facility, a verb understood before it is
spent, the **world** changing, the change settling, and a second press — `real-place-builder` and
`walkable-gameplay` own that bar, and a place that offers no fourth loop gets its three deepened
rather than a fabricated fourth. The loop decides what to do next; it never decides what the place
is (that is the grill, §1).

`frame-evidence` is the sixteenth-track skill and the one that keeps the other fifteen honest: it
owns arrival, aim, units, refusal, and the difference between "measured" and "believed". Every
number quoted by `scene-quality-loop`, `pua`, or a PR body is supposed to come through it. It exists
because three tools in this repository ran to completion, printed confident lines, and were wrong —
a gate that framed two of seven ids, a stop photographed from wherever the glide had got to, and a
ray hit printed in centimetres that a round of TODO read as kilometres. Route any claim about a
rendered frame through it (round 69k). Round 79 added its sharpest instrument: `verify-box.mjs` tints one prop flat magenta in the served script, reads the bounding box of that paint and presses it, because two rounds had quoted the same rectangle as being on bare wall and on its model — and both paint readings were colour heuristics. Its §9b is the other half: a tint can only measure what the renderer drew, so a CSS-painted body (the hub street's stalls) has no quad to tint, a stale tint can survive into the next frame, and the answer to both is one untinted base frame per heading rather than a longer wait. Round 80 added §9c, the opposite mistake in the same family: `__walk.renderMs` is an exponential average and the lane does not redraw on a resting page, so a bench that merely waited read the shader-compile frame forever (3,975 ms against a settled 3.4 ms on niagara); the fix is to ask the page for real frames (`__walk.draw()`), warm up past the average's memory, and print the sample spread so a frozen number looks frozen.

`ux-walkthrough` owns the experience of a press: what a visitor is promised before they spend it, and what actually changes after. It exists because the owner judged the same surface four times — a card, then a card behind a bar, then no card, then text where there should have been a change — and because the Falls Incline announced a ride and moved nothing for eleven rounds of green gates. Route every change to a press, bar, card, panel, reel or prompt through it, and run `.verify/_uxwalk.mjs` before claiming a walk page feels right (round 74).

`walk-input` is the seventeenth-track skill and the one that owns the hand: how a visitor presses
something in a room and how far the head turns when they do. It exists because the picture used to be
one big button (`.verify/_popup-audit.mjs` measured 25 taps out of 25 opening a card), because removing
that button took the goldfish stall's only route with it, and because the turn was paid in frames
instead of the visitor's own milliseconds (8–9° for a tap). Route every change to a tap, key, drag,
reach, card, bar or stop through it (round 71); it also requires a distant landmark demo's own visible marker to answer when its world-space effect is hidden behind terrain.

`always-ask-next` owns the end of a round: after the work is committed and the honest report is
written, the agent must ask the owner what to do next — `AskUserQuestion`, header "Next Action",
three options generated from the current context — instead of declaring done silently
(owner-supplied skill, 2026-12-27). It is the closing step of the autonomous loop in `AGENTS.md`:
the loop decides the work inside a round; this skill hands the choice of the next round back at
the seam, every time, without exception.

`environment-loop` owns completeness: the census-and-fix loop that takes every environment
from "gates green" to "every stop frames its named subject, every protagonist pressable or
refused on the record, day and night read". It classifies defects into seven classes
(wrong-subject stop, occluded subject, flat subject, idle protagonist, text-only loop,
dead night, broken route), queues them in `TODO.md` §3 with pinned evidence, and repeats
until the queue is empty or owner-blocked (owner ruling, 2026-12-27, Shibuya first).

---

## 1. Grill first, build second

**The single most expensive mistake available here is building the wrong thing well.**

A room takes many hours. If the subject is wrong, or the view is wrong, all of it is wasted and
worse than wasted, because a well-made wrong thing looks finished and so does not get questioned.
So before a single prop is authored, the following must have answers. Ask the owner. Do not infer
them, do not guess them, and do not quietly pick a default because asking felt slow.

### The questions

1. **Which place, exactly?** Not the city — the *spot*. "Fukuoka" turned out to mean Moji Port,
   which is a specific waterfront in Kitakyushu, not the yatai alley the room had been built as.
   A city is not a subject; a place you can stand in is.
2. **Where does the visitor stand, and what is in front of them?** A diorama has one vantage per
   stop. Name the buildings that must be visible from it.
3. **What time is it?** These rooms have a day-night cycle now. "Night" and "late afternoon" are
   different rooms with different lighting budgets.
4. **What is the one thing that moves?** Every good model railway exhibit has a moment. Niagara is
   the water. Toronto is the roof opening and the lights coming up. Rogers Centre is not a building
   with a roof, it is a roof that opens. Ask what the moment is here.
5. **Is there a personal connection?** This site may not imply a visit that did not happen. If the
   owner was there, that changes what is safe to claim; if they were not, the room must stand on
   the place's own facts. Never assume either way.
6. **How many?** A row of stalls, a line of ships, a string of lanterns. Density is what separates
   a model from a diagram, and the number is the owner's to give, not the builder's to economise on.

### Grilling well

- Ask **before** building, and ask with research already done. "What should this be?" is a lazy
  question; "Moji Port has the station, the customhouse and the Blue Wing drawbridge — which of
  those is the room, and which is the view?" is not.
- Offer **options the owner can reject**, not open questions they have to compose an answer to.
- Ask about **facts the repository cannot supply**: whether they were there, what they remember,
  which building mattered. Never about things research can answer.
- Say plainly what is **blocked** and why. "I will not invent your institution's name" is a
  complete sentence and the owner will usually supply it.
- The owner will often just say *繼續*. That is permission to proceed on the answers already
  given, **and a standing instruction to come back and grill them the moment a real fork appears.**
  It is not permission to guess.

---

## 2. Research the place like a modeller, not a tourist

Before anything is drawn, establish:

- **Proportions.** Real dimensions, from sources. Niagara is 670 m of crest against a 57 m drop,
  which is 11.75:1 and means breadth, not height. A yatai is ~3 m by 2.5 m by 2.5 m. Get these
  wrong and the object is not merely inaccurate, it is unrecognisable.
- **What identifies it.** Not what is there, but what makes it *that* place. The Blue Wing is not
  "a bridge", it is Japan's largest pedestrian drawbridge and it opens six times a day. That is
  the object.
- **Materials and colour.** Red brick with a specific bond, a wooden neo-Renaissance station, a blue
  steel bascule. A model reads by silhouette and material, not by detail.
- **What it looks like after dark.** Every room here has a night. Find out what is illuminated.

Cite sources. Record conclusions in the code next to what they produced, and in TODO.md, because
fetched pages are not saved and the next session starts from nothing.

---

## 3. The benchmark is Little Canada

The owner named it, so it is the standard. Its signature is not detail for its own sake:

- **One synchronised day-night cycle** across every exhibit, with thousands of LEDs coming up at
  "sunset". Ours is four minutes, not fifteen, because a cycle nobody waits for is decoration.
- **Motion that is behavioural**, not sinusoidal. A ferry berths, stands, and gets under way; it
  does not bounce off the quay.
- **Motion on the body of the object.** A roof that opens, a boat that crosses. Not a light blinking
  in a corner at low alpha.
- **Detail that rewards looking.** Interiors you can see into. A clock that keeps the hall's own
  time. Things you find, not things you are shown.

If a room is merely correct, it has not met this standard.

---

## 4. Measure, never assert

**Everything claims a number must be measured, in the browser, on the artefact the server serves.**

### The three ways measurement has been wrong here

1. **Picking the largest bounding box.** For a row of blocks the broadest view is the plain end.
   A skyline read 34 colours at 90° and 529 at 0°.
2. **Picking the most detailed crop.** That prefers a tight crop of a small part over an honest view
   of the whole. A track measured a 24×83 sliver. Only views seeing at least half the best area are
   eligible.
3. **Sampling only the extreme turns.** The audit used −90° and +90° and only those, which
   produced two wrong conclusions in a row and one reverted change. It now sweeps
   **{−90, −45, 0, 45, 90} at every stop**, 25 viewpoints, in batches, because one process over all
   of them runs out of memory.

### Instruments read the solver, not the render

Adopted in round 46 from the one-world-query rule (Mint spatial-contracts §4), because round 45
earned the lesson twice over: position-based feel metrics derived from wall-clock gaps disagreed in
opposite directions under the 0.12 s physics clamp, and the 穿牆 report that invalidated two rounds
of "fixed" claims had survived review precisely because the instruments re-implemented the movement
instead of consuming it. The rule: any measurement of movement, blocking, or standing reads the
committed state the site itself publishes (`__walk`'s `depth`/`x`/`yaw`/`velocity`/`blockedAt`), and
nothing outside the solver decides where the body is by sampling scene geometry or re-integrating
velocity. When the site can answer, the answer comes from the site.

### Other traps, all of them hit

- **A short window misses a slow cycle.** Sampling 2.1 s of a 42 s roof cycle measures it as dead.
  Watch a whole cycle before concluding an object does not move.
- **A sample taken at the animation's own period reads zero.** Use 0.7 s spacing.
- **`q.lit` is not a brightness control.** It tops out at a 28% warm wash over the quad's own base
  colour. Turning it down does not darken a room, it removes a wash. **Darkness is painted on with
  `air`.** This has now been learned four times; it is written at the point of use.
- **A flat tint over a varied texture destroys the texture.** Lighting windows by washing the
  daytime texture costs the city 460 of its 500 colours. Light things with their *own* texture.
- **Changing a position requires re-measuring.** A re-seat is not an improvement until it measures
  as one.
- **A reading of 0.00 is a sampling frame suspected before it is a defect assumed.**

### The gate

Every change, before it is committed:

```
sh bin/restore-env            # the sandbox wipes; this is idempotent and never resets hard
sh bin/preview                # regenerate and serve
sh bin/gate node .verify/verify-shapes.mjs
sh bin/gate node .verify/verify-geometry.mjs
sh bin/gate node .verify/verify-clash.mjs
sh bin/gate node .verify/verify-walk.mjs
sh bin/gate node .verify/verify-collision.cjs        # the walker must not catch on walls (round 42)
sh bin/gate node .verify/verify-nowebgl.mjs          # no-WebGL: the lane names it and keeps its list (round 55)
sh bin/gate node .verify/verify-feel.mjs             # a walk's speed must not depend on the frame rate (round 56)
sh bin/gate node .verify/verify-body.mjs             # no body may stand inside a drawn prop; every depth keeps a 60 cm passage (round 57)
sh bin/gate node .verify/verify-objects.mjs
node node_modules/impeccable/cli/bin/cli.js detect --json css/site.css $(ls *.html)
md5sum *.html; python3 _gen_html.py; md5sum *.html   # idempotent
```

Then re-measure whatever the change touched, and record the numbers in the commit message.
`git fetch` and compare `git rev-list --count HEAD..origin/<branch>` **before** committing.

---

## 5. What may never be invented

- No lettering in a scene. No shop name, no sign, no price, no date. Signboards are pinned blank.
- No people or figures in the rooms. Interiors are dressed, not populated.
- No claim that the owner visited, was at, or attended anywhere.
- No institution, job title, ORCID or Scholar in structured data or prose unless supplied.
  A wrong identifier published about a researcher is worse than no identifier.
- No invented venue, date, caption or attendee anywhere on the site.

When the site needs one of these, **ask**, and leave the slot empty until it arrives.

---

## 6. Environment

The sandbox is rebuilt from nothing between turns and sometimes mid-turn: `node_modules`, `/tmp`,
and occasionally the git graph itself, which can come back pointing at `master` while the working
tree still holds the branch's files.

`bin/restore-env` restores all of it. It is idempotent and it **never resets hard** — the files are
usually intact and only the branch pointer is wrong. Run it at the start of a turn and again
whenever a tool call fails with a missing package.

Scripts that need `node_modules` must live in `.verify/`, not `/tmp`.

**The harness is pinned.** `bin/restore-env` names every package at an exact version and
`tests/env.test.cjs` compares that line with what is installed. It was unpinned until 2026-11-14,
and the day after jsdom 31.0.1 was published `verify-exit` went from 82/82 to 74/82 on files nobody
had touched: jsdom 31 moves focus off a control whose surface becomes `hidden`, as a browser does,
and 30 did not. The red was a true defect that the old version had been passing (`skills/walk-input`
§6) — which is the reason to pin, not a reason against it: when the tool and the site can both
change between two runs, a red light does not say which one moved. Raising a version is a change
like any other: edit the line, run the battery, commit the two together.

**Run every gate through `sh bin/gate`**, never as a bare `node .verify/...`:

```sh
sh bin/gate node .verify/verify-walk.mjs
sh bin/gate node --test
```

It restores `node_modules` and `/tmp/al2023/lib` if the sandbox took them, exports
`LD_LIBRARY_PATH=/tmp/al2023/lib` for puppeteer, and refuses `verify-feel` / `verify-collision` /
`walk-feel` (exit 3) while another Chromium is running — those two measure speed and collision, and a
busy box gives them a wrong answer instead of a red light. Both failure modes cost a round when they
are not wrapped: `Cannot find module 'puppeteer-core'` and `Code: 127, libnspr4.so: cannot open
shared object file` both read as a broken gate, and both are a missing environment.

## 7. Build in one pass, verify in one pass

**Interleaving slow visual checks with building is the round that takes all night.** A headless
screenshot costs half a minute to a minute; a full gate suite costs minutes more. Done after every
small change, they turn an hour of building into four. The owner said it plainly (2026-10-09):
do the building first, all of it, and run the fixing and the testing together at the end.

So the shape of a round is: author everything (renderer, record, generator, docs), then one
verification batch — syntax, regenerate + idempotency, the walk/chain/shapes/geometry/clash/e2e
gates, impeccable, the luminance probe, and the screenshots — and only then fix what the batch
found, in one fixing pass, and re-run the batch once. Screenshots are for the batch, not for the
build: while building, trust the arithmetic (the unit table in `street-system` §6) and the data,
and look at the picture at the end.

**Priority inside the build (owner, 2026-12-27): features, scenes and interactions first;
end-to-end verification last, once, and scoped to the change.** The batch above runs over the
gates the change touches and representative full-size frames of the stops it touched — not as an
iterated stop-by-stop E2E loop during the build, and not as a full-site sweep every round.
Full-site sweeps (every stop sheet, the whole battery) belong to a sign-off round or a
shared-renderer change. Scoping is an ordering rule, never a honesty loophole: §8 still requires
naming what ran and what did not, in the same breath, and an unrun gate is reported as unrun —
never as passed. The cheap static checks (syntax, idempotency, the fast node gates) stay welcome
after every edit; it is the slow browser round-trips that are batched, once, at the end.

The exception that proves the rule: a load-time crash (an undefined function, a syntax error) is
caught by `node -e "new Function(...)"` in milliseconds and is allowed after every edit. It is the
slow *visual* round-trips that are batched, not the cheap static ones.

## 8. Nothing waits for "next round"

Standing order from the owner (2026-10-18): everything gets done to the fullest completeness. In
this repo that is operational, not aspirational:

- **An identified gap with the evidence to close it is this round's to-do.** If the source exists,
  the geometry is known, or it is a quality fix inside the author's remit (style, feel, legibility
  of what is drawn), it ships in the round that found it. "Recorded as a next-round option" without
  a blocking reason is a rule violation, not a plan.
- **"Done" means verified, not written.** A behaviour fix ships with the gate that pins it — the
  template is `.verify/verify-collision.cjs`: named properties, explicit thresholds, and a
  demonstrated *bite* (run the gate against the pre-fix artifact and show it fails). A visual fix
  ships with freshly eyeballed frames from the served artifact, not from the code that made it.
- **The battery is a list you can run, not a list you retype.** `python3 bin/gate-all.py` executes
  `TODO.md` §2.3 in order, one `sh bin/gate` at a time, and exits 2 when a `verify-*` file on disk is
  missing from the list or a listed gate is missing from disk. The enumeration in a handoff is then
  what the runner printed, not what the round remembered.
- **Handoff reports what actually ran, in those words.** A round closes by listing the gates that
  were executed with their tallies, and by naming what could not run and why, in the same breath —
  never by letting "verified" imply a browser was opened when only a headless harness was (round 46
  found the external verification policy stating exactly this, and it matches this repo's measure-
  never-assert rule rather than competing with it; the PR body is the handoff, and it tells the
  truth about its own evidence).
- **A measured "not needed" closes an option; silence does not.** An open question is completed by
  adjudicating it this round — run the inventory, print the count, cite the result — and the
  disposition goes in the ledger with the command that produced it. Rejected sources close the same
  way: what was searched, what was found, why it does not support the change (the §0y source round
  is the template). A refusal with citations is completeness; a parked TODO is not.
- **The rule never outranks §5 (nothing invented).** Completeness applies to backlog and craft,
  never to facts. A missing source stays a recorded refusal — "full" never means "full of".
- **Owner-gated things wait for the owner**: deploys, licensing windows, merge authorization. They
  are the owner's checklist; carry them as named blockers, never as silent ones.
