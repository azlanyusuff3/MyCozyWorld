/* Kebal! — muzik asal, dimain terus guna synth. 1 token = 1/8 not, '-' = senyap, '.' = tahan not sebelum. */
window.KebalMusic = (() => {
'use strict';
const SONGS = {
  menu: { bpm: 112, chords: 'C G Am F C G F G', lead: ['G4 . E4 G4 C5 . B4 C5', 'D5 . B4 G4 - G4 A4 B4', 'C5 . A4 C5 E5 . D5 C5', 'A4 . . C5 - A4 G4 F4', 'E4 G4 C5 E5 D5 . C5 .', 'B4 . D5 . G4 . B4 .', 'A4 C5 F5 . E5 D5 C5 A4', 'B4 . G4 . B4 D5 - -'] },
  perang: { bpm: 126, chords: 'Am Am Dm E Am C F E Am G F E Dm Am E Am', lead: [
    'A4 - A4 B4 C5 - A4 -', 'E5 . C5 . A4 . - -', 'D5 - D5 E5 F5 - D5 -', 'E5 . D5 B4 G#4 . - -', 'A4 - C5 - E5 - A5 .', 'G5 . E5 . C5 . E5 .', 'F5 E5 F5 A5 - F5 C5 .', 'E5 . B4 . G#4 . B4 .',
    'C5 C5 - C5 B4 A4 - A4', 'B4 B4 - B4 A4 G4 - G4', 'A4 A4 - A4 C5 F5 - F5', 'E5 . G#4 . B4 . E5 .', 'F5 . D5 F5 A5 . F5 D5', 'E5 . C5 E5 A4 . C5 .', 'B4 C5 B4 A4 G#4 . E4 .', 'A4 - A4 - A4 . - -'] },
};
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
let ac, bus, nb, song = null, step = 0, next = 0, fast = 1, on = true, timer = 0;
function osc(t, f, d, type, v, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setValueAtTime(v, t + d * 0.55); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.02); }
function hit(t, f, d, v, type) { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(q); q.connect(g); g.connect(bus); s.start(t, Math.random() * 0.4, d); }
function play(t, e) {   // satu langkah 1/8
  const m = SONGS[song], bar = (step / 8 | 0) % m.chords.length, i = step % 8, ch = m.chords[bar], root = ch.replace('m', ''), r = hz(root + '2'), minor = ch.endsWith('m'), L = m.lead[bar];
  const n = L[i]; if (n !== '-' && n !== '.') { let k = 1; while (i + k < 8 && L[i + k] === '.') k++; const f = hz(n); osc(t, f, e * k * 0.92, 'square', 0.085); osc(t, f / 2, e * k * 0.92, 'triangle', 0.1); }
  if (i % 4 === 0) osc(t, i ? r * 0.75 : r, e * 1.5, 'triangle', 0.34);                    // tuba: um
  if (i % 4 === 2) for (const x of [1, 2 ** ((minor ? 3 : 4) / 12), 1.5]) osc(t, r * 2 * x, e * 0.6, 'sawtooth', 0.035);   // pah
  if (i === 0 || i === 4) osc(t, 120, 0.13, 'sine', 0.42, 45);
  if (song === 'perang') { if (i === 2 || i === 6) hit(t, 1500, 0.12, 0.2, 'highpass'); if (i === 7 || i === 3 && bar % 2) { hit(t, 1800, 0.05, 0.1, 'highpass'); hit(t + e / 2, 1800, 0.05, 0.13, 'highpass'); } if (fast > 1 && i % 2) hit(t, 6500, 0.04, 0.1, 'highpass'); }
  else if (i % 4 === 2) hit(t, 5000, 0.05, 0.1, 'highpass');
}
function pump() { if (!ac || !song || !on || document.hidden || ac.state !== 'running') { next = 0; return; } const e = 30 / (SONGS[song].bpm * fast); if (next < ac.currentTime) next = ac.currentTime + 0.06; while (next < ac.currentTime + 0.3) { play(next, e); step++; next += e; } }
for (const k in SONGS) { SONGS[k].chords = SONGS[k].chords.split(' '); SONGS[k].lead = SONGS[k].lead.map(b => b.split(' ')); }
return {
  SONGS,
  init(ctx, noise, dest) { if (ac) return; ac = ctx; nb = noise; bus = ac.createGain(); bus.gain.value = 0.55; bus.connect(dest); timer = setInterval(pump, 90); },
  set(name) { if (song !== name) { song = name; step = 0; next = 0; fast = 1; } }, tempo(x) { fast = x; }, enable(v) { on = v; if (bus) bus.gain.value = v ? 0.55 : 0; },
};
})();
