/* Real-browser audit for the playable paths that are not covered by _demowalk:
   games, physical rides, and stateful-use props. Actions use the visible bar; target routes start at
   authored stops and walk the final distance. Full frames are kept in ignored .preview/experience.
   Run: sh bin/gate node .verify/_experience.mjs [server on :8080]
*/
import fs from "node:fs";
import crypto from "node:crypto";
import { launch, openPage, arrive, aim, park, sleep, state } from "./_aim.mjs";
import { DEMO_TARGETS, GAME_TARGETS, RIDE_TARGETS, STATE_TARGETS } from "./experience-manifest.mjs";

const OUT = ".preview/experience";
fs.mkdirSync(OUT, { recursive: true });
const failures = [];
const results = [];
const TOUCH = process.env.TOUCH === "1";
const browser = await launch({ width: 1024, height: 768 });
const pages = new Map();
const getPage = async (file) => {
  if (!pages.has(file)) {
    const p = await openPage(browser, { rooms: file, hour: "day", reduce: true });
    if (TOUCH) await p.setViewport({ width: 1024, height: 768, deviceScaleFactor: 1, isMobile: false, hasTouch: true });
    await p.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
    pages.set(file, p);
  } else {
    const p = pages.get(file);
    await p.reload({ waitUntil: "networkidle0", timeout: 120000 });
    await p.waitForFunction(() => document.querySelector("[data-walk]")?.__walk?.renderer,
      { timeout: 60000 });
    await sleep(700);
    await p.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
  }
  return pages.get(file);
};
const qDigest = (p) => p.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  /* Same contract as verify-experience-demos' digestOf (round 76): drawQuads holds the last
     *drawn* frame, and the lane's pump may be in its idle sleep when a state lands -- reading
     without asking for a frame measured the machine's nap instead of the action (door-tt and
     lift-cn each failed this way while their scenes changed under the gate's own feet). */
  if (typeof w.draw === "function") w.draw();
  return JSON.stringify((w.drawQuads || []).map((q) => [q.mode, q.arg, q.world, q.uv, q.lit]).flat(5));
});
const canvasHash = (p) => p.evaluate(() => {
  const c = document.querySelector("[data-walk-game] canvas");
  if (!c) return null;
  const x = c.getContext("2d");
  try { return Array.from(x.getImageData(0, 0, c.width, c.height).data).filter((_, i) => i % 97 === 0).join(","); }
  catch (_) { return `${c.width}x${c.height}:${document.querySelector("[data-game-status]")?.textContent}`; }
});
const barPress = async (p) => {
  const el = await p.$("[data-walk-open]");
  const box = el && await el.boundingBox();
  const hidden = await el?.evaluate((e) => e.hidden);
  if (!box || hidden || box.width < 1 || box.height < 1) {
    /* The bar hides only when the pool's answer went null between the walk's own read and this
       click — snapshot where the body actually ended up, so a miss says which moved (position,
       heading, or the pool) instead of only that the bar was gone. */
    const snap = await p.evaluate(() => {
      const w = document.querySelector("[data-walk]")?.__walk;
      return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
               hidden: document.querySelector("[data-walk-open]")?.hidden,
               x: w?.x, z: w?.depth, yaw: w?.yaw, glide: w?.glide };
    }).catch(() => null);
    throw new Error(`action bar is not visibly available: ${JSON.stringify(snap)}`);
  }
  if (TOUCH) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  else await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};
