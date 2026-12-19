/* Kingdom Factory v0.11 — OF-7 heroes: battle-side core (engine extension)
 * One hero per battle. Hero = a normal ally unit (isHero) with Q/W/E skills, an aura and an auto-cast AI.
 * Adds to OF.Battle: heroSetup(plan), heroCast(slot, target), heroTick(dt), zones, buffs, stun/slow/stealth.
 * Pure logic (no DOM) so it runs in node sims too.  window.OFHERO / module.exports
 */
(function (root, factory) {
  const OF = typeof module === 'object' && module.exports ? require('./openfield-engine.js') : root.OF;
  const api = factory(OF);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.OFHERO = api;
})(typeof self !== 'undefined' ? self : this, function (OF) {
  'use strict';
  const B = OF.Battle.prototype, T = OF.T;
  const HERO_NAMES = ['세라', '리안', '카게', '오르벤', '브로크', '바이올렛', '드라칸', '피피'];
  const HERO_TITLES = ['철벽의 여기사', '숲의 사냥꾼', '그림자 검', '대현자', '광전사', '해적 저격수', '용기병', '괴짜 발명가'];
  // per class: Q, W, E  (cd seconds, cast range, target kind: 'point' | 'unit' | 'self' | 'struct')
  const SK = [
    [{ n: '방패 돌진', cd: 8, range: 240, tgt: 'point', d: '지정한 방향으로 돌진, 부딪힌 적에게 피해와 1초 기절' },
     { n: '수호의 함성', cd: 15, range: 0, tgt: 'self', d: '주변 아군이 받는 피해 30% 감소 (5초)' },
     { n: '회전 베기', cd: 20, range: 0, tgt: 'self', d: '주변 적에게 3번 연속 피해' }],
    [{ n: '관통 화살', cd: 8, range: 520, tgt: 'point', d: '일직선상의 모든 적을 꿰뚫는 화살' },
     { n: '화살비', cd: 14, range: 420, tgt: 'point', d: '지정 지역에 3초 동안 화살이 쏟아짐' },
     { n: '매의 눈', cd: 22, range: 0, tgt: 'self', d: '사거리 +40%, 공격 속도 +50% (6초)' }],
    [{ n: '그림자 도약', cd: 8, range: 300, tgt: 'unit', d: '대상 뒤로 순간이동해 강타' },
     { n: '은신', cd: 16, range: 0, tgt: 'self', d: '3초 동안 적의 표적이 되지 않고, 다음 공격이 치명타' },
     { n: '연속 베기', cd: 18, range: 60, tgt: 'unit', d: '대상에게 6연타' }],
    [{ n: '화염구', cd: 8, range: 420, tgt: 'point', d: '지정 지점 폭발 + 3초 화상' },
     { n: '얼음 폭풍', cd: 15, range: 400, tgt: 'point', d: '지정 지역 4초간 적 이동속도 50% 감소, 지속 피해' },
     { n: '마력 폭발', cd: 22, range: 0, tgt: 'self', d: '주변에 큰 마법 폭발' }],
    [{ n: '도약 강타', cd: 9, range: 260, tgt: 'point', d: '지정 지점으로 뛰어올라 착지 범위 피해·기절' },
     { n: '광폭화', cd: 16, range: 0, tgt: 'self', d: '공격 속도 +60%, 준 피해의 25% 회복 (6초)' },
     { n: '성문 파괴', cd: 18, range: 0, tgt: 'self', d: '다음 3번 공격이 시설에 4배 피해' }],
    [{ n: '저격', cd: 9, range: 560, tgt: 'unit', d: '먼 거리의 한 대상에게 큰 피해 (탑·지휘관 마무리)' },
     { n: '연발 사격', cd: 15, range: 0, tgt: 'self', d: '3초 동안 공격 속도 3배' },
     { n: '연막탄', cd: 20, range: 420, tgt: 'point', d: '지정 지역의 적(탑 포함)이 주는 피해 50% 감소 (5초)' }],
    [{ n: '돌격 찌르기', cd: 8, range: 260, tgt: 'point', d: '일직선 돌진, 경로의 적 피해·밀쳐냄' },
     { n: '창벽', cd: 16, range: 0, tgt: 'self', d: '4초간 제자리 고정, 받는 피해 60% 감소, 근접 공격 반사' },
     { n: '투창', cd: 12, range: 440, tgt: 'point', d: '멀리 꿰뚫는 창 투척' }],
    [{ n: '대형 폭탄', cd: 9, range: 400, tgt: 'point', d: '지정 지점 큰 폭발 (시설에 1.5배)' },
     { n: '지뢰 설치', cd: 14, range: 0, tgt: 'self', d: '앞쪽에 지뢰 3개, 적이 밟으면 폭발' },
     { n: '공성 폭약', cd: 20, range: 140, tgt: 'struct', d: '가까운 시설에 폭약 설치, 3초 뒤 큰 피해' }],
  ];
  const AURA = [
    { n: '수호 오라', d: '주변 아군 받는 피해', k: 'def', v: .06 }, { n: '사냥꾼 오라', d: '주변 원거리 아군 공격 속도', k: 'hasteR', v: .08 },
    { n: '그림자 오라', d: '주변 근접 아군 공격력', k: 'atkM', v: .07 }, { n: '마력 오라', d: '주변 아군 공격력', k: 'atk', v: .04 },
    { n: '파괴 오라', d: '주변 아군 시설 피해', k: 'st', v: .12 }, { n: '명사수 오라', d: '주변 원거리 아군 공격력', k: 'atkR', v: .08 },
    { n: '돌격 오라', d: '주변 아군 이동 속도', k: 'spd', v: .08 }, { n: '공병 오라', d: '주변 아군 시설 피해', k: 'st', v: .1 }];
  const AURA_R = 230;
  // hero attack = class soldier attack x this (splash classes lower). Tuned so a hero does ~15-25% of the army's damage.
  const HERO_ATK = [3, 1.1, 2.4, 0.85, 3.9, 5.6, 3.3, 0.6], HERO_HP = 6;
  const rankMul = r => 1 + 0.12 * Math.max(0, r - 1);
  const cdMul = r => 1 - 0.025 * Math.max(0, r - 1);
  const durMul = r => 1 + 0.05 * Math.max(0, r - 1);
  const auraVal = (cls, lv) => AURA[cls].v * (1 + 0.04 * Math.max(0, lv - 1));

  /* ---------- setup ---------- */
  B.heroSetup = function (plan) {
    // plan: { cls, lv, ranks:[q,w,e], atk, hp, armor, range, speed, haste, auto }
    this.heroPlan = plan || null; this.hero = null; this.heroRespawnAt = plan ? this.t + 2.5 : Infinity;
    this.zones = this.zones || []; this.heroEvents = this.heroEvents || []; this.heroCd = [0, 0, 0];
    this.heroAuto = plan ? plan.auto !== false : true; this.heroStats = { casts: 0, dmg: 0, kills: 0, deaths: 0 };
  };
  B.heroRespawnTime = function () { return Math.min(40, 20 + ((this.heroPlan && this.heroPlan.lv) || 1) * 0.7); };
  B.spawnHero = function () {
    const p = this.heroPlan, k = OF.ALLY_KIND[p.cls], hq = this.allyHQ;
    const ang = Math.atan2(this.map.enemy.y - this.map.ally.y, this.map.enemy.x - this.map.ally.x);
    const sp = this.freeSpot(hq.cx + Math.cos(ang) * 70, hq.cy + Math.sin(ang) * 70, k.r * 1.4, 0); if (!sp) return null;
    const manual = this.mode === 'manual' && this.rally;
    const u = this.newUnit({ team: 0, kind: p.cls, cls: p.cls, name: HERO_NAMES[p.cls], isHero: true, x: sp.x, y: sp.y, r: Math.round(k.r * 1.35), hp: p.hp, maxHp: p.hp, atk: p.atk, armor: p.armor || 0, haste: p.haste || 1, range: p.range, cdMax: k.cd, speed: p.speed, type: k.type, splash: k.splash || 0, siege: k.siege, proj: k.proj, skillLv: 0, special: 0, joined: true, order: manual ? { type: 'idle', x: this.rally.x, y: this.rally.y } : { type: 'auto' } });
    u.base = { atk: u.atk, haste: u.haste, range: u.range, speed: u.speed }; u.buffs = {};
    this.hero = u; this.heroRespawnAt = Infinity;
    this.fxq.push({ k: 'heroSpawn', x: u.x, y: u.y, cls: p.cls });
    if (this.hooks.heroSpawn) this.hooks.heroSpawn(u, this);
    return u;
  };

  /* ---------- engine hooks ---------- */
  const _step = B.step;
  B.step = function (dt) { _step.call(this, dt); if (!this.result && this.heroPlan !== undefined) this.heroTick(dt); };
  const _alive = B.aliveAllies;
  B.aliveAllies = function () { let n = _alive.call(this); if (this.hero && !this.hero.dead) n--; return n; };
  const _near = B.nearestEnemy;
  B.nearestEnemy = function (u, r, filter) {
    if (u.team !== 1 || !this.hero || !(this.hero.stealth > this.t)) return _near.call(this, u, r, filter);
    const h = this.hero; return _near.call(this, u, r, v => v !== h && (!filter || filter(v)));
  };
  const _upd = B.updateUnit;
  B.updateUnit = function (u, dt) {
    if (u.stun > this.t) { u.cd -= dt; u.hitFlash -= dt; u.anim += dt; u.moving = false; return; }
    if (u.dash) return; // hero mid-dash: position driven by heroTick
    if (u.team === 1 && u.target && u.target.stealth > this.t) u.target = null;
    _upd.call(this, u, dt);
  };
  const _move = B.move;
  B.move = function (u, goal, dt) {
    if (u.isHero && u.rootUntil > this.t) goal = null;
    if (u.team === 1 && u.slowZ > this.t) { const s = u.speed; u.speed = s * 0.5; _move.call(this, u, goal, dt); u.speed = s; return; }
    _move.call(this, u, goal, dt);
  };
  const _dmg = B.damage;
  B.damage = function (t, dmg, src) {
    if (!t || t.dead) return;
    // smoke: anything shooting from / into the smoke deals half
    if (src && src.team === 1 && this.zones && this.zones.length) { const sx = src.w ? src.cx : src.x, sy = src.w ? src.cy : src.y; for (const z of this.zones) if (z.kind === 'smoke' && ((sx - z.x) ** 2 + (sy - z.y) ** 2 < z.r * z.r)) { dmg *= 0.5; break; } }
    if (t.team === 0 && !t.w) {
      if (t.auraDef) dmg *= 1 - t.auraDef;
      if (t.guardUntil > this.t) dmg *= 0.7;
      if (t.isHero && t.rootUntil > this.t) { dmg *= 0.4; if (src && !src.w && src.team === 1 && this.distTo(t, src) < 40) _dmg.call(this, src, dmg * 0.75, t); }
    }
    if (src && src.team === 0 && !src.w) {
      if (t.w) { if (src.auraSt) dmg *= 1 + src.auraSt; if (src.isHero && src.breakN > 0) { src.breakN--; dmg *= 4; this.fxq.push({ k: 'hskill', cls: 4, s: 2, x: t.cx, y: t.cy, hitS: 1 }); } }
      if (src.isHero && src.critNext) { src.critNext = false; dmg *= 2.5; this.fxq.push({ k: 'skill', cls: 5, x: this.tx(t), y: this.ty(t), ux: src.x, uy: src.y, amp: 1 }); }
      const key = (src.isHero ? 'h' : 'a') + (t.w ? 'S' : 'U'); this.dmgLog = this.dmgLog || { hS: 0, hU: 0, aS: 0, aU: 0 }; this.dmgLog[key] += Math.min(dmg, t.hp > 0 ? t.hp : dmg);
      if (src.isHero) { this.heroStats.dmg += dmg; if (src.leech > this.t) src.hp = Math.min(src.maxHp, src.hp + dmg * 0.25); }
    }
    const wasAlive = !t.dead;
    _dmg.call(this, t, dmg, src);
    if (wasAlive && t.dead && src && src.isHero && !t.w) this.heroStats.kills++;
    if (wasAlive && t.dead && t.isHero) { this.heroStats.deaths++; this.hero = null; this.heroRespawnAt = this.t + this.heroRespawnTime(); this.fxq.push({ k: 'heroDown', x: t.x, y: t.y }); if (this.hooks.heroDown) this.hooks.heroDown(t, this); }
  };

  /* ---------- helpers ---------- */
  B.hDmg = function (h, mul) { return h.atk * mul; };
  B.enemiesIn = function (x, y, r, withStructs) {
    const out = []; this.near(x, y, r + 16, v => { if (!v.dead && v.team === 1 && (v.x - x) ** 2 + (v.y - y) ** 2 < (r + v.r) ** 2) out.push(v); });
    if (withStructs) for (const s of this.structs) if (!s.dead && s.team === 1 && !s.invul) { const nx = Math.max(s.x * T, Math.min(x, (s.x + s.w) * T)), ny = Math.max(s.y * T, Math.min(y, (s.y + s.h) * T)); if ((nx - x) ** 2 + (ny - y) ** 2 < r * r) out.push(s); }
    return out;
  };
  B.circleHit = function (h, x, y, r, dmg, o) {
    o = o || {}; let n = 0;
    for (const v of this.enemiesIn(x, y, r, o.structs !== false)) { this.damage(v, v.w ? dmg * (o.stMul || 0.6) : dmg, h); n++; if (!v.w && o.stun && !v.dead) v.stun = this.t + o.stun; if (!v.w && o.knock && !v.dead) this.knock(v, x, y, o.knock); }
    return n;
  };
  B.lineHit = function (h, x0, y0, x1, y1, w, dmg, o) {
    o = o || {}; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, seen = new Set(); let n = 0;
    for (let s = 0; s <= L; s += 24) this.near(x0 + ux * s, y0 + uy * s, w + 16, v => {
      if (v.dead || v.team !== 1 || seen.has(v)) return; const px = v.x - x0, py = v.y - y0, along = px * ux + py * uy, off = Math.abs(px * uy - py * ux);
      if (along < -8 || along > L + 8 || off > w + v.r) return; seen.add(v); this.damage(v, dmg, h); n++; if (o.knock && !v.dead) this.knock(v, v.x - ux, v.y - uy, o.knock); if (o.stun && !v.dead) v.stun = this.t + o.stun;
    });
    if (o.structs) for (const s of this.structs) { if (s.dead || s.team !== 1 || s.invul) continue; const px = s.cx - x0, py = s.cy - y0, along = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (along > 0 && along < L && off < w + s.w * T / 2) { this.damage(s, dmg * (o.stMul || .5), h); n++; } }
    return n;
  };
  B.knock = function (v, fx, fy, dist) {
    const a = Math.atan2(v.y - fy, v.x - fx); for (let s = dist; s > 4; s -= 8) { const nx = v.x + Math.cos(a) * s, ny = v.y + Math.sin(a) * s; if (this.circleFree(nx, ny, v.r, v.team)) { v.x = nx; v.y = ny; return; } }
  };
  B.walkableTo = function (h, x1, y1, maxD) { // farthest free point along the line (dash / leap landing)
    const dx = x1 - h.x, dy = y1 - h.y, L = Math.min(maxD, Math.hypot(dx, dy)) || 1, ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1); let best = { x: h.x, y: h.y };
    for (let s = 16; s <= L; s += 12) { const nx = h.x + ux * s, ny = h.y + uy * s; if (this.circleFree(nx, ny, h.r, 0)) best = { x: nx, y: ny }; else if (!this.leap) break; }
    return best;
  };
  B.startDash = function (h, to, dur, onHit, arc) { h.dash = { x0: h.x, y0: h.y, x1: to.x, y1: to.y, t: 0, dur, onHit, arc: arc || 0 }; h.target = null; };

  /* ---------- casting ---------- */
  B.heroCanCast = function (slot) {
    const h = this.hero, p = this.heroPlan; if (!h || h.dead || !p || h.stun > this.t || h.dash) return false;
    return (p.ranks[slot] || 0) >= 1 && this.heroCd[slot] <= 0;
  };
  B.heroCast = function (slot, tg) {
    if (!this.heroCanCast(slot)) return false;
    const h = this.hero, p = this.heroPlan, cls = p.cls, r = p.ranks[slot], sk = SK[cls][slot], M = rankMul(r), Dm = durMul(r);
    // resolve target
    let tx = tg && tg.x != null ? tg.x : null, ty = tg && tg.y != null ? tg.y : null, unit = tg && tg.unit && !tg.unit.dead ? tg.unit : null;
    if (sk.tgt === 'unit') { if (!unit) unit = h.target && !h.target.dead && !h.target.w ? h.target : this.nearestEnemy(h, sk.range || 300, v => !v.w); if (!unit) return false; if (Math.hypot(unit.x - h.x, unit.y - h.y) > (sk.range || 300) + 40) return false; tx = unit.x; ty = unit.y; }
    if (sk.tgt === 'struct') { let best = null, bd = 1e9; for (const s of this.structs) { if (s.dead || s.team !== 1 || s.invul) continue; const d = this.distTo(h, s); if (d < bd) { bd = d; best = s; } } if (!best || bd > sk.range) return false; unit = best; tx = best.cx; ty = best.cy; }
    if (sk.tgt === 'point') { if (tx == null) { const e = h.target && !h.target.dead ? h.target : this.nearestEnemy(h, sk.range, null); if (!e) return false; tx = this.tx(e); ty = this.ty(e); } const d = Math.hypot(tx - h.x, ty - h.y); if (d > sk.range) { tx = h.x + (tx - h.x) / d * sk.range; ty = h.y + (ty - h.y) / d * sk.range; } }
    if (tx != null) h.face = tx > h.x ? 1 : -1;
    const A = this.hDmg(h, 1), t0 = this.t, self = this;
    const later = (delay, fn) => this.heroEvents.push({ at: t0 + delay, fn });
    switch (cls * 3 + slot) {
      case 0: { const to = this.walkableTo(h, tx, ty, sk.range); this.startDash(h, to, .28, () => self.circleHit(h, h.x, h.y, 46, A * 1.6 * M, { stun: 1, knock: 26, stMul: .5 })); break; }
      case 1: { const until = t0 + 5 * Dm; for (const v of this.units) if (!v.dead && v.team === 0 && (v.x - h.x) ** 2 + (v.y - h.y) ** 2 < 260 * 260) v.guardUntil = until; break; }
      case 2: for (let i = 0; i < 3; i++) later(.12 + i * .22, () => self.circleHit(h, h.x, h.y, 105, A * 0.9 * M, { stMul: .5 })); break;
      case 3: { const a = Math.atan2(ty - h.y, tx - h.x); later(.1, () => self.lineHit(h, h.x, h.y, h.x + Math.cos(a) * 520, h.y + Math.sin(a) * 520, 18, A * 2.2 * M, { structs: true, stMul: .4 })); break; }
      case 4: { const zx = tx, zy = ty; this.zones.push({ kind: 'rain', x: zx, y: zy, r: 115, until: t0 + 3.2 * Dm, tick: .5, next: t0 + .4, dmg: A * 0.6 * M, h }); break; }
      case 5: h.buffs.eagle = t0 + 6 * Dm; break;
      case 6: { const back = unit.x + (unit.x - h.x > 0 ? 1 : -1) * (unit.r + h.r + 6); const to = this.circleFree(back, unit.y, h.r, 0) ? { x: back, y: unit.y } : this.walkableTo(h, unit.x, unit.y, sk.range); h.x = to.x; h.y = to.y; h.target = unit; later(.05, () => { if (!unit.dead) self.damage(unit, A * 2.0 * M, h); }); break; }
      case 7: h.stealth = t0 + 3 * Dm; h.critNext = true; break;
      case 8: for (let i = 0; i < 6; i++) later(.08 + i * .1, () => { if (!unit.dead) self.damage(unit, A * 0.55 * M, h); }); h.target = unit; break;
      case 9: { later(.35, () => { self.circleHit(h, tx, ty, 88, A * 2.0 * M, { stMul: .6 }); self.zones.push({ kind: 'burn', x: tx, y: ty, r: 80, until: self.t + 3, tick: .5, next: self.t + .5, dmg: A * 0.15 * M, h }); }); break; }
      case 10: this.zones.push({ kind: 'ice', x: tx, y: ty, r: 130, until: t0 + 4 * Dm, tick: .5, next: t0 + .2, dmg: A * 0.18 * M, h }); break;
      case 11: later(.25, () => self.circleHit(h, h.x, h.y, 150, A * 2.4 * M, { stMul: .6, knock: 20 })); break;
      case 12: { this.leap = true; const to = this.walkableTo(h, tx, ty, sk.range); this.leap = false; if (!this.circleFree(to.x, to.y, h.r, 0)) { const fs = this.freeSpot(to.x, to.y, h.r, 0); if (fs) { to.x = fs.x; to.y = fs.y; } } this.startDash(h, to, .45, () => self.circleHit(h, h.x, h.y, 100, A * 1.8 * M, { stun: 1.2, stMul: .7 }), 60); break; }
      case 13: h.buffs.rage = t0 + 6 * Dm; h.leech = t0 + 6 * Dm; break;
      case 14: h.breakN = 3; break;
      case 15: later(.15, () => { if (!unit.dead) self.damage(unit, A * 5.0 * M, h); }); break;
      case 16: h.buffs.rapid = t0 + 3 * Dm; break;
      case 17: this.zones.push({ kind: 'smoke', x: tx, y: ty, r: 125, until: t0 + 5 * Dm }); break;
      case 18: { const to = this.walkableTo(h, tx, ty, sk.range), x0 = h.x, y0 = h.y; this.startDash(h, to, .3, () => self.lineHit(h, x0, y0, h.x, h.y, 26, A * 1.7 * M, { knock: 30 })); break; }
      case 19: h.rootUntil = t0 + 4 * Dm; break;
      case 20: { const a = Math.atan2(ty - h.y, tx - h.x); later(.2, () => self.lineHit(h, h.x, h.y, h.x + Math.cos(a) * 440, h.y + Math.sin(a) * 440, 16, A * 1.8 * M, { structs: true, stMul: .5 })); break; }
      case 21: later(.55, () => self.circleHit(h, tx, ty, 118, A * 2.4 * M, { stMul: 1.5 })); break;
      case 22: { const a = Math.atan2(this.map.enemy.y - this.map.ally.y, this.map.enemy.x - this.map.ally.x); for (let i = 0; i < 3; i++) { const mx = h.x + Math.cos(a) * (50 + i * 34) + Math.cos(a + 1.57) * (i - 1) * 30, my = h.y + Math.sin(a) * (50 + i * 34) + Math.sin(a + 1.57) * (i - 1) * 30; this.zones.push({ kind: 'mine', x: mx, y: my, r: 26, blast: 72, until: t0 + 30, dmg: A * 1.5 * M, h }); } break; }
      case 23: { const s = unit; this.zones.push({ kind: 'charge', x: s.cx, y: s.cy, r: 20, until: t0 + 3.2, s, at: t0 + 3, dmg: A * 6 * M, h }); break; }
    }
    this.heroCd[slot] = sk.cd * cdMul(r);
    h.castAnim = { slot, t: t0 }; h.atkAnim = t0;
    this.heroStats.casts++;
    this.fxq.push({ k: 'hskill', cls, s: slot, x: h.x, y: h.y, tx, ty, ux: h.x, uy: h.y });
    if (this.hooks.heroCast) this.hooks.heroCast(slot, h, this);
    return true;
  };

  /* ---------- per-step ---------- */
  B.heroTick = function (dt) {
    const t = this.t;
    if (this.heroPlan && !this.hero && t >= this.heroRespawnAt) this.spawnHero();
    for (let i = 0; i < 3; i++) if (this.heroCd[i] > 0) this.heroCd[i] -= dt;
    const h = this.hero;
    // dash movement
    if (h && h.dash) { const d = h.dash; d.t += dt; const k = Math.min(1, d.t / d.dur); h.x = d.x0 + (d.x1 - d.x0) * k; h.y = d.y0 + (d.y1 - d.y0) * k; h.lift = d.arc ? Math.sin(k * Math.PI) * d.arc : 0; if (k >= 1) { h.dash = null; h.lift = 0; if (d.onHit) d.onHit(); } }
    // delayed skill parts
    if (this.heroEvents.length) { const due = this.heroEvents.filter(e => e.at <= t); if (due.length) { this.heroEvents = this.heroEvents.filter(e => e.at > t); for (const e of due) if (this.hero || e.fn) e.fn(); } }
    // zones
    if (this.zones.length) {
      for (const z of this.zones) {
        if (z.kind === 'ice') { for (const v of this.enemiesIn(z.x, z.y, z.r, false)) v.slowZ = t + .3; }
        if ((z.kind === 'rain' || z.kind === 'ice' || z.kind === 'burn') && t >= z.next) { z.next = t + z.tick; this.circleHit(z.h, z.x, z.y, z.r, z.dmg, { stMul: z.kind === 'rain' ? .4 : .3 }); }
        if (z.kind === 'mine' && !z.done) { const e = this.enemiesIn(z.x, z.y, z.r, false); if (e.length) { z.done = true; z.until = t; this.circleHit(z.h, z.x, z.y, z.blast, z.dmg, { stMul: .6 }); this.fxq.push({ k: 'boom', x: z.x, y: z.y, r: 60, team: 0 }); } }
        if (z.kind === 'charge' && !z.done && t >= z.at) { z.done = true; if (!z.s.dead) this.damage(z.s, z.dmg, z.h); this.circleHit(z.h, z.x, z.y, 90, z.dmg * .25, { structs: false }); this.fxq.push({ k: 'collapse', x: z.x, y: z.y, size: 48, kind: 'charge', mat: 'stone', team: 1, fake: 1 }); }
      }
      this.zones = this.zones.filter(z => z.until > t);
    }
    // hero stat recompute (buffs)
    if (h && !h.dead) {
      const b = h.buffs;
      let hm = 1, rm = 1; if (b.eagle > t) { hm *= 1.5; rm *= 1.4; } if (b.rage > t) hm *= 1.6; if (b.rapid > t) hm *= 3;
      h.haste = h.base.haste * hm * (1 + (h.auraHaste || 0)); h.range = h.base.range * rm;
    }
    // auras every 0.5s
    if ((this.auraAt = (this.auraAt || 0) - dt) <= 0) { this.auraAt = 0.5; this.applyAura(); }
    // auto-cast AI
    if (h && !h.dead && this.heroAuto && (this.aiAt = (this.aiAt || 0) - dt) <= 0) { this.aiAt = 0.5; this.heroAI(); }
  };
  B.applyAura = function () {
    const h = this.hero, p = this.heroPlan;
    for (const u of this.units) {
      if (u.dead || u.team !== 0) continue;
      if (u.base0 == null || (u._atkSet != null && u.atk !== u._atkSet)) { u.base0 = { atk: u._atkSet != null ? u.atk / (u._atkM || 1) : u.atk, haste: u.isHero ? u.base.haste : u.haste / (u._hM || 1), speed: u.speed / (u._sM || 1) }; }
      let am = 1, hm = 0, sm = 1; u.auraDef = 0; u.auraSt = 0;
      if (h && !h.dead && p && (u.x - h.x) ** 2 + (u.y - h.y) ** 2 < AURA_R * AURA_R) {
        const a = AURA[p.cls], v = auraVal(p.cls, p.lv), ranged = u.type !== 'melee';
        if (a.k === 'def') u.auraDef = v; if (a.k === 'atk') am += v; if (a.k === 'atkM' && !ranged) am += v; if (a.k === 'atkR' && ranged) am += v;
        if (a.k === 'hasteR' && ranged) hm = v; if (a.k === 'spd') sm += v; if (a.k === 'st') u.auraSt = v;
      }
      u.atk = u.base0.atk * am; u._atkSet = u.atk; u._atkM = am;
      if (u.isHero) u.auraHaste = hm; else { u.haste = u.base0.haste * (1 + hm); u._hM = 1 + hm; }
      u.speed = u.base0.speed * sm; u._sM = sm;
    }
  };
  // simple, slightly late auto-cast (manual control is better on purpose)
  B.heroAI = function () {
    const h = this.hero, p = this.heroPlan, cls = p.cls, t = this.t;
    const ready = s => this.heroCanCast(s);
    const near = this.enemiesIn(h.x, h.y, 260, false), fighting = near.length > 0 || (h.target && !h.target.dead);
    if (h.aiDelay == null || !fighting) { h.aiDelay = fighting ? t + 0.35 : null; return; }
    if (t < h.aiDelay) return;
    const cluster = (range, r, minN) => { // best enemy group within range
      let best = null, bn = 0; this.near(h.x, h.y, range, v => { if (v.dead || v.team !== 1) return; const n = this.enemiesIn(v.x, v.y, r, false).length; if (n > bn) { bn = n; best = v; } });
      return bn >= minN ? best : null;
    };
    const tgt = h.target && !h.target.dead ? h.target : near[0];
    const lowHp = h.hp < h.maxHp * 0.6;
    const struct = tgt && tgt.w;
    const tries = [];
    switch (cls) {
      case 0: tries.push([2, near.length >= 3], [1, lowHp || near.length >= 4], [0, tgt && !tgt.w && this.distTo(h, tgt) > 50 && this.distTo(h, tgt) < 220]); break;
      case 1: { const c = cluster(420, 110, 3); tries.push([1, !!c, c], [2, near.length >= 2 || struct], [0, tgt && !tgt.w, tgt]); break; }
      case 2: tries.push([1, lowHp], [2, tgt && !tgt.w && this.distTo(h, tgt) < 60, tgt], [0, tgt && !tgt.w && this.distTo(h, tgt) > 80, tgt]); break;
      case 3: { const c = cluster(400, 120, 3); tries.push([1, !!c, c], [2, near.filter(v => this.distTo(h, v) < 140).length >= 3], [0, tgt, tgt]); break; }
      case 4: tries.push([2, struct], [1, near.length >= 2 || lowHp], [0, tgt && !tgt.w && this.distTo(h, tgt) > 80, tgt]); break;
      case 5: { const big = this.commander && !this.commander.dead && Math.hypot(this.commander.x - h.x, this.commander.y - h.y) < 540 ? this.commander : tgt; const towerHit = this.structs.some(s => !s.dead && s.kind === 'tower' && Math.hypot(s.cx - h.x, s.cy - h.y) < 300); tries.push([2, towerHit || near.length >= 4, towerHit ? h : (near[0] || h)], [1, fighting], [0, big && !big.w, big]); break; }
      case 6: tries.push([1, lowHp && near.length >= 2], [2, tgt, tgt], [0, tgt && !tgt.w && this.distTo(h, tgt) > 70, tgt]); break;
      case 7: { const c = cluster(400, 110, 3); tries.push([2, this.structs.some(s => !s.dead && s.team === 1 && !s.invul && this.distTo(h, s) < 130)], [0, !!c || struct, c || tgt], [1, near.length >= 2]); break; }
    }
    for (const [s, ok, who] of tries) {
      if (!ok || !ready(s)) continue;
      const tg = who && who !== h ? (who.w ? { x: who.cx, y: who.cy } : { x: who.x, y: who.y, unit: who }) : who === h ? { x: h.x, y: h.y } : null;
      if (this.heroCast(s, tg)) { h.aiDelay = t + 0.4; break; }
    }
  };
  return { HERO_ATK, HERO_HP, SK, AURA, AURA_R, HERO_NAMES, HERO_TITLES, rankMul, cdMul, durMul, auraVal };
});
