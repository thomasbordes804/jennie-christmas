/* Light and life: a dim layer with warm pools around every lamp, and one canvas per place where things move.
   Both share the drawing's own coordinates, and moving things pass behind whatever stands in front of them. */
window.Life = (function () {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a), any = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const wob = (t, p) => (Math.sin(t + p) + Math.sin(t * 2.3 + p * 1.7) * .6 + Math.sin(t * 5.1 + p * 3.1) * .3) / 1.9; // a flame's kind of irregular
  const views = {}; let cur = null, clock = 0, last = 0, slow = 0, quality = 1;
  const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* ---------- reading the drawing ---------- */
  function mat(s) {
    let m = new DOMMatrix(); if (!s) return m;
    s.replace(/(\w+)\(([^)]*)\)/g, (_, f, a) => { const n = a.trim().split(/[\s,]+/).map(Number); m = f === 'translate' ? m.translate(n[0], n[1] || 0) : f === 'scale' ? m.scale(n[0], n[1] == null ? n[0] : n[1]) : m.translate(n[1] || 0, n[2] || 0).rotate(n[0]).translate(-(n[1] || 0), -(n[2] || 0)); });
    return m;
  }
  const roams = g => g === 'pip' || g === 'miaou' || /walk$/.test(g || '');
  function open(S) { const o = []; S.forEach(s => { if (/walk$/.test(s.group)) return; if (!s.group) { o.push(Object.assign({ M: s.t ? mat(s.t) : null }, s)); return; } const g = mat(s.tf); s.items.forEach(i => o.push(Object.assign({}, i, { group: s.group, fg: s.fg, M: i.t ? g.multiply(mat(i.t)) : g }))); }); return o; }
  function pathOf(s) { if (s.P) return s.P; let p = new Path2D(s.d); if (s.M) { const q = new Path2D(); q.addPath(p, s.M); p = q; } return s.P = p; }
  const LIGHTS = new Set(['lamp', 'bulb', 'lanternglass', 'moon', 'star', 'lamplight', 'clockface', 'dome', 'dial', 'flame', 'flamecore', 'xstar', 'juketube', 'carlight', 'shade', 'vlantern', 'reclabel']);
  const shines = s => s.role === 'window' ? s.lit && !s.off : LIGHTS.has(s.role) || (s.role === 'ornament' && s.k === 'light');
  const airy = s => s.k === 'glow' || s.role === 'glow' || s.role === 'star' || s.role === 'flake';

  /* ---------- small drawn things ---------- */
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const sprites = {};
  function glow(c) { // a soft round light
    if (sprites[c]) return sprites[c]; const s = cnv(128, 128), x = s.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64), h = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).join();
    [[0, 1], [.12, .8], [.3, .42], [.55, .15], [.8, .035], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(${h},${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return sprites[c] = s;
  }
  const light = (x, c, cx, cy, r, a) => { if (a <= 0) return; x.globalAlpha = Math.min(1, a); x.drawImage(glow(c), cx - r, cy - r, r * 2, r * 2); };
  function puffs(x, t, p) { // smoke or steam, drawn from the clock alone
    for (let i = 0; i < p.n; i++) {
      const age = (t * p.v + i / p.n + p.p) % 1, a = Math.sin(age * Math.PI) * p.a * (1 - age * .3), X = p.x + Math.sin(age * 5 + p.p * 9 + i) * 5 * p.s * age + age * p.lean * p.s, Y = p.y - age * p.h * p.s, r = (2.5 + age * p.g) * p.s;
      if (p.line) { x.globalAlpha = a * 2.2; x.strokeStyle = p.c; x.lineWidth = 1.1; x.beginPath(); x.arc(X, Y, r * .8, age * 4 + i, age * 4 + i + 4.2); x.stroke(); } else light(x, p.c, X, Y, r * 1.9, a);
    }
  }
  function cloudShape(st, w) {
    const c = cnv(w, w * .24), x = c.getContext('2d'), W = c.width, H = c.height;
    if (st.mode === 'line') { x.strokeStyle = st.ink; x.lineWidth = 1.5; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { const y = H * (.3 + i * .16), a = W * rnd(.05, .25), b = W * rnd(.7, .95); x.globalAlpha = .55; x.beginPath(); x.moveTo(a, y); for (let q = a; q < b; q += 22) x.quadraticCurveTo(q + 11, y - rnd(2, 7), q + 22, y + rnd(-1, 1)); x.stroke(); } return c; }
    x.fillStyle = st.cloud;
    if (st.mode === 'flat') { x.globalAlpha = 1; const r = H * .28; [[.5, .72, .44], [.36, .5, .2], [.6, .42, .16]].forEach(([cx, cy, hw]) => { x.beginPath(); x.roundRect(W * (cx - hw), H * cy - r * .55, W * hw * 2, r * 1.1, r * .55); x.fill(); }); return c; }
    for (let i = 0; i < 16; i++) { const cx = W * rnd(.2, .8), cy = H * rnd(.4, .62), rx = W * rnd(.12, .2), ry = H * rnd(.1, .3); x.save(); x.translate(cx, cy); x.scale(rx / 64, ry / 64); x.globalAlpha = .34; x.drawImage(glow(st.cloud), -64, -64); x.restore(); }
    return c;
  }
  function gull(x, X, Y, s, flap, c) { x.globalAlpha = .85; x.strokeStyle = c; x.lineWidth = Math.max(1, 1.7 * s); x.lineCap = 'round'; const f = Math.sin(flap) * 4 * s; x.beginPath(); x.moveTo(X - 11 * s, Y - f); x.quadraticCurveTo(X - 5 * s, Y - 5 * s - f * .4, X, Y); x.quadraticCurveTo(X + 5 * s, Y - 5 * s - f * .4, X + 11 * s, Y - f); x.stroke(); }
  const box = (x, st, X, Y, W, H, r, fill, w) => { x.beginPath(); x.roundRect(X, Y, W, H, r); x.fillStyle = fill; x.fill(); if (st.key) { x.strokeStyle = st.key; x.lineWidth = w || 1.2; x.stroke(); } };

  function tram(x, st, X, Y, s, t) { // the 28, seen from up here
    x.save(); x.translate(X, Y); x.scale(s, s); x.globalAlpha = 1;
    x.strokeStyle = st.key || st.ink; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-2, -25); x.lineTo(5, -36); x.stroke();
    box(x, st, -27, -24, 54, 5, 2.4, st.tram[1]); box(x, st, -25, -19, 50, 18, 2.5, st.tram[0]);
    x.fillStyle = st.gold; for (let i = 0; i < 5; i++) x.fillRect(-21.5 + i * 9, -16, 6.4, 7.5);
    x.fillStyle = st.tram[1]; x.fillRect(-25, -7, 50, 2.2);
    x.globalCompositeOperation = 'lighter'; light(x, st.gold, 0, -11, 46, .3); light(x, st.gold, 27, -6, 15, .8); x.restore();
  }
  function train(x, st, X, Y, s) { // the elevated train, three cars
    x.save(); x.translate(X, Y); x.scale(s, s); x.globalAlpha = 1;
    for (let c = 0; c < 3; c++) { const o = c * 58; box(x, st, o, -20, 55, 19, 2.5, st.train, .8); x.fillStyle = st.trainline; x.fillRect(o + 1, -6, 53, 2); x.fillStyle = st.gold; for (let i = 0; i < 6; i++) x.fillRect(o + 4 + i * 8.4, -16, 5.6, 7); }
    x.globalCompositeOperation = 'lighter'; light(x, st.gold, 86, -10, 100, .07); light(x, '#fff1c8', 172, -8, 13, .7); x.restore();
  }
  function ferry(x, st, X, Y, s, dir, t) {
    x.save(); x.translate(X, Y + Math.sin(t * 1.3) * .6); x.scale(s * dir, s); x.globalAlpha = 1;
    x.strokeStyle = st.wake; x.lineWidth = 1; x.globalAlpha = .5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-32 - i * 12, 3 + i * 2); x.lineTo(-44 - i * 20, 3 + i * 2); x.stroke(); } x.globalAlpha = 1;
    x.beginPath(); x.moveTo(-32, -7); x.lineTo(36, -7); x.lineTo(28, 3); x.lineTo(-28, 3); x.closePath(); x.fillStyle = st.hull; x.fill(); if (st.key) { x.strokeStyle = st.key; x.lineWidth = 1; x.stroke(); }
    box(x, st, -22, -17, 38, 10, 1.5, st.cabin, 1); x.fillStyle = st.gold; for (let i = 0; i < 5; i++) x.fillRect(-19 + i * 7, -14.5, 4.4, 4.6);
    for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(-26 + i * 9, -22 + Math.sin(i / 6 * Math.PI) * 2.5, 1.2, 0, TAU); x.fill(); }
    for (let i = 0; i < 5; i++) { x.globalAlpha = .34 + .2 * Math.sin(t * 2.4 + i * 1.7); x.fillRect(-20 + i * 8 + Math.sin(t * 2 + i) * 2, 6 + i % 3 * 3.4, 7, 1.3); }
    x.globalCompositeOperation = 'lighter'; light(x, st.gold, 0, -11, 52, .3); x.restore();
  }
  function sleigh(x, X, Y, t, st) { // very small, very far away
    x.save(); x.translate(X, Y); x.globalAlpha = .82; x.strokeStyle = x.fillStyle = '#ffe3ad'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 1.3;
    for (let i = 0; i < 14; i++) { const a = (t * .9 + i / 14) % 1; x.globalAlpha = .7 * (1 - a); x.beginPath(); x.arc(58 + a * 74 + Math.sin(i * 7) * 5, 5 + Math.sin(i * 3.1 + t) * 3 + a * 9, 1.3 * (1 - a) + .3, 0, TAU); x.fill(); } x.globalAlpha = .82;
    x.beginPath(); x.moveTo(26, 9); x.quadraticCurveTo(28, 13, 34, 13); x.lineTo(56, 13); x.moveTo(33, 13); x.lineTo(34, 8); x.moveTo(50, 13); x.lineTo(50, 8); x.stroke(); x.beginPath(); x.moveTo(29, -2); x.quadraticCurveTo(29, 8, 36, 8); x.lineTo(50, 8); x.quadraticCurveTo(57, 6, 57, -6); x.quadraticCurveTo(50, -1, 44, 1); x.lineTo(33, 1); x.closePath(); x.fill();
    x.beginPath(); x.arc(41, -5, 3.4, 0, TAU); x.fill(); x.beginPath(); x.moveTo(38, -7); x.lineTo(46, -13); x.lineTo(44.5, -6); x.closePath(); x.fill();
    [-26, 0].forEach((a, i) => { const h = Math.sin(t * 6 + i * 2) * 2.6; x.save(); x.translate(a, Math.sin(t * 3 + i) * 1.2); x.beginPath(); x.ellipse(0, 0, 7.6, 3.4, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-6, -1); x.lineTo(-10, -7); x.lineTo(-14, -6.4); x.moveTo(-10, -7); x.lineTo(-9, -13); x.moveTo(-9.4, -10); x.lineTo(-6, -13); x.moveTo(-10, -8); x.lineTo(-12.6, -12.6); x.moveTo(-5, 2); x.lineTo(-7 - h, 8); x.moveTo(-3, 2.4); x.lineTo(-2 + h, 8.4); x.moveTo(5, 2); x.lineTo(4 + h, 8); x.moveTo(6, 1.6); x.lineTo(9 - h, 7.6); x.stroke(); x.restore(); });
    x.lineWidth = .7; x.beginPath(); x.moveTo(-32, -3); x.lineTo(30, -1); x.stroke(); x.globalCompositeOperation = 'lighter'; light(x, '#ff7a5a', -40, -6, 7, .9); x.restore();
  }
  function walker(x, st, X, Y, h, p, dir, w) { // someone out for a walk, seen from the side
    const s = h / 100, sw = Math.sin(p) * 13, bob = Math.abs(Math.cos(p)) * 2.4; x.save(); x.translate(X, Y); x.scale(s * dir, s); x.globalAlpha = w.a || 1; x.lineCap = 'round'; x.lineJoin = 'round';
    x.fillStyle = st.shade; x.globalAlpha *= .28; x.beginPath(); x.ellipse(-3, 0, 24, 3.6, 0, 0, TAU); x.fill(); x.globalAlpha = w.a || 1;
    if (w.sled) { x.strokeStyle = '#8a5a3c'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(-76, -3); x.lineTo(-46, -3); x.quadraticCurveTo(-39, -3, -39, -11); x.moveTo(-74, -10); x.lineTo(-44, -10); x.moveTo(-68, -10); x.lineTo(-68, -3); x.moveTo(-52, -10); x.lineTo(-52, -3); x.stroke(); x.fillStyle = '#b3322e'; x.fillRect(-72, -24, 17, 14); x.fillStyle = '#4f7f64'; x.fillRect(-55, -20, 11, 10); x.strokeStyle = '#6b4a38'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-40, -9); x.lineTo(-8, -44); x.stroke(); }
    x.strokeStyle = w.legs; x.lineWidth = 8; [sw, -sw].forEach(q => { x.beginPath(); x.moveTo(0, -36); x.lineTo(q * .55, -18); x.lineTo(q, -3); x.stroke(); });
    x.translate(0, -bob);
    x.beginPath(); x.moveTo(-9, -74); x.quadraticCurveTo(-17, -50, -17, -28); x.lineTo(16, -28); x.quadraticCurveTo(14, -54, 9, -74); x.quadraticCurveTo(0, -80, -9, -74); x.closePath(); x.fillStyle = w.coat; x.fill(); if (st.key) { x.strokeStyle = st.key; x.lineWidth = 2.4; x.stroke(); }
    x.strokeStyle = w.coat; x.lineWidth = 8; x.beginPath(); x.moveTo(1, -68); x.lineTo(sw * .5 + 3, -44); x.stroke(); if (w.bag) { x.fillStyle = w.bag; x.fillRect(sw * .5 - 4, -44, 14, 15); }
    x.fillStyle = w.skin; x.beginPath(); x.arc(2, -86, 9, 0, TAU); x.fill(); x.fillStyle = w.hair; x.beginPath(); x.arc(-.5, -88, 10, Math.PI * .72, Math.PI * 1.92); x.closePath(); x.fill();
    if (w.hat) { x.fillStyle = w.hat; x.beginPath(); x.arc(1, -90, 10, Math.PI, TAU); x.fill(); x.beginPath(); x.arc(1, -101, 3.4, 0, TAU); x.fillStyle = '#f3ead6'; x.fill(); }
    x.strokeStyle = w.scarf; x.lineWidth = 6; x.beginPath(); x.moveTo(-6, -75); x.lineTo(9, -75); x.stroke(); x.beginPath(); x.moveTo(-7, -74); x.quadraticCurveTo(-16, -72, -22 - Math.sin(p * .7) * 3, -64 + Math.cos(p) * 3); x.stroke(); x.restore();
  }

  /* ---------- what lives where ----------
     amb: the colour of the dark; pools: [x, y, radius, colour, strength, squash]; glows: [x, y, radius, colour, strength, flicker, speed] */
  const bank = [[104, 622, 34], [205, 601, 30], [292, 583, 26], [365, 568, 22], [428, 555, 20], [482, 544, 17], [527, 535, 15], [1495, 622, 34], [1394, 601, 30], [1308, 583, 26], [1234, 568, 22], [1172, 555, 20], [1117, 544, 17], [1071, 534, 15]];
  const railBulbs = []; for (let i = 0; i < 27; i++) { const X = i < 14 ? 22 + 47 * i : 1008 + 47 * (i - 14); if (X < 1600) railBulbs.push([X, 793 + ((X - 800) / 800) ** 2 * 38]); }
  const FOLK = (a, b, c, d) => [{ coat: a, scarf: '#c4453c', legs: d, skin: '#d6a685', hair: '#241a16', hat: '#c4453c' }, { coat: b, scarf: '#ead9b8', legs: d, skin: '#c99676', hair: '#3a261c', bag: '#c9973f' }, { coat: c, scarf: '#4f7f64', legs: d, skin: '#e0b494', hair: '#6b4630', hat: '#4f7f64', sled: 1 }, { coat: '#6a5a52', scarf: '#d9a441', legs: d, skin: '#a87a5a', hair: '#17110e', bag: '#b3322e' }];
  const LISBON = {
    pools: [[1212, 420, 430, '#ffd9a6', .95], [1212, 430, 170, '#ffffff', .7], [700, 330, 330, '#ffdcae', .42, .55], [760, 700, 380, '#e9c3a4', .5, .8], [360, 590, 170, '#ffd9ac', .45], [1390, 112, 240, '#c9d4f4', .55], [700, 420, 760, '#c9a8a0', .3, .35], [1060, 900, 400, '#ffd9b0', .72, .55], [590, 940, 380, '#eec8aa', .66, .5], [574, 600, 120, '#ffd9b0', .5]],
    bulbs: ['bulb', 30, .5], lamps: [[1212, 424, 150, .5], [1212, 426, 52, .7]], windows: [50, 70], out: .42, stars: 26, moon: [1390, 112, 120], clouds: [[70, 420, .5, 7], [150, 330, .38, 4.6], [208, 260, .3, 9]], sky: 'farbank',
    smoke: 6, gulls: [[230, 90, 5]], moths: [1212, 422], tram: 1, ferry: [[1880, 352, -1, 340, 82], [1300, 362, 1, 360, 118]], plane: 74, meteor: [150, 1000, 20, 120], snow: 95
  };
  const HOME = {
    pools: [[430, 505, 520, '#ffcf96', 1], [430, 500, 190, '#ffffff', .8], [262, 160, 250, '#ffb08e', .85], [1520, 610, 260, '#ffdca2', .75], [800, 280, 330, '#aebbe8', .6], [830, 560, 380, '#ffdcb8', .95, .8], [1140, 680, 210, '#ffd6b2', .8], [780, 900, 430, '#f0b99a', .5, .4], [880, 455, 420, '#ffdca8', .4, .25]],
    bulbs: ['bulb', 22, .55], lamps: [[430, 500, 210, .34], [262, 160, 130, .4], [1520, 474, 62, .75]], windows: [7, 0], moon: [930, 170, 70], panes: 1, steam: [[1063, 876, .8, '#fff4e4'], [457, 556, .5, '#fff4e4']], motes: [430, 520, 230, 200], tree: 1, sleep: [905, 850], spin: [282, 566, 70, 15], snow: 70
  };
  const VIEWS = {
    'lisbon-wood': Object.assign({}, LISBON, { amb: '#74709a', st: { mode: 'fill', key: '#11141f', ink: '#11141f', gold: '#ffd98a', off: '#191d30', cloud: '#8496b8', smoke: '#a9b2c8', snow: '#efe7d2', wake: '#a9b8d0', hull: '#2b3350', cabin: '#d8cdb4', gull: '#dfe3ea', tram: ['#e2a93f', '#efe3c8'] } }),
    'lisbon-sketch': Object.assign({}, LISBON, { amb: '#8f897f', smokeline: 1, st: { mode: 'line', key: '#f1ebdf', ink: '#f1ebdf', gold: '#f0b64e', off: '#161514', cloud: '#f1ebdf', smoke: '#f1ebdf', snow: '#f1ebdf', wake: '#f1ebdf', hull: '#161514', cabin: '#161514', gull: '#f1ebdf', tram: ['#161514', '#161514'] } }),
    'lisbon-azul': Object.assign({}, LISBON, { amb: '#8a86b4', still: 1, clip: 50, st: { mode: 'fill', key: '#0e1f55', ink: '#0e1f55', gold: '#ffcb63', off: '#1c2f74', cloud: '#a9b9ea', smoke: '#b9c6ee', snow: '#fff0cd', wake: '#cfd9f6', hull: '#24398c', cabin: '#c6d0f0', gull: '#e9edfa', tram: ['#3c56b4', '#d5ddf6'] } }),
    'chicago-deco': {
      amb: '#6f6a9a', sway: 1, st: { mode: 'flat', key: null, ink: '#0b1630', gold: '#ffd27a', off: '#16234c', cloud: '#3a4a90', smoke: '#6a72b0', snow: '#f3e6c4', wake: '#e9d6b0', hull: '#8f2f34', cabin: '#ead9b8', gull: '#ead9b8', train: '#5d689c', trainline: '#c4453c', shade: '#0b1630' },
      pools: [[800, 440, 470, '#ffd0b4', .9, .75], [800, 105, 900, '#ffdca6', .5, .13], [735, 690, 330, '#f0c6a4', .7, .9], [1026, 810, 150, '#ffd9a0', .7], [800, 900, 460, '#d8a684', .45, .4], [340, 330, 250, '#e8d4c4', .5], [950, 250, 260, '#d6cfee', .4]],
      bulbs: ['bulb', 27, .6], lamps: [[1044, 814, 40, .7]], windows: [80, 60], stars: 22, clouds: [[150, 300, .8, 6], [260, 240, .65, 9]], sky: 'far', smoke: 3, train: [505, 440, 1150, .82, 'bridge'], boat: [1, 'fg'], shimmer: [510, 770, 70], plane: 58, meteor: [300, 1200, 90, 170], snow: 70, front: [66, 1000]
    },
    'chicago-riso': {
      amb: '#8c80a4', sway: 1, us: 'translate(34 70) scale(.98)', st: { mode: 'fill', key: null, ink: '#2a2440', gold: '#ffc766', off: '#2b3557', cloud: '#7a5a74', smoke: '#b58a86', snow: '#f7f0e2', wake: '#ffd9a0', hull: '#e0564e', cabin: '#f3dfc0', gull: '#2e2748', train: '#6d5f7c', trainline: '#ff7a5e', shade: '#1d2340' },
      pools: [[800, 440, 620, '#ffe6c4', 1, .9], [800, 600, 330, '#fff0d4', .9, 1.2], [800, 812, 860, '#ffd29a', .5, .16], [1031, 850, 150, '#ffd9b0', .7], [790, 940, 330, '#ffc4a4', .6, .5], [380, 330, 260, '#f0cdb4', .6], [1040, 240, 170, '#ffdcb0', .7], [175, 66, 230, '#ffffff', .6, .5]],
      glows: bank.map(([x, y, r]) => [x, y, r, '#ffbe5c', .55, .35, 1.6]).concat(railBulbs.map(([x, y]) => [x, y, 24, '#ffcf7e', .55, .3, 1.2])).concat([[800, 470, 200, '#ffcf7a', .2, .25, .6], [1040, 185, 60, '#ffbe5c', .4, .3, .7], [714, 348, 20, '#ffe0a0', .5, .2, .8]]),
      boxes: 'c', windows: [90, 0], gulls: [[290, 60, 7], [180, 150, 4]], train: [501, 592, 1008, .52, null], water: [[[606, 524], [0, 672], [-200, 722], [-200, 822], [0, 800], [300, 776], [640, 764], [960, 764], [1300, 776], [1600, 800], [1800, 822], [1800, 722], [1600, 672], [1000, 524]], 524, 822, 5], boat: [1, 'fg'], shimmer: [530, 760, 46], snow: 60
    },
    'easton-card': {
      amb: '#67638f', clip: 36, st: { mode: 'fill', key: '#14161c', ink: '#14161c', gold: '#f2c14e', off: '#1b2433', cloud: '#5d6f92', smoke: '#cfd3da', snow: '#f6f0e2', shade: '#14161c' },
      pools: [[720, 150, 360, '#ffe2ae', 1], [720, 700, 520, '#ffd7a0', .8, .6], [800, 672, 1100, '#ffcf92', .75, .1], [800, 742, 1150, '#ffc888', .8, .1], [470, 540, 250, '#ffdca4', .85], [1110, 540, 250, '#ffdca4', .85], [470, 790, 260, '#ffd296', .8, .34], [1110, 790, 260, '#ffd296', .8, .34], [720, 830, 420, '#ffd296', .55, .36], [250, 690, 210, '#ffd6a0', .8], [985, 800, 250, '#ffd9b0', .55], [240, 96, 250, '#ffffff', .6, .4], [1404, 690, 230, '#ffe0a8', .85], [300, 890, 300, '#ffdcae', .7, .6], [552, 840, 190, '#ffe2b4', .8], [1300, 940, 330, '#ffd9b0', .7, .4]],
      bulbs: ['bulb', 13, .55], lamps: [[470, 521, 92, .5], [1110, 521, 92, .5], [720, 136, 230, .34], [1404, 496, 70, .75]], windows: [14, 12], stars: 14, clouds: [[110, 420, .5, 6], [230, 330, .4, 8]], sky: 'cobweb', walkers: [[744, 80, 5], 'plaza'], flame: 1, steam: [[250, 664, 1.1, '#f6f0e2']], sleigh: [150, 58], carol: [552, 742], snow: 150, folk: FOLK('#2a3446', '#8d3b2e', '#d9cfb8', '#1b2230')
    },
    'easton-sketch': {
      amb: '#8983ac', us: 'translate(300 268) scale(.8)', st: { mode: 'fill', key: null, ink: '#2b2421', gold: '#ffb84a', off: '#28335f', cloud: '#a9abd0', smoke: '#cdd0e2', snow: '#ffffff', shade: '#2d3560' },
      pools: [[740, 200, 520, '#ffe6bd', 1], [740, 760, 560, '#ffdca8', .85, .5], [250, 640, 420, '#ffd8a4', .9, .6], [1330, 660, 470, '#ffd8a4', .9, .6], [551, 575, 150, '#fff0cc', .8], [1128, 568, 170, '#fff0cc', .8], [930, 860, 300, '#ffe0c0', .6], [1140, 900, 190, '#ffe0c0', .6], [1380, 910, 230, '#ffe0c0', .75, .5], [452, 680, 220, '#ffe6bd', .85], [1500, 780, 230, '#ffdcae', .85], [1250, 780, 170, '#ffe6c8', .7], [560, 860, 260, '#ffe6c8', .7, .6]],
      glows: [[740, 196, 210, '#ffc058', .34, .3, 2.6], [551, 575, 74, '#ffd07a', .6, .3, 2.1], [1128, 568, 84, '#ffd07a', .6, .3, 1.8], [250, 700, 170, '#ffb45a', .22, .4, 1.1], [862, 577, 20, '#ffc860', .6, .5, 1]].concat([92, 128, 160, 196, 232, 266, 300, 334, 362].map((x, i) => [x, 703 + Math.sin(i / 8 * Math.PI) * 6, 15, '#ffd98a', .75, .6, 1.7])).concat([[414, 754], [439, 756], [490, 754], [516, 751], [398, 709], [420, 712], [463, 714], [484, 712], [409, 680], [452, 685], [473, 684], [435, 642], [452, 643], [485, 638], [430, 609], [445, 613], [474, 609], [439, 568], [456, 571], [465, 568]].map(([x, y]) => [x, y, 15, '#ffd98a', .85, .9, 1.3])).concat([[452, 513, 46, '#ffd98a', .7, .4, 1]]).concat([[1422, 727], [1453, 731], [1484, 735], [1515, 737], [1545, 737], [1576, 735]].map(([x, y]) => [x, y, 14, '#ffd98a', .75, .6, 1.5])).concat([[654, 728], [682, 735], [709, 738], [738, 739], [768, 737], [796, 733], [824, 727]].map(([x, y]) => [x, y, 13, '#ffd98a', .75, .6, 1.4])),
      boxes: 'e', calm: 3.4, cross: 1, windows: [21, 0], walkers: [[[1660, 806, 92], [1090, 726, 44]], [[-60, 800, 90], [560, 700, 36]]], occlude: ['M70 640 L95 600 H372 L388 675 L362 690 V872 H104 V690 Z', 'M546 545 h12 V745 h-12Z', 'M1122 540 h12 V765 h-12Z', 'M452 500 L360 776 H548 Z', 'M1160 760 C1160 700 1320 700 1346 770 V836 H1160 Z', 'M1384 754 H1424 L1426 668 L1700 640 V870 H1384 Z', 'M592 740 H634 V895 H592 Z'], sleigh: [104, 40], carol: [1240, 716], warp: [741, 176, 72, 92, 243, 128], steam: [[262, 742, 1.25, '#fffaf0'], [1530, 776, .8, '#fffaf0']], smoke: [[34, 246, 1.2], [203, 278, 1.1], [442, 470, .7], [1123, 404, .9], [955, 546, .5]], snow: 150,
      folk: FOLK('#33477c', '#9c3b35', '#d9c5a4', '#262c4c')
    },
    'home-paper': Object.assign({}, HOME, { amb: '#766a86', st: { mode: 'fill', key: null, ink: '#2a1c14', gold: '#ffd98a', off: '#141d36', snow: '#fff6e4', smoke: '#fff1dc' } }),
    'home-water': Object.assign({}, HOME, { amb: '#877c98', st: { mode: 'fill', key: null, ink: '#3d3734', gold: '#ffd98a', off: '#232a52', snow: '#ffffff', smoke: '#fff6ea' } })
  };
  /* spots: [x, y of the feet]; the first is where the drawing has them. size: how big they are there. */
  const LISBON_CATS = { pip: { size: 1, tall: 92, spots: [[572, 640], [486, 640], [1034, 640]] }, miaou: { size: 1, tall: 168, spots: [[1010, 996], [1216, 996], [1392, 996]] } };
  const HOME_CATS = { pip: { size: 1.1, tall: 100, spots: [[975, 470], [668, 470], [880, 470]] }, miaou: { size: .72, tall: 122, spots: [[1140, 712], [1044, 702], [1218, 719]] } };
  const CATS = { 'lisbon-wood': LISBON_CATS, 'lisbon-sketch': LISBON_CATS, 'lisbon-azul': LISBON_CATS, 'home-paper': HOME_CATS, 'home-water': HOME_CATS,
    'easton-card': { pip: { size: .82, tall: 76, spots: [[362, 700], [264, 700]] }, miaou: { size: .72, tall: 122, spots: [[1182, 962], [1260, 976], [742, 966], [660, 958]] } },
    'easton-sketch': { miaou: { size: .8, tall: 136, spots: [[1130, 968], [1206, 972], [738, 962], [640, 966]] } } };
  const PACE = { pip: 31, miaou: 35 };
  const BOXES = { c: [[101.3,86,4,5.3],[110.7,90.7,4,6],[146.7,94,5.3,7.3],[128.7,99.3,4.7,8],[156,99.3,4.7,8],[101.3,102.7,4,6.7],[110.7,107.3,4,6.7],[155.3,115.3,4.7,6.7],[146.7,125.3,5.3,8.7],[119.3,129.3,4,6.7],[23.3,134,6.7,7.3],[119.3,146,4.7,8],[8.7,152,7.3,7.3],[23.3,152,7.3,7.3],[38,152,7.3,7.3],[52.7,152,6.7,8],[120,162.7,4,6],[38,170,7.3,7.3],[52.7,170,6.7,7.3],[67.3,170,6.7,7.3],[23.3,170.7,6.7,6.7],[239.3,170.7,4,4],[119.3,178.7,4.7,9.3],[260.7,182.7,4.7,4],[23.3,188,6.7,8],[52.7,188.7,6.7,6.7],[67.3,188,6.7,7.3],[198,191.3,3.3,4],[239.3,193.3,3.3,4.7],[262,193.3,4,4],[155.3,195.3,4.7,7.3],[120,197.3,4,7.3],[224,203.3,3.3,4],[52.7,206,6.7,7.3],[67.3,206,7.3,7.3],[239.3,206,4,3.3],[262,205.3,4,4],[101.3,207.3,5.3,8],[110,210,5.3,8.7],[215.3,215.3,3.3,4],[262.7,216.7,3.3,4.7],[9.3,224,6.7,7.3],[23.3,224,7.3,7.3],[38,224,6.7,7.3],[52.7,224,6.7,7.3],[67.3,224,6.7,7.3],[101.3,224.7,5.3,8],[110,227.3,4.7,8.7],[180,227.3,4,4],[215.3,227.3,3.3,4.7],[188.7,228,4,4],[224,228,3.3,4],[137.3,238,4.7,7.3],[224,239.3,4,4.7],[262,238.7,4,4.7],[146.7,240.7,4,8],[101.3,241.3,4.7,9.3],[110.7,245.3,4,8],[246.7,254.7,4,5.3],[254.7,258,3.3,5.3],[316.7,258.7,4.7,4],[262,261.3,4,4],[171.3,264,4,4],[180,264,3.3,4],[206.7,264,3.3,4],[224,264,3.3,4],[327.3,264,4,4],[128.7,268,4.7,7.3],[317.3,268.7,4.7,4.7],[138,271.3,4,7.3],[239.3,275.3,3.3,5.3],[23.3,278,7.3,7.3],[317.3,279.3,4,4],[128.7,284.7,4.7,8],[138,287.3,4,8],[198,288,3.3,4],[215.3,288,3.3,4],[8.7,295.3,7.3,8],[23.3,295.3,6.7,8],[119.3,299.3,4.7,8],[180,300,4,4],[128.7,302,4,8],[246.7,312.7,4,5.3],[119.3,316.7,4.7,8],[254.7,316,3.3,4],[128.7,318.7,4,8],[138,320.7,4.7,8],[239.3,322.7,4,5.3],[180,324,4,4],[215.3,324,3.3,4],[224,324,3.3,4],[247.3,324.7,2.7,4.7],[254.7,326.7,3.3,5.3],[110.7,331.3,4.7,8.7],[119.3,333.3,5.3,8],[239.3,334.7,4.7,5.3],[128.7,336,4.7,7.3],[171.3,336.7,3.3,4],[180,336.7,4,4],[224,336.7,3.3,4],[246.7,337.3,3.3,4],[254,338,4,5.3],[316.7,338.7,4,4.7],[239.3,346.7,3.3,4.7],[172,348,2.7,4.7],[180.7,348.7,3.3,4],[247.3,348.7,3.3,4.7],[316.7,348.7,5.3,4.7],[254,350,4,4.7],[1328,349.3,3.3,4],[1476,355.3,6,6.7],[1490,355.3,6.7,7.3],[1560.7,355.3,6.7,7.3],[1574.7,355.3,6.7,7.3],[306,356.7,6,4.7],[317.3,358.7,5.3,4.7],[180,360.7,3.3,4],[189.3,360.7,3.3,4],[224,360,3.3,4.7],[247.3,360,2.7,4.7],[1088,360,4,5.3],[327.3,362,4,4],[1404,361.3,3.3,6.7],[326.7,370.7,6,4.7],[180,372.7,3.3,4],[1476,372,6.7,7.3],[1490,372.7,6.7,6.7],[1504,372,7.3,7.3],[1546.7,372,6.7,7.3],[1560.7,372.7,6.7,6.7],[1574.7,372,6.7,7.3],[327.3,380.7,5.3,4.7],[101.3,382.7,5.3,8],[171.3,384.7,3.3,4],[180.7,384.7,3.3,4],[206,384.7,3.3,4],[215.3,384.7,3.3,4],[224,384.7,3.3,4],[306.7,386.7,4,4.7],[1424,388.7,3.3,7.3],[1437.3,388,3.3,6.7],[1476,388.7,6.7,7.3],[1490,388.7,6.7,7.3],[1504,388.7,6.7,7.3],[1417.3,389.3,3.3,7.3],[326.7,390.7,6,4],[1410.7,390.7,3.3,7.3],[1404,392,3.3,6.7],[306,397.3,5.3,4],[326.7,400.7,4,4.7],[23.3,403.3,6.7,7.3],[38,403.3,7.3,7.3],[1504,406,7.3,6.7],[306,407.3,4.7,4.7],[180.7,408.7,3.3,4],[189.3,408.7,3.3,4],[1403.3,408,3.3,6],[316.7,409.3,5.3,4],[327.3,410,4.7,4.7],[239.3,417.3,3.3,4.7],[246.7,418,4.7,5.3],[306.7,417.3,4,4.7],[189.3,420.7,3.3,4],[197.3,420.7,4,4],[23.3,421.3,7.3,7.3],[306.7,428,5.3,4.7],[239.3,429.3,4,4],[255.3,430.7,3.3,4.7],[262,430.7,4,4.7],[189.3,432.7,3.3,4],[198,432.7,3.3,4],[1328,433.3,3.3,4.7],[1560.7,439.3,6.7,7.3],[239.3,441.3,3.3,4.7],[254.7,441.3,4,5.3],[262,442.7,3.3,4],[206.7,444.7,3.3,4],[215.3,444.7,3.3,4],[224,444.7,3.3,4],[239.3,452,3.3,5.3],[246.7,452.7,4.7,4.7],[128.7,453.3,4.7,8],[254,453.3,4,4.7],[262,453.3,3.3,4.7],[214.7,456.7,3.3,4],[224,456.7,2.7,4.7],[1490,456.7,6.7,6.7],[197.3,457.3,3.3,4],[327.3,460,5.3,4],[246.7,464.7,4,4.7],[254.7,464.7,4,4.7],[262.7,466,4,3.3],[119.3,470,4,8],[582,474.7,4,3.3],[239.3,476,2.7,4.7],[262,476.7,4.7,4],[1344.7,476,3.3,4],[1417.3,485.3,3.3,6.7],[120,486.7,4,8.7],[128.7,487.3,4.7,7.3],[262,487.3,3.3,4.7],[239.3,488,3.3,4.7],[8.7,492.7,7.3,7.3],[38,492.7,7.3,8],[67.3,492.7,7.3,8],[197.3,493.3,3.3,4],[1328,496,2.7,4.7],[1344.7,497.3,3.3,4],[262.7,499.3,3.3,4],[120,504.7,4.7,7.3],[198,505.3,3.3,4],[206.7,505.3,3.3,4],[1328,506.7,2.7,4.7],[1574.7,507.3,6.7,7.3],[1344.7,508,3.3,4],[262,510,4,4.7],[198,517.3,3.3,4],[146.7,519.3,4.7,8],[1344.7,518.7,3.3,4.7],[138,520,4.7,8],[119.3,521.3,4.7,8],[262.7,521.3,3.3,4],[1030,524,4,4],[38,528,7.3,8],[1336.7,528.7,2.7,4.7],[197.3,529.3,4,4],[1068.7,532,4.7,4.7],[262.7,533.3,4,4],[1244,533.3,3.3,4],[1424,533.3,3.3,6.7],[1430.7,534,3.3,7.3],[1444,534.7,4,7.3],[1210.7,536,3.3,4],[1476,540.7,7.3,7.3],[1490,540.7,6.7,7.3],[1504,540.7,6.7,7.3],[1518,540.7,6.7,7.3],[1546,540.7,6.7,7.3],[1560.7,540.7,6.7,7.3],[1574.7,540.7,6.7,7.3],[206,541.3,4,4],[1114.7,541.3,4.7,5.3],[1532,541.3,6.7,6.7],[254.7,544.7,4,5.3],[262,544,3.3,4.7],[52.7,546.7,6.7,7.3],[67.3,546.7,6.7,7.3],[1168.7,552,4.7,5.3],[198,553.3,3.3,4],[262,555.3,4,5.3],[110.7,556.7,4,8],[1476,557.3,6.7,7.3],[1532,558,7.3,6.7],[1231.3,564.7,6,6],[1437.3,567.3,3.3,7.3],[1475.3,574.7,6.7,7.3],[1490,574.7,7.3,7.3],[1304.7,579.3,7.3,8],[1390.7,597.3,8,8]], e: [[1293.3,368.7,33.3,66],[260,388,25.3,56],[1416,417.3,33.3,70],[45.3,442,33.3,56],[106,462,33.3,52.7],[417.3,499.3,15.3,32],[1132.7,511.3,16.7,22.7],[447.3,514.7,16,28.7],[381.3,521.3,20.7,38.7],[1100,524,16.7,22.7],[1416.7,524.7,32.7,64.7],[44.7,536,32,56],[1354.7,536,32.7,60.7],[164,540,26,57.3],[1293.3,548,34,56],[212,550.7,26,44],[260,560.7,25.3,36],[417.3,566,14.7,14.7],[1166,566,24.7,48.7],[305.3,570.7,20,30.7],[477.3,573.3,14.7,21.3]] };

  /* ---------- putting it together ---------- */
  function mount(key, cam, svg, S, onTap) {
    const o = VIEWS[key]; if (!o) return; const v = views[key] = { key, o, st: o.st, cam, svg, S: S ? open(S) : [], bits: [], snow: [], ready: false };
    v.cats = {}; const C = CATS[key] || {}; Object.keys(C).forEach(n => { const c = C[n]; v.cats[n] = { n, ...c, at: 0, x: c.spots[0][0], y: c.spots[0][1], dir: 1, p: 0, next: clock + rnd(9, 26) }; });
    if (o.out) v.S.forEach(q => { if (q.role === 'window' && q.lit) q.off = Math.random() < o.out; });
    v.dim = cnv(1, 1); v.dim.className = 'dim'; v.cv = cnv(1, 1); v.cv.className = 'life'; v.cv.setAttribute('aria-hidden', 'true'); v.x = v.cv.getContext('2d');
    svg.querySelectorAll('[data-cat$=walk]').forEach(g => { if (still || o.still) g.remove(); });
    if (S && !o.still) lift(v, onTap); if (!S && v.cats.miaou) onPaper(v);
    cam.append(v.dim, v.cv); if (o.sway && !still) cam.classList.add('sway'); if (!still) cam.classList.add('alive');
  }
  /* the animals and the hanging lantern get a layer of their own, so they can breathe and swing without redrawing the scene */
  function lift(v, onTap) {
    const NS = 'http://www.w3.org/2000/svg', hang = [262, -20], home = /^home/.test(v.key), piece = (k, into) => {
      const g = v.svg.querySelector(`[data-cat=${k}]`); if (!g) return null; g.style.display = 'inline'; const m = mat(g.getAttribute('transform')), b = g.getBBox(); if (!b.width) return null;
      const p = m.transformPoint({ x: b.x, y: b.y }), q = m.transformPoint({ x: b.x + b.width, y: b.y + b.height }), pad = 16, bx = [p.x - pad, p.y - pad, q.x - p.x + pad * 2, q.y - p.y + pad * 2];
      const s = document.createElementNS(NS, 'svg'), w = document.createElementNS(NS, 'g'), f = g.closest('[filter]'); s.setAttribute('viewBox', bx.map(n => n.toFixed(1)).join(' ')); s.setAttribute('class', 'bit bit-' + k); s.setAttribute('aria-hidden', 'true');
      if (f) w.setAttribute('filter', f.getAttribute('filter')); w.append(g); s.append(w); s.addEventListener('click', onTap); into.append(s); v.bits.push([s, bx]); return { s, g, bx, m };
    };
    const div = (c, into) => { const d = document.createElement('div'); d.className = c; into.append(d); return d; };
    // Pip can walk the railing behind you two; on the square Mr Miaou goes round behind as well
    (/^lisbon/.test(v.key) ? ['pip', 'us', 'miaou', 'fluffy'] : ['pip', 'miaou', 'us', 'fluffy', 'lantern']).forEach(k => {
      const c = v.cats[k]; let into = v.cam;
      if (c) { if (home && k === 'pip') { v.pane = div('pane', v.cam); into = v.pane; } into = c.el = div('stroll stroll-' + k, into); }
      const q = piece(k, into); if (!q) return;
      if (k === 'lantern') q.s.style.transformOrigin = `${((hang[0] - q.bx[0]) / q.bx[2] * 100).toFixed(1)}% 0`;
      if (!c) return;
      const tail = q.g.children[0], T = k === 'pip' ? [590, 636] : [1040, 990]; tail.classList.add('tail'); tail.style.transformOrigin = T[0] + 'px ' + T[1] + 'px';
      const w = piece(k + 'walk', into); if (w) { c.walk = w.s; w.s.style.transformOrigin = `${((c.x - w.bx[0]) / w.bx[2] * 100).toFixed(2)}% 100%`; }
    });
  }
  function shapesAfter(v, role) { let i = -1; v.S.forEach((s, n) => { if (s.role === role) i = n; }); return v.S.slice(i + 1).filter(s => !airy(s)); }
  function mask(v, shapes) { // everything that stands in front, as a stencil
    const c = cnv(v.cv.width, v.cv.height), x = c.getContext('2d'); view(v, x); x.lineCap = x.lineJoin = 'round';
    shapes.forEach(s => { const p = typeof s === 'string' ? new Path2D(s) : pathOf(s); if (s.stroke) { x.lineWidth = (s.w || 2) + 1; x.stroke(p); } else { x.fill(p); if (s.grow) { x.lineWidth = s.grow * 2; x.stroke(p); } } }); return c;
  }
  const view = (v, x) => x.setTransform(v.k, 0, 0, v.k, -v.x0 * v.k, -v.y0 * v.k);

  function layout(v) {
    const W = v.cam.clientWidth, H = v.cam.clientHeight; if (!W || !H) return;
    const [vx, vy, vw, vh] = v.svg.getAttribute('viewBox').split(' ').map(Number), k = Math.max(W / vw, H / vh); v.w = W / k; v.h = H / k; v.x0 = vx + (vw - v.w) / 2; v.y0 = vy + (vh - v.h) / 2;
    v.ck = k; const pn = v.pane && [(604 - v.x0) * k, (92 - v.y0) * k]; if (v.pane) Object.assign(v.pane.style, { left: pn[0] + 'px', top: pn[1] + 'px', width: 384 * k + 'px', height: 338 * k + 'px' });
    Object.values(v.cats).forEach(place.bind(null, v));
    v.bits.forEach(([s, b]) => { const o = v.pane && v.pane.contains(s) ? pn : [0, 0]; s.style.left = (b[0] - v.x0) * k - o[0] + 'px'; s.style.top = (b[1] - v.y0) * k - o[1] + 'px'; s.style.width = b[2] * k + 'px'; s.style.height = b[3] * k + 'px'; });
    const res = Math.min(Math.min(devicePixelRatio || 1, 1.5), (matchMedia('(pointer:coarse)').matches ? 1500 : 1800) / W) * quality; v.k = k * res; v.cv.width = Math.round(W * res); v.cv.height = Math.round(H * res);
    const a = performance.now(); prepare(v); v.ready = true; v.took = performance.now() - a;
  }
  /* ---------- the cats' evening ---------- */
  function place(v, c) { if (c.el && v.ck) c.el.style.transform = `translate(${((c.x - c.spots[0][0]) * v.ck).toFixed(1)}px,${((c.y - c.spots[0][1]) * v.ck).toFixed(1)}px)`; }
  function stroll(v, dt) {
    for (const n in v.cats) {
      const c = v.cats[n]; if (v.o.still || !c.el) continue;
      if (!c.go) { if (clock < c.next) continue; let i; do i = (Math.random() * c.spots.length) | 0; while (i === c.at); c.at = i; c.go = c.spots[i]; c.dir = c.go[0] > c.x ? 1 : -1; c.slope = (c.go[1] - c.y) / Math.abs(c.go[0] - c.x); c.wait = .45; c.el.classList.add('going'); (c.film || c.walk).style.transform = `scaleX(${c.dir})`; if (c.film) c.film.style.backgroundPositionX = '12.5%'; continue; }
      if (c.wait > 0) { c.wait -= dt; continue; }
      const step = Math.min(PACE[n] * c.size * dt, Math.abs(c.go[0] - c.x)); c.x += step * c.dir; c.y += step * c.slope; c.p += step / (54 * c.size * (n === 'miaou' ? 1.42 : 1)); place(v, c); if (c.film) c.film.style.backgroundPositionX = (1 + (Math.floor(c.p * 8) % 8)) * 12.5 + '%';
      if (Math.abs(c.go[0] - c.x) < .5) { c.x = c.go[0]; c.y = c.go[1]; c.go = null; c.next = clock + rnd(28, 75); c.el.classList.remove('going'); if (c.film) { c.film.style.backgroundPositionX = '0%'; c.film.style.transform = 'none'; } place(v, c); }
      if (c.film) { const h = v.svg.querySelector('[data-cat=miaou]'); if (h) h.setAttribute('transform', `translate(${(c.x - c.spots[0][0]).toFixed(1)} ${(c.y - c.spots[0][1]).toFixed(1)})`); }
    }
  }
  function murmur() { // which cat says something, and a tiny word next to it
    if (!cur || !cur.ready) return null; const L = Object.values(cur.cats); if (!L.length) return null; const c = L.find(q => q.n === 'miaou') && Math.random() < .62 ? cur.cats.miaou : any(L);
    if (c.x < cur.x0 - 20 || c.x > cur.x0 + cur.w + 20) return c.n; const e = document.createElement('div'); e.className = 'word'; e.textContent = c.n === 'pip' ? any(['miaou', 'mrrp', 'miaou']) : any(['miaou', 'miaaaou', 'miaou?']); Object.assign(e.style, { left: (c.x + c.size * 34 - cur.x0) * cur.ck + 'px', top: (c.y - c.tall - 34 - cur.y0) * cur.ck + 'px', fontSize: Math.max(15, (c.n === 'pip' ? 22 : 26) * cur.ck) + 'px' }); cur.cam.append(e); setTimeout(() => e.remove(), 3600); return c.n;
  }
  // Mr Miaou in the Easton painting: nine pictures of him (0 sits, 1 to 8 walk), and the two of you cut from the same page to stand in front
  function onPaper(v) {
    const NS = 'http://www.w3.org/2000/svg', c = v.cats.miaou, d = c.el = document.createElement('div'), im = c.film = document.createElement('div'); d.className = 'stroll stroll-miaou paper'; im.className = 'film'; im.style.backgroundImage = 'url(art/easton-miaou.webp?v=b91548db)'; d.append(im); v.cam.append(d); v.bits.push([im, [c.x - 110, c.y - 138, 220, 150]]);
    const b = [780, 656, 296, 344], s = document.createElementNS(NS, 'svg'), k = document.createElementNS(NS, 'clipPath'), pic = document.createElementNS(NS, 'image'); s.setAttribute('viewBox', b.join(' ')); s.setAttribute('class', 'bit'); s.setAttribute('aria-hidden', 'true'); k.id = 'paper-us';
    Scene.coupleBack().forEach(q => { if (q.stroke) return; const e = document.createElementNS(NS, 'path'); e.setAttribute('d', q.d); e.setAttribute('transform', v.o.us + (q.t ? ' ' + q.t : '')); k.append(e); });
    Object.entries({ x: -200, y: -100, width: 2000, height: 1200, preserveAspectRatio: 'none', href: v.svg.querySelector('image.art').getAttribute('href'), 'clip-path': 'url(#paper-us)' }).forEach(([a, z]) => pic.setAttribute(a, z)); s.append(k, pic); v.cam.append(s); v.bits.push([s, b]);
  }
  function outline(v, c) { // the cat's shape, so nothing moving behind it is painted over it
    const S = v.svg._S || []; if (!c.shape) { const of = g => { const s = S.find(q => q.group === g), P = new Path2D(); if (!s) return null; const m = mat(s.tf); s.items.forEach(i => { if (i.stroke || i.role === 'pipstripe') return; P.addPath(new Path2D(i.d), i.t ? m.multiply(mat(i.t)) : m); }); return P; }; c.shape = [of(c.n), of(c.n + 'walk')]; }
    return c.shape[c.go ? 1 : 0];
  }
  function lightmap(v) { // white where a light can really be seen, nearly black where a window is dark
    const c = cnv(v.cv.width, v.cv.height), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); view(v, x);
    let y = null; if (v.o.out) { v.asleep = cnv(c.width, c.height); y = v.asleep.getContext('2d'); view(v, y); }
    v.S.forEach(s => { if (y && !s.stroke && !airy(s) && s.role !== 'sky' && (s.role !== 'window' || s.off)) { y.globalCompositeOperation = s.off ? 'source-over' : 'destination-out'; y.fillStyle = v.st.off; y.fill(pathOf(s)); }
      if (s.k === 'glow' || s.role === 'glow' || s.k === 'sky' || s.role === 'sky' || s.role === 'flake') return; const on = shines(s); if (s.stroke) { x.strokeStyle = on ? '#fff' : '#000'; x.lineWidth = s.w || 1.2; x.stroke(pathOf(s)); return; } x.fillStyle = on ? '#fff' : s.role === 'window' ? '#100000' : '#000'; x.fill(pathOf(s)); });
    return c;
  }
  function prepare(v) {
    const o = v.o, st = v.st, fgS = v.S.filter(s => s.fg && !roams(s.group)), wide = [-200, 1800];
    const us = o.us ? Scene.coupleBack().map(s => { const m = mat(o.us); return Object.assign({}, s, { M: s.t ? m.multiply(mat(s.t)) : m, grow: 5 }); }) : [];
    v.masks = { fg: mask(v, fgS.concat(us, o.occlude || [])) };
    const lm = lightmap(v), px = lm.getContext('2d').getImageData(0, 0, lm.width, lm.height), at = (X, Y) => { const a = Math.round((X - v.x0) * v.k), b = Math.round((Y - v.y0) * v.k); return a < 1 || b < 1 || a >= lm.width - 1 || b >= lm.height - 1 ? -1 : px.data[(b * lm.width + a) * 4]; };
    // the dark, the pools of light in it, and every lamp and window left bright
    const d = v.dim; d.width = Math.round(v.cv.width * .75); d.height = Math.round(v.cv.height * .75); const x = d.getContext('2d'), k = v.k * .75, home = () => x.setTransform(k, 0, 0, k, -v.x0 * k, -v.y0 * k);
    x.fillStyle = o.amb; x.fillRect(0, 0, d.width, d.height); home(); x.globalCompositeOperation = 'screen';
    o.pools.forEach(([X, Y, r, c, a, sq]) => { x.save(); x.translate(X, Y); x.scale(r / 64, r * (sq || 1) / 64); x.globalAlpha = a; x.drawImage(glow(c), -64, -64); if (a > .6) { x.globalAlpha = a - .4; x.drawImage(glow(c), -64, -64); } x.restore(); });
    const bx = (o.boxes && BOXES[o.boxes]) || []; { const q = lm.getContext('2d'); q.fillStyle = '#fff'; bx.forEach(b => q.fillRect(b[0], b[1], b[2], b[3])); }
    const small = cnv(lm.width / 14, lm.height / 14), sx = small.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(lm, 0, 0, small.width, small.height); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .55; x.imageSmoothingQuality = 'high'; x.drawImage(small, 0, 0, d.width, d.height);
    x.globalAlpha = 1; x.globalCompositeOperation = 'lighten'; x.drawImage(lm, 0, 0, d.width, d.height); if (v.asleep) { x.globalCompositeOperation = 'multiply'; x.drawImage(v.asleep, 0, 0, d.width, d.height); v.asleep.width = 1; v.asleep = null; } x.globalCompositeOperation = 'source-over';
    d.classList.add('in');
    // windows that will go on and off
    v.win = []; const [nLit, nDark] = o.windows || [0, 0], mid = s => { const m = s.d.match(/M\s*([-\d.]+)[ ,]([-\d.]+)/), h = s.d.match(/h([-\d.]+)v([-\d.]+)/); if (h) return [+m[1] + h[1] / 2, +m[2] + h[2] / 2]; const n = s.d.match(/-?\d+\.?\d*/g).map(Number); if (/[A-Za-z]/.test(s.d.replace(/[MLZz\s]/g, ''))) return [+m[1] + 6, +m[2] - 12]; let a = 0, b = 0; for (let i = 0; i < n.length; i += 2) { a += n[i]; b += n[i + 1]; } return [a / n.length * 2, b / n.length * 2]; };
    const seat = (p, lit, X, Y, tiny) => v.win.push({ p, lit, tiny, x: X, y: Y, a: 0, to: 0, next: clock + rnd(2, 110) * (o.calm || 1) });
    if (bx.length) bx.slice().sort(() => Math.random() - .5).slice(0, nLit).forEach(b => { const p = new Path2D(); p.rect(b[0] - .5, b[1] - .5, b[2] + 1, b[3] + 1); seat(p, true, b[0] + b[2] / 2, b[1] + b[3] / 2); v.win[v.win.length - 1].b = b; });
    else { const W = v.S.filter(s => s.role === 'window' && !s.shop && !(s.z < .12)).sort(() => Math.random() - .5); let a = 0, b = 0; for (const s of W) { if (a >= nLit && b >= nDark) break; const lit = s.lit && !s.off; if (lit ? a >= nLit : b >= nDark) continue; const [X, Y] = mid(s), val = at(X, Y); if (lit ? val > 200 : val > 8 && val < 40) { seat(pathOf(s), lit, X, Y, !/A/.test(s.d)); lit ? a++ : b++; } } }
    // steady lights that breathe
    v.glows = (o.glows || []).map(g => ({ x: g[0], y: g[1], r: g[2], c: g[3], a: g[4], f: g[5], v: g[6], p: rnd(0, 9) })).concat((o.lamps || []).map(([X, Y, r, a]) => ({ x: X, y: Y, r, c: '#ffcf86', a, f: .22, v: 1.5, p: rnd(0, 9) })));
    if (o.bulbs) v.S.filter(s => s.role === o.bulbs[0]).forEach((s, i) => { const m = s.d.match(/M\s*([-\d.]+)[ ,]([-\d.]+)/), e = s.d.match(/a([\d.]+)/i), X = +m[1] + (e ? +e[1] : 0), see = at(X, +m[2]); if (see >= 0 && see < 90) return; v.glows.push({ x: X, y: +m[2], r: o.bulbs[1], c: '#ffd384', a: o.bulbs[2], f: .55, v: rnd(.7, 1.5), p: i * 1.3 }); });
    if (o.moon) v.glows.push({ x: o.moon[0], y: o.moon[1], r: o.moon[2], c: '#e6e9ff', a: .3, f: .2, v: .4, p: 0 });
    if (o.tree) v.tree = v.S.filter(s => s.role === 'ornament').map((s, i) => { const m = s.d.match(/M\s*([-\d.]+)[ ,]([-\d.]+)/); return { x: +m[1] + 6, y: +m[2], c: s.k === 'red' ? '#ff8a6a' : '#ffd98a', p: i * .9 }; });
    v.sky = v.S.filter(s => s.role === 'star').map(s => { const m = s.d.match(/M\s*([-\d.]+)[ ,]([-\d.]+)/); return { x: +m[1] + 1, y: +m[2], p: rnd(0, 60), v: rnd(.25, .7) }; }).filter(s => at(s.x, s.y) > 120).sort(() => Math.random() - .5).slice(0, o.stars || 0);
    if (o.sky) v.masks.sky = mask(v, shapesAfter(v, 'star').filter(s => s.role !== 'moon' && s.role !== 'cloud' && s.role !== 'river' || s.fg));
    v.clouds = (o.clouds || []).map(([y, w, a, sp], i) => ({ y, w, a, sp, c: v.cl && v.cl[i] || cloudShape(st, w * 1.4), p: i * 700 + 200 })); v.cl = v.clouds.map(c => c.c);
    // smoke from a few chimneys
    const chim = Array.isArray(o.smoke) ? o.smoke : o.smoke ? v.S.filter(s => s.role === 'roof' && s.z > .32 && /^M[-\d.]+ [-\d.]+h/.test(s.d)).map(s => { const m = s.d.match(/M([-\d.]+) ([-\d.]+)h([\d.]+)/); return [+m[1] + m[3] / 2, +m[2], .5 + s.z * .8]; }).filter(c => c[0] > 60 && c[0] < 1540 && c[1] < 600).sort((a, b) => (a[0] * 7919 % 97) - (b[0] * 7919 % 97)).slice(0, o.smoke) : [];
    v.smoke = chim.map(([X, Y, s], i) => ({ x: X, y: Y, s, n: 6, v: .09, a: .3, h: 74, g: 11, lean: 26, c: st.smoke, p: i * .37, line: o.smokeline }));
    v.steam = (o.steam || []).map(([X, Y, s, c, puff], i) => ({ x: X, y: Y, s, n: 5, v: .22, a: .34, h: 52, g: 8, lean: puff ? 40 : 6, c, p: i * .41, puff }));
    if (o.tram) v.masks.tram = mask(v, v.S.filter(s => (s.fg && !roams(s.group)) || (s.z != null && s.z > .66 && !(s.role === 'window' || s.role === 'balcony')) ));
    if (o.ferry) v.masks.river = mask(v, shapesAfter(v, 'riverline'));
    if (o.train) { if (o.train[4]) { let n = -1; v.S.forEach((s, i) => { if (s.role === o.train[4] && n < 0 && s.d) n = i; }); const br = v.S.map((s, i) => s.role === 'bridge' ? i : -1).filter(i => i >= 0).pop(); v.masks.train = mask(v, v.S.slice(br + 1).filter(s => !airy(s) && s.role !== 'truss' && s.role !== 'refl' && s.role !== 'bulb' || s.fg)); } else v.masks.train = v.masks.fg; }
    if (o.walkers && !Array.isArray(o.walkers[1])) v.masks.walk = mask(v, shapesAfter(v, 'cobble').filter(s => s.group !== 'jukebox' && s.role !== 'star' && s.role !== 'wire' && s.role !== 'bulb'));
    if (o.panes) v.masks.panes = mask(v, shapesAfter(v, 'flake').filter(s => !roams(s.group)));
    if (o.flame) v.flame = v.S.filter(s => /^flame/.test(s.role)).map(s => pathOf(s));
    if (o.gulls && !v.flock) v.flock = o.gulls.map(([y, dy, n], i) => ({ y, dy, x: 300 + i * 900, birds: Array.from({ length: n }, (_, j) => ({ dx: -j * 34 + rnd(-10, 10), dy: Math.abs(j - n / 2) * 11 + rnd(-6, 6), p: rnd(0, 6), s: rnd(.7, 1.1) })) }));
    // living water and the candle flame are cut from the painting itself, already dimmed
    const art = v.svg.querySelector('image.art'); v.cut = null;
    if ((o.water || o.warp) && art) { const go = () => cut(v, art); if (!v.pic) { v.pic = new Image(); v.pic.onload = go; v.pic.src = art.getAttribute('href'); } else if (v.pic.complete) go(); }
    const n = Math.round((o.snow || 0) * quality * clamp(v.w / 1600, .5, 1.2)); while (v.snow.length < n) v.snow.push({ x: rnd(wide[0], wide[1]), y: rnd(-20, 1010), z: rnd(.35, 1.35), p: rnd(0, 9) }); v.snow.length = n;
  }
  function cut(v, art) {
    const o = v.o, b = o.water ? [v.x0, o.water[1], v.w, o.water[2] - o.water[1]] : [o.warp[0] - o.warp[2], o.warp[1] - o.warp[3], o.warp[2] * 2, o.warp[3] * 2], c = cnv(b[2] * v.k, b[3] * v.k), x = c.getContext('2d'), P = v.pic, fx = P.naturalWidth / 2000, fy = P.naturalHeight / 1200;
    x.drawImage(P, (b[0] + 200) * fx, (b[1] + 100) * fy, b[2] * fx, b[3] * fy, 0, 0, c.width, c.height);
    x.globalCompositeOperation = 'multiply'; const q = v.dim.width / v.w; x.drawImage(v.dim, (b[0] - v.x0) * q, (b[1] - v.y0) * q, b[2] * q, b[3] * q, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
    v.cut = { c, b }; v.soft = null; if (v.born == null) v.born = clock; if (o.water) { v.river = new Path2D(); o.water[0].forEach(([X, Y], i) => i ? v.river.lineTo(X, Y) : v.river.moveTo(X, Y)); v.river.closePath(); }
  }
  /* draw something that passes behind whatever the stencil covers; b is the part of the scene it needs */
  function behind(v, name, b, draw) {
    const m = v.masks[name], W = v.cv.width, H = v.cv.height; if (!v.pad || v.pad.width !== W || v.pad.height !== H) { v.pad = cnv(W, H); v.px = v.pad.getContext('2d'); }
    const a = clamp(Math.floor((b[0] - v.x0) * v.k), 0, W), t = clamp(Math.floor((b[1] - v.y0) * v.k), 0, H), w = clamp(Math.ceil((b[0] + b[2] - v.x0) * v.k), 0, W) - a, h = clamp(Math.ceil((b[1] + b[3] - v.y0) * v.k), 0, H) - t; if (w < 2 || h < 2) return;
    const x = v.px; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(a, t, w, h); x.save(); x.beginPath(); x.rect(a, t, w, h); x.clip(); view(v, x); draw(x); x.restore();
    if (m) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; x.drawImage(m, a, t, w, h, a, t, w, h);
      if (name !== 'sky') for (const n in v.cats) { const c = v.cats[n], P = c.el && outline(v, c); if (!P) continue; x.save(); view(v, x); const [ox, oy] = c.spots[0]; x.translate(c.x, c.y); if (c.go) x.scale(c.dir, 1); x.translate(-ox, -oy); x.fill(P); x.restore(); } }
    v.x.save(); v.x.setTransform(1, 0, 0, 1, 0, 0); v.x.globalAlpha = 1; v.x.globalCompositeOperation = 'source-over'; v.x.drawImage(v.pad, a, t, w, h, a, t, w, h); v.x.restore();
  }

  function flakes(v, x, dt, lo, hi, x0, x1, y0, y1, k) {
    const wind = Math.sin(clock * .13) * 9 + Math.sin(clock * .41) * 5; x.fillStyle = v.st.snow; const w = x1 - x0, h = y1 - y0;
    for (const f of v.snow) {
      if (f.z < lo || f.z >= hi) continue; f.y += (16 + f.z * 26) * dt * k; f.x += (Math.sin(clock * .8 + f.p) * 9 + wind) * f.z * dt * k; if (f.y > y1 + 6) { f.y = y0 - 6; f.x = rnd(x0, x1); } else if (f.y < y0 - 20) f.y = rnd(y0, y1); if (f.x < x0 - 8) f.x += w + 16; if (f.x > x1 + 8) f.x -= w + 16;
      x.globalAlpha = .35 + f.z * .45; const r = f.z * 2.1 * (k < 1 ? .75 : 1); if (v.st.mode === 'line') x.fillRect(f.x, f.y, r * 1.5, r * 1.5); else { x.beginPath(); x.arc(f.x, f.y, r, 0, TAU); x.fill(); }
    }
  }

  function paint(v, dt) {
    const x = v.x, o = v.o, st = v.st, t = clock, X0 = v.x0, X1 = v.x0 + v.w; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, v.cv.width, v.cv.height); view(v, x);
    if (o.clip) { x.save(); x.beginPath(); x.rect(X0 + o.clip, v.y0 + o.clip, v.w - o.clip * 2, v.h - o.clip * 2); x.clip(); }
    // the moving pieces of painting are already dimmed: they take over once the dark has settled on the rest
    const settled = v.born == null ? 0 : clamp((t - v.born - 1.9) / .9, 0, 1);
    // sky
    if (o.sky) behind(v, 'sky', [X0, v.y0, v.w, 520], q => {
      v.sky.forEach(s => { const a = Math.max(0, Math.sin(t * s.v + s.p)) ** 5; if (a < .03) return; q.globalAlpha = a; q.strokeStyle = st.snow; q.lineWidth = 1.1; const r = 3 + a * 4; q.beginPath(); q.moveTo(s.x - r, s.y); q.lineTo(s.x + r, s.y); q.moveTo(s.x, s.y - r); q.lineTo(s.x, s.y + r); q.stroke(); });
      if (o.meteor) { const T = 31, a = (t % T) - 6; if (a > 0 && a < 1) { const n = Math.floor(t / T), sx = o.meteor[0] + (n * 379 % o.meteor[1]), sy = o.meteor[2] + (n * 83 % o.meteor[3]), e = 1 - (1 - a) ** 2, hx = sx + e * 330, hy = sy + e * 96, g = q.createLinearGradient(hx - 150, hy - 44, hx, hy); g.addColorStop(0, 'rgba(255,250,230,0)'); g.addColorStop(1, 'rgba(255,250,230,1)'); q.strokeStyle = g; q.lineWidth = 2; q.globalAlpha = Math.sin(a * Math.PI); q.beginPath(); q.moveTo(hx - 150, hy - 44); q.lineTo(hx, hy); q.stroke(); } }
      v.clouds.forEach(c => { const W = c.w * 1.4, X = ((c.p + t * c.sp) % (2000 + W)) - 200 - W; q.globalAlpha = c.a; q.drawImage(c.c, X, c.y - W * .12, W, W * .24); });
      if (o.plane) { const X = ((t % o.plane) / (o.plane * .8)) * 2100 - 260, Y = 96 - X * .02; if (X < 1820) { q.globalCompositeOperation = 'lighter'; light(q, '#ffffff', X, Y, 5, .7); if (t % 1.3 < .16) light(q, '#ff6a5a', X - 5, Y + 1, 13, 1); if ((t + .5) % 1.3 < .1) light(q, '#ffffff', X + 5, Y, 13, 1); q.globalCompositeOperation = 'source-over'; } }
    });
    if (v.flock) v.flock.forEach(f => { f.x += dt * 34; if (f.x > 2400) f.x = -500 - rnd(0, 1500); f.birds.forEach(b => gull(x, f.x + b.dx, f.y + b.dy + Math.sin(t * .5 + b.p) * 6 + Math.sin(f.x * .004) * f.dy, .8 * b.s, t * 5.2 * (Math.sin(t * .6 + b.p) > -.2 ? 1 : 0) + b.p, st.gull)); });
    if (v.smoke.length) behind(v, 'fg', [X0, 0, v.w, 640], q => v.smoke.forEach(p => puffs(q, t, p)));
    // water
    if (v.cut && o.water && settled) behind(v, 'fg', [X0, o.water[1], v.w, o.water[2] - o.water[1]], q => {
      q.globalAlpha = settled; q.clip(v.river); const { c, b } = v.cut, n = Math.ceil(b[3] / 3.4), sh = c.height / n, dh = b[3] / n; for (let i = 0; i < n; i++) { const y = i * dh, d = (y + 26) / b[3], s = (Math.sin(y * .23 - t * 1.9) + Math.sin(y * .09 - t * 1.05) * .8) * o.water[3] * .55 * Math.min(1, d + .12); q.drawImage(c, 0, i * sh, c.width, sh, b[0] + s, b[1] + y, b[2], dh + .35); }
    });
    if (o.shimmer) behind(v, 'fg', [X0, o.shimmer[0], v.w, o.shimmer[1] - o.shimmer[0]], q => {
      const [a, b, n] = o.shimmer; q.fillStyle = st.gold; if (v.river) q.clip(v.river); for (let i = 0; i < n; i++) { const T = 2.6 + (i % 7) * .5, ph = t / T + i * .618, c = Math.floor(ph), f = ph - c, r1 = Math.abs(Math.sin((c + i * 13.7) * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin((c * 3 + i * 7.3) * 78.233) * 12543.123) % 1, d = r1 ** 1.4, y = a + 6 + d * (b - a - 12), sp = 120 + d * 1050, X = 800 + (r2 - .5) * sp * 1.25, w = 7 + d * 34; q.globalAlpha = Math.sin(f * Math.PI) ** 2 * (.5 - d * .2); q.fillRect(X - w / 2 + Math.sin(t * 1.5 + i) * 4, y, w, 1 + d * 1.6); }
    });
    if (o.ferry) o.ferry.forEach(([sx, y, dir, len, T], i) => { const f = ((t / T + i * .45) % 1), X = sx + dir * f * (len + 260); behind(v, 'river', [X - 70, y - 40, 140, 60], q => ferry(q, st, X, y, .62, dir, t)); });
    if (o.boat) { const T = 46, f = ((t + 12) % T) / (T * .82); if (f < 1) { const e = f * f * .82 + f * .18, y = 522 + e * 226, X = 792 - e * 1130, s = .2 + e * 2.1; behind(v, 'fg', [X - 60 * s, y - 32 * s, 170 * s, 50 * s], q => { q.globalAlpha = Math.min(1, f * 8); ferry(q, st, X, y, s, -1, t); }); } }
    if (o.train) { const [y, a, b, s] = o.train, T = 24, f = (t % T) / 9, L = 175 * s, dir = Math.floor(t / T) % 2; if (f < 1) { const X = dir ? b - f * (b - a + L) : a - L + f * (b - a + L); behind(v, 'train', [a, y - 26 * s, b - a, 30 * s], q => train(q, st, X, y, s)); } }
    if (o.tram) { const T = 52, f = ((t + 8) % T) / 40; if (f < 1) { const dir = Math.floor((t + 8) / T) % 2, X = dir ? 1660 - f * 1720 : -60 + f * 1720, y = Scene.street(X, .62) - 13; behind(v, 'tram', [X - 50, y - 44, 100, 60], q => tram(q, st, X, y, 1, t)); } }
    // windows go on and off, one here, one there
    if (v.win.length) behind(v, 'fg', [X0, v.y0, v.w, Math.min(v.h, 800)], q => v.win.forEach(w => {
      if (t > w.next) { w.to = w.to ? 0 : 1; w.next = t + (w.to ? rnd(7, 30) : rnd(40, 170) * (o.calm || 1)); } w.a += clamp(w.to - w.a, -dt * 2.2, dt * 2.2); if (w.a < .02 || w.x < X0 - 20 || w.x > X1 + 20) return;
      q.globalAlpha = w.a * (w.lit ? o.us ? .74 : .88 : 1); q.fillStyle = w.lit ? st.off : st.gold; q.fill(w.p); if (o.cross) { q.globalAlpha = w.a * .5; q.strokeStyle = st.ink; q.lineWidth = 1; q.beginPath(); q.moveTo(w.b[0] + w.b[2] / 2, w.b[1]); q.lineTo(w.b[0] + w.b[2] / 2, w.b[1] + w.b[3]); q.moveTo(w.b[0], w.b[1] + w.b[3] / 2); q.lineTo(w.b[0] + w.b[2], w.b[1] + w.b[3] / 2); q.stroke(); } if (!w.lit && w.tiny) { q.globalCompositeOperation = 'lighter'; light(q, st.gold, w.x, w.y, 13, w.a * .4); q.globalCompositeOperation = 'source-over'; }
    }));
    // people out for a walk
    if (o.walkers) {
      const F = o.folk, card = v.masks.walk, lanes = card ? [[[-140, o.walkers[0][0], o.walkers[0][1]], [1740, o.walkers[0][0], o.walkers[0][1]]], [[1740, o.walkers[0][0] + 12, o.walkers[0][1] + 4], [-140, o.walkers[0][0] + 12, o.walkers[0][1] + 4]]] : o.walkers;
      const list = v.folk || (v.folk = Array.from({ length: card ? 6 : 5 }, (_, i) => ({ lane: i % 2, f: (i * .317 + .12) % 1, v: rnd(.0075, .0125) * (card ? 1 : 1.5), p: rnd(0, 6), who: F[i % F.length], back: i % 3 === 2 })));
      list.slice().sort((a, b) => a.lane - b.lane).forEach(w => { w.f += w.v * dt; if (w.f > 1) { w.f = 0; w.who = any(F); w.v = rnd(.0075, .0125) * (card ? 1 : 1.5); } const g = w.back ? 1 - w.f : w.f, [A, B] = lanes[w.lane], near = card ? g : 1 - (1 - g) ** 1.5, X = A[0] + (B[0] - A[0]) * near, Y = A[1] + (B[1] - A[1]) * near, h = A[2] + (B[2] - A[2]) * near, dir = Math.sign(B[0] - A[0]) * (w.back ? -1 : 1); w.p += dt * 5.4; behind(v, card ? 'walk' : 'fg', [X - h * .5, Y - h * 1.12, h, h * 1.2], q => walker(q, st, X, Y, h, w.p, dir, w.who)); });
    }
    if (o.sleigh) { const T = 74, f = ((t + 46) % T) / 27; if (f < 1) { const X = 1720 - f * 1860, Y = o.sleigh[0] - Math.sin(f * Math.PI) * o.sleigh[1], go = q => sleigh(q, X, Y, t, st); v.masks.sky ? behind(v, 'sky', [X - 80, Y - 40, 250, 70], go) : go(x); } }
    if (o.carol) for (let i = 0; i < 3; i++) { if ((t % 23) > 14) break; const f = (t * .16 + i / 3) % 1; x.globalAlpha = Math.sin(f * Math.PI) * .75; x.fillStyle = '#ffe9bd'; x.font = `${17 + f * 7}px Gaegu,serif`; x.fillText(i % 2 ? '♪' : '♫', o.carol[0] - 26 + i * 24 + Math.sin(f * 6 + i) * 7, o.carol[1] - f * 58); }
    // flame
    if (v.flame && !still) { const b = wob(t * 3.1, 0), c = wob(t * 4.3, 4); x.save(); x.globalAlpha = 1; x.translate(720, 184); x.transform(1 + c * .03, 0, b * .11, 1 + c * .07 + .02, 0, 0); x.translate(-720, -184); x.fillStyle = '#f2b23e'; x.fill(v.flame[0]); x.strokeStyle = st.key; x.lineWidth = 1.6; x.stroke(v.flame[0]); x.translate(720, 172); x.transform(1, 0, -b * .06, 1 + b * .1, 0, 0); x.translate(-720, -172); x.fillStyle = '#fdf0c4'; x.fill(v.flame[1]); x.restore(); }
    if (v.cut && o.warp && !still && settled) { const { c, b } = v.cut, n = 60, sh = c.height / n, foot = (o.warp[4] - b[1]) / b[3], tall = (o.warp[4] - o.warp[5]) / b[3]; if (!v.soft) { const s = v.soft = cnv(c.width, c.height), q = s.getContext('2d'); q.save(); q.scale(c.width / 128, c.height / 128); const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(.74, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); q.restore(); v.fl = cnv(c.width, c.height); v.flx = v.fl.getContext('2d'); }
      const q = v.flx; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); const lift = 1 + wob(t * 3.7, 2) * .05; for (let i = 0; i < n; i++) { const u = clamp((foot - i / n) / tall, 0, 1.25), amp = u * u * 8 * v.k, s = (Math.sin(t * 5.2 - u * 4.4) * .6 + Math.sin(t * 8.3 - u * 7) * .3 + Math.sin(t * 2.1) * .4) * amp, yy = u ? c.height * foot - (c.height * foot - i * sh) * lift : i * sh; q.drawImage(c, 0, i * sh, c.width, sh, s, yy, c.width, sh * (u ? lift : 1) + 1); } q.globalCompositeOperation = 'destination-in'; q.drawImage(v.soft, 0, 0); x.globalAlpha = settled; x.drawImage(v.fl, b[0], b[1], b[2], b[3]); }
    // night outside the bedroom window
    if (o.panes) behind(v, 'panes', [588, 110, 424, 352], q => { q.beginPath(); q.rect(588, 110, 424, 352); q.clip(); flakes(v, q, dt, 0, 9, 580, 1020, 100, 466, .62); });
    // all the small lights, breathing
    x.globalCompositeOperation = v.cut ? 'source-over' : 'lighter'; // over a piece of the painting, light has to blend the way it does over the painting itself
    for (const g of v.glows) if (g.x > X0 - g.r && g.x < X1 + g.r) { const n = still ? .6 : (wob(t * g.v, g.p) + 1) / 2; light(x, g.c, g.x, g.y, g.r * (1 + n * .05), g.a * (1 - g.f + g.f * n)); }
    x.globalCompositeOperation = 'lighter';
    if (v.tree) v.tree.forEach(b => light(x, b.c, b.x, b.y, 22, still ? .5 : .9 * Math.max(0, Math.sin(t * 1.15 + b.p)) ** 1.5));
    if (o.motes) { const [mx, my, r, h] = o.motes; for (let i = 0; i < 16; i++) { const f = (t * .024 + i / 16) % 1; light(x, '#ffe2b0', mx + Math.sin(i * 2.4 + t * .11) * r * (.35 + (i % 5) / 6), my + h * (.5 - f), 3.6, .75 * Math.sin(f * Math.PI)); } }
    if (o.moths) { for (let i = 0; i < 3; i++) { const a = t * (2.1 + i * .5) + i * 2, r = 25 + 13 * Math.sin(t * 1.7 + i * 3); light(x, '#fff3d0', o.moths[0] + Math.cos(a) * r * 1.3, o.moths[1] + Math.sin(a * 1.3) * r, 4.2, 1); } }
    x.globalCompositeOperation = 'source-over';
    v.steam.forEach(p => { if (p.puff && (t % 7) > 3.2) return; puffs(x, t, p); });
    if (o.spin && document.body.classList.contains('is-playing')) { const [cx, cy, rx, ry] = o.spin; x.strokeStyle = '#fff'; x.lineWidth = 1.6; for (let i = 0; i < 2; i++) { const a = t * 3.4 + i * Math.PI; [.55, .8].forEach(r => { x.globalAlpha = .34; x.beginPath(); x.ellipse(cx, cy, rx * r, ry * r, 0, a, a + .7); x.stroke(); }); } }
    if (o.sleep) for (let i = 0; i < 3; i++) { const f = (t * .13 + i / 3) % 1; if ((t % 18) > 11) break; x.globalAlpha = Math.sin(f * Math.PI) * .8; x.fillStyle = '#f7ecd8'; x.font = `${14 + f * 16}px Gaegu,cursive`; x.fillText('z', o.sleep[0] + f * 34 + Math.sin(f * 7) * 5, o.sleep[1] - f * 74); }
    if (o.snow && !o.panes) { const top = o.front ? o.front[0] : v.y0; if (v.o.water || o.boat) { behind(v, 'fg', [X0, top, v.w, 1000 - top], q => flakes(v, q, dt, 0, 1.15, -200, 1800, top, 1000, 1)); flakes(v, x, dt, 1.15, 9, -200, 1800, top + 80, 1000, 1.2); } else flakes(v, x, dt, 0, 9, -200, 1800, v.y0 - 6, v.y0 + v.h + 6, 1); }
    if (o.clip) x.restore();
  }

  function frame(now) {
    requestAnimationFrame(frame); if (!cur || !cur.ready || document.hidden) { last = now; return; }
    const dt = (now - last) / 1000; if (dt < 1 / 34) return; last = now; const step = Math.min(dt, .1); clock += step; const a = performance.now(); stroll(cur, step); paint(cur, step);
    // a slower phone gets a lighter version instead of a stuttering one
    slow = slow * .96 + (performance.now() - a) * .04; if (slow > 17 && quality > .55 && clock > 4) { quality -= .2; slow = 6; layout(cur);}
  }
  function rest(v) { // a place nobody is looking at gives its pictures back
    clearTimeout(v.t); if (!v.size) return; v.size = null; v.ready = false; Object.values(v.masks || {}).concat([v.pad, v.soft, v.fl, v.cut && v.cut.c, v.dim, v.cv]).forEach(c => { if (c) c.width = c.height = 1; }); v.masks = {}; v.pad = v.soft = v.fl = v.cut = v.born = null; v.dim.classList.remove('in');
  }
  function show(key) { const old = cur; cur = views[key] || null; if (old && old !== cur) rest(old); if (!cur) return; const v = cur; clearTimeout(v.t); v.t = setTimeout(() => { if (cur !== v) return; const s = v.cam.clientWidth + 'x' + v.cam.clientHeight + v.svg.getAttribute('viewBox'); if (v.size !== s) { v.size = s; layout(v); } if (still) paint(v, 0); }, 30); }
  function lamp() { if (!cur) return; cur.dim.classList.toggle('up'); return cur.dim.classList.contains('up'); }
  if (!still) requestAnimationFrame(frame);
  return { mount, show, lamp, murmur, stroll: dt => { clock += dt; if (cur) stroll(cur, dt); }, get cats() { return cur && cur.cats; }, get clock() { return clock; }, set clock(v) { clock = v; }, paint: dt => cur && cur.ready && paint(cur, dt || .033), get ms() { return slow; }, get took() { return cur && cur.took; }, get quality() { return quality; } };
})();
