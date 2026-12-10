# Quickstart: scene-first experience verification

From the repository root:

1. `python3 _gen_html.py` — regenerate every generated page.
2. `sh bin/gate node .verify/verify-experience-demos.mjs` — exercise all registered `data-demo` targets with a real mouse on the visible bar, from authored positions, save active frames under ignored `.preview/demos/`.
3. `sh bin/gate node .verify/verify-games.mjs` — verify toy-game rules and close behavior.
4. `sh bin/gate node .verify/verify-demo.mjs` — verify rides and existing cross-site browser interactions.
5. `sh bin/gate node .verify/verify-story.mjs` — verify nested entrance/return flows.
6. `sh bin/gate node .verify/verify-ux.mjs`, `verify-press.mjs`, `verify-targets.mjs`, `verify-box.mjs`, `verify-walk.mjs`, and `verify-play.mjs` — preserve the action, reach, targets, movement, and loop contracts.
7. Capture page-specific start/transit/action/end frames using `.verify/_aim.mjs` and `.verify/_stopshot.mjs`. Inspect each full-size frame, not only a contact sheet.
8. `python3 bin/gate-all.py` — run the complete required gate battery after per-slice tests pass.

Never call game overlay or record-line text alone proof of experiencing a place. Keep image evidence under `.preview/` (ignored).