const reachTarget = async (p, t) => {
  const a = await arrive(p, t.stop);
  if (!a.arrived) throw new Error(`authored stop ${t.stop} not reached: ${a.why}`);
  const el = await p.$(`[data-obj="${t.id}"]`);
  if (!el) throw new Error("target is missing from generated page");
  const pos = await el.evaluate((e) => {
    const w = document.querySelector("[data-walk]").__walk;
    const x = parseFloat(e.style.getPropertyValue("--x")) || 0;
    const z = parseFloat(e.style.getPropertyValue("--z")) || 0;
    return { x, z, yaw: Math.atan2(x - w.x, z - w.depth) * 180 / Math.PI };
  });
  await aim(p, t.yaw ?? pos.yaw);
  await park(p, 180);
  if (t.walkPlan) {
    const aims = [], trail = [];
    for (const segment of t.walkPlan) {
      const segAim = await aim(p, segment.yaw);
      aims.push({ ask: segment.yaw, aimed: segAim.aimed, got: segAim.yaw });
      await park(p, 120);
      for (let i = 0; i < segment.steps; i++) {
        /* A ride answers the pool from its stop (a look, 80 m), so `in reach` at step 0 is the
           carousel seen across the park — boarding would then glide the body the whole way. A
           loop row early-returns only once the body is at arm's length; a state row keeps the
           old shortcut (its pool answer is the point). */
        const hit = await p.evaluate(({ id, px, pz, far }) => {
          const w = document.querySelector("[data-walk]").__walk;
          return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
                   d: Math.hypot(w.x - px, w.depth - pz), x: w.x, z: w.depth, far };
        }, { id: t.id, px: pos.x, pz: pos.z, far: !!t.loop });
        trail.push({ i, reach: hit.reach, x: Math.round(hit.x), z: Math.round(hit.z) });
        if (hit.reach === t.id && (!hit.far || hit.d <= 190))
          return { arrived: a, walked: true, route: "authored-segments" };
        /* `untilZ`/`untilX` stop a segment at a coordinate: the walk is frame-paced (29 to 74 cm
           a step, measured), so a step count cannot hold a corridor — a coordinate can.
           `untilZ` stops a southward leg (z falling); `untilZAtLeast` is its northward twin —
           without it a northward leg breaks on its first read (z already <= the target) and the
           walk silently becomes the next segment (measured on midway-a's re-route). */
        if (segment.untilZ !== undefined && hit.z <= segment.untilZ) break;
        if (segment.untilZAtLeast !== undefined && hit.z >= segment.untilZAtLeast) break;
        if (segment.untilX !== undefined && hit.x <= segment.untilX) break;
        /* `hold` is per segment and defaults to the harness's 140 ms. Under a loaded box the
           main thread's frames stretch past 140 ms, the keydown and keyup are both processed
           inside one frame gap, and the walk never sees the key down at all — measured on the
           shed re-route: ten presses, twenty-eight centimetres. A longer hold keeps the key
           down across a frame boundary; routes that do not ask for one are untouched. */
        await p.keyboard.down(segment.key);
        const until = Date.now() + (segment.hold ?? 140);
        while (Date.now() < until) {
          /* Poll the pool while the key is down: a loaded frame can move the body further than
             the whole passing window (measured: one press, 277 cm), so a check only between
             presses can jump a winning position entirely. Any frame that wins counts — under
             the loop row's own rule (a ride answers the pool from its stop, so `in reach` at
             arm's length is what the poll, like the check above it, waits for). */
          const mid = await p.evaluate(({ id, px, pz, far }) => {
            const w = document.querySelector("[data-walk]").__walk;
            return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
                     d: Math.hypot(w.x - px, w.depth - pz), far };
          }, { id: t.id, px: pos.x, pz: pos.z, far: !!t.loop });
          if (mid.reach === t.id && (!mid.far || mid.d <= 190)) {
            await p.keyboard.up(segment.key);   /* release before returning, or the body walks
               off the target while the harness reaches for the action bar */
            /* But the release itself is not the settle: a frame the renderer had already queued
               can still run with the key down, and the pool re-answers from wherever that frame
               left the body — measured as `action bar is not visibly available` on lift-cn and
               shed-rapids, where the walk's own read had just said the target. Give the release
               its frames, then commit only what still answers; a loss walks on (the next press,
               the next segment's turn, or the post-loop check decides), same as a check between
               presses. */
            await sleep(150);
            const settled = await p.evaluate(({ id, px, pz, far }) => {
              const w = document.querySelector("[data-walk]").__walk;
              return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
                       d: Math.hypot(w.x - px, w.depth - pz), far };
            }, { id: t.id, px: pos.x, pz: pos.z, far: !!t.loop });
            if (settled.reach === t.id && (!settled.far || settled.d <= 190))
              return { arrived: a, walked: true, route: "authored-segments" };
            break;   /* the release's own frame moved the body out — keep walking */
          }
          await sleep(60);
        }
        await p.keyboard.up(segment.key); await sleep(150);
      }
    }
    const after = await p.evaluate(() => ({ reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
      x: document.querySelector("[data-walk]").__walk.x, z: document.querySelector("[data-walk]").__walk.depth }));
    if (after.reach === t.id) return { arrived: a, walked: true, route: "authored-segments" };
    throw new Error(`authored walk route missed target: ${JSON.stringify({ ...after, aims, trail })}`);
  }
  for (let i = 0; i < (t.maxWalkSteps || 36); i++) {
    const found = await p.evaluate((id) => document.querySelector(".walk-hit.is-reach")?.dataset.obj === id, t.id);
    if (found) return { arrived: a, walked: i > 0 };
    const key = t.direction === "backward" ? "s" : "w";
    await p.keyboard.down(key); await sleep(180); await p.keyboard.up(key); await sleep(240);
  }
  // A solid prop can stop the straight approach just outside the reach radius. Walk around its
  // side in the live lane; never force the body into the hitbox or teleport it to the center.
  for (let i = 0; i < 10; i++) {
    const found = await p.evaluate((id) => document.querySelector(".walk-hit.is-reach")?.dataset.obj === id, t.id);
    if (found) return { arrived: a, walked: true, sidestepped: true };
    const key = t.sideStep || "d";
    await p.keyboard.down(key); await sleep(180); await p.keyboard.up(key); await sleep(240);
  }
  const s = await p.evaluate(() => ({ reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
    x: document.querySelector("[data-walk]").__walk.x, z: document.querySelector("[data-walk]").__walk.depth }));
  throw new Error(`walk could not reach after authored stop; ${JSON.stringify(s)}`);
};
const activeFrame = async (p, name) => p.screenshot({ path: `${OUT}/${name}.png` });

