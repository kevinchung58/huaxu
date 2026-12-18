/* One-shot probe (WS-3): the final shed re-route — yaw 39, hold 650, steps 14 — exactly as the
   manifest now asks for it, logging position and winner at every check. */
import { launch, openPage, arrive, aim, park, sleep } from "./_aim.mjs";

const browser = await launch();
const page = await openPage(browser, { rooms: "rooms-niagara.html" });
const read = () => page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  return { reach: document.querySelector(".walk-hit.is-reach")?.dataset.obj || "none",
           x: +w.x.toFixed(1), z: +w.depth.toFixed(1), yaw: Math.round(w.yaw) };
});

await arrive(page, 9);
await park(page, 180);
const g = await aim(page, 39);
console.log("aim", JSON.stringify(g));
await park(page, 120);
for (let i = 0; i < 14; i++) {
  const r = await read();
  console.log(`check ${i}`, JSON.stringify(r));
  if (r.reach === "shed-rapids") { console.log("SHED WINS at check", i); break; }
  await page.keyboard.down("w"); await sleep(650); await page.keyboard.up("w"); await sleep(150);
}
console.log("end", JSON.stringify(await read()));
await browser.close();
