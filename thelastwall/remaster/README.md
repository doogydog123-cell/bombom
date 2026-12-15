# Last Wall v0.94.0 alpha — isolated 3D rendering lab
- Production /thelastwall/index.html and cloud-save.mjs are unchanged.
- Upload the prepared assets directory here before opening index.html.
- Three.js r170 pinned through import map; external CDN connection required.
- Actual Quaternius GLB models, native skeletal animation, SkeletonUtils cloning, reusable actor pool, lower-frequency distant animation updates. Gun clips are aiming/locomotion poses, not dedicated gunfire animation. Weapon visibility is a proof of concept using included named parts, not full armor replacement.
- Scenario is synthetic and does not use production combat, progression or Firebase. No production game integration yet.
- QA: open this directory's index.html, verify window.__LASTWALL_3D__.state==='ready', inspect model/animation/weapon changes, death -> idle, 10/30/60/100/150/200 enemy counts, real FPS, draw calls, console and 404. Test 1366x768 and 390x844. No login needed in this isolated visual lab.
- Next: adapter from production entities and positions, rig retargeting, armor modules, rendering validation and frame budget before integration.

## v0.94.1
Weapon-specific melee motions, native gun aim and procedural recoil, event replay, fixed-size shot buffer and quality control. production-adapter.mjs is a read-only boundary based on real game field names, verified with fixtures only; not connected to live production. Equipment and enemy mappings are visual proxies. No new assets needed.
