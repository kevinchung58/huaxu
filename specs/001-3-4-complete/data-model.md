# Data Model: 001-3-4-complete

**Feature**: specs/001-3-4-complete · **Date**: 2026-12-01

The feature adds no new persisted entities. It extends the existing **walk-object record**
(`gen/districts.py` → `gen/render.py walk_object()` → `*.html` button → `js/site.js meta[]`)
with fields the pipeline already understands, plus one new record instance.

## 1. Walk-object record (existing contract — fields used by this feature)

| field | type | renderer output | dispatch in `act()` | notes |
|---|---|---|---|---|
| `id` | str | `data-obj` | identity, reach meta | unique per page |
| `kind` | str | `data-kind` | picks SHAPE branch; `door`+`states` → verb `use` | |
| `demo` | str | `data-demo` | sets `__demoAt`, shows `DEMOS[key].say` for `DEMOS[key].hold` | **allowlisted** in `render.py`; key MUST have a `DEMOS` row or it falls through to `DEMOS.open` |
| `game` | str | `data-game` | `huaxuStalls.open()` | street's kingyo/menya pattern |
| `states` | list[dict] | `data-states` JSON + `data-state` index | cycles `setState()`; **only** kind `door`/`glassfloor` are targets | each state: flags + `say` |
| `leave` | str (url) | `data-leave` | navigates immediately | exits only; never counts toward the bar |
| `landmark` | bool | `data-landmark` + verb `read` | `showWords()` | content; never counts |
| `quiet` | — | **derived**: emitted iff `not is_target(o)` | `act()` returns early | never authored; adding `demo`/`game`/door-`states` removes it |

Verb precedence (`render.py press_verb`): `leave` → `photos` → `ride` → `game`(`play`) →
`demo`(`try`) → door/glassfloor`states`(`use`) → `landmark`(`read`) → `""`.

## 2. Records added or edited (all in `gen/districts.py`)

| page | record | change |
|---|---|---|
| street | `vending-s` | `+ demo: "vend"` |
| rooms | `shopbay-e1…e4, w1…w3` (7) | `+ demo: "shutter"` |
| rooms | `vending-nakamise` | `+ demo: "vend"` |
| rooms | `mailbox-nakamise` | `+ demo: "post"` |
| rooms-toronto | `dome-rc` | `+ demo: "roof"` |
| rooms-toronto | `pool-lake` | `+ demo: "wind"` |
| rooms-toronto | `boat-lake` | `+ demo: "cross"` |
| rooms-journey | `portal-jb` | `+ demo: "lamps"` |
| rooms-journey | `deckwall-jb` | `+ demo: "spray"` |
| rooms-journey | **`lift-jb` (new)** | new `door` record, `lift: true`, `demo: "descent"`, entrance wall beside `door-back`, placed so `dist(stop0→lift-jb) > dist(stop0→door-back)` |
| rooms-goat | `plunge-w` | `+ demo: "churn"` |
| rooms-goat | `channel-w` | `+ demo: "run"` |
| rooms-goat | `luna-island` | `+ demo: "mist"` |

## 3. `DEMOS` registry rows (new — `js/site.js:2352`; one row per key, hold = animation + 0.5 s)

| key | hold (s) | animation window (branch) |
|---|---|---|
| `vend` | 2.5 | can falls into the port (vending) |
| `shutter` | 6.5 | blade rolls up 2 s, holds 2 s, rolls down 2 s (shopbay) |
| `post` | 3.0 | flap opens ~1 s, holds, closes (flap) |
| `roof` | 24.5 | dome panels 0→1→0, blended back to clock (dome) |
| `wind` | 4.5 | pool rings 2.5 s (**existing** pool demoAt code) |
| `cross` | 16.5 | ferry out-and-back, ends at start (boat) |
| `lamps` | 5.5 | lamp glows light in sequence to daylight (portal) |
| `spray` | 4.5 | water sheet runs down the parapet (deckwall, new branch) |
| `descent` | 6.5 | lift doors ajar 0→1→0 on lit cab (door/lift) |
| `churn` | 4.5 | pool rings (**existing**) |
| `run` | 4.5 | pool rings (**existing**) |
| `mist` | 4.0 | wisps rise off the island crown and fade (island) |

## 4. Gate artifact

`.verify/verify-play.mjs` (new): reads the 8 generated `*.html`, counts per page non-quiet
`data-game|data-ride|data-demo|(data-verb="use" ∧ data-states)` buttons, prints table, exit 1 if
any page < 3. Registered in TODO §2.3 fence in the same change (gatelist pins disk↔list).

## 5. Invariants

- One verb per press (one-word bar); `read`/`leave` never count.
- Static render bytes unchanged for every pre-existing prop except the new `lift-jb` and the
  `data-demo`/verb attributes on the 12 edited records (A/B scenehash per stop for the deckwall
  branch, whose static quad must match the plane fallback exactly).
- Every new `demo` key has exactly one `DEMOS` row; every new prop walks from an authored stop
  within its kind's reach limit.
