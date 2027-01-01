// 내 공격은 빛이 아니라 종이로 그린다. 빛 그림(고리, 별, 줄기)을 세 겹으로 오린 한지처럼 바꾸고, 빛을 더하는 대신 겹쳐 놓는다. 그래서 아무리 겹쳐도 하얗게 타지 않는다
// 구별 규칙: 내 공격 = 테두리와 얼굴이 없는 비치는 한지. 적 = 어두운 테두리와 얼굴과 그림자. 우리 편 = 하얀 오린 테두리와 이름표. 붉은 바닥 = 적의 공격만
{
  // [진하기, 크기] 빛마다 종이가 되었을 때의 값. 바탕이 되는 둥근 빛은 옅은 그늘만 남긴다
  const MAT = { glow: [.42, 1, 1], wave: [.8, 1], ring: [.75, 1], star: [.92, .92], spark: [1, 1], streak: [1, 1], swirl: [.62, 1], slash: [.72, 1], beam: [.4, 1], bolt: [.95, 1], flame: [.9, 1], fire: [.95, 1], bubble: [.5, 1], rune: [.42, 1, 1], sigil: [.6, 1, 1], clock: [.6, 1, 1], cut: [.85, 1], comet: [.9, 1], crack: [.8, 1, 1], shard2: [1, 1, 1] };
  const LUM = c => c[0] * .3 + c[1] * .59 + c[2] * .11, HAN = [.95, .87, .7];
  // 하얀 빛은 한지 빛으로, 너무 밝은 색은 낮춘다
  const dye = c => { const w = Math.min(c[0], c[1], c[2]), k = clamp((w - .62) / .38, 0, 1), q = [0, 1, 2].map(i => lerp(c[i], HAN[i], k * .85)), l = LUM(q), m = l > .74 ? .74 / l : 1; return [q[0] * m, q[1] * m, q[2] * m]; };
  papered = (name, o) => { const M = MAT[name] || [.6, 1, 1], a = o.a === undefined ? 1 : o.a, q = Object.assign({}, o, { add: 0, hot: 0, a: Math.min(.95, a * M[0] * (.45 + .55 * o.add)), c: dye(o.c || [1, 1, 1]) }); return [M[2] ? name : 'P_' + name, q, M[1]]; };
  // 원래 그림의 짙기를 세 층으로 끊어, 가장자리가 살짝 뜯긴 종이 세 장을 포갠 모양으로 만든다
  const noise = (() => { const S = 64, T = new Float32Array(S * S); let s = 9; for (let i = 0; i < T.length; i++) { s = (s * 16807) % 2147483647; T[i] = s / 2147483647; } const at = (x, y) => T[((y % S + S) % S) * S + (x % S + S) % S]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; })();
  const DONE = {}; // 점 하나하나를 셈해 오리는 그림이라 오래 걸린다. 한 번 오린 것은 두고 쓴다
  const cutout = (n, T) => cell('P_' + n, g => {
    if (DONE[n]) return void g.drawImage(DONE[n], 0, 0); const c = DONE[n] = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }); x.lineJoin = x.lineCap = 'round'; ARTF[n][1](x); const I = x.getImageData(0, 0, 512, 512), d = I.data, ss = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    for (let j = 0, p = 0; j < 512; j++) for (let i = 0; i < 512; i++, p += 4) {
      const r = d[p + 3] / 255; if (r < .015) { d[p + 3] = 0; continue; } const e = r + (noise(i / 11, j / 11) - .5) * .1 * (r < .97 ? 1 : 0), a1 = ss(T[0] - .02, T[0] + .02, e), a2 = ss(T[1] - .02, T[1] + .02, e), a3 = ss(T[2] - .02, T[2] + .02, e), sh = Math.exp(-(((e - T[1] + .05) / .045) ** 2)) * .16 + Math.exp(-(((e - T[2] + .05) / .045) ** 2)) * .16, fib = (noise(i / 3, j / 23) - .5) * .09 + (noise(i / 29 + 7, j / 4) - .5) * .06, v = clamp((.8 + .1 * a2 + .1 * a3 - sh + fib) * 255, 0, 255);
      d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = 255 * Math.max(a1 * .5, a2 * .78, a3 * .97);
    }
    x.putImageData(I, 0, 0); g.drawImage(c, 0, 0);
  });
  for (const n in MAT) if (!MAT[n][2] && !['spark', 'star', 'streak'].includes(n) && ARTF[n]) cutout(n, n === 'wave' ? [.1, .42, .9] : [.14, .42, .74]);
  // 자주 나오는 셋은 새로 오린다: 접은 별, 한지 조각, 제비꼬리 띠
  cell('P_star', g => { for (let i = 0; i < 8; i++) { const r0 = i % 2 ? 150 : 244, a = i * Math.PI / 4 - Math.PI / 2, b = a + Math.PI / 8, c = a - Math.PI / 8, t = [256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0], q = k => [256 + Math.cos(k) * 78, 256 + Math.sin(k) * 78]; for (const [k, col] of [[c, '#fffaf0'], [b, '#d8cdbb']]) { const m = q(k); g.fillStyle = col; g.beginPath(); g.moveTo(256, 256); g.lineTo(m[0], m[1]); g.lineTo(t[0], t[1]); g.closePath(); g.fill(); } } });
  cell('P_spark', g => { g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(96, 214); g.lineTo(306, 128); g.lineTo(424, 262); g.lineTo(206, 392); g.closePath(); g.fill(); g.fillStyle = '#d2c5b0'; g.beginPath(); g.moveTo(306, 128); g.lineTo(424, 262); g.lineTo(206, 392); g.closePath(); g.fill(); });
  cell('P_streak', g => { const y = 256, w = 40; g.fillStyle = 'rgba(214,200,178,.9)'; g.beginPath(); g.moveTo(14, y - w); g.lineTo(498, y - w * .8); g.lineTo(474, y); g.lineTo(498, y + w * .8); g.lineTo(14, y + w); g.lineTo(44, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,250,240,.97)'; g.beginPath(); g.moveTo(34, y - w * .5); g.lineTo(484, y - w * .4); g.lineTo(484, y + w * .3); g.lineTo(34, y + w * .4); g.closePath(); g.fill(); });
}
