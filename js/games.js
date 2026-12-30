/* js/games.js — the festival stalls and the fun row's booths, playable over the lane (rounds 50–52).
 *
 * The owner asked, in the street's own words: 「做一些有趣的日本攤販遊戲在那環境裡面可以直接玩」,
 * and later named the falls' amusement park a real experience with working functions (T9): the
 * strip's five booths answer a press with the five games a Clifton Hill midway actually runs.
 * These are toys, not records: nothing here claims Nakamise hosted a stall at a measured address,
 * and nothing here claims the fun row ever scored a throw — the markup says so on every button,
 * and the geometry never enters the surveyed world. What the games borrow is their places'
 * palette and their physics of attention: the basin is the same murk navy the painter folds its
 * nights into, the fish and masks are the lamp colours (NIGHT_LAMPS' amber and vermilion), and
 * the hour button reaches them: at night the stalls' own lanterns are lit, in daylight the toys
 * keep a gentler floor.
 *
 * Ten games share one panel and one loop:
 *   kingyo — goldfish scooping. A paper net rides the pointer; holding it under the water scoops,
 *            and holding too deep or too long parts the paper (the real stall's whole cruelty).
 *   menya  — the mask targets. Blank masks slide along a beaded line; twelve pellets, a breathing
 *            aim. Hit three on a row and the line speeds up, like it does.
 *   rapids — the falls' bell. A canvas raft in the river's two swells; three rings before the
 *            mist hour, three scrapes on the rocks and the morning is over.
 *   darts  — six balloons on a canvas wall, ten darts, and some points are dull.
 *   rings  — eight rings at three bottle necks; three over wins, a lean counts for nothing.
 *   bottles— six balls at the pyramid; the base row usually takes the stack with it.
 *   hoops  — eight balls at the rim, four makes; thrown low and flat it is a line drive.
 *   whack  — ten swings at the sweeping light, five hits; the window narrows as you connect.
 *   helm   — Moji: the Kanmon Strait Museum's ship-handling simulator as a toy — cross the strait
 *            against its tide, dodge the fairway's ships, come alongside the far pier slowly.
 *   banana — Moji: the port's banana auction (バナナの叩き売り) — every slap brings the price down
 *            a coin; buy before another buyer takes the bunch.
 *
 * The rules live in plain state machines (step(dt, input)) that the headless gates can drive with a
 * fixed seed; the renderer here is thin on purpose. Every round is bounded — by darts, rings, balls
 * and swings, by a clock (the lantern time, the mist hour, the helm's minute), or by the board's five
 * bunches — so a gate can always drive one to its end. Reduced motion slows the
 * fish, stills the beads, halves the sweep; the spoken status is one aria-live region the reader
 * already watches. No dependencies.
 */
