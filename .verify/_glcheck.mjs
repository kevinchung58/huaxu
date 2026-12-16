/* Did the scene mount, and did the GPU accept its programs?
   Round 77: a shader edit that compiles as JS can still fail on the GPU, and a failed program does
   not throw where the eye can see it — the canvas keeps the last good frame or the clear colour.
   This prints every page error, every console message, and the renderer's own program diagnostics.
   Run: sh bin/gate node .verify/_glcheck.mjs            FILE=rooms-goat.html */
import { launch, openPage, park } from "./_aim.mjs";
const FILE = process.env.FILE || "rooms-goat.html";
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: "day", reduce: false });
const errors = [];
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
page.on("console", (m) => { if (m.type() === "error" || /shader|glsl|program/i.test(m.text())) errors.push(m.type() + " " + m.text().slice(0, 400)); });
await page.evaluate(() => document.querySelectorAll("[data-walk-stop]")[1]?.click());
await park(page, 2500);
const stats = await page.evaluate(() => {
  const w = document.querySelector("[data-walk]")?.__walk;
  return { renderer: w?.renderer, stats: w?.threeStats || null };
});
console.log(`# ${FILE}`);
console.log(JSON.stringify(stats));
for (const e of errors.slice(0, 12)) console.log("  " + e.replace(/\n/g, " ⏎ ").slice(0, 500));
if (!errors.length) console.log("  (no page or console errors)");
await browser.close();
