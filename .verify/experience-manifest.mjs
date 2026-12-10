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
  { page: "rooms-toronto.html", id: "boat-lake", stop: 0, yaw: -55, ambient: true },
  // journey
  { page: "rooms-journey.html", id: "portal-jb", stop: 1, yaw: 39 },
  { page: "rooms-journey.html", id: "deckwall-jb", stop: 3, yaw: 0 },
  { page: "rooms-journey.html", id: "lift-jb", stop: 0, yaw: -4 },
  // goat -- channel-w answers at -175 (the falls-american mark must stay out of the pool)
  { page: "rooms-goat.html", id: "plunge-w", stop: 1, yaw: -9, pitch: 32, ambient: true },
  { page: "rooms-goat.html", id: "channel-w", stop: 1, yaw: -90, ambient: true },
  { page: "rooms-goat.html", id: "luna-island", stop: 1, yaw: 180, ambient: true },
  // Moji's basin, the channel at the table edge, and the model drawbridge.
  { page: "rooms-fukuoka.html", id: "pool-moji", stop: 6, yaw: -4, ambient: true },
  { page: "rooms-fukuoka.html", id: "pool-strait", stop: 11, yaw: -150, ambient: true },
  { page: "rooms-fukuoka.html", id: "drawbridge-mj", stop: 8, yaw: -80, walkTo: true, ambient: true },
  // The two moving rides on Niagara's fun row.
  { page: "rooms-niagara.html", id: "skywheel", stop: 6, yaw: 90, ambient: true },
  { page: "rooms-niagara.html", id: "carousel", stop: 8, yaw: 180, ambient: true },
];

export const GAME_TARGETS = [
  { page: "street.html", id: "stall-kingyo", stop: 2, yaw: 75, walk: true },
  { page: "street.html", id: "stall-menya", stop: 4, yaw: -54, walk: true },
  { page: "rooms-niagara.html", id: "shed-rapids", stop: 9, yaw: 67 },
];

export const RIDE_TARGETS = [
  { page: "rooms-niagara.html", id: "falls-incline", stop: 4, yaw: 20, direction: "up" },
  { page: "rooms-niagara.html", id: "incline-upper-door", stop: 5, yaw: 38, direction: "down" },
];

export const STATE_TARGETS = [
  { page: "rooms-cntower.html", id: "lift-cn", stop: 0, yaw: -62,
    walkPlan: [{ yaw: -90, key: "w", steps: 8 }, { yaw: 0, key: "w", steps: 8 },
      { yaw: -52, key: "w", steps: 3 }] },
  { page: "rooms-cntower.html", id: "glassfloor-cn", stop: 2, yaw: -4 },
  { page: "rooms-cntower.html", id: "lift-skypod", stop: 3, yaw: -54, walk: true },
];

export const EXPERIENCE_PAGES = [
  "street.html", "rooms.html", "rooms-toronto.html", "rooms-niagara.html",
  "rooms-journey.html", "rooms-cntower.html", "rooms-goat.html", "rooms-fukuoka.html",
];