async function stateTarget(t) {
  const p = await getPage(t.page);
  const route = await reachTarget(p, t);
  const before = await qDigest(p);
  await barPress(p); await sleep(350);
  const active = await p.evaluate((id) => ({
    state: document.querySelector(`[data-obj="${id}"]`)?.dataset.state,
    record: document.querySelector("[data-walk-record]")?.textContent,
  }), t.id);
  let after = await qDigest(p);
  const changeDeadline = Date.now() + 2200;
  while (before === after && Date.now() < changeDeadline) {
    await sleep(160);
    after = await qDigest(p);
  }
  const changed = before !== after;
  await activeFrame(p, `${t.id}-active`);
  if (active.state !== "1" || !active.record?.trim() || !changed)
    throw new Error(`state action did not answer in scene: ${JSON.stringify({ active, changed })}`);
  await barPress(p); await sleep(350);
  const reset = await p.$eval(`[data-obj="${t.id}"]`, (e) => e.dataset.state);
  if (reset !== "0") throw new Error(`state did not return to 0 (got ${reset})`);
  await barPress(p); await sleep(250);
  if (await p.$eval(`[data-obj="${t.id}"]`, (e) => e.dataset.state) !== "1")
    throw new Error("state action did not replay");
  return { id: t.id, page: t.page, stop: t.stop, walked: route.walked, active, changed, replay: true };
}

async function gameTarget(t) {
  const p = await getPage(t.page);
  const route = await reachTarget(p, t);
  await barPress(p); await sleep(250);
  const panel = await p.$("[data-walk-game]:not([hidden])");
  if (!panel) throw new Error("game did not open");
  const gameId = await panel.evaluate((e) => e.dataset.game);
  const c = await panel.$("canvas");
  const box = await c.boundingBox();
  if (!box) throw new Error("game playfield is not visible");
  const before = await canvasHash(p);
  const cx = box.x + box.width * 0.56, cy = box.y + box.height * 0.54;
  if (TOUCH) {
    const session = await p.createCDPSession();
    if (gameId === "kingyo") {
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy, id: 1 }] });
      await sleep(600);
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx + 30, y: cy + 12, id: 1 }] });
      await sleep(220);
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } else {
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy, id: 1 }] });
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await session.detach();
  } else if (gameId === "menya") {
    await p.mouse.move(cx, cy); await p.mouse.click(cx, cy);
  } else if (gameId === "kingyo") {
    await p.mouse.move(cx, cy); await p.mouse.down(); await sleep(550); await p.mouse.move(cx + 36, cy + 18, { steps: 4 }); await sleep(180); await p.mouse.up();
  } else {
    await p.mouse.move(cx, cy); await sleep(180); await p.mouse.move(cx + 45, cy - 24, { steps: 4 }); await sleep(180);
  }
  await sleep(180);
  const after = await canvasHash(p);
  await activeFrame(p, `${t.id}-playing`);
  if (before === after) throw new Error(`${gameId} playfield pixels did not respond to pointer input`);
  await panel.$eval("[data-game-close]", (e) => e.click()); await sleep(150);
  if (!(await p.$eval("[data-walk-game]", (e) => e.hidden))) throw new Error("game did not close");
  const walkRestored = await p.evaluate(() => !!document.querySelector("[data-walk]")?.__walk);
  if (!walkRestored) throw new Error("walkable scene did not resume after game close");
  return { id: t.id, page: t.page, game: gameId, stop: t.stop, walked: route.walked,
    pointerChangedPlayfield: before !== after, returnedToLane: walkRestored };
}

