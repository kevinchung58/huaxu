/* _demowalk -- T024/T025: walk every new interaction of 001-3-4-complete in a real browser.

   For each of the 19 new pressables (the 13 design rows; the shopbay row presses all seven bays):
     1. reach   -- from an authored stop, with a heading where the prop is the pool's best answer
                   (or, for mailbox-nakamise, after the short walk FR-005's "find it" allows):
                   the reach bar shows `Try · <title>` and the prop carries `.is-reach`.
     2. press   -- clicking the bar runs the prop's own `data-demo` key: the record line shows
                   DEMOS[key].say verbatim, `data-demo-hold="1"`, and the element gets `__demoAt`.
     3. animate -- at hold*0.4 the quad digest differs from the pre-press digest (the shape is
                   drawing its window) and a frame is saved under .preview/demos/.
     4. still   -- after hold+0.8 the record is clear, `__demoAt` is gone, and the digest is
                   byte-identical to the pre-press digest (the static scene came back).
     5. again   -- a second press shows the same sentence (pressable again, no stuck card).
   The page is then reloaded so the next target starts clean (a live pump from the second press
   would otherwise clear the next target's record line mid-check).

   The whole run is under `prefers-reduced-motion: reduce` (FR-007): every envelope is
   time-based on the press, so this both verifies reduced motion and makes the digests stable.

   Reach headings come from a plan (authored yaw where it answers, a turned heading where the
   nearest-wins pool needs the face turned) and, as a fallback, an in-page replica of
   checkReach's own rule (quiet skip, landmark outranks, LOOK 8000 / leave 350 / else 190,
   facing 0.2/0.35, `dist <= nearD` ties to the later prop) evaluated against the live DOM.

   Run: LD_LIBRARY_PATH=/tmp/al2023/lib node .verify/_demowalk.mjs        (server on 8080)
        ONLY=vending-s node .verify/_demowalk.mjs                          (one target)
   Exit 0 only when every target passes every check.
*/
import fs from "node:fs";
import crypto from "node:crypto";
import { launch, openPage, arrive, aim, park, shot, state, sleep } from "./_aim.mjs";

/* ---- the sentences the record line must show, read from the programme itself ---- */
const src = fs.readFileSync("js/site.js", "utf8");
const demoMatch = src.match(/const DEMOS = \{([\s\S]*?)\n  \};/);
if (!demoMatch) { console.error("FATAL: DEMOS block not found in js/site.js"); process.exit(2); }
const DEMOS = new Function("CAROUSEL_ROUND", `return {${demoMatch[1]}}`)(10.5);

const LOOK = ["front", "shopbay", "foodstall", "wheel", "carousel", "incline", "pool",
  "island", "falls", "ship", "boat", "drawbridge", "stationfront", "customhouse", "osakashosen",
  "dalianhall", "retrohighmart", "tower", "skyline", "dome", "track", "tram", "massing", "gate",
  "portal", "deckwall", "glassfloor", "plinth", "hall", "hallbase", "hallplaster", "figure", "art",
  "academic", "identity", "poster", "vending"];

/* ---- the 13 design rows as 19 pressables, each with the stop/heading it answers from ---- */
const TARGETS = [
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
  { page: "rooms-toronto.html", id: "dome-rc", stop: 4, yaw: -15 },
  { page: "rooms-toronto.html", id: "pool-lake", stop: 1, yaw: -90 },
  { page: "rooms-toronto.html", id: "boat-lake", stop: 0, yaw: -55 },
  // journey
  { page: "rooms-journey.html", id: "portal-jb", stop: 1, yaw: 39 },
  { page: "rooms-journey.html", id: "deckwall-jb", stop: 3, yaw: 0 },
  { page: "rooms-journey.html", id: "lift-jb", stop: 0, yaw: -4 },
  // goat -- channel-w answers at -175 (the falls-american mark must stay out of the pool)
  { page: "rooms-goat.html", id: "plunge-w", stop: 2, yaw: -65 },
  { page: "rooms-goat.html", id: "channel-w", stop: 1, yaw: -175 },
  { page: "rooms-goat.html", id: "luna-island", stop: 1, yaw: 180 },
];

