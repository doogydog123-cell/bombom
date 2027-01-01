// 변신과 고유 기술에 쓰는 임시 그림과 아이콘. art2.js 다음, gfx.js 앞에 불러온다
// 빛의 창: 끝이 아래(y=500)를 본다
cell('spear', g => {
  g.shadowColor = '#ffdc8a'; g.shadowBlur = 34; P(g, 'M256 506 C244 440 232 380 230 318 L244 190 L244 20 L268 20 L268 190 L282 318 C280 380 268 440 256 506Z', '#fff6d6', 0); g.shadowBlur = 0;
  P(g, 'M256 506 C244 440 232 380 230 318 L256 292 L282 318 C280 380 268 440 256 506Z', lin(g, 226, 0, 286, 0, '#fffdf2', '#ffe9ae', '#e9b94e'), 7, '#a9772a'); L(g, [[256, 306], [256, 484]], '#ffffff', 5);
  P(g, 'M246 300 L246 26 C246 12 266 12 266 26 L266 300Z', lin(g, 244, 0, 268, 0, '#ffffff', '#f2c75c'), 6, '#a9772a');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P(g, `M${256 + s * 8} ${300 - i * 22} C${256 + s * (50 + i * 6)} ${290 - i * 34} ${256 + s * (92 - i * 8)} ${262 - i * 38} ${256 + s * (108 - i * 14)} ${204 - i * 34} C${256 + s * (74 - i * 6)} ${230 - i * 30} ${256 + s * 40} ${250 - i * 26} ${256 + s * 8} ${268 - i * 22}Z`, i % 2 ? '#ffffff' : '#fff3cf', 6, '#b98a35');
  E(g, 256, 300, 17, 17, '#7fd0ff', 6, 0, '#a9772a'); E(g, 251, 294, 5, 5, '#fff');
});
// 심연의 손: 펼친 손과 움켜쥔 손. 밑동은 y=490
{
  const glow = (g, d, c0, c1) => { g.shadowColor = '#b05cff'; g.shadowBlur = 26; P(g, d, lin(g, 0, 60, 0, 490, c0, c1, '#150a26'), 9, '#e0a8ff'); g.shadowBlur = 0; };
  cell('hand', g => {
    const fin = (x0, y0, x1, y1, x2, y2, w) => { const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, c = Math.cos(a) * w, s = Math.sin(a) * w; return `M${x0 - c} ${y0 - s} Q${x1 - c * 1.1} ${y1 - s * 1.1} ${x2} ${y2} Q${x1 + c * 1.1} ${y1 + s * 1.1} ${x0 + c} ${y0 + s}Z`; };
    glow(g, fin(176, 300, 96, 250, 74, 128, 30), '#6a2fb5', '#38175f'); for (const q of [[198, 236, 160, 130, 176, 26, 27], [246, 222, 246, 110, 268, 2, 28], [294, 236, 326, 134, 354, 40, 27], [330, 268, 390, 196, 432, 116, 24]]) glow(g, fin(...q), '#7b3cc8', '#38175f');
    glow(g, 'M170 250 C176 206 336 200 348 258 C360 320 326 352 318 392 L330 492 L188 492 L198 392 C176 356 160 312 170 250Z', '#5a2899', '#2a1248'); E(g, 258, 296, 38, 32, '#e6b8ff', 0, 0); E(g, 258, 296, 22, 20, '#ffffff', 0); for (const [a, b, c, d] of [[204, 250, 212, 200], [250, 236, 252, 184], [302, 248, 312, 202]]) L(g, [[a, b], [c, d]], '#c98cff', 6);
  });
  cell('fist', g => {
    glow(g, 'M150 300 C130 220 190 150 262 152 C346 150 388 222 368 306 C356 356 326 372 320 402 L330 492 L188 492 L198 402 C182 372 160 350 150 300Z', '#6a2fb5', '#2a1248');
    for (const [x, y, w] of [[176, 214, 30], [226, 188, 32], [280, 188, 32], [332, 214, 29]]) glow(g, `M${x - w} ${y + 10} C${x - w} ${y - 40} ${x + w} ${y - 40} ${x + w} ${y + 10} C${x + w} ${y + 74} ${x - w * .2} ${y + 96} ${x - w * .5} ${y + 104} C${x - w} ${y + 80} ${x - w} ${y + 44} ${x - w} ${y + 10}Z`, '#8a48dc', '#451c78');
    glow(g, 'M140 316 C150 284 230 284 292 318 C304 340 280 362 250 356 C210 348 160 352 140 316Z', '#7b3cc8', '#38175f'); L(g, [[190, 316], [270, 330]], '#e6b8ff', 6);
  });
}
// 그믐 낫: 돌면서 날아가는 큰 초승달
cell('cresc', g => { g.shadowColor = '#b05cff'; g.shadowBlur = 40; const d = 'M300 24 C120 30 26 150 40 280 C54 410 170 492 300 488 C196 450 138 366 140 262 C142 150 200 66 300 24Z'; P(g, d, lin(g, 40, 0, 300, 0, '#ffffff', '#d9a8ff', '#6a2fb5'), 9, '#2a1248'); g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(new Path2D('M262 44 C128 74 58 160 62 276 C68 380 146 456 244 474')); });
// 검은 달: 보랏빛 테를 두른 검은 원
cell('dmoon', g => { g.fillStyle = rad(g, 256, 256, 256, [0, 'rgba(170,90,255,0)'], [.62, 'rgba(180,96,255,.95)'], [.7, 'rgba(236,200,255,1)'], [.78, 'rgba(150,70,240,.55)'], [1, 'rgba(90,30,170,0)']); g.fillRect(0, 0, 512, 512); E(g, 256, 256, 170, 170, rad(g, 226, 220, 210, [0, '#2c1650'], [.6, '#150a28'], [1, '#07030f'])); g.lineWidth = 7; g.strokeStyle = '#f0d6ff'; g.beginPath(); g.arc(256, 256, 168, 2.2, 4.6); g.stroke(); });
// 멈춘 시계의 판
cell('clock', g => { g.strokeStyle = '#fff'; for (const [r, w] of [[240, 8], [222, 3], [96, 4]]) { g.lineWidth = w; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, b = i % 5 ? 212 : i % 15 ? 190 : 172; g.lineWidth = i % 5 ? 3 : i % 15 ? 9 : 15; g.beginPath(); g.moveTo(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218); g.lineTo(256 + Math.cos(a) * b, 256 + Math.sin(a) * b); g.stroke(); } });
// 빛의 표식
cell('sigil', g => { g.shadowColor = '#fff'; g.shadowBlur = 22; g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 176, 0, 7); g.stroke(); P(g, 'M256 36 Q270 242 476 256 Q270 270 256 476 Q242 270 36 256 Q242 242 256 36Z', '#fff', 0); g.shadowBlur = 0; E(g, 256, 256, 30, 30, '#fff', 0); });