async function rideTarget(t) {
  const p = await getPage(t.page);
  const route = await reachTarget(p, t);
  if (t.loop) {
    /* WS-2's closed rides: one press carries the body along a path that returns to its start —
       the tower's climb-and-drop, the carousel's round, the wheel's turn. Nothing has changed
       place when it lets go, so the evidence is the range the body swept on any axis, a transit
       frame while it was out there, and the settle back on the boarding point with the hold
       released. The landing line holds four seconds after the ride; the poll waits it out. */
    const before = await state(p);
    await barPress(p); await sleep(350);
    const line = await p.$eval("[data-walk-record]", (e) => e.textContent);
    if (!line.includes(t.say)) throw new Error(`ride did not announce: ${line}`);
    const rideT = await p.$eval(`[data-obj="${t.id}"]`, (e) => Number(e.dataset.rideT) || 20);
    const xs = [], ys = [], zs = [];
    const started = Date.now();
    let settled = false, transitCaptured = false, atEnd = 0;
    const sweep = () => Math.max(Math.max(...xs) - Math.min(...xs),
      Math.max(...zs) - Math.min(...zs), Math.max(...ys) - Math.min(...ys));
    while (Date.now() - started < (rideT + 60) * 1000) {  // +35 s of poll overhead headroom on slow renderers (transit was captured; only the settle pair expired)
      const now = await state(p);
      if (!now) throw new Error("walker unavailable during ride");
      xs.push(now.x); zs.push(now.z); ys.push(now.height);
      if (!transitCaptured && sweep() > 60) {
        await activeFrame(p, `${t.id}-transit`);
        transitCaptured = true;
      }
      const hold = await p.$eval("[data-walk-record]", (e) => e.dataset.demoHold === "1");
      if (Math.abs(now.x - before.x) < 3 && Math.abs(now.z - before.z) < 3
          && Math.abs(now.height - before.height) < 3 && !hold) atEnd++;
      else atEnd = 0;
      if (atEnd >= 2) { settled = true; break; }
      await sleep(250);
    }
    const after = await state(p);
    const range = sweep();
    const legal = after && Math.abs(after.x - before.x) < 3 && Math.abs(after.z - before.z) < 3;
    await activeFrame(p, `${t.id}-arrival`);
    if (!(range > 80) || !legal || !settled || !transitCaptured)
      throw new Error(`ride did not run its path: ${JSON.stringify({ before, after, range, settled, transitCaptured })}`);
    return { from: { x: before.x, z: before.z, h: before.height },
             to: { x: after.x, z: after.z, h: after.height }, range, settled };
  }
  if (t.flat) {
    /* WS-1's Kanmon ferry: a flat crossing has no height to measure, so the harness reads the
       body's x — out to the Shimonoseki berth, then back to the Moji quay, each leg announced
       by the narrate, each settling on its authored x with the hold released. */
    const legZ = await p.$eval(`[data-obj="${t.id}"]`, (e) =>
      parseFloat(e.style.getPropertyValue("--z")) || 0);
    const leg = async (toX, name, say) => {
      const before = await state(p);
      await barPress(p); await sleep(350);
      const line = await p.$eval("[data-walk-record]", (e) => e.textContent);
      if (!line.includes(say)) throw new Error(`ride did not announce: ${line}`);
      const xs = [];
      const started = Date.now();
      let settled = false, transitCaptured = false, atEnd = 0, polls = 0;
      while (Date.now() - started < 120000) {
        const now = await state(p);
        if (!now) throw new Error("walker unavailable during ride");
        xs.push(now.x);
        polls++;
        const progress = (now.x - before.x) / (toX - before.x || 1);
        if (!transitCaptured && progress > 0.25 && progress < 0.8) {
          await activeFrame(p, `${t.id}-${name}-transit`);
          transitCaptured = true;
        }
        const hold = await p.$eval("[data-walk-record]", (e) => e.dataset.demoHold === "1");
        if (Math.abs(now.x - toX) < 2 && Math.abs(now.z - legZ) < 2 && !hold) atEnd++;
        else atEnd = 0;
        if (atEnd >= 2) { settled = true; break; }
        await sleep(250);
      }
      const after = await state(p);
      const changed = Math.max(...xs) - Math.min(...xs) > 80;
      const legal = after && Math.abs(after.x - toX) < 2 && Math.abs(after.z - legZ) < 2;
      await activeFrame(p, `${t.id}-${name}-arrival`);
      const holdNow = await p.$eval("[data-walk-record]", (e) => e.dataset.demoHold === "1");
      const lineNow = await p.$eval("[data-walk-record]", (e) => e.textContent.slice(0, 60));
      if (!changed || !legal || !settled || !transitCaptured)
        throw new Error(`ferry did not cross/settle: ${JSON.stringify({ before, after, changed, settled, transitCaptured, holdNow, lineNow })}`);
      return { from: { x: before.x, z: before.z }, to: { x: after.x, z: after.z }, changed, settled };
    };
    const out = await leg(t.far, "out", t.say);
    const boatYaw = await p.$eval(`[data-obj="${t.id}"]`, (e) => {
      const w = document.querySelector("[data-walk]").__walk;
      const x = parseFloat(e.style.getPropertyValue("--x")) || 0;
      const z = parseFloat(e.style.getPropertyValue("--z")) || 0;
      const dx = x - w.x, dz = z - w.depth;
      return dx === 0 && dz === 0 ? null : Math.atan2(dx, dz) * 180 / Math.PI;
    });
    /* Step off the deck and turn back: a body standing inside its own hull cannot raycast it,
       and reachTarget's arrive() would teleport to the authored stop — where the leg test then
       reads "farther from home than from the berth" and sails out again. Walk north off the
       hull's z-range, face the boat, re-reach, press: from here the berth is the near end. */
    await aim(p, 180); await park(p, 120);
    for (let i = 0; i < 5; i++) {
      await p.keyboard.down("w"); await sleep(170); await p.keyboard.up("w"); await sleep(150);
    }
    const backYaw = await p.evaluate(({ fx, fz }) => {
      const w = document.querySelector("[data-walk]").__walk;
      return Math.atan2(fx - w.x, fz - w.depth) * 180 / Math.PI;
    }, { fx: t.far, fz: legZ });
    await aim(p, backYaw); await park(p, 180);
    /* is-reach only refreshes on a tick, and aim() alone does not ask for one: a walk-off's last
       frame can leave the pool behind the body as the standing answer. Tap a key to force a tick,
       then read — a handful of times, so the press below is provably aimed at the boat. */
    let backReach = null;
    for (let i = 0; i < 6 && backReach !== t.id; i++) {
      backReach = await p.evaluate(() => document.querySelector(".walk-hit.is-reach")?.dataset.obj);
      if (backReach === t.id) break;
      await p.keyboard.down("a"); await sleep(60); await p.keyboard.up("a"); await sleep(220);
      await aim(p, backYaw); await park(p, 120);
    }
    if (backReach !== t.id) throw new Error(`back reach missed the boat: ${backReach}`);
    const back = await leg(t.home, "back", t.say);
    return { route, flat: true, out, back };
  }
  const rideOnce = async (expectedHeight, name) => {
    const before = await state(p);
    await barPress(p); await sleep(250);
    const line = await p.$eval("[data-walk-record]", (e) => e.textContent);
    if (!line.includes("Falls Incline")) throw new Error(`ride did not announce the incline: ${line}`);
    const heights = [];
    const started = Date.now();
    let settled = false;
    let transitCaptured = false;
    let atEnd = 0;
    while (Date.now() - started < 120000) {
      const now = await state(p);
      if (!now) throw new Error("walker unavailable during ride");
      heights.push(now.height);
      const progress = (now.height - before.height) / (expectedHeight - before.height || 1);
      if (!transitCaptured && progress > 0.25 && progress < 0.8) {
        await activeFrame(p, `${t.id}-${name}-transit`);
        transitCaptured = true;
      }
      const hold = await p.$eval("[data-walk-record]", (e) => e.dataset.demoHold === "1");
      if (Math.abs(now.height - expectedHeight) < 2 && !hold) atEnd++;
      else atEnd = 0;
      if (atEnd >= 2) { settled = true; break; }
      await sleep(250);
    }
    const after = await state(p);
    const changed = Math.max(...heights) - Math.min(...heights) > 150;
    const legal = after && Number.isFinite(after.height) && Math.abs(after.height - expectedHeight) < 2;
    await activeFrame(p, `${t.id}-${name}-arrival`);
    if (!changed || !legal || !settled || !transitCaptured)
      throw new Error(`ride did not traverse/settle with a transit frame: ${JSON.stringify({ before, after, changed, settled, transitCaptured })}`);
    return { from: { x: before.x, z: before.z, h: before.height },
      to: { x: after.x, z: after.z, h: after.height }, changed, settled };
  };
  if (t.direction !== "up") throw new Error("ride route must start at the lower authored station");
  const up = await rideOnce(553, "up");
  const upperView = await state(p);
  if (Math.abs(upperView.yaw - (-109)) > 1 || Math.abs(upperView.pitch - 14) > 1)
    throw new Error(`upper arrival did not turn to its authored falls view: ${JSON.stringify({ yaw: upperView.yaw, pitch: upperView.pitch })}`);
  const upperYaw = await p.$eval('[data-obj="incline-upper-door"]', (e) => {
    const w = document.querySelector("[data-walk]").__walk;
    const x = parseFloat(e.style.getPropertyValue("--x")) || 0;
    const z = parseFloat(e.style.getPropertyValue("--z")) || 0;
    return Math.atan2(x - w.x, z - w.depth) * 180 / Math.PI;
  });
  await aim(p, upperYaw); await park(p, 180);
  const upper = await p.evaluate(() => ({ id: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
    bar: document.querySelector("[data-walk-open]").textContent, hidden: document.querySelector("[data-walk-open]").hidden }));
  if (upper.id !== "incline-upper-door" || upper.hidden) throw new Error(`upper return control not reached: ${JSON.stringify(upper)}`);
  await activeFrame(p, "fallsview-upper-station");
  const down = await rideOnce(0, "down");
  const lowerYaw = await p.$eval('[data-obj="falls-incline"]', (e) => {
    const w = document.querySelector("[data-walk]").__walk;
    const x = parseFloat(e.style.getPropertyValue("--x")) || 0;
    const z = parseFloat(e.style.getPropertyValue("--z")) || 0;
    return Math.atan2(x - w.x, z - w.depth) * 180 / Math.PI;
  });
  // The falls landmark is nearly collinear with the lower rail. Bias the view sideways: keep the
  // ride target inside its facing cone while moving the landmark outside so it cannot steal reach.
  await aim(p, lowerYaw + 20); await park(p, 180);
  const lowerReach = await p.evaluate(() => {const w=document.querySelector("[data-walk]").__walk;return {
    id: document.querySelector(".walk-hit.is-reach")?.dataset.obj,
    hidden: document.querySelector("[data-walk-open]").hidden, x:w.x,z:w.depth,h:w.height,yaw:w.yaw,
    bar:document.querySelector("[data-walk-open]").textContent
  }});
  if (lowerReach.id !== "falls-incline" || lowerReach.hidden) throw new Error(`lower station not replayable: ${JSON.stringify(lowerReach)}`);
  const replay = await rideOnce(553, "replay-up");
  return { id: t.id, alsoCovers: "incline-upper-door", page: t.page, route: t.stop,
    up, down, replay, lowerReacquired: lowerReach.id, walked: route.walked };
}

