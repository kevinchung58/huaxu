/* One-shot probe (WS-3): walk shed-rapids' current route (stop 9, yaw 67, plain 36-step) and
   the candidate re-route (yaw 45), logging the pool's winner at every check. */
import { launch, openPage, arrive, aim, park, sleep } from "./_aim.mjs";

const browser = await launch();
const page = await openPage(browser, { rooms: "rooms-niagara.html" });
const read = () => page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj || "none",
           x: Math.round(w.x), z: Math.round(w.depth), yaw: Math.round(w.yaw) };
});

for (const route of [{ name: "yaw67", yaw: 67, steps: 36 }, { name: "yaw45", yaw: 45, steps: 10 }]) {
  const a = await arrive(page, 9);
  await park(page, 180);
  await aim(page, route.yaw);
  await park(page, 120);
  console.log(`--- ${route.name} start`, JSON.stringify(await read()));
  for (let i = 0; i < route.steps; i++) {
    const r = await read();
    if (r.reach === "shed-rapids") { console.log(`  step ${i} SHED WINS`, JSON.stringify(r)); break; }
    await page.keyboard.down("w"); await sleep(180); await page.keyboard.up("w"); await sleep(240);
    if (i < 12 || i % 6 === 0) console.log(`  step ${i}`, JSON.stringify(r));
  }
  console.log(`  end`, JSON.stringify(await read()));
}
await browser.close();
