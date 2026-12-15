# ORDR release verification

Current build: v0.9.86 (release candidate).

Run `node ordr/tests/regression.cjs` from the repository root. CI runs on relevant pushes. The suite checks JS parsing, versions, round transitions, graph serialization, combat primitives, fixed-step integration using a synthetic guaranteed-clear attacker, and content references. It does not prove actual solo clear balance, visual quality, FPS, or Firebase behavior.

## Manual release gates

- [ ] Open deployed Pages with a Google account; confirm displayed HTML/JS version and no console errors.
- [ ] Start fresh on each difficulty; record strategy, round reached, story progress, loss reason and elapsed game time. Do not use debug units.
- [ ] Check 35R story deadlines, 50R transition and 55/60/65R bosses.
- [ ] Save during a wave with queued skills, reload, resume, verify resources, units, timers and selection. Repeat on a second device; check offline backup/conflict handling without overwriting a valid slot.
- [ ] Play at 1x and 4x, including late-game stress; record FPS and simulation time; verify mobile/desktop input, audio and effects.
- [ ] Verify actual clear balance and remaining approximate or locked original mechanics before marking v1.0.0.

No release promotion is implied by CI alone.
