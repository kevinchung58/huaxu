/* Single source of truth for the browser audit and coverage test. Routes use authored stop indexes;
   walk=true means the visitor walks the last segment in the live scene before pressing. */
export const DEMO_TARGETS = [
  // street
  { page: "street.html", id: "vending-s", stop: 4, yaw: 75 },
  // rooms -- the shopbay row presses every bay, plus the two nakamise counters.
  // Headings are the bearing to the prop (so the animation is inside the frustum) whenever
  // the pool still answers there; w3 sits at stop 4 (z 2900), not stop 3 (z 2100).
  { page: "rooms.html", id: "shopbay-w1", stop: 0, yaw: -67.3 },
  { page: "rooms.html", id: "shopbay-w2", stop: 2, yaw: -84.6 },
  { page: "rooms.html", id: "shopbay-w3", stop: 4, yaw: -119.7 },
  { page: "rooms.html", id: "shopbay-e1", stop: 0, yaw: 67.3 },
  { page: "rooms.html", id: "shopbay-e2", stop: 2, yaw: 115.4 },
  { page: "rooms.html", id: "shopbay-e3", stop: 3, yaw: 140.5 },
  { page: "rooms.html", id: "shopbay-e4", stop: 3, yaw: 33 },
  { page: "rooms.html", id: "vending-nakamise", stop: 1, yaw: -103.1 },
  { page: "rooms.html", id: "mailbox-nakamise", stop: 3, yaw: null, walkTo: true },
  // toronto -- boat-lake aims at the ferry with falls-n (ambient, always-running water)
  // behind the camera, so the static digest is comparable
  { page: "rooms-toronto.html", id: "dome-rc", stop: 4, yaw: -15, ambient: true },
  { page: "rooms-toronto.html", id: "pool-lake", stop: 1, yaw: -90, ambient: true },
  // falls-n (demo illum): the falls table's own floodlight cycle, pressed by hand. Stop 2 stands
  // at the table's z (walk 580) facing east (+90) at it, the same bearing the stopsheet's pin used.
  { page: "rooms-toronto.html", id: "falls-n", stop: 2, yaw: 90, ambient: true },
  { page: "rooms-toronto.html", id: "boat-lake", stop: 0, yaw: -55, ambient: true },
  // journey
  { page: "rooms-journey.html", id: "portal-jb", stop: 1, yaw: 39 },
  { page: "rooms-journey.html", id: "deckwall-jb", stop: 3, yaw: 0, pitch: 16 },
  { page: "rooms-journey.html", id: "lift-jb", stop: 0, yaw: -4 },
  // goat -- channel-w answers at -175 (the falls-american mark must stay out of the pool)
  { page: "rooms-goat.html", id: "plunge-w", stop: 1, yaw: -9, pitch: 32, ambient: true },
  { page: "rooms-goat.html", id: "channel-w", stop: 1, yaw: -90, pitch: 32, ambient: true },
  { page: "rooms-goat.html", id: "luna-island", stop: 1, yaw: 180, ambient: true },
  // Moji's basin, the channel at the table edge, and the model drawbridge. The strait's press is
  // its tide (`demo: "tide"`, X1b): streaks run east, slacken, turn and run west, gone by 7.0 s.
  { page: "rooms-fukuoka.html", id: "pool-moji", stop: 6, yaw: -4, ambient: true },
  { page: "rooms-fukuoka.html", id: "pool-strait", stop: 11, yaw: -150, ambient: true },
  { page: "rooms-fukuoka.html", id: "drawbridge-mj", stop: 8, yaw: -80, walkTo: true, ambient: true },
  // The turn's five model stands light floor by floor when pressed (`demo: "dusk"`), and the
  // ferry berth's ticket window slides up warm inside (`demo: "booth"`). Each heading is the
  // authored stop's bearing to its model, so the lit windows are inside the frame when they come
  // on; the window's settle is judged against the same room's night level, so no byte-identity
  // is claimed (night: true). Bearings measured from the stops (stop z/x are in walk cm):
  // station -47.1 from stop 1 (-100, 640); customhouse +50.2 from stop 2 (110, 990);
  // Osaka Shosen -50.3 from stop 3 (-110, 1290); Dalian +50.2 from stop 4 (115, 1590);
  // Retro High Mart -52.0 from stop 5 (200, 1660). The booth is a hand-reach press (kind
  // `booth` is not a look kind): 366 cm from stop 10 (405, 2700) to (210, 3010), so its row
  // walks the quay to the window the way a visitor does (walkTo), bearing -32.2.
  { page: "rooms-fukuoka.html", id: "stationfront-mj", stop: 1, yaw: -47, night: true },
  { page: "rooms-fukuoka.html", id: "customhouse-mj", stop: 2, yaw: 50, night: true },
  { page: "rooms-fukuoka.html", id: "osakashosen-mj", stop: 3, yaw: -50, night: true },
  { page: "rooms-fukuoka.html", id: "dalianhall-mj", stop: 4, yaw: 50, night: true },
  { page: "rooms-fukuoka.html", id: "retrohighmart-mj", stop: 5, yaw: -52, night: true },
  { page: "rooms-fukuoka.html", id: "booth-ferry", stop: 10, yaw: -32, walkTo: true, night: true },
  // Niagara's fun row moved to RIDE_TARGETS in WS-2: the wheel and the carousel are rides now
  // (their press boards), and the demos gate follows them there — see the note on RIDE_TARGETS.
  // The four child rooms (round 79). Each heading is the bearing from the authored stop the
  // record names; every one of these kinds answers in the look pool, so the park finds the
  // reach without a walk. The signal's cycle and the lift's doors are the new shapes; the
  // pools and the machines ride branches that already existed.
  { page: "rooms-shibuya.html", id: "vend-sx", stop: 3, yaw: 92.9 },
  { page: "rooms-shibuya.html", id: "signal-sx", stop: 3, yaw: -87.4, walkTo: true },
  /* X2: the far corner's post and screen, from the far stop (0, 5160 cm). The post is an authored
     walk: the generic walk-to once ended with nothing in reach (one batch in three). Down its
     bearing to z 4800, where it stands 177 cm off, straight ahead. The screen hangs at the near
     screens' 250 cm, so the walk-to that reaches those reaches it (at 330 it stood over the head
     and out of frame at arm's length: "no changed rendered frame"). */
  { page: "rooms-shibuya.html", id: "signal-sx-far", stop: 4, yaw: 132.7,
    walkPlan: [{ yaw: 132.7, key: "w", steps: 60, untilZ: 4800 }, { yaw: 132.7, key: "w", steps: 0 }] },
  { page: "rooms-shibuya.html", id: "screen-sx-far", stop: 4, yaw: -41.8, walkTo: true },
  { page: "rooms-tokyo-tower.html", id: "lift-tt", stop: 2, yaw: 78.7, walkTo: true },
  { page: "rooms-tokyo-tower.html", id: "vend-tt", stop: 0, yaw: -84.7 },
  { page: "rooms-yufuin.html", id: "shopbay-yf-a", stop: 0, yaw: 68.2 },
  { page: "rooms-yufuin.html", id: "pool-yf", stop: 2, yaw: -96.6 },
  { page: "rooms-nakasu.html", id: "vend-nk", stop: 0, yaw: 80.4 },
  { page: "rooms-nakasu.html", id: "pool-nk", stop: 3, yaw: 0 },
  /* T8's four loops: the yatai answer in the look pool like the rows above; a screen on the
     wall's line, a frontage at the tower's foot and the lake's mailbox walk the last segment
     the way signal-sx and lift-tt already do. */
  { page: "rooms-nakasu.html", id: "yatai-nk-a", stop: 1, yaw: -92.4 },
  { page: "rooms-nakasu.html", id: "yatai-nk-b", stop: 2, yaw: -87.6 },
  { page: "rooms-shibuya.html", id: "screen-sx-a", stop: 1, yaw: null, walkTo: true },
  /* X2: the straight walk to the second screen passes the bronze dog (372, 754 cm), and one batch
     run in four handed the bar to dog-sx ("reach failed: pool=dog-sx"). The route goes west of the
     dog to (250, 1000) and turns back to the screen (408, 928): 174 cm off at 114.5 degrees, with
     the dog 275 cm off and 39 degrees aside, so the pool's nearest is the screen. */
  { page: "rooms-shibuya.html", id: "screen-sx-b", stop: 1, yaw: 114.5,
    walkPlan: [{ yaw: 30, key: "w", steps: 40, untilZAtLeast: 1000 }, { yaw: 114.5, key: "w", steps: 0 }] },
  { page: "rooms-tokyo-tower.html", id: "front-tt", stop: 1, yaw: null, walkTo: true },
  { page: "rooms-yufuin.html", id: "postbox-yf", stop: 1, yaw: null, walkTo: true },
  /* Round 87: the Tokyo characters (站主 2026-12-24). Every one is a touch-reach prop
     (not a LOOK kind), so each row walks the last segment the way mailbox-nakamise does;
     the yaw is the bearing the walk aims at, documented here for the reader — walkToReach
     re-aims from the live body itself. Bearings are atan2(dx, dz walked): the guardians
     from stop 5 (z 3199) sit at +-15.6 deg, 894 cm out across the open plaza; the cat
     from stop 1 bears -92.3 into the crates, stopped by them 58 cm short; the bronze dog
     from stop 1 bears 85.6 and stops at its own plinth 61 cm out; the crow row walks from
     stop 3 due west — the heading that passes tree-tt-b's 340 cm footprint to the bin's
     east face, 65 cm from the lid. */
  { page: "rooms.html", id: "komainu-a", stop: 5, yaw: -15.6, walkTo: true },
  { page: "rooms.html", id: "komainu-b", stop: 5, yaw: 15.6, walkTo: true },
  { page: "rooms.html", id: "cat-nakamise", stop: 1, yaw: -92.3, walkTo: true },
  /* X2: the dog and the second screen stand 177 cm apart on the east wall, and the generic walk to
     the dog once handed the bar to screen-sx-b. An authored walk: down the dog's bearing from stop
     1 (63.2 deg) to z 680, where the dog is 119 cm off and straight ahead and the screen 235. */
  { page: "rooms-shibuya.html", id: "dog-sx", stop: 1, yaw: 63.2,
    walkPlan: [{ yaw: 63.2, key: "w", steps: 30, untilZAtLeast: 680 }, { yaw: 63.2, key: "w", steps: 0 }] },
  { page: "rooms-tokyo-tower.html", id: "crow-tt", stop: 3, yaw: -85, walkTo: true },
  /* Canadian Niagara completion: the two stalls that stood idle in the document.
     `midway` is a demo on a branch that already existed (the stall's openK 6.5 s), so hold is
     branch window + 0.5 by the DEMOS rule, and both rows are `ambient`: the stall throws its own
     steam whatever is pressed, so a byte-identical frame is not the right question -- the cleared
     record line is (the wheel and the port's boat are marked the same way).
     Both walk the last segment the way the T8 screens and postbox do: they stand on the kerb line,
     beyond the 190 cm hand reach from any stop. Both were unreachable outright until round 83:
     the Horseshoe's mark stands at bearing -71 on this strip and every west booth sits inside its
     78 degree cone, so `best = mark || near` handed the visitor the falls from the counter itself.
     AT_ARM (300 cm) makes the thing you walked up to win, and each booth declares `reach: 340`
     (`data-reach`) so a metre-wide counter answers from the counter, not from across the plaza --
     without that, `stall-games` took the SkyWheel's own stop (node --test, idle-pulse).
     `stand` is why the walks stop where they do: a mailbox is 74 cm and wants the 135..190 band;
     a booth is 110 cm under an awning that overhangs its own counter, so at 1.5 m the photograph
     is the underside of the canvas (measured: the first passing run saved exactly that).
     The plaza fountain was built, measured, and withdrawn -- see gen/districts.py's note: a pool
     that answers from 2.8 m takes the wheel's stops away from it, so the basin stays scenery. */
  { page: "rooms-niagara.html", id: "midway-stall", stop: 6, yaw: null, walkTo: true,
    stand: [255, 295], ambient: true },
  { page: "rooms-niagara.html", id: "stall-games", stop: 7, yaw: null, walkTo: true,
    stand: [255, 295], ambient: true },
];

