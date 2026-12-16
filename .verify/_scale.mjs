/* What resolution the governor actually rendered at while a stop sheet is being shot.
   Run: sh bin/gate node .verify/_scale.mjs        FILE=street.html */
import { launch, openPage, arrive, park } from "./_aim.mjs";
const FILE = process.env.FILE || "street.html";
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: "day", reduce: true });
await arrive(page, Number(process.env.STOP || 1));
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await park(page, 1400);
const s = await page.evaluate(() => {
  const w = document.querySelector("[data-walk]").__walk;
  return { renderScale: w.renderScale, renderSize: w.renderSize, displaySize: w.displaySize, frameMs: Math.round(w.frameMs) };
});
console.log(`${FILE}: renderScale ${s.renderScale.toFixed(2)}  buffer ${s.renderSize.join("x")} of display ${s.displaySize.join("x")}  frameMs ${s.frameMs}`);
await browser.close();
