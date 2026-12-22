/* Jukebox: one original piece, "Last tram home", played live in the page with bundled samples
   (piano, electric bass) plus a few synthesized sounds. Every other record comes from Spotify, YouTube or her own files. */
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

      const piano = [];
      for (let o = 2; o <= 6; o++) ['A', 'C', 'Ds', 'Fs'].forEach(n => piano.push(n + o));
      const bass = ['As1','As2','As3','As4','Cs1','Cs2','Cs3','Cs4','Cs5','E1','E2','E3','E4','G1','G2','G3','G4'];
      inst.piano = sampler('piano', piano).connect(bus);
      inst.bass = sampler('bass', bass, { release: 0.6 }).connect(bus);
      inst.piano.volume.value = -2; inst.bass.volume.value = -6;

      const drums = new Tone.Filter(5200, 'lowpass').connect(bus);
      inst.kick = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 5, envelope: { attack: 0.001, decay: 0.38, sustain: 0, release: 0.1 }, volume: -8 }).connect(drums);
      const snBp = new Tone.Filter(1900, 'bandpass').connect(drums);
      inst.snare = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 }, volume: -10 }).connect(snBp);
      const hHp = new Tone.Filter(7200, 'highpass').connect(drums);
      inst.hat = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 }, volume: -22 }).connect(hHp);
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

  /* ---------- our own piece ---------- */
  const TRACKS = [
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
