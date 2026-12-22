/* Jukebox: seven original pieces played live in the page with bundled samples
   (piano, nylon guitar, electric bass) plus a few synthesized sounds. */
window.Jukebox = (function () {
  const T = () => window.Tone;
  let ready = null, inst = {}, parts = [], current = null, bus, lp, verb;

  const rnd = (a, b) => a + Math.random() * (b - a);

  function sampler(dir, names, opts) {
    const urls = {};
    names.forEach(n => urls[n.replace('s', '#')] = n + '.mp3');
    return new (T().Sampler)(Object.assign({ urls, baseUrl: 'samples/' + dir + '/', release: 1.2 }, opts || {}));
  }

  function setup(onProgress) {
    if (ready) return ready;
    const Tone = T();
    ready = (async () => {
      await Tone.start();
      verb = new Tone.Reverb({ decay: 3.2, wet: 0.24 });
      await verb.generate();
      lp = new Tone.Filter(14000, 'lowpass');
      bus = new Tone.Volume(5);
      bus.chain(lp, verb, new Tone.Limiter(-1), Tone.Destination);

      const piano = [], gtr = ['A2','A3','A4','A5','As5','B1','B2','B3','B4','Cs3','Cs4','Cs5','D2','D3','D5','Ds4','E2','E3','E4','E5','Fs2','Fs3','Fs4','Fs5','G3','G5','Gs2','Gs4','Gs5'];
      for (let o = 2; o <= 6; o++) ['A', 'C', 'Ds', 'Fs'].forEach(n => piano.push(n + o));
      const bass = ['As1','As2','As3','As4','Cs1','Cs2','Cs3','Cs4','Cs5','E1','E2','E3','E4','G1','G2','G3','G4'];
      inst.piano = sampler('piano', piano).connect(bus);
      inst.guitar = sampler('guitar', gtr, { release: 1.6 }).connect(bus);
      inst.bass = sampler('bass', bass, { release: 0.6 }).connect(bus);
      inst.piano.volume.value = -2; inst.guitar.volume.value = -1; inst.bass.volume.value = -6;

      const drums = new Tone.Filter(5200, 'lowpass').connect(bus);
      inst.kick = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 5, envelope: { attack: 0.001, decay: 0.38, sustain: 0, release: 0.1 }, volume: -8 }).connect(drums);
      const snBp = new Tone.Filter(1900, 'bandpass').connect(drums);
      inst.snare = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 }, volume: -10 }).connect(snBp);
      const hHp = new Tone.Filter(7200, 'highpass').connect(drums);
      inst.hat = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 }, volume: -22 }).connect(hHp);
      const shHp = new Tone.Filter(5200, 'highpass').connect(bus);
      inst.shaker = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.004, decay: 0.06, sustain: 0 }, volume: -26 }).connect(shHp);
      inst.bell = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 3.01, modulationIndex: 12,
        envelope: { attack: 0.001, decay: 1.4, sustain: 0, release: 1.4 },
        modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.2 }, volume: -15
      }).connect(bus);
      const crackHp = new Tone.Filter(2500, 'highpass').connect(bus);
      inst.crackle = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.0005, decay: 0.006, sustain: 0 }, volume: -24 }).connect(crackHp);
      inst.hiss = new Tone.Noise({ type: 'brown', volume: -40 }).connect(new Tone.Filter(1200, 'lowpass').connect(bus));

      if (onProgress) onProgress('Tuning the jukebox');
      await Tone.loaded();
    })();
    return ready;
  }

  /* "A4+C5:4n. r:8n | E5:2n" -> timed events (in ticks) */
  function seq(str, vel) {
    const Tone = T(); let t = 0; const out = [];
    str.replace(/\|/g, ' ').trim().split(/\s+/).forEach(tok => {
      const [n, d] = tok.split(':');
      const ticks = Tone.Time(d).toTicks();
      if (n !== 'r') out.push({ time: t + 'i', notes: n.split('+'), dur: d, v: vel });
      t += ticks;
    });
    return out;
  }
  const rep = (s, k) => Array(k).fill(s).join(' ');
  function grid(pattern, stepDur, vel) { // 'x.x.X..' per step
    const Tone = T(), step = Tone.Time(stepDur).toTicks(), out = [];
    [...pattern.replace(/\s/g, '')].forEach((c, i) => { if (c !== '.') out.push({ time: i * step + 'i', v: c === 'X' ? vel : vel * 0.55 }); });
    return out;
  }

  function play(instName, events, bars, opts = {}) {
    const Tone = T(), I = inst[instName];
    const p = new Tone.Part((time, e) => {
      const tt = time + (opts.tight ? 0 : rnd(0, 0.014));
      const v = Math.min(1, e.v * rnd(0.86, 1.06));
      if (instName === 'kick') I.triggerAttackRelease('C1', '8n', tt, v);
      else if (['snare', 'hat', 'shaker', 'crackle'].includes(instName)) I.triggerAttackRelease('32n', tt, v);
      else {
        const notes = opts.strum ? e.notes : [e.notes];
        if (opts.strum) notes.forEach((n, i) => I.triggerAttackRelease(n, Tone.Time(e.dur).toSeconds() * 1.1, tt + i * 0.018, v));
        else I.triggerAttackRelease(e.notes, Tone.Time(e.dur).toSeconds() * (opts.legato || 1.05), tt, v);
      }
    }, events);
    p.loop = true; p.loopEnd = bars + 'm'; p.start(0);
    parts.push(p);
  }

  /* ---------- the seven pieces ---------- */
  const TRACKS = [
    {
      id: 'still', color: '#8fa7a0', title: 'The quiet hour', sub: 'slow guitar, soft piano, snow outside', icon: 'moon', bpm: 66, cutoff: 6200, hiss: true, gain: 2,
      build() {
        // a slow sixteen-bar guitar figure; the piano only speaks now and then, over thirty-two bars, so it can play all evening
        const C = [['D2', 'A3', 'C#4', 'F#4', 'E4'], ['C#2', 'A3', 'C#4', 'E4', 'E4'], ['B1', 'F#3', 'A3', 'D4', 'F#4'], ['G2', 'D3', 'B3', 'F#4', 'D4'],
                   ['D2', 'A3', 'D4', 'F#4', 'E4'], ['F#2', 'C#3', 'A3', 'E4', 'C#4'], ['G2', 'D3', 'B3', 'D4', 'F#4'], ['A2', 'E3', 'A3', 'D4', 'E4'],
                   ['E2', 'B2', 'G3', 'D4', 'B3'], ['A2', 'E3', 'A3', 'C#4', 'E4'], ['F#2', 'C#3', 'A3', 'E4', 'C#4'], ['B1', 'F#3', 'A3', 'D4', 'F#4'],
                   ['G2', 'D3', 'B3', 'F#4', 'D4'], ['G2', 'D3', 'A#3', 'E4', 'D4'], ['D2', 'A3', 'D4', 'F#4', 'E4'], ['D2', 'A3', 'C#4', 'E4', 'A3']];
        play('guitar', seq(C.map(([b, x, y, z, w]) => `${b}:8n ${x}:8n ${y}:8n ${z}:8n ${w}:8n ${y}:8n ${x}:8n ${y}:8n`).join(' | '), 0.42), 16, { legato: 2.2 });
        play('bass', seq(C.map(([b]) => `${b}:1n`).join(' | '), 0.32), 16, { legato: 0.9 });
        play('piano', seq(`r:1n | r:1n | r:1n | r:1n |
          F#5:2n E5:4n D5:4n | C#5:2n. A4:4n | B4:4n D5:4n F#5:4n. E5:8n | E5:1n |
          r:4n G5:4n F#5:4n E5:4n | C#5:2n E5:2n | A5:4n. F#5:8n E5:4n C#5:4n | D5:2n. r:4n |
          B4:4n D5:4n G5:4n. F#5:8n | E5:4n D5:4n A#4:2n | A4:1n | r:1n |
          r:1n | r:1n | r:2n D5:4n F#5:4n | G5:2n. F#5:4n |
          A5:2n F#5:2n | E5:2n C#5:2n | D5:4n E5:4n F#5:4n A5:4n | E5:1n |
          G5:4n. F#5:8n E5:4n B4:4n | C#5:2n. E5:4n | C#5:4n A4:4n E5:2n | D5:2n. r:4n |
          r:4n B4:4n D5:4n G5:4n | E5:2n D5:2n | F#5:1n | r:1n`, 0.44), 32, { legato: 1.7 });
        play('piano', seq(['D3+F#3', 'A2+E3', 'B2+F#3', 'G2+D3', 'D3+A3', 'F#2+C#3', 'G2+D3', 'A2+E3', 'E3+G3', 'A2+E3', 'F#2+C#3', 'B2+F#3', 'G2+D3', 'G2+E3', 'D3+F#3', 'D3+A3'].map(c => c + ':1n').join(' | '), 0.16), 16, { legato: 1.3 });
        play('bell', seq('r:1n | r:1n | r:2n F#6:4n r:4n | r:1n | r:1n | r:1n | r:1n | r:4n A6:4n E6:2n', 0.16), 8);
      }
    },
    {
      id: 'tram', color: '#d9a441', title: 'Last tram home', sub: 'lo-fi piano, vinyl, slow beat', icon: 'tram', bpm: 76, swing: 0.32, cutoff: 3400, hiss: true,
      build() {
        const ch = ['F3+A3+C4+E4', 'F3+B3+E4', 'E3+G3+B3+D4', 'G3+C#4+F4', 'F3+A3+C4+E4', 'F3+B3+E4', 'D3+G3+B3+E4', 'G3+C#4+F4'];
        play('piano', seq(ch.map(c => `${c}:2n. r:8n ${c}:8n`).join(' | '), 0.42), 8);
        const roots = [['D2', 'A1'], ['G1', 'D2'], ['C2', 'G1'], ['A1', 'E2'], ['D2', 'A1'], ['G1', 'D2'], ['E2', 'B1'], ['A1', 'E2']];
        play('bass', seq(roots.map(([r, f]) => `${r}:4n. r:8n r:8n ${r}:8n ${f}:4n`).join(' | '), 0.75), 8);
        play('piano', seq(`r:2n A4:8n C5:8n E5:8n D5:8n | C5:4n. A4:8n r:2n | r:4n G4:8n B4:8n D5:4n E5:8n D5:8n | C#5:2n. r:4n |
          r:2n A4:8n C5:8n F5:8n E5:8n | D5:4n. B4:8n r:2n | r:4n B4:8n D5:8n G5:4n F#5:8n E5:8n | E5:2n C#5:4n r:4n`, 0.55), 8);
        play('kick', grid('X......x..X.....', '16n', 0.9), 1, { tight: 1 });
        play('snare', grid('....X.......X...', '16n', 0.7), 1, { tight: 1 });
        play('hat', grid('X.x.X.xxX.x.X.x.', '16n', 0.6), 1);
        play('crackle', grid('x....x.......x..x.......x...x...', '32n', 0.8), 1);
      }
    },
    {
      id: 'fado', color: '#b3322e', title: 'Fado for two', sub: 'nylon guitar, Alfama at 2am', icon: 'guitar', bpm: 70, cutoff: 12000,
      build() {
        const bars = [['A2', 'E2', 'A3+C4+E4'], ['D3', 'A2', 'F3+A3+D4'], ['E2', 'B2', 'G#3+B3+D4'], ['A2', 'E2', 'A3+C4+E4'],
                      ['F2', 'C3', 'F3+A3+C4'], ['D3', 'A2', 'F3+A3+D4'], ['E2', 'B2', 'G#3+B3+D4'], ['A2', 'E2', 'A3+C4+E4']];
        play('guitar', seq(bars.map(([b, f, c]) => `${b}:8n ${c}:8n ${f}:8n ${c}:8n ${b}:8n ${c}:8n ${f}:8n ${c}:8n`).join(' | '), 0.38), 8, { strum: 1 });
        play('guitar', seq(`E4:8n A4:8n B4:8n C5:8n B4:4n. A4:8n | D5:4n. C5:8n B4:8n A4:8n F4:4n | G#4:4n. A4:8n B4:2n | C5:8n B4:8n A4:8n G#4:8n A4:2n |
          A4:8n C5:8n F5:8n E5:8n D5:4n. C5:8n | D5:8n C5:8n B4:8n A4:8n F4:4n A4:4n | B4:4n. G#4:8n E4:8n F4:8n G#4:4n | A4:2n. r:4n`, 0.85), 8, { legato: 1.4 });
      }
    },
    {
      id: 'april', color: '#e7b3c2', title: 'April, again', sub: 'solo piano, for the Shigatsu fans', icon: 'piano', bpm: 66, cutoff: 13000,
      build() {
        const lh = (a, b, c, d) => `${a}:8n ${b}:8n ${c}:8n ${b}:8n ${d}:8n ${b}:8n ${c}:8n ${b}:8n`;
        const L = [['C2', 'G2', 'E3', 'C3'], ['B1', 'G2', 'D3', 'B2'], ['A1', 'E2', 'C3', 'A2'], ['G1', 'E2', 'B2', 'G2'],
                   ['F1', 'C2', 'A2', 'F2'], ['E1', 'C2', 'G2', 'E2'], ['D2', 'A2', 'F3', 'D3'], ['G1', 'D2', 'B2', 'G2']];
        const left = L.map(x => lh(...x)).join(' | ') + ' | ' + L.slice(0, 7).map(x => lh(...x)).join(' | ') + ' | C2:8n G2:8n E3:8n G3:8n C4:2n';
        play('piano', seq(left, 0.3), 16, { legato: 1.8 });
        play('piano', seq(`E5:4n. D5:8n E5:4n G5:4n | D5:2n. B4:4n | C5:4n. B4:8n C5:4n E5:4n | B4:2n G4:2n |
          A4:4n C5:4n F5:4n. E5:8n | E5:2n D5:4n C5:4n | D5:4n. C5:8n D5:4n F5:4n | E5:2n D5:2n |
          G5:4n. F5:8n E5:4n G5:4n | F5:2n D5:2n | E5:4n. D5:8n C5:4n E5:4n | B4:2n. r:4n |
          A4+C5:4n C5+F5:4n F5+A5:4n. G5:8n | G5:2n E5:4n C5:4n | F5:4n E5:4n D5:4n G4:4n | C5+E5:1n`, 0.62), 16, { legato: 1.3 });
      }
    },
    {
      id: 'bossa', color: '#6aa58e', title: 'Two time zones', sub: 'bossa nova, one call, two kitchens', icon: 'cups', bpm: 128, cutoff: 11000,
      build() {
        const C = ['G3+B3+E4', 'G3+B3+E4', 'F3+A3+C4', 'F3+B3+D4', 'G3+B3+D4', 'G3+C#4+E4', 'F3+A3+C4', 'F3+B3+D4'];
        const R = [['C2', 'G1'], ['C2', 'G1'], ['D2', 'A1'], ['G1', 'D2'], ['E2', 'B1'], ['A1', 'E2'], ['D2', 'A1'], ['G1', 'D2']];
        const comp = C.map((c, i) => i % 2 === 0 ? `${c}:8n r:8n r:8n ${c}:8n r:8n r:8n ${c}:8n r:8n` : `r:8n r:8n ${c}:8n r:8n r:8n ${c}:8n r:8n r:8n`).join(' | ');
        play('guitar', seq(comp, 0.42), 8, { strum: 1 });
        play('bass', seq(R.map(([r, f]) => `${r}:4n. ${f}:8n ${f}:2n`).join(' | '), 0.7), 8);
        play('shaker', grid('X.x.X.x.X.x.X.x.', '16n', 0.7), 1);
        play('piano', seq(`E5:2n. D5:4n | E5:1n | F5:4n. E5:8n D5:2n | B4:1n | D5:4n. C5:8n B4:4n G4:4n | C#5:2n E5:2n | D5:2n. F5:4n | E5:2n D5:2n`, 0.5), 8, { legato: 1.1 });
      }
    },
    {
      id: 'waltz', color: '#c98a4a', title: 'Crumble waltz', sub: 'a little Christmas waltz with bells', icon: 'cookie', bpm: 100, sig: 3, cutoff: 13000,
      build() {
        const B = [['F2', 'A3+C4+F4'], ['D2', 'A3+D4+F4'], ['G2', 'A#3+D4+F4'], ['C2', 'A#3+E4+G4'], ['F2', 'A3+C4+F4'], ['A#1', 'A#3+D4+F4'], ['C2', 'A#3+E4+G4'], ['F2', 'A3+C4+F4']];
        play('piano', seq(B.map(([b, c]) => `${b}:4n ${c}:4n ${c}:4n`).join(' | '), 0.33), 8);
        play('piano', seq(`C5:4n F5:4n A5:4n | G5:2n F5:4n | F5:4n D5:4n A#4:4n | C5:2n. | A4:4n C5:4n F5:4n | D5:2n A#4:4n | G4:4n A#4:4n E5:4n | F5:2n.`, 0.6), 8, { legato: 1.2 });
        play('bell', seq(['A5', 'F5', 'F5', 'E5', 'A5', 'F5', 'E5', 'F5'].map(n => `${n}:4n r:4n r:4n`).join(' | '), 0.5), 8);
        play('shaker', grid('X.x.x.', '8n', 0.5), 1);
      }
    },
    {
      id: 'snow', color: '#9fb6d6', title: 'Snow on the calçada', sub: 'music box and soft piano', icon: 'snow', bpm: 62, cutoff: 13000, gain: 11,
      build() {
        const pads = ['A2+E3+G3+C4', 'F2+C3+E3+A3', 'C3+G3+B3+E4', 'G2+D3+E3+B3'];
        play('piano', seq(rep(pads.map(c => `${c}:1n`).join(' | '), 2), 0.26), 8, { legato: 1.2 });
        const arps = ['A5 C6 E6 G6 E6 C6 B5 G5', 'F5 A5 C6 E6 C6 A5 G5 E5', 'E5 G5 B5 D6 C6 B5 G5 E5', 'D5 G5 B5 E6 D6 B5 G5 D5'];
        play('bell', seq(arps.map(a => a.split(' ').map(n => n + ':8n').join(' ')).join(' | ') + ' | ' + rep('r:1n', 4), 0.55), 8);
        play('piano', seq(`r:1n | r:1n | r:1n | r:1n | E5:2n D5:2n | C5:1n | B4:2n. G4:4n | A4:1n`, 0.5), 8, { legato: 1.5 });
      }
    }
  ];

  async function start(id, onProgress) {
    await setup(onProgress);
    const Tone = T(), t = TRACKS.find(x => x.id === id);
    stop(true);
    Tone.Transport.bpm.value = t.bpm;
    Tone.Transport.timeSignature = t.sig || 4;
    Tone.Transport.swing = t.swing || 0; Tone.Transport.swingSubdivision = '16n';
    lp.frequency.rampTo(t.cutoff, 0.3);
    if (t.hiss) inst.hiss.start(); else inst.hiss.stop();
    t.build();
    bus.volume.cancelScheduledValues(Tone.now()); bus.volume.value = -40; bus.volume.rampTo(t.gain || 5, 1.2);
    Tone.Transport.position = 0; Tone.Transport.start('+0.1');
    current = id;
  }
  function stop(quick) {
    const Tone = T(); if (!Tone || !ready) return;
    parts.forEach(p => p.dispose()); parts = [];
    Tone.Transport.stop(); Tone.Transport.cancel(0);
    if (inst.hiss) inst.hiss.stop();
    if (!quick) current = null;
  }
  function pause() { const Tone = T(); if (!ready || !current) return; Tone.Transport.pause(); if (inst.hiss) inst.hiss.stop(); }
  function resume() { const Tone = T(); if (!ready || !current) return; Tone.Transport.start(); const t = TRACKS.find(x => x.id === current); if (t && t.hiss) inst.hiss.start(); }
  return { TRACKS, start, stop, pause, resume, setup, get current() { return current; } };
})();
