# Research: scene-first interactive experiences

## Existing implementation findings

- All eight walkable pages are generated from records by `_gen_html.py`; source edits belong in generator/data and JavaScript/CSS, never generated HTML.
- The scene engine offers reach/action bar, world-space demonstrations, stateful props, `boardRide`, the Falls Incline body transport, a dedicated game canvas for stalls/rapids, and actual WebGL scene frames.
- The previous interaction audit exercises all 24 `data-demo` targets in a real browser. It does not yet uniformly cover the three mini-games, two rides, or three stateful-use objects. At the latest recorded run the batch was 23/24; Blue Wing passed alone after recognizing the live boat as ambient motion.
- Niagara's Falls Incline already moves the visitor from lower level to the authored deck and back in `.verify/verify-demo.mjs`. It is a spatial experience, but route wayfinding, ascent/destination frame acceptance, touch-target coverage, and a reusable plan are still incomplete.
- Niagara Rapids Bell and the Street games are canvas toys over the lane. Their own copy labels them as toys, but they are not immersion in the underlying place; they must remain supplementary activities, never satisfy the scene-experience requirement alone.
- CN Tower uses `data-states` for `lift-cn`, `glassfloor-cn`, `lift-skypod`; all three changed state and scene quads under a real mouse test, and the two lifts were replayed to state 0.
- Fukuoka's `pool-moji`, `pool-strait`, and `drawbridge-mj` are demos. The Blue Wing is reachable after a short walk at stop 8. Ship passage through the bridge opening remains a required visual/behavior question; do not claim it is coupled until measured.

## Decisions

1. Experiences are planned by place and use existing authored geometry/verbs before adding new mechanisms.
2. Only world-space movement, world state change, or a labelled and visibly responsive playfield counts as an action response. A record announcement or invisible internal state is supporting evidence only.
3. Existing static visitor teleports are treated as a compressed in-world model ride only where destination and trip disclosure are clear; exact real-time duration is not required.
4. Touch evidence may be shared across common action-bar controls only if the same hit target/component is used; game canvases need modality-specific play tests.
5. Ambient motion must be separated from a pressed action using action-phase state, not by expecting the whole scene to become byte-identical.

## Questions resolved from repository evidence

- Which pages? The eight generated walkable pages listed in the spec.
- Can the work stay dependency-free and generated? Yes; existing static generation and pinned renderer.
- Does Niagara have a real scene activity already? Yes: the incline ride moves the visitor in the Niagara scene. Improve and verify this instead of inventing a fictional rafting claim.
- Are overlays enough? No; they remain supplemental toys.