const ONLY = process.env.ONLY || "";
const targets = ONLY ? TARGETS.filter((t) => t.id === ONLY) : TARGETS;
const outDir = ".preview/demos";
fs.mkdirSync(outDir, { recursive: true });

/* ---- the quad digest: the same rows _scenehash hashes (hash taken in Node).
   `Number()` coercion: one intermittent rooms quad has carried a non-numeric `air` (never
   reproduced in a 70-heading sweep); a bad value must warn, not kill the run. ---- */
const digestOf = async (page) => {
  const { rows, bad } = await page.evaluate(() => {
    const w = document.querySelector("[data-walk]").__walk;
    const bad = [];
    const rows = (w.drawQuads || []).map((q) => {
      if (q.air != null && typeof q.air !== "number") {
        bad.push({ mode: q.mode, arg: String(q.arg).slice(0, 40), air: String(q.air).slice(0, 80),
                   world: (q.world || []).flat().slice(0, 6) });
      }
      return [
        q.mode, q.textureKey || "", q.arg || "", q.fallback || "",
        Number(q.lit ?? 0).toFixed(3), Number(q.air ?? 0).toFixed(3), (q.nolite ? 1 : 0),
        ...(q.world || []).flatMap((p) => p.map((v) => Number(v).toFixed(2))),
        ...(q.uv || []).flatMap((p) => p.map((v) => Number(v).toFixed(2))),
      ].join("|)");
    }).sort();
    return { rows, bad };
  });
  return { n: rows.length, bad,
           hash: crypto.createHash("sha1").update(rows.join("\n")).digest("hex").slice(0, 12) };
};

/* ---- reach state, read from the live DOM ---- */
const reachState = (page, id) => page.evaluate((id) => {
  const reach = [...document.querySelectorAll("[data-walk] .walk-hit.is-reach")].map((e) => e.dataset.obj);
  const b = document.querySelector("[data-walk-open]");
  const r = document.querySelector("[data-walk-record]");
  const el = document.querySelector(`[data-obj="${id}"]`);
  return {
    reach,
    bar: b && !b.hidden ? { text: b.textContent, verb: b.dataset.verb || "" } : null,
    record: r ? { text: r.textContent, hold: r.dataset.demoHold === "1" } : null,
    demoAt: !!(el && el.__demoAt),
    quiet: !!(el && el.dataset.quiet === "1"),
    demo: el ? el.dataset.demo : null,
    title: el ? el.dataset.title : "",
  };
}, id);

/* ---- an in-page replica of checkReach, for candidate headings and diagnostics ---- */
const modelYaws = (page, id) => page.evaluate(({ id, LOOK }) => {
  const LOOKS = new Set(LOOK);
  const w = document.querySelector("[data-walk]").__walk;
  const bx = w.x, bz = w.depth;
  const els = [...document.querySelectorAll("[data-walk] [data-obj]")];
  const props = els.map((el) => ({
    id: el.dataset.obj,
    x: parseFloat(el.style.getPropertyValue("--x")) || 0,
    z: parseFloat(el.style.getPropertyValue("--z")) || 0,
    quiet: el.dataset.quiet === "1",
    landmark: el.dataset.landmark === "1",
    kind: el.dataset.kind || el.dataset.obj,
    verb: el.dataset.verb || "",
  }));
  const bestAt = (yaw) => {
    const a = (yaw * Math.PI) / 180, fx = Math.sin(a), fd = Math.cos(a);
    let near = null, nearD = Infinity, mark = null, markD = Infinity;
    for (const p of props) {
      if (p.quiet) continue;
      const dx = p.x - bx, dd = p.z - bz;
      const dist = Math.hypot(dx, dd);
      const isMark = p.landmark;
      const isLook = isMark || LOOKS.has(p.kind);
      const limit = isMark ? 60000 : isLook ? 8000 : p.verb === "leave" ? 350 : 190;
      if (dist > limit) continue;
      const facing = dist < 4 ? 1 : (dx * fx + dd * fd) / dist;
      if (facing < (isLook ? 0.2 : 0.35)) continue;
      if (isMark) { if (dist <= markD) { mark = p; markD = dist; } continue; }
      if (dist <= nearD) { near = p; nearD = dist; }
    }
    return (mark || near || {}).id || null;
  };
  const yaws = [];
  for (let y = -180; y < 180; y += 5) if (bestAt(y) === id) yaws.push(y);
  return { body: { x: bx, z: bz }, yaws };
}, { id, LOOK });

