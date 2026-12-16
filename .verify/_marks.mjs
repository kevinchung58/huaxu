/* Where the press marks actually sit on screen at a stop, straight from the DOM.
   Run: FILE=rooms-goat.html STOP=0 OUT=.preview/v3/marks sh bin/gate node .verify/_marks.mjs */
import { launch, openPage, arrive, park, stopTarget } from "./_aim.mjs";
const FILE = process.env.FILE || "rooms-goat.html";
const STOP = Number(process.env.STOP || 0);
const OUT = process.env.OUT || ".preview/v3/marks";
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: process.env.HOUR || "day", reduce: true, full: true });
await arrive(page, STOP);
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await park(page, 1400);
const rows = await page.evaluate(() => [...document.querySelectorAll(".walk-hit")].map((el) => {
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  return { id: el.dataset.obj || el.dataset.kind || "?", vis: cs.visibility, lm: el.hasAttribute("data-landmark"),
    quiet: el.hasAttribute("data-quiet"), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
}).filter((r) => r.vis === "visible"));
for (const r of rows) console.log(`  ${r.id.padEnd(22)} ${r.lm ? "LANDMARK" : "        "} ${r.quiet ? "quiet" : "     "}  ${String(r.x).padStart(5)},${String(r.y).padStart(4)}  ${r.w}x${r.h}`);
await page.screenshot({ path: `${OUT}-${STOP}.png` });
await browser.close();
