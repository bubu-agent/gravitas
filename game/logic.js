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

  // Clear difficulty ladder (febri, 2026-12-11): level 1 is easy with only a
  // few stars; every level up adds more stars to collect, more planets in the
  // way, a higher clear target, and (from level 4) void planets.
  //   level:    1   2   3   4   5   6   7   8   9  10
  //   stars:    6   9  12  15  18  21  24  27  30  33
  //   planets:  2   2   3   3   4   4   5   5   6   7
  //   target:   3   5   7   9  11  13  15  17  20  22
  //   comets:   5   5   6   6   7   7   8   8   9   9
  var PLANETS_BY_LEVEL = [2, 2, 3, 3, 4, 4, 5, 5, 6, 7];
  function levelConfig(level) {
    var lv = Math.max(1, Math.floor(level) || 1);
    var stars = Math.min(6 + (lv - 1) * 3, 45); // +3 stars every level
    var targetRatio = Math.min(0.5 + (lv - 1) * 0.017, 0.68); // 50% -> ~65%
    return {
      stars: stars,
      planets: lv <= PLANETS_BY_LEVEL.length ? PLANETS_BY_LEVEL[lv - 1] : 7,
      target: Math.ceil(stars * targetRatio),
      comets: Math.min(5 + Math.floor((lv - 1) / 2), 9),
      golden: lv >= 5 ? 2 : (lv >= 2 ? 1 : 0),
      voidChance: lv >= 4 ? Math.min(0.14 + (lv - 4) * 0.03, 0.32) : 0,
      difficulty: lv <= 2 ? 'EASY' : (lv <= 5 ? 'MEDIUM' : (lv <= 8 ? 'HARD' : 'EXTREME'))
    };
  }

  // Level: planets (gravity wells + hazards), stars to collect, launcher pos.
  function genLevel(level, seed) {
    var cfg = levelConfig(level);
    var rnd = mulberry32((seed || 12345) + level * 7919);
    var planets = [];
    var nP = cfg.planets;
    var pGuard = 0;
    while (planets.length < nP && pGuard++ < 600) {
      var cand = {
        x: 370 + rnd() * 800, y: 105 + rnd() * 510,
        r: 22 + rnd() * 28 + Math.min(level, 10) * 0.7, // planets grow a little per level
        mass: 8000 + rnd() * 14000 + Math.min(level, 10) * 700, // and pull harder
        hue: Math.floor(rnd() * 360),
        void: rnd() < cfg.voidChance // void planet (level 4+): stronger pull
      };
      var pOk = planets.every(function (o) {
        var dx = cand.x - o.x, dy = cand.y - o.y, need = cand.r + o.r + 68;
        return dx * dx + dy * dy > need * need;
      });
      if (pOk) planets.push(cand);
    }
    var stars = [];
    var nS = cfg.stars;
    var guard = 0;
    while (stars.length < nS && guard++ < 4000) {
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
        // golden bonus stars: none on level 1, one from level 2, two from level 5
        golden: cfg.golden > 0 && (stars.length === nS - 1 ||
          (cfg.golden > 1 && stars.length === Math.floor(nS / 2))) });
    }
    return {
      level: level, planets: planets, stars: stars,
      launcher: { x: 110, y: H / 2 },
      comets: cfg.comets,
      target: Math.min(cfg.target, stars.length), // stars needed to clear
      totalStars: stars.length,
      difficulty: cfg.difficulty,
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

  var api = { W: W, H: H, mulberry32: mulberry32, genLevel: genLevel, levelConfig: levelConfig, gravityAt: gravityAt,
    stepComet: stepComet, starScore: starScore, previewPath: previewPath,
    UPGRADES: UPGRADES, applyUpgrade: applyUpgrade, levelCleared: levelCleared, levelFailed: levelFailed, LEVEL_NAMES: LEVEL_NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GravitasLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
