/* Cozy Fighters — muzik. Semua lagu ditulis sendiri dalam not (tiada fail audio), dimainkan dengan synth.
   Not = darjah skala (0 = root, 7 = root oktaf atas). '-' = tahan, '.' = senyap. 8 petak = satu bar, 16 bar satu pusingan. */
(root => {
  const L = s => s.trim().split('|').map(b => b.trim().split(/\s+/));
  const SONGS = {
    menu: { bpm: 98, root: 65, sc: [0, 2, 4, 5, 7, 9, 11], ch: [0, 5, 3, 4, 0, 5, 3, 4, 3, 4, 2, 5, 1, 4, 0, 0], ld: 'pluck', cp: 'pluck', sw: 0.12, v: 0.8,
      k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', b: '0..0..4.0...4.2.', c: '..x...x...x...x.',
      m: L('4 - - 2 4 - 7 -|5 - - 4 2 - . .|5 - 7 5 3 - 5 -|4 - - - . . . .|4 - - 2 4 - 7 -|9 - - 7 5 - . .|7 - 5 3 5 - 3 -|1 - 4 - 6 - . .|7 - 9 7 5 - 3 -|8 - 6 - 4 - . .|6 - 8 6 4 - 2 -|7 - - 5 2 - . .|5 - 3 - 8 - 5 -|6 - 8 - 4 - 1 -|0 2 4 2 7 - 4 -|7 - - - . . . .') },
    forest: { bpm: 126, root: 67, sc: [0, 2, 4, 5, 7, 9, 11], ch: [0, 4, 5, 3, 0, 4, 3, 4, 5, 3, 0, 4, 5, 3, 4, 4], ld: 'flute', cp: 'pluck', v: 1,
      k: 'x...x...x...x...', s: '....x.......x..x', h: '..x...x...x...x.', b: '0.0.4.0.0.0.4.2.', c: '..x..x....x..x..',
      m: L('4 - 2 4 7 - 4 2|6 - 4 6 8 - 6 4|7 - 5 7 9 - 7 5|8 7 5 3 4 - . .|4 - 2 4 7 - 4 2|6 - 8 6 4 - 1 -|3 5 7 5 8 7 5 3|4 - - 6 7 - . .|9 - 9 8 7 - 5 -|7 - 7 5 3 - 5 -|4 - 7 - 9 - 7 4|8 - - 6 4 - . .|9 - 9 8 7 - 5 -|10 - 9 7 5 - 7 -|8 6 4 6 8 9 10 8|11 - 8 - 6 - 4 .') },
    desert: { bpm: 118, root: 62, sc: [0, 1, 4, 5, 7, 8, 10], ch: [0, 0, 1, 0, 0, 1, 6, 0, 3, 3, 0, 0, 1, 6, 0, 0], ld: 'reed', cp: 'pluck', v: 1,
      k: 'x..x..x.x.....x.', s: '....x.....x.x...', h: 'x.xxx.xxx.xxx.xx', b: '0..0..0.4.....2.', c: '......x.......x.',
      m: L('4 - 5 4 3 2 1 -|0 - 1 2 3 - 2 -|5 - 3 5 7 - 5 3|4 3 2 1 0 - . .|4 - 5 4 3 2 1 -|3 - 5 - 8 - 7 5|6 - 8 6 4 - 3 -|2 1 0 1 0 - . .|7 - - 8 7 5 3 -|5 - 7 5 3 - 5 -|4 - - 5 4 2 0 -|2 - 4 2 1 - 0 -|5 - 3 5 8 - 7 -|6 - 8 - 6 5 4 3|4 5 4 3 2 3 2 1|0 - - - . . . .') },
    snow: { bpm: 122, root: 69, sc: [0, 2, 3, 5, 7, 8, 10], ch: [0, 5, 2, 6, 0, 5, 6, 6, 3, 0, 5, 6, 3, 2, 5, 6], ld: 'bell', cp: 'pad', v: 1,
      k: 'x.....x.x.......', s: '....x.......x...', h: '..x.x.x...x.x.xx', b: '0...0.4.0...0.4.', c: 'x...............',
      m: L('7 - 4 - 2 - 4 -|9 - 7 - 5 - 7 -|6 - 4 6 9 - 8 -|8 - - 6 8 - . .|7 - 4 - 2 4 7 -|9 - 11 9 7 - 5 -|8 - 6 8 10 - 8 6|8 - - - 6 - . .|10 - 7 10 9 - 7 -|9 - 7 - 4 - . .|9 - 7 9 12 - 9 -|10 - 8 - 6 - 8 -|10 - 7 10 12 - 10 -|11 - 9 - 6 - 4 -|7 9 7 5 7 - 9 -|8 - 10 - 8 - 6 .') },
    volcano: { bpm: 148, root: 61, sc: [0, 2, 3, 5, 7, 8, 11], ch: [0, 0, 5, 4, 0, 0, 3, 4, 5, 5, 0, 0, 3, 3, 4, 4], ld: 'brass', cp: 'stab', v: 1,
      k: 'x..x..x.x..x..x.', s: '....x.......x.xx', h: 'x.x.x.x.x.x.x.x.', b: '0.00.00.0.00.00.', c: 'x.....x.........',
      m: L('0 - - 2 4 - 2 -|7 - 6 - 4 - . .|5 - - 7 9 - 7 -|8 - 6 - 4 - . .|0 - - 2 4 - 7 -|9 - 8 7 6 - 7 -|10 - 9 - 7 - 5 -|6 - 8 - 11 - . .|12 - - 11 9 - 7 -|5 - 7 - 9 - 7 -|11 - - 9 7 - 4 -|2 - 4 - 7 - . .|10 - - 9 7 - 5 -|3 5 7 5 10 9 7 5|6 - 8 6 11 - 8 -|13 - 11 - 8 6 4 .') },
  };
  const hz = (S, d, o = 0) => 440 * 2 ** ((S.root + S.sc[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + o) - 69) / 12);

  /* ---- Alat muzik ---- */
  function osc(X, t, f, type, len, vol, a, cut, cut2) {
    const o = X.ac.createOscillator(), g = X.ac.createGain(); let n = g; o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(len, a + 0.03)); o.connect(g);
    if (cut) { n = X.ac.createBiquadFilter(); n.type = 'lowpass'; n.frequency.setValueAtTime(cut, t); n.frequency.exponentialRampToValueAtTime(cut2 || cut, t + len); g.connect(n); }
    n.connect(X.bus); o.start(t); o.stop(t + Math.max(len, a + 0.03) + 0.02); return o;
  }
  const VO = {
    pluck(X, t, f, len, v) { osc(X, t, f, 'triangle', 0.32, v, 0.004); osc(X, t, f * 4, 'sine', 0.07, v * 0.35, 0.002); },
    flute(X, t, f, len, v) { const o = osc(X, t, f, 'triangle', len + 0.1, v * 1.05, 0.025), l = X.ac.createOscillator(), g = X.ac.createGain(); l.frequency.value = 5.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * 0.008, t + 0.25); l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + len + 0.15); osc(X, t, f * 2, 'sine', len, v * 0.22, 0.02); },
    reed(X, t, f, len, v) { osc(X, t, f, 'sawtooth', len + 0.08, v * 0.62, 0.018, 1700, 900); osc(X, t, f * 1.006, 'square', len + 0.05, v * 0.2, 0.02, 1500, 800); },
    bell(X, t, f, len, v) { osc(X, t, f, 'sine', 0.8, v, 0.003); osc(X, t, f * 2, 'sine', 0.45, v * 0.35, 0.003); osc(X, t, f * 5.4, 'sine', 0.12, v * 0.13, 0.002); },
    brass(X, t, f, len, v) { for (const d of [0.996, 1.004]) osc(X, t, f, 'sawtooth', len + 0.1, v * 0.5, 0.02, 2600, 800).frequency.value = f * d; },
    pad(X, t, f, len, v) { osc(X, t, f, 'triangle', 1.9, v * 0.75, 0.25, 1400); },
    stab(X, t, f, len, v) { osc(X, t, f, 'sawtooth', 0.2, v * 0.6, 0.004, 1800, 400); },
  };
  function hiss(X, t, f, len, v, type) { const s = X.ac.createBufferSource(), b = X.ac.createBiquadFilter(), g = X.ac.createGain(); s.buffer = X.nb; b.type = type || 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(b); b.connect(g); g.connect(X.bus); s.start(t, Math.random() * 0.5, len + 0.03); }
  function thump(X, t, f, len, v) { const o = osc(X, t, f, 'sine', len, v, 0.002); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.36, t + len * 0.7); }

  // Satu petak 1/16. hot = nyawa nipis: hi-hat rapat, bes lebih kuat.
  function step(X, S, n, t, hot) {
    const q = n % 16, bar = Math.floor(n / 16) % 16, ch = S.ch[bar], d = 60 / S.bpm / 4, desert = S === SONGS.desert;
    if (S.k[q] === 'x') thump(X, t, S === SONGS.volcano ? 150 : 125, 0.17, 0.5);
    if (S.s[q] === 'x') desert ? hiss(X, t, 2100, 0.07, 0.2, 'bandpass') : (hiss(X, t, 1500, 0.11, S === SONGS.menu ? 0.09 : 0.17), thump(X, t, 210, 0.07, 0.12));
    if (S.h[q] === 'x' || hot) hiss(X, t, 7500, 0.035, q % 4 ? 0.045 : 0.07);
    if (bar % 8 === 7 && q > 11) thump(X, t, 230 - (q - 12) * 30, 0.14, 0.28); // gendang isi hujung rangkap
    if (S.b[q] !== '.') osc(X, t, hz(S, ch + +S.b[q], -2), S === SONGS.volcano ? 'sawtooth' : 'triangle', d * 2.2, hot ? 0.34 : 0.28, 0.006, S === SONGS.volcano ? 620 : 900, 260);
    if (S.c[q] === 'x') for (const k of [0, 2, 4]) VO[S.cp](X, t, hz(S, ch + k, ch > 3 ? -1 : 0), d * 2, S.cp === 'pad' ? 0.075 : 0.06);
    if (q % 2 === 0) { const b = S.m[bar], i = q / 2, v = b[i]; if (v !== '-' && v !== '.') { let len = 1; while (b[i + len] === '-') len++; VO[S.ld](X, t, hz(S, +v), d * 2 * len * 0.92, S.ld === 'bell' ? 0.15 : 0.13); } }
  }
  function player(ac, out, nb) {
    const bus = ac.createGain(); bus.gain.value = 0; bus.connect(out); const X = { ac, bus, nb }; let cur = null, n = 0, next = 0, on = true, lv = -1;
    const vol = (v, t) => { if (v === lv) return; lv = v; bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(v, ac.currentTime, t); };
    return { set on(v) { on = v; }, tick(name, hot) {
      if (ac.state !== 'running') return; const S = on && SONGS[name], now = ac.currentTime; if (!S) { vol(0, 0.07); cur = null; return; }
      if (cur !== name) { cur = name; n = 0; next = now + 0.18; } if (next < now - 0.15) next = now + 0.05; vol(0.9 * S.v, 0.05);
      while (next < now + 0.18) { step(X, S, n, Math.max(now, next + (S.sw && n % 2 ? 60 / S.bpm / 4 * S.sw : 0)), hot); n = (n + 1) % 256; next += 60 / S.bpm / 4 / (hot ? 1.06 : 1); }
    }, get now() { return cur; } };
  }
  root.CF_MUSIC = { SONGS, step, player };
})(window);