/* `ONLY=a,b` takes a comma list, the same as the demos gate: a scoped run of several targets is one
   browser launch, not one per target. */
const ONLY = process.env.ONLY || "";
const ONLY_IDS = ONLY ? ONLY.split(",").map((s) => s.trim()).filter(Boolean) : [];
const selected = (list) => ONLY ? list.filter((t) => ONLY_IDS.includes(t.id)) : list;
async function bridgeDemo() {
  const t = DEMO_TARGETS.find((row) => row.id === "drawbridge-mj");
  const p = await getPage(t.page);
  const route = await reachTarget(p, t);
  const boat = () => p.evaluate(() => {
    const qs = document.querySelector("[data-walk]").__walk.drawQuads || [];
    const hull = qs.filter((q) => q.arg === "#e9edf0");
    if (!hull.length) return null;
    return hull.reduce((sum, q) => sum + q.world.reduce((n, point) => n + point[2], 0) / q.world.length, 0) / hull.length;
  });
  const before = await boat();
  await barPress(p); await sleep(5000);
  const during = await boat();
  await activeFrame(p, "drawbridge-with-boat-active");
  if (!Number.isFinite(before) || !Number.isFinite(during) || Math.abs(during - before) < 50)
    throw new Error(`Blue Wing opened but its harbour boat did not pass through: z ${before} -> ${during}`);
  const started = Date.now();
  while (Date.now() - started < 120000) {
    const active = await p.$eval('[data-obj="drawbridge-mj"]', (e) => !!e.__demoAt);
    if (!active) break;
    await sleep(500);
  }
  const rest = await boat();
  const closed = await p.$eval('[data-obj="drawbridge-mj"]', (e) => !e.__demoAt);
  if (!closed || Math.abs(rest - before) > 2) throw new Error(`Blue Wing/boat did not settle back at the quay: ${before} -> ${rest}`);
  await activeFrame(p, "drawbridge-boat-settled");
  await barPress(p); await sleep(5000);
  const replay = await boat();
  if (Math.abs(replay - before) < 50) throw new Error("Blue Wing action did not move its boat on replay");
  return { id: "drawbridge-mj + ship-mj", beforeZ: before, activeZ: during, restZ: rest, replayZ: replay,
    boatMovedThroughOpening: true, closure: true, replayable: true, walked: route.walked };
}