/* ---- aim and confirm the target is the best reach right now ---- */
async function tryHeading(page, id, yaw) {
  const a = await aim(page, yaw);
  if (!a.aimed) return { ok: false, why: `aim refused off=${a.off && a.off.toFixed(1)}` };
  await park(page, 180);
  const s = await reachState(page, id);
  const onReach = s.reach.includes(id);
  const barOk = !!(s.bar && s.bar.verb.startsWith("Try") && s.bar.text === s.title);
  return { ok: onReach && barOk, aimed: a, state: s,
           why: s.reach.length === 0 ? "nothing in pool"
              : !onReach ? `pool=${s.reach.join(",")}`
              : !barOk ? `bar=${JSON.stringify(s.bar)} title=${JSON.stringify(s.title)}` : "" };
}

/* ---- mailbox: turn onto its bearing FIRST, then walk until hand REACH takes it
   (FR-005's "find it": visible from stop 3, a ~280 cm walk, then the bar).
   Two measured details: aim-then-walk reaches in ~4 s (aiming while walking curved the
   path), and the walk must stop AT the reach — at arm's length the 74 cm box sits below a
   −2° eye's frame, so the head then tips down (pitch −16) for the mouth to be on screen. ---- */
async function walkToReach(page, id) {
  const bearingOf = () => page.evaluate((id) => {
    const el = document.querySelector(`[data-obj="${id}"]`);
    const x = parseFloat(el.style.getPropertyValue("--x"));
    const z = parseFloat(el.style.getPropertyValue("--z"));
    const w = document.querySelector("[data-walk]").__walk;
    return (Math.atan2(x - w.x, z - w.depth) * 180) / Math.PI;
  }, id);
  await aim(page, await bearingOf());
  await park(page, 150);
  const distOf = () => page.evaluate((id) => {
    const el = document.querySelector(`[data-obj="${id}"]`);
    const x = parseFloat(el.style.getPropertyValue("--x"));
    const z = parseFloat(el.style.getPropertyValue("--z"));
    const w = document.querySelector("[data-walk]").__walk;
    return Math.hypot(x - w.x, z - w.depth);
  }, id);
  const t0 = Date.now();
  await page.keyboard.down("ArrowUp");
  let ok = false;
  /* Stop at centre 175 cm — inside the 190 cm hand reach, and far enough that a tipped head
     still frames the mouth (a 74 cm box at arm's length sits below any legal pitch). Fast
     polling keeps the overrun to about one frame (~25 cm). */
  while (Date.now() - t0 < 14000) {
    const s = await reachState(page, id);
    const d = await distOf();
    if (s.reach.includes(id) && d <= 175) { ok = true; break; }
    const b = await bearingOf();
    const st = await state(page);
    const off = ((b - st.yaw + 540) % 360) - 180;
    if (Math.abs(off) > 10) {           // release before re-aiming or the body walks on through
      await page.keyboard.up("ArrowUp");
      await aim(page, b, { tol: 5, refuseOver: 12 });
      await page.keyboard.down("ArrowUp");
    }
    await sleep(50);
  }
  await page.keyboard.up("ArrowUp");
  if (!ok) {
    const s = await reachState(page, id);
    const st = await state(page);
    return { ok: false, why: `walk never reached (pool=${s.reach.join(",")} at ${st.x.toFixed(0)},${st.z.toFixed(0)})` };
  }
  /* A slow-frame burst walks the body all the way to the mailbox collider (~45 cm), where a
     74 cm box sits below the frame under every legal pitch. Back off in one-frame taps into
     the band where the mouth and lip stay framed (centre 135..190 cm, still inside the 190 cm
     hand reach), then TIP THE HEAD DOWN — pitch is positive down (_aim.mjs), so +24. */
  for (let g = 0; g < 24; g++) {
    const d = await distOf();
    if (d >= 135 && d <= 190) break;
    const key = d < 135 ? "ArrowDown" : "ArrowUp";
    await page.keyboard.down(key);
    await sleep(300);
    await page.keyboard.up(key);
    await park(page, 80);
  }
  const stopDist = await distOf();
  // look down at the mouth (pitch positive = down; -24 looks up and loses it off the bottom)
  await aim(page, await bearingOf(), { pitch: 24 });
  await park(page, 200);
  const last = await reachState(page, id);
  const onReach = last.reach.includes(id);
  const barOk = !!(last.bar && last.bar.verb.startsWith("Try") && last.bar.text === last.title);
  return { ok: onReach && barOk, state: last, walked: true, stopDist,
           why: onReach && !barOk ? `bar=${JSON.stringify(last.bar)}` : onReach ? "" : `pool=${last.reach.join(",")}` };
}