(function () {
  "use strict";
  if (window.huaxuStalls) return;

  /* the street's own colours — every one of them authored before this file existed */
  var INK = "#141d30", NAVY = "#16223c", WATER = "#1b3247", PAPER = "#eef4f7";
  var AMBER = "#e0a13f", VERMIL = "#e0435c", BLUE = "#3f7de0", GLOW = "#ffd9a0";
  var W = 640, H = 400;

  function rng(seed) {                                  // xorshift32: deterministic, for the gates
    var s = (seed | 0) || 88172645;
    return function () {
      s ^= s << 13; s |= 0; s ^= s >>> 17; s ^= s << 5; s |= 0;
      return ((s >>> 0) % 100000) / 100000;
    };
  }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---- goldfish scooping --------------------------------------------------------- */
  function kingyo(reduced) {
    var r = rng(20261019), slow = reduced ? 0.45 : 1;
    var basin = { x: 40, y: 120, w: W - 80, h: H - 170 };
    var fishes = [], net = { x: W / 2, y: basin.y + 40 }, t = 0, left = 45, caught = 0, broke = 0;
    var dip = 0, held = false, torn = 0, over = false, msg = "";
    var COLOURS = [AMBER, VERMIL, BLUE];
    for (var i = 0; i < 7; i++) {
      fishes.push({ x: basin.x + 30 + r() * (basin.w - 60), y: basin.y + 26 + r() * (basin.h - 52),
                    a: r() * Math.PI * 2, sp: 34 + r() * 26, tail: r() * 6, c: COLOURS[i % 3], big: r() < 0.3 });
    }
    function step(dt, input) {
      if (over) return;
      t += dt; left = Math.max(0, left - dt);
      net.x = clamp(input.x, basin.x + 12, basin.x + basin.w - 12);
      net.y = clamp(input.y, basin.y + 12, basin.y + basin.h - 12);
      held = !!input.hold;
      dip += held ? dt : -dt * 2.2;
      dip = clamp(dip, 0, 1);
      // the paper's cruelty: deep and still is safe; deep and *moving* is what parts it
      var speed = Math.hypot(input.dx || 0, input.dy || 0);
      if (held && dip > 0.62 && (dip > 0.9 || speed > 220 * dt)) {
        torn += dt * (1.6 + dip * 2);
        if (torn > 0.5) { torn = 0; dip = 0; broke++; msg = "the paper parts — a new net, quick"; }
      } else torn = Math.max(0, torn - dt);
      var fx = 0, fy = 0;
      for (i = 0; i < fishes.length; i++) {
        var f = fishes[i];
        f.a += (r() - 0.5) * 2.4 * dt; f.tail += dt * 9 * slow;
        f.x += Math.cos(f.a) * f.sp * dt * slow; f.y += Math.sin(f.a) * f.sp * 0.55 * dt * slow;
        if (f.x < basin.x + 20) { f.x = basin.x + 20; f.a = Math.PI - f.a; }
        if (f.x > basin.x + basin.w - 20) { f.x = basin.x + basin.w - 20; f.a = Math.PI - f.a; }
        if (f.y < basin.y + 18) { f.y = basin.y + 18; f.a = -f.a; }
        if (f.y > basin.y + basin.h - 18) { f.y = basin.y + basin.h - 18; f.a = -f.a; }
        if (dip > 0.34 && Math.hypot(f.x - net.x, f.y - net.y) < 20) { fx = f.x; fy = f.y; }
      }
      if (dip > 0.34 && fx) {                                // what a submerged net touches, it keeps
        fishes.splice(fishes.indexOf(fishes.filter(function (g) { return g.x === fx && g.y === fy; })[0]), 1);
        caught++; dip = 0; msg = "a goldfish — " + caught + " to the bag";
        if (caught >= 4) { over = true; msg = "the vendor nods: four, and the string of them is yours"; }
      }
      if (left <= 0 && !over) { over = true; msg = "the lantern time is up — " + caught + " caught, " + broke + " nets lost"; }
    }
    function draw(g) {
      g.fillStyle = INK; g.fillRect(0, 0, W, H);
      // the basin: the painter's water, one navy brighter; the stall's lantern lands as a warm wash
      g.fillStyle = NAVY; g.fillRect(12, 84, W - 24, H - 96);
      var gr = g.createRadialGradient(W / 2, 20, 8, W / 2, 20, 260);
      gr.addColorStop(0, "rgba(255,217,160,0.30)"); gr.addColorStop(1, "rgba(255,217,160,0)");
      g.fillStyle = gr; g.fillRect(12, 84, W - 24, H - 96);
      g.fillStyle = WATER; g.fillRect(basin.x, basin.y, basin.w, basin.h);
      for (var i = 0; i < fishes.length; i++) {
        var f = fishes[i], s = f.big ? 1.35 : 1;
        g.save(); g.translate(f.x, f.y); g.rotate(Math.cos(f.a) < 0 ? Math.PI : 0);
        g.fillStyle = f.c; g.globalAlpha = 0.92;
        g.beginPath(); g.ellipse(0, 0, 11 * s, 6 * s, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(-10 * s, 0); g.lineTo(-17 * s, -5 * s + Math.sin(f.tail) * 2);
        g.lineTo(-17 * s, 5 * s + Math.sin(f.tail) * 2); g.closePath(); g.fill();
        g.restore(); g.globalAlpha = 1;
      }
      // the net: a ring and a paper dish; dipped it sinks, tearing it shows
      var dy = dip * 26;
      g.strokeStyle = "rgba(238,244,247," + (0.5 + 0.45 * (1 - dip)) + ")";
      g.lineWidth = 2;
      g.beginPath(); g.arc(net.x, net.y + dy * 0.4, 17, 0, 7); g.stroke();
      g.fillStyle = torn > 0 ? "rgba(238,244,247," + (0.5 - torn * 0.5) + ")" : "rgba(238,244,247,0.5)";
      g.beginPath(); g.arc(net.x, net.y + dy * 0.4, 16 * (1 - dip * 0.18), 0, 7); g.fill();
      if (torn > 0.2) { g.strokeStyle = VERMIL; g.beginPath();
        g.moveTo(net.x - 9, net.y + dy * 0.4 - 4); g.lineTo(net.x + 6, net.y + dy * 0.4 + 7); g.stroke(); }
      // the counter rail: the stall's own board with the day's two numbers
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 62);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("goldfish " + caught + " / 4", 30, 44);
      g.fillText("nets lost " + broke, 200, 44);
      g.fillStyle = AMBER;
      g.fillText("lantern time " + Math.ceil(left) + " s", 392, 44);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return caught; }, msg: function () { return msg; } };
  }

  /* ---- the mask targets ----------------------------------------------------------- */
  function menya(reduced) {
    var r = rng(773311);
    var shots = 12, hits = 0, streak = 0, over = false, msg = "", t = 0;
    var aim = { x: W / 2, y: H / 2 + 30 }, breath = reduced ? 0 : 1, kick = 0;
    var ROWS = [120, 178, 236, 294];
    var masks = [];
    for (var i = 0; i < 9; i++) {
      masks.push({ x: 60 + r() * (W - 120), row: ROWS[i % ROWS.length], dir: r() < 0.5 ? -1 : 1,
                  sp: 26 + r() * 30, hit: false, c: [PAPER, AMBER, VERMIL][i % 3], tilt: 0 });
    }
    function step(dt, input) {
      if (over) return;
      t += dt; kick = Math.max(0, kick - dt * 3);
      aim.x = clamp(input.x + (breath ? Math.sin(t * 1.7) * 6 : 0), 14, W - 14);
      aim.y = clamp(input.y + (breath ? Math.cos(t * 1.3) * 4 : 0), 96, H - 16);
      var speed = 1 + Math.min(2, streak * 0.5);
      for (i = 0; i < masks.length; i++) {
        var m = masks[i];
        if (m.hit) { m.tilt += dt * 4; continue; }
        m.x += m.dir * m.sp * speed * dt * (reduced ? 0.5 : 1);
        if (m.x < 26 || m.x > W - 26) { m.dir = -m.dir; m.x = clamp(m.x, 26, W - 26); }
      }
      if (input.shoot && shots > 0) {
        shots--; kick = 1;
        var landed = false;
        for (i = 0; i < masks.length; i++) {
          var mm = masks[i];
          if (!mm.hit && Math.abs(mm.x - aim.x) < 22 && Math.abs(mm.row - aim.y) < 17) {
            mm.hit = true; hits++; streak++; landed = true;
            msg = "off the wire — " + hits + (streak >= 3 ? ", and the line runs faster" : "");
            if (hits >= 6) { over = true; msg = "the vendor bags a mask for you: six off, a fair morning"; }
            break;
          }
        }
        if (!landed) streak = 0;                    // a miss breaks the run; the line stops speeding
        if (shots <= 0 && !over) { over = true; msg = hits >= 3 ? hits + " off the wire — the stall approves"
          : hits + " of twelve: the masks were quick today"; }
      }
    }
    function draw(g) {
      g.fillStyle = "#1a1424"; g.fillRect(0, 0, W, H);
      g.fillStyle = NAVY; g.fillRect(12, 84, W - 24, H - 96);
      // the beaded curtain behind the row, and a warm lantern across the tops
      g.strokeStyle = "rgba(238,244,247,0.14)"; g.lineWidth = 1;
      for (var bx = 24; bx < W - 12; bx += 26) { g.beginPath(); g.moveTo(bx, 92); g.lineTo(bx, H - 20); g.stroke(); }
      var gr = g.createRadialGradient(W / 2, 30, 6, W / 2, 30, 300);
      gr.addColorStop(0, "rgba(255,217,160,0.26)"); gr.addColorStop(1, "rgba(255,217,160,0)");
      g.fillStyle = gr; g.fillRect(12, 84, W - 24, H - 96);
      for (i = 0; i < masks.length; i++) {
        var m = masks[i];
        g.save(); g.translate(m.x, m.row + (m.hit ? 26 * Math.min(1, m.tilt) : 0));
        if (m.hit) g.rotate(Math.min(1.35, m.tilt));
        g.fillStyle = m.c; g.globalAlpha = m.hit ? 0.4 : 1;
        g.beginPath(); g.moveTo(-18, -14); g.quadraticCurveTo(0, -22, 18, -14);
        g.quadraticCurveTo(16, 12, 0, 16); g.quadraticCurveTo(-16, 12, -18, -14); g.closePath(); g.fill();
        g.restore(); g.globalAlpha = 1;
      }
      // the aim: two ticks and a dot, never a crosshair pretending to be a gun sight
      var k = kick * 4;
      g.strokeStyle = kick > 0.02 ? GLOW : PAPER; g.lineWidth = 2;
      g.beginPath(); g.moveTo(aim.x - 12 - k, aim.y); g.lineTo(aim.x - 4, aim.y);
      g.moveTo(aim.x + 4, aim.y); g.lineTo(aim.x + 12 + k, aim.y);
      g.moveTo(aim.x, aim.y - 12 - k); g.lineTo(aim.x, aim.y - 4);
      g.moveTo(aim.x, aim.y + 4); g.lineTo(aim.x, aim.y + 12 + k); g.stroke();
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 62);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("pellets " + shots, 30, 44);
      g.fillStyle = AMBER; g.fillText("masks off the wire " + hits + " / 6", 180, 44);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return hits; }, msg: function () { return msg; } };
  }

  /* ---- the rapids bell (Niagara, round 51) ------------------------------------------------------
     A toy ride, not a survey: the boat is the street's own canvas raft, the water is NIA_RIVER's
     teal, the rocks are the kerb's dark. The bell hangs on a wire the way the street's bulbs do —
     ring it three times within the lantern time and the current lets you go; take it apart on the
     rocks three times and the morning is over. The rules are deterministic on a fixed seed. */
  function rapids(reduced) {
    var r = rng(9182733), slow = reduced ? 0.55 : 1;
    var t = 0, left = 45, bells = 0, bumps = 0, over = false, msg = "";
    var boat = { x: W / 2, y: H - 92 }, vy = 0, tilt = 0, inv = 0;
    var cur = 0, things = [], spawn = 0;
    function step(dt, input) {
      if (over) return;
      t += dt; left = Math.max(0, left - dt); inv = Math.max(0, inv - dt);
      cur = Math.sin(t * 0.6) * 46 + Math.sin(t * 0.19) * 26;      // the current, two swells deep
      var push = (input.x || boat.x) - boat.x;
      boat.x = clamp(boat.x + clamp(push, -1, 1) * 190 * dt * slow + cur * dt, 26, W - 26);
      if (input.y) boat.y = clamp(boat.y + (input.y - boat.y) * 2.4 * dt, H - 170, H - 46);
      tilt += ((clamp(push, -1, 1) * 0.22 + cur * 0.0016) - tilt) * dt * 5;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.62 / slow;
        var kind = r() < 0.34 ? "bell" : "rock";
        things.push({ kind: kind, x: 50 + r() * (W - 100), y: -30, sp: (108 + r() * 70) * slow,
                      spin: r() * 6, gone: false });
      }
      for (var i = things.length - 1; i >= 0; i--) {
        var o = things[i];
        o.y += o.sp * dt; o.spin += dt * 2.2;
        if (o.y > H + 30) { things.splice(i, 1); continue; }
        var d = Math.hypot(o.x - boat.x, o.y - boat.y);
        if (o.kind === "bell" && d < 30) {
          o.gone = true; things.splice(i, 1); bells++;
          msg = bells >= 3 ? "the bell speaks for you: three rings, the run is yours"
              : "a ring on the wire — " + bells + " of 3";
          if (bells >= 3) over = true;
        } else if (o.kind === "rock" && d < 22 && inv <= 0) {
          o.gone = true; things.splice(i, 1); bumps++; inv = 1.6;
          if (bumps >= 3) { over = true; msg = "the raft hangs on the rocks — three scrapes, a swimmer's morning"; }
          else msg = "off the rock, " + (3 - bumps) + " scrape" + (3 - bumps === 1 ? "" : "s") + " left";
        }
      }
      if (left <= 0 && !over) { over = true; msg = "the mist closes the hour — " + bells + " rings, " + bumps + " scrapes"; }
    }
    function draw(g) {
      g.fillStyle = "#12202e"; g.fillRect(0, 0, W, H);
      // the river, scrolling: the teal the falls' own pool is authored in, streaked with the night navy
      g.fillStyle = "#1b3247"; g.fillRect(0, 60, W, H - 60);
      g.fillStyle = "rgba(61,112,108,0.55)";
      for (var i = 0; i < 9; i++) {
        var wy = 60 + ((t * 90 + i * 44) % (H - 60));
        g.fillRect(0, wy, W, 8);
      }
      g.fillStyle = "rgba(221,239,246,0.16)";
      for (i = 0; i < 5; i++) {
        var fy = 60 + ((t * 130 + i * 71) % (H - 60));
        g.fillRect((Math.sin(i * 2.3) * 0.5 + 0.5) * W - 40, fy, 90, 3);
      }
      // the wire and its bells
      g.strokeStyle = "rgba(205,214,238,0.25)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, 74); g.quadraticCurveTo(W / 2, 96, W, 74); g.stroke();
      for (i = 0; i < things.length; i++) {
        var o = things[i];
        if (o.kind === "bell") {
          g.fillStyle = AMBER;
          g.beginPath(); g.moveTo(o.x - 9, o.y); g.quadraticCurveTo(o.x, o.y - 16, o.x + 9, o.y);
          g.lineTo(o.x + 11, o.y + 6); g.lineTo(o.x - 11, o.y + 6); g.closePath(); g.fill();
          g.strokeStyle = "rgba(255,217,160,0.5)"; g.beginPath(); g.arc(o.x, o.y + 3, 15 + Math.sin(o.spin) * 2, 0, 7); g.stroke();
        } else {
          g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(o.spin) * 0.2);
          g.fillStyle = "#241b12";
          g.beginPath(); g.moveTo(-13, 8); g.lineTo(-6, -8); g.lineTo(6, -10); g.lineTo(14, 6); g.closePath(); g.fill();
          g.fillStyle = "rgba(221,239,246,0.20)"; g.fillRect(-14, 6, 28, 4);   // foam shouldered past it
          g.restore();
        }
      }
      // the raft: a square boat with a bow wake, tilted by the current, pale while it recovers
      g.save(); g.translate(boat.x, boat.y); g.rotate(tilt);
      g.globalAlpha = inv > 0 ? 0.45 : 1;
      g.fillStyle = "#6b4b2c"; g.beginPath();
      g.moveTo(-16, 20); g.lineTo(-16, -14); g.lineTo(0, -24); g.lineTo(16, -14); g.lineTo(16, 20); g.closePath(); g.fill();
      g.fillStyle = "#3f5170"; g.fillRect(-11, -8, 22, 22);
      g.strokeStyle = PAPER; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-4, -18); g.lineTo(4, 12); g.stroke();            // one paddle, mid-stroke
      g.restore(); g.globalAlpha = 1;
      // the counter
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 46);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("bell rings " + bells + " / 3", 30, 38);
      g.fillStyle = VERMIL; g.fillText("scrapes " + bumps + " / 3", 220, 38);
      g.fillStyle = AMBER; g.fillText("mist hour " + Math.ceil(left) + " s", 392, 38);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return bells; }, msg: function () { return msg; } };
  }

  /* ---- balloon darts (the fun row, round 52) ---------------------------------------------------
     Grounded in the midway's own floor: Great Canadian Midway's balloon wall. Ten darts, six
     balloons, and the real cruelty — some points are dull, and a dull point bounces off a balloon
     it plainly hit. Six pops wins; run out of darts and the wall stands. */
  function darts(reduced) {
    var r = rng(5172026), slow = reduced ? 0.6 : 1;
    var left = 10, popped = 0, over = false, msg = "", t = 0, kick = 0;
    var aim = { x: W / 2, y: H / 2 }, stuck = [], balloons = [];
    var COLS = [120, 320, 520], ROWS = [150, 285];
    for (var i = 0; i < 6; i++)
      balloons.push({ x: COLS[i % 3], y: ROWS[(i / 3) | 0], c: [VERMIL, AMBER, BLUE][i % 3],
                      pop: 0, ph: r() * 6 });
    function step(dt, input) {
      if (over) return;
      t += dt; kick = Math.max(0, kick - dt * 5);
      aim.x = clamp(input.x, 24, W - 24);
      aim.y = clamp(input.y, 96, H - 24);
      if (input.shoot && left > 0) {
        left--; kick = 1;
        stuck.push({ x: aim.x, y: aim.y, a: r() * 6 });
        var hit = null;
        for (var j = 0; j < balloons.length; j++) {
          var b = balloons[j];
          if (!b.pop && Math.hypot(b.x - aim.x, b.y - aim.y) < 44) { hit = b; break; }
        }
        if (hit && r() < 0.16) msg = "a dull point — it bounces off the rubber";
        else if (hit) {
          hit.pop = 1; popped++;
          msg = "a pop — " + popped + " of 6";
          if (popped >= 6) { over = true; msg = "six pops: the wall is yours"; }
        } else msg = "the dart sticks in the canvas, nowhere near";
        if (left <= 0 && !over) {
          over = true;
          msg = popped >= 4 ? popped + " of 6 — the vendor counts out your prize"
                            : popped + " of 6 — the wall stands";
        }
      }
    }
    function draw(g) {
      g.fillStyle = INK; g.fillRect(0, 0, W, H);
      g.fillStyle = "#241b12"; g.fillRect(30, 96, W - 60, 240);           // the dart board
      g.strokeStyle = "rgba(238,244,247,0.08)"; g.lineWidth = 1;
      for (var bx = 60; bx < W - 30; bx += 40) { g.beginPath(); g.moveTo(bx, 96); g.lineTo(bx, 336); g.stroke(); }
      for (var by = 96; by <= 336; by += 40) { g.beginPath(); g.moveTo(30, by); g.lineTo(W - 30, by); g.stroke(); }
      var i;
      for (i = 0; i < balloons.length; i++) {
        var b = balloons[i];
        if (b.pop) {
          g.strokeStyle = "rgba(238,244,247,0.35)"; g.lineWidth = 2;
          g.beginPath(); g.arc(b.x, b.y, 10, 0, 7); g.stroke();            // the deflated scrap
          continue;
        }
        var sway = Math.sin(t * 2 + b.ph) * 3 * slow;
        g.fillStyle = b.c;
        g.beginPath(); g.ellipse(b.x + sway, b.y, 24, 28, 0, 0, 7); g.fill();
        g.strokeStyle = "rgba(20,29,48,0.7)"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(b.x + sway, b.y + 28); g.lineTo(b.x + sway + 4, b.y + 46); g.stroke();
      }
      for (i = 0; i < stuck.length; i++) {
        var s = stuck[i];
        g.save(); g.translate(s.x, s.y); g.rotate(s.a);
        g.strokeStyle = PAPER; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(16, 0); g.stroke();
        g.fillStyle = VERMIL; g.beginPath(); g.arc(17, 0, 3, 0, 7); g.fill();
        g.restore();
      }
      g.strokeStyle = GLOW; g.lineWidth = 2;                              // the thrower's aim
      g.beginPath(); g.arc(aim.x, aim.y, 10 + kick * 5, 0, 7); g.stroke();
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 56);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("darts " + left, 30, 42);
      g.fillStyle = AMBER; g.fillText("pops " + popped + " / 6", 170, 42);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return popped; }, msg: function () { return msg; } };
  }

  /* ---- ring toss (the fun row, round 52) ------------------------------------------------------
     County-fair ring toss: eight rings at three bottle necks, the thrower's own wobble on every
     toss. Over a neck counts — within 10 — leaning on the glass, within 21, does not; three over
     wins, and a lean slides off like it always does. */
  function rings(reduced) {
    var r = rng(9081723);
    var left = 8, over3 = 0, leans = 0, over = false, msg = "";
    var aim = { x: W / 2, y: H / 2 }, landed = [], onNeck = [0, 0, 0];
    var necks = [{ x: 170, y: 250 }, { x: 320, y: 250 }, { x: 470, y: 250 }];
    function step(dt, input) {
      if (over) return;
      aim.x = clamp(input.x, 30, W - 30);
      aim.y = clamp(input.y, 110, H - 30);
      if (input.shoot && left > 0) {
        left--;
        var lx = aim.x + (r() - 0.5) * 24, ly = aim.y + (r() - 0.5) * 24;
        var best = 1e9, bi = 0;
        for (var j = 0; j < necks.length; j++) {
          var d = Math.hypot(necks[j].x - lx, necks[j].y - ly);
          if (d < best) { best = d; bi = j; }
        }
        if (best < 10) {
          over3++;
          landed.push({ x: necks[bi].x, y: necks[bi].y - onNeck[bi] * 7, s: "over" });
          onNeck[bi]++;
          msg = "over a neck — " + over3 + " of 3";
          if (over3 >= 3) { over = true; msg = "three over: the keeper nods"; }
        } else if (best < 21) {
          leans++; landed.push({ x: lx, y: 318, s: "lean" });
          msg = "it leans on the glass and slides off";
        } else {
          landed.push({ x: lx, y: 318, s: "wide" });
          msg = "wide — it rings the table";
        }
        if (left <= 0 && !over) {
          over = true;
          msg = over3 + " of 3 over, " + leans + " leaning — eight rings gone";
        }
      }
    }
    function draw(g) {
      g.fillStyle = "#1a1424"; g.fillRect(0, 0, W, H);
      g.fillStyle = NAVY; g.fillRect(12, 84, W - 24, H - 96);
      var gr = g.createRadialGradient(W / 2, 30, 6, W / 2, 30, 300);
      gr.addColorStop(0, "rgba(255,217,160,0.22)"); gr.addColorStop(1, "rgba(255,217,160,0)");
      g.fillStyle = gr; g.fillRect(12, 84, W - 24, H - 96);
      g.fillStyle = "#241b12"; g.fillRect(40, 322, W - 80, 40);            // the table
      var i;
      for (i = 0; i < necks.length; i++) {                                 // three bottles
        var n = necks[i];
        g.fillStyle = "rgba(221,239,246,0.8)";
        g.beginPath();
        g.moveTo(n.x - 16, 322); g.lineTo(n.x - 16, 286);
        g.quadraticCurveTo(n.x - 16, 268, n.x - 6, 262);
        g.lineTo(n.x - 6, n.y + 4); g.lineTo(n.x + 6, n.y + 4);
        g.lineTo(n.x + 6, 262);
        g.quadraticCurveTo(n.x + 16, 268, n.x + 16, 286);
        g.lineTo(n.x + 16, 322); g.closePath(); g.fill();
        g.strokeStyle = "rgba(63,125,224,0.5)"; g.lineWidth = 1; g.stroke();
      }
      for (i = 0; i < landed.length; i++) {
        var l = landed[i];
        g.strokeStyle = l.s === "over" ? GLOW : l.s === "lean" ? AMBER : "rgba(238,244,247,0.5)";
        g.lineWidth = 3;
        g.beginPath(); g.ellipse(l.x, l.y, 15, 6, 0, 0, 7); g.stroke();
      }
      g.strokeStyle = GLOW; g.lineWidth = 3;                               // the ring in hand
      g.beginPath(); g.ellipse(aim.x, aim.y, 15, 6, 0, 0, 7); g.stroke();
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 56);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("rings " + left, 30, 42);
      g.fillStyle = AMBER; g.fillText("over " + over3 + " / 3", 170, 42);
      g.fillStyle = "rgba(238,244,247,0.7)"; g.fillText("leans " + leans, 330, 42);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return over3; }, msg: function () { return msg; } };
  }

  /* ---- milk bottles (the fun row, round 52) ----------------------------------------------------
     The county fair's knockdown: six balls at a six-bottle pyramid, three-two-one. The rule the
     stalls tell you: hit the base row and the whole stack usually goes — p0.8, the real physics
     of a weighted base — otherwise only what you hit (and what stood on it) comes down. All six
     down wins; six balls and it stands. */
  function bottles(reduced) {
    var r = rng(3344556);
    var balls = 6, down = 0, over = false, msg = "";
    var aim = { x: W / 2, y: H / 2 }, stack = [];
    var ROWS = [{ y: 300, xs: [240, 320, 400] }, { y: 235, xs: [280, 360] }, { y: 170, xs: [320] }];
    for (var i = 0; i < ROWS.length; i++)
      for (var j = 0; j < ROWS[i].xs.length; j++)
        stack.push({ x: ROWS[i].xs[j], y: ROWS[i].y, row: i, fell: 0, t: 0 });
    function drop(b) {
      if (b.fell) return;
      b.fell = 1; down++;
      for (var k = 0; k < stack.length; k++) {          // what stood on it comes down with it
        var s = stack[k];
        if (!s.fell && s.row > b.row && Math.abs(s.x - b.x) < 46) drop(s);
      }
    }
    function step(dt, input) {
      if (over) return;
      aim.x = clamp(input.x, 30, W - 30);
      aim.y = clamp(input.y, 96, H - 24);
      for (var i = 0; i < stack.length; i++)
        if (stack[i].fell && stack[i].t < 1)
          stack[i].t = Math.min(1, stack[i].t + dt * (reduced ? 1.5 : 3.5));
      if (input.shoot && balls > 0) {
        balls--;
        var hit = null, hd = 46;
        for (var j = 0; j < stack.length; j++) {
          var b = stack[j];
          if (b.fell) continue;
          var d = Math.hypot(b.x - aim.x, b.y - aim.y);
          if (d < hd) { hd = d; hit = b; }
        }
        if (!hit) msg = "wide — it hits the shelf behind";
        else if (hit.row === 0 && r() < 0.8) {
          for (j = 0; j < stack.length; j++) drop(stack[j]);
          msg = "the base goes — the whole stack follows";
        } else {
          drop(hit);
          msg = "a bottle down";
        }
        if (down >= 6) { over = true; msg = "all six down: the shelf is yours"; }
        else if (balls <= 0) {
          over = true;
          msg = down + " of 6 down — the balls are gone";
        }
      }
    }
    function draw(g) {
      g.fillStyle = "#141d30"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#1b3247"; g.fillRect(12, 84, W - 24, H - 96);
      g.fillStyle = "#241b12"; g.fillRect(40, 322, W - 80, 26);            // the shelf
      var i;
      for (i = 0; i < stack.length; i++) {
        var b = stack[i];
        g.save();
        g.translate(b.x, b.y);
        if (b.fell) g.rotate(b.t * 1.6);
        g.fillStyle = b.fell ? "rgba(221,239,246,0.5)" : "rgba(221,239,246,0.92)";
        g.beginPath();
        g.moveTo(-15, 22); g.lineTo(-15, -12);
        g.quadraticCurveTo(-15, -24, -6, -28);
        g.lineTo(-6, -40); g.lineTo(6, -40); g.lineTo(6, -28);
        g.quadraticCurveTo(15, -24, 15, -12);
        g.lineTo(15, 22); g.closePath(); g.fill();
        g.strokeStyle = "rgba(63,125,224,0.5)"; g.lineWidth = 1; g.stroke();
        g.fillStyle = VERMIL; g.fillRect(-6, -40, 12, 7);                  // the cap band
        g.restore();
      }
      g.fillStyle = AMBER;                                                 // the ball in hand
      g.beginPath(); g.arc(aim.x, aim.y, 12, 0, 7); g.fill();
      g.strokeStyle = GLOW; g.lineWidth = 2;
      g.beginPath(); g.arc(aim.x, aim.y, 17, 0, 7); g.stroke();
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 56);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("balls " + balls, 30, 42);
      g.fillStyle = AMBER; g.fillText("bottles down " + down + " / 6", 170, 42);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return down; }, msg: function () { return msg; } };
  }

  /* ---- basketball (the fun row, round 52) -----------------------------------------------------
     The midway's shooting guard: eight balls at the rim (x 462), four makes. The hand's own
     variance on every release, and a throw released low — past y 262 — is a line drive into the
     front of the rim no matter where you aimed. */
  function hoops(reduced) {
    var r = rng(6677889), slow = reduced ? 0.6 : 1;
    var balls = 8, makes = 0, over = false, msg = "", fly = null;
    var aim = { x: W / 2, y: H / 2 + 40 };
    var RIM_X = 462, RIM_Y = 150;
    function step(dt, input) {
      if (over) return;
      aim.x = clamp(input.x, 30, W - 30);
      aim.y = clamp(input.y, 96, H - 24);
      if (fly) { fly.t += dt * 2.2 * slow; if (fly.t >= 1) fly = null; }
      if (input.shoot && balls > 0) {
        balls--;
        var lx = aim.x + (r() - 0.5) * 7;             // the hand's variance
        var low = aim.y > 262;
        var made = !low && Math.abs(lx - RIM_X) <= 13;
        fly = { fx: aim.x, fy: aim.y, t: 0, made: made, lx: lx };
        if (made) {
          makes++;
          msg = "through the net — " + makes + " of 4";
          if (makes >= 4) { over = true; msg = "four makes: the booth cheers"; }
        } else msg = low ? "a line drive — it hits the front of the rim" : "off the iron";
        if (balls <= 0 && !over) {
          over = true;
          msg = makes + " of 4 makes — the rack is empty";
        }
      }
    }
    function draw(g) {
      g.fillStyle = "#141d30"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#1b3247"; g.fillRect(12, 84, W - 24, H - 96);
      g.fillStyle = "rgba(238,244,247,0.85)"; g.fillRect(494, 96, 10, 130);   // the backboard
      g.strokeStyle = VERMIL; g.lineWidth = 4;
      g.beginPath(); g.moveTo(RIM_X - 26, RIM_Y); g.lineTo(RIM_X + 30, RIM_Y); g.stroke();
      g.strokeStyle = "rgba(238,244,247,0.55)"; g.lineWidth = 1.5;
      for (var n = -2; n <= 3; n++) {
        g.beginPath(); g.moveTo(RIM_X - 24 + n * 10, RIM_Y + 2);
        g.lineTo(RIM_X - 18 + n * 7, RIM_Y + 36); g.stroke();
      }
      if (fly) {                                                            // the ball's arc
        var u = Math.min(1, fly.t);
        var tx = fly.made ? RIM_X + 2 : fly.lx + (fly.lx < RIM_X ? -60 : 60);
        var ty = fly.made ? RIM_Y + 44 : H - 70;
        var bx = (1 - u) * (1 - u) * fly.fx + 2 * (1 - u) * u * ((fly.fx + tx) / 2) + u * u * tx;
        var by = (1 - u) * (1 - u) * fly.fy + 2 * (1 - u) * u * (Math.min(fly.fy, ty) - 90) + u * u * ty;
        g.fillStyle = AMBER;
        g.beginPath(); g.arc(bx, by, 12, 0, 7); g.fill();
        g.strokeStyle = "rgba(20,29,48,0.8)"; g.lineWidth = 1.5; g.stroke();
      } else {
        g.fillStyle = AMBER;
        g.beginPath(); g.arc(aim.x, aim.y, 12, 0, 7); g.fill();
        g.strokeStyle = GLOW; g.lineWidth = 2;
        g.beginPath(); g.arc(aim.x, aim.y, 17, 0, 7); g.stroke();
      }
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 56);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("balls " + balls, 30, 42);
      g.fillStyle = AMBER; g.fillText("makes " + makes + " / 4", 170, 42);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return makes; }, msg: function () { return msg; } };
  }

  /* ---- Whack It To Win (the fun row, round 52) ------------------------------------------------
     The midway's light-sweep whack — the Great Canadian Midway's own name on the machine. A
     light runs the counter; swing when it is under your mallet. The window starts 46 px wide and
     narrows 4 with every hit: five hits wins, ten swings and the light keeps sweeping without
     you. Reduced motion halves the sweep. */
  function whack(reduced) {
    var r = rng(4455667);
    var swings = 10, hits = 0, over = false, msg = "", t = 0, dir = 1, flash = 0;
    var lx = 80, speed = reduced ? 150 : 300, aim = { x: W / 2 };
    function step(dt, input) {
      if (over) return;
      t += dt; flash = Math.max(0, flash - dt * 4);
      aim.x = clamp(input.x, 40, W - 40);
      lx += dir * speed * dt;
      if (lx > W - 70) { lx = W - 70; dir = -1; speed = (reduced ? 150 : 300) * (0.85 + r() * 0.3); }
      if (lx < 70) { lx = 70; dir = 1; speed = (reduced ? 150 : 300) * (0.85 + r() * 0.3); }
      if (input.shoot && swings > 0) {
        swings--;
        var zone = 46 - 4 * hits;
        if (Math.abs(lx - aim.x) <= zone / 2) {
          hits++; flash = 1;
          msg = "a hit — " + hits + " of 5, and the window narrows";
          if (hits >= 5) { over = true; msg = "five hits: the bell rings for you"; }
        } else msg = "air — the light was elsewhere";
        if (swings <= 0 && !over) {
          over = true;
          msg = hits + " of 5 hits — the light keeps sweeping";
        }
      }
    }
    function draw(g) {
      g.fillStyle = "#141d30"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#1b3247"; g.fillRect(12, 84, W - 24, H - 96);
      g.fillStyle = "#241b12"; g.fillRect(40, 250, W - 80, 90);             // the counter
      g.strokeStyle = "rgba(238,244,247,0.25)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(70, 180); g.lineTo(W - 70, 180); g.stroke();  // the sweep rail
      var zone = 46 - 4 * hits;
      g.fillStyle = "rgba(255,217,160,0.16)";
      g.fillRect(lx - zone / 2, 156, zone, 48);                             // the window
      g.fillStyle = flash > 0 ? PAPER : GLOW;
      g.beginPath(); g.arc(lx, 180, 12, 0, 7); g.fill();
      g.strokeStyle = AMBER; g.lineWidth = 2;
      g.beginPath(); g.arc(lx, 180, 18 + flash * 6, 0, 7); g.stroke();
      g.fillStyle = "#6b4b2c"; g.fillRect(aim.x - 4, 300, 8, 44);           // the mallet
      g.fillStyle = "#3f5170";
      g.beginPath(); g.arc(aim.x, 296, 16, 0, 7); g.fill();
      g.strokeStyle = GLOW; g.lineWidth = 2;
      g.beginPath(); g.arc(aim.x, 296, 20, 0, 7); g.stroke();
      for (var i = 0; i < hits; i++) {                                      // hits on the board
        g.fillStyle = AMBER;
        g.beginPath(); g.arc(70 + i * 34, 118, 8, 0, 7); g.fill();
      }
      g.fillStyle = "#241b12"; g.fillRect(12, 8, W - 24, 56);
      g.fillStyle = PAPER; g.font = "16px Georgia, serif";
      g.fillText("swings " + swings, 30, 42);
      g.fillStyle = AMBER; g.fillText("hits " + hits + " / 5", 170, 42);
      g.fillStyle = "rgba(238,244,247,0.7)"; g.fillText("window " + zone + " px", 330, 42);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 30, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return hits; }, msg: function () { return msg; } };
  }

  /* ---- the Kanmon helm (Moji Port, X1a) -------------------------------------------------------
     Grounded in the Kanmon Strait Museum's own ship-handling simulator (操船シミュレーション in
     its 2F strait zone: a timed crossing of the strait, where the fast stream is the whole test —
     kitakyushulife.jp/news/kanmon-museum.html, 2025-03-06; fashion-press.net/maps/28636) and in
     the strait's facts: the stream turns every six hours and runs to 9.4 knots, the narrows are
     650 m wide, and up to a thousand ships a day keep the fairway, which the little ferries must
     dodge (Japan Tourism Agency, mlit.go.jp/tagengo-db/en/R5-00689.html). The tidal current
     signal stations show the stream as E or W, a rate in knots and an arrow for rising or
     falling (maritime-forum.jp, "Overview of the Kanmon Kaikyo") — the counter reads those three.
     The bow turns toward the pointer, but only with way on (a ship without speed does not answer
     her helm); holding is the engine. Come alongside the far pier slowly before the minute is
     up. A ship's bow across yours ends the crossing; three scrapes on stone end it too. The tide
     alternates by crossing, the way the strait does by the six hours. */
  var helmRound = 0;
  function helm(reduced) {
    // each crossing is its own: the traffic is drawn fresh and the stream has turned
    var r = rng(5160221 + helmRound * 7919), slow = reduced ? 0.6 : 1;
    var dir = helmRound % 2 ? -1 : 1; helmRound++;
    var t = 0, LIMIT = 60, left = LIMIT, scrapes = 0, over = false, won = false, msg = "", inv = 0;
    var TOP = 56, BOT = H - 40, MIDY = (TOP + BOT) / 2, HALF = (BOT - TOP) / 2;
    var PIER = { x0: 262, x1: 338 };                    // Karato's berth on the far shore
    var QUAY = { x0: 270, x1: 330 };                    // Moji's own pier on the near shore
    var ISLE = { x: 70, y: MIDY + 6, r: 20 };           // Ganryujima, downstream to the west
    var BRIDGE = 600;                                   // the Kanmon Bridge, upstream to the east
    var VMAX = 24, DOCK = 12;
    var boat = { x: 300, y: BOT - 14, hd: -Math.PI / 2, v: 0 }, wake = [], cast = false, away = false;
    var aimX = 300, aimY = TOP - 10;                     // where the helm is put: the pointer, or the arrows
    var ships = [], spawnE = 0, spawnW = 0, horn = 0;
    /* The two lanes of the fairway, one each way, with a ship already in each when the minute
       starts: the crossing is a gap to judge from the first look, not a wait for traffic. */
    function ship(east, x) {
      var len = 130 + r() * 70;
      ships.push({ x: x, y: east ? MIDY + 22 + r() * 34 : MIDY - 22 - r() * 34, len: len,
                   sp: (24 + r() * 12) * slow * (east ? 1 : -1), beam: 22 });
    }
    ship(true, 80 + r() * 160); ship(false, 380 + r() * 180);
    spawnE = (5 + r() * 3) / slow; spawnW = (5 + r() * 3) / slow;
    function rate() { return 9 + 7 * Math.sin(t * 0.21 + 0.6); }            // px/s, the stream
    function knots() { return (rate() / 16 * 9.4).toFixed(1); }
    function rising() { return Math.cos(t * 0.21 + 0.6) > 0; }
    function scrape(text) {
      if (inv > 0) return;
      scrapes++; inv = 1.2; boat.v *= 0.25;
      if (scrapes >= 3) { over = true; msg = "three scrapes on stone — the crossing is called off"; }
      else msg = text + " — " + (3 - scrapes) + " scrape" + (3 - scrapes === 1 ? "" : "s") + " left";
    }
    function step(dt, input) {
      if (over) return;
      t += dt; left = Math.max(0, left - dt); inv = Math.max(0, inv - dt); horn = Math.max(0, horn - dt);
      var engine = input.hold ? 1 : 0;
      if (engine && !cast) { cast = true; msg = "lines off — she is in the stream"; }
      boat.v += ((engine ? VMAX : 0) - boat.v) * Math.min(1, dt * (engine ? 0.9 : 0.55));
      // the helm: the bow comes round toward the pointer, at a rate that needs way on
      var px = input.x === undefined ? boat.x : input.x, py = input.y === undefined ? boat.y - 60 : input.y;
      aimX = px; aimY = py;
      var want = Math.atan2(py - boat.y, px - boat.x);
      var dA = Math.atan2(Math.sin(want - boat.hd), Math.cos(want - boat.hd));
      var turn = 1.6 * Math.min(1, 0.15 + boat.v / VMAX);
      if (cast) boat.hd += clamp(dA, -turn * dt, turn * dt);
      // the stream sets her along the strait, hardest mid-channel and slack under the quays;
      // moored, she lies against her own pier until the lines come off
      var mid = Math.max(0, 1 - Math.pow((boat.y - MIDY) / HALF, 2));
      var set = cast ? dir * rate() * slow * (0.3 + 0.7 * mid) : 0;
      boat.x += (Math.cos(boat.hd) * boat.v + set) * dt;
      boat.y += Math.sin(boat.hd) * boat.v * dt;
      if (cast) { wake.push({ x: boat.x, y: boat.y, a: 1 }); if (wake.length > 40) wake.shift(); }
      for (var w = 0; w < wake.length; w++) { wake[w].a -= dt * 0.9; wake[w].x += set * dt; }
      if (boat.y < BOT - 40) away = true;
      if (boat.x < 8 || boat.x > W - 8) {
        over = true; msg = "the stream carried her down the strait past every pier — a crossing for the next tide";
        return;
      }
      if (boat.y > BOT - 8) {
        boat.y = BOT - 8;
        if (away) scrape("the Moji quay wall"); else if (Math.sin(boat.hd) > 0) boat.v *= 0.5;
      }
      if (boat.y < TOP + 8) {
        if (boat.x > PIER.x0 && boat.x < PIER.x1) {
          if (boat.v <= DOCK) {
            won = true; over = true;
            msg = "alongside at Karato in " + t.toFixed(1) + " s with " + scrapes
              + " scrape" + (scrapes === 1 ? "" : "s") + " — the strait is crossed";
            return;
          }
          boat.y = TOP + 12; scrape("too fast for the berth — ease off and come in again");
        } else { boat.y = TOP + 12; scrape("stone under the bow"); }
      }
      if (Math.hypot(boat.x - ISLE.x, boat.y - ISLE.y) < ISLE.r + 6) {
        var ang = Math.atan2(boat.y - ISLE.y, boat.x - ISLE.x);
        boat.x = ISLE.x + Math.cos(ang) * (ISLE.r + 8); boat.y = ISLE.y + Math.sin(ang) * (ISLE.r + 8);
        scrape("the island's rocks");
      }
      spawnE -= dt; spawnW -= dt;
      if (spawnE <= 0) { spawnE = (6 + r() * 3) / slow; ship(true, -110); }
      if (spawnW <= 0) { spawnW = (6 + r() * 3) / slow; ship(false, W + 110); }
      for (var i = ships.length - 1; i >= 0; i--) {
        var s = ships[i];
        s.x += s.sp * dt;
        if (s.x < -s.len - 120 || s.x > W + s.len + 120) { ships.splice(i, 1); continue; }
        var bowAhead = (boat.x - s.x) * Math.sign(s.sp) - s.len / 2;
        if (cast && Math.abs(boat.y - s.y) < 34 && bowAhead > -s.len && bowAhead < 90) horn = 0.6;
        if (Math.abs(boat.x - s.x) < s.len / 2 + 5 && Math.abs(boat.y - s.y) < s.beam / 2 + 5) {
          over = true;
          msg = "a ship's bow across yours, and her horn — the crossing is called off; the big ships keep the fairway";
          return;
        }
      }
      // the real ferry runs every twenty minutes in the daytime (kanmon-kisen.co.jp, ferry-mj's record)
      if (left <= 0 && !over) { over = true; msg = "the minute is gone mid-strait — the next boat goes in twenty minutes"; }
    }
    function draw(g) {
      g.fillStyle = "#132536"; g.fillRect(0, 0, W, H);
      // the stream: arrows running with the tide, heaviest mid-channel
      var sp = dir * rate() * slow;
      for (var i = 0; i < 26; i++) {
        var yy = TOP + 14 + ((i * 53) % (BOT - TOP - 28));
        var m = Math.max(0, 1 - Math.pow((yy - MIDY) / HALF, 2));
        var xx = ((i * 97 + t * sp * (0.3 + 0.7 * m)) % (W + 60) + W + 60) % (W + 60) - 30;
        g.strokeStyle = "rgba(170,205,222," + (0.10 + 0.22 * m).toFixed(2) + ")"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(xx - dir * 16, yy); g.lineTo(xx + dir * 16, yy);
        g.lineTo(xx + dir * 10, yy - 4); g.moveTo(xx + dir * 16, yy); g.lineTo(xx + dir * 10, yy + 4); g.stroke();
      }
      // the far shore (Honshu) and its pier, the near shore (Kyushu) and the Moji pier
      g.fillStyle = "#26302b"; g.fillRect(0, 0, W, TOP);
      g.fillStyle = "#5a6572"; g.fillRect(0, TOP - 4, W, 4);
      g.fillStyle = "#8a8f86"; g.fillRect(PIER.x0, TOP - 4, PIER.x1 - PIER.x0, 12);
      g.fillStyle = GLOW; g.fillRect(PIER.x0 + 4, TOP + 5, 6, 3); g.fillRect(PIER.x1 - 10, TOP + 5, 6, 3);
      g.fillStyle = "#26302b"; g.fillRect(0, BOT, W, H - BOT);
      g.fillStyle = "#5a6572"; g.fillRect(0, BOT, W, 4);
      g.fillStyle = "#8a8f86"; g.fillRect(QUAY.x0, BOT - 6, QUAY.x1 - QUAY.x0, 10);
      // Ganryujima, low and green
      g.fillStyle = "#2f4a33"; g.beginPath(); g.arc(ISLE.x, ISLE.y, ISLE.r, 0, 7); g.fill();
      g.strokeStyle = "rgba(221,239,246,0.25)"; g.lineWidth = 1; g.beginPath(); g.arc(ISLE.x, ISLE.y, ISLE.r + 3, 0, 7); g.stroke();
      // the Kanmon Bridge seen from above: a pale deck shore to shore, two towers, the cables
      g.strokeStyle = "#cfd6dc"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(BRIDGE, 0); g.lineTo(BRIDGE, H); g.stroke();
      g.strokeStyle = "rgba(207,214,220,0.45)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(BRIDGE - 6, 0); g.lineTo(BRIDGE - 6, H); g.moveTo(BRIDGE + 6, 0); g.lineTo(BRIDGE + 6, H); g.stroke();
      g.fillStyle = "#e8ecef"; g.fillRect(BRIDGE - 9, TOP + 6, 18, 8); g.fillRect(BRIDGE - 9, BOT - 14, 18, 8);
      // the ships: dark hulls, containers, pale bridges aft, a bow wave
      for (i = 0; i < ships.length; i++) {
        var s = ships[i], d = Math.sign(s.sp), hx = s.len / 2;
        g.fillStyle = "#2a3140";
        g.beginPath(); g.moveTo(s.x - d * hx, s.y - s.beam / 2); g.lineTo(s.x + d * (hx - 16), s.y - s.beam / 2);
        g.lineTo(s.x + d * hx, s.y); g.lineTo(s.x + d * (hx - 16), s.y + s.beam / 2);
        g.lineTo(s.x - d * hx, s.y + s.beam / 2); g.closePath(); g.fill();
        g.fillStyle = "#c9cfd6"; g.fillRect(s.x - d * (hx - 6) - (d > 0 ? 0 : 14), s.y - 7, 14, 14);
        var cols = ["#8a5a3a", "#3f6d7a", "#7a7f86", "#a5492f"];
        for (var c = 0; c < Math.floor((s.len - 60) / 22); c++) {
          g.fillStyle = cols[(c + Math.floor(s.len)) % 4];
          g.fillRect(s.x - d * (hx - 30 - c * 22) - 9, s.y - 8, 18, 16);
        }
        g.strokeStyle = "rgba(221,239,246,0.5)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(s.x + d * hx, s.y); g.lineTo(s.x + d * (hx - 24), s.y - s.beam);
        g.moveTo(s.x + d * hx, s.y); g.lineTo(s.x + d * (hx - 24), s.y + s.beam); g.stroke();
        if (horn > 0 && Math.abs(boat.y - s.y) < 34) {
          g.strokeStyle = "rgba(255,217,160," + (horn * 0.8).toFixed(2) + ")";
          g.beginPath(); g.arc(s.x + d * hx, s.y, 18 + (0.6 - horn) * 50, 0, 7); g.stroke();
        }
      }
      // the wake, then the ferry: a white hull, bow toward her heading, faint while she recovers
      for (i = 0; i < wake.length; i++) {
        if (wake[i].a <= 0) continue;
        g.fillStyle = "rgba(221,239,246," + (wake[i].a * 0.35).toFixed(2) + ")";
        g.fillRect(wake[i].x - 1.5, wake[i].y - 1.5, 3, 3);
      }
      // where the helm is put: a ring on the water and a dotted line from the bow, so the arrows
      // steer something you can see and the pointer's course is drawn before she answers it
      if (!over) {
        g.strokeStyle = "rgba(224,161,63,0.75)"; g.lineWidth = 1.5;
        g.beginPath(); g.arc(aimX, aimY, 7, 0, 7); g.stroke();
        var cl = Math.hypot(aimX - boat.x, aimY - boat.y);
        g.fillStyle = "rgba(224,161,63,0.45)";
        for (var dd = 18; dd < cl - 10; dd += 14) {
          g.fillRect(boat.x + (aimX - boat.x) * dd / cl - 1, boat.y + (aimY - boat.y) * dd / cl - 1, 2, 2);
        }
      }
      g.save(); g.translate(boat.x, boat.y); g.rotate(boat.hd + Math.PI / 2);
      g.globalAlpha = inv > 0 ? 0.5 : 1;
      g.fillStyle = PAPER;
      g.beginPath(); g.moveTo(0, -14); g.lineTo(7, -4); g.lineTo(7, 11); g.lineTo(-7, 11); g.lineTo(-7, -4); g.closePath(); g.fill();
      g.fillStyle = BLUE; g.fillRect(-5, -2, 10, 7);
      g.restore(); g.globalAlpha = 1;
      // the counter: the tide signal's three readings, the clock, the scrapes, the engine
      g.fillStyle = "rgba(20,29,48,0.86)"; g.fillRect(10, 8, W - 20, 40);
      g.font = "16px Georgia, serif";
      g.fillStyle = AMBER; g.fillText("tide " + (dir > 0 ? "E" : "W") + " " + knots() + " kn " + (rising() ? "\u2191" : "\u2193"), 24, 34);
      g.fillStyle = PAPER; g.fillText("time " + Math.ceil(left) + " s", 236, 34);
      g.fillStyle = VERMIL; g.fillText("scrapes " + scrapes + " / 3", 356, 34);
      g.fillStyle = "rgba(238,244,247,0.7)"; g.fillText(engineWord(), 500, 34);
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 20, H - 14); }
    }
    function engineWord() { return !cast ? "moored" : boat.v > 16 ? "full ahead" : boat.v > 4 ? "slow ahead" : "stopped"; }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return won ? Math.ceil(left) : 0; }, msg: function () { return msg; } };
  }

  /* ---- the banana auction (Moji Port, X1c) ----------------------------------------------------
     Grounded in the port's own street trade, バナナの叩き売り. Taiwan's bananas came in green
     from Keelung through Moji and were ripened in cellars; the bunches that
     ripened too far on the voyage were sold off on the spot with a patter, the price called high
     and brought down, the whole bunch at once (Kitakyushu City, city.kitakyushu.lg.jp/moji/
     file_0067.html, 2025-10-29; ja.wikipedia バナナの叩き売り). A toy: the board takes a slap on
     every beat and the price drops a coin; press to buy. Wait too long and the bunch goes to
     another buyer at its last call. Five bunches, one purse; the spotted ones, ripened in the
     hold, go lowest — the reason the trade began. Your coin rides the pointer (or the arrows),
     and a buy throws it onto the board. No person is drawn and the coins carry no currency:
     the numbers are the toy's. */
  var bananaRound = 0;
  function banana(reduced) {
    var r = rng(7310495 + (bananaRound++) * 104729), slow = reduced ? 1.5 : 1;
    var KINDS = [{ col: "#a6c24e", tip: "#55782a", spots: 0, low: 4 },     // green, for the cellars
                 { col: "#ecc93f", tip: "#7d6a26", spots: 0, low: 3 },     // ripe
                 { col: "#dfae3c", tip: "#5a3c1c", spots: 7, low: 1 }];    // 籠熟: ripened in the hold
    var bunches = [];
    for (var i = 0; i < 5; i++) {
      var k = KINDS[(i + (r() < 0.5 ? 1 : 0)) % 3];
      bunches.push({ k: k, open: 9 + Math.floor(r() * 3), floor: k.low + Math.floor(r() * 3) });
    }
    var PURSE = 24, purse = PURSE, got = 0, idx = 0, price = bunches[0].open, beat = 0.95 * slow;
    var clock = beat * 1.4, phase = "call", anim = 0, over = false, msg = "", shake = 0, fly = -1, t = 0;
    var px = W / 2, py = H / 2 + 40, pay = null, bought = [];   // your coin, the thrown one, your pile
    function summary() {
      var paid = PURSE - purse;
      if (got >= 5) return "all five bunches for " + paid + " coins — the board is bare and the patter stops";
      if (got >= 3) return got + " bunches for " + paid + " coins — a fine afternoon on the quay";
      if (got > 0) return got + " bunch" + (got === 1 ? "" : "es") + " for " + paid + " coins — the board went quicker than you";
      return "the board sold every bunch to someone else — the trick is to wait, but not that long";
    }
    function next() {
      idx++;
      if (idx >= bunches.length) { over = true; msg = summary(); return; }
      price = bunches[idx].open; phase = "call"; clock = beat * 1.4;
    }
    function step(dt, input) {
      if (over) return;
      t += dt; shake = Math.max(0, shake - dt * 4); if (fly >= 0) { fly += dt; if (fly > 0.5) fly = -1; }
      if (input.x !== undefined) { px = clamp(input.x, 12, W - 12); py = clamp(input.y, 60, H - 12); }
      if (pay) { pay.u += dt / 0.4; if (pay.u >= 1) pay = null; }
      if (phase !== "call") { anim += dt; if (anim >= 1.1) { anim = 0; next(); } return; }
      if (input.shoot) {
        if (price <= purse) {
          purse -= price; got++; phase = "mine"; anim = 0; bought.push(bunches[idx].k);
          pay = { x: px, y: py, u: 0 };
          msg = "sold at " + price + " — the bunch is yours";
          return;
        }
        msg = "the purse is " + (price - purse) + " short — let the board bring it down";
      }
      clock -= dt;
      if (clock <= 0) {
        clock = beat;
        if (price - 1 < bunches[idx].floor) {
          phase = "gone"; anim = 0;
          msg = "taken at " + price + " by another buyer — the next bunch comes up";
          return;
        }
        price--; shake = 1; fly = 0;
      }
    }
    function bunchAt(g, x, y, k, sc) {
      g.lineCap = "round";
      for (var j = 0; j < 6; j++) {
        var o = (j - 2.5) * sc;
        g.strokeStyle = k.col; g.lineWidth = 11 * sc;
        g.beginPath(); g.moveTo(x + o * 5, y); g.quadraticCurveTo(x + o * 15, y + 26 * sc, x + o * 21 + 16 * sc, y + 44 * sc); g.stroke();
        g.fillStyle = k.tip; g.beginPath(); g.arc(x + o * 21 + 16 * sc, y + 44 * sc, 3 * sc, 0, 7); g.fill();
        for (var s = 0; s < k.spots; s += 3) {
          g.fillStyle = "#5a3c1c"; g.beginPath();
          g.arc(x + o * (9 + s) + 4 * sc, y + (14 + s * 4) * sc, 1.8 * sc, 0, 7); g.fill();
        }
      }
      g.lineCap = "butt";
      g.fillStyle = "#6b4b2c"; g.fillRect(x - 6 * sc, y - 10 * sc, 12 * sc, 12 * sc);      // the crown
    }
    function draw(g) {
      g.fillStyle = "#1b140d"; g.fillRect(0, 0, W, H);
      var lamp = g.createRadialGradient ? g.createRadialGradient(W / 2, 70, 10, W / 2, 70, 300) : null;
      if (lamp) { lamp.addColorStop(0, "rgba(255,196,120,0.32)"); lamp.addColorStop(1, "rgba(255,196,120,0)");
        g.fillStyle = lamp; g.fillRect(0, 0, W, H); }
      // the board, shaken by the slap, with the slap's own lines where it lands
      var sx = Math.sin(shake * 20) * 4 * shake;
      g.fillStyle = "#9b8060"; g.fillRect(70 + sx, 238, W - 140, 22);
      g.fillStyle = "#6e4f38"; g.fillRect(70 + sx, 260, W - 140, 70);
      if (shake > 0.2) {
        g.strokeStyle = "rgba(255,217,160," + (shake * 0.8).toFixed(2) + ")"; g.lineWidth = 2;
        for (var i = 0; i < 6; i++) {
          var a = -Math.PI * (0.15 + i * 0.14);
          g.beginPath(); g.moveTo(120 + sx + Math.cos(a) * 14, 238 + Math.sin(a) * 14);
          g.lineTo(120 + sx + Math.cos(a) * (30 + shake * 16), 238 + Math.sin(a) * (30 + shake * 16)); g.stroke();
        }
      }
      // the bunch on the board, or going — down to your pile, or off right to another buyer
      var b = bunches[Math.min(idx, bunches.length - 1)];
      var bx = W / 2 + sx, by = 176, u = phase === "call" ? 0 : Math.min(1, anim / 1.1), sc = 1.2;
      var slot = function (n) { return { x: W - 64 - (n % 5) * 42, y: H - 92 }; };
      if (phase === "mine") { var to = slot(got - 1); bx += (to.x - bx) * u; by += (to.y - by) * u; sc = 1.2 - 0.75 * u; }
      if (phase === "gone") { bx += u * 360; by -= u * 60; }
      bunchAt(g, bx, by, b.k, sc);
      // your pile: every bunch bought so far, small, by the near edge
      for (i = 0; i < got - (phase === "mine" ? 1 : 0); i++) {
        var sl = slot(i), kb = bought[i];
        if (kb) bunchAt(g, sl.x, sl.y, kb, 0.45);
      }
      // the price: a stack of coins beside the board, one flying off with every slap
      var cx = W - 150;
      for (i = 0; i < (phase === "call" ? price : 0); i++) {
        g.fillStyle = "#8a5f22"; g.beginPath(); g.ellipse(cx, 228 - i * 7, 20, 6, 0, 0, 7); g.fill();
        g.fillStyle = AMBER; g.beginPath(); g.ellipse(cx, 226 - i * 7, 20, 6, 0, 0, 7); g.fill();
      }
      if (fly >= 0 && phase === "call") {
        g.fillStyle = "rgba(224,161,63," + (1 - fly * 2).toFixed(2) + ")";
        g.beginPath(); g.ellipse(cx + fly * 120, 226 - price * 7 - fly * 140, 20, 6, fly * 3, 0, 7); g.fill();
      }
      // the purse: what you have left, as coins along the near edge
      for (i = 0; i < purse; i++) {
        g.fillStyle = AMBER; g.beginPath(); g.ellipse(36 + (i % 12) * 22, H - 58 - Math.floor(i / 12) * 14, 9, 4, 0, 0, 7); g.fill();
      }
      g.fillStyle = "rgba(20,29,48,0.86)"; g.fillRect(10, 8, W - 20, 40);
      g.font = "16px Georgia, serif";
      g.fillStyle = PAPER; g.fillText("bunch " + Math.min(idx + 1, bunches.length) + " / " + bunches.length, 24, 34);
      g.fillStyle = AMBER; g.fillText("price " + (phase === "call" ? price : "—"), 170, 34);
      g.fillStyle = "rgba(238,244,247,0.8)"; g.fillText("purse " + purse, 300, 34);
      g.fillStyle = GLOW; g.fillText("taken " + got, 420, 34);
      // your coin on the pointer, and the one a buy throws onto the board
      var coin = function (x, y, a) {
        g.fillStyle = "rgba(138,95,34," + a + ")"; g.beginPath(); g.ellipse(x, y + 2, 13, 5, 0, 0, 7); g.fill();
        g.fillStyle = "rgba(224,161,63," + a + ")"; g.beginPath(); g.ellipse(x, y, 13, 5, 0, 0, 7); g.fill();
      };
      if (pay) {
        var e = pay.u * (2 - pay.u);
        coin(pay.x + (W / 2 - pay.x) * e, pay.y + (244 - pay.y) * e - Math.sin(pay.u * Math.PI) * 50, (1 - pay.u * 0.6).toFixed(2));
      }
      if (!over && purse > 0) coin(px, py, phase === "call" && price <= purse ? "1" : "0.45");
      if (msg) { g.fillStyle = GLOW; g.fillText(msg, 20, H - 14); }
    }
    return { step: step, draw: draw, over: function () { return over; },
             score: function () { return got; }, msg: function () { return msg; } };
  }

  var GAMES = { kingyo: { make: kingyo, name: "The goldfish basin",
              help: "Move the net with the pointer or the arrows; hold to dip. Deep and quick parts the paper. Four goldfish before the lantern time is up." },
                rapids: { make: rapids, name: "The rapids bell",
              help: "Steer the raft with the pointer or the arrows against the current. Ring the hanging bell three times before the mist hour is up; three scrapes on the rocks ends the ride." },
                menya: { make: menya, fire: true, name: "The mask targets",
              help: "Move the aim with the pointer or the arrows; press or Space fires a pellet. Twelve pellets; six masks off the wire is a fair morning." },
                darts: { make: darts, fire: true, name: "Balloon darts",
              help: "Aim with the pointer or the arrows; press or Space throws a dart. Ten darts at six balloons: six pops wins, and some points are dull." },
                rings: { make: rings, fire: true, name: "Ring toss",
              help: "Aim with the pointer or the arrows; press or Space tosses a ring. Eight rings at three bottle necks: three over wins; a lean slides off." },
                bottles: { make: bottles, fire: true, name: "Milk bottles",
              help: "Aim at the pyramid; press or Space throws a ball. Six balls: hit the base row and the whole stack usually goes. All six down wins." },
                hoops: { make: hoops, fire: true, name: "Basketball",
              help: "Aim at the rim; press or Space shoots. Eight balls, four makes — and a throw released low is a line drive off the front of the rim." },
                whack: { make: whack, fire: true, name: "Whack It To Win",
              help: "Move the mallet with the pointer or the arrows; press or Space swings. Ten swings at the sweeping light: five hits wins, and the window narrows with every hit." },
                helm: { make: helm, name: "The Kanmon helm",
              help: "Point where you want the bow and hold (or Space) for the engine — she only answers the helm with way on, and the tide sets her down the strait. Come alongside the far pier slowly before the minute is up; a ship's bow ends the crossing, and so do three scrapes." },
                banana: { make: banana, fire: true, name: "The banana auction",
              help: "Every slap on the board takes a coin off the price; press or Space buys the bunch. Wait too long and another buyer takes it. Five bunches, twenty-four coins — the spotted ones, ripened in the hold, go lowest." } };

  /* ---- the panel: one dialog over the lane, opened by the stalls' own buttons ------- */
  var panel = document.querySelector("[data-walk-game]");
  var api = { open: function () { return false; } };
  if (!panel) { window.huaxuStalls = api; return; }   // every other lane: no stalls, no game
  var canvas = panel.querySelector("canvas");
  var statusEl = panel.querySelector("[data-game-status]");
  var titleEl = panel.querySelector("[data-game-title]");
  var gctx = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = null, raf = 0, last = 0, back = null, playing = null, keys = {};
  /* A held pointer is held until it lifts. The frame below resets `hold` to the keyboard's own
     state after every step, so a pointerdown that only set `hold` once lasted a single frame:
     the goldfish net dipped for 16 ms however long the finger stayed down, and the helm's
     engine would have coughed once. `pdown` carries the pointer's half of the hold across
     frames; fire games never read `hold`, so only the held games see it. */
  var pdown = false;

  function status(text) { if (statusEl) statusEl.textContent = text; }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.12, (ts - last) / 1000 || 0.016); last = ts;
    if (!cur) return;
    var ix = cur.pointer || { x: W / 2, y: H / 2, hold: false, dx: 0, dy: 0, shoot: false };
    ix.x = clamp(ix.x + ((keys.left ? -7 : 0) + (keys.right ? 7 : 0)), 0, W);
    ix.y = clamp(ix.y + ((keys.up ? -7 : 0) + (keys.down ? 7 : 0)), 0, H);
    ix.hold = ix.hold || !!keys.space || pdown;
    cur.step(dt, ix);
    cur.draw(gctx);
    ix.dx = 0; ix.dy = 0; ix.shoot = false; ix.hold = !!(keys.space);
    if (cur.over && cur.over()) { status(cur.msg()); stop(); }
  }
  function begin(id) {
    stop();
    var spec = GAMES[id]; if (!spec) return false;
    playing = id; cur = spec.make(reduced);
    cur.pointer = { x: W / 2, y: H / 2 + 40, hold: false, dx: 0, dy: 0, shoot: false };
    if (titleEl) titleEl.textContent = spec.name;
    status(spec.help);
    panel.hidden = false;
    panel.dataset.game = id;
    last = performance.now(); raf = requestAnimationFrame(frame);
    return true;
  }
  function end() {
    stop(); cur = null; panel.hidden = true; playing = null; pdown = false;
    if (back && back.focus) back.focus();
    back = null;
  }
  api = {
    open: function (id, fromEl) {
      if (!begin(id)) return false;
      back = fromEl || document.activeElement;
      var close = panel.querySelector("[data-game-close]");
      if (close) close.focus();
      return true;
    },
    close: end,
    // the gates drive one frame's math without a browser: the machine is the contract, not the film
    machine: function (id) { return GAMES[id] ? GAMES[id].make(false) : null; }
  };
  window.huaxuStalls = api;

  panel.querySelector("[data-game-close]").addEventListener("click", end);
  var inputPos = function (event) {
    var box = canvas.getBoundingClientRect();
    var px = (event.clientX - box.left) * (W / box.width), py = (event.clientY - box.top) * (H / box.height);
    var p = cur && cur.pointer; if (!p) return;
    p.dx = px - p.x; p.dy = py - p.y; p.x = px; p.y = py;
  };
  canvas.addEventListener("pointermove", inputPos);
  canvas.addEventListener("pointerdown", function (event) {
    inputPos(event);
    if (!cur) return;
      if (playing && GAMES[playing] && GAMES[playing].fire) cur.pointer.shoot = true;
      else if (playing === "rapids") { if (cur.over && cur.over()) begin(playing); }
      else { cur.pointer.hold = true; pdown = true; }
    if (cur.over && cur.over()) begin(playing); else canvas.setPointerCapture && canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointerup", function () { pdown = false; if (cur) { cur.pointer.hold = false; } });
  canvas.addEventListener("pointercancel", function () { pdown = false; if (cur) { cur.pointer.hold = false; } });
  panel.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); end(); return; }
    var k = event.key;
    if (k === "ArrowLeft" || k === "a") keys.left = 1;
    if (k === "ArrowRight" || k === "d") keys.right = 1;
    if (k === "ArrowUp" || k === "w") keys.up = 1;
    if (k === "ArrowDown" || k === "s") keys.down = 1;
        if (k === " ") { keys.space = 1;
          if (cur && playing && GAMES[playing] && GAMES[playing].fire) cur.pointer.shoot = true; }
    if (k === "Enter" && cur && cur.over && cur.over()) { begin(playing); return; }
    if (/^( |Arrow)/.test(k)) event.preventDefault();
  });
  panel.addEventListener("keyup", function (event) {
    var k = event.key;
    if (k === "ArrowLeft" || k === "a") keys.left = 0;
    if (k === "ArrowRight" || k === "d") keys.right = 0;
    if (k === "ArrowUp" || k === "w") keys.up = 0;
    if (k === "ArrowDown" || k === "s") keys.down = 0;
    if (k === " ") keys.space = 0;
  });
  document.addEventListener("keydown", function (event) {
    // a stall button that already carries focus plays from the keyboard too
    if (event.key === "Enter" || event.key === " ") {
      var el = document.activeElement;
      if (el && el.dataset && el.dataset.game) { event.preventDefault(); api.open(el.dataset.game, el); }
    }
  });
})();
