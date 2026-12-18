/* One-shot probe (WS-3): where does shed-rapids win the pool from stop 9?
   Sweeps headings at stop 9 and reads the pool's winner, plus every walk-hit prop's bearing
   from the stop, so the mark's 0.2-facing boundary can be seen against the shed's window. */
import { launch, openPage, arrive, aim, park, sleep } from "./_aim.mjs";

const browser = await launch();
const page = await openPage(browser, { rooms: "rooms-niagara.html" });
const a = await arrive(page, 9);
console.log("stop9:", JSON.stringify(a));
await park(page, 180);

const props = await page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  return [...document.querySelectorAll(".walk-hit")].map((e) => {
    const x = parseFloat(e.style.getPropertyValue("--x")) || 0;
    const z = parseFloat(e.style.getPropertyValue("--z")) || 0;
    return { id: e.dataset.obj, x: Math.round(x), z: Math.round(z),
             bearing: Math.round(Math.atan2(x - w.x, z - w.depth) * 180 / Math.PI),
             dist: Math.round(Math.hypot(x - w.x, z - w.depth)) };
  }).filter((p) => p.dist < 9000);
});
for (const p of props) console.log("  prop", JSON.stringify(p));

for (let yaw = 30; yaw <= 80; yaw += 5) {
  const g = await aim(page, yaw);
  await park(page, 120);
  const winner = await page.evaluate(() => document.querySelector(".walk-hit.is-reach")?.dataset.obj || "none");
  console.log(`yaw ${yaw} (aimed ${g.aimed ? Math.round(g.yaw) : "MISS"}) -> ${winner}`);
}
await browser.close();