export const GAME_TARGETS = [
  { page: "street.html", id: "stall-kingyo", stop: 2, yaw: 75, walk: true },
  { page: "street.html", id: "stall-menya", stop: 4, yaw: -54, walk: true },
  /* Re-authored in WS-3 (measured, `.verify/_shedwalk.mjs`): the old plain walk at yaw 67
     aimed at a ~100 cm lens between the shed's 190 cm press radius and the mark's 0.2 facing —
     steps of 15 to 155 cm hopped it, so two of four full runs came back with reach none or the
     Horseshoe instead of the shed. No straight heading from the stop escapes the pool either
     (measured, `_shedprobe.mjs`), so the walk must put the shed inside 190 cm facing within
     69.5° of it. Two segments, because the engine's contact-normal slide picks the face from
     a micro-step race: at yaw 49 the z sometimes enters the collision band before x clears
     571, the contact resolves to the west face, and the slide runs the body north off the shed
     (measured, one run in three). At yaw 67 the x leads the z by 2.4:1, so the south-face
     contact is guaranteed, the east slide parks the body at (676, 2269) — and there the shed
     bears -18 degrees, passing only at a heading within 69.5 degrees of it. Segment one walks
     yaw 67 to that park (or wins on the way: the approach and the slide are both inside the
     shed's window, and the mid-hold poll takes any frame that is); segment two only turns to
     yaw 49, where the parked body faces the shed at ang 67 and the pool answers it.
     `hold 650` keeps the key down across a stretched frame (the default 140 ms moved the body
     28 cm in ten presses), and the reach pool is polled through the hold because one loaded
     frame was measured moving the body 277 cm — further than the whole passing window, so a
     check only between presses can jump a winning position. */
  { page: "rooms-niagara.html", id: "shed-rapids", stop: 9, yaw: 67, walk: true, walkTo: true,
    walkPlan: [{ yaw: 67, key: "w", steps: 14, hold: 650 },
                { yaw: 49, key: "w", steps: 2, hold: 140 }] },
  /* WS-3: the fun row's five booths. The pool's landmark rule (best = mark || near, facing 0.2)
     answers with the Horseshoe from any west-facing heading, and the carousel's deck — a look
     with a wide FOV — answers first from the north, so each row is either aimed where the mark
     falls out and the booth is the nearest passer, or walks there: midway-b south to
     z 8305 and a turn to -153 (mark out, booth nearest at ~1140); the kiosk down the diagonal
     to z 8700 and a turn to -155 (the deck's wide window fails at 78, kiosk at 33). c and d
     answer straight from stop 6 — their bearings keep every mark behind the shoulder.
     midway-a's centreline is stop 6's own z (7424), but the straight west walk is not the
     approach: bench-strip-3 stands on that line at x -547, and the body slides off its face
     north into midway-b's reach (measured). So: south to z 6905, west to x -700 (east of the
     stall's face, clear of the bench), north to z 7300 — the 150 cm gap between the stall's
     box (ends ~7175) and the booth's (~7325) — then west and a turn to 15. From there the
     booth bears -7 deg at 125 cm and the stall is behind the shoulder: the pool answers the
     booth. (The pre-stall route ended at z 6917, 159 cm from the stall and 507 from the
     booth — correct pool behaviour, wrong walk; it only started failing when the stall
     became a pressable demo and joined the pool.) */
  { page: "rooms-niagara.html", id: "midway-a", stop: 6, yaw: 15, walk: true, walkTo: true,
    walkPlan: [{ yaw: -180, key: "w", steps: 120, untilZ: 6905 },
      { yaw: -90, key: "w", steps: 120, untilX: -700 },
      { yaw: 0, key: "w", steps: 120, untilZAtLeast: 7300 },
      { yaw: -90, key: "w", steps: 120, untilX: -985 },
      { yaw: 15, key: "w", steps: 0 }] },
  { page: "rooms-niagara.html", id: "midway-b", stop: 8, yaw: -153, walk: true, walkTo: true,
    walkPlan: [{ yaw: -180, key: "w", steps: 120, untilZ: 8305 }, { yaw: -153, key: "w", steps: 0 }] },
  { page: "rooms-niagara.html", id: "midway-c", stop: 6, yaw: 132 },
  { page: "rooms-niagara.html", id: "midway-d", stop: 6, yaw: 67 },
  { page: "rooms-niagara.html", id: "sweets-kiosk", stop: 8, yaw: -155, walk: true, walkTo: true,
    walkPlan: [{ yaw: -164, key: "w", steps: 160, untilZ: 8320 },
      { yaw: -90, key: "w", steps: 160, untilX: -880 }, { yaw: -91, key: "w", steps: 0 }] },
  /* X1: Moji's two toys. Both answer from an authored stop with no walk (measured in jsdom with
     the page's own lane, tests/helpers/boot.cjs): the banana board stands 268 cm from stop 1
     (-100, 640) at bearing -116.6 -- a foodstall is a look kind, so its own `reach: 340` is the
     limit and the station model's window ends ~16 deg short of it at the stop's -47; the helm
     stand stands 173 cm from stop 10 (405, 2700) at bearing 22.1, inside the 190 cm hand reach. */
  { page: "rooms-fukuoka.html", id: "foodstall-mj", stop: 1, yaw: -116.6 },
  { page: "rooms-fukuoka.html", id: "helm-mj", stop: 10, yaw: 22 },
];

