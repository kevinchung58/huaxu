/* What the glass-floor stop actually stands over: every hit on a screen ray, nearest first.
   Run: sh bin/gate node .verify/_floorpath.mjs   (FILE/STOP/PX overridable) */
import { launch, openPage, arrive, park } from "./_aim.mjs";
const FILE = process.env.FILE || "rooms-cntower.html";
const STOP = Number(process.env.STOP || 2);
const PX = (process.env.PX || "512,620").split(",").map(Number);
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: process.env.HOUR || "day", reduce: true, full: true,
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
const out = await page.evaluate((px, py) => {
  const S = window.__threeScene, cam = window.__cam, T = window.__THREE, ray = new T.Raycaster(), rows = [];
  ray.setFromCamera(new T.Vector2((px / 1024) * 2 - 1, -(py / 768) * 2 + 1), cam);
  for (const h of ray.intersectObjects(S.children, true).slice(0, 14)) {
    const o = h.object, m = o.material || {};
    rows.push({ name: o.name || o.type, d: +(h.distance / 100).toFixed(2),
      at: `${Math.round(h.point.x)} ${Math.round(h.point.y)} ${Math.round(h.point.z)}`,
      flat: o.geometry?.index === null, op: m.opacity, vis: o.visible });
  }
  return { rows, w: cam.position.toArray().map((v) => Math.round(v)) };
}, PX[0], PX[1]);
console.log(`# ${FILE} stop ${STOP} pixel ${PX.join(",")}  cam ${out.w.join(" ")}`);
for (const r of out.rows) console.log(`  ${String(r.d).padStart(8)}m  ${r.name}  at(${r.at})  y=${r.flat === false ? "" : r.at.split(" ")[1]}  op=${r.op}`);
await browser.close();
