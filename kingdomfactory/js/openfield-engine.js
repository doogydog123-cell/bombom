/* Kingdom Factory v0.11 — Open-field RTS battle engine (no DOM).
 * - Seeded procedural terrain shared by 5 waves (W1-5, W6-10 ...), every 5th wave is HELL.
 * - Enemy fortress grows stage by stage on the same terrain.
 * - Flow-field pathing with "breach" costs: blocked fortresses are attacked at their weakest point.
 * - Ally: auto production, auto army AI + manual RTS orders. Enemy: simple, readable (lurable) AI.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OF = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = 32;
  const G = 0, ROAD = 1, FOREST = 2, SWAMP = 3, ROCK = 4, CLIFF = 5, WATER = 6, BRIDGE = 7;
  const TCOST = [1, 0.8, 1.6, 2.4, 0, 0, 0, 0.85];      // path cost (0 = impassable)
  const TSPEED = [1, 1.2, 0.7, 0.45, 0, 0, 0, 1.1];      // move speed multiplier
  const BLOCKSHOT = [0, 0, 0, 0, 1, 1, 0, 0];            // direct-fire blockers
  const THEMES = ['평원·삼림', '강·다리', '협곡·암석', '늪지·삼림'];
  const BASE_SEED = 1210;
  const SQ2 = Math.SQRT2;

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash() { let h = 2166136261; for (let i = 0; i < arguments.length; i++) { h ^= arguments[i] | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } return h >>> 0; }
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const groupOf = w => Math.floor((w - 1) / 5) + 1;
  const stageOf = w => (w - 1) % 5 + 1;

  /* ---------- Ally classes (mirrors v0.10 F[] / profiles[]) ---------- */
  // F: [building, name, interval, unlockWave, atk, hp, speed]
  const F = [['병영', '검사', 5, 1, 15, 100, 70], ['궁술 훈련소', '궁수', 8, 2, 19, 72, 66], ['암살자 길드', '쌍검사', 10, 8, 33, 94, 88], ['마법 연구소', '마법사', 12, 5, 40, 75, 58], ['전사의 전당', '도끼병', 15, 12, 58, 210, 51], ['화약 공방', '총병', 12, 20, 44, 94, 63], ['창술 훈련소', '창병', 10, 16, 36, 130, 64], ['폭약 제조소', '폭탄병', 18, 25, 72, 110, 54]];
  const PROFILES = [{ range: 28 }, { range: 145 }, { range: 25 }, { range: 130 }, { range: 34 }, { range: 160 }, { range: 47 }, { range: 120 }];
  const ALLY_KIND = [
    { type: 'melee', cd: 0.9, r: 9, siege: 1 },
    { type: 'arc', cd: 1.3, r: 8, siege: 0.45, proj: 'arrow' },
    { type: 'melee', cd: 0.55, r: 8, siege: 0.8 },
    { type: 'arc', cd: 1.7, r: 8, siege: 0.8, splash: 34, proj: 'orb' },
    { type: 'melee', cd: 1.25, r: 11, siege: 1.6 },
    { type: 'direct', cd: 1.4, r: 8, siege: 0.6, proj: 'bullet' },
    { type: 'melee', cd: 1.0, r: 9, siege: 1 },
    { type: 'arc', cd: 2.0, r: 9, siege: 2.6, splash: 40, proj: 'bomb' }];

  const SKILL_SPLASH = { 1: [95, 2], 3: [78, 3], 4: [65, 2], 6: [55, 2], 7: [92, 3] }; // classic special: extra hits around the target

  /* ---------- Enemy units / structures ---------- */
  const ENEMY = {
    goblin: { name: '고블린', hp: 60, atk: 7, range: 22, cd: 0.9, speed: 60, r: 9, type: 'melee' },
    brute: { name: '오우거', hp: 175, atk: 13, range: 26, cd: 1.3, speed: 46, r: 12, type: 'melee' },
    archer: { name: '적 궁수', hp: 48, atk: 8, range: 150, cd: 1.5, speed: 56, r: 8, type: 'arc', proj: 'arrow' },
    caster: { name: '주술사', hp: 55, atk: 11, range: 125, cd: 1.9, speed: 50, r: 8, type: 'arc', splash: 30, proj: 'orb' },
    healer: { name: '치유사', hp: 60, atk: 12, range: 110, cd: 2.0, speed: 52, r: 8, type: 'heal' },
    commander: { name: '적 지휘관', hp: 950, atk: 26, range: 32, cd: 1.1, speed: 50, r: 15, type: 'melee' }
  };
  const STRUCT = {
    hq: { name: '적 본진', hp: 5250, w: 3, h: 3, mat: 'stone' },
    allyhq: { name: '아군 본진', hp: 2200, w: 3, h: 3, mat: 'stone' },
    palisade: { name: '목책', hp: 400, w: 1, h: 1, mat: 'wood' },
    wall: { name: '석벽', hp: 2275, w: 1, h: 1, mat: 'stone' },
    bastion: { name: '요새 성벽(파괴 불가)', hp: 1, w: 1, h: 1, invul: true, mat: 'stone' },
    gate: { name: '성문', hp: 1680, w: 1, h: 1, mat: 'stone' },
    woodgate: { name: '목책 문', hp: 750, w: 1, h: 1, mat: 'wood' },
    tower: { name: '방어탑', hp: 1470, w: 1, h: 1, mat: 'stone', range: 205, atk: 11, cd: 1.35 },
    barracks: { name: '적 병영', hp: 1960, mat: 'wood', w: 2, h: 2, spawn: 'goblin', interval: 7 },
    warhall: { name: '오우거 막사', hp: 2170, mat: 'wood', w: 2, h: 2, spawn: 'brute', interval: 12 },
    range: { name: '궁술 훈련소', hp: 1680, mat: 'wood', w: 2, h: 2, spawn: 'archer', interval: 9 },
    shrine: { name: '주술 제단', hp: 1610, mat: 'wood', w: 2, h: 2, spawn: 'caster', alt: 'healer', interval: 11 }
  };
  const PRODUCTION = { barracks: 1, warhall: 1, range: 1, shrine: 1 };

  /* ---------- Noise ---------- */
  function makeNoise(r, cols, rows, scale) {
    const gw = Math.ceil(cols / scale) + 2, gh = Math.ceil(rows / scale) + 2, g = new Float32Array(gw * gh);
    for (let i = 0; i < g.length; i++) g[i] = r();
    return (x, y) => {
      const fx = x / scale, fy = y / scale, ix = fx | 0, iy = fy | 0;
      let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
      return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    };
  }

  /* ---------- Binary heap for Dijkstra ---------- */
  class Heap {
    constructor(n) { this.k = new Int32Array(n * 4 + 16); this.p = new Float64Array(n * 4 + 16); this.n = 0; }
    push(k, p) { if (this.n >= this.k.length) { const k2 = new Int32Array(this.k.length * 2), p2 = new Float64Array(this.k.length * 2); k2.set(this.k); p2.set(this.p); this.k = k2; this.p = p2; } let i = this.n++; while (i > 0) { const j = (i - 1) >> 1; if (this.p[j] <= p) break; this.k[i] = this.k[j]; this.p[i] = this.p[j]; i = j; } this.k[i] = k; this.p[i] = p; }
    pop() { const top = this.k[0]; this.n--; if (this.n > 0) { const k = this.k[this.n], p = this.p[this.n]; let i = 0; for (;;) { let l = 2 * i + 1; if (l >= this.n) break; if (l + 1 < this.n && this.p[l + 1] < this.p[l]) l++; if (this.p[l] >= p) break; this.k[i] = this.k[l]; this.p[i] = this.p[l]; i = l; } this.k[i] = k; this.p[i] = p; } return top; }
    topP() { return this.p[0]; }
  }
  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, SQ2], [1, -1, SQ2], [-1, 1, SQ2], [-1, -1, SQ2]];

  /* ======================================================================
   * TERRAIN (shared by the 5 waves of a group)
   * ==================================================================== */
  function genTerrain(group, baseSeed) {
    baseSeed = baseSeed == null ? BASE_SEED : baseSeed;
    for (let attempt = 0; attempt < 40; attempt++) {
      const m = tryTerrain(group, hash(baseSeed, group, attempt));
      if (m) { m.attempt = attempt; return m; }
    }
    throw new Error('terrain generation failed for group ' + group);
  }

  function tryTerrain(group, seed) {
    const r = mulberry(seed);
    const cols = Math.min(118, 60 + Math.min(group - 1, 29) * 2), rows = Math.round(cols * 0.72);
    const theme = group === 1 ? 0 : hash(seed, 7) % 4;
    const ter = new Uint8Array(cols * rows);
    const idx = (x, y) => y * cols + x;
    const inb = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
    // base positions: opposite corners
    const corner = (r() * 4) | 0;
    const ax = corner & 1 ? cols - 7 : 6, ay = corner & 2 ? 6 : rows - 7;
    const ex = corner & 1 ? 12 : cols - 13, ey = corner & 2 ? rows - 12 : 11;
    const ally = { x: ax + Math.round((r() - 0.5) * 2), y: ay + Math.round((r() - 0.5) * 2) };
    const enemy = { x: ex + Math.round((r() - 0.5) * 4), y: ey + Math.round((r() - 0.5) * 2) };
    const n1 = makeNoise(r, cols, rows, 6 + r() * 2), n2 = makeNoise(r, cols, rows, 4 + r() * 2), n3 = makeNoise(r, cols, rows, 8);
    const forestTh = theme === 0 || theme === 3 ? 0.62 : 0.72;
    const rockTh = theme === 2 ? 0.7 : 0.8;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let t = G;
      if (n1(x, y) > forestTh) t = FOREST;
      if (n2(x, y) > rockTh) t = ROCK;
      if (theme === 3 ? n3(x, y) > 0.64 : n3(x, y) > 0.84) t = t === ROCK ? ROCK : SWAMP;
      ter[idx(x, y)] = t;
    }
    // ridges (cliffs) with passes
    const stamp = (cx, cy, rad, t, onlyIf) => {
      const R = Math.ceil(rad);
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) if (inb(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) { if (!onlyIf || onlyIf(ter[idx(x, y)])) ter[idx(x, y)] = t; }
    };
    const walk = (vertical) => {
      const pts = []; let x, y, a;
      if (vertical) { x = cols * (0.3 + r() * 0.4); y = 0; a = Math.PI / 2; } else { x = 0; y = rows * (0.3 + r() * 0.4); a = 0; }
      for (let s = 0; s < 400; s++) {
        pts.push([Math.round(x), Math.round(y)]);
        a += (r() - 0.5) * 0.5; const base = vertical ? Math.PI / 2 : 0; a = base + clamp(a - base, -0.75, 0.75);
        x += Math.cos(a); y += Math.sin(a);
        if (!inb(Math.round(x), Math.round(y))) break;
      }
      return pts;
    };
    const ridgeCount = theme === 2 ? 2 : (group > 1 && r() < 0.5 ? 1 : 0);
    for (let k = 0; k < ridgeCount; k++) {
      const pts = walk(r() < 0.5);
      for (const [x, y] of pts) stamp(x, y, 1.3, CLIFF);
      const passes = 2 + ((r() * 2) | 0);
      for (let p = 0; p < passes; p++) { const [x, y] = pts[Math.floor((p + 0.3 + r() * 0.4) / passes * pts.length)]; stamp(x, y, 3.2, G, t => t === CLIFF); }
    }
    let river = null;
    if (theme === 1 || (group > 2 && r() < 0.25)) {
      river = walk(r() < 0.5);
      for (const [x, y] of river) stamp(x, y, 1.6, WATER, t => t !== CLIFF);
      const bridges = 2 + ((r() * 2) | 0);
      for (let b = 0; b < bridges; b++) { const [x, y] = river[Math.floor((b + 0.25 + r() * 0.5) / bridges * river.length)]; stamp(x, y, 2.6, BRIDGE, t => t === WATER); }
    }
    // clear bases
    stamp(ally.x, ally.y, 6, G);
    stamp(enemy.x, enemy.y, 11.5, G);
    // road (dijkstra)
    const roadCost = [1, 1, 2, 3, 7, 40, 12, 1];
    const dist = new Float64Array(cols * rows).fill(Infinity), prev = new Int32Array(cols * rows).fill(-1), heap = new Heap(cols * rows);
    const s0 = idx(ally.x, ally.y), g0 = idx(enemy.x, enemy.y);
    dist[s0] = 0; heap.push(s0, 0);
    while (heap.n) {
      const p = heap.topP(), i = heap.pop(); if (p > dist[i]) continue; if (i === g0) break;
      const x = i % cols, y = (i / cols) | 0;
      for (let k = 0; k < 4; k++) { const nx = x + N8[k][0], ny = y + N8[k][1]; if (!inb(nx, ny)) continue; const j = idx(nx, ny), nd = p + roadCost[ter[j]] + r() * 0.3; if (nd < dist[j]) { dist[j] = nd; prev[j] = i; heap.push(j, nd); } }
    }
    const road = [];
    for (let i = g0; i >= 0; i = prev[i]) road.push(i);
    road.reverse();
    for (const i of road) {
      const x = i % cols, y = (i / cols) | 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue;
        if (Math.max(Math.abs(nx - enemy.x), Math.abs(ny - enemy.y)) <= 9) continue; // fortress builds its own entrance
        const j = idx(nx, ny); ter[j] = ter[j] === WATER || ter[j] === BRIDGE ? BRIDGE : ROAD;
      }
    }
    // road entry direction at fortress
    let entry = road[road.length - 1];
    for (const i of road) { const x = i % cols, y = (i / cols) | 0; if (Math.max(Math.abs(x - enemy.x), Math.abs(y - enemy.y)) <= 10) { entry = i; break; } }
    const ent = { x: entry % cols, y: (entry / cols) | 0 };
    const map = { group, seed, cols, rows, theme, themeName: THEMES[theme], ter, ally, enemy, road: road.map(i => ({ x: i % cols, y: (i / cols) | 0 })), river: !!river, entry: ent };
    if (!validateTerrain(map)) return null;
    return map;
  }

  // big-unit (2x2) reachability from ally base to the ring around the fortress; must reach from >=3 octants
  function validateTerrain(map) {
    const { cols, rows, ter, ally, enemy } = map;
    const ok = (x, y) => x >= 0 && y >= 0 && x + 1 < cols && y + 1 < rows && TCOST[ter[y * cols + x]] && TCOST[ter[y * cols + x + 1]] && TCOST[ter[(y + 1) * cols + x]] && TCOST[ter[(y + 1) * cols + x + 1]];
    const seen = new Uint8Array(cols * rows), q = [ally.y * cols + ally.x]; seen[q[0]] = 1;
    let passable = 0;
    for (let i = 0; i < ter.length; i++) if (TCOST[ter[i]]) passable++;
    if (passable / ter.length < 0.55) return false;
    const oct = new Set();
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % cols, y = (i / cols) | 0;
      const cd = Math.max(Math.abs(x - enemy.x), Math.abs(y - enemy.y));
      if (cd === 10) oct.add(Math.floor((Math.atan2(y - enemy.y, x - enemy.x) + Math.PI) / (Math.PI / 4)) % 8);
      if (cd < 10) continue;
      for (let k = 0; k < 4; k++) { const nx = x + N8[k][0], ny = y + N8[k][1], j = ny * cols + nx; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[j] && ok(nx, ny)) { seen[j] = 1; q.push(j); } }
    }
    map.approachOctants = oct.size;
    return oct.size >= 3;
  }

  /* ======================================================================
   * FORTRESS PLAN (deterministic per group, elements carry minStage)
   * ==================================================================== */
  function planFortress(map) {
    const r = mulberry(hash(map.seed, 99));
    const { enemy: c, entry } = map;
    const items = [];
    const add = (kind, x, y, minStage, extra) => items.push(Object.assign({ kind, x, y, minStage }, extra || {}));
    // front direction (octant snapped to axis for gate placement)
    const fx = entry.x - c.x, fy = entry.y - c.y;
    const front = Math.abs(fx) > Math.abs(fy) ? [Math.sign(fx), 0] : [0, Math.sign(fy) || 1];
    const side1 = [-front[1], front[0]], side2 = [front[1], -front[0]], back = [-front[0], -front[1]];
    const ring = R => { const out = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.max(Math.abs(x), Math.abs(y)) === R) out.push([x, y]); return out; };
    const gateAt = (R, d, w) => { const s = new Set(), p = [-d[1], d[0]]; for (let k = -w; k <= w; k++) s.add((d[0] * R + p[0] * k) + ',' + (d[1] * R + p[1] * k)); return s; };
    // HQ
    add('hq', c.x - 1, c.y - 1, 1);
    // production slots (inside inner band)
    const slots = [[-4, -4], [3, -4], [-4, 3], [3, 3]];
    // order slots: first slot nearest to front
    slots.sort((a, b) => (b[0] * front[0] + b[1] * front[1]) - (a[0] * front[0] + a[1] * front[1]) + (r() - 0.5) * 0.1);
    add('barracks', c.x + slots[0][0], c.y + slots[0][1], 1);
    add('range', c.x + slots[1][0], c.y + slots[1][1], 2);
    add('shrine', c.x + slots[2][0], c.y + slots[2][1], 3);
    add('warhall', c.x + slots[3][0], c.y + slots[3][1], 4);
    // stage 1: short palisade screens in front of the camp
    for (let k = -2; k <= 2; k++) {
      if (k === 0) continue;
      const x = c.x + front[0] * 6 + side1[0] * k * 1, y = c.y + front[1] * 6 + side1[1] * k;
      add('palisade', x, y, 1, { maxStage: 2 });
    }
    // outer palisade ring R=8
    const R2 = 8, R1 = 5;
    const gFront2 = gateAt(R2, front, 1), gS1 = gateAt(R2, side1, 1), gS2 = gateAt(R2, side2, 1);
    for (const [x, y] of ring(R2)) {
      const key = x + ',' + y, dot = (x * front[0] + y * front[1]) / R2;
      if (gFront2.has(key)) { add('woodgate', c.x + x, c.y + y, 5); continue; }
      if (gS1.has(key)) { add('woodgate', c.x + x, c.y + y, 5); continue; }
      if (gS2.has(key)) { add('palisade', c.x + x, c.y + y, 5); continue; } // closed only in HELL
      add('palisade', c.x + x, c.y + y, dot > 0.3 ? 2 : 3);
    }
    // inner stone ring R=5
    const gF1 = gateAt(R1, front, 1), gA = gateAt(R1, side1, 1), gB = gateAt(R1, side2, 1), gBack = gateAt(R1, back, 1);
    for (const [x, y] of ring(R1)) {
      const key = x + ',' + y;
      if (gF1.has(key)) { add('gate', c.x + x, c.y + y, 4); continue; }
      if (gA.has(key)) { add('gate', c.x + x, c.y + y, 4); continue; }
      if (gB.has(key)) { add('wall', c.x + x, c.y + y, 4, { hellKind: 'gate' }); continue; }
      const corner = Math.abs(x) >= R1 - 1 && Math.abs(y) >= R1 - 1;
      const mid = Math.abs(x) <= 1 || Math.abs(y) <= 1;
      const bastion = corner || (!mid && !gBack.has(key) && ((Math.abs(x) + Math.abs(y)) % 3 === 0));
      add('wall', c.x + x, c.y + y, 4, bastion ? { hellKind: 'bastion' } : null);
    }
    // towers
    const towerAt = (d, R, off, st) => add('tower', c.x + d[0] * R + (d[0] ? 0 : off), c.y + d[1] * R + (d[1] ? 0 : off), st);
    towerAt(front, R2 - 1, 2, 2);
    towerAt(front, R2 - 1, -2, 3);
    towerAt(front, R1 - 1, 2, 4); towerAt(side1, R1 - 1, -2, 4);
    towerAt(side1, R2 - 1, 2, 5); towerAt(side2, R2 - 1, -2, 5); towerAt(back, R1 - 1, 0, 5);
    // traps (outside the outer ring, on approaches)
    const trapLine = (d, st, kind, n) => { for (let k = 0; k < n; k++) { const off = k - (n - 1) / 2; add(kind, c.x + d[0] * (R2 + 2 + (k % 2)) + (d[0] ? 0 : Math.round(off * 1.5)), c.y + d[1] * (R2 + 2 + (k % 2)) + (d[1] ? 0 : Math.round(off * 1.5)), st); } };
    trapLine(front, 3, 'spikes', 3); trapLine(side1, 4, 'spikes', 2); trapLine(front, 4, 'fire', 2);
    trapLine(side2, 5, 'spikes', 3); trapLine(side1, 5, 'fire', 2); trapLine(back, 5, 'spikes', 2);
    // guard posts
    const post = (type, ox, oy, st) => add('guard', c.x + ox + 0.5, c.y + oy + 0.5, st, { type });
    const fp = (d, s) => [front[0] * d + side1[0] * s, front[1] * d + side1[1] * s];
    [[3, -1], [3, 1], [4, 0], [2, 2]].forEach(([d, s]) => post('goblin', ...fp(d, s), 1));
    [[6, -2], [6, 2]].forEach(([d, s]) => post('archer', ...fp(d, s), 2));
    [[3, 3], [3, -3]].forEach(([d, s]) => post('brute', ...fp(d, s), 3)); post('healer', ...fp(2, 0), 3);
    [[7, -3], [7, 3], [6, 0]].forEach(([d, s]) => post('archer', ...fp(d, s), 4));
    [[4, -2], [4, 2], [-3, 3], [-3, -3], [0, 6], [0, -6]].forEach(([d, s], i) => post(i < 2 ? 'brute' : i < 4 ? 'goblin' : 'archer', ...fp(d, s), 5));
    post('healer', ...fp(1, 2), 5); post('caster', ...fp(1, -2), 5);
    post('commander', ...fp(2, 0), 5);
    const outposts = planOutposts(map, r, add);
    return { items, front, side1, side2, back, outposts };
  }

  /* ----- outposts: small forward camps on the approach routes (same sites for the whole 5-wave group) ----- */
  const OP_PROD = ['barracks', 'range', 'warhall', 'shrine'];
  function outpostStart(k, group) { return k === 0 ? 1 : k === 1 ? 2 : k === 2 ? (group >= 2 ? 3 : 4) : 5; }
  function outpostSites(map) {
    const { cols, rows, ter, ally, enemy, road } = map;
    const pass = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && TCOST[ter[y * cols + x]] > 0;
    const clear = (x, y, R) => { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const tx = x + i, ty = y + j; if (!pass(tx, ty)) return false; if (ter[ty * cols + tx] === BRIDGE) return false; } return true; };
    // reachable tiles from the ally base
    const seen = new Uint8Array(cols * rows), q = [ally.y * cols + ally.x]; seen[q[0]] = 1;
    for (let h = 0; h < q.length; h++) { const i = q[h], x = i % cols, y = (i / cols) | 0; for (let k = 0; k < 4; k++) { const nx = x + N8[k][0], ny = y + N8[k][1], j = ny * cols + nx; if (pass(nx, ny) && !seen[j]) { seen[j] = 1; q.push(j); } } }
    const cheb = (x, y) => Math.max(Math.abs(x - enemy.x), Math.abs(y - enemy.y));
    const okSite = (x, y) => seen[y * cols + x] && cheb(x, y) >= 14 && Math.hypot(x - ally.x, y - ally.y) >= 16 && clear(x, y, 3);
    const ang = (x, y) => Math.atan2(y - enemy.y, x - enemy.x);
    const sites = [];
    // 1) on the main road, about 60% of the way (toward the enemy) — the "front door" outpost
    for (const f of [0.62, 0.56, 0.68, 0.5, 0.74]) {
      const i = Math.floor(road.length * f), p = road[i]; if (!p) continue;
      let hit = null;
      for (let d = 0; d <= 3 && !hit; d++) for (let j = -d; j <= d && !hit; j++) for (let k = -d; k <= d && !hit; k++) if (okSite(p.x + k, p.y + j)) hit = { x: p.x + k, y: p.y + j };
      if (hit) { const b = road[Math.max(0, i - 4)]; sites.push({ x: hit.x, y: hit.y, fx: b.x - hit.x, fy: b.y - hit.y, road: true }); break; }
    }
    // 2) other approaches: reachable ring 14..21 around the fortress, spread by angle
    const cand = [];
    for (let y = 3; y < rows - 3; y++) for (let x = 3; x < cols - 3; x++) { const c = cheb(x, y); if (c < 14 || c > 21 || (x + y) % 2) continue; if (okSite(x, y)) cand.push({ x, y, a: ang(x, y), c }); }
    while (sites.length < 4 && cand.length) {
      let best = null, bs = -1;
      for (const c of cand) {
        let sep = Math.PI; for (const s of sites) { let d = Math.abs(c.a - ang(s.x, s.y)); if (d > Math.PI) d = Math.PI * 2 - d; sep = Math.min(sep, d); }
        const sc = sep - Math.abs(c.c - 16) * 0.03; if (sc > bs) { bs = sc; best = c; }
      }
      if (!best || (sites.length && bs < 0.75)) break;
      sites.push({ x: best.x, y: best.y, fx: best.x - enemy.x, fy: best.y - enemy.y });
    }
    return sites;
  }
  function planOutposts(map, r, add) {
    const sites = outpostSites(map), group = map.group, out = [];
    sites.forEach((st, k) => {
      const s0 = outpostStart(k, group);
      const f = Math.abs(st.fx) >= Math.abs(st.fy) ? [Math.sign(st.fx) || 1, 0] : [0, Math.sign(st.fy) || 1];
      const p = [-f[1], f[0]], at = (df, dp) => [st.x + f[0] * df + p[0] * dp, st.y + f[1] * df + p[1] * dp];
      const A = (kind, xy, minSt, extra) => add(kind, xy[0], xy[1], Math.max(s0, minSt), Object.assign({ op: k }, extra || {}));
      // production building behind the camp center (from stage 2)
      const pc = at(-1, 0); A(OP_PROD[k % 4], [pc[0] - (f[0] === 0 ? 1 : f[0] > 0 ? 1 : 0), pc[1] - (f[1] === 0 ? 1 : f[1] > 0 ? 1 : 0)], 2, { opProd: true });
      // towers
      A('tower', at(1, 2), 1); A('tower', at(1, -2), 3); A('tower', at(-3, 0), 5);
      // front barrier: palisade (st1-3) → stone wall + gate (st4+); ends stay open so the camp can be flanked
      for (let d = -3; d <= 3; d++) {
        if (d === 0) { A('gate', at(3, 0), 4); continue; }
        if (Math.abs(d) <= 2) A('palisade', at(3, d), 1, { maxStage: 3 });
        A('wall', at(3, d), 4);
      }
      // HELL traps on the approach
      for (let d = -1; d <= 1; d++) A('spikes', at(5, d * 2), 5);
      // guards
      const n0 = [0, 3, 4, 4 + (group >= 3 ? 1 : 0), 5, 6];
      const ring = [[1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [0, 2], [0, -2]];
      for (let st5 = 1; st5 <= 5; st5++) {
        const prev = st5 === 1 ? 0 : n0[st5 - 1], cur = n0[st5];
        for (let gi = prev; gi < cur; gi++) { const [a, b2] = ring[gi % ring.length]; const type = gi === 5 ? 'healer' : gi % 3 === 2 && st5 >= 3 ? 'brute' : gi % 2 ? 'archer' : 'goblin'; A('guard', at(a, b2).map(v => v + 0.5), st5, { type }); }
      }
      out.push({ k, x: st.x, y: st.y, f, start: s0, road: !!st.road });
    });
    return out;
  }

  /* ======================================================================
   * BATTLE
   * ==================================================================== */
  function defaultAllyPlan(wave, opts) {
    // standalone test growth: unlocks follow v0.10 unlock waves, stats follow a nominal growth curve
    opts = opts || {};
    const growth = Math.pow(1.16, wave - 1) * (opts.growth || 1);
    const classes = [];
    for (let i = 0; i < 8; i++) {
      if (!(opts.allUnlocked || wave >= F[i][3])) continue;
      classes.push({ idx: i, name: F[i][1], interval: F[i][2] * 0.7, atk: F[i][4] * growth, hp: F[i][5] * growth, speed: F[i][6], range: PROFILES[i].range });
    }
    return { classes, cap: Math.min(90, 8 + wave * 2 + (opts.capBonus || 0)), startUnits: 4 };
  }

  class Battle {
    constructor(wave, opts) {
      opts = opts || {};
      this.wave = wave; this.group = groupOf(wave); this.stage = stageOf(wave); this.hell = this.stage === 5;
      this.map = opts.terrain && opts.terrain.group === this.group ? opts.terrain : genTerrain(this.group, opts.seed);
      const m = this.map; this.cols = m.cols; this.rows = m.rows; this.W = m.cols * T; this.H = m.rows * T;
      this.ter = m.ter; // shared, read-only
      this.occ = new Int32Array(m.cols * m.rows).fill(-1);
      this.trap = new Uint8Array(m.cols * m.rows); // 1 spikes, 2 fire
      this.structs = []; this.units = []; this.proj = []; this.fx = []; this.events = []; this.fxq = []; // fxq: presentation events (drained by the UI for VFX/SFX)
      this.t = 0; this.nextId = 1; this.version = 1; this.fields = new Map();
      this.result = null; this.stats = { kills: 0, losses: 0, structs: 0, spawned: 0, enemySpawned: 0 };
      this.enemyMul = Math.pow(1.15, wave - 1) * (this.hell ? 1.35 : 1);
      this.hellK = Object.assign({ hp: 1.1, atk: 1.05, st: 0.85 }, opts.hellK || {});
      this.enemyHpMul = opts.enemyHp != null ? opts.enemyHp * (this.hell ? this.hellK.hp : 1) : this.enemyMul;
      this.enemyAtkMul = opts.enemyAtk != null ? opts.enemyAtk * (this.hell ? this.hellK.atk : 1) : this.enemyMul;
      this.structMul = (opts.structHp != null ? opts.structHp : Math.pow(1.12, this.group - 1)) * (1 + 0.12 * (this.stage - 1)) * (this.hell ? this.hellK.st : 1)
        * (this.group === 1 ? 0.55 : this.group === 2 ? 0.8 : 1); // OF-6 HP x3.5 eases in over the first two regions
      this.hooks = opts.hooks || {};
      this.pop = opts.enemyPop != null ? clamp(opts.enemyPop, 0.25, 1.6) : 1; // enemy population factor (scales with the player's army cap)
      this.ally = opts.allyPlan || defaultAllyPlan(wave, opts);
      this.prodTimers = this.ally.classes.map((c, k) => c.interval * (0.2 + 0.15 * k));
      this.prodCursor = 0;
      this.army = { state: 'gather', since: 0 };
      this.mode = opts.mode === 'manual' ? 'manual' : 'auto'; // new spawns: auto army or wait at the rally point
      this.hash = new Map(); this.alarms = []; this.fieldBudget = 3;
      this.build();
    }

    /* ---------- setup ---------- */
    build() {
      const m = this.map;
      this.allyHQ = this.addStruct('allyhq', m.ally.x - 1, m.ally.y - 1, 0);
      const plan = this.plan = planFortress(m);
      const st = this.stage;
      for (const it of plan.items) {
        if (st < it.minStage || (it.maxStage && st > it.maxStage)) continue;
        if (it.kind === 'guard') continue;
        if (it.kind === 'spikes' || it.kind === 'fire') { this.placeTrap(it.x, it.y, it.kind === 'spikes' ? 1 : 2); continue; }
        let kind = it.kind;
        if (this.hell && it.hellKind) kind = it.hellKind;
        if (!this.canPlace(kind, it.x, it.y)) continue;
        const s = this.addStruct(kind, it.x, it.y, 1);
        if (kind === 'hq') this.enemyHQ = s;
        if (it.op != null) { s.op = it.op; const o = plan.outposts[it.op]; if (o) s.face = o.f; }
      }
      // outposts active this stage (forward camps on the approaches)
      this.outposts = (plan.outposts || []).filter(o => st >= o.start).map(o => ({ k: o.k, x: o.x, y: o.y, cx: (o.x + 0.5) * T, cy: (o.y + 0.5) * T, f: o.f, road: o.road, captured: false }));
      for (const o of this.outposts) {
        const gs = plan.items.filter(it => it.kind === 'guard' && it.op === o.k && st >= it.minStage);
        const keep = Math.max(2, Math.ceil(gs.length * Math.min(1, this.pop))) + Math.min(3, Math.floor((this.group - 1) / 3));
        for (let gi = 0; gi < keep; gi++) {
          const it = gs[gi % gs.length], j = Math.floor(gi / gs.length);
          const u = this.spawnEnemy(it.type, (it.x + j * 0.4) * T, (it.y + j * 0.4) * T, null);
          if (u) { u.mode = 'guard'; u.post = { x: u.x, y: u.y }; u.op = o.k; }
        }
      }
      const guards = plan.items.filter(it => it.kind === 'guard' && it.op == null && st >= it.minStage);
      const keep = Math.max(2, Math.ceil(guards.length * Math.min(1, this.pop)));
      guards.forEach((it, k) => { if (k >= keep && it.type !== 'commander') it.skip = true; else it.skip = false; });
      for (const it of guards) {
        if (it.skip) continue;
        const u = this.spawnEnemy(it.type, it.x * T, it.y * T, null);
        if (u) { u.mode = 'guard'; u.post = { x: u.x, y: u.y }; if (it.type === 'commander') this.commander = u; }
      }
      // extra guards scale with group
      const extra = Math.round((Math.min(12, Math.floor((this.group - 1) / 2)) + (this.hell ? 2 : 0)) * this.pop + (this.pop > 1 ? (this.pop - 1) * guards.length : 0));
      for (let k = 0; k < extra; k++) {
        const a = k / Math.max(1, extra) * Math.PI * 2, rad = 3 * T;
        const u = this.spawnEnemy(['goblin', 'archer', 'brute'][k % 3], (m.enemy.x + 0.5) * T + Math.cos(a) * rad, (m.enemy.y + 0.5) * T + Math.sin(a) * rad, null);
        if (u) { u.mode = 'guard'; u.post = { x: u.x, y: u.y }; }
      }
      for (let k = 0; k < (this.ally.startUnits || 0); k++) this.produceAlly(true);
      // staging point for the auto army (along the road, ~35%)
      const rd = m.road; const sp = rd[Math.floor(rd.length * 0.35)] || m.ally;
      this.staging = { x: (sp.x + 0.5) * T, y: (sp.y + 0.5) * T };
      const rp = rd[Math.min(rd.length - 1, 7)] || m.ally;
      this.rally = { x: (rp.x + 0.5) * T, y: (rp.y + 0.5) * T };
    }
    canPlace(kind, x, y) {
      const d = STRUCT[kind];
      for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) { const tx = x + i, ty = y + j; if (tx < 0 || ty < 0 || tx >= this.cols || ty >= this.rows) return false; const k = ty * this.cols + tx; if (this.occ[k] >= 0 || !TCOST[this.ter[k]]) return false; }
      return true;
    }
    addStruct(kind, x, y, team) {
      const d = STRUCT[kind];
      const hpMul = team === 1 ? this.structMul : 1;
      const s = { id: this.nextId++, kind, name: d.name, x, y, w: d.w, h: d.h, team, hp: d.hp * hpMul, maxHp: d.hp * hpMul, invul: !!d.invul, dead: false, cd: 0, timer: 0, flash: 0 };
      s.cx = (x + d.w / 2) * T; s.cy = (y + d.h / 2) * T;
      if (d.spawn) { s.timer = d.interval * (0.5 + Math.random() * 0.3); s.alive = 0; }
      this.structs.push(s);
      for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) this.occ[(y + j) * this.cols + x + i] = this.structs.length - 1;
      return s;
    }
    placeTrap(x, y, k) { if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return; const i = y * this.cols + x; if (TCOST[this.ter[i]] && this.occ[i] < 0) this.trap[i] = k; }

    /* ---------- units ---------- */
    newUnit(o) { const u = Object.assign({ id: this.nextId++, dead: false, cd: Math.random() * 0.5, target: null, order: null, think: Math.random() * 0.25, stuck: 0, vx: 0, vy: 0, face: 1, anim: Math.random(), hitFlash: 0, spikeCd: 0, ignore: null, mode: 'auto' }, o); this.units.push(u); return u; }
    spawnEnemy(type, x, y, home) {
      const d = ENEMY[type], m = this.enemyHpMul, ma = this.enemyAtkMul;
      const p = this.freeSpot(x, y, d.r, 1);
      if (!p) return null;
      this.stats.enemySpawned++;
      return this.newUnit({ team: 1, kind: type, name: d.name, x: p.x, y: p.y, r: d.r, hp: d.hp * m, maxHp: d.hp * m, atk: d.atk * ma, range: d.range, cdMax: d.cd, speed: d.speed, type: d.type, splash: d.splash || 0, proj: d.proj, home, mode: 'guard', post: { x: p.x, y: p.y } });
    }
    produceAlly(instant) {
      const cls = this.ally.classes; if (!cls.length) return false;
      if (this.aliveAllies() >= this.ally.cap) return false;
      const c = cls[this.prodCursor % cls.length]; this.prodCursor++;
      return this.spawnAlly(c);
    }
    spawnAlly(c) {
      const hq = this.allyHQ, k = ALLY_KIND[c.idx];
      const ang = Math.atan2(this.map.enemy.y - this.map.ally.y, this.map.enemy.x - this.map.ally.x);
      const p = this.freeSpot(hq.cx + Math.cos(ang) * 64, hq.cy + Math.sin(ang) * 64, k.r, 0);
      if (!p) return false;
      this.stats.spawned++;
      const manual = this.mode === 'manual' && this.rally;
      return this.newUnit({ team: 0, kind: c.idx, cls: c.idx, name: c.name, x: p.x, y: p.y, r: k.r, hp: c.hp, maxHp: c.hp, atk: c.atk, armor: c.armor || 0, haste: c.haste || 1, range: c.range, cdMax: k.cd, speed: c.speed, type: k.type, splash: k.splash || 0, siege: k.siege, proj: k.proj, skillLv: c.skill || 0, special: c.special || 0, joined: this.army.state !== 'push', order: manual ? { type: 'idle', x: this.rally.x + (Math.random() - 0.5) * 60, y: this.rally.y + (Math.random() - 0.5) * 60 } : { type: 'auto' } });
    }
    aliveAllies() { let n = 0; for (const u of this.units) if (!u.dead && u.team === 0) n++; return n; }
    freeSpot(x, y, r, team) {
      for (let ring = 0; ring < 10; ring++) {
        const n = ring === 0 ? 1 : ring * 8;
        for (let k = 0; k < n; k++) {
          const a = k / n * Math.PI * 2 + ring, px = x + Math.cos(a) * ring * 16, py = y + Math.sin(a) * ring * 16;
          if (this.circleFree(px, py, r) && !this.unitAt(px, py, r)) return { x: px, y: py };
        }
      }
      return null;
    }
    unitAt(x, y, r) { for (const u of this.units) if (!u.dead && (u.x - x) ** 2 + (u.y - y) ** 2 < (u.r + r) ** 2) return u; return null; }

    /* ---------- tile helpers ---------- */
    passFor(s, team) { return s.team === team && (s.kind === 'gate' || s.kind === 'woodgate'); } // own gates open for own troops
    tileBlocked(tx, ty, team) {
      if (tx < 0 || ty < 0 || tx >= this.cols || ty >= this.rows) return true;
      const i = ty * this.cols + tx; if (!TCOST[this.ter[i]]) return true;
      const si = this.occ[i]; if (si < 0) return false;
      return !(team != null && this.passFor(this.structs[si], team));
    }
    lineWalk(x0, y0, x1, y1, team) { // straight walkable segment (no terrain/structure block) for melee reachability
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 14);
      for (let k = 1; k < n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (this.tileBlocked((x / T) | 0, (y / T) | 0, team)) return false; }
      return true;
    }
    circleFree(x, y, r, team) {
      if (x < r || y < r || x > this.W - r || y > this.H - r) return false;
      const x0 = Math.floor((x - r) / T), x1 = Math.floor((x + r) / T), y0 = Math.floor((y - r) / T), y1 = Math.floor((y + r) / T);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        if (!this.tileBlocked(tx, ty, team)) continue;
        const nx = clamp(x, tx * T, tx * T + T), ny = clamp(y, ty * T, ty * T + T);
        if ((x - nx) ** 2 + (y - ny) ** 2 < r * r - 0.01) return false;
      }
      return true;
    }
    lineClear(x0, y0, x1, y1) { // direct fire: rock/cliff + walls block
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 12);
      for (let k = 1; k < n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, tx = (x / T) | 0, ty = (y / T) | 0, i = ty * this.cols + tx;
        if (BLOCKSHOT[this.ter[i]]) return false;
        const si = this.occ[i]; if (si >= 0) { const s = this.structs[si]; if (s.kind !== 'tower' && s.w === 1) return false; }
      }
      return true;
    }
    structAt(tx, ty) { if (tx < 0 || ty < 0 || tx >= this.cols || ty >= this.rows) return null; const si = this.occ[ty * this.cols + tx]; return si >= 0 ? this.structs[si] : null; }

    /* ---------- flow fields ---------- */
    // goals: array of tile indices. team: path-finding team. Hostile destructible structures cost a breach penalty.
    field(team, key, goalFn) {
      const fk = team + ':' + key;
      let f = this.fields.get(fk);
      if (f && f.version === this.version) return f;
      const goals = goalFn();
      if (!goals || !goals.length) return null;
      const n = this.cols * this.rows, dist = new Float64Array(n).fill(Infinity), heap = new Heap(n);
      for (const g of goals) { dist[g] = 0; heap.push(g, 0); }
      const cols = this.cols, rows = this.rows, ter = this.ter, occ = this.occ, structs = this.structs, trap = this.trap;
      const cost = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        let c = TCOST[ter[i]];
        if (!c) { cost[i] = 0; continue; }
        const si = occ[i];
        if (si >= 0) { const s = structs[si]; if (this.passFor(s, team)) { /* own gate: open */ } else if (s.team === team || s.invul) { cost[i] = 0; continue; } else c = 3 + s.hp / (s.team === 1 ? this.structMul : 1) / (s.w > 1 ? 1400 : 385); } // breach cost on the base HP scale (stable routing at any wave)
        if (team === 0 && trap[i]) c += trap[i] === 2 ? 5 : 3.5;
        cost[i] = c;
      }
      while (heap.n) {
        const p = heap.topP(), i = heap.pop(); if (p > dist[i]) continue;
        const x = i % cols, y = (i / cols) | 0;
        // cost of entering i from neighbor j is cost[i] (reverse search: we store cost to reach goal)
        const ci = cost[i] || 1;
        for (let k = 0; k < 8; k++) {
          const nx = x + N8[k][0], ny = y + N8[k][1]; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const j = ny * cols + nx; if (!cost[j]) continue;
          if (k >= 4 && (!cost[y * cols + nx] || !cost[ny * cols + x])) continue; // no corner cutting
          const nd = p + N8[k][2] * (cost[j] + ci) * 0.5;
          if (nd < dist[j] - 1e-6) { dist[j] = nd; heap.push(j, nd); }
        }
      }
      f = { version: this.version, dist, goals: new Set(goals) };
      this.fields.set(fk, f);
      if (this.fields.size > 60) { for (const [k, v] of this.fields) { if (v.version !== this.version || this.fields.size > 60) this.fields.delete(k); if (this.fields.size <= 40) break; } }
      return f;
    }
    structGoals(s) { // passable tiles adjacent to a structure footprint
      const out = [];
      for (let y = s.y - 1; y <= s.y + s.h; y++) for (let x = s.x - 1; x <= s.x + s.w; x++) {
        if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) continue;
        if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) continue;
        const i = y * this.cols + x; if (TCOST[this.ter[i]] && this.occ[i] < 0) out.push(i);
      }
      return out;
    }
    pointGoals(px, py) {
      let tx = clamp((px / T) | 0, 0, this.cols - 1), ty = clamp((py / T) | 0, 0, this.rows - 1);
      if (!this.tileBlocked(tx, ty)) return [ty * this.cols + tx];
      for (let rad = 1; rad < 8; rad++) for (let y = ty - rad; y <= ty + rad; y++) for (let x = tx - rad; x <= tx + rad; x++) if (!this.tileBlocked(x, y)) return [y * this.cols + x];
      return null;
    }
    // next waypoint along a field: returns {x,y} or {breach:struct} or null (arrived / no path)
    flowStep(u, f) {
      const tx = (u.x / T) | 0, ty = (u.y / T) | 0, cols = this.cols, i = ty * cols + tx;
      if (f.goals.has(i)) return null;
      let best = -1, bd = f.dist[i];
      if (!isFinite(bd)) bd = Infinity;
      for (let k = 0; k < 8; k++) {
        const nx = tx + N8[k][0], ny = ty + N8[k][1]; if (nx < 0 || ny < 0 || nx >= cols || ny >= this.rows) continue;
        const j = ny * cols + nx, d = f.dist[j];
        if (k >= 4 && (this.tileBlocked(nx, ty, u.team) || this.tileBlocked(tx, ny, u.team))) {
          // diagonal into blocked corner: allow only if both sides are free
          continue;
        }
        if (d < bd - 1e-4) { bd = d; best = j; }
      }
      if (best < 0) return null;
      const bx = best % cols, by = (best / cols) | 0, s = this.structAt(bx, by);
      if (s && !this.passFor(s, u.team)) return { breach: s };
      // look one tile further to smooth movement
      return { x: (bx + 0.5) * T, y: (by + 0.5) * T };
    }

    /* ---------- spatial hash ---------- */
    rebuildHash() {
      const h = this.hash; h.clear();
      for (const u of this.units) { if (u.dead) continue; const k = ((u.x / 64) | 0) + ((u.y / 64) | 0) * 1024; let a = h.get(k); if (!a) h.set(k, a = []); a.push(u); }
    }
    near(x, y, r, fn) {
      const x0 = ((x - r) / 64) | 0, x1 = ((x + r) / 64) | 0, y0 = ((y - r) / 64) | 0, y1 = ((y + r) / 64) | 0;
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) { const a = this.hash.get(gx + gy * 1024); if (a) for (const u of a) fn(u); }
    }
    nearestEnemy(u, r, filter) {
      let best = null, bd = r * r;
      this.near(u.x, u.y, r, v => {
        if (v.dead || v.team === u.team) return; if (u.ignore && u.ignore.id === v.id && u.ignore.until > this.t) return;
        const d = (v.x - u.x) ** 2 + (v.y - u.y) ** 2;
        if (d < bd && (!filter || filter(v))) { bd = d; best = v; }
      });
      return best;
    }

    /* ---------- geometry ---------- */
    distTo(u, t) {
      if (t.w) { const nx = clamp(u.x, t.x * T, (t.x + t.w) * T), ny = clamp(u.y, t.y * T, (t.y + t.h) * T); return Math.hypot(u.x - nx, u.y - ny); }
      return Math.hypot(u.x - t.x, u.y - t.y) - t.r;
    }
    inRange(u, t) { return this.distTo(u, t) <= u.range + u.r * 0.5 + (u.type === 'melee' ? 4 : 0); }
    alive(t) { return t && !t.dead; }

    /* ---------- orders (manual RTS) ---------- */
    order(units, cmd) {
      units = units.filter(u => !u.dead && u.team === 0);
      if (!units.length) return;
      if (cmd.type === 'auto') { for (const u of units) { u.order = { type: 'auto' }; u.target = null; } return; }
      if (cmd.type === 'hold') { for (const u of units) { u.order = { type: 'hold', x: u.x, y: u.y }; u.target = null; } return; }
      if (cmd.type === 'attack') { for (const u of units) { u.order = { type: 'attack', target: cmd.target }; u.target = cmd.target; } return; }
      // move / amove with formation slots around point
      const key = 'p' + (this.nextId++);
      const goals = this.pointGoals(cmd.x, cmd.y); if (!goals) return;
      const gx = (goals[0] % this.cols + 0.5) * T, gy = (((goals[0] / this.cols) | 0) + 0.5) * T;
      const n = units.length, spacing = 22;
      let k = 0;
      const sorted = units.slice().sort((a, b) => a.range - b.range); // melee in front (first slots nearest)
      for (let ring = 0, placed = 0; placed < n && ring < 20; ring++) {
        const cnt = ring === 0 ? 1 : ring * 6;
        for (let s = 0; s < cnt && placed < n; s++) {
          const a = s / cnt * Math.PI * 2, sx = gx + Math.cos(a) * ring * spacing, sy = gy + Math.sin(a) * ring * spacing;
          const u = sorted[placed++];
          u.order = { type: cmd.type, x: sx, y: sy, key, gx, gy, goals };
          u.target = null; u.stuck = 0;
          k++;
        }
      }
    }

    /* ---------- main step ---------- */
    step(dt) {
      if (this.result) return;
      this.t += dt; this.fieldBudget = 3;
      if (this.alarms.length) this.alarms = this.alarms.filter(a => a.until > this.t && !a.s.dead);
      this.rebuildHash();
      this.produce(dt);
      for (const u of this.units) if (!u.dead) this.updateUnit(u, dt);
      this.updateTowers(dt);
      this.updateProjectiles(dt);
      this.updateTraps(dt);
      this.updateArmy();
      for (const f of this.fx) f.t += dt;
      if (this.fxq.length > 400) this.fxq.splice(0, this.fxq.length - 200); // nobody draining (headless sims)
      if (this.fx.length) this.fx = this.fx.filter(f => f.t < f.life);
      for (const s of this.structs) if (s.flash > 0) s.flash -= dt;
      if (this.units.length > 400 || (this.t % 2 < dt)) this.units = this.units.filter(u => !u.dead || u.deadT < 1.2);
      for (const u of this.units) if (u.dead) u.deadT = (u.deadT || 0) + dt;
      if (this.outposts && this.outposts.length && (this.opAt = (this.opAt || 0) + dt) > 0.5) { this.opAt = 0; this.checkOutposts(); }
      this.checkEnd();
    }

    produce(dt) {
      // ally
      const cls = this.ally.classes;
      if (this.aliveAllies() < this.ally.cap) {
        for (let k = 0; k < cls.length; k++) {
          this.prodTimers[k] -= dt;
          if (this.prodTimers[k] <= 0 && this.aliveAllies() < this.ally.cap) { if (this.spawnAlly(cls[k])) this.prodTimers[k] = cls[k].interval; else this.prodTimers[k] = 0.5; }
        }
      }
      // enemy production buildings
      if (!this.enemyHQ || this.enemyHQ.dead) return;
      const capPer = Math.max(1, Math.round((1 + this.stage * 0.5 + Math.floor(this.group / 3) + (this.hell ? 1 : 0)) * this.pop));
      this.prodCap = capPer;
      for (const s of this.structs) {
        if (s.dead || s.team !== 1 || !PRODUCTION[s.kind]) continue;
        const d = STRUCT[s.kind];
        s.timer -= dt;
        if (s.timer > 0) continue;
        s.timer = d.interval / (1 + 0.08 * (this.stage - 1)) / (this.hell ? 1.3 : 1) / Math.max(0.5, Math.min(1.3, this.pop));
        const cap = s.op != null ? Math.max(1, Math.round(capPer * 0.5)) : capPer; s.cap = cap;
        if (s.alive >= cap) continue;
        let type = d.spawn; if (d.alt && (s.spawnCount = (s.spawnCount || 0) + 1) % 3 === 0) type = d.alt;
        const front = s.face || this.plan.front;
        const u = this.spawnEnemy(type, s.cx + front[0] * 40, s.cy + front[1] * 40, s.id);
        if (u) { s.alive++; u.mode = 'rally'; u.post = { x: u.x, y: u.y }; u.home = s; }
      }
    }

    updateArmy() { // auto army gather → push cycle
      const a = this.army;
      let auto = 0;
      for (const u of this.units) if (!u.dead && u.team === 0 && u.order && u.order.type === 'auto') auto++;
      const th = Math.min(this.ally.cap, Math.max(4, Math.floor(this.ally.cap * 0.75)));
      const allAlive = this.aliveAllies();
      if (a.state === 'gather' && (auto >= th || (allAlive >= this.ally.cap && auto >= Math.max(3, th * 0.6)))) {
        a.state = 'push'; a.since = this.t;
        for (const u of this.units) if (!u.dead && u.team === 0) u.joined = true;
      } else if (a.state === 'push' && auto < Math.max(2, Math.ceil(th * 0.5)) && this.enemyHQ && !this.enemyHQ.dead) {
        a.state = 'gather'; a.since = this.t; a.retreats = (a.retreats || 0) + 1; // regroup instead of feeding units one by one
        for (const u of this.units) if (!u.dead && u.team === 0 && u.order && u.order.type === 'auto') { u.retreatUntil = this.t + 7; u.target = null; }
      }
      if (a.state === 'push') { // reinforcements wait at the staging point and move up in groups of 3+
        let waiting = 0; for (const u of this.units) if (!u.dead && u.team === 0 && !u.joined && u.order && u.order.type === 'auto' && Math.hypot(u.x - this.staging.x, u.y - this.staging.y) < 110) waiting++;
        if (waiting >= 3 || (waiting > 0 && this.t - (a.batchAt || 0) > 25)) { a.batchAt = this.t; for (const u of this.units) if (!u.dead && u.team === 0 && !u.joined && Math.hypot(u.x - this.staging.x, u.y - this.staging.y) < 110) u.joined = true; }
      }
      a.auto = auto; a.threshold = th;
    }

    /* ---------- unit AI + movement ---------- */
    updateUnit(u, dt) {
      u.cd -= dt; u.hitFlash -= dt; u.spikeCd -= dt; u.anim += dt;
      u.think -= dt;
      if (u.think <= 0) { u.think = 0.25; if (u.team === 0) this.thinkAlly(u); else this.thinkEnemy(u); }
      // healing units
      if (u.type === 'heal') { this.healerAct(u, dt); }
      let goal = null; // {x,y} steer target
      const t = u.target;
      if (t && !this.alive(t)) u.target = null;
      if (u.target && u.type !== 'heal') {
        if (this.inRange(u, u.target) && (u.type !== 'direct' || this.lineClear(u.x, u.y, this.tx(u.target), this.ty(u.target)))) {
          this.attack(u, u.target); goal = null; u.moving = false;
        } else if (u.order && u.order.type === 'hold') { u.target = null; }
        else goal = this.chaseGoal(u, u.target);
      }
      if (!u.target && u.nav) goal = u.nav;
      this.move(u, goal, dt);
    }
    tx(t) { return t.w ? t.cx : t.x; }
    ty(t) { return t.w ? t.cy : t.y; }
    chaseGoal(u, t) {
      // structures: use field to its goal tiles; units: direct steer (with stuck fallback)
      if (t.w) {
        const f = this.field(u.team, 's' + t.id, () => this.structGoals(t));
        if (!f) return { x: t.cx, y: t.cy };
        const st = this.flowStep(u, f);
        if (!st) return { x: t.cx, y: t.cy };
        if (st.breach) { if (st.breach !== t && !st.breach.invul) u.target = st.breach; return null; }
        return st;
      }
      if (this.lineWalk(u.x, u.y, t.x, t.y, u.team) || Math.hypot(t.x - u.x, t.y - u.y) < 40) return { x: t.x, y: t.y };
      const tt = ((t.y / T / 2) | 0) * 1000 + ((t.x / T / 2) | 0), key = 'c' + tt;
      let f = this.fields.get(u.team + ':' + key);
      if (!f || f.version !== this.version) { if (this.fieldBudget <= 0) return { x: t.x, y: t.y }; this.fieldBudget--; f = this.field(u.team, key, () => this.pointGoals(t.x, t.y)); }
      const st = f && this.flowStep(u, f);
      if (!st) return { x: t.x, y: t.y };
      if (st.breach) { const s = st.breach; if (!s.invul && s.team !== u.team) { u.breachFor = t; u.target = s; } return null; }
      return st;
    }

    thinkAlly(u) {
      const o = u.order || (u.order = { type: 'auto' });
      u.nav = null;
      const acquire = (r) => this.nearestEnemy(u, r, v => u.type === 'melee' ? this.lineWalk(u.x, u.y, v.x, v.y, 0) : (u.type !== 'direct' || this.lineClear(u.x, u.y, v.x, v.y)));
      if (o.type === 'hold') { const e = acquire(u.range + u.r + 6); u.target = e; return; }
      if (o.type === 'attack') { if (!this.alive(o.target)) { u.order = { type: 'idle', x: u.x, y: u.y }; u.target = null; } else if (!(u.target && u.target.w && u.target !== o.target && this.alive(u.target) && u.breachFor === o.target)) u.target = o.target; return; }
      if (o.type === 'move') { u.target = null; if (this.navTo(u, o)) { u.order = { type: 'idle', x: u.x, y: u.y }; } return; }
      if (o.type === 'amove') { // attack-move: units → towers → production/HQ/gates on the way and around the destination
        if (u.target && u.target.team === 1 && !u.target.w && this.alive(u.target) && this.distTo(u, u.target) < 230) return;
        const e = acquire(o.arrived ? 220 : 170); if (e) { u.target = e; return; }
        if (u.target && u.target.w && this.alive(u.target)) return; // breaching / hitting a building
        const r = o.arrived ? 240 : Math.max(170, u.range + 50);
        const tw = this.nearStruct(u, r, s => s.kind === 'tower'); if (tw) { u.target = tw; return; }
        const bd = this.nearStruct(u, r, s => PRODUCTION[s.kind] || s.kind === 'hq' || s.kind === 'gate' || s.kind === 'woodgate'); if (bd) { u.target = bd; return; }
        u.target = null;
        if (o.arrived) { u.order = { type: 'idle', x: u.x, y: u.y }; return; }
        if (this.navTo(u, o)) o.arrived = true;
        return;
      }
      if (o.type === 'idle') {
        const e = acquire(150);
        if (e && Math.hypot(e.x - o.x, e.y - o.y) < 260) { u.target = e; return; }
        u.target = null;
        if (Math.hypot(u.x - o.x, u.y - o.y) > 24) u.nav = { x: o.x, y: o.y };
        return;
      }
      // auto
      this.autoAlly(u, acquire);
    }
    navTo(u, o) { // returns true when arrived
      const dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy);
      if (d < 10) return true;
      const near = Math.hypot(o.gx - u.x, o.gy - u.y) < 2.2 * T;
      if (near) { u.nav = { x: o.x, y: o.y }; return false; }
      const f = this.field(0, o.key, () => o.goals);
      if (!f) { u.nav = { x: o.x, y: o.y }; return false; }
      const st = this.flowStep(u, f);
      if (!st) { u.nav = { x: o.x, y: o.y }; return false; }
      if (st.breach) { if (!st.breach.invul && st.breach.team === 1) u.target = st.breach; return false; }
      u.nav = st; return false;
    }
    autoAlly(u, acquire) {
      const hq = this.allyHQ;
      if (u.retreatUntil > this.t) { // falling back to regroup: only fight what is on top of us
        const close = this.nearestEnemy(u, 55); if (close) { u.target = close; return; }
        u.target = null; const s = this.staging; const f = this.field(0, 'stage' + Math.round(s.x) + '_' + Math.round(s.y), () => this.pointGoals(s.x, s.y)); const st = f && this.flowStep(u, f); u.nav = st && !st.breach ? st : { x: s.x, y: s.y }; return;
      }
      if (u.target && u.target.team === 1 && !u.target.w && this.alive(u.target) && this.distTo(u, u.target) < 240) return;
      if (u.cls === 7 && this.enemyHQ && !this.enemyHQ.dead) { // bombers: siege first
        const sg = this.nearStruct(u, 230, s => s.kind === 'tower' || s.kind === 'gate' || s.kind === 'woodgate' || PRODUCTION[s.kind]);
        if (sg) { u.target = sg; return; }
      }
      const e = acquire(175);
      if (e) { u.target = e; return; }
      { const tw = this.nearStruct(u, u.type === 'melee' ? 200 : u.range + 70, s => s.kind === 'tower'); if (tw && this.enemyHQ && !this.enemyHQ.dead) { u.target = tw; return; } }
      let threat = null;
      this.near(hq.cx, hq.cy, 300, v => { if (!v.dead && v.team === 1) threat = v; });
      if (threat && Math.hypot(u.x - hq.cx, u.y - hq.cy) < 900) { u.target = threat; return; }
      if (u.target && u.target.w && this.alive(u.target)) return;
      u.target = null;
      const eh = this.enemyHQ;
      if (!eh || eh.dead) { // mop-up: go after remaining enemies
        const rem = this.closestEnemyAnywhere(u);
        if (rem) { if (Math.hypot(rem.x - u.x, rem.y - u.y) < 300) { u.target = rem; return; } const k = 'm' + ((rem.x / T) | 0) + '_' + ((rem.y / T) | 0); const f = this.field(0, k, () => this.pointGoals(rem.x, rem.y)); const st = f && this.flowStep(u, f); if (st && st.breach) { if (!st.breach.invul) u.target = st.breach; } else u.nav = st || { x: rem.x, y: rem.y }; }
        return;
      }
      if (this.army.state === 'gather' || (this.army.state === 'push' && !u.joined)) {
        const s = this.staging;
        if (Math.hypot(u.x - s.x, u.y - s.y) > 70) { const f = this.field(0, 'stage' + Math.round(s.x) + '_' + Math.round(s.y), () => this.pointGoals(s.x, s.y)); const st = f && this.flowStep(u, f); u.nav = st && !st.breach ? st : { x: s.x, y: s.y }; if (st && st.breach && !st.breach.invul && st.breach.team === 1) u.target = st.breach; }
        return;
      }
      // push: nearby towers / production first (if close), else the HQ via breach field
      let soft = null, sd = 150;
      for (const s of this.structs) { if (s.dead || s.team !== 1 || !(s.kind === 'tower' || PRODUCTION[s.kind])) continue; const d = this.distTo(u, s); if (d < sd) { sd = d; soft = s; } }
      if (soft) { u.target = soft; return; }
      const f = this.field(0, 'hq', () => this.structGoals(eh));
      const st = f && this.flowStep(u, f);
      if (!st) { u.target = eh; return; }
      if (st.breach) { if (!st.breach.invul && st.breach.team === 1) u.target = st.breach; else u.target = eh; return; }
      u.nav = st;
    }
    nearStruct(u, r, fn) { let best = null, bd = r; for (const s of this.structs) { if (s.dead || s.team === u.team || s.invul || !fn(s)) continue; const d = this.distTo(u, s); if (d < bd) { bd = d; best = s; } } return best; }
    closestEnemyAnywhere(u) { let b = null, bd = Infinity; for (const v of this.units) { if (v.dead || v.team !== 1) continue; const d = (v.x - u.x) ** 2 + (v.y - u.y) ** 2; if (d < bd) { bd = d; b = v; } } return b; }

    thinkEnemy(u) {
      u.nav = null;
      const hq = this.enemyHQ;
      const aggro = u.type === 'arc' || u.type === 'heal' ? 190 : 165;
      if (u.mode === 'return') {
        if (Math.hypot(u.x - u.post.x, u.y - u.post.y) < 40) u.mode = u.raid ? 'raid' : (u.home ? 'rally' : 'guard');
        else { u.target = null; u.nav = this.enemyNav(u, u.post); return; }
      }
      const leash = u.kind === 'commander' ? 260 : u.mode === 'rally' ? 260 : 320;
      // HQ alarm: guards near the keep respond to attackers of the HQ
      if (hq && !hq.dead && hq.alarm > this.t && Math.hypot(u.x - hq.cx, u.y - hq.cy) < 460 && u.mode !== 'raid') {
        const e = this.nearestEnemy({ x: hq.cx, y: hq.cy, team: 1 }, 260);
        if (e) { u.target = e; u.alarmed = true; return; }
      }
      if (u.mode !== 'raid' && this.alarms.length) { // defenses under attack: nearby defenders respond
        for (const a of this.alarms) {
          if (Math.hypot(u.x - a.s.cx, u.y - a.s.cy) > 340) continue;
          const e = this.nearestEnemy({ x: a.s.cx, y: a.s.cy, team: 1 }, 300);
          if (e) { u.target = e; u.alarmed = true; return; }
        }
      }
      if (u.mode === 'raid') {
        const e = this.nearestEnemy(u, aggro);
        if (e) { u.target = e; return; }
        if (u.target && u.target.w && this.alive(u.target)) return;
        u.target = null;
        const ahq = this.allyHQ;
        const f = this.field(1, 'allyhq', () => this.structGoals(ahq));
        const st = f && this.flowStep(u, f);
        if (!st) { u.target = ahq; return; }
        if (st.breach) { u.target = st.breach.team === 0 ? st.breach : ahq; return; }
        u.nav = st; return;
      }
      // guard / rally: acquire, chase within leash (stupid but readable: can be lured out and they walk back)
      const fromPost = Math.hypot(u.x - u.post.x, u.y - u.post.y);
      if (fromPost > leash && !u.alarmed) { u.mode = 'return'; u.target = null; u.nav = this.enemyNav(u, u.post); return; }
      u.alarmed = false;
      if (u.target && !u.target.w && this.alive(u.target) && this.distTo(u, u.target) < aggro + 60) return;
      const e = this.nearestEnemy(u, aggro);
      if (e) { u.target = e; return; }
      u.target = null;
      if (fromPost > 20) u.nav = this.enemyNav(u, u.post);
      // rally groups launch raids
      if (u.mode === 'rally' && u.home) {
        const h = u.home; const sz = Math.max(2, h.cap || this.prodCap || 2);
        if (!h.dead && h.alive >= sz && this.t - (h.lastRaid || 0) > 45 && this.t > 40) {
          h.lastRaid = this.t;
          for (const v of this.units) if (!v.dead && v.home === h && v.mode === 'rally') { v.mode = 'raid'; v.raid = true; }
        }
      }
    }
    enemyNav(u, p) {
      if (Math.hypot(u.x - p.x, u.y - p.y) < 3 * T) return p;
      const k = 'r' + ((p.x / T) | 0) + '_' + ((p.y / T) | 0);
      const f = this.field(1, k, () => this.pointGoals(p.x, p.y));
      const st = f && this.flowStep(u, f);
      return st && !st.breach ? st : p;
    }

    healerAct(u, dt) {
      if (u.cd > 0) { if (!u.nav && u.target && this.alive(u.target) && u.target.team === u.team && this.distTo(u, u.target) > u.range) u.nav = { x: u.target.x, y: u.target.y }; return; }
      let best = null, bh = 0.96;
      this.near(u.x, u.y, u.range + 60, v => { if (!v.dead && v.team === u.team && v !== u && v.hp / v.maxHp < bh) { bh = v.hp / v.maxHp; best = v; } });
      if (best && this.distTo(u, best) <= u.range) {
        const amt = u.atk * 1.2; best.hp = Math.min(best.maxHp, best.hp + amt); u.cd = u.cdMax;
        this.fx.push({ k: 'heal', x: best.x, y: best.y, t: 0, life: 0.6 }); this.fxq.push({ k: 'heal', x: best.x, y: best.y });
        this.stats.heals = (this.stats.heals || 0) + 1;
      } else if (best) { u.target = best; u.nav = { x: best.x, y: best.y }; }
      else u.target = null;
    }

    move(u, goal, dt) {
      let dx = 0, dy = 0;
      if (goal) { dx = goal.x - u.x; dy = goal.y - u.y; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } else { dx = dy = 0; } }
      // separation
      let sx = 0, sy = 0;
      this.near(u.x, u.y, 30, v => {
        if (v === u || v.dead) return;
        const ex = u.x - v.x, ey = u.y - v.y, d2 = ex * ex + ey * ey, m = u.r + v.r + 2;
        if (d2 < m * m && d2 > 0.0001) { const d = Math.sqrt(d2), push = (m - d) / m; const w = v.team === u.team ? 1 : 0.6; sx += ex / d * push * w; sy += ey / d * push * w; }
      });
      const ti = ((u.y / T) | 0) * this.cols + ((u.x / T) | 0);
      let spd = u.speed * (TSPEED[this.ter[ti]] || 0.5);
      if (u.slow > this.t) spd *= 0.6;
      if (u.team === 1 && this.commander && !this.commander.dead && u !== this.commander && (u.x - this.commander.x) ** 2 + (u.y - this.commander.y) ** 2 < 170 * 170) spd *= 1.1;
      let vx = dx * spd + sx * 45, vy = dy * spd + sy * 45;
      u.moving = Math.abs(dx) + Math.abs(dy) > 0.1;
      if (dx) u.face = dx > 0 ? 1 : -1;
      if (!vx && !vy) { u.stuck = 0; return; }
      const nx = u.x + vx * dt, ny = u.y + vy * dt;
      const ox = u.x, oy = u.y;
      if (this.circleFree(nx, ny, u.r, u.team)) { u.x = nx; u.y = ny; }
      else if (this.circleFree(nx, u.y, u.r, u.team)) u.x = nx;
      else if (this.circleFree(u.x, ny, u.r, u.team)) u.y = ny;
      else {
        // try sliding along tangent
        const a = Math.atan2(vy, vx);
        for (const off of [0.8, -0.8, 1.5, -1.5]) { const tx = u.x + Math.cos(a + off) * spd * dt, ty = u.y + Math.sin(a + off) * spd * dt; if (this.circleFree(tx, ty, u.r, u.team)) { u.x = tx; u.y = ty; break; } }
      }
      // never end inside blocked area (destroyed structures can't trap, built ones never overlap)
      const moved = Math.hypot(u.x - ox, u.y - oy);
      if (u.moving && moved < spd * dt * 0.2) {
        u.stuck += dt;
        if (u.stuck > 1.6) {
          u.stuck = 0;
          if (u.target && !u.target.w) { u.ignore = { id: u.target.id, until: this.t + 4 }; u.target = null; }
          u.x += (Math.random() - 0.5) * 2; if (!this.circleFree(u.x, u.y, u.r, u.team)) u.x = ox;
        }
      } else u.stuck = Math.max(0, u.stuck - dt);
    }

    /* ---------- combat ---------- */
    attack(u, t) {
      if (u.cd > 0) return;
      u.cd = u.cdMax / (u.haste || 1) * (0.95 + Math.random() * 0.1);
      u.face = this.tx(t) > u.x ? 1 : -1; u.atkAnim = this.t;
      if (this.hooks.attack) this.hooks.attack(u, t, this);
      let dmg = u.atk;
      if (u.team === 1 && this.commander && !this.commander.dead && (u.x - this.commander.x) ** 2 + (u.y - this.commander.y) ** 2 < 170 * 170) dmg *= 1.3;
      if (t.w) dmg *= (u.siege || (u.team === 1 ? 1 : 1)) * (u.type === 'melee' ? 1 : 0.85);
      // class skill (same rule as the classic battle: every 4th attack once the class skill is learned)
      let sk = null;
      if (u.team === 0 && u.skillLv > 0 && (u.atkN = (u.atkN || 0) + 1) % 4 === 0) {
        const amp = Math.min(0.9, 0.2 + 0.025 * u.skillLv + (u.special || 0));
        sk = { cls: u.cls, amp };
        if (u.cls === 0) { u.shield = Math.min(u.maxHp * 0.2, u.maxHp * (0.06 + amp * 0.1)); dmg *= 1 + amp; }
        else if (u.cls === 2 || u.cls === 5) dmg *= 1 + amp;
        this.stats.skills = (this.stats.skills || 0) + 1;
        this.fxq.push({ k: 'skill', cls: u.cls, x: this.tx(t), y: this.ty(t), ux: u.x, uy: u.y, amp });
        if (this.hooks.skill) this.hooks.skill(u, this);
      }
      if (u.proj === 'bullet' && u.team === 0) this.fxq.push({ k: 'muzzle', x: u.x, y: u.y - 8, tx: this.tx(t), ty: this.ty(t) });
      if (u.type === 'melee') {
        this.damage(t, dmg, u); this.fx.push({ k: 'slash', x: this.tx(t), y: this.ty(t), t: 0, life: 0.2, team: u.team });
        if (sk && SKILL_SPLASH[u.cls]) this.skillSplash(t, u, u.atk * sk.amp, u.cls);
      }
      else this.proj.push({ x: u.x, y: u.y - 8, sx: u.x, sy: u.y - 8, target: t, tx: this.tx(t), ty: this.ty(t), dmg, splash: u.splash, kind: u.proj || 'arrow', team: u.team, speed: u.proj === 'bullet' ? 620 : u.proj === 'bomb' ? 230 : u.proj === 'orb' ? 260 : 360, arc: u.type === 'arc', src: u, sk: sk && SKILL_SPLASH[u.cls] ? { amp: sk.amp, cls: u.cls, base: u.atk } : null });
    }
    skillSplash(t, u, dmg, cls) {
      const [range, limit] = SKILL_SPLASH[cls], x = this.tx(t), y = this.ty(t), hits = [];
      this.near(x, y, range + 12, v => { if (!v.dead && v !== t && v.team !== u.team && (v.x - x) ** 2 + (v.y - y) ** 2 < range * range) hits.push(v); });
      hits.sort((a, b) => ((a.x - x) ** 2 + (a.y - y) ** 2) - ((b.x - x) ** 2 + (b.y - y) ** 2));
      for (const v of hits.slice(0, limit)) this.damage(v, dmg, u);
    }
    damage(t, dmg, src) {
      if (t.dead) return;
      if (t.w) {
        if (t.invul) return;
        if (this.hooks.hit) this.hooks.hit(t, t.hp, src, this);
        t.hp -= dmg; t.flash = 0.12;
        this.fxq.push({ k: 'hitS', x: t.cx, y: t.cy - 10, mat: STRUCT[t.kind].mat || 'wood', cls: src && src.team === 0 ? src.cls : -1, team: t.team, big: t.kind === 'hq' || t.w > 1 });
        if (t === this.enemyHQ) t.alarm = this.t + 6;
        if (t.team === 1 && src && src.team === 0) { if (!(t.alarmUntil > this.t + 3)) { if (!(t.alarmUntil > this.t)) this.alarms.push({ s: t, until: this.t + 6 }); else { const a = this.alarms.find(a => a.s === t); if (a) a.until = this.t + 6; } t.alarmUntil = this.t + 6; } }
        if (t.hp <= 0) this.destroyStruct(t);
        return;
      }
      if (t.team === 1 && this.commander && !this.commander.dead && (t.x - this.commander.x) ** 2 + (t.y - this.commander.y) ** 2 < 170 * 170) dmg *= 0.8;
      if (t.armor) dmg *= 1 - Math.min(0.55, t.armor / (25 + t.armor));
      if (t.shield > 0) { const ab = Math.min(t.shield, dmg); t.shield -= ab; dmg -= ab; if (ab > 0 && !(t.shieldFx > this.t)) { t.shieldFx = this.t + 0.5; this.fxq.push({ k: 'block', x: t.x, y: t.y - 14 }); } if (dmg <= 0) return; }
      if (this.hooks.hit) this.hooks.hit(t, t.hp, src, this);
      t.hp -= dmg; t.hitFlash = 0.12;
      this.fxq.push({ k: 'hit', x: t.x, y: t.y - 12, team: t.team, cls: src && src.team === 0 ? src.cls : -1, src: src && src.team === 1 ? (src.kind || (src.w ? 'tower' : '')) : null, trap: !src });
      if (src && t.team === 1 && (t.mode === 'guard' || t.mode === 'rally') && !t.target && src.team === 0 && !src.w) t.target = src; // provoked
      if (t.hp <= 0) {
        t.dead = true; t.hp = 0; t.deadT = 0;
        if (t.team === 1) { this.stats.kills++; if (t.home) t.home.alive--; if (this.hooks.kill) this.hooks.kill(t, this); }
        else { this.stats.losses++; if (this.hooks.loss) this.hooks.loss(t, this); }
        this.fx.push({ k: 'die', x: t.x, y: t.y, t: 0, life: 0.6, team: t.team });
        this.fxq.push({ k: 'die', x: t.x, y: t.y, team: t.team, kind: t.kind, big: t.r >= 12 });
      }
    }
    destroyStruct(s) {
      s.dead = true; s.hp = 0;
      for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) this.occ[(s.y + j) * this.cols + s.x + i] = -1;
      this.version++;
      if (s.team === 1) { this.stats.structs++; if (this.hooks.structure) this.hooks.structure(s, this); }
      this.fx.push({ k: 'collapse', x: s.cx, y: s.cy, t: 0, life: 1.0, size: s.w * T });
      this.fxq.push({ k: 'collapse', x: s.cx, y: s.cy, size: s.w * T, kind: s.kind, mat: STRUCT[s.kind].mat || 'wood', team: s.team });
      this.events.push({ t: this.t, k: 'destroy', kind: s.kind, name: s.name });
      if (s === this.enemyHQ) {
        this.events.push({ t: this.t, k: 'hq' });
        for (const u of this.units) if (!u.dead && u.team === 1) { if (Math.hypot(u.x - s.cx, u.y - s.cy) > 520) { u.mode = 'raid'; u.raid = true; u.target = null; } else { u.mode = 'guard'; u.post = { x: u.x, y: u.y }; } } // remote camps charge instead of hiding
      }
      if (s.kind === 'allyhq') this.result = { win: false, t: this.t };
    }
    updateProjectiles(dt) {
      const keep = [];
      for (const p of this.proj) {
        if (p.target && !p.target.dead) { p.tx = this.tx(p.target); p.ty = this.ty(p.target); }
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), stepLen = p.speed * dt;
        if (d <= stepLen + 4) {
          const t = p.target;
          if (p.splash) {
            this.near(p.tx, p.ty, p.splash + 15, v => { if (!v.dead && v.team !== p.team && (v.x - p.tx) ** 2 + (v.y - p.ty) ** 2 < (p.splash + v.r) ** 2) this.damage(v, p.dmg * (v === t ? 1 : 0.6), p.src); });
            if (t && t.w && !t.dead) this.damage(t, p.dmg, p.src);
            this.fx.push({ k: p.kind === 'bomb' ? 'boom' : 'burst', x: p.tx, y: p.ty, t: 0, life: 0.45, r: p.splash });
          } else if (t && !t.dead) this.damage(t, p.dmg, p.src);
          if (p.sk && p.src) this.skillSplash(t && !t.dead ? t : { x: p.tx, y: p.ty, r: 0 }, p.src, p.sk.base * p.sk.amp, p.sk.cls);
          if (p.splash) this.fxq.push({ k: p.kind === 'bomb' ? 'boom' : 'burst', x: p.tx, y: p.ty, r: p.splash, team: p.team });
          continue;
        }
        p.x += dx / d * stepLen; p.y += dy / d * stepLen;
        keep.push(p);
      }
      this.proj = keep;
    }
    updateTowers(dt) {
      for (const s of this.structs) {
        if (s.dead || s.kind !== 'tower') continue;
        s.cd -= dt; if (s.cd > 0) continue;
        const d = STRUCT.tower;
        const e = this.nearestEnemy({ x: s.cx, y: s.cy, team: 1 }, d.range);
        if (!e) continue;
        s.cd = d.cd;
        this.proj.push({ x: s.cx, y: s.cy - 18, sx: s.cx, sy: s.cy - 18, target: e, tx: e.x, ty: e.y, dmg: d.atk * this.enemyAtkMul, splash: 0, kind: 'arrow', team: 1, speed: 380, arc: true, src: s });
      }
    }
    updateTraps(dt) {
      for (const u of this.units) {
        if (u.dead || u.team !== 0) continue;
        const i = ((u.y / T) | 0) * this.cols + ((u.x / T) | 0), k = this.trap[i];
        if (!k) continue;
        if (k === 1 && u.spikeCd <= 0) { u.spikeCd = 1.2; u.slow = this.t + 1.5; this.damage(u, 14 * this.enemyAtkMul, null); this.fx.push({ k: 'spike', x: u.x, y: u.y, t: 0, life: 0.3 }); this.fxq.push({ k: 'spike', x: u.x, y: u.y }); }
        if (k === 2) { this.damage(u, 9 * this.enemyAtkMul * dt, null); }
      }
    }
    checkOutposts() {
      for (const o of this.outposts) {
        if (o.captured) continue;
        let alive = 0;
        for (const s of this.structs) if (!s.dead && s.op === o.k && (s.kind === 'tower' || PRODUCTION[s.kind] || s.kind === 'gate')) alive++;
        if (!alive) for (const u of this.units) if (!u.dead && u.team === 1 && u.op === o.k) { alive++; break; }
        if (alive) continue;
        o.captured = true; o.at = this.t;
        this.events.push({ t: this.t, k: 'capture', op: o.k });
        this.fxq.push({ k: 'capture', x: o.cx, y: o.cy });
        if (this.hooks.capture) this.hooks.capture(o, this);
        // forward staging / rally: the captured camp closest to the enemy keep
        const eh = this.enemyHQ; if (!eh) continue;
        const fwd = { x: o.cx + o.f[0] * 2 * T, y: o.cy + o.f[1] * 2 * T };
        const dNew = Math.hypot(fwd.x - eh.cx, fwd.y - eh.cy), dOld = Math.hypot(this.staging.x - eh.cx, this.staging.y - eh.cy);
        if (dNew < dOld) { this.staging = fwd; this.rally = { x: fwd.x, y: fwd.y }; this.events.push({ t: this.t, k: 'rally', x: fwd.x, y: fwd.y }); }
      }
    }
    checkEnd() {
      if (this.result) return;
      if (this.allyHQ.dead) { this.result = { win: false, t: this.t }; return; }
      if (this.enemyHQ && this.enemyHQ.dead) {
        let left = 0; for (const u of this.units) if (!u.dead && u.team === 1) left++;
        this.enemyLeft = left;
        if (!left) this.result = { win: true, t: this.t };
      }
    }

    summary() {
      let ally = 0, enemy = 0; for (const u of this.units) if (!u.dead) { if (u.team === 0) ally++; else enemy++; }
      const prod = this.structs.filter(s => !s.dead && PRODUCTION[s.kind]).length;
      return { wave: this.wave, group: this.group, stage: this.stage, hell: this.hell, t: this.t, ally, enemy, prod, hqHp: this.enemyHQ ? Math.max(0, this.enemyHQ.hp) : 0, hqMax: this.enemyHQ ? this.enemyHQ.maxHp : 0, allyHqHp: this.allyHQ.hp, result: this.result, stats: this.stats, army: this.army.state };
    }
  }

  return { T, TER: { G, ROAD, FOREST, SWAMP, ROCK, CLIFF, WATER, BRIDGE }, TCOST, THEMES, F, ENEMY, STRUCT, PRODUCTION, ALLY_KIND, Battle, genTerrain, planFortress, groupOf, stageOf, defaultAllyPlan, validateTerrain, hash, mulberry };
});
