/* _hide -- shoot one stop with a named scene object switched off.

   For "what is that thing in the frame": re-shoot the same stop with one object gone and diff the
   pictures. Nothing is composed; the only change is `visible = false` on the named object.

   Run:  FILE=rooms-goat.html STOP=2 HIDE=spray OUT=.preview/hide/goat2 sh bin/gate node .verify/_hide.mjs
         HIDE=spray,mist   -- comma list, matched by substring against every scene child's name
*/
import fs from "node:fs";
import { launch, openPage, arrive, park } from "./_aim.mjs";

const FILE = process.env.FILE || "rooms.html";
const STOP = Number(process.env.STOP || 0);
const HOUR = process.env.HOUR || "day";
const HIDE = (process.env.HIDE || "").split(",").filter(Boolean);
const OUT = process.env.OUT || ".preview/hide/shot";
fs.mkdirSync(OUT.replace(/\/[^/]*$/, ""), { recursive: true });

const expose = async (req) => {
  if (!/\/js\/scene3d\.js(\?|$)/.test(req.url())) return req.continue();
  try {
    const body = (await (await fetch(req.url())).text())
      .replace("const scene = new THREE.Scene();",
               "const scene = new THREE.Scene(); window.__threeScene = scene; window.__THREE = THREE;");
    req.respond({ status: 200, contentType: "application/javascript", body });
  } catch (e) { req.continue(); }
};

const browser = await launch({ width: 1024, height: 768 });
const page = await openPage(browser, { rooms: FILE, hour: HOUR, reduce: false, intercept: expose });
await arrive(page, STOP);
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await park(page, 1400);
await page.screenshot({ path: `${OUT}-as.png` });
const gone = await page.evaluate((names) => {
  const scene = window.__threeScene, off = [];
  scene.children.forEach((o) => {
    /* `visible = false` is not enough for a lane: every frame rebuilds the lane mesh from the
       quad list and `updateLaneMesh` writes `mesh.visible = true` back (measured: 117 -> 136
       frames rendered, carpet still visible). Layers are the camera's, and nothing rewrites them. */
    if (names.some((n) => (o.name || "").toLowerCase().includes(n.toLowerCase()))) {
      o.visible = false; o.layers.set(31); o.traverse((c) => c.layers && c.layers.set(31)); off.push(o.name);
    }
  });
  /* The lane draws when something changes; a visibility flip in the scene graph is not a change it
     knows about, so a reduced-motion page kept its last frame and the "no" shot was the "as" shot
     (round 77: every hide on rooms-cntower came back identical). Ask for the frame directly. */
  const w = document.querySelector("[data-walk]")?.__walk;
  if (w && typeof w.draw === "function") w.draw();
  return off;
}, HIDE);
await park(page, 900);
await page.evaluate(() => document.querySelector("[data-walk]")?.__walk?.draw?.());
await page.screenshot({ path: `${OUT}-no.png` });
console.log(`# ${FILE} stop ${STOP}: hid ${gone.length ? gone.join(" | ") : "(nothing matched)"}`);
await browser.close();
