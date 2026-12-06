# Research: Add 3–4 complete closed-loop playful interactions per scene

**Feature**: 001-3-4-complete · **Date**: 2026-12-01 · **Phase**: 0 (record before code)

Quality bar (constitution Principle VI, owner's Q1 ruling): interactions come from **mechanisms the
place already has**, made pressable — no invented games. Each is a closed loop (press → visible
change → returns), repeatable, and walks in a browser. Owner's binding clarify answers: mechanism
over invention; `use`/`try` state machines with a visible change count; plan all eight pages first.

## 1. Baseline — pressable loops per page (measured from generated HTML, 2026-12-01)

Counted as non-quiet buttons carrying `data-game` / `data-ride` / `data-demo` / `data-states`
(with `data-verb="use"`):

| page | game | ride | demo | use-states | total | ≥3? |
|---|---|---|---|---|---|---|
| street | 2 (kingyo, menya) | 0 | 0 | 0 | **2** | ✗ |
| rooms (Nakamise) | 0 | 0 | 0 | 0 | **0** | ✗ |
| rooms-toronto | 0 | 0 | 0 | 0 | **0** | ✗ |
| rooms-niagara | 1 (rapids) | 2 (incline, …) | 2 (carousel, wheel) | 0 | **5** | ✓ |
| rooms-journey | 0 | 0 | 0 | 0 | **0** | ✗ |
| rooms-cntower | 0 | 0 | 0 | 3 (lift-cn, glassfloor-cn, lift-skypod) | **3** | ✓ |
| rooms-goat | 0 | 0 | 0 | 0 | **0** | ✗ |
| rooms-fukuoka | 0 | 0 | 3 (ripple×2, open) | 0 | **3** | ✓ |

**Gap: 5 pages need work → 13 new interactions** (street +1, rooms +3, toronto +3, journey +3,
goat +3). cntower's three `use` state machines count per the owner's Q2 answer (visible change:
doors part on the lit cab, glass floor comes on).

## 2. Mechanics that make an interaction (all verified in code)

- **Verb precedence** — `gen/render.py:377 press_verb()`: leave → photos → ride → game → demo(“try”)
  → states-on-door/glassfloor(“use”) → landmark(“read”). One word, one table (`VERB_PHRASE`).
- **Quiet is derived, not authored** — `gen/render.py:487`: `data-quiet` is emitted iff
  `not is_target(o)` (`render.py:319`). Adding `demo:`/`game:`/`states`-on-door to a record
  automatically un-quiets it and sets the verb. Nothing else to touch.
- **`is_target` (round-73 owner ruling)** — a prop earns a press only by leave / story / frame /
  ride / game / demo / landmark, or `states` on kind `door`|`glassfloor`. Shopfront toggles
  (kind `front`) are deliberately dead — do **not** revive `front-s`'s states; that would reverse
  the owner's 「全部拿掉多餘的」 ruling.
- **act() dispatch** (`js/site.js:8588`): quiet → leave → ride → game → **demo** → story → frame →
  states → landmark. Demo sets `el.__demoAt = performance.now()`, shows `DEMOS[key].say` on the
  record line for `DEMOS[key].hold` seconds, and pumps redraws until the envelope dies.
- **DEMOS registry** (`js/site.js:2352`) — one row per `demo` *value*; a new value with no row
  falls through to `DEMOS.open` (the carousel spoke the drawbridge's sentence — the named defect).
  `hold` = animation length + 0.5 s.
- **Shape-side envelope** — the branch reads `m.el.__demoAt`, computes `dt`, animates for its
  window, then goes still (a demo that never ends is an animation pretending to be a fact).
  Proven envelopes: pool rings 2.5 s (`:5938`), drawbridge 24 s max-lift over the clock (`:6102`),
  wheel (`:6225`), carousel 10 s (`:6404`), boat SAIL/BERTH timetable (`:5958`), tram
  `(T*0.0796)%1` out-and-back 12.6 s (`:7387`), dome roof `cyc=(T/42)%1` panel stack (`:5213`).
- **Reach** (`js/site.js:7676`): pool/falls/boat/dome/tram/portal/deckwall/vending are LOOK_KINDS
  → answer at `FAR_REACH` 8000 cm when faced (facing ≥ 0.2); doors/boxes at `REACH`; exits at
  `EXIT_REACH` 350 cm. `landmark` outranks near props (LANDMARK_REACH). New props must sit inside
  their kind's limit from an authored stop.
- **States** — `data-states` JSON array; `data-state` index; `setState` swaps flags the branch
  reads (`S.door`, `S.flap`, `S.slide`, `S.on`). Only kind `door`/`glassfloor` make `is_target`.
- **Field pass-through** — `gen/render.py` allowlists `demo` (fukuoka's pools prove it renders as
  `data-demo`).

## 3. Design table — the 13 (mechanism = what the real place does)

| # | page | prop (id) | verb | demo key | mechanism (record-grounded) | branch work |
|---|---|---|---|---|---|---|
| 1 | street | `vending-s` | try | `vend` | a vending machine vends a can — the branch already draws “the mouth it drops the can through” (`site.js:4031`) | vending: can falls into the port (~10 lines) |
| 2 | rooms | `shopbay-e1…w3` (7 bays) | try | `shutter` | Nakamise roll shutters go up in the morning; the Asakusa Emaki mural rides the blade (`site.js:4534`, record: “shutter is down, as it is after about seven”) | shopbay: blade bottom rolls ySt→yS and back, mural scales with it (~8 lines) |
| 3 | rooms | `vending-nakamise` | try | `vend` | same machine, same street | shares #1 |
| 4 | rooms | `mailbox-nakamise` | try | `post` | a postbox's slot flap opens when a letter goes in — flap branch exists (`site.js:4700`, reads `S.flap`) | flap: demo path opens the mouth ~2 s (~6 lines) |
| 5 | toronto | `dome-rc` | try | `roof` | Rogers Centre's retractable roof — panels slide north and stack (`site.js:5213`, clock `cyc=(T/42)%1`) | dome: demo envelope 0→1→0 over 24 s, blended back to clock (~10 lines) |
| 6 | toronto | `pool-lake` | try | `wind` | wind crosses the harbour; still water answers in rings | **free** — pool branch demoAt rings already run for any demo key; only a DEMOS row for the say |
| 7 | toronto | `boat-lake` | try | `cross` | the Island ferry makes a crossing (SAIL/BERTH timetable `site.js:5958`) | boat: scripted out-and-back ending at its start position (~12 lines) |
| 8 | journey | `portal-jb` | try | `lamps` | the branch's caged lamps recede to the Cataract Portal's daylight 61 m along (record `sight_note`) | portal: during demo, lamp glows light in sequence to a daylight slot in the opening (~12 lines) |
| 9 | journey | `deckwall-jb` | try | `spray` | the deck stands 38 m under the rim in the falls' spray (record: “the basin and its spray ahead”) | deckwall has **no shape branch** (falls to plane): add one that draws the identical static quad + a water sheet running down during demo (static bytes unchanged) |
| 10 | journey | `lift-jb` **(new prop)** | try | `descent` | the elevator descends 38 m through bedrock (record purpose line + Niagara Parks: “Elevators descend 125 feet / 38.1 m”) — owner's named example | door branch, `lift:true`: demo drives `ajar` 0→1→0 on the lit cab (~6 lines) |
| 11 | goat | `plunge-w` | try | `churn` | the American Falls land in a basin of their own boulders (record hint) — the pool boils back | **free** — pool rings |
| 12 | goat | `channel-w` | try | `run` | “it runs past the walk before it goes over” (record hint) — the channel's current pulses | **free** — pool rings |
| 13 | goat | `luna-island` | try | `mist` | Luna Island's mist (record: named for the moonbows “the full moon used to throw in its mist”) | island: wisps rise off the crown and fade (~10 lines) |

**Rejected candidates (with reason)**: `front-s` states (round-73 ruling — shopfront toggles are
painting); `falls-american/horseshoe` (verb `read` — content, owner's records don't become toys);
`rail-tp1`/`woodline` (no mechanism in the record); a third niagara/cntower/fukuoka change (already
≥3); `tram-t` press (it already shuttles on the clock — a press that changes nothing visible is
not an interaction, the Falls Incline rule).

**Placement risk for #10** — `lift-jb` goes on the entrance wall beside `door-back` (exit).
E-key/`act` picks the *nearest* in-reach prop; `door-back` is centred (x=0), so `lift-jb` must sit
farther from stop 0 than `door-back` is (|x| large enough that dist(stop0→lift) >
dist(stop0→door-back)) or the exit gate breaks. Verify stop 0's coordinates before placing;
fallback = left wall near the entrance (x=−118, ry=90), where facing (≥0.35 for non-look kinds)
excludes it while facing the exit.

## 4. The counting gate (SC-005)

`.verify/verify-play.mjs` — parses the eight generated HTML files (no browser): per page counts
non-quiet buttons with `data-game|data-ride|data-demo|(data-verb="use" ∧ data-states)`, prints a
table, exits 1 if any page < 3. Register in TODO §2.3's fence **in the same change**
(`tests/gatelist.test.cjs` pins disk↔list equality; `gate-all` runs the fence verbatim).
Red before implementation (street 2, rooms/toronto/journey/goat 0), green after.

## 5. Open questions → answered

- *Does quiet block demos?* Yes — `act()` returns on `m.quiet` before the demo branch; but quiet
  is derived from `is_target`, so adding `demo:` removes it automatically. No manual un-quieting.
- *Can a prop carry both `states` and `demo`?* Dispatch order gives demo priority; design uses
  one verb per prop (spec SC-003's one-word bar).
- *Do reads count?* No — spec FR-003: reads/photos are content. Unchanged.
