/* Intercept scene3d.js to expose scene/hemisphere/env; dump at D0/N0/D1. */
import { launch, arrive, park, sleep } from "./_aim.mjs";
const BASE = process.env.BASE || "http://127.0.0.1:8081";
const browser = await launch({ width: 1024, height: 768 });
async function open(hour) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  /* Arm interception BEFORE navigation (openPage rule). Rewrite scene3d.js to expose internals. */
  await page.setRequestInterception(true);
  page.on("request", async (req) => {
    const url = req.url();
    if (url.includes("/js/scene3d.js")) {
      try {
        const res = await fetch(url);
        let body = await res.text();
        const needle = "  return {\n    version: THREE_VERSION,";
        if (!body.includes(needle)) { console.log("NEEDLE MISSING"); return req.continue(); }
        body = body.replace(needle,
          "  window.__hx = { scene, hemisphere,\n"
          + "    get env() { return scene.environment; },\n"
          + "    get envIntensity() { return scene.environmentIntensity; },\n"
          + "    get envDay() { return envDay; }, get envDayPage() { return envDayPage; },\n"
          + "    get lastSky() { return lastSky; }, get lastEnvSeen() { return lastEnvSeen; },\n"
          + "    get pmrem() { return pmrem; }, get envTarget() { return envTarget; } };\n"
          + "  return {\n    version: THREE_VERSION,");
        return req.respond({ status: 200, contentType: "application/javascript", body });
      } catch (e) { console.log("INTERCEPT ERR", e.message); return req.continue(); }
    }
    return req.continue();
  });
  await page.evaluateOnNewDocument((h) => {
    try {
      if (window.sessionStorage.getItem("aim.hour-set")) return;
      window.sessionStorage.setItem("aim.hour-set", "1");
      if (h === "night") window.localStorage.setItem("huaxu.walk-hour.v1", "night");
      else window.localStorage.removeItem("huaxu.walk-hour.v1");
    } catch (e) {}
  }, hour);
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.goto(`${BASE}/rooms-journey.html`, { waitUntil: "networkidle0", timeout: 120000 });
  await page.waitForFunction(() => document.querySelector("[data-walk]")?.__walk?.renderer, { timeout: 60000 });
  await sleep(800);
  return page;
}
const dump = (page) => page.evaluate(() => {
  const h = window.__hx;
  if (!h) return { err: "no __hx" };
  const hemi = h.hemi || h.hemisphere;
  return {
    hemi: hemi ? { color: hemi.color.getHexString(), ground: hemi.groundColor.getHexString(), intensity: hemi.intensity } : null,
    hasEnv: !!h.env,
    envUUID: h.env ? h.env.uuid.slice(0, 8) : null,
    envIntensity: h.envIntensity,
    envDay: h.envDay, envDayPage: h.envDayPage,
    lastSky: h.lastSky, lastEnvSeen: h.lastEnvSeen,
    hasPmrem: !!h.pmrem, hasEnvTarget: !!h.envTarget,
    fog: h.scene && h.scene.fog ? h.scene.fog.color.getHexString() : null,
  };
});
const press = async (page, wait) => {
  const r = await page.evaluate(() => { const q = document.querySelector("[data-walk-hour]")?.getBoundingClientRect(); return q ? [q.left + q.width / 2, q.top + q.height / 2] : null; });
  await page.mouse.click(r[0], r[1]); await sleep(wait);
};
let page = await open("day");
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await arrive(page, 1); await park(page, 1500);
console.log("D0:", JSON.stringify(await dump(page)));
await page.close();
page = await open("night");
await page.evaluate(() => document.querySelector("[data-walk-tutor-skip]")?.click());
await arrive(page, 1); await park(page, 1500);
console.log("N0:", JSON.stringify(await dump(page)));
await press(page, 2500);
console.log("D1@2500:", JSON.stringify(await dump(page)));
await sleep(4000);
console.log("D1@6500:", JSON.stringify(await dump(page)));
await page.close(); await browser.close();
