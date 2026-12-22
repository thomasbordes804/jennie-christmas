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
  function streak(q, hx, hy, a) { const g = q.createLinearGradient(hx - 150, hy - 44, hx, hy); g.addColorStop(0, 'rgba(255,250,230,0)'); g.addColorStop(1, 'rgba(255,250,230,1)'); q.strokeStyle = g; q.lineWidth = 2; q.globalAlpha = a; q.beginPath(); q.moveTo(hx - 150, hy - 44); q.lineTo(hx, hy); q.stroke(); }
  function sleigh(x, X, Y, t, st) { // very small, very far away
    x.save(); x.translate(X, Y); x.globalAlpha = .82; x.strokeStyle = x.fillStyle = '#ffe3ad'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 1.3;
    for (let i = 0; i < 14; i++) { const a = (t * .9 + i / 14) % 1; x.globalAlpha = .7 * (1 - a); x.beginPath(); x.arc(58 + a * 74 + Math.sin(i * 7) * 5, 5 + Math.sin(i * 3.1 + t) * 3 + a * 9, 1.3 * (1 - a) + .3, 0, TAU); x.fill(); } x.globalAlpha = .82;
    x.beginPath(); x.moveTo(26, 9); x.quadraticCurveTo(28, 13, 34, 13); x.lineTo(56, 13); x.moveTo(33, 13); x.lineTo(34, 8); x.moveTo(50, 13); x.lineTo(50, 8); x.stroke(); x.beginPath(); x.moveTo(29, -2); x.quadraticCurveTo(29, 8, 36, 8); x.lineTo(50, 8); x.quadraticCurveTo(57, 6, 57, -6); x.quadraticCurveTo(50, -1, 44, 1); x.lineTo(33, 1); x.closePath(); x.fill();
    x.beginPath(); x.arc(41, -5, 3.4, 0, TAU); x.fill(); x.beginPath(); x.moveTo(38, -7); x.lineTo(46, -13); x.lineTo(44.5, -6); x.closePath(); x.fill();
    [-26, 0].forEach((a, i) => { const h = Math.sin(t * 6 + i * 2) * 2.6; x.save(); x.translate(a, Math.sin(t * 3 + i) * 1.2); x.beginPath(); x.ellipse(0, 0, 7.6, 3.4, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-6, -1); x.lineTo(-10, -7); x.lineTo(-14, -6.4); x.moveTo(-10, -7); x.lineTo(-9, -13); x.moveTo(-9.4, -10); x.lineTo(-6, -13); x.moveTo(-10, -8); x.lineTo(-12.6, -12.6); x.moveTo(-5, 2); x.lineTo(-7 - h, 8); x.moveTo(-3, 2.4); x.lineTo(-2 + h, 8.4); x.moveTo(5, 2); x.lineTo(4 + h, 8); x.moveTo(6, 1.6); x.lineTo(9 - h, 7.6); x.stroke(); x.restore(); });
    x.lineWidth = .7; x.beginPath(); x.moveTo(-32, -3); x.lineTo(30, -1); x.stroke(); x.globalCompositeOperation = 'lighter'; light(x, '#ff7a5a', -40, -6, 7, .9); x.restore();
  }
  function walker(x, st, X, Y, h, p, dir, w, hi) { // someone out for a walk, seen from the side
    const s = h / 100, sw = Math.sin(p) * (hi != null ? 4 : 13), bob = Math.abs(Math.cos(p)) * 2.4; x.save(); x.translate(X, Y); x.scale(s * dir, s); x.globalAlpha = w.a || 1; x.lineCap = 'round'; x.lineJoin = 'round';
    x.fillStyle = st.shade; x.globalAlpha *= .28; x.beginPath(); x.ellipse(-3, 0, 24, 3.6, 0, 0, TAU); x.fill(); x.globalAlpha = w.a || 1;
    if (w.sled) { x.strokeStyle = '#8a5a3c'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(-76, -3); x.lineTo(-46, -3); x.quadraticCurveTo(-39, -3, -39, -11); x.moveTo(-74, -10); x.lineTo(-44, -10); x.moveTo(-68, -10); x.lineTo(-68, -3); x.moveTo(-52, -10); x.lineTo(-52, -3); x.stroke(); x.fillStyle = '#b3322e'; x.fillRect(-72, -24, 17, 14); x.fillStyle = '#4f7f64'; x.fillRect(-55, -20, 11, 10); x.strokeStyle = '#6b4a38'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-40, -9); x.lineTo(-8, -44); x.stroke(); }
    x.strokeStyle = w.legs; x.lineWidth = 8; [sw, -sw].forEach(q => { x.beginPath(); x.moveTo(0, -36); x.lineTo(q * .55, -18); x.lineTo(q, -3); x.stroke(); });
    x.translate(0, -bob);
    x.beginPath(); x.moveTo(-9, -74); x.quadraticCurveTo(-17, -50, -17, -28); x.lineTo(16, -28); x.quadraticCurveTo(14, -54, 9, -74); x.quadraticCurveTo(0, -80, -9, -74); x.closePath(); x.fillStyle = w.coat; x.fill(); if (st.key) { x.strokeStyle = st.key; x.lineWidth = 2.4; x.stroke(); }
    x.strokeStyle = w.coat; x.lineWidth = 8; x.beginPath(); x.moveTo(1, -68); hi != null ? x.lineTo(15 + Math.sin(hi * 11) * 5, -97) : x.lineTo(sw * .5 + 3, -44); x.stroke(); if (hi != null) { x.fillStyle = w.skin; x.beginPath(); x.arc(16 + Math.sin(hi * 11) * 5, -101, 4, 0, TAU); x.fill(); } if (w.bag) { x.fillStyle = w.bag; x.fillRect(sw * .5 - 4, -44, 14, 15); }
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
    cut: { lantern: [1182, 398, 60, 54] }, heart: [748, 492],
    pools: [[1212, 420, 430, '#ffd9a6', .95, 1, 'lantern'], [1212, 430, 170, '#ffffff', .7, 1, 'lantern'], [700, 330, 330, '#ffdcae', .42, .55], [760, 700, 380, '#e9c3a4', .5, .8], [360, 590, 170, '#ffd9ac', .45], [1390, 112, 240, '#c9d4f4', .55], [700, 420, 760, '#c9a8a0', .3, .35], [1060, 900, 400, '#ffd9b0', .72, .55], [590, 940, 380, '#eec8aa', .66, .5], [574, 600, 120, '#ffd9b0', .5]],
    bulbs: ['bulb', 30, .5], lamps: [[1212, 424, 150, .5, 'lantern'], [1212, 426, 52, .7, 'lantern']], windows: [50, 70], out: .42, stars: 26, moon: [1390, 112, 120], clouds: [[70, 420, .5, 7], [150, 330, .38, 4.6], [208, 260, .3, 9]], sky: 'farbank',
    smoke: 6, gulls: [[230, 90, 5]], moths: [1212, 422], tram: 1, ferry: [[1880, 352, -1, 340, 82], [1300, 362, 1, 360, 118]], plane: 74, meteor: [150, 1000, 20, 120], snow: 95
  };
  const HOME = {
    cut: { lamp: [388, 464, 84, 62], vlantern: [202, 116, 120, 90] }, heart: [826, 470],
    pools: [[430, 505, 520, '#ffcf96', 1, 1, 'lamp'], [430, 500, 190, '#ffffff', .8, 1, 'lamp'], [262, 160, 250, '#ffb08e', .85, 1, 'vlantern'], [1520, 610, 260, '#ffdca2', .75], [800, 280, 330, '#aebbe8', .6], [830, 560, 380, '#ffdcb8', .95, .8], [1140, 680, 210, '#ffd6b2', .8], [780, 900, 430, '#f0b99a', .5, .4], [880, 455, 420, '#ffdca8', .4, .25]],
    bulbs: ['bulb', 22, .55], lamps: [[430, 500, 210, .34, 'lamp'], [262, 160, 130, .4, 'vlantern'], [1520, 474, 62, .75]], windows: [7, 0], moon: [930, 170, 70], panes: 1, steam: [[1063, 876, .8, '#fff4e4'], [457, 556, .5, '#fff4e4']], motes: [430, 520, 230, 200], tree: 1, sleep: [905, 850], spin: [282, 566, 70, 15], snow: 70
  };
  const VIEWS = {
    'lisbon-wood': Object.assign({}, LISBON, { amb: '#74709a', st: { mode: 'fill', key: '#11141f', ink: '#11141f', gold: '#ffd98a', off: '#191d30', cloud: '#8496b8', smoke: '#a9b2c8', snow: '#efe7d2', wake: '#a9b8d0', hull: '#2b3350', cabin: '#d8cdb4', gull: '#dfe3ea', tram: ['#e2a93f', '#efe3c8'] } }),
    'lisbon-sketch': Object.assign({}, LISBON, { amb: '#8f897f', smokeline: 1, st: { mode: 'line', key: '#f1ebdf', ink: '#f1ebdf', gold: '#f0b64e', off: '#161514', cloud: '#f1ebdf', smoke: '#f1ebdf', snow: '#f1ebdf', wake: '#f1ebdf', hull: '#161514', cabin: '#161514', gull: '#f1ebdf', tram: ['#161514', '#161514'] } }),
    'lisbon-azul': Object.assign({}, LISBON, { amb: '#8a86b4', still: 1, clip: 50, st: { mode: 'fill', key: '#0e1f55', ink: '#0e1f55', gold: '#ffcb63', off: '#1c2f74', cloud: '#a9b9ea', smoke: '#b9c6ee', snow: '#fff0cd', wake: '#cfd9f6', hull: '#24398c', cabin: '#c6d0f0', gull: '#e9edfa', tram: ['#3c56b4', '#d5ddf6'] } }),
    'chicago-deco': {
      amb: '#6f6a9a', sway: 1, heart: [700, 562], river: [[-200, 662], [794, 474], [806, 474], [1800, 662], [1800, 836], [-200, 836]], st: { mode: 'flat', key: null, ink: '#0b1630', gold: '#ffd27a', off: '#16234c', cloud: '#3a4a90', smoke: '#6a72b0', snow: '#f3e6c4', wake: '#e9d6b0', hull: '#8f2f34', cabin: '#ead9b8', gull: '#ead9b8', train: '#5d689c', trainline: '#c4453c', shade: '#0b1630' },
      pools: [[800, 440, 470, '#ffd0b4', .9, .75], [800, 105, 900, '#ffdca6', .5, .13], [735, 690, 330, '#f0c6a4', .7, .9], [1026, 810, 150, '#ffd9a0', .7], [800, 900, 460, '#d8a684', .45, .4], [340, 330, 250, '#e8d4c4', .5], [950, 250, 260, '#d6cfee', .4]],
      bulbs: ['bulb', 27, .6], lamps: [[1044, 814, 40, .7]], windows: [80, 60], stars: 22, clouds: [[150, 300, .8, 6], [260, 240, .65, 9]], sky: 'far', smoke: 3, train: [505, 440, 1150, .82, 'bridge'], boat: [1, 'fg'], shimmer: [510, 770, 70], plane: 58, meteor: [300, 1200, 90, 170], snow: 70, front: [66, 1000]
    },
    'chicago-riso': {
      amb: '#8c80a4', sway: 1, heart: [764, 552], river: [[606, 524], [0, 672], [-200, 722], [-200, 822], [0, 800], [300, 776], [640, 764], [960, 764], [1300, 776], [1600, 800], [1800, 822], [1800, 722], [1600, 672], [1000, 524]], us: 'translate(34 70) scale(.98)', st: { mode: 'fill', key: null, ink: '#2a2440', gold: '#ffc766', off: '#2b3557', cloud: '#7a5a74', smoke: '#b58a86', snow: '#f7f0e2', wake: '#ffd9a0', hull: '#e0564e', cabin: '#f3dfc0', gull: '#2e2748', train: '#6d5f7c', trainline: '#ff7a5e', shade: '#1d2340' },
      pools: [[800, 440, 620, '#ffe6c4', 1, .9], [800, 600, 330, '#fff0d4', .9, 1.2], [800, 812, 860, '#ffd29a', .5, .16], [1031, 850, 150, '#ffd9b0', .7], [790, 940, 330, '#ffc4a4', .6, .5], [380, 330, 260, '#f0cdb4', .6], [1040, 240, 170, '#ffdcb0', .7], [175, 66, 230, '#ffffff', .6, .5]],
      glows: bank.map(([x, y, r]) => [x, y, r, '#ffbe5c', .55, .35, 1.6]).concat(railBulbs.map(([x, y]) => [x, y, 24, '#ffcf7e', .55, .3, 1.2])).concat([[800, 470, 200, '#ffcf7a', .2, .25, .6], [1040, 185, 60, '#ffbe5c', .4, .3, .7], [714, 348, 20, '#ffe0a0', .5, .2, .8]]),
      boxes: 'c', windows: [90, 0], gulls: [[290, 60, 7], [180, 150, 4]], train: [501, 592, 1008, .52, null], water: [[[606, 524], [0, 672], [-200, 722], [-200, 822], [0, 800], [300, 776], [640, 764], [960, 764], [1300, 776], [1600, 800], [1800, 822], [1800, 722], [1600, 672], [1000, 524]], 524, 822, 5], boat: [1, 'fg'], shimmer: [530, 760, 46], snow: 60
    },
    'easton-card': {
      amb: '#67638f', clip: 36, st: { mode: 'fill', key: '#14161c', ink: '#14161c', gold: '#f2c14e', off: '#1b2433', cloud: '#5d6f92', smoke: '#cfd3da', snow: '#f6f0e2', shade: '#14161c' },
      pools: [[720, 150, 360, '#ffe2ae', 1], [720, 700, 520, '#ffd7a0', .8, .6], [800, 672, 1100, '#ffcf92', .75, .1], [800, 742, 1150, '#ffc888', .8, .1], [470, 540, 250, '#ffdca4', .85, 1, 'post-l'], [1110, 540, 250, '#ffdca4', .85, 1, 'post-r'], [470, 790, 260, '#ffd296', .8, .34, 'post-l'], [1110, 790, 260, '#ffd296', .8, .34, 'post-r'], [720, 830, 420, '#ffd296', .55, .36], [250, 690, 210, '#ffd6a0', .8], [985, 800, 250, '#ffd9b0', .55], [240, 96, 250, '#ffffff', .6, .4], [1404, 690, 230, '#ffe0a8', .85], [300, 890, 300, '#ffdcae', .7, .6], [552, 840, 190, '#ffe2b4', .8], [1300, 940, 330, '#ffd9b0', .7, .4]],
      bulbs: ['bulb', 13, .55], cut: { 'post-l': [444, 498, 52, 44], 'post-r': [1084, 498, 52, 44] }, heart: [953, 636], ground: 745, candle: [720, 184, 126],
      lamps: [[470, 521, 92, .5, 'post-l'], [1110, 521, 92, .5, 'post-r'], [720, 136, 230, .34], [1404, 496, 70, .75]], windows: [14, 12], stars: 14, clouds: [[110, 420, .5, 6], [230, 330, .4, 8]], sky: 'cobweb', walkers: [[744, 80, 5], 'plaza'], flame: 1, steam: [[250, 664, 1.1, '#f6f0e2']], sleigh: [150, 58], carol: [552, 742], snow: 150, folk: FOLK('#2a3446', '#8d3b2e', '#d9cfb8', '#1b2230')
    },
    'easton-sketch': {
      amb: '#8983ac', us: 'translate(300 268) scale(.8)', st: { mode: 'fill', key: null, ink: '#2b2421', gold: '#ffb84a', off: '#28335f', cloud: '#a9abd0', smoke: '#cdd0e2', snow: '#ffffff', shade: '#2d3560' },
      pools: [[740, 200, 520, '#ffe6bd', 1], [740, 760, 560, '#ffdca8', .85, .5], [250, 640, 420, '#ffd8a4', .9, .6], [1330, 660, 470, '#ffd8a4', .9, .6], [551, 575, 150, '#fff0cc', .8, 1, 'post-l'], [1128, 568, 170, '#fff0cc', .8, 1, 'post-r'], [930, 860, 300, '#ffe0c0', .6], [1140, 900, 190, '#ffe0c0', .6], [1380, 910, 230, '#ffe0c0', .75, .5], [452, 680, 220, '#ffe6bd', .85], [1500, 780, 230, '#ffdcae', .85], [1250, 780, 170, '#ffe6c8', .7], [560, 860, 260, '#ffe6c8', .7, .6]],
      glows: [[740, 196, 210, '#ffc058', .34, .3, 2.6], [551, 575, 74, '#ffd07a', .6, .3, 2.1, 'post-l'], [1128, 568, 84, '#ffd07a', .6, .3, 1.8, 'post-r'], [250, 700, 170, '#ffb45a', .22, .4, 1.1], [862, 577, 20, '#ffc860', .6, .5, 1]].concat([92, 128, 160, 196, 232, 266, 300, 334, 362].map((x, i) => [x, 703 + Math.sin(i / 8 * Math.PI) * 6, 15, '#ffd98a', .75, .6, 1.7])).concat([[414, 754], [439, 756], [490, 754], [516, 751], [398, 709], [420, 712], [463, 714], [484, 712], [409, 680], [452, 685], [473, 684], [435, 642], [452, 643], [485, 638], [430, 609], [445, 613], [474, 609], [439, 568], [456, 571], [465, 568]].map(([x, y]) => [x, y, 15, '#ffd98a', .85, .9, 1.3])).concat([[452, 513, 46, '#ffd98a', .7, .4, 1]]).concat([[1422, 727], [1453, 731], [1484, 735], [1515, 737], [1545, 737], [1576, 735]].map(([x, y]) => [x, y, 14, '#ffd98a', .75, .6, 1.5])).concat([[654, 728], [682, 735], [709, 738], [738, 739], [768, 737], [796, 733], [824, 727]].map(([x, y]) => [x, y, 13, '#ffd98a', .75, .6, 1.4])),
      cut: { 'post-l': [533, 550, 37, 46], 'post-r': [1107, 541, 43, 52] }, heart: [896, 662], ground: 770, candle: [741, 243, 115],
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
    'easton-card': { pip: { size: .82, tall: 76, spots: [[362, 700], [264, 700]] }, miaou: { size: .72, tall: 122, home: 3, spots: [[1182, 962], [1260, 976], [742, 966], [660, 958]] } },
    'easton-sketch': { miaou: { size: .8, tall: 136, home: 3, spots: [[1130, 968], [1206, 972], [738, 962], [640, 966]] } } };
  /* the loose pieces of the Easton painting in art/easton-pieces.webp?v=e388b032: x, y, width, height on the page, then where each is in the picture */
  const PIECES = {"snowman": [556, 752, 124, 158, 0.0], "hat": [584, 730, 56, 48, 126.67], "choir-0": [1158.56, 703.28, 95.68, 135.2, 185.33], "choir-1": [1201.68, 699.84, 103.04, 145.6, 284.0], "choir-2": [1250.72, 710.36, 90.16, 127.4, 390.0], "choir-3": [1296.8, 751.4, 64.4, 91.0, 482.67], "wag": [1252, 916, 70, 46, 549.33], "body": [1262, 884, 230, 78, 622.0], "look": [1408, 860, 78, 66, 854.67], "unlit": [669, 84, 144, 184, 935.33], "size": [1082.0, 184.0]};
  const PACE = { pip: 31, miaou: 35 };
  const BOXES = { c: [[101.3,86,4,5.3],[110.7,90.7,4,6],[146.7,94,5.3,7.3],[128.7,99.3,4.7,8],[156,99.3,4.7,8],[101.3,102.7,4,6.7],[110.7,107.3,4,6.7],[155.3,115.3,4.7,6.7],[146.7,125.3,5.3,8.7],[119.3,129.3,4,6.7],[23.3,134,6.7,7.3],[119.3,146,4.7,8],[8.7,152,7.3,7.3],[23.3,152,7.3,7.3],[38,152,7.3,7.3],[52.7,152,6.7,8],[120,162.7,4,6],[38,170,7.3,7.3],[52.7,170,6.7,7.3],[67.3,170,6.7,7.3],[23.3,170.7,6.7,6.7],[239.3,170.7,4,4],[119.3,178.7,4.7,9.3],[260.7,182.7,4.7,4],[23.3,188,6.7,8],[52.7,188.7,6.7,6.7],[67.3,188,6.7,7.3],[198,191.3,3.3,4],[239.3,193.3,3.3,4.7],[262,193.3,4,4],[155.3,195.3,4.7,7.3],[120,197.3,4,7.3],[224,203.3,3.3,4],[52.7,206,6.7,7.3],[67.3,206,7.3,7.3],[239.3,206,4,3.3],[262,205.3,4,4],[101.3,207.3,5.3,8],[110,210,5.3,8.7],[215.3,215.3,3.3,4],[262.7,216.7,3.3,4.7],[9.3,224,6.7,7.3],[23.3,224,7.3,7.3],[38,224,6.7,7.3],[52.7,224,6.7,7.3],[67.3,224,6.7,7.3],[101.3,224.7,5.3,8],[110,227.3,4.7,8.7],[180,227.3,4,4],[215.3,227.3,3.3,4.7],[188.7,228,4,4],[224,228,3.3,4],[137.3,238,4.7,7.3],[224,239.3,4,4.7],[262,238.7,4,4.7],[146.7,240.7,4,8],[101.3,241.3,4.7,9.3],[110.7,245.3,4,8],[246.7,254.7,4,5.3],[254.7,258,3.3,5.3],[316.7,258.7,4.7,4],[262,261.3,4,4],[171.3,264,4,4],[180,264,3.3,4],[206.7,264,3.3,4],[224,264,3.3,4],[327.3,264,4,4],[128.7,268,4.7,7.3],[317.3,268.7,4.7,4.7],[138,271.3,4,7.3],[239.3,275.3,3.3,5.3],[23.3,278,7.3,7.3],[317.3,279.3,4,4],[128.7,284.7,4.7,8],[138,287.3,4,8],[198,288,3.3,4],[215.3,288,3.3,4],[8.7,295.3,7.3,8],[23.3,295.3,6.7,8],[119.3,299.3,4.7,8],[180,300,4,4],[128.7,302,4,8],[246.7,312.7,4,5.3],[119.3,316.7,4.7,8],[254.7,316,3.3,4],[128.7,318.7,4,8],[138,320.7,4.7,8],[239.3,322.7,4,5.3],[180,324,4,4],[215.3,324,3.3,4],[224,324,3.3,4],[247.3,324.7,2.7,4.7],[254.7,326.7,3.3,5.3],[110.7,331.3,4.7,8.7],[119.3,333.3,5.3,8],[239.3,334.7,4.7,5.3],[128.7,336,4.7,7.3],[171.3,336.7,3.3,4],[180,336.7,4,4],[224,336.7,3.3,4],[246.7,337.3,3.3,4],[254,338,4,5.3],[316.7,338.7,4,4.7],[239.3,346.7,3.3,4.7],[172,348,2.7,4.7],[180.7,348.7,3.3,4],[247.3,348.7,3.3,4.7],[316.7,348.7,5.3,4.7],[254,350,4,4.7],[1328,349.3,3.3,4],[1476,355.3,6,6.7],[1490,355.3,6.7,7.3],[1560.7,355.3,6.7,7.3],[1574.7,355.3,6.7,7.3],[306,356.7,6,4.7],[317.3,358.7,5.3,4.7],[180,360.7,3.3,4],[189.3,360.7,3.3,4],[224,360,3.3,4.7],[247.3,360,2.7,4.7],[1088,360,4,5.3],[327.3,362,4,4],[1404,361.3,3.3,6.7],[326.7,370.7,6,4.7],[180,372.7,3.3,4],[1476,372,6.7,7.3],[1490,372.7,6.7,6.7],[1504,372,7.3,7.3],[1546.7,372,6.7,7.3],[1560.7,372.7,6.7,6.7],[1574.7,372,6.7,7.3],[327.3,380.7,5.3,4.7],[101.3,382.7,5.3,8],[171.3,384.7,3.3,4],[180.7,384.7,3.3,4],[206,384.7,3.3,4],[215.3,384.7,3.3,4],[224,384.7,3.3,4],[306.7,386.7,4,4.7],[1424,388.7,3.3,7.3],[1437.3,388,3.3,6.7],[1476,388.7,6.7,7.3],[1490,388.7,6.7,7.3],[1504,388.7,6.7,7.3],[1417.3,389.3,3.3,7.3],[326.7,390.7,6,4],[1410.7,390.7,3.3,7.3],[1404,392,3.3,6.7],[306,397.3,5.3,4],[326.7,400.7,4,4.7],[23.3,403.3,6.7,7.3],[38,403.3,7.3,7.3],[1504,406,7.3,6.7],[306,407.3,4.7,4.7],[180.7,408.7,3.3,4],[189.3,408.7,3.3,4],[1403.3,408,3.3,6],[316.7,409.3,5.3,4],[327.3,410,4.7,4.7],[239.3,417.3,3.3,4.7],[246.7,418,4.7,5.3],[306.7,417.3,4,4.7],[189.3,420.7,3.3,4],[197.3,420.7,4,4],[23.3,421.3,7.3,7.3],[306.7,428,5.3,4.7],[239.3,429.3,4,4],[255.3,430.7,3.3,4.7],[262,430.7,4,4.7],[189.3,432.7,3.3,4],[198,432.7,3.3,4],[1328,433.3,3.3,4.7],[1560.7,439.3,6.7,7.3],[239.3,441.3,3.3,4.7],[254.7,441.3,4,5.3],[262,442.7,3.3,4],[206.7,444.7,3.3,4],[215.3,444.7,3.3,4],[224,444.7,3.3,4],[239.3,452,3.3,5.3],[246.7,452.7,4.7,4.7],[128.7,453.3,4.7,8],[254,453.3,4,4.7],[262,453.3,3.3,4.7],[214.7,456.7,3.3,4],[224,456.7,2.7,4.7],[1490,456.7,6.7,6.7],[197.3,457.3,3.3,4],[327.3,460,5.3,4],[246.7,464.7,4,4.7],[254.7,464.7,4,4.7],[262.7,466,4,3.3],[119.3,470,4,8],[582,474.7,4,3.3],[239.3,476,2.7,4.7],[262,476.7,4.7,4],[1344.7,476,3.3,4],[1417.3,485.3,3.3,6.7],[120,486.7,4,8.7],[128.7,487.3,4.7,7.3],[262,487.3,3.3,4.7],[239.3,488,3.3,4.7],[8.7,492.7,7.3,7.3],[38,492.7,7.3,8],[67.3,492.7,7.3,8],[197.3,493.3,3.3,4],[1328,496,2.7,4.7],[1344.7,497.3,3.3,4],[262.7,499.3,3.3,4],[120,504.7,4.7,7.3],[198,505.3,3.3,4],[206.7,505.3,3.3,4],[1328,506.7,2.7,4.7],[1574.7,507.3,6.7,7.3],[1344.7,508,3.3,4],[262,510,4,4.7],[198,517.3,3.3,4],[146.7,519.3,4.7,8],[1344.7,518.7,3.3,4.7],[138,520,4.7,8],[119.3,521.3,4.7,8],[262.7,521.3,3.3,4],[1030,524,4,4],[38,528,7.3,8],[1336.7,528.7,2.7,4.7],[197.3,529.3,4,4],[1068.7,532,4.7,4.7],[262.7,533.3,4,4],[1244,533.3,3.3,4],[1424,533.3,3.3,6.7],[1430.7,534,3.3,7.3],[1444,534.7,4,7.3],[1210.7,536,3.3,4],[1476,540.7,7.3,7.3],[1490,540.7,6.7,7.3],[1504,540.7,6.7,7.3],[1518,540.7,6.7,7.3],[1546,540.7,6.7,7.3],[1560.7,540.7,6.7,7.3],[1574.7,540.7,6.7,7.3],[206,541.3,4,4],[1114.7,541.3,4.7,5.3],[1532,541.3,6.7,6.7],[254.7,544.7,4,5.3],[262,544,3.3,4.7],[52.7,546.7,6.7,7.3],[67.3,546.7,6.7,7.3],[1168.7,552,4.7,5.3],[198,553.3,3.3,4],[262,555.3,4,5.3],[110.7,556.7,4,8],[1476,557.3,6.7,7.3],[1532,558,7.3,6.7],[1231.3,564.7,6,6],[1437.3,567.3,3.3,7.3],[1475.3,574.7,6.7,7.3],[1490,574.7,7.3,7.3],[1304.7,579.3,7.3,8],[1390.7,597.3,8,8]], e: [[1293.3,368.7,33.3,66],[260,388,25.3,56],[1416,417.3,33.3,70],[45.3,442,33.3,56],[106,462,33.3,52.7],[417.3,499.3,15.3,32],[1132.7,511.3,16.7,22.7],[447.3,514.7,16,28.7],[381.3,521.3,20.7,38.7],[1100,524,16.7,22.7],[1416.7,524.7,32.7,64.7],[44.7,536,32,56],[1354.7,536,32.7,60.7],[164,540,26,57.3],[1293.3,548,34,56],[212,550.7,26,44],[260,560.7,25.3,36],[417.3,566,14.7,14.7],[1166,566,24.7,48.7],[305.3,570.7,20,30.7],[477.3,573.3,14.7,21.3]] };

  /* ---------- putting it together ---------- */
  function mount(key, cam, svg, S, onTap) {
    const o = VIEWS[key]; if (!o) return; const v = views[key] = { key, o, st: o.st, cam, svg, S: S ? open(S) : [], bits: [], snow: [], ready: false };
    v.off = new Set(); v.fx = []; v.later = []; v.cats = {}; const C = CATS[key] || {}; Object.keys(C).forEach(n => { const c = C[n]; v.cats[n] = { n, ...c, at: 0, x: c.spots[0][0], y: c.spots[0][1], dir: 1, p: 0, next: clock + rnd(9, 26) }; });
    if (o.out) v.S.forEach(q => { if (q.role === 'window' && q.lit) q.off = Math.random() < o.out; });
    v.dim = cnv(1, 1); v.dim.className = 'dim'; v.cv = cnv(1, 1); v.cv.className = 'life'; v.cv.setAttribute('aria-hidden', 'true'); v.x = v.cv.getContext('2d');
    svg.querySelectorAll('[data-cat$=walk]').forEach(g => { if (still || o.still) g.remove(); });
    if (FLAT) flatten(v, onTap); else if (S && !o.still) lift(v, onTap); if (!S && v.cats.miaou) onPaper(v);
    if (FLAT) cam.append(v.cv); else cam.append(v.dim, v.cv); if (o.sway && !still) cam.classList.add('sway'); if (!still) cam.classList.add('alive');
  }
  /* On a phone nothing is drawn from scratch: the place is one finished picture (art/phone), the dark is worked into it once, and the moving parts
     are small cut-outs lit the same way. Swiping then only slides an image. */
  const FLAT = !!window.FLAT && !still, soon = (im, f) => im.complete && im.naturalWidth ? f() : im.addEventListener('load', f, { once: true });
  function flatten(v, onTap) {
    const F = PHONE[v.key], src = n => { const im = new Image(); im.decoding = 'async'; im.src = 'art/phone/' + n + '.webp?v=' + PHONE_V; return im; };
    v.flat = { parts: [], F, im: src(v.key), bits: F.bits.length ? src(v.key + '-bits') : null }; v.born = -9; v.base = cnv(1, 1); v.base.className = 'base'; v.base.addEventListener('click', onTap); v.cam.insertBefore(v.base, v.svg);
    v.flat.im.onerror = () => { try { sessionStorage.setItem('jennie-draw', 1); } catch (e) {} location.reload(); };
    const aura = [...v.svg.querySelectorAll('.jbhalo,.jbnotes')], keep = [...v.svg.querySelectorAll('[data-cat]')].filter(g => !(v.cats[g.dataset.cat] && !v.o.still) && !/walk$/.test(g.dataset.cat));
    if (!v.svg.querySelector('[transform] [data-cat]')) v.svg.replaceChildren(...keep); // only what can be touched stays, unseen
    aura.forEach(e => { const c = e.classList.contains('jbhalo') ? [+e.getAttribute('cx'), +e.getAttribute('cy')] : null; if (c) { const h = document.createElement('div'); h.className = 'bit jbhalo'; v.cam.append(h); v.bits.push([h, [c[0] - 80, c[1] - 80, 160, 160]]); return; } const t = e.querySelector('text'), X = +t.getAttribute('x'), Y = +t.getAttribute('y'), b = [X - 50, Y - 110, 140, 150], q = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); q.setAttribute('class', 'bit aura'); q.setAttribute('viewBox', b.join(' ')); q.append(e); v.cam.append(q); v.bits.push([q, b]); });
    if (v.o.still || !v.S.length) return; const home = /^home/.test(v.key), into = {}, L = F.bits.filter(b => b.cls === 'bit treat').concat(F.bits.filter(b => b.cls !== 'bit treat')); let glassPane = null;
    L.forEach(b => {
      const n = b.cat.replace(/walk$/, ''), c = v.cats[n]; let box = v.cam;
      if (b.cat === 'postertram') box = pane(v, [1112, 152, 126, 176]); if (home && n === 'pip') box = glassPane || (glassPane = pane(v, [604, 92, 384, 338]));
      if (c) { if (!into[n]) { const d = document.createElement('div'); d.className = 'stroll stroll-' + n; box.append(d); into[n] = c.el = d; } box = into[n]; }
      const e = cutout(v, b, box, c && n); if (b.cat === 'lantern') e.style.transformOrigin = `${((262 - b.box[0]) / b.box[2] * 100).toFixed(1)}% 0`;
      if (c && b.cat !== n) { c.walk = e; e.style.transformOrigin = `${((c.x - b.box[0]) / b.box[2] * 100).toFixed(2)}% 100%`; }
    });
  }
  function cutout(v, b, into, cat) {
    const e = document.createElement('div'); e.className = b.cls; const [X, Y, W, H] = b.box;
    b.parts.forEach(p => { const c = cnv(1, 1), [x, y, w, h] = p.box; c.className = !p.limb ? '' : p.limb === 'tail' ? 'tail' : 'limb ' + p.limb; Object.assign(c.style, { left: (x - X) / W * 100 + '%', top: (y - Y) / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' }); if (p.o) c.style.transformOrigin = `${((p.o[0] - x) / w * 100).toFixed(1)}% ${((p.o[1] - y) / h * 100).toFixed(1)}%`; c._p = { c, box: p.box, at: p.at, im: v.flat.bits, cat }; v.flat.parts.push(c._p); e.append(c); });
    into.append(e); v.bits.push([e, b.box]); return e;
  }
  function light1(v, p) { // one cut-out, in the light of the place where it is
    const [x, y, w, h] = p.box, k = Math.min(2, v.ck * Math.min(devicePixelRatio || 1, 2.5)), c = p.c, q = c.getContext('2d'), cat = p.cat && v.cats[p.cat], dx = cat ? cat.x - cat.spots[0][0] : 0, dy = cat ? cat.y - cat.spots[0][1] : 0, d = cat ? v.flat.soft : v.dim, m = d.width / v.w;
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const f = p.unit ? p.im.naturalWidth / p.unit : 1, put = () => q.drawImage(p.im, p.at[0] * f, p.at[1] * f, p.at[2] * f, p.at[3] * f, 0, 0, c.width, c.height); put(); put(); put(); put(); // full to the very edge, so the dark reaches it; the soft edge comes back below
    q.globalCompositeOperation = 'multiply'; q.setTransform(k / m, 0, 0, k / m, -(x + dx - v.x0) * k, -(y + dy - v.y0) * k); q.drawImage(d, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; put();
    if (p.bites) { q.globalCompositeOperation = 'destination-out'; p.bites.forEach(([a, b, r]) => { q.beginPath(); q.arc((a - x) * k, (b - y) * k, r * k, 0, TAU); q.fill(); }); }
  }
  function shade(v, c) { // how bright it is where he stands
    if (!v.flat || !v.flat.px) return; if (c.film) { const s = v.flat.soft, a = clamp(Math.round((c.x - v.x0) / v.w * s.width), 0, s.width - 1), b = clamp(Math.round((c.y - c.tall / 2 - v.y0) / v.h * s.height), 0, s.height - 1), i = (b * s.width + a) * 4, P = v.flat.px; c.film.style.filter = `brightness(${((P[i] + P[i + 1] + P[i + 2]) / 765).toFixed(2)})`; return; }
    v.flat.parts.forEach(p => { if (p.cat === c.n && p.im.complete) light1(v, p); });
  }
  function bake(v) {
    const F = v.flat, all = [F.im, F.bits].concat(v.sheet || []).filter(Boolean), wait = all.find(i => !(i.complete && i.naturalWidth)); if (wait) { soon(wait, () => { if (cur === v && v.size) bake(v); }); return; }
    const W = v.cam.clientWidth, H = v.cam.clientHeight, res = Math.min(devicePixelRatio || 1, 2, 2900 / W), b = v.base, x = b.getContext('2d', { alpha: false }); b.width = Math.round(W * res); b.height = Math.round(H * res);
    x.imageSmoothingQuality = 'high'; x.drawImage(F.im, 0, 0, b.width, b.height); x.globalCompositeOperation = 'multiply'; x.drawImage(v.dim, 0, 0, b.width, b.height);
    F.soft = cnv(80, 50); const q = F.soft.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(v.dim, 0, 0, 80, 50); F.px = q.getImageData(0, 0, 80, 50).data;
    F.parts.forEach(p => light1(v, p)); Object.values(v.cats).forEach(c => { if (c.film) shade(v, c); }); if (v.o.water || v.o.warp) { v.pic = F.im; cut(v); } v.cam.classList.add('lit');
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
    (/^lisbon/.test(v.key) ? ['pip', 'us', 'miaou', 'fluffy'] : home ? ['books', 'plant', 'postertram', 'pip', 'us', 'miaou', 'fluffy', 'lantern', 'gifts'] : ['pip', 'choir-0', 'choir-1', 'choir-2', 'snowman', 'miaou', 'us', 'fluffy']).forEach(k => {
      const c = v.cats[k]; let into = v.cam;
      if (k === 'postertram') into = pane(v, [1112, 152, 126, 176]); if (home && k === 'pip') into = pane(v, [604, 92, 384, 338]); if (c) into = c.el = div('stroll stroll-' + k, into);
      const q = piece(k, into); if (!q) return;
      if (home && k === 'us') { const cp = document.createElementNS(NS, 'clipPath'), cd = document.createElementNS(NS, 'path'); cp.id = v.key + '-bed'; cd.setAttribute('d', 'M400 300 H1330 V706 L1290 704 C1180 662 960 652 800 662 C640 652 520 664 470 712 H400 Z'); cp.append(cd); const w = document.createElementNS(NS, 'g'); w.setAttribute('clip-path', `url(#${cp.id})`); w.append(q.s.firstChild); q.s.append(cp, w); }
      if (k === 'lantern') q.s.style.transformOrigin = `${((hang[0] - q.bx[0]) / q.bx[2] * 100).toFixed(1)}% 0`;
      if (!c) return;
      const tail = q.g.children[0], T = k === 'pip' ? [590, 636] : [1040, 990]; tail.classList.add('tail'); tail.style.transformOrigin = T[0] + 'px ' + T[1] + 'px';
      const w = piece(k + 'walk', into); if (w) { c.walk = w.s; w.s.style.transformOrigin = `${((c.x - w.bx[0]) / w.bx[2] * 100).toFixed(2)}% 100%`; }
    });
  }
  function pane(v, b) { const d = document.createElement('div'); d.className = 'pane'; v.cam.append(d); (v.frames = v.frames || []).push([d, b]); return d; } // a window that hides what leaves it
  function shapesAfter(v, role) { let i = -1; v.S.forEach((s, n) => { if (s.role === role) i = n; }); return v.S.slice(i + 1).filter(s => !airy(s)); }
  function mask(v, shapes) { // everything that stands in front, as a stencil
    const c = cnv(v.cv.width, v.cv.height), x = c.getContext('2d'); view(v, x); x.lineCap = x.lineJoin = 'round';
    shapes.forEach(s => { const p = typeof s === 'string' ? new Path2D(s) : pathOf(s); if (s.stroke) { x.lineWidth = (s.w || 2) + 1; x.stroke(p); } else { x.fill(p); if (s.grow) { x.lineWidth = s.grow * 2; x.stroke(p); } } }); return c;
  }
  const view = (v, x) => x.setTransform(v.k, 0, 0, v.k, -v.x0 * v.k, -v.y0 * v.k);

  function layout(v) {
    const W = v.cam.clientWidth, H = v.cam.clientHeight; if (!W || !H) return;
    const [vx, vy, vw, vh] = v.svg.getAttribute('viewBox').split(' ').map(Number), k = Math.max(W / vw, H / vh); v.w = W / k; v.h = H / k; v.x0 = vx + (vw - v.w) / 2; v.y0 = vy + (vh - v.h) / 2;
    v.ck = k; const FR = v.frames || []; FR.forEach(([d, b]) => Object.assign(d.style, { left: (b[0] - v.x0) * k + 'px', top: (b[1] - v.y0) * k + 'px', width: b[2] * k + 'px', height: b[3] * k + 'px' }));
    Object.values(v.cats).forEach(place.bind(null, v));
    v.bits.forEach(([s, b]) => { const q = FR.find(([d]) => d.contains(s)), o = q ? [(q[1][0] - v.x0) * k, (q[1][1] - v.y0) * k] : [0, 0]; s.style.left = (b[0] - v.x0) * k - o[0] + 'px'; s.style.top = (b[1] - v.y0) * k - o[1] + 'px'; s.style.width = b[2] * k + 'px'; s.style.height = b[3] * k + 'px'; });
    const res = Math.min(Math.min(devicePixelRatio || 1, 1.5), (v.flat ? 1350 : matchMedia('(pointer:coarse)').matches ? 1500 : 1800) / W) * quality; v.k = k * res; v.cv.width = Math.round(W * res); v.cv.height = Math.round(H * res);
    const a = performance.now(); prepare(v); v.ready = true; v.took = performance.now() - a;
  }
  /* ---------- the cats' evening ---------- */
  function place(v, c) { if (c.el && v.ck) c.el.style.transform = `translate(${((c.x - c.spots[0][0]) * v.ck).toFixed(1)}px,${((c.y - c.spots[0][1]) * v.ck).toFixed(1)}px)`; }
  function stroll(v, dt) {
    if (v.later.length) { const due = v.later.filter(q => q[0] <= clock); if (due.length) { v.later = v.later.filter(q => q[0] > clock); due.forEach(q => q[1]()); } }
    escort(v, dt);
    for (const n in v.cats) {
      const c = v.cats[n]; if (v.o.still || !c.el) continue;
      if (c.away) { if (clock > c.away) comeback(v, c); continue; }
      if (n === 'miaou' && v.belle && !c.go) { c.next = Math.max(c.next, clock + 6); continue; }
      if (!c.go) { if (clock < c.next) continue; let i; do i = (Math.random() * c.spots.length) | 0; while (i === c.at); c.at = i; c.go = c.spots[i]; c.dir = c.go[0] > c.x ? 1 : -1; c.slope = (c.go[1] - c.y) / Math.abs(c.go[0] - c.x); c.wait = .45; c.el.classList.add('going'); (c.film || c.walk).style.transform = `scaleX(${c.dir})`; if (c.film) c.film.style.backgroundPositionX = '12.5%'; continue; }
      if (c.wait > 0) { c.wait -= dt; continue; }
      const step = Math.min(PACE[n] * c.size * dt, Math.abs(c.go[0] - c.x)); c.x += step * c.dir; c.y += step * c.slope; c.p += step / (54 * c.size * (n === 'miaou' ? 1.42 : 1)); place(v, c); if (v.flat && Math.abs(c.x - (c.lx || 0)) > 24) { c.lx = c.x; shade(v, c); } if (c.film) c.film.style.backgroundPositionX = (1 + (Math.floor(c.p * 8) % 8)) * 12.5 + '%';
      if (c.leaving && Math.abs(c.go[0] - c.x) < .5) { c.x = c.go[0]; c.go = null; c.leaving = false; c.away = clock + rnd(13, 19); play('away', 5); place(v, c); continue; }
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
    const pets = document.createElement('div'); pets.className = 'pets'; v.cam.insertBefore(pets, d); v.pets = pets;
    const [AW, AH] = PIECES.size; ['wag', 'body', 'look', 'snowman', 'hat', 'choir-0', 'choir-1', 'choir-2', 'choir-3'].forEach(n => { const [X, Y, w, h, ax] = PIECES[n]; if (FLAT) { const e = cnv(1, 1); e.className = 'piece ' + n; e._p = { c: e, box: [X, Y, w, h], at: [ax, 0, w, h], unit: AW }; v.flat.parts.push(e._p); pets.append(e); v.bits.push([e, [X, Y, w, h]]); return; } const e = document.createElement('div'); e.className = 'piece ' + n; e.style.cssText = `background-image:url(art/easton-pieces.webp?v=e388b032);background-size:${(AW / w * 100).toFixed(2)}% ${(AH / h * 100).toFixed(2)}%;background-position:${(ax / (AW - w) * 100).toFixed(3)}% 0`; pets.append(e); v.bits.push([e, [X, Y, w, h]]); });
    v.sheet = new Image(); v.sheet.src = 'art/easton-pieces.webp?v=e388b032';
    if (FLAT) { v.flat.parts.forEach(p => { if (p.unit) p.im = v.sheet; }); v.flat.F.bits.forEach(b => cutout(v, b, v.cam)); return; }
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
  /* the dark, the pools of light in it, and every lamp and window left bright; lamps in v.off are switched off */
  function dusk(v) {
    const o = v.o;
    const d = v.dim; const dk = v.flat ? 1 : .75; d.width = Math.round(v.cv.width * dk); d.height = Math.round(v.cv.height * dk); const x = d.getContext('2d'), k = v.k * dk, home = () => x.setTransform(k, 0, 0, k, -v.x0 * k, -v.y0 * k);
    x.fillStyle = o.amb; x.fillRect(0, 0, d.width, d.height); home(); x.globalCompositeOperation = 'screen';
    o.pools.forEach(([X, Y, r, c, a, sq, tag]) => { if (v.off.has(tag)) return; x.save(); x.translate(X, Y); x.scale(r / 64, r * (sq || 1) / 64); x.globalAlpha = a; x.drawImage(glow(c), -64, -64); if (a > .6) { x.globalAlpha = a - .4; x.drawImage(glow(c), -64, -64); } x.restore(); });
        let lm = v.lm; if (v.off.size) { lm = cnv(v.lm.width, v.lm.height); const q = lm.getContext('2d'); q.drawImage(v.lm, 0, 0); view(v, q); q.fillStyle = '#000'; v.off.forEach(t => o.cut[t] && q.fillRect(...o.cut[t])); }
    const small = cnv(lm.width / 14, lm.height / 14), sx = small.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(lm, 0, 0, small.width, small.height); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .55; x.imageSmoothingQuality = 'high'; x.drawImage(small, 0, 0, d.width, d.height);
    x.globalAlpha = 1; x.globalCompositeOperation = 'lighten'; x.drawImage(lm, 0, 0, d.width, d.height); if (v.asleep) { x.globalCompositeOperation = 'multiply'; x.drawImage(v.asleep, 0, 0, d.width, d.height); } x.globalCompositeOperation = 'source-over';
    d.classList.add('in'); if (v.flat) bake(v);
  }
  function prepare(v) {
    const o = v.o, st = v.st, fgS = v.S.filter(s => s.fg && !roams(s.group)), wide = [-200, 1800];
    const us = o.us ? Scene.coupleBack().map(s => { const m = mat(o.us); return Object.assign({}, s, { M: s.t ? m.multiply(mat(s.t)) : m, grow: 5 }); }) : [];
    v.masks = { fg: mask(v, fgS.concat(us, o.occlude || [])) };
    const lm = lightmap(v), px = lm.getContext('2d').getImageData(0, 0, lm.width, lm.height), at = (X, Y) => { const a = Math.round((X - v.x0) * v.k), b = Math.round((Y - v.y0) * v.k); return a < 1 || b < 1 || a >= lm.width - 1 || b >= lm.height - 1 ? -1 : px.data[(b * lm.width + a) * 4]; };
    v.lm = lm; const bx = (o.boxes && BOXES[o.boxes]) || []; { const q = lm.getContext('2d'); q.fillStyle = '#fff'; bx.forEach(b => q.fillRect(b[0], b[1], b[2], b[3])); }
    dusk(v);
    // windows that will go on and off
    v.win = []; const [nLit, nDark] = o.windows || [0, 0], mid = s => { const m = s.d.match(/M\s*([-\d.]+)[ ,]([-\d.]+)/), h = s.d.match(/h([-\d.]+)v([-\d.]+)/); if (h) return [+m[1] + h[1] / 2, +m[2] + h[2] / 2]; const n = s.d.match(/-?\d+\.?\d*/g).map(Number); if (/[A-Za-z]/.test(s.d.replace(/[MLZz\s]/g, ''))) return [+m[1] + +((s.d.match(/A\s*([\d.]+)/) || [0, 6])[1]), +m[2] - 24]; let a = 0, b = 0; for (let i = 0; i < n.length; i += 2) { a += n[i]; b += n[i + 1]; } return [a / n.length * 2, b / n.length * 2]; };
    const seat = v.seat = (p, lit, X, Y, tiny, s) => v.win.push({ s, p, lit, tiny, x: X, y: Y, a: 0, to: 0, next: clock + rnd(2, 110) * (o.calm || 1) });
    if (bx.length) bx.slice().sort(() => Math.random() - .5).slice(0, nLit).forEach(b => { const p = new Path2D(); p.rect(b[0] - .5, b[1] - .5, b[2] + 1, b[3] + 1); seat(p, true, b[0] + b[2] / 2, b[1] + b[3] / 2, 0, b); v.win[v.win.length - 1].b = b; }), v.glass = bx.map(b => [b[0] + b[2] / 2, b[1] + b[3] / 2, b]);
    else { const W = v.S.filter(s => s.role === 'window' && !s.shop && !(s.z < .12)).sort(() => Math.random() - .5); let a = 0, b = 0; for (const s of W) { if (a >= nLit && b >= nDark) break; const lit = s.lit && !s.off; if (lit ? a >= nLit : b >= nDark) continue; const [X, Y] = mid(s), val = at(X, Y); if (lit ? val > 200 : val > 8 && val < 40) { seat(pathOf(s), lit, X, Y, !/A/.test(s.d), s); lit ? a++ : b++; } }
      v.glass = []; for (const s of W) { const [X, Y] = mid(s); if (at(X, Y) > 8) v.glass.push([X, Y, s]); } }
    // steady lights that breathe
    v.glows = (o.glows || []).map(g => ({ x: g[0], y: g[1], r: g[2], c: g[3], a: g[4], f: g[5], v: g[6], p: rnd(0, 9), tag: g[7] })).concat((o.lamps || []).map(([X, Y, r, a, tag]) => ({ tag, x: X, y: Y, r, c: '#ffcf86', a, f: .22, v: 1.5, p: rnd(0, 9) })));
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
    const art = v.svg.querySelector('image.art'); if (!v.flat) v.cut = null;
    if ((o.water || o.warp) && art && !v.flat) { const go = () => cut(v, art); if (!v.pic) { v.pic = new Image(); v.pic.onload = go; v.pic.src = art.getAttribute('href'); } else if (v.pic.complete) go(); }
    const n = Math.round((o.snow || 0) * quality * clamp(v.w / 1600, .5, 1.2)); while (v.snow.length < n) v.snow.push({ x: rnd(wide[0], wide[1]), y: rnd(-20, 1010), z: rnd(.35, 1.35), p: rnd(0, 9) }); v.snow.length = n;
  }
  function cut(v, art) {
    const o = v.o, b = o.water ? [v.x0, o.water[1], v.w, o.water[2] - o.water[1]] : [o.warp[0] - o.warp[2], o.warp[1] - o.warp[3], o.warp[2] * 2, o.warp[3] * 2], c = cnv(b[2] * v.k, b[3] * v.k), x = c.getContext('2d'), P = v.pic, [ox, oy, ow, oh] = v.flat ? [0, 0, 1600, 1000] : [200, 100, 2000, 1200], fx = P.naturalWidth / ow, fy = P.naturalHeight / oh;
    x.drawImage(P, (b[0] + ox) * fx, (b[1] + oy) * fy, b[2] * fx, b[3] * fy, 0, 0, c.width, c.height);
    x.globalCompositeOperation = 'multiply'; const q = v.dim.width / v.w; x.drawImage(v.dim, (b[0] - v.x0) * q, (b[1] - v.y0) * q, b[2] * q, b[3] * q, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
    v.cut = { c, b }; v.soft = v.nf = null; if (v.born == null) v.born = clock; if (o.water) { v.river = new Path2D(); o.water[0].forEach(([X, Y], i) => i ? v.river.lineTo(X, Y) : v.river.moveTo(X, Y)); v.river.closePath(); }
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
      if (v.shoot && t - v.shoot.t < 1) streak(q, v.shoot.x - 120 + (1 - (1 - (t - v.shoot.t)) ** 2) * 300, v.shoot.y - 40 + (1 - (1 - (t - v.shoot.t)) ** 2) * 88, Math.sin((t - v.shoot.t) * Math.PI));
      if (o.meteor) { const T = 31, a = (t % T) - 6; if (a > 0 && a < 1) { const n = Math.floor(t / T), sx = o.meteor[0] + (n * 379 % o.meteor[1]), sy = o.meteor[2] + (n * 83 % o.meteor[3]), e = 1 - (1 - a) ** 2, hx = sx + e * 330, hy = sy + e * 96, _ = streak(q, hx, hy, Math.sin(a * Math.PI)); } }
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
    v.boat = null; if (o.boat) { const T = 46, f = ((t + 12) % T) / (T * .82); if (f < 1) { const e = f * f * .82 + f * .18, y = 522 + e * 226, X = 792 - e * 1130, s = .2 + e * 2.1; v.boat = [X, y, s]; behind(v, 'fg', [X - 60 * s, y - 32 * s, 170 * s, 50 * s], q => { q.globalAlpha = Math.min(1, f * 8); ferry(q, st, X, y, s, -1, t); }); } }
    if (o.train) { const [y, a, b, s] = o.train, T = 24, tt = t + (v.trainOff || 0), f = (tt % T) / 9, L = 175 * s, dir = Math.floor(tt / T) % 2; v.trainOn = f < 1; if (f < 1) { const X = dir ? b - f * (b - a + L) : a - L + f * (b - a + L); behind(v, 'train', [a, y - 26 * s, b - a, 30 * s], q => train(q, st, X, y, s)); } }
    v.tramAt = null; if (o.tram) { const T = 52, f = ((t + 8) % T) / 40; if (f < 1) { const dir = Math.floor((t + 8) / T) % 2, X = dir ? 1660 - f * 1720 : -60 + f * 1720, y = Scene.street(X, .62) - 13; v.tramAt = [X, y - 10]; behind(v, 'tram', [X - 50, y - 44, 100, 60], q => tram(q, st, X, y, 1, t)); } }
    // windows go on and off, one here, one there
    if (v.win.length) behind(v, 'fg', [X0, v.y0, v.w, Math.min(v.h, 800)], q => v.win.forEach(w => {
      if (t > w.next) { w.to = w.to ? 0 : 1; w.next = t + (w.to ? rnd(7, 30) : rnd(40, 170) * (o.calm || 1)); } w.a += clamp(w.to - w.a, -dt * 2.2, dt * 2.2); if (w.a < .02 || w.x < X0 - 20 || w.x > X1 + 20) return;
      q.globalAlpha = w.a * (w.lit ? o.us ? .74 : .88 : 1); q.fillStyle = w.lit ? st.off : st.gold; q.fill(w.p); if (o.cross) { q.globalAlpha = w.a * .5; q.strokeStyle = st.ink; q.lineWidth = 1; q.beginPath(); q.moveTo(w.b[0] + w.b[2] / 2, w.b[1]); q.lineTo(w.b[0] + w.b[2] / 2, w.b[1] + w.b[3]); q.moveTo(w.b[0], w.b[1] + w.b[3] / 2); q.lineTo(w.b[0] + w.b[2], w.b[1] + w.b[3] / 2); q.stroke(); } if (!w.lit && w.tiny) { q.globalCompositeOperation = 'lighter'; light(q, st.gold, w.x, w.y, 13, w.a * .4); q.globalCompositeOperation = 'source-over'; }
    }));
    // people out for a walk
    if (o.walkers) {
      const F = o.folk, card = v.masks.walk, lanes = card ? [[[-140, o.walkers[0][0], o.walkers[0][1]], [1740, o.walkers[0][0], o.walkers[0][1]]], [[1740, o.walkers[0][0] + 12, o.walkers[0][1] + 4], [-140, o.walkers[0][0] + 12, o.walkers[0][1] + 4]]] : o.walkers;
      const list = v.folk || (v.folk = Array.from({ length: card ? 6 : 5 }, (_, i) => ({ lane: i % 2, f: (i * .317 + .12) % 1, v: rnd(.0075, .0125) * (card ? 1 : 1.5), p: rnd(0, 6), who: F[i % F.length], back: i % 3 === 2 })));
      list.slice().sort((a, b) => a.lane - b.lane).forEach(w => { const hi = w.hi != null && t - w.hi < 2; if (!hi) w.f += w.v * dt; if (w.f > 1) { w.f = 0; w.who = any(F); w.v = rnd(.0075, .0125) * (card ? 1 : 1.5); } const g = w.back ? 1 - w.f : w.f, [A, B] = lanes[w.lane], near = card ? g : 1 - (1 - g) ** 1.5, X = A[0] + (B[0] - A[0]) * near, Y = A[1] + (B[1] - A[1]) * near, h = A[2] + (B[2] - A[2]) * near, dir = Math.sign(B[0] - A[0]) * (w.back ? -1 : 1); if (!hi) w.p += dt * 5.4; w.X = X; w.Y = Y; w.h = h; w.wave = hi ? t - w.hi : null; behind(v, card ? 'walk' : 'fg', [X - h * .5, Y - h * 1.12, h, h * 1.2], q => walker(q, st, X, Y, h, w.p, dir, w.who, w.wave)); });
    }
    if (o.sleigh) { const T = 74, f = ((t + 46 + (v.sleighOff || 0)) % T) / 27; v.sleighOn = f < 1; if (f < 1) { const X = 1720 - f * 1860, Y = o.sleigh[0] - Math.sin(f * Math.PI) * o.sleigh[1], go = q => sleigh(q, X, Y, t, st); v.masks.sky ? behind(v, 'sky', [X - 80, Y - 40, 250, 70], go) : go(x); } }
    if (o.carol) for (let i = 0; i < 3; i++) { if ((t % 23) > 14) break; const f = (t * .16 + i / 3) % 1; x.globalAlpha = Math.sin(f * Math.PI) * .75; x.fillStyle = '#ffe9bd'; x.font = `${17 + f * 7}px Gaegu,serif`; x.fillText(i % 2 ? '♪' : '♫', o.carol[0] - 26 + i * 24 + Math.sin(f * 6 + i) * 7, o.carol[1] - f * 58); }
    // flame
    if (v.flame && !still) { const b = wob(t * 3.1, 0), c = wob(t * 4.3, 4), [gs, gl] = gust(v, t); x.save(); x.globalAlpha = 1; x.translate(720, 184); x.transform(gs ** .6, 0, -gl * gs, gs, 0, 0); x.transform(1 + c * .03, 0, b * .11, 1 + c * .07 + .02, 0, 0); x.translate(-720, -184); x.fillStyle = '#f2b23e'; x.fill(v.flame[0]); x.strokeStyle = st.key; x.lineWidth = 1.6; x.stroke(v.flame[0]); x.translate(720, 172); x.transform(1, 0, -b * .06, 1 + b * .1, 0, 0); x.translate(-720, -172); x.fillStyle = '#fdf0c4'; x.fill(v.flame[1]); x.restore(); }
    if (v.cut && o.warp && !still && settled) { const { c, b } = v.cut, n = 60, sh = c.height / n, foot = (o.warp[4] - b[1]) / b[3], tall = (o.warp[4] - o.warp[5]) / b[3]; if (!v.soft) { const s = v.soft = cnv(c.width, c.height), q = s.getContext('2d'); q.save(); q.scale(c.width / 128, c.height / 128); const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(.74, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); q.restore(); v.fl = cnv(c.width, c.height); v.flx = v.fl.getContext('2d'); }
      const q = v.flx; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); const lift = 1 + wob(t * 3.7, 2) * .05; for (let i = 0; i < n; i++) { const u = clamp((foot - i / n) / tall, 0, 1.25), amp = u * u * 8 * v.k, s = (Math.sin(t * 5.2 - u * 4.4) * .6 + Math.sin(t * 8.3 - u * 7) * .3 + Math.sin(t * 2.1) * .4) * amp, yy = u ? c.height * foot - (c.height * foot - i * sh) * lift : i * sh; q.drawImage(c, 0, i * sh, c.width, sh, s, yy, c.width, sh * (u ? lift : 1) + 1); } q.globalCompositeOperation = 'destination-in'; q.drawImage(v.soft, 0, 0); x.globalAlpha = settled; const [gs, gl] = gust(v, t); if (gs !== 1 || gl) { const U = PIECES.unlit, sh = v.sheet; if (sh && sh.complete && sh.naturalWidth) { const k = sh.naturalWidth / PIECES.size[0], z = v.nf = v.nf || cnv(c.width, c.height), zx = z.getContext('2d'); zx.globalCompositeOperation = 'source-over'; zx.clearRect(0, 0, z.width, z.height); zx.drawImage(sh, U[4] * k, 0, U[2] * k, U[3] * k, 0, 0, z.width, z.height); zx.globalCompositeOperation = 'destination-in'; zx.drawImage(v.soft, 0, 0); x.drawImage(z, b[0], b[1], b[2], b[3]); } x.save(); x.beginPath(); x.ellipse(b[0] + b[2] / 2, b[1] + b[3] / 2, b[2] / 2, b[3] / 2, 0, 0, TAU); x.clip(); x.translate(o.warp[0], o.warp[4]); x.transform(gs ** .6, 0, -gl * gs, gs, 0, 0); x.translate(-o.warp[0], -o.warp[4]); q.globalCompositeOperation = 'destination-in'; q.drawImage(v.soft, (741 - 45 - b[0]) * v.k, (183 - 78 - b[1]) * v.k, 90 * v.k, 156 * v.k); x.drawImage(v.fl, b[0], b[1], b[2], b[3]); x.restore(); } else x.drawImage(v.fl, b[0], b[1], b[2], b[3]); }
    // night outside the bedroom window
    if (o.panes) behind(v, 'panes', [588, 110, 424, 352], q => { q.beginPath(); q.rect(588, 110, 424, 352); q.clip(); flakes(v, q, dt, 0, 9, 580, 1020, 100, 466, .62); });
    // all the small lights, breathing
    x.globalCompositeOperation = v.cut ? 'source-over' : 'lighter'; // over a piece of the painting, light has to blend the way it does over the painting itself
    for (const g of v.glows) if (g.x > X0 - g.r && g.x < X1 + g.r && !v.off.has(g.tag)) { const n = still ? .6 : (wob(t * g.v, g.p) + 1) / 2, e = excite(v, g, t); light(x, e[1] || g.c, g.x, g.y, g.r * (1 + n * .05) * (1 + (e[0] - 1) * .34), g.a * (1 - g.f + g.f * n) * e[0]); }
    x.globalCompositeOperation = 'lighter';
    if (v.tree) v.tree.forEach(b => { const q = v.party && t - v.party.t < 4.5; light(x, q ? CANDY[(Math.floor(t * 5) + Math.round(b.p)) % 5] : b.c, b.x, b.y, q ? 27 : 22, still ? .5 : q ? .95 : .9 * Math.max(0, Math.sin(t * 1.15 + b.p)) ** 1.5); });
    if (o.motes) { const [mx, my, r, h] = o.motes; for (let i = 0; i < 16; i++) { const f = (t * .024 + i / 16) % 1; light(x, '#ffe2b0', mx + Math.sin(i * 2.4 + t * .11) * r * (.35 + (i % 5) / 6), my + h * (.5 - f), 3.6, .75 * Math.sin(f * Math.PI)); } }
    if (o.moths && !v.off.has('lantern')) { for (let i = 0; i < 3; i++) { const a = t * (2.1 + i * .5) + i * 2, r = 25 + 13 * Math.sin(t * 1.7 + i * 3); light(x, '#fff3d0', o.moths[0] + Math.cos(a) * r * 1.3, o.moths[1] + Math.sin(a * 1.3) * r, 4.2, 1); } }
    x.globalCompositeOperation = 'source-over';
    v.steam.forEach(p => { if (p.puff && (t % 7) > 3.2) return; const e = p.up ? clamp(1 - (t - p.up) / 5, 0, 1) : 0; puffs(x, t, e ? { ...p, a: p.a * (1 + e * 1.5), h: p.h * (1 + e * .7), g: p.g * (1 + e * .8), n: 9 } : p); });
    if (o.spin && document.body.classList.contains('is-playing')) { const [cx, cy, rx, ry] = o.spin; x.strokeStyle = '#fff'; x.lineWidth = 1.6; for (let i = 0; i < 2; i++) { const a = t * 3.4 + i * Math.PI; [.55, .8].forEach(r => { x.globalAlpha = .34; x.beginPath(); x.ellipse(cx, cy, rx * r, ry * r, 0, a, a + .7); x.stroke(); }); } }
    if (o.sleep) for (let i = 0; i < 3; i++) { const f = (t * .13 + i / 3) % 1; if ((t % 18) > 11) break; x.globalAlpha = Math.sin(f * Math.PI) * .8; x.fillStyle = '#f7ecd8'; x.font = `${14 + f * 16}px Gaegu,cursive`; x.fillText('z', o.sleep[0] + f * 34 + Math.sin(f * 7) * 5, o.sleep[1] - f * 74); }
    v.fx = v.fx.filter(f => t - f.t < f.d); v.fx.forEach(f => { const a = (t - f.t) / f.d; if (a < 0) return; x.save(); f.back ? behind(v, f.back, f.box, q => f.draw(q, a, t)) : f.draw(x, a, t); x.restore(); x.globalAlpha = 1; });
    if (o.snow && !o.panes) { const top = o.front ? o.front[0] : v.y0; if (v.o.water || o.boat) { behind(v, 'fg', [X0, top, v.w, 1000 - top], q => flakes(v, q, dt, 0, 1.15, -200, 1800, top, 1000, 1)); flakes(v, x, dt, 1.15, 9, -200, 1800, top + 80, 1000, 1.2); } else flakes(v, x, dt, 0, 9, -200, 1800, v.y0 - 6, v.y0 + v.h + 6, 1); }
    if (o.clip) x.restore();
  }

  /* ================= touching things =================
     Every place has a few things that answer. They are never announced: a lamp clicks, a window goes dark, a cookie loses a corner. */
  const CANDY = ['#ff8f7a', '#ffd98a', '#8fd9a8', '#9cc4ff', '#f4a9dc'], play = (n, wait) => { if (!window.Sound) return; wait ? setTimeout(() => window.Sound.play(n), wait * 1000) : window.Sound.play(n); };
  const LISBON_THINGS = [['lantern', 1178, 376, 68, 78], ['moon', 1350, 72, 80, 80]];
  const HOME_THINGS = [['lamp', 386, 460, 88, 148], ['coffee', 438, 545, 38, 60], ['mug', 1042, 868, 52, 44], ['guitar', 1318, 520, 132, 220], ['guitar', 1328, 270, 48, 250], ['tree', 1450, 456, 140, 286], ['photo', 338, 264, 54, 66], ['glass', 588, 110, 424, 320]];
  const THINGS = { 'lisbon-wood': LISBON_THINGS, 'lisbon-sketch': LISBON_THINGS, 'lisbon-azul': LISBON_THINGS, 'home-paper': HOME_THINGS, 'home-water': HOME_THINGS,
    'chicago-deco': [['bridge', 540, 490, 610, 34]], 'chicago-riso': [['bridge', 594, 480, 412, 40]],
    'easton-card': [['candle', 690, 56, 60, 134], ['post-l', 440, 478, 60, 72], ['post-r', 1080, 478, 60, 72], ['cider', 96, 586, 312, 162], ['tree', 1296, 476, 216, 344]],
    'easton-sketch': [['candle', 706, 120, 70, 126], ['post-l', 526, 540, 52, 64], ['post-r', 1100, 528, 58, 70], ['tree', 366, 494, 176, 282], ['cider', 84, 598, 300, 272], ['cookies', 1420, 650, 180, 216]] };
  const say = (v, X, Y, txt, size) => { const e = document.createElement('div'); e.className = 'word'; e.textContent = txt; Object.assign(e.style, { left: (X - v.x0) * v.ck + 'px', top: (Y - v.y0) * v.ck + 'px', fontSize: Math.max(14, (size || 24) * v.ck) + 'px' }); v.cam.append(e); setTimeout(() => e.remove(), 3600); };
  const fx = (v, d, draw, o) => v.fx.push(Object.assign({ t: clock, d, draw }, o || {}));
  const later = (v, sec, fn) => v.later.push([clock + sec, fn]);
  const flash = (el, cls, ms) => { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); clearTimeout(el['_' + cls]); el['_' + cls] = setTimeout(() => el.classList.remove(cls), ms); };
  const blocked = (v, name, X, Y) => { const m = v.masks[name]; if (!m) return false; const a = Math.round((X - v.x0) * v.k), b = Math.round((Y - v.y0) * v.k); return a < 0 || b < 0 || a >= m.width || b >= m.height || m.getContext('2d').getImageData(a, b, 1, 1).data[3] > 40; };
  // how much a small light is stirred up right now: [strength, other colour]
  function excite(v, g, t) {
    let e = 1, c = null; if (v.wave) { const a = t - v.wave.t; if (a < 4 && g.r < 34) e += 2.6 * Math.exp(-(((Math.abs(g.x - v.wave.x) - a * 380) / 78) ** 2)); }
    if (v.party && t - v.party.t < 4.5) { const [X, Y, w, h] = v.party.box; if (g.r < 34 && g.x > X && g.x < X + w && g.y > Y && g.y < Y + h) { e = 1.25; c = CANDY[(Math.floor(t * 5) + Math.round(g.p * 3 + g.x)) % 5]; } }
    if (v.blow != null && v.o.candle && g.r > 60 && Math.hypot(g.x - v.o.candle[0], g.y - v.o.candle[1]) < 130) e *= gust(v, t)[0] ** .8;
    return [e, c];
  }
  // a breath on the candle: it bends, almost dies, and comes back
  function gust(v, t) { const a = v.blow == null ? 99 : t - v.blow; if (a > 3.1) return [1, 0]; if (a < .45) return [1 - a * .7, a * 2]; if (a < .8) return [.68 - (a - .45) * 1.5, .9]; if (a < 1.9) return [.14 + .05 * Math.sin(a * 21), .9 * Math.max(0, 1 - (a - .8) * 2)]; const g = (a - 1.9) / 1.2; return [.14 + .86 * (g * g * (3 - 2 * g)) + .12 * Math.sin(g * Math.PI), .12 * Math.sin(g * 9) * (1 - g)]; }
  function heartPath(x, X, Y, s) { x.beginPath(); x.moveTo(X, Y + 7 * s); x.bezierCurveTo(X - 13 * s, Y - 2 * s, X - 7 * s, Y - 11 * s, X, Y - 4 * s); x.bezierCurveTo(X + 7 * s, Y - 11 * s, X + 13 * s, Y - 2 * s, X, Y + 7 * s); x.closePath(); }
  function hearts(v, X, Y, n, s, who) { for (let i = 0; i < n; i++) { const dx = rnd(-14, 14), k = rnd(.8, 1.15) * s, p = rnd(0, 6); fx(v, 3.1, (x, a) => { const g = who ? who() : [X, Y]; x.globalAlpha = Math.sin(Math.min(1, a * 1.15) * Math.PI) ** .7 * .92; x.fillStyle = '#ea8a84'; heartPath(x, g[0] + dx + Math.sin(a * 7 + p) * 6, g[1] - a * 56 * s, k); x.fill(); x.strokeStyle = 'rgba(60,20,30,.45)'; x.lineWidth = 1.1; x.stroke(); }, { t: clock + i * .34 }); } }
  function crumbs(v, X, Y, c, n) { const P = Array.from({ length: n }, () => [rnd(-1, 1), rnd(-1.6, -.4), rnd(1, 2.1)]); fx(v, .9, (x, a) => { x.fillStyle = c; P.forEach(([u, w, q]) => { x.globalAlpha = 1 - a * a; x.beginPath(); x.arc(X + u * 26 * a, Y + w * 26 * a + 74 * a * a, q, 0, TAU); x.fill(); }); }); }
  function notes(v, X, Y, n, c) { for (let i = 0; i < n; i++) { const dx = rnd(-22, 22), g = any(['♪', '♫', '♩']); fx(v, 2.3, (x, a) => { x.globalAlpha = Math.sin(a * Math.PI) * .85; x.fillStyle = c || '#ffe9bd'; x.font = `${20 + a * 7}px Gaegu,serif`; x.fillText(g, X + dx + Math.sin(a * 6 + i) * 8, Y - a * 66); }, { t: clock + i * .2 }); } }
  function rings(v, X, Y, big) { const R = v.o.river, y0 = Math.min(...R.map(p => p[1])), d = clamp((Y - y0) / 290, .06, 1.1), W = (big || 1) * d; fx(v, 1.9, (q, a) => { q.strokeStyle = v.st.wake; for (let i = 0; i < 3; i++) { const b = a * 1.35 - i * .16; if (b <= 0 || b >= 1) continue; q.globalAlpha = (1 - b) * .75; q.lineWidth = 1 + d * 1.4 * (1 - b); q.beginPath(); q.ellipse(X, Y, 6 * W + b * 92 * W, (6 * W + b * 92 * W) * .26, 0, 0, TAU); q.stroke(); } }, { back: 'fg', box: [X - 110, Y - 34, 220, 68] }); }
  function fish(v, X, Y) { const R = v.o.river, y0 = Math.min(...R.map(p => p[1])), s = clamp((Y - y0) / 230, .25, 1.2), dir = X > 800 ? -1 : 1, D = 74 * s * dir; play('splash', .75);
    fx(v, .85, (q, a) => { const x = X + D * a, y = Y - Math.sin(a * Math.PI) * 62 * s, w = Math.atan2(-Math.cos(a * Math.PI) * 62 * Math.PI, 74) * dir; q.save(); q.translate(x, y); q.rotate(w); q.scale(s * dir, s); q.globalAlpha = 1; q.fillStyle = '#c9d4e8'; q.strokeStyle = 'rgba(20,28,56,.8)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(15, 0); q.quadraticCurveTo(3, -9, -10, -1); q.lineTo(-19, -7 + Math.sin(a * 26) * 3); q.lineTo(-17, 0); q.lineTo(-19, 7 + Math.sin(a * 26) * 3); q.lineTo(-10, 1); q.quadraticCurveTo(3, 9, 15, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#1b2440'; q.beginPath(); q.arc(9, -1.4, 1.3, 0, TAU); q.fill(); q.restore(); }, { back: 'fg', box: [Math.min(X, X + D) - 40, Y - 110, Math.abs(D) + 80, 130] });
    later(v, .8, () => rings(v, X + D, Y, .8)); }
  function snowball(v, X, Y) { const P = Array.from({ length: 14 }, () => [rnd(-1, 1), rnd(-1.4, -.2), rnd(1.4, 4.4)]); fx(v, .8, (x, a) => { x.fillStyle = '#fff'; P.forEach(([u, w, q]) => { x.globalAlpha = (1 - a) * .95; x.beginPath(); x.arc(X + u * 34 * a ** .6, Y + w * 26 * a ** .6 + 40 * a * a, q * (1 - a * .4), 0, TAU); x.fill(); }); }); fx(v, 16, (x, a) => { x.globalAlpha = .5 * Math.min(1, (1 - a) * 3) * Math.min(1, a * 60); x.fillStyle = '#6d78a8'; x.beginPath(); x.ellipse(X, Y + 1, 12, 4.4, 0, 0, TAU); x.fill(); x.globalAlpha *= 1.3; x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(X, Y + 1.6, 13.4, 5.4, 0, .15, Math.PI - .15); x.stroke(); }); }
  function fog(v, X, Y) { const c = cnv(180, 150), q = c.getContext('2d'); fx(v, 8, (x, a) => { const s = a * 8; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 180, 150); q.globalAlpha = .62 * Math.min(1, s * 2.4) * Math.min(1, (1 - a) * 2.6); q.drawImage(glow('#e8eefc'), -8, -14, 196, 178); q.drawImage(glow('#e8eefc'), 18, 8, 144, 134); const h = clamp((s - .8) / 1.5, 0, 1); if (h > 0) { q.globalCompositeOperation = 'destination-out'; q.globalAlpha = 1; q.lineWidth = 7; q.lineCap = q.lineJoin = 'round'; q.setLineDash([210 * h, 400]); heartPath(q, 90, 74, 3.1); q.stroke(); q.setLineDash([]); } x.globalAlpha = 1; x.drawImage(c, X - 90, Y - 75); }, { back: 'panes', box: [X - 92, Y - 77, 184, 154] }); }
  function strings(v) { const M = mat('translate(1384 556) rotate(-8) scale(.88)'), L = Array.from({ length: 6 }, (_, i) => [M.transformPoint({ x: -7 + i * 2.8, y: 142 }), M.transformPoint({ x: -5 + i * 2, y: -262 })]); fx(v, 1.5, (x, a, t) => { x.strokeStyle = '#fff3d8'; x.lineWidth = 1.1; L.forEach(([p, q], i) => { const w = Math.sin(t * (58 + i * 7)) * 3.4 * (1 - a) ** 2; x.globalAlpha = .75 * (1 - a); x.beginPath(); x.moveTo(p.x, p.y); x.quadraticCurveTo((p.x + q.x) / 2 + w * 2, (p.y + q.y) / 2, q.x, q.y); x.stroke(); }); }); }
  function flip(v, tag, snd) { v.off.has(tag) ? v.off.delete(tag) : v.off.add(tag); dusk(v); play(snd || 'click'); return !v.off.has(tag); }
  function bite(v) { // three bites, then only crumbs, then somebody brings another one
    v.bites = (v.bites || 0) + 1; if (v.bites > 4) return; play('crunch'); crumbs(v, 380 - v.bites * 12, 584, '#a8713c', 9); const NS = 'http://www.w3.org/2000/svg', B = [[381, 577, 7], [380, 587, 7], [368, 576, 8], [367, 588, 8], [354, 577, 8.5], [352, 588, 9]];
    v.cam.querySelectorAll('.cookie').forEach((g, n) => { if (v.bites === 4) { g.style.opacity = 0; return; } if (g._p) { g._p.bites = B.slice(0, v.bites * 2); light1(v, g._p); return; } let m = g._m; if (!m) { m = g._m = document.createElementNS(NS, 'mask'); m.id = v.key + '-bite' + n; m.setAttribute('maskUnits', 'userSpaceOnUse'); ['x:326', 'y:562', 'width:70', 'height:40'].forEach(a => m.setAttribute(...a.split(':'))); const w = document.createElementNS(NS, 'rect'); ['x:326', 'y:562', 'width:70', 'height:40', 'fill:#fff'].forEach(a => w.setAttribute(...a.split(':'))); m.append(w); g.parentNode.insertBefore(m, g); g.setAttribute('mask', `url(#${m.id})`); } B.slice(v.bites * 2 - 2, v.bites * 2).forEach(([X, Y, q]) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', X); c.setAttribute('cy', Y); c.setAttribute('r', q); m.append(c); }); });
    if (v.bites === 4) later(v, 26, () => { v.bites = 0; v.cam.querySelectorAll('.cookie').forEach(g => { g.style.opacity = 1; if (g._p && v.size) { g._p.bites = null; light1(v, g._p); } if (g._m) g._m.querySelectorAll('circle').forEach(c => c.remove()); }); });
    return v.bites === 4 ? any(['Pip: I saw that.', 'Mr Miaou: You could have asked me. I would have said mine.']) : false;
  }
  function sip(v) { v.sips = (v.sips || 0) + 1; if (v.sips > 3) return 'Pip: It is empty. That is how drinking works.'; play('sip'); v.cam.querySelectorAll('.latte').forEach(g => { g.style.transform = `scaleY(${[1, .64, .32, .05][v.sips]})`; }); if (v.sips === 3) later(v, 30, () => { v.sips = 0; v.cam.querySelectorAll('.latte').forEach(g => { g.style.transform = 'none'; }); }); return false; }
  function window1(v, X, Y) { // the nearest window changes its mind
    let best = null, d = 1e9; (v.glass || []).forEach(g => { const q = Math.hypot((g[0] - X) * 1.1, g[1] - Y); if (q < d) { d = q; best = g; } }); if (!best) return false; const s = best[2], box = Array.isArray(s), reach = box ? Math.max(9, s[3] * .6) : /A/.test(s.d) ? 30 : 13; if (d > reach) return false; if (blocked(v, 'fg', X, Y)) return false;
    let w = v.win.find(q => q.s === s || (box && q.b === s)); if (!w) { if (box) { const p = new Path2D(); p.rect(s[0] - .5, s[1] - .5, s[2] + 1, s[3] + 1); v.seat(p, true, best[0], best[1], 0, s); w = v.win[v.win.length - 1]; w.b = s; } else { v.seat(pathOf(s), s.lit && !s.off, best[0], best[1], !/A/.test(s.d), s); w = v.win[v.win.length - 1]; } }
    w.to = w.to ? 0 : 1; w.next = clock + rnd(60, 240); play('pane'); return true;
  }
  const near = (v, X, Y) => (v.folk || []).find(w => w.X && Math.abs(X - w.X) < Math.max(20, w.h * .3) && Y < w.Y + 10 && Y > w.Y - w.h * 1.15 && [.25, .5, .8].filter(q => !blocked(v, v.masks.walk ? 'walk' : 'fg', w.X, w.Y - w.h * q)).length > 1);
  const thing = (v, X, Y) => (THINGS[v.key] || []).find(([, a, b, w, h]) => X >= a && X <= a + w && Y >= b && Y <= b + h);
  const bulb = (v, X, Y) => v.glows.find(g => g.r < 32 && Math.hypot(g.x - X, g.y - Y) < 20);
  const inRiver = (v, X, Y) => { if (!v.o.river) return false; if (!v.bed) { v.bed = new Path2D(); v.o.river.forEach(([a, b], i) => i ? v.bed.lineTo(a, b) : v.bed.moveTo(a, b)); v.bed.closePath(); } const x = v.x; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const r = x.isPointInPath(v.bed, X, Y); x.restore(); return r && !blocked(v, 'fg', X, Y); };
  const ACT = {
    lantern: v => { flip(v, 'lantern', v.off.has('lantern') ? 'light' : 'click'); }, 'post-l': v => { flip(v, 'post-l', v.off.has('post-l') ? 'light' : 'click'); }, 'post-r': v => { flip(v, 'post-r', v.off.has('post-r') ? 'light' : 'click'); },
    lamp: v => { const on = flip(v, 'lamp'); if (!on && v.off.has('vlantern')) return 'Pip: Finally. Moonlight.'; },
    moon: (v, X, Y) => { v.shoot = { t: clock, x: X - 260, y: Y + 26 }; play('moon'); },
    bridge: v => { if (v.trainOn) { play('rails'); return; } const T = 24; v.trainOff = (v.trainOff || 0) + T - ((clock + (v.trainOff || 0)) % T); play('rails', .4); },
    candle: v => { if (v.blow != null && clock - v.blow < 3.4) return; v.blow = clock; play('blow'); const [X, Y] = v.o.candle; for (let i = 0; i < 9; i++) { const dx = rnd(-5, 5); fx(v, 2.6, (x, a) => light(x, '#c9cbd8', X + dx + a * 26 + Math.sin(a * 6 + i) * 7, Y - 6 - a * 84, 5 + a * 20, Math.sin(a * Math.PI) * .22), { t: clock + .7 + i * .13 }); } play('light', 2); return any(['Make a wish.', 'Jennie: Did you make one?', 'It always comes back. That is the point.']); },
    cider: v => { v.steam.slice(0, 1).forEach(p => { p.up = clock; }); play('drip'); return Math.random() < .5 ? any(['Thomas: Two ciders, please. Extra cinnamon.', 'Fluffy: That smells like a second one.']) : false; },
    cookies: v => { v.steam.slice(1, 2).forEach(p => { p.up = clock; }); play('wood'); return any(['The cookie lady: Still warm. Take two.', 'Jennie: One each. Okay, one and a half.']); },
    tree: (v, X, Y, z) => { v.party = { t: clock, box: z.slice(1) }; play('chime'); }, coffee: v => { v.steam.slice(1, 2).forEach(p => { p.up = clock; }); play('drip'); return Math.random() < .4 ? 'Jennie: Phin coffee. Slow. Worth it.' : false; },
    mug: v => { v.steam.slice(0, 1).forEach(p => { p.up = clock; }); play('breath'); }, photo: v => { hearts(v, 366, 268, 2, .7); play('pip-soft'); }, guitar: v => { play('strum'); strings(v); notes(v, 1392, 500, 3); },
    glass: (v, X, Y) => { if (blocked(v, 'panes', X, Y)) return null; if (Math.hypot(X - 930, Y - 170) < 30) { hearts(v, 930, 160, 1, .7); play('moon'); return; } play('breath'); fog(v, X, Y); }
  };
  function touch(cx, cy, k, target) { // returns a line to say, false to stay quiet, or null when nothing was there
    const v = cur; if (!v || !v.ready) return null; const r = v.cam.getBoundingClientRect(), X = (cx - r.left) / r.width * v.w + v.x0, Y = (cy - r.top) / r.height * v.h + v.y0, c = v.cats[k], calm = p => Math.random() < p ? undefined : false; v.touched = 1;
    if (k === 'miaou') { play('gruff'); if (!c || v.o.still || !c.el) return; c.pokes = (c.pokes || 0) + 1; if (!c.go && !c.away) { const leave = !/^home/.test(v.key) && c.pokes % 3 === 0; if (leave) { depart(v, c); return 'Mr Miaou has gone out. He did not say where.'; } c.next = Math.min(c.next, clock + 1.6); if (/^home/.test(v.key)) play('gruff', 2.2); } return; }
    if (k === 'pip') { play(Math.random() < .6 ? 'purr' : 'pip'); if (c) { hearts(v, c.x, c.y - c.tall, 1, .6); if (!c.go) c.next = Math.min(c.next, clock + rnd(2.5, 5)); } return calm(.7); }
    if (k === 'fluffy') { play('boof'); flash(v.pets || v.cam.querySelector('.bit-fluffy'), 'awake', 4600); const e = v.cam.querySelector('.bit-fluffy, .piece.look'), b = e && e.getBoundingClientRect(); if (b) hearts(v, (b.right - r.left) / r.width * v.w + v.x0 - 60, (b.top - r.top) / r.height * v.h + v.y0 + 14, 1, .7); return calm(.6); }
    if (k === 'treats') { const n = X < 385 ? bite(v) : sip(v); return n === false ? calm(.22) : n || false; }
    if (k === 'us') { if (/^home/.test(v.key) && X > 830) { play('page'); flash(v.cam.querySelector('.bit-us'), 'turn', 1100); return calm(.55); } flash(v.cam.querySelector('.bit-us'), 'snug', 2600); return calm(.55); }
    if (k === 'choir') { play('choir'); notes(v, ...(v.o.carol || [X, Y]), 5); v.cam.querySelectorAll('[class*=choir-]').forEach(e => flash(e, 'sing', 3600)); return Math.random() < .25 ? 'Pip: Better. Almost in tune.' : false; }
    if (k === 'snowman') { play('hop'); v.cam.querySelectorAll('.bit-snowman, .piece.snowman, .piece.hat').forEach(e => flash(e, 'hop', 900)); later(v, .5, () => snowball(v, v.key === 'easton-card' ? 250 : 612, v.key === 'easton-card' ? 920 : 886)); return Math.random() < .5 ? any(['The snowman: ...hm? Oh. Good evening.', 'The snowman tips his hat. He is well brought up.']) : false; }
    if (k === 'books') { const i = clamp(Math.floor((X - 160) / 15), 0, 10); play('rustle'); play('wood', 1.5); flash(v.cam.querySelector('.book-' + i), 'tip', 1700); return Math.random() < .4 ? any(['Thomas: Volume ' + (i + 1) + '. That is a good one.', 'Thomas: They are in order. Please.']) : false; }
    if (k === 'plant') { play('rustle'); flash(v.cam.querySelector('.bit-plant'), 'shiver', 1300); return false; }
    if (k === 'postertram') { play('tram'); flash(v.cam.querySelector('.bit-postertram'), 'drive', 5200); return Math.random() < .4 ? 'The 28 leaves whenever it wants. Even here.' : false; }
    if (k === 'gifts') { play('rustle'); play('wood', .25); flash(v.cam.querySelector(X < 1512 ? '.gift-a' : '.gift-b'), 'shake', 900); return any(['Not before the 25th.', 'Thomas: No shaking.', 'It is definitely not a cat.']); }
    if (k === 'lantern') { flash(v.cam.querySelector('.bit-lantern'), 'push', 3600); flip(v, 'vlantern', v.off.has('vlantern') ? 'light' : 'click'); return false; }
    if (v.belle && Math.hypot(X - v.belle.x, Y - v.belle.y + 40) < 60) { play('pip'); hearts(v, v.belle.x, v.belle.y - 86, 1, .6); return 'Mr Miaou: Do not talk to her. She is with me.'; }
    // things without a shape of their own
    if (v.tramAt && Math.hypot(X - v.tramAt[0], Y - v.tramAt[1]) < 38) { play('tram'); return false; }
    if (v.boat && Math.abs(X - v.boat[0]) < 48 * v.boat[2] && Math.abs(Y - v.boat[1] + 10 * v.boat[2]) < 26 * v.boat[2]) { play('horn'); const [a, b, q] = v.boat; for (let i = 0; i < 6; i++) fx(v, 2.2, (x, u) => light(x, '#d5d8ea', a - 12 * q - u * 30, b - 26 * q - u * 46 * q, (4 + u * 15) * q, Math.sin(u * Math.PI) * .3), { t: clock + i * .16 }); return false; }
    const w = near(v, X, Y); if (w) { w.hi = clock; say(v, w.X, w.Y - w.h * 1.34, any(['hello!', 'merry christmas!', 'bonsoir!', 'Giáng sinh vui vẻ!', 'joyeux Noël!']), 21); play('pane'); return false; }
    const z = thing(v, X, Y); if (z) { const n = ACT[z[0]](v, X, Y, z); if (n !== null) return n || false; }
    const g = bulb(v, X, Y); if (g) { v.wave = { t: clock, x: g.x }; play('tinkle'); return false; }
    if (window1(v, X, Y)) return false;
    if (inRiver(v, X, Y)) { v.plops = (v.plops || 0) + 1; play('plop'); rings(v, X, Y); if (v.plops % 3 === 0) later(v, 1.1, () => { play('plop'); fish(v, X + rnd(-60, 60), Y); }); return false; }
    if (v.o.ground && Y > v.o.ground && !blocked(v, 'fg', X, Y)) { play('poof'); snowball(v, X, Y); return false; }
    if (Y < 430 && (v.masks.sky ? !blocked(v, 'sky', X, Y) : Y < 300)) { if (v.o.sleigh) { if (!v.sleighOn) { const T = 74; v.sleighOff = (v.sleighOff || 0) + T - ((clock + 46 + (v.sleighOff || 0)) % T); play('jingle'); play('jingle', 2.4); } return false; } if (v.flock && v.key === 'chicago-riso') { v.flock[0].x = v.x0 - 60; return false; } v.shoot = { t: clock, x: X, y: Y }; return false; }
    return null;
  }
  /* Mr Miaou has somebody to see. He walks out of the picture, and does not always come back alone. */
  function depart(v, c) { const out = v.x0 + v.w + 170; c.go = [out, c.y]; c.dir = 1; c.slope = 0; c.wait = .45; c.leaving = true; c.el.classList.add('going'); (c.film || c.walk).style.transform = 'scaleX(1)'; }
  function comeback(v, c) {
    c.away = 0; const i = c.home || 1, side = c.home ? -1 : 1; c.at = i; c.go = c.spots[i]; c.x = side > 0 ? v.x0 + v.w + 170 : v.x0 - 170; c.y = c.go[1]; c.dir = -side; c.slope = 0; c.wait = 0; c.el.classList.add('going'); (c.film || c.walk).style.transform = `scaleX(${-side})`; // round the square, home by the other side
    for (let j = 0; j < 7; j++) later(v, 1 + j * 1.5, () => hearts(v, 0, 0, 1, .7, () => [c.x, c.y - c.tall]));
    const b = belle(v, c); if (b) { v.belle = b; b.side = side; b.x = c.x + side * 160 * c.size; b.y = c.y; b.go = c.go[0] + side * 122 * c.size; b.dir = -side; b.el.classList.add('going'); b.el.style.opacity = 1; }
    tell(any(['Mr Miaou: This is a friend. We talked. Mostly.', 'Mr Miaou: No questions.', 'Mr Miaou: Worth it.', 'Mr Miaou: She followed me. I may have asked her to.']));
  }
  function belle(v, c) { // the friend: Pip's shape in a cream coat, or her own painting on the Easton page
    if (v.friend) return v.friend; const el = document.createElement('div'); el.className = 'stroll stroll-pip belle'; const b = { el };
    if (c.film) { const im = document.createElement('div'); im.className = 'film'; im.style.backgroundImage = 'url(art/easton-belle.webp?v=f9763ec1)'; el.append(im); if (v.flat) im.style.filter = c.film.style.filter; b.film = im; b.k = 1.14; b.ox = c.spots[0][0]; b.oy = c.spots[0][1]; v.bits.push([im, [b.ox - 110, b.oy - 138, 220, 150]]); }
    else { const p = v.cats.pip; if (!p || !p.el) return null; [...p.el.children].forEach(s => { const q = s.cloneNode(true); if (v.flat) { const O = s.querySelectorAll('canvas'); q.querySelectorAll('canvas').forEach((n, i) => { n.width = O[i].width; n.height = O[i].height; n.getContext('2d').drawImage(O[i], 0, 0); }); } q.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); q.querySelectorAll('[data-cat]').forEach(n => n.removeAttribute('data-cat')); el.append(q); }); b.walk = el.children[1]; b.ox = p.spots[0][0]; b.oy = p.spots[0][1]; b.k = c.size / p.size * 1.3; }
    v.cam.insertBefore(el, c.el); v.friend = b; if (b.film) { const [s, q] = v.bits[v.bits.length - 1]; s.style.left = (q[0] - v.x0) * v.ck + 'px'; s.style.top = (q[1] - v.y0) * v.ck + 'px'; s.style.width = q[2] * v.ck + 'px'; s.style.height = q[3] * v.ck + 'px'; } return b;
  }
  function putBelle(v) { const b = v.belle, k = v.ck, s = b.k || 1; b.el.style.transformOrigin = `${(b.ox - v.x0) * k}px ${(b.oy - v.y0) * k}px`; b.el.style.transform = `translate(${((b.x - b.ox) * k).toFixed(1)}px,${((b.y - b.oy) * k).toFixed(1)}px) scale(${s})`; (b.film || b.walk).style.transform = `scaleX(${b.dir})`; }
  function escort(v, dt) {
    const b = v.belle; if (!b) return; const size = v.cats.miaou.size; if (b.go != null) { const step = Math.min(33 * size * dt, Math.abs(b.go - b.x)); b.x += step * Math.sign(b.go - b.x); b.p = (b.p || 0) + step / (66 * size); if (b.film) b.film.style.backgroundPositionX = (1 + (Math.floor(b.p * 8) % 8)) * 12.5 + '%'; putBelle(v);
      if (Math.abs(b.go - b.x) < .5) { b.go = null; if (b.leaving) { b.el.classList.remove('going'); b.el.style.opacity = 0; b.leaving = false; v.belle = null; return; } b.el.classList.remove('going'); if (b.film) { b.film.style.backgroundPositionX = '0%'; } b.stay = clock + rnd(13, 19); hearts(v, b.x - b.side * 40, b.y - 96 * size, 2, .7); } }
    else if (clock > b.stay) { b.go = b.side > 0 ? v.x0 + v.w + 200 : v.x0 - 200; b.dir = b.side; b.leaving = true; b.el.classList.add('going'); putBelle(v); play('away'); }
  }
  function who(cx, cy) { const v = cur; if (!v || !v.ready) return ''; const r = v.cam.getBoundingClientRect(), X = (cx - r.left) / r.width * v.w + v.x0, Y = (cy - r.top) / r.height * v.h + v.y0; if (/^lisbon/.test(v.key) && X > 328 && X < 424 && Y > 540 && Y < 598) return 'treats'; for (const n in v.cats) { const c = v.cats[n]; if (c.el && !c.away && Math.abs(X - c.x) < (c.go ? 74 : 46) * c.size && Y < c.y + 6 && Y > c.y - c.tall) return n; } return ''; }
  let tell = () => {};
  /* which things deserve a pointing hand on a computer */
  function hover(cx, cy) { const v = cur; if (!v || !v.ready) return false; const r = v.cam.getBoundingClientRect(), X = (cx - r.left) / r.width * v.w + v.x0, Y = (cy - r.top) / r.height * v.h + v.y0; return !!(thing(v, X, Y) || near(v, X, Y) || bulb(v, X, Y) || (v.tramAt && Math.hypot(X - v.tramAt[0], Y - v.tramAt[1]) < 38) || (v.boat && Math.abs(X - v.boat[0]) < 48 * v.boat[2] && Math.abs(Y - v.boat[1] + 10 * v.boat[2]) < 26 * v.boat[2])); }

  function frame(now) {
    requestAnimationFrame(frame); if (!cur || !cur.ready || document.hidden) { last = now; return; }
    const dt = (now - last) / 1000; if (dt < (cur.flat && slow > 11 ? 1 / 21 : 1 / 34)) return; last = now; const step = Math.min(dt, .1); clock += step; const a = performance.now(); stroll(cur, step); if (cur.flat && now - (cur.moved || 0) < 130) return; paint(cur, step);
    // a slower phone gets a lighter version instead of a stuttering one
    slow = slow * .96 + (performance.now() - a) * .04; if (!cur.flat && slow > 17 && quality > .55 && clock > 4) { quality -= .2; slow = 6; layout(cur);}
  }
  function rest(v) { // a place nobody is looking at gives its pictures back
    clearTimeout(v.t); if (!v.size) return; v.size = null; v.ready = false; Object.values(v.masks || {}).concat([v.pad, v.soft, v.fl, v.nf, v.cut && v.cut.c, v.dim, v.cv, v.lm, v.asleep]).forEach(c => { if (c) c.width = c.height = 1; }); v.masks = {}; v.pad = v.soft = v.fl = v.nf = v.cut = v.born = null; v.dim.classList.remove('in'); v.lm = v.asleep = null; if (v.flat) { v.born = -9; v.cam.classList.remove('lit'); v.base.width = v.base.height = 1; v.flat.parts.forEach(p => { p.c.width = p.c.height = 1; }); }
  }
  function show(key) { const old = cur; cur = views[key] || null; if (old && old !== cur) { old.fx = []; rest(old); } if (!cur) return; const v = cur; clearTimeout(v.t); v.t = setTimeout(() => { if (cur !== v) return; const s = v.cam.clientWidth + 'x' + v.cam.clientHeight + v.svg.getAttribute('viewBox'); if (v.size !== s) { v.size = s; layout(v); } if (still) paint(v, 0); }, 30); }
  if (!still) requestAnimationFrame(frame);
  return { mount, show, flat: FLAT, moving() { if (cur) cur.moved = performance.now(); }, touch, who, hover, set onSay(f) { tell = f; }, murmur, stroll: dt => { clock += dt; if (cur) stroll(cur, dt); }, get cats() { return cur && cur.cats; }, get clock() { return clock; }, set clock(v) { clock = v; }, paint: dt => cur && cur.ready && paint(cur, dt || .033), get ms() { return slow; }, get took() { return cur && cur.took; }, get quality() { return quality; } };
})();
