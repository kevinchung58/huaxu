/* audit-all -- every prop in a room, measured on the view that shows it biggest.

   The previous version pressed an arrow key 13 times to turn 90 degrees and slept 1.7 s after a
   stop click. Round 69i measured what those two moves are worth: a key press turns at least 14.4
   degrees (the lane clamps dt at 0.12 s), and a 1.7 s sleep on a 74 m glide photographs the lane's
   mouth. So its frames were of headings and places nobody asked for -- and its verdict ("three flat
   props in Toronto") was a claim about those frames, not about the scene.

   This version uses `_aim.mjs` for both moves: the body is waited for at the stop's own `--z`, the
   head is dragged to a heading and the heading is read back, and a miss is refused. It then finds,
   for every prop, the view that shows it largest, and measures THAT view over three frames. A prop
   that is never on screen in any tested view is a failure, printed as one, because a measurement
   tool that measures nothing must not report success.

   Status: a report by default (exits 0), a GATE under `STRICT=1` (exits 1 on a flat prop, an
   unseen prop, or a stale entry in the list below). The criterion -- sd < 20 on the largest view
   -- cannot tell a curtain from a broken model, so what is one face BY NATURE is written down, by
   the owner, in `.verify/flat-by-nature.json`, one reason per prop. A listed prop that measures
   flat is reported as such and does not fail; any other flat prop does. The list is checked the
   other way too: an entry naming no prop on its page fails, so it cannot outlive what it excuses.

   Run:  STRICT=1 sh bin/gate node .verify/audit-all.mjs                     (all eight pages)
         ROOMS=rooms-toronto.html sh bin/gate node .verify/audit-all.mjs       (one, or a,b,c)
         YAWS='-165,-135,-105,-75,-45,-15,15,45,75,105,135,165' for a finer sweep.
*/
import { createCanvas, loadImage } from "@napi-rs/canvas";
import fs from "node:fs";
import { launch, openPage, arrive, aim, park, state, sleep } from "./_aim.mjs";

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/* One process measures one page. With no `ROOMS`, or with several, this process is only the roll
   call: it runs itself once per page and fails if any page does. The battery's line says "eight
   pages"; until this, `ROOMS` unset meant `rooms-toronto.html` and nothing else, so the line that
   was listed as the audit of every prop was an audit of one page in eight. */
