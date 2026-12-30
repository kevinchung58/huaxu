/* _demowalk -- real-browser closed-loop audit of every registered data-demo target.

   The rows cover the eight shop shutters, other Tokyo/Toronto/Niagara/Journey/Goat/Fukuoka demos
   (Moji's five model stands light floor by floor at night, the ferry ticket window slides up), the
   walking mailbox/Blue Wing approaches:
     1. reach   -- from an authored stop, with a heading where the prop is the pool's best answer
                   (or, for mailbox-nakamise, after the short walk FR-005's "find it" allows):
                   the reach bar shows `Try · <title>` and the prop carries `.is-reach`.
     2. press   -- a real mouse click on the visible bar runs the prop's own `data-demo` key: the record line shows
                   DEMOS[key].say verbatim, `data-demo-hold="1"`, and the element gets `__demoAt`.
     3. animate -- at hold*0.4 the quad digest differs from the pre-press digest (the shape is
                   drawing its window) and a frame is saved under .preview/demos/.
     4. settle  -- after hold+0.8 the record is clear and `__demoAt` is gone; static scenes return
                   byte-identically, while targets with authored ambient motion are noted as such.
     5. again   -- a second press shows the same sentence (pressable again, no stuck card).
   The page is then reloaded so the next target starts clean (a live pump from the second press
   would otherwise clear the next target's record line mid-check).

   The whole run is under `prefers-reduced-motion: reduce` (FR-007). Off-screen Goat water targets
   keep a static changed marker in that mode; ongoing world motion is separately accounted for.

   `stand: [lo, hi]` widens the walking approach for a prop wider than a mailbox: a booth's
   awning overhangs its own counter, so a 1.5 m stop photographs the underside of the canvas
   (measured on midway-stall, round 83). The band defaults to the mailbox's 135..190 cm.

   Reach headings come from a plan (authored yaw where it answers, a turned heading where the
   nearest-wins pool needs the face turned) and, as a fallback, an in-page replica of
   checkReach's own rule (quiet skip, landmark outranks everything outside AT_ARM 300 cm,
   LOOK 8000 / leave 350 / else 190, facing 0.2/0.35, `dist <= nearD` ties to the later prop)
   evaluated against the live DOM.

   Run: sh bin/gate node .verify/verify-experience-demos.mjs                (server on 8080)
        ONLY=vending-s sh bin/gate node .verify/verify-experience-demos.mjs (one target)
   Exit 0 only when every target passes every check.
*/
import fs from "node:fs";
import crypto from "node:crypto";
import { launch, openPage, arrive, aim, park, shot, state, sleep } from "./_aim.mjs";
import { DEMO_TARGETS, RIDE_TARGETS } from "./experience-manifest.mjs";

/* ---- the sentences the record line must show, read from the programme itself ---- */
const src = fs.readFileSync("js/site.js", "utf8");
const demoMatch = src.match(/const DEMOS = \{([\s\S]*?)\n  \};/);
if (!demoMatch) { console.error("FATAL: DEMOS block not found in js/site.js"); process.exit(2); }
/* X2: the crossing's row holds for the crossing's own cycle (`hold: CROSS.end + 0.5`), so the
   cycle is read from the programme too -- the gate keeps no copy of it. */
const crossMatch = src.match(/const CROSS = (\{[^}]*\});/);
if (!crossMatch) { console.error("FATAL: CROSS block not found in js/site.js"); process.exit(2); }
const CROSS = new Function(`return ${crossMatch[1]}`)();
const DEMOS = new Function("CAROUSEL_ROUND", "CROSS", `return {${demoMatch[1]}}`)(10.5, CROSS);

const LOOK = ["front", "shopbay", "foodstall", "wheel", "carousel", "incline", "pool",
  "island", "falls", "ship", "boat", "drawbridge", "stationfront", "customhouse", "osakashosen",
  "dalianhall", "retrohighmart", "tower", "skyline", "dome", "track", "tram", "massing", "gate",
  "portal", "deckwall", "glassfloor", "plinth", "hall", "hallbase", "hallplaster", "figure", "art",
  "academic", "identity", "poster", "vending"];

