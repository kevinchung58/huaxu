/* One-shot probe (WS-3): the re-route with the gate's exact key timings (140/150), logging
   position and winner at every check, to see where the walk stops. */
import { launch, openPage, arrive, aim, park, sleep } from "./_aim.mjs";

const browser = await launch();
const page = await openPage(browser, { rooms: "rooms-niagara.html" });
const read = () => page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj || "none",
           x: +w.x.toFixed(1), z: +w.depth.toFixed(1), yaw: Math.round(w.yaw), glide: !!w.glide };
});

const a = await arrive(page, 9);
console.log("arrive", JSON.stringify({ arrived: a.arrived, at: a.at && [Math.round(a.at.x), Math.round(a.at.z)] }));
await park(page, 180);
const g = await aim(page, 45);
console.log("aim", JSON.stringify(g));
await park(page, 120);
console.log("start", JSON.stringify(await read()));
for (let i = 0; i < 10; i++) {
  const r = await read();
  console.log(`check ${i}`, JSON.stringify(r));
  if (r.reach === "shed-rapids") { console.log("SHED WINS"); break; }
  await page.keyboard.down("w"); await sleep(140); await page.keyboard.up("w"); await sleep(150);
}
console.log("end", JSON.stringify(await read()));
await browser.close();
