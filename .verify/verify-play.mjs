/* verify-play.mjs — the interaction bar, counted (001-3-4-complete, constitution Principle VI).
   The owner's bar: every walkable scene offers at least three complete, closed-loop playful
   interactions, grounded in what the real place has. This gate is that bar as a number: it reads
   the eight generated walk pages and counts, per page, the pressable loops a visitor can actually
   spend — a game, a ride, a demonstration, or a use/try state machine with a visible change.
   Photos (`data-verb="photos"`), landmark records (`read`) and exits (`leave`) are content and
   navigation; they never count (spec FR-003/FR-006, Assumptions).
   Quiet props are scenery by derivation (`gen/render.py is_target`), so a loop whose record lost
   its verb is correctly worth zero here.
   Red names every page below the bar; green means all eight ≥ 3.
   Run from the repo root: `node .verify/verify-play.mjs`. */
import fs from "node:fs";

const BAR = 3;
const PAGES = [
  "street.html",
  "rooms.html",
  "rooms-toronto.html",
  "rooms-niagara.html",
  "rooms-journey.html",
  "rooms-cntower.html",
  "rooms-goat.html",
  "rooms-fukuoka.html",
  "rooms-shibuya.html",
  "rooms-tokyo-tower.html",
  "rooms-yufuin.html",
  "rooms-nakasu.html",
];

/* One pressable loop = a non-quiet button carrying a play verb:
     data-game   a game opens (huaxuStalls)
     data-ride   a ride boards (boardRide)
     data-demo   a demonstration runs its envelope (DEMOS + __demoAt)
     data-verb="use" with data-states  a state machine whose change is visible
       (cntower's lift doors / glass floor — owner's Q2: these count)                      */
const LOOP_RE =
  /<button\b[^>]*\bclass="[^"]*\bwalk-hit\b[^"]*"[^>]*>/g;
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const isLoop = (tag) => {
  if (attr(tag, "data-quiet") === "1") return false;
  if (attr(tag, "data-game") !== null) return true;
  if (attr(tag, "data-ride") !== null) return true;
  if (attr(tag, "data-demo") !== null) return true;
  if (attr(tag, "data-verb") === "use" && attr(tag, "data-states") !== null) return true;
  return false;
};

const rows = [];
let failed = false;
for (const page of PAGES) {
  if (!fs.existsSync(page)) {
    rows.push({ page, count: -1, ids: [], missing: true });
    failed = true;
    continue;
  }
  const html = fs.readFileSync(page, "utf8");
  const loops = [];
  for (const m of html.matchAll(LOOP_RE)) {
    if (isLoop(m[0])) loops.push(attr(m[0], "data-obj") || "?");
  }
  const ok = loops.length >= BAR;
  if (!ok) failed = true;
  rows.push({ page, count: loops.length, ids: loops, missing: false, ok });
}

const pad = (s, n) => String(s).padEnd(n);
console.log("verify-play — playful pressable loops per walkable page (bar: ≥ 3)");
console.log(`${pad("page", 22)} ${pad("count", 6)} loops`);
for (const r of rows) {
  if (r.missing) {
    console.log(`${pad(r.page, 22)} ${pad("MISSING", 6)} — generated page not found`);
    continue;
  }
  const flag = r.ok ? " " : "✗";
  console.log(`${pad(r.page, 22)} ${pad(r.count, 6)}${flag} ${r.ids.join(", ")}`);
}
const bad = rows.filter((r) => r.missing || r.count < BAR);
if (bad.length) {
  console.log(`FAIL  below the bar: ${bad.map((r) => `${r.page} (${r.count})`).join(", ")}`);
  process.exit(1);
}
console.log(`PASS  all ${rows.length} pages ≥ ${BAR}`);
