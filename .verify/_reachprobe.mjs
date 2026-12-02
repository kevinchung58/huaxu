/* _reachprobe -- what is on screen at one stop: pill state, walk state, and a hit-test grid that
   names the prop under each sampled pixel. Run:
   ROOMS=rooms-fukuoka.html STOP=13 LD_LIBRARY_PATH=/tmp/al2023/lib node .verify/_reachprobe.mjs */
import { launch, openPage, arrive, park, state } from "./_aim.mjs";
const FILE = process.env.ROOMS || "street.html";
const STOP = Number(process.env.STOP || 0);
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: process.env.HOUR || "day", reduce: true });
const a = await arrive(page, STOP);
await park(page, 1200);
const info = await page.evaluate(() => {
  const out = { hits: {}, pill: null, status: null };
  // hit-test a 5x4 grid over the picture area (y 90..600), naming the topmost walk object
  for (const fy of [0.15, 0.35, 0.55, 0.75]) {
    for (const fx of [0.2, 0.4, 0.5, 0.6, 0.8]) {
      const x = Math.round(fx * 1024), y = Math.round(90 + fy * 510);
      let el = document.elementFromPoint(x, y), found = "none";
      while (el) {
        if (el.dataset && el.dataset.obj) { found = el.dataset.obj + (el.classList.contains("is-reach") ? "(reach)" : ""); break; }
        if (el.classList && el.classList.contains("walk-view")) { found = "canvas"; break; }
        el = el.parentElement;
      }
      out.hits[`${x},${y}`] = found;
    }
  }
  const btn = document.querySelector("[data-walk-open]");
  out.pill = btn ? { text: btn.textContent, verb: btn.dataset.verb, hidden: btn.hidden } : null;
  out.status = (document.querySelector("[data-walk-status]") || {}).textContent;
  out.reach = [...document.querySelectorAll(".walk-hit.is-reach")].map(e => e.dataset.obj);
  return out;
});
const s = await state(page);
console.log(`${FILE} stop ${STOP} arrived=${a.arrived} yaw=${s.yaw.toFixed(1)} pitch=${s.pitch.toFixed(1)} x=${s.x} z=${s.z}`);
console.log(JSON.stringify(info, null, 1));
if (process.env.SHOT === "1") await page.screenshot({ path: process.env.OUT || "/tmp/probe.png" });
await browser.close();
