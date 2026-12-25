const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const PAGES = [
  "street.html", "rooms.html", "rooms-toronto.html", "rooms-niagara.html",
  "rooms-journey.html", "rooms-cntower.html", "rooms-goat.html", "rooms-fukuoka.html",
  "rooms-shibuya.html", "rooms-tokyo-tower.html", "rooms-yufuin.html", "rooms-nakasu.html",
];
const playableTags = (html) => [...html.matchAll(/<button\b[^>]*class="[^"]*\bwalk-hit\b[^"]*"[^>]*>/g)]
  .map(([tag]) => {
    const id = tag.match(/\bdata-obj="([^"]+)"/)?.[1];
    const type = ["game", "ride", "demo", "states"].find((key) =>
      new RegExp(`\\bdata-${key}=`).test(tag));
    return id && type ? { id, type } : null;
  }).filter(Boolean);

test("experience manifest covers every generated playable target exactly once", async () => {
  const manifest = await import("../.verify/experience-manifest.mjs");
  const planned = [
    ...manifest.DEMO_TARGETS.map(({ id }) => ({ id, type: "demo" })),
    ...manifest.GAME_TARGETS.map(({ id }) => ({ id, type: "game" })),
    ...manifest.RIDE_TARGETS.map(({ id }) => ({ id, type: "ride" })),
    ...manifest.STATE_TARGETS.map(({ id }) => ({ id, type: "states" })),
  ];
  const generated = PAGES.flatMap((page) => {
    assert.ok(fs.existsSync(page), `${page} is generated`);
    return playableTags(fs.readFileSync(page, "utf8"));
  });
  const key = ({ id, type }) => `${type}:${id}`;
  assert.equal(planned.length, 62, "the expected experience inventory is explicit");
  assert.equal(new Set(planned.map(key)).size, planned.length, "manifest has no duplicate target");
  assert.deepEqual(generated.map(key).sort(), planned.map(key).sort(),
    "every generated experience has a route and the manifest has no stale route");
  assert.deepEqual(manifest.EXPERIENCE_PAGES, PAGES);
});