/* X2: the Shibuya scramble, walked the way a pedestrian walks it, with real keys and a real
   pointer: red holds the body at the near kerb; a press on the post (walked up to, then the reach
   bar under the mouse or a finger) starts the crossing; on green the diagonal reaches the far pavement; a press on the far post
   restarts the clock, so its first seconds are red again and the far kerb holds; on the next green
   the walk back reaches the near pavement. The kerb contract itself is arithmetic in
   tests/scramble.test.cjs; this is the same contract in the browser, at the browser's own pace. */
async function scrambleDemo() {
  const p = await getPage("rooms-shibuya.html");
  const walk = () => p.evaluate(() => { const w = document.querySelector("[data-walk]").__walk;
    return { x: w.x, depth: w.depth, yaw: w.yaw, crossing: w.crossing, radius: w.radius }; });
  const holdKey = async (key, ms) => { await p.keyboard.down(key); await sleep(ms); await p.keyboard.up(key); await sleep(400); };
  /* A pointer press on a prop's own box only focuses the view (round 71: the picture is not a
     button); the visitor's press is the reach bar. So each post is pressed the way a visitor
     presses it: turn to it, walk up to it, and press the bar with the mouse (or a finger). The
     posts' places are the record's (scene cm: 655 x 2.9, and 4680). */
  const POSTS = { "signal-sx": [-330, 1899.5], "signal-sx-far": [520, 4680] };
  const distTo = (st, id) => Math.hypot(POSTS[id][0] - st.x, POSTS[id][1] - st.depth);
  const facePost = async (id) => {
    const st = await walk();
    await aim(p, Math.atan2(POSTS[id][0] - st.x, POSTS[id][1] - st.depth) * 180 / Math.PI);
  };
  const pressPost = async (id) => {
    for (let leg = 0; leg < 3 && distTo(await walk(), id) > 150; leg++) {
      await facePost(id);
      await p.keyboard.down("w");
      const t0 = Date.now();
      while (Date.now() - t0 < 12000 && distTo(await walk(), id) > 150) await sleep(120);
      await p.keyboard.up("w"); await sleep(400);
    }
    await facePost(id);
    await sleep(500);
    const reach = await p.evaluate(() => document.querySelector(".walk-hit.is-reach")?.dataset.obj || null);
    if (reach !== id) throw new Error(`walked up to ${id} (${distTo(await walk(), id).toFixed(0)} cm) but the bar offers ${reach}`);
    await barPress(p);
    await sleep(300);
    const at = await p.evaluate((oid) => !!document.querySelector(`[data-obj="${oid}"]`).__demoAt, id);
    if (!at) throw new Error(`the bar press on ${id} did not start the crossing`);
  };
  const untilOpen = async (ms) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if ((await walk()).crossing.open) return true; await sleep(250); }
    return false;
  };
  const walkUntil = async (ok, ms) => {
    await p.keyboard.down("w");
    const t0 = Date.now();
    let s = await walk();
    while (Date.now() - t0 < ms && !ok(s)) { await sleep(200); s = await walk(); }
    await p.keyboard.up("w"); await sleep(400);
    return walk();
  };

  const a = await arrive(p, 3);
  if (!a.arrived) throw new Error(`stop 3 not reached: ${a.why || "?"}`);
  const first = await walk();
  if (!first.crossing) throw new Error("the lane publishes no crossing");
  const [k0, k1] = first.crossing.kerbs, r = first.radius;
  if (first.crossing.open) throw new Error("the crossing starts open");
  // red: push at the kerb, through the gap between the middle and east bollards (stop 3 stands at
  // x 150, straight behind the east one, which would hold the body by itself)
  await aim(p, -10.8);
  await holdKey("w", 3500);
  const held = await walk();
  if (held.depth > k0 - r + 1) throw new Error(`red: the body walked onto the road (${held.depth.toFixed(1)} > ${k0 - r})`);
  if (held.depth < k0 - r - 40) throw new Error(`red: the body stopped short of the kerb (${held.depth.toFixed(1)}), so the kerb was not what held it`);
  // the press: the near post, through the bar; then across, a diagonal toward the far east side
  await pressPost("signal-sx");
  await aim(p, 30);
  if (!(await untilOpen(12000))) throw new Error("the panels never went green after the press");
  const over = await walkUntil((s) => s.depth >= k1 + r + 30, 26000);
  if (over.depth < k1 + r) throw new Error(`green: the diagonal did not reach the far pavement (${over.depth.toFixed(1)})`);
  await activeFrame(p, "scramble-far-corner");
  // the way back: the far post restarts the clock, so the far kerb holds first
  await pressPost("signal-sx-far");
  await aim(p, 180);
  const shut = await walk();
  if (shut.crossing.open) throw new Error("the far post's press did not begin with the traffic moving");
  await holdKey("w", 2000);
  const farHeld = await walk();
  if (farHeld.depth < k1 + r - 1) throw new Error(`red: the far kerb let the body onto the road (${farHeld.depth.toFixed(1)})`);
  if (!(await untilOpen(12000))) throw new Error("the far post's crossing never went green");
  const back = await walkUntil((s) => s.depth <= k0 - r - 30, 26000);
  if (back.depth > k0 - r) throw new Error(`green: the walk back did not reach the near pavement (${back.depth.toFixed(1)})`);
  return { id: "scramble", page: "rooms-shibuya.html", kerbs: [k0, k1],
    redHeldAt: +held.depth.toFixed(1), crossedTo: { x: +over.x.toFixed(1), z: +over.depth.toFixed(1) },
    farHeldAt: +farHeld.depth.toFixed(1), backTo: +back.depth.toFixed(1), barPress: TOUCH ? "touch" : "mouse" };
}