export const RIDE_TARGETS = [
  { page: "rooms-niagara.html", id: "falls-incline", stop: 4, yaw: 20, direction: "up" },
  { page: "rooms-niagara.html", id: "incline-upper-door", stop: 5, yaw: 38, direction: "down" },
  // WS-1: the Kanmon ferry's flat crossing — no height anywhere, so the ride harness reads the
  // body's x instead: out to the Shimonoseki berth and back to the Moji quay.
  { page: "rooms-fukuoka.html", id: "ferry-mj", stop: 12, yaw: -26.6, flat: true,
    far: -180, home: 60, say: "Kanmon Ferry" },
  /* WS-2: the fun row's three rides are closed paths — each ends where it started, so the harness
     reads the range the body travelled (loop) instead of a change of place. `demo: true` keeps the
     two that own a DEMOS row in the demos gate's list too: their press is the ride, and the
     registry's sentence is the boarding line both gates read. */
  /* WS-2's tower stands behind the midway stalls, so the walk is authored: west at -94 — the
     heading that threads the stalls' gap and lets the band's edge pin the body at (-996, 7334),
     161 from the mast (inside its 190) — then a turn in place to -160: the heading that keeps
     the mast in reach (facing ~0.97) while the Horseshoe's backdrop mark falls outside its 0.2
     facing and stops stealing the reach. A steeper line (-99) pins in the narrow band at x -741,
     358 out, and the incline's front answers instead. */
  { page: "rooms-niagara.html", id: "tower-mast", stop: 6, yaw: -94, walkTo: true,
    walkPlan: [{ yaw: -94, key: "w", steps: 80, untilX: -980 }, { yaw: -160, key: "w", steps: 0 }],
    loop: true, say: "the mast takes you up" },
  /* The carousel sits west of the strip's north end, and the landmark rule (best = mark || near,
     facing 0.2) makes it unreachable from anywhere east of it: the Horseshoe's backdrop mark and
     Luna Island both sit inside 78.5 degrees of any heading that keeps the deck in view. So the
     walk goes the long way round, by coordinates rather than step counts (the walk is frame-paced,
     29 to 74 cm a step): south to the corridor at z 8374, west until block-f's east face stops
     the body at x -1626, south again along that face back to the corridor (the west leg can
     drift north), then a turn in place to 30: measured, at 70 the sweet kiosk — a booth on the
     corridor's south side, 604 cm out — answers first (reach sweets-kiosk), while at 30 it sits
     62 degrees off and drops out of its window while the deck (bearing ~46, off 16) stays the
     nearest answer. The stop-glide to stop 6 is collision-checked
     and its line must pass south of the deck's own 8400 face — this ending puts it at 8305. */
  { page: "rooms-niagara.html", id: "carousel", stop: 8, yaw: 180, walkTo: true,
    walkPlan: [{ yaw: 180, key: "w", steps: 200, untilZ: 8374 },
      { yaw: -90, key: "w", steps: 200, untilX: -1626 },
      { yaw: 180, key: "w", steps: 200, untilZ: 8374 }, { yaw: 30, key: "w", steps: 0 }],
    loop: true, demo: true, ambient: true, say: "one round, twenty-six seconds" },
  /* The wheel from stop 6's own heading answers the Horseshoe backdrop mark — best = mark ||
     near, and the plain walk north never shakes it (measured: reach falls-horseshoe). The route
     takes the lane's east band instead: north-east by step count (untilZ/untilX only stop a leg
     that DECREASES the coordinate, and this one climbs — a step count is the only sound guard),
     then a turn to due east where every mark is out and the wheel is the nearest passer. */
  { page: "rooms-niagara.html", id: "skywheel", stop: 6, yaw: 89, loop: true, demo: true,
    ambient: true, say: "one slow turn, forty seconds",
    walkPlan: [{ yaw: 28, key: "w", steps: 70 }, { yaw: 89, key: "w", steps: 0 }] },
];

