/* HOMEBOUND movement reference resolver. Needs adapter.js. Chooses pictures and reports events only:
   speed, stamina, evade time, invulnerability, damage, noise radius and collision stay in the game.

   const move = HBMove.create({spec:HB_MOVE_SPEC, move:HB_MOVE_DATA, moveBase:'movement/', standing:HAS_DATA, standingBase:''});
   const r = move.pose({x,y,aim,moveAngle,legsAngle,weapon:'rifle',crouch:true,walking:true,run:false,cycle,action:'fire',t:.04,clock});
   move.draw(ctx, r);   r.sockets.muzzle, r.barrel ...                                                             */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function create({ spec, move, moveBase = '', standing = null, standingBase = '', images = null }) {
    if (!/^has\.movement\/1\./.test(spec?.schema)) throw Error('has.movement/1.x 파일이 아닙니다.');
    const set = {}, make = root.HBAtlas.create;
    for (const [id, d] of Object.entries(move)) set[id] = make(d, moveBase, images);
    if (standing) for (const w of Object.values(spec.weapons)) if (standing[w.standing]) set[w.standing] = make(standing[w.standing], standingBase, images);
    const legs = set[spec.legsAsset];
    const locomotion = p => p.crouch ? 'CrouchWalk' : p.run ? 'Run' : Math.abs(Math.cos(p.moveAngle - p.aim)) < .55 ? 'Strafe' : 'Walk';
    /* Distance-driven cycle. Feet stay planted until the rate cap is reached. Returns the new cumulative cycle. */
    function advance(clip, cycle, distance, dt) {
      const c = spec.clips[clip];
      return cycle + Math.min(distance / c.travelPerCycleGamePx, c.maxCyclesPerSec * dt);
    }
    /* Events crossed in (from, to]. On a fresh start pass from = -0.001 to include frame 0. */
    function crossed(frames, events, loop, from, to) {
      const out = [];
      for (let i = Math.floor(from) + 1; i <= Math.floor(to); i++) {
        if (i < 0 || (!loop && i >= frames)) continue;
        for (const event of events[i % frames] || []) out.push({ event, frame: i % frames });
      }
      return out;
    }
    function cycleEvents(clip, from, to) {
      const a = legs.data.animations[clip];
      return crossed(a.frames, a.events, true, from * a.frames + 1e-7, to * a.frames + 1e-7);
    }
    function actionEvents(weapon, clip, from, to) {           // seconds on the clip's own 12 fps clock
      const w = spec.weapons[weapon], a = (set[w.move].data.animations[clip] || legs.data.animations[clip]);
      return crossed(a.frames, a.events, a.loop, from * a.fps + 1e-7, to * a.fps + 1e-7);
    }
    /* Crouched legs keep their direction while aiming. They turn only when the waist would twist too far. */
    function turnLegs(legsAngle, aim) {
      return Math.abs(wrap(aim - legsAngle)) > spec.legsTurnLimitDeg * Math.PI / 180 ? aim : legsAngle;
    }
    const ACTION = { aim: 'Aim', fire: 'Fire', reload: 'Reload', melee: 'Melee', grenadePrepare: 'GrenadePrepare', grenadeCharge: 'GrenadeCharge', grenadeThrow: 'GrenadeThrow', hit: 'Hit' };
    function pose(p) {
      const w = spec.weapons[p.weapon || 'rifle'], crouchArt = set[w.move], stand = set[w.standing], t = Math.max(0, p.t || 0), clock = p.clock || 0;
      const base = { x: p.x, y: p.y, aim: p.aim, target: p.target };
      if (p.action === 'roll') {
        const r = crouchArt.sample({ ...base, aim: p.moveAngle, target: null }, 'Roll', t * 12 + 1e-7, { zones: !!p.zones });
        return Object.assign(r, { art: crouchArt, legsClip: 'Roll' });
      }
      const shift = p.action === 'down' ? 'CrouchDown' : p.action === 'up' ? 'CrouchUp' : '';
      const moving = p.walking && !shift && !(p.crouch && p.action === 'fire');
      let legsClip = shift || (moving ? locomotion(p) : p.crouch ? 'CrouchIdle' : 'Idle');
      let legsArt = legs, legsFrame = shift ? t * 12 : moving ? (p.cycle || 0) * legs.data.animations[legsClip].frames : 0;
      if (legsClip === 'Idle') { legsArt = set.courier || legs; if (!set.courier) { legsClip = 'Walk'; legsFrame = 3; } else legsFrame = clock * 12; }
      let art, key, frame;
      const act = ACTION[p.action];
      if (shift) { art = crouchArt; key = shift; frame = t * 12; }
      else if (act) {
        const low = p.crouch && crouchArt.data.animations['Crouch' + act];
        art = low ? crouchArt : stand?.data.animations[act] ? stand : set.courier; key = low ? 'Crouch' + act : act;
        // No picture for this action: keep the closest hold instead of failing.
        if (!art?.data.animations[key]) { art = crouchArt; key = 'CrouchIdle'; }
        frame = (act === 'Aim' ? clock : t) * 12;
      } else if (p.crouch) {
        const own = moving && crouchArt.data.animations.CrouchWalk;
        art = crouchArt; key = own ? 'CrouchWalk' : 'CrouchIdle'; frame = own ? legsFrame : clock * 8;
      } else {
        const own = moving && crouchArt.data.animations[legsClip];
        if (own) { art = crouchArt; key = legsClip; frame = legsFrame; }
        else { art = stand || crouchArt; key = stand ? (stand.data.animations.Aim && moving ? 'Aim' : 'Idle') : 'CrouchIdle'; frame = clock * 12; }
      }
      const gun = ['Aim', 'Fire', 'CrouchAim', 'CrouchFire', 'CrouchIdle', 'CrouchWalk', 'Idle', 'Walk', 'Run', 'Strafe'].includes(key) && p.weapon !== 'bat';
      const r = art.sample({ ...base, moveAngle: moving ? p.moveAngle : p.legsAngle ?? p.aim }, key, frame + 1e-7,
        { split: true, continuous: true, legsAtlas: legsArt, legsClip, legsFrame: Math.floor(legsFrame + 1e-7), align: gun, zones: !!p.zones });
      return Object.assign(r, { art, legsClip, legsArt });
    }
    return { spec, atlases: set, pose, advance, cycleEvents, actionEvents, turnLegs, locomotion,
      draw: (ctx, r) => r.art.draw(ctx, r), ready: r => r.art.ready(r),
      duration: (weapon, clip) => { const a = set[spec.weapons[weapon].move].data.animations[clip] || legs.data.animations[clip]; return a.frames / a.fps; },
      evading: t => { const e = spec.clips.Roll.roll.evadeFrames, f = Math.floor(t * 12 + 1e-7); return f >= e[0] && f < e[1]; } };
  }
  root.HBMove = { create, TAU };
})(typeof window !== 'undefined' ? window : globalThis);