/* ---- the 13 design rows as 19 pressables, each with the stop/heading it answers from ---- */
/* WS-2: the wheel and the carousel are rides now — their press boards, and the sentence the
   registry holds is the boarding line. They stay demos by carrying `demo: true` on their ride
   row, so the gate follows them into RIDE_TARGETS rather than losing them. */
const TARGETS = DEMO_TARGETS.concat(RIDE_TARGETS.filter((t) => t.demo));

const ONLY = process.env.ONLY || "";
const REDUCE = process.env.REDUCE !== "0";
const targets = ONLY ? TARGETS.filter((t) => ONLY.split(",").includes(t.id)) : TARGETS;
const outDir = ".preview/demos";
fs.mkdirSync(outDir, { recursive: true });

/* ---- the quad digest: the same rows _scenehash hashes (hash taken in Node).
   `Number()` coercion: one intermittent rooms quad has carried a non-numeric `air` (never
   reproduced in a 70-heading sweep); a bad value must warn, not kill the run. ---- */
const digestOf = async (page) => {
  const { rows, bad } = await page.evaluate(() => {
    const w = document.querySelector("[data-walk]").__walk;
    /* Ask the lane for this frame before reading it. The pump asks for frames every 90 ms, but on
       a loaded box the timer's tick and this read can disagree for the whole envelope — the digest
       then measures the machine's lag instead of the demonstration (vend-tt and channel-w each
       missed an envelope this way while passing alone). `draw` is the same published entry
       tools/bench warms up with; it rebuilds `drawQuads` from the live state, so a press's clock
       is always read at its current value. */
    if (typeof w.draw === "function") w.draw();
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
    /* Round 83: the lane's own order -- a press inside AT_ARM outranks the mark. */
    return ((near && nearD <= 300 ? near : mark) || near || {}).id || null;
  };
  const yaws = [];
  for (let y = -180; y < 180; y += 5) if (bestAt(y) === id) yaws.push(y);
  return { body: { x: bx, z: bz }, yaws };
}, { id, LOOK });