for (const t of selected(STATE_TARGETS)) {
  try { const r = await stateTarget(t); results.push(r); console.log("PASS state", t.id, JSON.stringify(r)); }
  catch (e) { failures.push({ id: t.id, error: e.message }); console.log("FAIL state", t.id, e.message); }
}
for (const t of selected(GAME_TARGETS)) {
  try { const r = await gameTarget(t); results.push(r); console.log("PASS game", t.id, JSON.stringify(r)); }
  catch (e) { failures.push({ id: t.id, error: e.message }); console.log("FAIL game", t.id, e.message); }
}
const rideEntries = ONLY
  ? RIDE_TARGETS.filter((t) => ONLY_IDS.includes(t.id) || (t.direction === "up"
      && RIDE_TARGETS.some((r) => ONLY_IDS.includes(r.id) && r.direction === "down")))
  : RIDE_TARGETS.filter((t) => t.direction === "up" || t.flat || t.loop);
for (const t of rideEntries) {
  try { const r = await rideTarget(t); results.push(r); console.log("PASS ride", t.id, JSON.stringify(r)); }
  catch (e) { failures.push({ id: t.id, error: e.message }); console.log("FAIL ride", t.id, e.message); }
}
if (!ONLY || ONLY_IDS.includes("drawbridge-mj")) {
  try { const r = await bridgeDemo(); results.push(r); console.log("PASS linked port scene", JSON.stringify(r)); }
  catch (e) { failures.push({ id: "drawbridge-mj + ship-mj", error: e.message }); console.log("FAIL linked port scene", e.message); }
}
if (!ONLY || ONLY_IDS.includes("scramble")) {
  try { const r = await scrambleDemo(); results.push(r); console.log("PASS scramble", JSON.stringify(r)); }
  catch (e) { failures.push({ id: "scramble", error: e.message }); console.log("FAIL scramble", e.message); }
}
await browser.close();
fs.writeFileSync(`${OUT}/audit.json`, JSON.stringify({ results, failures }, null, 2));
const targetResults = results.filter((r) => r.id !== "drawbridge-mj + ship-mj" && r.id !== "scramble");
const covered = targetResults.reduce((n, r) => n + (r.alsoCovers ? 2 : 1), 0);
const total = ONLY ? covered : STATE_TARGETS.length + GAME_TARGETS.length + RIDE_TARGETS.length;
const linked = results.some((r) => r.id === "drawbridge-mj + ship-mj");
const crossed = results.some((r) => r.id === "scramble");
console.log(`\nexperience audit: ${covered}/${total} non-demo targets; linked bridge/boat check ${linked ? "pass" : "not selected"}; `
  + `scramble walk ${crossed ? "pass" : "not selected"}; ${failures.length} failures`);
process.exit(failures.length ? 1 : 0);