export const STATE_TARGETS = [
  { page: "rooms-cntower.html", id: "lift-cn", stop: 0, yaw: -62,
    walkPlan: [{ yaw: -90, key: "w", steps: 8 }, { yaw: 0, key: "w", steps: 8 },
      { yaw: -52, key: "w", steps: 3 }] },
  { page: "rooms-cntower.html", id: "glassfloor-cn", stop: 2, yaw: -4 },
  { page: "rooms-cntower.html", id: "lift-skypod", stop: 3, yaw: -54, walk: true },
  // The child rooms' own doors (round 79): each is inside its room, parting on a lit interior
  // and meeting again -- never a way out, so the walk in the aim's heading finds the press.
  { page: "rooms-shibuya.html", id: "door-sx", stop: 2, yaw: 51, walkTo: true,
    walkPlan: [{ yaw: 51, key: "w", steps: 120, untilZAtLeast: 1380 }, { yaw: 81, key: "w", steps: 0 }] },
  /* door-tt: stop 2 + 107.5 walked the body INTO the east wall (x326 inside 312..352) with the
     leaves behind the camera -- both states culled, so the digest could not move. Stop 1 aims down
     the lane: 15 steps land at (160,841) with the doorway and its leaves inside the frame. */
  { page: "rooms-tokyo-tower.html", id: "door-tt", stop: 1, yaw: 61.4 },
  { page: "rooms-yufuin.html", id: "door-yf", stop: 0, yaw: -78.7 },
  { page: "rooms-nakasu.html", id: "door-nk", stop: 3, yaw: 134.1 },
];

export const EXPERIENCE_PAGES = [
  "street.html", "rooms.html", "rooms-toronto.html", "rooms-niagara.html",
  "rooms-journey.html", "rooms-cntower.html", "rooms-goat.html", "rooms-fukuoka.html",
  "rooms-shibuya.html", "rooms-tokyo-tower.html", "rooms-yufuin.html", "rooms-nakasu.html",
];
