/* Cozy Robo — muzik asal, ditulis dalam not (tiada fail audio). Darjah skala, '-' tahan, '.' senyap. 8 petak satu bar. */
(root => {
  const L = s => s.trim().split('|').map(b => b.trim().split(/\s+/));
  const SONG = {
    menu: { bpm: 96, root: 57, sc: [0, 2, 3, 5, 7, 9, 10], ch: [0, 3, 0, 6, 0, 3, 5, 4], k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx', b: '0.4.0.2.', v: 0.7,
      m: L('4 - 2 4 7 - 4 .|5 - 3 5 7 - . .|4 - 2 0 2 - 4 -|6 - 4 6 1 - . .|4 - 2 4 7 - 9 .|10 - 9 7 5 - . .|9 - 7 5 7 - 5 -|4 - - - . . . .') },
    fight: { bpm: 138, root: 52, sc: [0, 2, 3, 5, 7, 8, 10], ch: [0, 0, 5, 6, 0, 0, 3, 4], k: 'x..xx...', s: '..x...x.', h: 'xxxxxxxx', b: '00.00.40', v: 0.85,
      m: L('7 . 7 6 7 . 4 .|2 - 4 - 7 - 9 -|7 . 7 9 10 . 9 7|8 - 6 - 4 - . .|11 . 11 9 7 . 4 .|7 - 9 - 11 - 14 -|12 . 10 9 7 . 5 7|8 - 4 - 6 8 11 .') },
  };
  root.CR_MUSIC = (ac, out, nb) => {
    const bus = ac.createGain(); bus.gain.value = 0.3; bus.connect(out); let cur = null, i = 0, at = 0;
    const osc = (f, t, d, v, ty, f1) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.03); };
    const nz = (t, d, v, hz) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = hz; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5, d + 0.03); };
    const hz = (S, d, o) => 440 * 2 ** ((S.root + 12 * (o + Math.floor(d / 7)) + S.sc[((d % 7) + 7) % 7] - 69) / 12);
    return { on: true, tick(n) {
      if (!this.on || ac.state !== 'running') n = null; if (n !== cur) { cur = n; i = 0; at = ac.currentTime + 0.08; } if (!cur) return; const S = SONG[cur], st = 30 / S.bpm; if (at < ac.currentTime - 0.3) at = ac.currentTime + 0.05;
      while (at < ac.currentTime + 0.16) {
        const q = i % 8, b = Math.floor(i / 8) % S.m.length, bar = S.m[b], ch = S.ch[b], pass = Math.floor(i / 8 / S.m.length);
        if (S.k[q] === 'x') osc(140, at, 0.16, 0.95 * S.v, 'sine', 42); if (S.s[q] === 'x') { nz(at, 0.13, 0.5 * S.v, 1500); osc(520, at, 0.06, 0.18, 'square', 300); } if (S.h[q] === 'x') nz(at, 0.035, q % 2 ? 0.1 : 0.2, 7000);
        if (S.b[q] !== '.') osc(hz(S, ch + +S.b[q], -1), at, st * 0.9, 0.5 * S.v, 'sawtooth'); if (q % 4 === 2) for (const d of [0, 2, 4]) osc(hz(S, ch + d, 0), at, st * 0.8, 0.1, 'triangle');
        if (bar[q] !== '-' && bar[q] !== '.' && pass % 3 !== 2) { let l = 1; while (q + l < 8 && bar[q + l] === '-') l++; osc(hz(S, +bar[q], 1), at, st * l * 0.95, 0.24, 'square'); }
        if (q === 0 && b % 2 === 0) { osc(1900, at, 0.25, 0.05, 'triangle'); osc(2740, at, 0.2, 0.035, 'triangle'); } // dentingan besi
        i++; at += st;
      }
    } };
  };
})(window);
