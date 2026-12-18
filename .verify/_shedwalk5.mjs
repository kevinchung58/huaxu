/* One-shot probe (WS-3): park shed-rapids at yaw 55 through the gate's exact sequence,
   then dump the pool's decision inputs at the parked position. */
import { launch, openPage, arrive, aim, park, sleep, state } from "./_aim.mjs";

const browser = await launch();
const page = await openPage(browser, { rooms: "rooms-niagara.html" });
const a = await arrive(page, 9);
console.log("ARRIVE", JSON.stringify(a));
if (!a.arrived) { await browser.close(); process.exit(1); }
const g1 = await aim(page, 67); await park(page, 180);
console.log("AIM67", JSON.stringify(g1));
const g2 = await aim(page, 55); await park(page, 180);
console.log("AIM55", JSON.stringify(g2));
// the gate's walkPlan: 14 presses of w, hold 650, poll reach through the hold
await page.keyboard.down("w");
const trail = [];
for (let i = 0; i < 14; i++) {
  const until = Date.now() + 650;
  let won = null;
  while (Date.now() < until) {
    const mid = await page.evaluate(() => document.querySelector(".walk-hit.is-reach")?.dataset.obj ?? null);
    if (mid === "shed-rapids") { won = mid; break; }
    await sleep(60);
  }
  const hit = await page.evaluate(() => {
    const w = document.querySelector("[data-walk]").__walk;
    return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj ?? null,
             x: Math.round(w.x), z: Math.round(w.depth), yaw: Math.round(w.yaw * 10) / 10 };
  });
  trail.push({ i, ...hit });
  if (won) { await page.keyboard.up("w"); console.log("WIN at press", i, JSON.stringify(hit)); break; }
  await page.keyboard.up("w"); await sleep(150); await page.keyboard.down("w");
}
await page.keyboard.up("w"); await park(page, 300);
console.log("TRAIL", JSON.stringify(trail));
// the pool's decision inputs at the final position
const dump = await page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  const out = { walk: { x: Math.round(w.x), z: Math.round(w.depth), yaw: Math.round(w.yaw * 100) / 100 },
                reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj ?? null, hits: [] };
  for (const el of document.querySelectorAll(".walk-hit")) {
    const x = parseFloat(el.style.getPropertyValue("--x")) || 0;
    const z = parseFloat(el.style.getPropertyValue("--z")) || 0;
    const d = Math.hypot(x - w.x, z - w.depth);
    const bearing = Math.atan2(x - w.x, z - w.depth) * 180 / Math.PI;
    const ang = Math.abs(((bearing - w.yaw + 540) % 360) - 180);
    out.hits.push({ id: el.dataset.obj, x: Math.round(x), z: Math.round(z), d: Math.round(d),
                    bearing: Math.round(bearing), ang: Math.round(ang),
                    reach: el.classList.contains("is-reach") });
  }
  out.hits.sort((u, v) => u.d - v.d);
  return out;
});
console.log("DUMP", JSON.stringify(dump, null, 1));
await browser.close();
