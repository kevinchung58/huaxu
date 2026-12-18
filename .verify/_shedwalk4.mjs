/* One-shot probe (WS-3): the gate's exact reachTarget sequence for shed-rapids —
   arrive, park, aim(t.yaw 67), park, aim(39), park, walk hold 650 — logging aims,
   every check, and every press's displacement. */
import { launch, openPage, arrive, aim, park, sleep } from "./_aim.mjs";

const browser = await launch();
const page = await openPage(browser, { rooms: "rooms-niagara.html" });
const read = () => page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj || "none",
           x: +w.x.toFixed(1), z: +w.depth.toFixed(1), yaw: +w.yaw.toFixed(1) };
});

const a = await arrive(page, 9);
console.log("arrive", a.arrived, JSON.stringify(a.at && { x: Math.round(a.at.x), z: Math.round(a.at.z), yaw: Math.round(a.at.yaw) }));
await park(page, 180);
console.log("after park", JSON.stringify(await read()));
const g1 = await aim(page, 67);
console.log("aim67", JSON.stringify(g1));
await park(page, 180);
console.log("after park", JSON.stringify(await read()));
const g2 = await aim(page, 39);
console.log("aim39", JSON.stringify(g2));
await park(page, 120);
console.log("walk start", JSON.stringify(await read()));
for (let i = 0; i < 14; i++) {
  const r = await read();
  console.log(`check ${i}`, JSON.stringify(r));
  if (r.reach === "shed-rapids") { console.log("SHED WINS at check", i); break; }
  await page.keyboard.down("w"); await sleep(650); await page.keyboard.up("w"); await sleep(150);
}
console.log("end", JSON.stringify(await read()));
await browser.close();
