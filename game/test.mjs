import { createRequire } from 'node:module';
import assert from 'node:assert';
const L = createRequire(import.meta.url)('./logic.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log('ok -', m); };

// deterministic levels
const a = L.genLevel(1), b = L.genLevel(1);
ok(JSON.stringify(a) === JSON.stringify(b), 'level gen deterministic');
ok(a.planets.length >= 2 && a.stars.length === 13, 'level1 has planets+stars');
ok(a.target <= a.stars.length && a.comets >= 5, 'target reachable, comets given');
ok(L.genLevel(5).planets.length >= a.planets.length, 'difficulty scales');

// gravity pulls toward planet, capped
const g = L.gravityAt(0, 360, [{ x: 400, y: 360, r: 30, mass: 20000 }]);
ok(g.ax > 0 && Math.abs(g.ay) < 1e-9, 'gravity direction toward planet');
const g2 = L.gravityAt(399, 360, [{ x: 400, y: 360, r: 30, mass: 999999 }]);
ok(Math.hypot(g2.ax, g2.ay) <= 2.21, 'gravity capped (no singularity)');

// comet collects star on path, crashes on planet, exits bounds
const stars = [{ x: 200, y: 360, r: 13, taken: false, value: 100 }];
let c = { x: 110, y: 360, vx: 6, vy: 0 }, got = 0;
for (let i = 0; i < 40 && !got; i++) got += L.stepComet(c, [], stars, 1).collected.length;
ok(got === 1 && stars[0].taken, 'comet collects star');
c = { x: 300, y: 360, vx: 8, vy: 0 };
let crashed = false;
for (let i = 0; i < 40 && !crashed; i++)
  crashed = L.stepComet(c, [{ x: 400, y: 360, r: 40, mass: 100 }], [], 1).crashed;
ok(crashed, 'comet crashes into planet');
c = { x: 1270, y: 360, vx: 20, vy: 0 };
let out = false;
for (let i = 0; i < 20 && !out; i++) out = L.stepComet(c, [], [], 1).out;
ok(out, 'comet leaves bounds');

// combo scoring + preview + upgrades + win/lose
ok(L.starScore(1) === 100 && L.starScore(3) === 300, 'combo scoring 100*n');
const pts = L.previewPath(110, 360, 7, -2, a.planets, 90);
ok(pts.length > 5 && pts.every(p => isFinite(p.x) && isFinite(p.y)), 'trajectory preview finite');
const st = { upgrades: {} }; L.applyUpgrade(st, 'comet'); L.applyUpgrade(st, 'comet');
ok(st.upgrades.comet === 2, 'upgrades stack');
ok(L.levelCleared(5, 5) && !L.levelCleared(4, 5), 'clear check');
ok(L.levelFailed(0, 2, 5, false) && !L.levelFailed(0, 2, 5, true) && !L.levelFailed(1, 2, 5, false), 'fail check');

// full simulated flight terminates (no infinite orbit lock in preview horizon)
ok(L.previewPath(110, 360, 5, 0, a.planets, 400).length <= 134, 'preview bounded');

console.log(`\nALL ${n} TESTS PASS`);

// polished level gen: stars clear of planets, golden bonus, names
for (let lv = 1; lv <= 8; lv++) {
  const L2 = L.genLevel(lv);
  ok(L2.stars.every(s => L2.planets.every(p => Math.hypot(s.x-p.x, s.y-p.y) > p.r + 40)), 'lv'+lv+' stars clear of planets');
  ok(typeof L2.name === 'string' && L2.name.length > 2, 'lv'+lv+' has name '+L2.name);
}
ok(L.genLevel(3).stars.some(s => s.golden), 'golden star from level 2+');
console.log('EXTRA TESTS PASS');
for (let lv = 1; lv <= 10; lv++) {
  const g = L.genLevel(lv);
  let sep = true;
  for (let i = 0; i < g.planets.length; i++) for (let j = i + 1; j < g.planets.length; j++)
    if (Math.hypot(g.planets[i].x-g.planets[j].x, g.planets[i].y-g.planets[j].y) < g.planets[i].r+g.planets[j].r+60) sep = false;
  ok(sep, 'lv'+lv+' planets separated');
}
console.log('PLANET TESTS PASS');