const EIGHT = "street.html,rooms.html,rooms-fukuoka.html,rooms-toronto.html,rooms-niagara.html,rooms-goat.html,rooms-journey.html,rooms-cntower.html,rooms-shibuya.html,rooms-tokyo-tower.html,rooms-yufuin.html,rooms-nakasu.html";
const WANTED = (process.env.ROOMS || EIGHT).split(",").map((r) => r.trim()).filter(Boolean);
if (WANTED.length > 1) {
  const bad = [];
  for (const room of WANTED) {
    const t0 = Date.now();
    console.log(`\n=== ${room} ===`);
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ROOMS: room }, stdio: "inherit" });
    console.log(`=== ${room}: ${r.status === 0 ? "ok" : `exit ${r.status}${r.signal ? ` (${r.signal})` : ""}`} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    if (r.status !== 0) bad.push(room);
  }
  console.log(bad.length ? `\naudit-all: FAIL on ${bad.length} of ${WANTED.length} pages (${bad.join(", ")})`
                         : `\naudit-all: ${WANTED.length} of ${WANTED.length} pages; no prop is flat that is not listed as flat by nature, none unseen, no stale entry`);
  process.exit(bad.length ? 1 : 0);
}
const ROOMS = WANTED[0];
const OUT = process.env.OUT || "";
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const YAWS = (process.env.YAWS || "-150,-105,-60,-15,30,75,120,165").split(",").map(Number);
const MIN_SD = Number(process.env.MIN_SD || 20);
/* The documented acceptance (TODO section 3) judges a prop on the view that shows it LARGEST, and only
   when that view is big enough to judge: 120 x 120 px. Below that a tree 20 m off is a few dozen
   pixels and no honest statistic can be taken from it, so it is reported as "too small to judge"
   rather than as flat. Round 70: the code was judging the MEDIAN view instead, which failed every
   small prop in the room and put twenty of twenty-six on a list of defects. */
/* WHAT A PROP'S BOX IS, measured on rooms-toronto (26 props, 40 views):

   1. A prop the painter does not draw is left `visibility: hidden` and keeps the transform of the
      last frame it WAS drawn on -- `js/site.js` returns before writing a new one. Its rectangle is
      therefore a rectangle from some other heading, and this tool used to read it as "the prop is on
      screen here". `skyline-cn`, never drawn at stop 4, handed in the same 339 x 609 box at six
      headings in a row (that box is the hall's banded wall, sd 19.2 -- a verdict about the wall).
      A hidden element has no view; it is skipped, so a prop absent from every heading lands in
      NEVER ON SCREEN instead of being measured through a wall.

   2. The press floor: `js/site.js` grows a hit box to HIT = 44 px and pulls the ring back onto the
      silhouette with `--padx`/`--pady` (css/site.css insets by them). `getBoundingClientRect()`
      returns the padded box, so a small prop's statistics were the statistics of its padding plus
      whatever stands behind it -- the "three tenths of the box is a gap" that kept a model on the
      flat list. The silhouette is the rectangle deflated by its own pad, and that is what is
      measured and what AREA_MIN judges. */
const AREA_MIN = Number(process.env.AREA_MIN || 14400);   // 120 x 120 px, silhouette only
const VW = 1024, VH = 768;

const html = fs.readFileSync(ROOMS, "utf8");
const BY_NATURE = JSON.parse(fs.readFileSync(new URL("./flat-by-nature.json", import.meta.url), "utf8"))[ROOMS] || {};
const IDS = [...new Set((html.match(/data-obj="[^"]*"/g) || []).map((s) => s.slice(10, -1)))];
/* A landmark record with no press mark (`data-kind="landmark"`, no `data-landmark="1"`) is a
   paragraph with a page anchor: the world prims draw the far bank, the written list carries the
   words (`<li id="thing-<obj>">`), and the prop itself never paints and never gets a box. It is
   therefore expected to be absent from every heading, and reporting it as NEVER ON SCREEN would be
   the instrument mistaking the design for a defect -- `verify-shapes.mjs` holds the invariant that
   such a record must be quiet and listed. They are counted separately. */
const RECORDS = new Set();
for (const b of html.matchAll(/<button[^>]*>/g)) {
  const tag = b[0];
  if (!/data-kind="landmark"/.test(tag) || /data-landmark="1"/.test(tag)) continue;
  const id = (tag.match(/data-obj="([^"]+)"/) || [])[1];
  if (id) RECORDS.add(id);
}
const STOPS = [...html.matchAll(/data-walk-stop="(\d+)"/g)].map((m) => Number(m[1]));

const browser = await launch({ width: VW, height: VH });
const page = await openPage(browser, { rooms: ROOMS, hour: "day", width: VW, height: VH });

const boxes = () => page.evaluate(({ ids, VW, VH }) => {
  const out = {};
  for (const id of ids) {
    const el = document.querySelector(`[data-obj="${id}"]`);
    if (!el) continue;
    // Not drawn on this heading: the transform is last heading's, not this one's. See the note above.
    if (getComputedStyle(el).visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    // The silhouette is the hit box minus its own press padding (css/site.css insets by these).
    const pax = parseFloat(el.style.getPropertyValue("--padx")) || 0;
    const pay = parseFloat(el.style.getPropertyValue("--pady")) || 0;
    const x0 = Math.max(0, Math.round(r.left + pax)), y0 = Math.max(0, Math.round(r.top + pay));
    const x1 = Math.min(VW, Math.round(r.right - pax)), y1 = Math.min(VH, Math.round(r.bottom - pay));
    const w = x1 - x0, h = y1 - y0;
    if (w < 6 || h < 6) continue;
    out[id] = { x: x0, y: y0, w, h };
  }
  return out;
}, { ids: IDS, VW, VH });

async function shoot() { const f = `/tmp/audit-${Math.random().toString(36).slice(2)}.png`; await page.screenshot({ path: f }); return f; }

async function measure(files, box) {
  const imgs = [];
  for (const f of files) imgs.push(await loadImage(f));
  const px = [];
  for (const im of imgs) {
    const c = createCanvas(box.w, box.h), g = c.getContext("2d");
    g.drawImage(im, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
    px.push(g.getImageData(0, 0, box.w, box.h).data);
  }
  const A = px[0];
  let s = 0, s2 = 0, n = 0; const seen = new Set();
  for (let p = 0; p < A.length; p += 4) {
    const l = (A[p] * 299 + A[p + 1] * 587 + A[p + 2] * 114) / 1000;
    s += l; s2 += l * l; n++; seen.add(((A[p] >> 3) << 10) | ((A[p + 1] >> 3) << 5) | (A[p + 2] >> 3));
  }
  const mean = s / n, sd = Math.sqrt(Math.max(0, s2 / n - mean * mean));
  let d = 0, big = 0;
  for (let i = 1; i < px.length; i++) {
    const B = px[i];
    for (let p = 0; p < A.length; p += 4) {
      const v = (Math.abs(A[p] - B[p]) + Math.abs(A[p + 1] - B[p + 1]) + Math.abs(A[p + 2] - B[p + 2])) / 3;
      d += v; if (v > 14) big++;
    }
  }
  d /= (3 * (A.length / 4)); big = 100 * big / (3 * (A.length / 4));
  return { mean: Math.round(mean * 10) / 10, sd: Math.round(sd * 10) / 10, colours: seen.size,
           motion: Math.round(d * 100) / 100, moved: Math.round(big * 1) / 100 };
}

const best = {};   // id -> the view that shows it largest
const views = {};  // id -> { n, over }: every tested view, and how many clear MIN_SD
/* The stated acceptance is per prop: "at least half of its views with sd > 20". A best view alone
   cannot answer that, so every view a prop appears in is counted, not only the one kept. */
for (const stop of STOPS) {
  const a = await arrive(page, stop);
  if (!a.target) { console.log(`SKIP stop ${stop}: no such stop`); continue; }
  console.log(`STOP ${stop} "${a.target.label}" ${a.arrived ? "arrived" : a.blocked ? "blocked: " + a.why : "MISSED: " + a.why}`);
  if (!a.arrived && !a.blocked) continue;
  for (const yaw of YAWS) {
    const g = await aim(page, yaw, { width: VW, height: VH });
    if (!g.aimed) { console.log(`  yaw ${yaw}: NOT AIMED (${g.off.toFixed(1)} deg)`); continue; }
    await park(page);
    const b = await boxes();
    const files = [];
    for (let i = 0; i < 3; i++) { files.push(await shoot()); if (i < 2) await sleep(600); }
    for (const [id, box] of Object.entries(b)) {
      const area = box.w * box.h;
      const v = (views[id] = views[id] || { n: 0, over: 0, sds: [] });
      v.n++;
      const m = await measure(files, box);
      v.sds.push(m.sd);
      if (m.sd > MIN_SD) v.over++;
      if (!best[id] || area > best[id].area) {
        best[id] = { area, stop, yaw: Math.round(g.yaw), ...m, box };
        if (OUT) fs.copyFileSync(files[0], `${OUT}/${id}-stop${stop}-yaw${Math.round(g.yaw)}.png`);
      }
    }
    for (const f of files) fs.unlinkSync(f);
  }
}

const rows = Object.entries(best).sort((a, b) => a[1].sd - b[1].sd);
console.log(`\n${"prop".padEnd(16)} ${"view".padEnd(10)} ${"px".padStart(7)} ${"mean".padStart(6)} ${"sd".padStart(6)} ${"best".padStart(6)} ${"col".padStart(5)} ${"views>20".padStart(9)}  note`);
for (const [id, r] of rows) {
  const v = views[id];
  const med = [...v.sds].sort((a, b) => a - b)[Math.floor(v.sds.length / 2)];
  console.log(`${id.padEnd(16)} ${`${r.stop}:${r.yaw}`.padEnd(10)} ${String(r.area).padStart(7)} ` +
              `${String(r.mean).padStart(6)} ${String(r.sd).padStart(6)} ${String(Math.round(med * 10) / 10).padStart(6)} ` +
              `${String(r.colours).padStart(5)} ${`${v.over}/${v.n}`.padStart(9)}` +
              `${r.area < AREA_MIN ? "  too small to judge" : ""}`);
}
const missing = IDS.filter((id) => !best[id] && !RECORDS.has(id));
const recordSeen = [...RECORDS].filter((id) => best[id]);
const flatAll = rows.filter(([, r]) => r.area >= AREA_MIN && r.sd < MIN_SD).map(([id]) => id);
const flat = flatAll.filter((id) => !(id in BY_NATURE));
const excused = flatAll.filter((id) => id in BY_NATURE);
const stale = Object.keys(BY_NATURE).filter((id) => !IDS.includes(id));
const notFlat = Object.keys(BY_NATURE).filter((id) => IDS.includes(id) && !flatAll.includes(id));
const small = rows.filter(([, r]) => r.area < AREA_MIN).map(([id]) => id);
const measuredCount = IDS.length - missing.length - RECORDS.size;
console.log(`\nprops ${IDS.length}, measured ${measuredCount}, ` +
            `flat (sd<${MIN_SD} on >= ${AREA_MIN} px) ${flat.length}, too small to judge ${small.length}` +
            (RECORDS.size ? `, record-only ${RECORDS.size}` : ""));
if (missing.length) console.log(`NEVER ON SCREEN: ${missing.join(", ")}`);
if (RECORDS.size) console.log(`record-only (no body; the written list carries their words): ${[...RECORDS].join(", ")}` +
                              (recordSeen.length ? ` — WARNING: also drawn: ${recordSeen.join(", ")}` : ""));
if (excused.length) console.log(`flat by nature (flat-by-nature.json): ${excused.map((id) => `${id} — ${BY_NATURE[id]}`).join("; ")}`);
if (notFlat.length) console.log(`listed as flat by nature but not flat on this run (the entry may be removable): ${notFlat.join(", ")}`);
if (stale.length) console.log(`STALE: flat-by-nature.json names props this page does not have: ${stale.join(", ")}`);
/* Two-run rule (the owner's P6-4 policy -- "先重跑一次再判" -- implemented as the §4-9 ruling,
   2026-12-01): a prop whose largest view lands ON the sd line may fail only when a second,
   independent measurement of that same view says the same thing. The two populations separate
   cleanly in the probe: deterministic flats reproduce to the digit (pipe-nakamise-w 19.7/19.7,
   mart-base 13.4/13.4), while the flappers do not (plaza-ticket 21.8 / 21.7 / 19.6 across three
   runs of the same view -- the aim's sub-pixel landing and the wheel's glow in the frame;
   lights-c 20.3/19.3). Only UNLISTED flats are retried, only when the page would otherwise fail,
   so a listed prop costs nothing and a genuinely flat prop still fails (its retry reproduces). */
let flatGate = flat;
if (flat.length) {
  console.log(`\ntwo-run rule: re-measuring ${flat.length} flagged prop(s) once before judging`);
  const flapped = new Set();
  for (const id of flat) {
    const r = best[id];
    const a = await arrive(page, r.stop);
    if (!a.target || !a.arrived) { console.log(`  ${id}: retry could not reach stop ${r.stop} -- original verdict stands`); continue; }
    const g = await aim(page, r.yaw, { width: VW, height: VH });
    if (!g.aimed) { console.log(`  ${id}: retry not aimed (${g.off.toFixed(1)} deg) -- original verdict stands`); continue; }
    await park(page);
    const box = (await boxes())[id];
    if (!box) { console.log(`  ${id}: not on screen on retry -- original verdict stands`); continue; }
    const files = [];
    for (let i = 0; i < 3; i++) { files.push(await shoot()); if (i < 2) await sleep(600); }
    const m = await measure(files, box);
    for (const f of files) fs.unlinkSync(f);
    if (m.sd >= MIN_SD) { flapped.add(id); console.log(`  ${id}: retry sd ${m.sd} (was ${r.sd}) >= ${MIN_SD} -- a flap, not flat`); }
    else console.log(`  ${id}: retry sd ${m.sd} (was ${r.sd}) < ${MIN_SD} -- flat on both runs`);
  }
  flatGate = flat.filter((id) => !flapped.has(id));
}

if (missing.length || flatGate.length || stale.length) {
  const strict = process.env.STRICT === "1";
  console.log(`${strict ? "FAIL" : "REPORT (not a gate)"}: ${flatGate.length} flat (${flatGate.join(", ")}), ${missing.length} unseen, ${stale.length} stale` +
              (small.length ? `; too small to judge: ${small.join(", ")}` : ""));
  await browser.close();
  process.exit(strict ? 1 : 0);
}
console.log(`audit: every prop measured on its largest view; ${excused.length} flat by nature, 0 flat otherwise`);
await browser.close();
