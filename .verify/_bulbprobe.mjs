/* What the glowing circles in the middle of the frame are, and how bright at each hour.
   Run: sh bin/gate node .verify/_bulbprobe.mjs   FILE=rooms-goat.html STOP=0 */
import { launch, openPage, arrive, park } from "./_aim.mjs";
const FILE = process.env.FILE || "rooms-goat.html";
const STOP = Number(process.env.STOP || 0);
const HOUR = process.env.HOUR || "day";
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: HOUR, reduce: true, full: true,
  intercept: async (req) => {
    if (!/\/js\/scene3d\.js(\?|$)/.test(req.url())) return req.continue();
    try {
      const body = (await (await fetch(req.url())).text())
        .replace("const scene = new THREE.Scene();", "const scene = window.__threeScene = new THREE.Scene(); window.__THREE = THREE;")
        .replace("const camera = new THREE.PerspectiveCamera(45, 1, 20, 600000);", "const camera = (window.__cam = new THREE.PerspectiveCamera(45, 1, 20, 600000));");
      req.respond({ status: 200, contentType: "application/javascript", body });
    } catch (e) { req.continue(); }
  } });
await arrive(page, STOP);
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await park(page, 1400);
const out = await page.evaluate(() => {
  const cam = window.__cam, T = window.__THREE, v = new T.Vector3(), res = [];
  for (const o of window.__threeScene.children) {
    if (!/lamp (halo|source)/.test(o.name || "")) continue;
    o.getWorldPosition(v);
    const p = v.clone().project(cam);
    const sx = Math.round((p.x * .5 + .5) * 1024), sy = Math.round((-p.y * .5 + .5) * 768);
    if (sx > 0 && sx < 1024 && sy > 0 && sy < 768 && p.z < 1)
      res.push({ name: o.name, sx, sy, d: Math.round(Math.hypot(v.x - cam.position.x, v.z - cam.position.z) / 100),
        scaleCm: Math.round(o.scale.x), op: +o.material.opacity.toFixed(3), vis: o.visible });
  }
  const w = document.querySelector("[data-walk]").__walk;
  return { day: +w.day.toFixed(3), list: res };
});
console.log(`# ${FILE} ${HOUR} stop ${STOP}  day=${out.day}`);
for (const r of out.list) console.log("  " + JSON.stringify(r));
await browser.close();
