# Experience inventory and state model

## Inventory: generated playable targets

| Page | Experience target(s) | Scene action to prove | Journey / closure |
|---|---|---|---|
| Street | `stall-kingyo` game, `stall-menya` game, `vending-s` demo | Playfield reacts to pointer/key; vending object changes in world | Close panel, same street remains walkable |
| Tokyo / Asakusa | seven `shopbay-*` shutters, `vending-nakamise`, `mailbox-nakamise` | Individual shutter / vending / slot visibly animates | Static scene restored; repeat action |
| Toronto | `dome-rc`, `pool-lake`, `boat-lake` | Roof panels, water surface, ferry route visibly change | Action ends; ferry ambient motion may continue |
| Niagara | `shed-rapids` game, `falls-incline` ride, `incline-upper-door` ride, `skywheel`, `carousel` | Toy responds; visitor travels both incline directions; wheel/carousel animate | Return to legal lower/upper position; repeat; toys close to lane |
| Journey | `portal-jb`, `deckwall-jb`, `lift-jb` | lamps, spray, lift response in actual tunnel/deck scene | End and replay/leave through parent |
| CN Tower | `lift-cn`, `glassfloor-cn`, `lift-skypod` | lift doors / glass-floor scene state; accessible prompt | Toggle back and replay; walking remains possible |
| Goat Island | `luna-island`, `channel-w`, `plunge-w` | world space at authored point and visible marker answer when occluded; waterfall view remains primary | Clear demo state and replay; marker outside HUD |
| Fukuoka / Moji | `pool-moji`, `pool-strait`, `drawbridge-mj` | water rings, bridge leaves; check ship crosses open span | Demo ends/replay; boat continues as documented ambient motion |

Total: 24 demonstrations, 3 games, 2 ride props, 3 stateful-use props (32 targets). In addition, the dedicated Falls Incline is an in-place traversal ride with lower/upper endpoints; it is one of the two ride props.

## Experience contract

A generated interactive target consists of an authored object id, action type, action label, authored spatial entry point(s), scene response, completion/reset behavior, and evidence record. The audit inventory is derived from generated HTML and compared to an explicit authored route manifest.

State flow: `unreached → reachable → activated → visibly responding → settled → replayable`. Movement rides add `transit → destination → reverse transit → origin`. Games add `playing → completed/closed → same scene`. Failure states are `unreachable`, `bar mismatch`, `no scene response`, `stuck action`, `invalid landing`, or `duplicate/missing inventory`; each fails the audit.

For ambient scenes, settled means the activity's own hold/state is cleared and the action can replay. It does not require an identical frame while a separate ambient animator remains active.
