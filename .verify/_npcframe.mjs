/* _npcframe -- before / active / settled / replay frames for one character prop, at full render.

   The demos gate (verify-experience-demos) proves the contract -- reach, sentence, digest change,
   settle, replay -- and saves one mid-envelope frame per target at the governor's scale. The
   scene-quality loop asks for more of a thing a visitor will stand in front of: the whole press
   cycle as four full-size frames (`?render=full`; A4's rule). This instrument is that, and only
   that. It reuses _aim's arrival/aim (one implementation, refusals and all) and walks the last
   segment the way walkToReach does, because every character prop is a touch-reach target.

   Framing, measured 2026-12-24: a stop's own heading can face away from its prop (stop5 looks
   at the hall; the komainu stand behind the camera), and the pool's first reach answer lands
   ~75 cm from the prop -- close enough that at the stop's flat pitch the statue falls below
   the frame (walk-hit button rect y=766 at pitch -16; the engine's pitch range is -24..+34).
   So: walk to reach, step back to ~165 cm (inside REACH=190, so the bar stays), aim at the
   prop's bearing, then pitch until the prop's own button rect is centred. The press happens
   from there; nobody moves again, so all four frames share one camera.

   Reduced motion is ON and that is deliberate: the lane is then static between frames (so
   before/settle are honest stills) while the demo envelope still runs -- the press's own clock
   is what the demos gate presses under too.

   Run:  ONLY=komainu-a,cat-nakamise sh bin/gate node .verify/_npcframe.mjs
   Out:  .preview/npc/<id>-before.png, -active.png, -settled.png, -replay.png
*/
import fs from "node:fs";
import { launch, openPage, arrive, aim, park, shot, state, sleep } from "./_aim.mjs";
import { DEMO_TARGETS } from "./experience-manifest.mjs";

const ONLY = process.env.ONLY || "";
const targets = DEMO_TARGETS.filter((t) => (ONLY ? ONLY.split(",").includes(t.id) : true));
if (!targets.length) { console.error(`no targets matched ONLY=${ONLY}`); process.exit(2); }
const outDir = ".preview/npc";
fs.mkdirSync(outDir, { recursive: true });

const src = fs.readFileSync("js/site.js", "utf8");
const demoMatch = src.match(/const DEMOS = \{([\s\S]*?)\n  \};/);
const DEMOS = new Function(`return {${demoMatch[1]}}`)();