const reload = async (page) => {
  await page.reload({ waitUntil: "networkidle0", timeout: 120000 });
  await page.waitForFunction(() => document.querySelector("[data-walk]")?.__walk?.renderer, { timeout: 60000 });
  await sleep(700);
};

/* ============================== the run ============================== */
const browser = await launch({ width: 1024, height: 768 });
const report = [];
let failed = 0;
let currentPage = null;
let page = null;

for (const t of targets) {
  const row = { page: t.page, id: t.id, stop: t.stop, planYaw: t.yaw, ok: false, checks: {} };
  try {
    if (t.page !== currentPage) {
      if (page) await page.close();
      page = await openPage(browser, { rooms: t.page, hour: "day", reduce: true });
      currentPage = t.page;
    } else if (report.length && report[report.length - 1].page === t.page) {
      await reload(page);             // a clean lane: no live pump from the previous press
    }

    const a = await arrive(page, t.stop);
    if (!a.arrived) throw new Error(`arrive blocked short=${a.short}`);

    /* --- reach --- */
    let reachRes;
    if (t.walkTo) {
      reachRes = await walkToReach(page, t.id);
    } else {
      reachRes = await tryHeading(page, t.id, t.yaw);
      if (!reachRes.ok) {
        // fallbacks: the model's own headings at this stop, then a full sweep, then other stops
        const model = await modelYaws(page, t.id);
        for (const y of model.yaws) {
          if (y === t.yaw) continue;
          reachRes = await tryHeading(page, t.id, y);
          if (reachRes.ok) { row.usedYaw = y; break; }
        }
        if (!reachRes.ok) {
          for (let y = -180; y < 180 && !reachRes.ok; y += 5) {
            if (model.yaws.includes(y)) continue;
            reachRes = await tryHeading(page, t.id, y);
            if (reachRes.ok) row.usedYaw = y;
          }
        }
        if (!reachRes.ok) row.modelYaws = model.yaws;
      }
    }
    row.checks.reach = reachRes.ok;
    row.reachWhy = reachRes.why || "";
    row.bar = reachRes.state && reachRes.state.bar;
    row.walked = !!reachRes.walked;
    if (!reachRes.ok) throw new Error(`reach failed: ${row.reachWhy} (modelYaw ${row.modelYaw}, model ${row.model})`);

    const st = await state(page);
    row.at = { x: +st.x.toFixed(1), z: +st.z.toFixed(1), yaw: +st.yaw.toFixed(1) };

    /* --- press: the record line must show this key's own sentence --- */
    const demoKey = reachRes.state.demo;
    const say = DEMOS[demoKey] && DEMOS[demoKey].say;
    const hold = DEMOS[demoKey] && DEMOS[demoKey].hold;
    if (!say) throw new Error(`no DEMOS row for key ${demoKey}`);
    row.demo = demoKey; row.hold = hold;

    const pre = await digestOf(page);
    row.preHash = pre.hash; row.preQuads = pre.n;
    if (pre.bad && pre.bad.length) { row.badAir = pre.bad; console.log("   WARN non-numeric air:", JSON.stringify(pre.bad)); }

    const pressAt = Date.now();
    await page.evaluate(() => document.querySelector("[data-walk-open]").click());
    await sleep(250);
    let s = await reachState(page, t.id);
    row.checks.say = s.record && s.record.text === say;
    row.checks.hold = !!(s.record && s.record.hold);
    row.checks.demoAt = s.demoAt;
    if (!row.checks.say || !row.checks.hold || !row.checks.demoAt) {
      row.gotText = s.record && s.record.text;
      throw new Error(`press1: say=${row.checks.say} hold=${row.checks.hold} demoAt=${row.checks.demoAt}`);
    }

    /* --- mid-window: the shape is animating, and a frame per interaction --- */
    const midAt = Math.max(400, hold * 1000 * 0.4) - (Date.now() - pressAt);
    if (midAt > 0) await sleep(midAt);
    await park(page, 250);
    const mid = await digestOf(page);
    row.midHash = mid.hash;
    row.checks.animates = mid.hash !== pre.hash;
    const shotPath = `${outDir}/${t.page.replace(".html", "")}-${t.id}.png`;
    await shot(page, shotPath);
    row.shot = shotPath;
    if (!row.checks.animates) throw new Error(`mid digest ${mid.hash} == pre ${pre.hash} (no animation)`);

    /* --- window over: still again, byte-identical statics --- */
    const rest = hold * 1000 + 800 - (Date.now() - pressAt);
    if (rest > 0) await sleep(rest);
    s = await reachState(page, t.id);
    row.checks.still = !!(s.record && s.record.text === "" && !s.record.hold && !s.demoAt);
    const post = await digestOf(page);
    row.postHash = post.hash;
    row.checks.staticRestored = post.hash === pre.hash;
    if (!row.checks.still || !row.checks.staticRestored) {
      row.gotText = s.record && s.record.text;
      throw new Error(`still: clear=${row.checks.still} statics=${row.checks.staticRestored} `
        + `(post ${post.hash} vs pre ${pre.hash}, text=${JSON.stringify(row.gotText)})`);
    }

    /* --- pressable again: the same sentence comes back --- */
    await page.evaluate(() => document.querySelector("[data-walk-open]").click());
    await sleep(250);
    s = await reachState(page, t.id);
    row.checks.repress = !!(s.record && s.record.text === say && s.record.hold && s.demoAt);
    if (!row.checks.repress) {
      row.gotText = s.record && s.record.text;
      throw new Error(`press2: text=${JSON.stringify(row.gotText)} hold=${s.record && s.record.hold}`);
    }
    row.ok = true;
  } catch (e) {
    row.error = String(e && e.message || e);
  }
  report.push(row);
  if (!row.ok) failed++;
  console.log(`${row.ok ? "ok  " : "FAIL"} ${row.page} ${t.id}`
    + (row.ok ? ` stop${t.stop} yaw${row.usedYaw ?? t.yaw}${row.walked ? " (walked)" : ""} `
        + `bar=${JSON.stringify(row.bar)} ${row.demo} mid!=pre=${row.checks.animates} post==pre=${row.checks.staticRestored}`
      : ` - ${row.error}`));
}

await browser.close();
fs.writeFileSync(".preview/demowalk-report.json", JSON.stringify(report, null, 2));
console.log(`\n${report.length - failed}/${report.length} targets passed`
  + (failed ? ` - ${failed} FAILED` : " - T024/T025 GREEN"));
process.exit(failed ? 1 : 0);
