// GRAVITAS — pure game logic (browser + Node testable, no DOM)
(function (root) {
  'use strict';
  // Deterministic RNG so levels are reproducible / testable
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var W = 1280, H = 720;
  var LEVEL_NAMES = ['First Light','Gentle Pull','Twin Wells','The Void Stirs','Starfall','Deep Field','Event Horizon','Supernova Run','Dark Matter','Gravitas Prime'];

  // Level: planets (gravity wells + hazards), stars to collect, launcher pos.
  function genLevel(level, seed) {
    var rnd = mulberry32((seed || 12345) + level * 7919);
    var planets = [];
    var nP = Math.min(3 + Math.floor(level / 2), 7);
    var pGuard = 0;
    while (planets.length < nP && pGuard++ < 600) {
      var cand = {
        x: 370 + rnd() * 800, y: 105 + rnd() * 510,
        r: 24 + rnd() * 32,
        mass: 9000 + rnd() * 16000,
        hue: Math.floor(rnd() * 360),
        void: level >= 3 && rnd() < 0.22 // void planet: touching = comet lost, stronger pull
      };
      var pOk = planets.every(function (o) {
        var dx = cand.x - o.x, dy = cand.y - o.y, need = cand.r + o.r + 68;
        return dx * dx + dy * dy > need * need;
      });
      if (pOk) planets.push(cand);
    }
    var stars = [];
    var nS = 10 + level * 3;
    var guard = 0;
    while (stars.length < nS && guard++ < 1200) {
      var sx = 270 + rnd() * 950, sy = 70 + rnd() * 580, okPos = true;
      for (var q = 0; q < planets.length; q++) {
        var pp = planets[q], ddx = sx - pp.x, ddy = sy - pp.y;
        if (ddx * ddx + ddy * ddy < (pp.r + 46) * (pp.r + 46)) okPos = false;
      }
      for (var w = 0; w < stars.length; w++) {
        var ex = sx - stars[w].x, ey = sy - stars[w].y;
        if (ex * ex + ey * ey < 56 * 56) okPos = false;
      }
      if (okPos) stars.push({ x: sx, y: sy, r: 13, taken: false, value: 100,
        golden: level >= 2 && (stars.length === nS - 1 || stars.length === Math.floor(nS / 2)) }); // two golden bonuses
    }
    return {
      level: level, planets: planets, stars: stars,
      launcher: { x: 110, y: H / 2 },
      comets: 6 + Math.min(level, 5),
      target: Math.ceil(stars.length * 0.6), // stars needed to clear
      name: LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]
    };
  }

  // Gravitational acceleration at (x,y) from all planets (softened, capped)
  function gravityAt(x, y, planets) {
    var ax = 0, ay = 0;
    for (var i = 0; i < planets.length; i++) {
      var p = planets[i], dx = p.x - x, dy = p.y - y;
      var d2 = dx * dx + dy * dy + 900; // softening
      var d = Math.sqrt(d2);
      var f = (p.mass * (p.void ? 1.7 : 1)) / d2;
      if (f > 2.2) f = 2.2;
      ax += (dx / d) * f; ay += (dy / d) * f;
    }
    return { ax: ax, ay: ay };
  }

  // One physics step for a comet. Returns events: collected star idx, crashed, out.
  function stepComet(c, planets, stars, dt) {
    var g = gravityAt(c.x, c.y, planets);
    c.vx += g.ax * dt; c.vy += g.ay * dt;
    c.x += c.vx * dt; c.y += c.vy * dt;
    var events = { collected: [], crashed: false, out: false };
    for (var i = 0; i < planets.length; i++) {
      var p = planets[i], dx = c.x - p.x, dy = c.y - p.y;
      if (dx * dx + dy * dy < (p.r + 6) * (p.r + 6)) events.crashed = true;
    }
    for (var j = 0; j < stars.length; j++) {
      var s = stars[j];
      if (!s.taken) {
        var sx = c.x - s.x, sy = c.y - s.y, rr = s.r + 14;
        if (sx * sx + sy * sy < rr * rr) { s.taken = true; events.collected.push(j); }
      }
    }
    if (c.x < -80 || c.x > W + 80 || c.y < -80 || c.y > H + 80) events.out = true;
    return events;
  }

  // Combo scoring: nth star in one flight = 100 * n
  function starScore(comboIndex) { return 100 * Math.max(1, comboIndex); }

  // Simulate trajectory preview points (does not mutate stars)
  function previewPath(x, y, vx, vy, planets, steps) {
    var c = { x: x, y: y, vx: vx, vy: vy }, pts = [];
    var ghost = [];
    for (var i = 0; i < (steps || 90); i++) {
      var ev = stepComet(c, planets, ghost, 1);
      if (i % 3 === 0) pts.push({ x: c.x, y: c.y });
      if (ev.crashed || ev.out) break;
    }
    return pts;
  }

  var UPGRADES = [
    { id: 'comet', name: '+1 Comet / level', desc: 'One extra shot every level' },
    { id: 'magnet', name: 'Star Magnet', desc: 'Bigger star pickup radius' },
    { id: 'guide', name: 'Longer Guide', desc: 'Trajectory preview reaches further' },
    { id: 'shield', name: 'Hull Shield', desc: 'Survive one planet crash per level' }
  ];
  function applyUpgrade(state, id) {
    state.upgrades[id] = (state.upgrades[id] || 0) + 1;
    return state;
  }
  function levelCleared(collected, target) { return collected >= target; }
  function levelFailed(cometsLeft, collected, target, flying) {
    return !flying && cometsLeft <= 0 && collected < target;
  }

  var api = { W: W, H: H, mulberry32: mulberry32, genLevel: genLevel, gravityAt: gravityAt,
    stepComet: stepComet, starScore: starScore, previewPath: previewPath,
    UPGRADES: UPGRADES, applyUpgrade: applyUpgrade, levelCleared: levelCleared, levelFailed: levelFailed, LEVEL_NAMES: LEVEL_NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GravitasLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
