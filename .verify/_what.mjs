/* _what -- what is drawn at one pixel of one stop.

   The stop sheets found pictures that read wrong ("a soft blob with a polygon edge in the sky",
   "the waterfall is a striped awning"). A shader fix guessed from a picture is a guess twice; this
   tool answers the question the picture cannot: which scene object owns that pixel, how far away it
   is, and how big it projects. It raycasts a small grid around the pixel and reports every object it
   hits, in distance order, with its name, material type and the metres from the eye.

   Run:
     FILE=rooms-goat.html STOP=2 PX=512,150 sh bin/gate node .verify/_what.mjs
     FILE=rooms-goat.html STOP=2 PX=512,150 NAMES=1 sh bin/gate node .verify/_what.mjs
   NAMES=1 lists every top-level scene object with a drawable, its name and whether it is visible.
*/
import fs from "node:fs";
import { launch, openPage, arrive, park, state } from "./_aim.mjs";

const FILE = process.env.FILE || "rooms.html";
const STOP = Number(process.env.STOP || 0);
const [PX, PY] = (process.env.PX || "512,384").split(",").map(Number);
const HOUR = process.env.HOUR || "day";
const NAMES = process.env.NAMES === "1";

const expose = async (req) => {
  if (!/\/js\/scene3d\.js(\?|$)/.test(req.url())) return req.continue();
  try {
    const body = (await (await fetch(req.url())).text())
      .replace("const scene = new THREE.Scene();",
               "const scene = new THREE.Scene(); window.__threeScene = scene; window.__THREE = THREE;")
      .replace("const camera = new THREE.PerspectiveCamera(45, 1, 20, 600000);",
               "const camera = (window.__cam = new THREE.PerspectiveCamera(45, 1, 20, 600000));");
    req.respond({ status: 200, contentType: "application/javascript", body });
  } catch (e) { req.continue(); }
};

const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: HOUR, reduce: false, intercept: expose });
await arrive(page, STOP);
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await park(page, 1400);
const s = await state(page);
console.log(`# ${FILE} stop ${STOP}  x ${Math.round(s.x)} z ${Math.round(s.z)} yaw ${s.yaw.toFixed(1)} pitch ${s.pitch.toFixed(1)}`);

const out = await page.evaluate(({ px, py, names }) => {
  const scene = window.__threeScene, cam = window.__cam, THREE = window.__THREE;
  if (!scene || !cam) return { error: "no scene hook" };
  const list = [];
  if (names) {
    scene.children.forEach((o, i) => {
      const m = o.material;
      list.push({ i, name: o.name || o.type, type: o.type, visible: o.visible,
        mat: m ? (m.type + (m.name ? ":" + m.name : "")) : "-",
        transparent: m ? !!m.transparent : false, order: o.renderOrder });
    });
  }
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const hits = [];
  const ray = new THREE.Raycaster();
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const ndc = new THREE.Vector2(1 - ((px + dx * 3) / 1024) * 2, -((py + dy * 3) / 768) * 2 + 1);  // frustum is mirrored (scene3d)
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObjects(scene.children, true)[0];
    if (h) hits.push({ name: (h.object.name || h.object.type), d: Math.round(h.distance / 100),
      mat: h.object.material ? h.object.material.type : "-" });
    else hits.push({ name: "(nothing)", d: null });
  }
  // Also: what projects over this pixel but is not raycastable (sprites, billboards with depthTest off)?
  const covers = [];
  const v = new THREE.Vector3();
  scene.traverse((o) => {
    if (o.isSprite || (o.isMesh && o.material && o.material.depthTest === false)) {
      o.getWorldPosition(v);
      const p = v.clone().project(cam);
      const sx = (p.x * 0.5 + 0.5) * 1024, sy = (-p.y * 0.5 + 0.5) * 768;
      const dist = Math.round(v.distanceTo(new THREE.Vector3(cam.position.x, cam.position.y, cam.position.z)) / 100);
      if (Math.hypot(sx - px, sy - py) < 200 && p.z < 1) covers.push({ name: o.name || o.type, sx: Math.round(sx), sy: Math.round(sy), d: dist });
    }
  });
  return { hits, covers, list };
}, { px: PX, py: PY, names: NAMES });

if (out.error) { console.log(out.error); process.exit(1); }
const tally = new Map();
for (const h of out.hits) {
  const k = `${h.name}@${h.d === null ? "-" : h.d + "m"}`;
  tally.set(k, (tally.get(k) || 0) + 1);
}
console.log(`# pixel ${PX},${PY} -- 9 rays`);
for (const [k, n] of [...tally.entries()].sort((a, b) => b[1] - a[1])) console.log(`   ${n}/9  ${k}`);
console.log(`# sprites/overlays within 200 px`);
for (const c of out.covers) console.log(`   ${c.name} at ${c.sx},${c.sy} ${c.d}m`);
if (NAMES) { console.log(`# scene objects`); for (const l of out.list) console.log(`   ${String(l.i).padStart(3)} ${l.visible ? " " : "h"} ${l.name} [${l.mat}] order=${l.order}`); }
await browser.close();
