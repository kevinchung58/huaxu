/* What the GPU is allowed to do about a wall seen at a grazing angle.
   `makeTexture` caps world anisotropy at 4 and the lane's at 8; if the context reports no
   EXT_texture_filter_anisotropic, both caps are wishes and a wall along the view axis is mip-blurred
   into horizontal bands. Run: sh bin/gate node .verify/_aniso.mjs */
import { launch, openPage, park } from "./_aim.mjs";
const browser = await launch({ width: 800, height: 600 });
const page = await openPage(browser, { rooms: "street.html", hour: "day", reduce: true,
  intercept: async (req) => {
    if (!/\/js\/scene3d\.js(\?|$)/.test(req.url())) return req.continue();
    try {
      const body = (await (await fetch(req.url())).text())
        .replace("renderer.setPixelRatio(1);", "renderer.setPixelRatio(1); window.__r = renderer;");
      req.respond({ status: 200, contentType: "application/javascript", body });
    } catch (e) { req.continue(); }
  } });
await park(page, 400);
const out = await page.evaluate(() => {
  const r = window.__r;
  if (!r) return { error: "no renderer handle" };
  const gl = r.getContext();
  const ext = gl.getExtension("EXT_texture_filter_anisotropic");
  return {
    maxAniso: r.capabilities.getMaxAnisotropy(),
    ext: ext ? gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : "absent",
    renderer: String(gl.getParameter(gl.RENDERER)).slice(0, 80),
  };
});
console.log(JSON.stringify(out));
await browser.close();
