/* What a light halo is worth at arm's length: the door light of street.html at stop 1.
   Before: `_what.mjs` at 420,140 answered "3D lamp halo 18 @ 3 m" for 9 of 9 rays, and the wall
   behind it had no joint lines. After the Round-77 cap the same pixel should not be a sprite.
   Run: sh bin/gate node .verify/_haloprobe.mjs */
import { launch, openPage, arrive, park } from "./_aim.mjs";
const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: "street.html", hour: "day", reduce: true,
  intercept: async (req) => {
    if (!/\/js\/scene3d\.js(\?|$)/.test(req.url())) return req.continue();
    try {
      const body = (await (await fetch(req.url())).text())
        .replace("const scene = new THREE.Scene();", "const scene = window.__threeScene = new THREE.Scene(); window.__THREE = THREE;")
        .replace("const camera = new THREE.PerspectiveCamera(45, 1, 20, 600000);", "const camera = (window.__cam = new THREE.PerspectiveCamera(45, 1, 20, 600000));");
      req.respond({ status: 200, contentType: "application/javascript", body });
    } catch (e) { req.continue(); }
  } });
await arrive(page, 1);
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await park(page, 1400);
const out = await page.evaluate(() => {
  const cam = window.__cam, T = window.__THREE;
  const v = new T.Vector3(), res = [];
  for (const o of window.__threeScene.children) {
    if (!/lamp halo/.test(o.name || "")) continue;
    o.getWorldPosition(v);
    const p = v.clone().project(cam);
    const sx = Math.round((p.x * .5 + .5) * 1024), sy = Math.round((-p.y * .5 + .5) * 768);
    const d = Math.round(Math.hypot(v.x - cam.position.x, v.z - cam.position.z) / 100);
    if (d < 1200 && sx > -200 && sx < 1224 && sy > -200 && sy < 968)
      res.push({ name: o.name, sx, sy, d, scaleCm: Math.round(o.scale.x), op: +o.material.opacity.toFixed(2), vis: o.visible });
  }
  return res;
});
console.log("# street.html stop 1 — halos within 12 m of the eye, on or near screen");
for (const r of out) console.log("  " + JSON.stringify(r));
await browser.close();