const browser = await launch({ width: 1024, height: 768 });
for (const t of targets) {
  const page = await openPage(browser, { rooms: t.page, hour: "day", reduce: true, full: true });
  await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
  await sleep(150);
  const a = await arrive(page, t.stop);
  if (!a.arrived) { console.log(`SKIP ${t.id}: arrive blocked`); await page.close(); continue; }
  if (t.yaw !== null && t.yaw !== undefined) await aim(page, t.yaw);

  /* Walk the last segment: aim at the prop's bearing and hold forward until the pool names it
     and the body is inside 190 cm -- the gate's own walkToReach rule. The joint condition can
     land at ~75 cm when a nearer prop wins the pool on the way in; that is the pool's answer,
     not a bug, and the retreat below is what turns it into a photograph. */
  const bearingOf = () => page.evaluate((id) => {
    const el = document.querySelector(`[data-obj="${id}"]`);
    const x = parseFloat(el.style.getPropertyValue("--x"));
    const z = parseFloat(el.style.getPropertyValue("--z"));
    const w = document.querySelector("[data-walk]").__walk;
    return (Math.atan2(x - w.x, z - w.depth) * 180) / Math.PI;
  }, t.id);
  const reachHas = () => page.evaluate((id) =>
    [...document.querySelectorAll("[data-walk] .walk-hit.is-reach")].some((e) => e.dataset.obj === id), t.id);
  const distOf = () => page.evaluate((id) => {
    const el = document.querySelector(`[data-obj="${id}"]`);
    const x = parseFloat(el.style.getPropertyValue("--x"));
    const z = parseFloat(el.style.getPropertyValue("--z"));
    const w = document.querySelector("[data-walk]").__walk;
    return Math.hypot(x - w.x, z - w.depth);
  }, t.id);
  const walk = async (dir, until, ms) => {
    const key = dir === "up" ? "ArrowUp" : "ArrowDown";
    const t0 = Date.now();
    let last = await distOf(), lastMove = t0;
    await page.keyboard.down(key);
    while (Date.now() - t0 < ms) {
      const d = await distOf();
      if (await until(d)) break;
      if (Math.abs(d - last) > 1) { last = d; lastMove = Date.now(); }
      else if (Date.now() - lastMove > 1500) break;   // blocked: nothing underfoot moves
      const b = await bearingOf();
      const st = await state(page);
      const off = ((b - st.yaw + 540) % 360) - 180;
      if (Math.abs(off) > 10) {
        await page.keyboard.up(key);
        await aim(page, b, { tol: 5, refuseOver: 12 });
        await page.keyboard.down(key);
      }
      await sleep(60);
    }
    await page.keyboard.up(key);
    await park(page, 300);
  };
  await walk("up", async (d) => d <= 190 && (await reachHas()), 25000);
  if (!(await reachHas())) { console.log(`SKIP ${t.id}: never reached`); await page.close(); continue; }
  /* Step back for the portrait: ~165 cm is far enough for the whole statue (plinth to mane)
     to sit inside one frame, close enough that REACH=190 still answers -- but the pool is a
     contest: a nearer lamp can take the answer mid-retreat (measured: four of five targets
     lost is-reach at 165). So the retreat stops the moment OUR answer drops, and a short
     walk back in finds the farthest point where this prop still owns the pool. */
  await walk("down", async (d) => d >= 165 || !(await reachHas()), 6000);
  if (!(await reachHas())) await walk("up", async () => await reachHas(), 5000);
  if (!(await reachHas())) { console.log(`SKIP ${t.id}: retreat left the reach`); await page.close(); continue; }

  /* Frame it: yaw to the bearing, then pitch until the prop's own walk-hit rect is centred.
     The button tracks the prop's projection, so its rect is the ground truth for framing --
     the same number the visitor's eye would call "in the middle of the picture". */
  const reframe = async () => {
    await aim(page, await bearingOf(), { tol: 4, refuseOver: 8 });
    for (let i = 0; i < 4; i++) {
      const cy = await page.evaluate((id) => {
        const r = document.querySelector(`[data-obj="${id}"]`).getBoundingClientRect();
        return r.y + r.height / 2;
      }, t.id);
      if (Math.abs(cy - 430) < 40) break;
      const st = await state(page);
      const np = Math.max(-24, Math.min(34, st.pitch + (cy - 430) * 0.065));
      if (Math.abs(np - st.pitch) < 1) break;
      await aim(page, st.yaw, { pitch: np, tol: 1.5, refuseOver: 3 });
    }
    await park(page, 250);
  };
  await reframe();

  /* The bar is re-read immediately before every click: an 8-12 s full-scale screenshot between
     capture and click is long enough for the HUD to shift, and a stale coordinate presses empty
     (measured: komainu-a press #1 missed, press #2 with fresh coords hit). */
  const barNow = async () => page.evaluate(() => {
    const b = document.querySelector("[data-walk-open]");
    if (!b || b.hidden) return null;
    const r = b.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  if (!(await barNow())) { console.log(`SKIP ${t.id}: no bar`); await page.close(); continue; }

  const hold = (DEMOS[(await page.evaluate((id) => document.querySelector(`[data-obj="${id}"]`).dataset.demo, t.id))] || { hold: 5 }).hold;
  const p = `${outDir}/${t.id}`;
  const probe = () => page.evaluate((id) => {
    const el = document.querySelector(`[data-obj="${id}"]`);
    const r = document.querySelector("[data-walk-record]");
    return { demoAt: !!(el && el.__demoAt), rec: r ? r.textContent.slice(0, 40) : "?",
             hold: r ? r.dataset.demoHold : "?" };
  }, t.id);
  /* Freezing the page's clock mid-envelope is how this box gets an honest active frame: a
     full-scale screenshot costs 12-18 s here, which is longer than every character's hold, so
     an unfrozen capture lands after the cleanup and photographs the rest pose (measured: all
     four frames byte-identical, probe reading demoAt false). three.js's own e2e freezes
     performance.now for the same reason (ux-walkthrough §5); the pump keeps ticking on the
     frozen clock, the pose holds at dt = 2 s -- inside every character's plateau -- and the
     capture is the pose, not the machine's lag. The clock is restored before the settle. */
  const freeze = (dtMs) => page.evaluate((dt) => {
    const el = document.querySelector(".walk-hit.is-demo") || document.querySelector("[data-obj].is-demo");
    const at = el && el.__demoAt;
    if (!at) return false;
    const real = performance.now.bind(performance);
    performance.now = () => at + dt;
    window.__thawNow = () => { performance.now = real; };
    return true;
  }, dtMs);
  const thaw = () => page.evaluate(() => { if (window.__thawNow) { window.__thawNow(); delete window.__thawNow; } });

  const tick = () => Date.now();
  let mark = tick();
  await shot(page, `${p}-before.png`);
  console.log(`  ${t.id} shot before: ${tick() - mark} ms`);
  const bar1 = await barNow();
  if (!bar1) { console.log(`SKIP ${t.id}: bar gone before press`); await page.close(); continue; }
  await page.mouse.click(bar1.x, bar1.y);
  await sleep(500);
  const froze = await freeze(2000);
  /* A frozen clock makes tick() see dt ~ 0 and skip its redraw -- the compositor then keeps the
     last real frame and the "active" picture is the rest pose (measured: active byte-identical
     to settled). Ask the page for a real frame the way frame-evidence §9c prescribes: __walk.draw()
     rebuilds drawQuads from the live state at the frozen clock and paints it. */
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => document.querySelector("[data-walk]").__walk.draw());
    await sleep(150);
  }
  await shot(page, `${p}-active.png`);
  await thaw();
  console.log(`  ${t.id} active frozen=${froze}`, JSON.stringify(await probe()));
  await sleep((hold + 1.2) * 1000);        // the envelope dies on the restored clock
  await shot(page, `${p}-settled.png`);
  console.log(`  ${t.id} settled`, JSON.stringify(await probe()));
  const bar2 = await barNow();
  if (!bar2) { console.log(`SKIP ${t.id}: bar gone before replay`); await page.close(); continue; }
  await page.mouse.click(bar2.x, bar2.y);
  await sleep(500);
  await freeze(2000);
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => document.querySelector("[data-walk]").__walk.draw());
    await sleep(150);
  }
  await shot(page, `${p}-replay.png`);
  await thaw();
  const rec = await page.evaluate(() => document.querySelector("[data-walk-record]").textContent);
  console.log(`ok ${t.id} hold=${hold}s record="${rec.slice(0, 60)}" -> ${p}-*.png`);
  await page.close();
}
await browser.close();
