/* X2: the Shibuya scramble can be walked, and only the way the signals allow.

   The crossing used to be a view from a sealed kerb. Now its road lies inside the lane between two
   kerb lines (`data-lane-kerbs`), and `collidesAt` treats that band as a solid for a body that is
   not already on it whenever the crossing's clock (`crossPhase`, started by a press on either
   signal) is not on green. Four rules, each a thing a pedestrian knows:
     1. at red you wait at the kerb, however long you push;
     2. on green you walk across, the diagonal included, to the far pavement;
     3. caught on the stripes when the panels stop being green, you finish -- you are not frozen;
     4. on the far pavement at red you wait again: the way back is the same signal.
   The clock is set the way a press sets it (`__demoAt` on a signal), back-dated so the test does not
   pump forty seconds of frames to reach a phase; the walk itself is real frames and real keys. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { boot, turnTo } = require("./helpers/boot.cjs");

const hold = async (env, key, frames) => { env.key(key); await env.pump(frames); env.keyUp(key); await env.pump(3); };
const setClock = (env, secondsAgo) => {
  const now = env.w.performance.now();
  env.doc.querySelectorAll('[data-demo="signal"]').forEach((el) => { el.__demoAt = now - secondsAgo * 1000; });
};
const clearClock = (env) => env.doc.querySelectorAll('[data-demo="signal"]').forEach((el) => { delete el.__demoAt; });
const glideTo = async (env, stop) => {
  env.doc.querySelector(`[data-walk-stop="${stop}"]`).click();
  for (let i = 0; i < 400 && env.walk().glide; i++) await env.pump(5);
  assert.equal(env.walk().glide, null, `arrived at stop ${stop}`);
};

test("the scramble opens only on green, lets a caught walker finish, and holds the far kerb", async () => {
  const env = await boot("rooms-shibuya.html");
  try {
    const c0 = env.walk().crossing;
    assert.ok(c0, "the lane publishes its crossing");
    const [k0, k1] = c0.kerbs;
    const r = env.walk().radius;
    assert.deepEqual([k0, k1], [2040, 4620], "the kerbs are the record's");
    assert.equal(c0.open, false, "held: the crossing starts shut");
    assert.equal(env.doc.querySelectorAll('[data-demo="signal"]').length, 2, "two posts, one signal");

    // 1. at red you wait at the kerb, however long you push -- through the gap between the middle
    //    and east bollards (stop 3 stands at x 150, straight behind the east one)
    await glideTo(env, 3);
    await turnTo(env, -10.8);
    await hold(env, "w", 260);
    const atKerb = env.state().depth;
    assert.ok(atKerb <= k0 - r + 0.5, `red: held at the near kerb (${atKerb.toFixed(1)} <= ${k0 - r})`);
    assert.ok(atKerb > k0 - r - 40, `red: walked up to the kerb, not stopped short by a bollard (${atKerb.toFixed(1)})`);

    // 2. on green you walk across -- the diagonal, to the far pavement's west half
    setClock(env, 5);                                    // 0.5 s into the walk phase
    await env.pump(2);
    assert.equal(env.walk().crossing.open, true, "green: the crossing is open");
    assert.equal(env.walk().crossing.ped, "on", "green: the panels say walk");
    await turnTo(env, -24);
    await hold(env, "w", 1500);
    const across = env.state();
    assert.ok(across.depth >= k1 + r, `green: reached the far pavement (${across.depth.toFixed(1)} >= ${k1 + r})`);
    assert.ok(across.x < -300, `green: the diagonal carried the body west (${across.x.toFixed(1)})`);

    // 4. on the far pavement at red you wait again
    clearClock(env);
    await env.pump(2);
    assert.equal(env.walk().crossing.open, false, "red again");
    await turnTo(env, 180);
    await hold(env, "w", 260);
    const farKerb = env.state().depth;
    assert.ok(farKerb >= k1 + r - 0.5, `red: held at the far kerb (${farKerb.toFixed(1)} >= ${k1 + r})`);

    // 3. caught on the stripes when the panel flashes, you finish
    setClock(env, 10);
    await env.pump(2);
    await hold(env, "w", 120);                           // step back onto the road on green
    const onRoad = env.state().depth;
    assert.ok(onRoad < k1 + r && onRoad > k0 - r, `green: back on the road (${onRoad.toFixed(1)})`);
    setClock(env, 35);                                   // the flashing end: no new entries
    await env.pump(2);
    assert.equal(env.walk().crossing.open, false, "flashing: the kerbs are shut to new walkers");
    assert.equal(env.walk().crossing.ped, "flash", "flashing: the panels say so");
    await hold(env, "w", 1500);
    const home = env.state().depth;
    assert.ok(home <= k0 - r, `caught at the flash, the walker finished on the near pavement (${home.toFixed(1)})`);
    assert.deepEqual(env.errors, [], "no page errors");
  } finally {
    env.close();
  }
});

test("the far corner is a stop of its own, and both posts run the one clock", async () => {
  const env = await boot("rooms-shibuya.html");
  try {
    const stops = env.doc.querySelectorAll("[data-walk-stop]");
    assert.equal(stops.length, 5, "four stops on the near corner and one on the far");
    await glideTo(env, 4);
    assert.ok(env.state().depth > 4620, `the far stop stands past the far kerb (${env.state().depth.toFixed(1)})`);
    const far = env.doc.querySelector('[data-obj="signal-sx-far"]');
    far.dispatchEvent(new env.w.MouseEvent("click", { bubbles: true, detail: 0 }));
    await env.pump(2);
    const near = env.doc.querySelector('[data-obj="signal-sx"]');
    assert.ok(far.__demoAt, "the far post's press starts the crossing");
    const c = env.walk().crossing;
    assert.equal(c.veh, "g", "the press begins with the traffic still moving");
    assert.ok(!near.__demoAt || near.__demoAt <= far.__demoAt, "one clock: the latest press drives both posts");
  } finally {
    env.close();
  }
});
