# Feature Specification: Scene-first interactive experiences

**Feature Branch**: `arena/24a36466-huaxu`  
**Created**: 2026-12-07  
**Status**: Draft  
**Input**: Owner asks every walkable place to have a corresponding experience plan and for the experience work to be completed autonomously; scenes should support interactive, animated activities that visitors actually experience in the place, e.g. Niagara Falls.

## User Scenarios & Testing

### User Story 1 - Experience Niagara as a place (Priority: P1)

A visitor walks to the Niagara viewpoints, sees the authored falls and gorge, rides the Falls Incline between its lower rail and the Fallsview deck, looks at the changed scene from the other elevation, and can return and repeat. The Rapids Bell remains explicitly a fictional toy and is not presented as a real Niagara activity.

**Why this priority**: The owner's example is Niagara, and this vertical route provides the clearest test that interactions are spatial experiences rather than isolated UI responses.

**Independent Test**: In a real browser, navigate from an authored Niagara stop, use the actual action bar to ride, verify body position/elevation and a distinct rendered view at the destination, descend back, and replay. Inspect start, transit, destination, and return frames.

**Acceptance Scenarios**:
1. Given a visitor at the lower incline station, when they choose Ride, then the avatar travels along the authored incline route and reaches the actual deck height and a legal position.
2. Given the visitor has arrived at the upper deck, when they look toward the authored falls view, then the falls remain visible and the destination is recognizably different from the lower station.
3. Given the visitor presses the incline again at the upper station, then the return trip ends at the lower rail; the trip can be repeated without stale prompts or state.
4. Reduced-motion preference preserves clear start/end states and does not hide interaction affordances.

### User Story 2 - Use a place's own activity (Priority: P1)

Visitors can discover and operate each authored game, ride, demonstration, or stateful object from a reachable location. The object and surrounding environment visibly answer; explanatory text alone is not an answer.

**Independent Test**: Enumerate generated playable objects across all eight walkable pages and exercise them with actual browser pointer input from authored positions. Verify response and closure/replay; separately exercise touch.

**Acceptance Scenarios**:
1. Every playable action is reachable from at least one authored stop or a short, documented walk.
2. The bar says what the action does before it is pressed; operation affects scene geometry, position, material/light, or a clearly bounded, expressly-labelled game.
3. When a demonstration ends, the visitor can move on and replay; ambient scene motion is distinguished from the action's own envelope.
4. Games presented as toys identify that they are games and return visitors to the same walkable place when closed.

### User Story 3 - Explore each distinct walkable place (Priority: P2)

Visitors find an activity appropriate to the place rather than the same generic effect copied everywhere: shop-front and street interactions, ferry and lake, waterfall viewpoints and incline, tunnel descent, observation-floor states, island water/mist, and port/bridge/ship.

**Independent Test**: Review a complete plan-to-object inventory for each page; then run the interaction audit to prove every generated playable target is covered and has the place-specific response claimed by its hint.

**Acceptance Scenarios**:
1. Each of the eight walkable pages has a named, grounded experience route or activity, with a clear start, action, destination/result, and exit/replay.
2. No physically impossible, unsafe, or unsourced real-world activity is represented as fact; fictional play is labelled as such.
3. Activities do not create dead-end overlays, strand the visitor, or prevent normal walking after closure.

## Requirements

### Functional Requirements
- **FR-001**: The project MUST maintain one plan per walkable page, identifying the intended visitor activity, reachable starting point, scene response, completion/return, known limitations, and visual acceptance evidence.
- **FR-002**: Each registered `game`, `ride`, `demo`, and stateful `use` MUST have a traceable closed-loop experience; generated counts alone do not satisfy this requirement.
- **FR-003**: A playable action MUST have a reachable interaction path and an observable scene response beyond record-line or DOM-only changes, except a labelled game whose playfield itself visibly responds.
- **FR-004**: Walkable-space experiences MUST preserve the spatial scene and visitor's route. A separate overlay may supplement but MUST NOT be represented as visiting or traversing the physical place.
- **FR-005**: Movement activities MUST finish at authored, legal positions and permit a safe return/replay without stale state.
- **FR-006**: Hints and action bars MUST accurately distinguish a real-world fact, a model demonstration, and a fictional toy.
- **FR-007**: Reduced-motion behavior MUST keep actions perceivable and operable, using a static changed scene state when animation is disabled.
- **FR-008**: The automated browser audit MUST compare its target inventory with all generated playable objects and fail on missing, duplicate, unreachable, unresponsive, or unrecovered targets.
- **FR-009**: Desktop pointer and touch input MUST both be tested for action controls; keyboard access remains available where the site supports it.
- **FR-010**: Visual acceptance MUST inspect actual active frames at full size; a contact sheet or DOM/quad assertion alone is insufficient.

### Non-Goals
- A full physical simulation of water, rides, or historical operations.
- Claiming visitors can perform activities that are inaccessible or unsafe at the real site.
- Replacing the pinned Three.js renderer, adding dependencies, or introducing a build/runtime service.
- Making every prop interactive; scenery remains scenery unless the place's experience requires otherwise.
- Treating a modal mini-game as a substitute for the walkable environment.

## Assumptions
- Existing records, scene objects, and source-backed caveats remain the grounding source; no unsupported dimensions or access are invented.
- The existing Falls Incline's compressed journey is acceptable when disclosed as a model-scale ride.
- Eight walkable pages are `street`, `rooms` (Tokyo), `rooms-toronto`, `rooms-niagara`, `rooms-journey`, `rooms-cntower`, `rooms-goat`, and `rooms-fukuoka`.
- Feature work is implemented in this session on the current Arena branch; no merge, publish, or branch change is authorized.

## Success Criteria
- **SC-001**: All eight pages have a complete, reviewable experience plan with targets and acceptance frames.
- **SC-002**: Every generated playable target is covered exactly once by a real-browser interaction audit, or an explicit evidence-backed exception is listed.
- **SC-003**: Each tested action can be reached, visibly affects its authored scene or labelled playfield, settles, and can be replayed without an error.
- **SC-004**: Niagara's incline route completes both directions through legal scene positions and produces distinct inspected destination views.
- **SC-005**: Pointer and touch interaction pass for each distinct interaction class, with no unsupported claim that untested target-specific touch behavior passed.
- **SC-006**: Relevant per-page scene and UX gates pass; full `python3 bin/gate-all.py` completes and its complete result is recorded without suppressing failures.
