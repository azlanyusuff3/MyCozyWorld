/* Ular Buncit — lagu asal, dimain synth ala marimba. 1 token = 1/8 not, '-' = senyap. */
window.UlarMuzik = (() => {
'use strict';
const BPM = 116, CH = 'C Am F G C Em F G'.split(' '), LEAD = ['E5 - G5 - C5 - E5 G5', 'A5 - G5 E5 C5 - - -', 'F5 - A5 - F5 E5 D5 -', 'D5 E5 D5 B4 G4 - - -', 'E5 - G5 - C6 - B5 G5', 'G5 - E5 - B4 - E5 -', 'A5 G5 F5 - A4 C5 F5 -', 'G5 - D5 B4 G4 - B4 D5'].map(b => b.split(' '));
const S = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => 440 * 2 ** ((S[n[0]] + (n[1] - 4) * 12 - 9) / 12);
let ac, bus, on = true, k = 0, next = 0;
function nada(t, f, d, v, type) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.02); }
function pump() {
  if (!ac || !on || document.hidden || ac.state !== 'running') { next = 0; return; }
  const e = 30 / BPM; if (next < ac.currentTime) next = ac.currentTime + 0.05;
  for (; next < ac.currentTime + 0.3; next += e, k++) {
    const b = (k >> 3) % CH.length, i = k % 8, c = CH[b], r = hz(c[0] + 3), n = LEAD[b][i];
    if (n !== '-' && (k >> 6) % 3 !== 2) { nada(next, hz(n), 0.32, 0.13, 'sine'); nada(next, hz(n) * 4, 0.07, 0.03, 'sine'); }
    if (i === 0 || i === 3 || i === 6) nada(next, r / 2, 0.3, 0.2, 'triangle');
    if (i % 2) nada(next, r * [1, c.endsWith('m') ? 2 ** (3 / 12) : 2 ** (4 / 12), 1.5, 2][i >> 1], 0.2, 0.06, 'triangle');
  }
}
return { init(c, d) { if (ac) return; ac = c; bus = c.createGain(); bus.gain.value = on ? 0.5 : 0; bus.connect(d); setInterval(pump, 90); }, enable(v) { on = v; if (bus) bus.gain.value = v ? 0.5 : 0; } };
})();