/* ---- aim and confirm the target is the best reach right now ---- */
async function tryHeading(page, id, yaw, pitch = null) {
  const a = await aim(page, yaw, { pitch });
  if (!a.aimed) return { ok: false, why: `aim refused off=${a.off && a.off.toFixed(1)}` };
  await park(page, 180);
  const s = await reachState(page, id);
  const onReach = s.reach.includes(id);
  /* WS-2: the fun row's rides answer with the bar's own verb — "Ride · <title>" — while every
     other demonstration still says "Try". The bar must name the target either way. */
  const barOk = !!(s.bar && (/^(Try|Ride)/).test(s.bar.verb) && s.bar.text === s.title);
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
async function walkToReach(page, id, stand = [135, 190]) {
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
  const [standLo, standHi] = stand;
  const t0 = Date.now();
  await page.keyboard.down("ArrowUp");
  let ok = false;
  /* Stop at centre 175 cm — inside the 190 cm hand reach, and far enough that a tipped head
     still frames the mouth (a 74 cm box at arm's length sits below any legal pitch). Fast
     polling keeps the overrun to about one frame (~25 cm). */
  /*25 s, not 14: the walk is frame-rate paced, and on the loaded box a slow walk that would
     reach in 8 s runs out of clock short of the target (drawbridge-mj read "walk never
     reached" at 244,2630 in a full run it had passed four times before). The loop still
     exits the moment the hand reaches — this is only the backstop. */
  while (Date.now() - t0 < 25000) {
    const s = await reachState(page, id);
    const d = await distOf();
    if (s.reach.includes(id) && d <= standHi) { ok = true; break; }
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
    if (d >= standLo && d <= standHi) break;
    const key = d < standLo ? "ArrowDown" : "ArrowUp";
    await page.keyboard.down(key);
    await sleep(300);
    await page.keyboard.up(key);
    await park(page, 80);
  }
  const stopDist = await distOf();
  // Aim at the prop's own centre: a low box needs the head tipped down (the mailbox's mouth takes
  // the full +24), a tall post needs the head level or a touch up. A fixed tip down points a
  // crossing signal's head out of frame, and an out-of-frame prop never reaches the digest, so its
  // own demonstration renders where no sample can see it. Pitch is positive down.
  const aimPitch = await page.evaluate((id) => {
    const el = document.querySelector(`[data-obj="${id}"]`);
    const y = parseFloat(el.style.getPropertyValue("--y")) || 0;
    const h = parseFloat(el.style.getPropertyValue("--h")) || 0;
    const eye = parseFloat(document.querySelector("[data-walk]").dataset.eye) || 160;
    return { center: y + h / 2, eye };
  }, id);
  const distForPitch = Math.max(stopDist, 60);
  const pitchTo = Math.max(-12, Math.min(24,
    (Math.atan2(aimPitch.eye - aimPitch.center, distForPitch) * 180) / Math.PI));
  await aim(page, await bearingOf(), { pitch: +pitchTo.toFixed(1) });
  await park(page, 200);
  const last = await reachState(page, id);
  const onReach = last.reach.includes(id);
  const barOk = !!(last.bar && last.bar.verb.startsWith("Try") && last.bar.text === last.title);
  return { ok: onReach && barOk, state: last, walked: true, stopDist,
           why: onReach && !barOk ? `bar=${JSON.stringify(last.bar)}` : onReach ? "" : `pool=${last.reach.join(",")}` };
}

const pressBar = async (page) => {
  const bar = await page.$("[data-walk-open]");
  const box = bar && await bar.boundingBox();
  if (!box || box.width < 1 || box.height < 1) throw new Error("the promised action bar is not on screen");
  if (TOUCH) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};
const skipGuide = async (page) => {
  await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
  await sleep(120);
};
const reload = async (page) => {
  await page.reload({ waitUntil: "networkidle0", timeout: 120000 });
  /* A night row's reload reboots at the stored hour (openPage set it before first boot and the
     lane kept it), so the row below re-presses the moon button after every reload -- the button
     toggles, and re-pressing at night would open the day in front of the press. */
  await page.waitForFunction(() => document.querySelector("[data-walk]")?.__walk?.renderer, { timeout: 60000 });
  await sleep(700);
  await skipGuide(page);
};

/* ============================== the run ============================== */
const TOUCH = process.env.TOUCH === "1";
/* The lane keeps the visitor's hour in storage across reloads (huaxu.walk-hour.v1), so a night
   row's slider-set leaks into the next row on the same page. Tracked here: a night row sets the
   hour and marks it dirty; the next day row on that page restores the day before its pre-press
   digest. A page change opens a fresh tab whose storage openPage resets, so the flag clears. */
let hourDirty = false;
const setHour = async (page, night) => {
  const got = await page.evaluate((wantNight) => {
    const layer = document.querySelector("[data-walk]");
    const input = layer && layer.querySelector("[data-walk-time]");
    if (!input) return layer ? layer.dataset.walkClock || null : null;
    input.value = String(wantNight ? 0.92 : 0.5);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return layer.dataset.walkClock || null;
  }, night);
  await sleep(600);
  return got;
};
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
      page = await openPage(browser, { rooms: t.page, hour: "day", reduce: REDUCE });
      await skipGuide(page);
      currentPage = t.page;
      hourDirty = false;
    } else if (report.length && report[report.length - 1].page === t.page) {
      await reload(page);             // a clean lane: no live pump from the previous press
    }

    const a = await arrive(page, t.stop);
    if (!a.arrived) throw new Error(`arrive blocked short=${a.short}`);

    /* A night row (`night: true` in the manifest) runs its press with the hall shut to night --
       its windows already lit, so the demonstration's change is the floor-by-floor rise above
       them, and the settle is judged against that same night level (`night level holds` below).
       The slider is set, not the toggle button: setting a value is idempotent where the button
       toggles, and the lane's own `walkClock` stamp confirms it took. A day row after a night row
       on the same page restores the day first (storage would otherwise keep the night). */
    if (t.night) {
      const got = await setHour(page, true);
      row.hour = { want: "night", got };
      if (got !== "night") throw new Error(`hour set failed: want night, got ${got}`);
      row.night = true;
      hourDirty = true;
    } else if (hourDirty) {
      const got = await setHour(page, false);
      row.hourRestored = got;
      if (got !== "day") throw new Error(`hour restore failed: want day, got ${got}`);
      hourDirty = false;
    }

    /* --- reach --- */
    let reachRes;
    if (t.walkPlan) {
      /* WS-2's authored walks (the tower and the carousel): the same segments reachTarget walks
         — aim each heading, walk its steps, stop the moment the pool names the target — then
         confirm the last heading with tryHeading, which also checks the bar. walkToReach cannot
         do this: it re-aims onto the target's own bearing, and from there the landmark rule
         (best = mark || near) hands the visitor the Horseshoe instead of the deck. */
      /* No in-step early return here: a ride answers the pool from its stop, so "in reach" at
         step 0 would skip the walk and leave the boarding glide crossing the whole park. The
         plan runs to its last heading, where tryHeading confirms pool and bar. */
      for (const seg of t.walkPlan) {
        await aim(page, seg.yaw); await park(page, 120);
        for (let i = 0; i < seg.steps; i++) {
          // (`untilZAtLeast` was read only when one of the other two was also set, so a plan that
          // walked away from the camera by depth alone never stopped -- X2, screen-sx-b's route)
          if (seg.untilZ !== undefined || seg.untilX !== undefined || seg.untilZAtLeast !== undefined) {
            const w = await page.evaluate(() => {
              const v = document.querySelector("[data-walk]").__walk;
              return { x: v.x, z: v.depth };
            });
            if (seg.untilZ !== undefined && w.z <= seg.untilZ) break;
            if (seg.untilZAtLeast !== undefined && w.z >= seg.untilZAtLeast) break;
            if (seg.untilX !== undefined && w.x <= seg.untilX) break;
          }
          await page.keyboard.down(seg.key); await sleep(140); await page.keyboard.up(seg.key); await sleep(150);
        }
      }
      const lastYaw = t.walkPlan[t.walkPlan.length - 1].yaw;
      reachRes = await tryHeading(page, t.id, lastYaw, t.pitch ?? null);
    } else if (t.walkTo) {
      reachRes = await walkToReach(page, t.id, t.stand || undefined);
    } else {
      reachRes = await tryHeading(page, t.id, t.yaw, t.pitch ?? null);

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
    await pressBar(page);
    const pressedAt = Date.now();
    row.pressBarMs = pressedAt - pressAt;

    /* Sample FIRST, then check, then keep sampling — nothing sleeps in front of the envelope.
       Measured 2026-12-16 on the loaded box: one evaluate inside the envelope can take
       seconds, and the old order (sleep 250 → checks → settle park → first sample) let that
       starvation eat a demo's whole visible window — deckwall-jb's first loop sample landed
       at 4.42 s, past its own fade-out, after the sample at 27 ms was still under the
       painter's 2 cm opening gate. The record line is written synchronously by the press, so
       the checks need no sleep of their own. */
    let mid = await digestOf(page);
    row.firstMidAtMs = Date.now() - pressAt;
    let s = await reachState(page, t.id);
    row.checks.say = s.record && s.record.text === say;
    row.checks.hold = !!(s.record && s.record.hold);
    row.checks.demoAt = s.demoAt;
    if (!row.checks.say || !row.checks.hold || !row.checks.demoAt) {
      row.gotText = s.record && s.record.text;
      throw new Error(`press1: say=${row.checks.say} hold=${row.checks.hold} demoAt=${row.checks.demoAt}`);
    }

    /* --- active window: wait for a genuinely changed rendered frame, not one arbitrary sample.
       Keep polling while the LANE says this press is live (`__demoAt` still set) — the page's
       own word beats this machine's wall clock — with a wall-clock grace from the moment the
       press resolved as the backstop for a demo that never clears. 50 ms between samples:
       every sample is an evaluate anyway, and a shorter gap means more of them land inside
       the envelope when the box stalls between them. --- */
    const midUntil = pressedAt + hold * 1000 + 5000;
    const trace = [];
    while (mid.hash === pre.hash && Date.now() < midUntil) {
      const probe = await reachState(page, t.id);
      trace.push({ ms: Date.now() - pressAt, demoAt: probe.demoAt, quads: mid.n, hash: mid.hash });
      if (!probe.demoAt) break;
      await sleep(50);
      mid = await digestOf(page);
    }
    row.midHash = mid.hash;
    row.checks.animates = mid.hash !== pre.hash;
    if (!row.checks.animates) row.midTrace = trace.slice(-20);
    const shotPath = `${outDir}/${t.page.replace(".html", "")}-${t.id}.png`;
    if (row.checks.animates) {
      // The first changed frame can be the leading edge of a ripple, before the scene has
      // developed enough to judge at full size. Keep the evidence inside the action window, but
      // let the authored motion progress before photographing it.
      await sleep(700);
      await shot(page, shotPath);
      row.shot = shotPath;
    }
    if (!row.checks.animates) throw new Error(`no changed rendered frame within the active ${hold}s envelope`);

    /* --- window over: still again, byte-identical statics --- */
    /* The envelope is cleared by a frame, not by the wall clock, and the two disagree on a loaded
       box: measured 2026-12-13 on a phone-sized viewport, `pressAt + hold` + 800 ms sometimes read a
       frame that had not run yet (`clear=false statics=false` on shopbay-e3, then a different shop
       on the next batch, while each one alone passed twice). This gate's own rule is to ask the
       lane what it is doing rather than to sleep longer, so wait for the clear *state* inside the
       action's own grace window; a demo that never clears still fails, and fails on the state. */
    // Re-based on `pressedAt` (the moment the click resolved): a slow click must not eat the
    // post window the way it used to eat the mid window (see the sample-first note above).
    const rest = hold * 1000 + 800 - (Date.now() - pressedAt);
    if (rest > 0) await sleep(rest);
    s = await reachState(page, t.id);
    const graceUntil = pressedAt + hold * 1000 + 5000;
    while (!(s.record && s.record.text === "" && !s.record.hold && !s.demoAt) && Date.now() < graceUntil) {
      await sleep(200);
      s = await reachState(page, t.id);
    }
    row.checks.still = !!(s.record && s.record.text === "" && !s.record.hold && !s.demoAt);
    const post = await digestOf(page);
    row.postHash = post.hash;
    // Some pages have motion that continues independently of the pressed action (the wheel and
    // carousel turn at their ordinary pace; the port's boat keeps crossing). For those targets the
    // world digest cannot return to a byte-identical frame. Idle is the cleared action envelope and
    // record line; the second press below must still replay the same demo.
    row.checks.staticRestored = t.ambient ? "ambient scene continues"
      : t.night ? (post.hash === pre.hash ? "night level holds" : "night scene continues")
      : post.hash === pre.hash;
    if (!row.checks.still || !row.checks.staticRestored || (t.night && row.checks.staticRestored !== "night level holds" && !t.ambient)) {
      row.gotText = s.record && s.record.text;
      throw new Error(`still: clear=${row.checks.still} statics=${row.checks.staticRestored} `
        + `(post ${post.hash} vs pre ${pre.hash}, text=${JSON.stringify(row.gotText)})`);
    }

    /* --- pressable again: the same sentence comes back --- */
    await pressBar(page);
    await sleep(250);
    s = await reachState(page, t.id);
    row.checks.repress = !!(s.record && s.record.text === say && s.record.hold && s.demoAt);
    if (!row.checks.repress) {
      row.gotText = s.record && s.record.text;
      throw new Error(`press2: text=${JSON.stringify(row.gotText)} hold=${s.record && s.record.hold}`);
    }
    /* WS-2: for a ride, the repress started another ride, and boardRide swallows every press
       while one is live — the next target's press would vanish into it. Wait for the record to
       clear (the ride lets go, then the landing line holds four seconds) before moving on. */
    if (await page.$eval(`[data-obj="${t.id}"]`, (e) => !!e.dataset.ride)) {
      const rideGrace = Date.now() + hold * 1000 + 9000;
      while (Date.now() < rideGrace) {
        s = await reachState(page, t.id);
        if (s.record && s.record.text === "" && !s.record.hold && !s.demoAt) break;
        await sleep(300);
      }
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
  + (failed ? ` - ${failed} FAILED` : " - demonstration audit GREEN"));
process.exit(failed ? 1 : 0);
