# Quickstart: 001-3-4-complete

How to verify one interaction end-to-end, and how to see the whole feature.

## Rebuild (records → HTML)

```bash
python3 _gen_html.py          # regenerates all *.html from gen/ records
```

Never hand-edit `*.html`, `js/scene3d.js`, or `js/vendor` — edit `gen/districts.py`
(records), `gen/render.py` (pass-through), or `js/site.js` (DEMOS + shape branches), then rebuild.

## The counting gate

```bash
node .verify/verify-play.mjs   # per-page table of pressable loops; exit 1 if any page < 3
```

Red on street/rooms/toronto/journey/goat before the feature; green when all eight pages ≥ 3.

## Walk one interaction in a browser

```bash
export LD_LIBRARY_PATH=/tmp/al2023/lib
# start the static server (any), open e.g. rooms-journey.html?at=0
# 1. face the prop → the reach bar shows its one word (try)
# 2. press E (or click the bar) → the record line shows DEMOS[key].say
# 3. watch the shape branch animate for its window, then go still
# 4. press again → same loop, repeatable
```

Frame capture for A/B proof (deckwall branch, new lift prop):

```bash
node .verify/_stopshot.mjs STOP=<n> PAGE=rooms-journey   # or _view.mjs per stop
node .verify/_scenehash.mjs                              # per-stop scenehash when static bytes change
```

## Full battery

```bash
python3 bin/gate-all.py        # runs the TODO §2.3 fence verbatim (~41 min)
```

## spec-kit chain state

spec.md ✓ → clarify ✓ → plan ✓ → research/data-model/quickstart ✓ →
checklists/requirements.md → setup-tasks.sh → tasks.md → speckit.analyze (read-only) →
implement (gate first, red → green) → speckit.converge until `Converged`.
