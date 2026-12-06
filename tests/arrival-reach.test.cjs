/* A stop's own arrival hands the thing the stop is named for (TODO §3 P7-3).

   Niagara stop 4 is labelled "the incline's lower station" and its measured view points across the
   promenade at that station — but the arrival bar said "READ · The Horseshoe Falls": the Horseshoe
   is a landmark, and `checkReach` lets a landmark outrank the press pool by design, so whenever the
   falls faced within 78.5° of the stop's heading the mark won regardless of what the stop was for.
   Measured with the page's own camera (`.preview/p73/`): at the old heading the Horseshoe's bearing
   sat 50° off (eligible, so it stole the bar); the incline sits 114 cm away at bearing 40°. The
   heading moved until the falls fall outside the landmark's facing window while the incline stays
   inside it — the bar and the label then name the same object, with no turn required. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { boot } = require("./helpers/boot.cjs");

test("niagara stop 4 arrives with the incline in reach, without turning", async () => {
  const env = await boot("rooms-niagara.html");
  try {
    const btn = env.doc.querySelector('[data-walk-stop="4"]');
    assert.ok(btn, "stop 4 exists");
    btn.click();
    for (let i = 0; i < 400 && env.walk().glide; i++) await env.pump(5);
    assert.equal(env.walk().glide, null, "arrived at the lower station");
    const reach = env.doc.querySelector(".walk-hit.is-reach");
    assert.ok(reach, "something is in reach on arrival");
    assert.equal(reach.dataset.obj, "falls-incline",
      `arrival hands the incline (the stop's own subject), got "${reach.dataset.obj}"`);
  } finally {
    env.close();
  }
});