// ── 아이콘
const LT = '#ffd977', DK = '#8a4be0'; // 빛과 어둠
Object.assign(ICO, {
  // 빛, 어둠, 반반
  lt: g => { E(g, 64, 64, 50, 50, '#ffefc0', 6); E(g, 64, 64, 34, 34, LT, 0); E(g, 52, 50, 11, 8, '#fff', 0, -.6); }, dk: g => { E(g, 64, 64, 50, 50, '#3a2163', 6); crescent(g, 66, 64, 34, '#c79bff', 0); },
  bt: g => { E(g, 64, 64, 50, 50, '#3a2163', 6); g.save(); g.beginPath(); g.rect(0, 0, 64, 128); g.clip(); E(g, 64, 64, 47, 47, LT); g.restore(); E(g, 64, 41, 23, 23, LT); E(g, 64, 87, 23, 23, '#3a2163'); E(g, 64, 41, 7, 7, '#3a2163'); E(g, 64, 87, 7, 7, LT); },
  // 천사
  spear: g => { for (const [x, y, s] of [[34, 4, .8], [94, 10, .8], [64, 0, 1.15]]) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0 104 L-10 72 L-4 62 L-4 4 L4 4 L4 62 L10 72Z', '#fff6d6', 5 / s); P(g, 'M-5 62 L-24 46 L-6 48Z', '#fff', 4 / s); P(g, 'M5 62 L24 46 L6 48Z', '#fff', 4 / s); E(g, 0, 62, 5, 5, '#7fd0ff', 3); g.restore(); } E(g, 64, 118, 44, 7, LT, 4); },
  plume: g => { for (let i = 0; i < 5; i++) { g.save(); g.translate(64, 64); g.rotate(i / 5 * 6.283); g.scale(.86, .86); g.translate(26, -10); g.rotate(.5); P(g, 'M-18 14 C-8 -16 18 -28 38 -26 C36 -4 16 14 -8 18Z', i % 2 ? '#fff' : '#ffefc0', 5); L(g, [[-16, 14], [24, -16]], '#c99a3e', 3); g.restore(); } E(g, 64, 64, 12, 12, '#7fd0ff', 5); },
  halo: g => { for (const [r, w, c] of [[52, 10, LT], [30, 8, '#fff3cf']]) { g.lineWidth = w + 7; g.strokeStyle = INK; g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } E(g, 64, 64, 11, 11, '#7fd0ff', 5); for (const a of [.8, 2.36, 3.93, 5.5]) P(g, `M${64 + Math.cos(a) * 41 - 7} ${64 + Math.sin(a) * 41} l7 -8 l7 8 l-7 8Z`, '#fff', 3); },
  wish: g => { E(g, 44, 92, 24, 20, '#c9a56a', 5); for (const x of [36, 53]) L(g, [[x - 5, 88], [x + 4, 94]], INK, 4); L(g, [[48, 66], [62, 48]], '#fff3cf', 7); g.save(); g.translate(84, 34); P(g, 'M0 -32 L9 -10 L32 -8 L14 7 L20 30 L0 17 L-20 30 L-14 7 L-32 -8 L-9 -10Z', '#ffefa8', 6); g.restore(); for (const [x, y] of [[108, 78], [94, 100], [22, 44]]) P(g, `M${x} ${y - 9} l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3Z`, '#fff', 3); },
  // 악마
  legion: g => { for (const [x, y, s, c] of [[30, 44, .72, '#5a3a96'], [98, 44, .72, '#5a3a96'], [64, 62, 1.1, '#3a2163']]) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-30 46 C-36 0 -26 -38 0 -38 C26 -38 36 0 30 46 L16 36 L0 48 L-16 36Z', c, 6 / s); P(g, 'M-17 -4 L-3 2 L-14 10Z', '#e6b8ff', 0); P(g, 'M17 -4 L3 2 L14 10Z', '#e6b8ff', 0); P(g, 'M-20 -30 L-26 -50 L-8 -37Z', c, 4 / s); P(g, 'M20 -30 L26 -50 L8 -37Z', c, 4 / s); g.restore(); } },
  hands: g => { P(g, 'M40 122 C42 92 26 84 14 56 C24 52 34 62 40 70 C36 46 34 28 40 14 C50 22 52 42 54 58 C56 38 60 18 70 8 C78 22 74 44 72 60 C80 42 88 28 100 24 C104 40 94 58 88 72 C96 66 106 64 114 68 C106 90 90 94 88 122Z', '#6a2fb5', 6); E(g, 64, 84, 12, 10, '#f0d6ff', 0); E(g, 64, 120, 52, 7, '#241338', 4, 0, '#c79bff'); },
  scythe: g => { P(g, 'M100 8 C44 2 6 40 10 78 C30 50 58 42 82 46Z', '#d9b0ff', 6); L(g, [[94, 12], [52, 120]], INK, 14); L(g, [[94, 12], [52, 120]], '#7a5a9c', 7); E(g, 88, 28, 9, 9, CHI, 4); },
  blackm: g => { E(g, 64, 64, 55, 55, '#c79bff', 5); E(g, 64, 64, 42, 42, '#150a28', 4); g.lineWidth = 5; g.strokeStyle = '#f0d6ff'; g.beginPath(); g.arc(64, 64, 34, 2.4, 4.4); g.stroke(); for (const [x, y, r] of [[14, 24, 5], [112, 100, 6], [108, 20, 4], [18, 106, 4]]) E(g, x, y, r, r, '#8a4be0', 3); },
  // 각성
  cross: g => { const b = (a, c, k) => { g.save(); g.translate(64, 64); g.rotate(a); P(g, 'M-60 0 Q0 -15 60 0 Q0 15 -60 0Z', c, 6, k); g.restore(); }; b(-.72, '#39426e', '#b9c4e4'); b(.72, '#ffffff', INK); E(g, 64, 64, 8, 8, '#ffe08a', 4); },
  twin: g => { for (const [x, c, d] of [[42, '#f6f3ec', '#e4eaf8'], [86, '#39426e', '#2b3254']]) { P(g, `M${x - 26} 120 C${x - 22} 84 ${x - 14} 70 ${x} 68 C${x + 14} 70 ${x + 22} 84 ${x + 26} 120Z`, c, 6); E(g, x, 44, 22, 24, d, 6); E(g, x, 50, 14, 15, '#ffe9dc', 0); E(g, x - 6, 50, 3, 4, INK); E(g, x + 6, 50, 3, 4, INK); } },
  clock: g => { E(g, 64, 64, 52, 52, '#f6f3ec', 6); g.save(); g.beginPath(); g.rect(64, 0, 64, 128); g.clip(); E(g, 64, 64, 49, 49, '#39426e'); g.restore(); for (let i = 0; i < 12; i++) { const a = i * .5236; L(g, [[64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44], [64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36]], i > 3 && i < 9 ? INK : '#fff', i % 3 ? 3 : 6); } L(g, [[64, 64], [64, 32]], '#8a94c0', 7); L(g, [[64, 64], [42, 76]], '#8a94c0', 7); E(g, 64, 64, 7, 7, CHI, 4); },
  sunmoon: g => { g.beginPath(); g.ellipse(64, 64, 56, 28, -.6, 0, 7); g.lineWidth = 4; g.strokeStyle = '#8a94c0'; g.stroke(); E(g, 36, 82, 26, 26, '#ffd35c', 6); E(g, 28, 74, 7, 6, '#fff6cf', 0); E(g, 92, 44, 26, 26, '#39426e', 6); crescent(g, 93, 44, 18, '#dfe8ff', 0); },
  // 몸에 밴 움직임
  glide: g => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P(g, `M64 ${70 + i * 8} C${64 + s * 22} ${50 + i * 8} ${64 + s * 44} ${24 + i * 14} ${64 + s * (60 - i * 8)} ${20 + i * 18} C${64 + s * (58 - i * 8)} ${54 + i * 12} ${64 + s * 30} ${76 + i * 8} 64 ${84 + i * 8}Z`, i % 2 ? '#ffefc0' : '#fff', 4); E(g, 64, 84, 10, 20, LT, 5); },
  drag: g => { g.save(); g.translate(64, 64); for (let i = 0; i < 3; i++) { g.rotate(2.094); P(g, 'M4 -14 C40 -30 58 -8 54 22 C44 2 24 -4 10 8Z', i % 2 ? '#c79bff' : '#8a4be0', 5); } g.restore(); E(g, 64, 64, 14, 14, '#150a28', 5, 0, '#e0a8ff'); },
  trace: g => { L(g, [[24, 98], [64, 22], [106, 96], [24, 98]], INK, 13); L(g, [[24, 98], [64, 22], [106, 96], [24, 98]], '#dfe8ff', 6); for (const [x, y, c] of [[24, 98, '#fff'], [64, 22, '#39426e'], [106, 96, '#ffe08a']]) E(g, x, y, 13, 13, c, 5); },
});
