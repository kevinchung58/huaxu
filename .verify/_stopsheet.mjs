/* _stopsheet -- every stop of a page at full size, as a visitor gets it, with no instrument aiming.

   The whole point is that nothing is composed for the photograph: the instrument presses the authored
   rail stop, skips the on-screen guide (which covers the lower third of the frame until the visitor
   has walked), waits for the glide to finish, and writes the frame. A stop that photographs badly here
   photographs badly for a visitor, and that is the finding.

   Run:  FILE=rooms.html OUT=.preview/sheet/rooms PAGE_GRID=1 node .verify/_stopsheet.mjs
         GRID=1 adds the 16x12 stop-view ray census for the same stops (what fills the middle of the
         frame: near wall / near prop / far / sky / none), which is the number that tells "a wall" from
         "a composition".
*/
import fs from "node:fs";
import { launch, openPage, arrive, park, state, stopTarget } from "./_aim.mjs";

const FILE = process.env.FILE || "rooms.html";
const OUT = process.env.OUT || "/tmp/sheet.png";
const HOUR = process.env.HOUR || "day";
const REDUCE = process.env.REDUCE !== "0";
const GRID = process.env.GRID === "1";
const ONLY = process.env.STOPS ? process.env.STOPS.split(",").map(Number) : null;
fs.mkdirSync(OUT.replace(/\/[^/]*$/, ""), { recursive: true });

/* Stop-view hook: the frame says where, the raycaster says what (the same injection `_ray.mjs` and
   `_stopview.mjs` use, so a sheet and a census describe the same render). */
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
const FULL = process.env.FULL !== "0";
const page = await openPage(browser, { rooms: FILE, hour: HOUR, reduce: REDUCE, full: FULL,
                                       intercept: GRID ? expose : null });
const n = await page.evaluate(() => document.querySelectorAll("[data-walk-stop]").length);
const census = async () => page.evaluate(() => {
  const scene = window.__threeScene, cam = window.__cam, THREE = window.__THREE;
  if (!scene || !cam) return null;
  const ray = new THREE.Raycaster(), tally = { nearWall: 0, nearProp: 0, far: 0, sky: 0, none: 0 };
  let first = null;
  for (let gx = 0; gx < 16; gx++) for (let gy = 0; gy < 12; gy++) {
    const ndc = new THREE.Vector2(((gx + 0.5) / 16) * 2 - 1, -((gy + 0.5) / 12) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObjects(scene.children, true)[0];
    if (!h) { tally.none++; continue; }
    const name = (h.object.name || "") + "";
    if (gx === 7 && gy === 5) first = { name, d: +h.distance.toFixed(0) };
    if (/sky/i.test(name)) tally.sky++;
    else if (h.distance < 1200) (/wall|lane/.test(name) ? tally.nearWall++ : tally.nearProp++);
    else tally.far++;
  }
  return { tally, first };
});
console.log(`# ${FILE} ${HOUR}${REDUCE ? " reduced" : ""}${FULL ? " full-render" : ""} -- ${n} stops`);
for (let i = 0; i < n; i++) {
  if (ONLY && !ONLY.includes(i)) continue;
  const t = await stopTarget(page, i);
  const a = await arrive(page, i);
  /* Skip the guide the way a visitor does: its own skip button, pressed, not a selector forced. */
  await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
  await park(page, 1400);
  const s = await state(page);
  const file = `${OUT}-${String(i).padStart(2, "0")}.png`;
  await page.screenshot({ path: file });
  const c = GRID ? await census() : null;
  const near = c && c.tally.nearWall >= 96 ? "  <= WALL" : "";
  console.log(`stop ${String(i).padStart(2, "0")} ${a.arrived ? "ok " : "SHORT"} ` +
    `x ${Math.round(s.x)} z ${Math.round(s.z)} yaw ${s.yaw.toFixed(0)} pitch ${s.pitch.toFixed(0)} ` +
    `"${(t && t.label || "").slice(0, 54)}"` +
    (c ? `  ${JSON.stringify(c.tally)} centre=${c.first ? c.first.name.slice(0, 28) + "@" + c.first.d : "-"}${near}` : "") +
    `  -> ${file}`);
}
await browser.close();
