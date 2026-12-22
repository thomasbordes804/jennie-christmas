/* Small sounds, made on the spot. Everything is quiet on purpose: they sit under the music. */
window.Sound = (function () {
  let ac = null, last = {};
  function ready() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} return ac; }
  addEventListener('pointerdown', ready, { passive: true });
  const rnd = (a, b) => a + Math.random() * (b - a);
  let hiss = null;
  function noiseBuf(c) { if (hiss && hiss.sampleRate === c.sampleRate) return hiss; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return hiss = b; }
  // a note with a quick start and a natural fade; f can be [from, to]
  function tone(c, t, f, d, v, type, attack) { const o = c.createOscillator(), g = c.createGain(), F = [].concat(f); o.type = type || 'sine'; o.frequency.setValueAtTime(F[0], t); if (F[1]) o.frequency.exponentialRampToValueAtTime(F[1], t + d * (F[2] || .6)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (attack || .004)); g.gain.exponentialRampToValueAtTime(v * .001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); return g; }
  function air(c, t, d, v, type, f, q, attack) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), F = [].concat(f); s.buffer = noiseBuf(c); b.type = type; b.Q.value = q || .8; b.frequency.setValueAtTime(F[0], t); if (F[1]) b.frequency.exponentialRampToValueAtTime(F[1], t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (attack || .003)); g.gain.exponentialRampToValueAtTime(v * .001, t + d); s.connect(b).connect(g).connect(c.destination); s.start(t, rnd(0, 1.2), d + .05); return g; }
  const bell = (c, t, f, d, v) => [[1, 1], [2.01, .5], [2.76, .38], [5.4, .16]].forEach(([k, a]) => tone(c, t, f * k, d / Math.sqrt(k), v * a));
  // a plucked nylon string (Karplus and Strong's trick: a burst of noise going round and round, losing its edge)
  function pluck(c, t, f, v) { const sr = c.sampleRate, n = Math.round(sr / f), L = Math.round(sr * 2.6), b = c.createBuffer(1, L, sr), d = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * .55 + (Math.random() * 2 - 1) * .45; d[i] = p; } for (let i = n; i < L; i++) d[i] = (d[i - n] * .5 + d[i - n + 1 < i ? i - n + 1 : i - n] * .5) * .9965; const s = c.createBufferSource(), g = c.createGain(), w = c.createBiquadFilter(); s.buffer = b; w.type = 'lowpass'; w.frequency.value = 3400; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(v * .01, t + 2.5); s.connect(w).connect(g).connect(c.destination); s.start(t); }
  const HZ = n => 440 * Math.pow(2, (n - 69) / 12), CHORDS = [[40, 47, 52, 55, 62, 67], [48, 52, 55, 62, 64], [43, 47, 50, 55, 62, 67], [50, 57, 62, 64, 69]];
  let chord = 0;
  // two voices of a cat: `pip` is small and clear, `miaou` is him being polite, `gruff` is Mr Miaou when you poke him: a big sleepy tomcat, low and round, with a small roll at the start and one frog in the throat
  function cat(c, t, who, vol) {
    const gruff = who === 'gruff', pip = who === 'pip', k = 1 + rnd(-.05, .05), D = (gruff ? 1.12 : pip ? .5 : .82) * rnd(.9, 1.12);
    const f = (gruff ? [236, 268, 356, 312, 212] : pip ? [610, 700, 830, 760, 540] : [360, 440, 545, 500, 310]).map(x => x * k), T = gruff ? [0, .2, .42, .68, 1] : [0, .16, .32, .6, 1];
    const src = c.createGain(), mouth = c.createGain(), out = c.createGain(), far = c.createBiquadFilter(), vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = gruff ? 5 : 7; vg.gain.value = gruff ? 4 : 5; vib.connect(vg);
    const all = [vib], string = (type, mul, a) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; g.gain.value = a; T.forEach((u, i) => o.frequency[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](f[i] * mul, t + D * u)); vg.connect(o.frequency); o.connect(g).connect(src); all.push(o); };
    string('sawtooth', 1, 1); string('triangle', 1, .8);
    if (gruff) { // a soft "mrr" that melts into the vowel, a little warmth an octave below, a little breath: no growl
      string('sine', .5, .34); const roll = c.createOscillator(), rg = c.createGain(), thr = c.createGain(); roll.frequency.value = 23; rg.gain.setValueAtTime(.3, t); rg.gain.linearRampToValueAtTime(.24, t + D * .17); rg.gain.linearRampToValueAtTime(0, t + D * .3); thr.gain.value = .7; roll.connect(rg).connect(thr.gain); all.push(roll);
      const br = c.createBufferSource(), bg = c.createGain(); br.buffer = noiseBuf(c); br.loop = true; bg.gain.value = .07; br.connect(bg).connect(src); all.push(br); src.connect(thr).connect(mouth);
    } else src.connect(mouth);
    // the mouth goes m, i, a, ou: [moment, first resonance, second resonance]
    const M = gruff ? [[0, 260, 900], [.2, 330, 1900], [.45, 760, 1380], [.72, 520, 900], [1, 320, 700]] : [[0, 280, 1100], [.14, 340, 2500], [.42, 900, 1750], [.72, 620, 1050], [1, 380, 800]];
    [[1, gruff ? 3.4 : 5, 1], [2, gruff ? 5 : 7, .55]].forEach(([n, q, a]) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = q; g.gain.value = a; M.forEach(([u, ...F], i) => b.frequency[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](F[n - 1] * (pip ? 1.22 : 1), t + D * u)); mouth.connect(b).connect(g).connect(far); });
    far.type = 'lowpass'; far.frequency.value = gruff ? 2300 : vol > .2 ? 5200 : 2600; far.connect(out);
    const G = gruff ? [[0, 0], [.1, .34], [.22, .5], [.27, .2], [.33, .55], [.46, 1], [.72, .6], [1, 0]] : [[0, 0], [.1, .35], [.36, 1], [.75, .6], [1, 0]]; // gruff sticks once on the way, softly
    G.forEach(([u, a]) => out.gain[u ? 'linearRampToValueAtTime' : 'setValueAtTime'](a * vol, t + D * u)); out.connect(c.destination);
    const e = c.createDelay(), eg = c.createGain(); e.delayTime.value = .13; eg.gain.value = .18; out.connect(e).connect(eg).connect(c.destination); all.forEach(q => { q.start(t); q.stop(t + D + .05); });
    return D;
  }
  const KIT = {
    gruff: (c, t) => cat(c, t, 'gruff', .2), miaou: (c, t) => cat(c, t, 'miaou', .075), pip: (c, t) => cat(c, t, 'pip', .1), away: (c, t) => { cat(c, t, 'miaou', .035); cat(c, t + 1.3, 'pip', .035); },
    purr(c, t) { for (let j = 0; j < 3; j++) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), a = c.createGain(), o = c.createOscillator(), og = c.createGain(), T = t + j * .62, d = .56; s.buffer = noiseBuf(c); s.loop = true; b.type = 'lowpass'; b.frequency.value = j % 2 ? 330 : 430; o.type = 'sawtooth'; o.frequency.value = j % 2 ? 23 : 26; og.gain.value = .5; a.gain.value = .5; o.connect(og).connect(a.gain); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(.4, T + .1); g.gain.linearRampToValueAtTime(0, T + d); s.connect(b).connect(a).connect(g).connect(c.destination); s.start(T, j * .3); s.stop(T + d); o.start(T); o.stop(T + d); } },
    boof(c, t) { tone(c, t, [170, 82], .16, .16, 'triangle', .008); air(c, t, .13, .1, 'lowpass', [900, 300], .7, .008); tone(c, t + .24, [150, 78], .14, .09, 'triangle', .008); air(c, t + .24, .1, .05, 'lowpass', [800, 260], .7, .008); },
    click(c, t) { air(c, t, .018, .16, 'highpass', 2600); tone(c, t, 1500, .02, .05, 'square'); air(c, t + .055, .014, .07, 'highpass', 3200); },
    pane(c, t) { air(c, t, .014, .05, 'highpass', 3000); },
    crunch(c, t) { for (let i = 0, u = 0; i < 9; i++) { air(c, t + u, rnd(.02, .05), rnd(.05, .16), 'bandpass', rnd(1500, 4200), 1.6); u += rnd(.018, .055); } tone(c, t, [240, 120], .06, .05, 'triangle'); },
    sip(c, t) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = noiseBuf(c); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(620, t); b.frequency.exponentialRampToValueAtTime(1900, t + .42); o.frequency.value = 31; og.gain.value = .06; g.gain.setValueAtTime(.07, t); g.gain.linearRampToValueAtTime(0, t + .46); o.connect(og).connect(g.gain); s.connect(b).connect(g).connect(c.destination); s.start(t); s.stop(t + .46); o.start(t); o.stop(t + .46); [[.5, 3100], [.57, 3850], [.71, 2900]].forEach(([u, f]) => { tone(c, t + u, f, .16, .035); tone(c, t + u, f * 1.52, .1, .02); }); },
    plop(c, t) { tone(c, t, [330, 1050, .35], .13, .13, 'sine', .006); air(c, t, .09, .025, 'bandpass', 900, 1); tone(c, t + .11, [520, 1300, .4], .08, .05); },
    drip(c, t) { tone(c, t, [900, 1900, .3], .06, .05); tone(c, t + .28, [760, 1700, .3], .06, .035); },
    splash(c, t) { air(c, t, .34, .08, 'bandpass', [2200, 700], .7, .01); [.05, .12, .2].forEach(u => tone(c, t + u, [rnd(600, 900), rnd(1300, 1900), .4], .06, .03)); },
    tram(c, t) { bell(c, t, 1180, .9, .075); bell(c, t + .2, 1180, 1.1, .06); },
    horn(c, t) { [196, 247].forEach((f, i) => { const o = c.createOscillator(), w = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; w.type = 'lowpass'; w.frequency.value = 620; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .08); g.gain.setValueAtTime(.05, t + .7); g.gain.linearRampToValueAtTime(0, t + 1.05); o.connect(w).connect(g).connect(c.destination); o.start(t); o.stop(t + 1.1); }); },
    rails(c, t) { const g = air(c, t, 3.4, .42, 'lowpass', 190, .8, .9); for (let i = 0; i < 9; i++) { const u = .5 + i * .3; air(c, t + u, .05, .13 * Math.sin((i + 1) / 10 * Math.PI), 'bandpass', 700, 1.4); air(c, t + u + .08, .05, .1 * Math.sin((i + 1) / 10 * Math.PI), 'bandpass', 620, 1.4); } return g; },
    strum(c, t) { const ch = CHORDS[chord++ % CHORDS.length], up = chord % 4 === 0; (up ? ch.slice().reverse() : ch).forEach((n, i) => pluck(c, t + i * .032, HZ(n), .16)); },
    chime(c, t) { [72, 76, 79, 84, 88].forEach((n, i) => bell(c, t + i * .085, HZ(n), .8, .032)); },
    moon(c, t) { const w = c.createBiquadFilter(), out = c.createGain(), e = c.createDelay(), eg = c.createGain(); w.type = 'lowpass'; w.frequency.value = 1500; e.delayTime.value = .42; eg.gain.value = .26; w.connect(out).connect(c.destination); out.connect(e).connect(eg).connect(c.destination);
      [[0, 50, .5], [0, 62, 1], [.5, 69, .8], [1.05, 74, .62], [1.7, 76, .42]].forEach(([u, n, a]) => [-1.6, 1.6].forEach(det => { const o = c.createOscillator(), g = c.createGain(), T = t + u; o.frequency.value = HZ(n); o.detune.value = det; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(a * .034, T + .38); g.gain.exponentialRampToValueAtTime(a * .00004, T + 4.2); o.connect(g).connect(w); o.start(T); o.stop(T + 4.3); })); },
    tinkle(c, t) { [[0, 2350], [.07, 2790], [.15, 3140]].forEach(([u, f]) => { tone(c, t + u, f, .5, .022); tone(c, t + u, f * 2.7, .2, .008); }); },
    'pip-soft': (c, t) => cat(c, t, 'pip', .06),
    jingle(c, t) { for (let i = 0; i < 12; i++) { const u = i * .105 + rnd(0, .018), v = .022 * Math.sin((i + 1) / 13 * Math.PI); [5200, 6900, 8300].forEach(f => tone(c, t + u, f * rnd(.97, 1.03), .11, v)); } },
    poof(c, t) { air(c, t, .22, .13, 'lowpass', [1300, 260], .6, .004); },
    blow(c, t) { air(c, t, .62, .22, 'bandpass', [520, 1500], .9, .16); },
    light(c, t) { air(c, t, .1, .06, 'highpass', 1800); air(c, t + .05, .34, .06, 'lowpass', [300, 900], .8, .1); },
    breath(c, t) { air(c, t, .5, .1, 'bandpass', [900, 560], .7, .14); },
    page(c, t) { air(c, t, .16, .06, 'highpass', [1500, 4200], .7, .05); air(c, t + .15, .05, .05, 'bandpass', 2400, 1); },
    wood(c, t) { tone(c, t, [420, 300], .06, .09, 'triangle'); air(c, t, .03, .05, 'bandpass', 1100, 1.5); },
    rustle(c, t) { [0, .07, .15, .21].forEach(u => air(c, t + u, .06, rnd(.03, .06), 'bandpass', rnd(2600, 4600), .7, .012)); },
    hop(c, t) { tone(c, t, [260, 620, .8], .16, .07, 'sine', .01); air(c, t + .5, .14, .1, 'lowpass', [1000, 300]); },
    // carolers: the first four notes of "Silent Night" (1818), sung on "ah"
    choir(c, t) { const out = c.createGain(), w = c.createBiquadFilter(); out.gain.value = .05; w.type = 'lowpass'; w.frequency.value = 2400; out.connect(w).connect(c.destination);
      [[0, .82, [67, 64, 60, 48]], [.84, .26, [69, 65, 60, 53]], [1.12, .52, [67, 64, 60, 48]], [1.68, 1.5, [64, 60, 55, 48]]].forEach(([u, d, N]) => N.forEach((n, i) => [-4, 5].forEach(det => { const o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(), T = t + u + i * .012; o.type = 'sawtooth'; o.frequency.value = HZ(n); o.detune.value = det; v.frequency.value = 5 + i * .3; vg.gain.value = HZ(n) * .006; v.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(i === 3 ? .5 : .8, T + .1); g.gain.setValueAtTime(.7, T + d * .7); g.gain.linearRampToValueAtTime(0, T + d + .12); [[760, 5], [1180, 6]].forEach(([f, q]) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; o.connect(b).connect(g); }); g.connect(out); [o, v].forEach(q => { q.start(T); q.stop(T + d + .2); }); }))); }
  };
  function play(name, ctx, at) { // ctx and at are only given by tests, which render the sound instead of playing it
    const c = ctx || ready(), k = KIT[name]; if (!c || !k) return; if (!ctx) { if (c.state !== 'running' && c.state !== 'suspended') return; const now = performance.now(); if (now - (last[name] || 0) < 110) return; last[name] = now; }
    try { return k(c, (at == null ? c.currentTime : at) + .02); } catch (e) { console.warn('sound', e); }
  }
  return { play, ready, names: Object.keys(KIT), get on() { return !!ac && ac.state === 'running'; } };
})();
