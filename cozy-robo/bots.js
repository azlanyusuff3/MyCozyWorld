/* Cozy Robo — lukisan robot. Semua dilukis dalam kod, tiada fail gambar.
   Robot menghadap kanan, tapak kaki di (0,0), y ke atas = negatif. Setiap set ada warna & bentuk sendiri supaya part curi nampak jelas. */
(root => {
  const INK = '#1b1726', TAU = Math.PI * 2;
  const PAL = {
    asas: { a: '#b9785a', b: '#8b5442', c: '#d9c3a3', m: '#8f8a8c', glow: '#ffd66b' },
    gerudi: { a: '#ffb526', b: '#d9791b', c: '#3a3442', m: '#c9d2dc', glow: '#ff8a3c' },
    spring: { a: '#3fc7a4', b: '#1f8f86', c: '#fff0d2', m: '#d7dde2', glow: '#b8ff7a' },
    magnet: { a: '#ef4a5b', b: '#b02650', c: '#e9eef6', m: '#8fa2c4', glow: '#6fd8ff' },
  };
  let c = null;
  const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  // Isi + bayang + garisan tepi. y0..y1 = julat cahaya
  function ink(col, y0, y1, lw = 3.6) { const g = c.createLinearGradient(-8, y0, 8, y1); g.addColorStop(0, mix(col, 0.34)); g.addColorStop(0.38, col); g.addColorStop(1, mix(col, -0.34)); c.fillStyle = g; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const box = (x, y, w, h, r, col, lw) => { rr(x, y, w, h, r); ink(col, y, y + h, lw); };
  const ball = (x, y, r, col, lw) => { c.beginPath(); c.arc(x, y, r, 0, TAU); ink(col, y - r, y + r, lw); };
  const poly = (p, col, lw) => { let a = 1e9, b = -1e9; c.beginPath(); p.forEach(([x, y], i) => { i ? c.lineTo(x, y) : c.moveTo(x, y); a = Math.min(a, y); b = Math.max(b, y); }); c.closePath(); ink(col, a, b, lw); };
  const bolt = (x, y, r = 2.6) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#0005'; c.fill(); c.beginPath(); c.arc(x - 0.7, y - 0.7, r * 0.6, 0, TAU); c.fillStyle = '#fff9'; c.fill(); };
  const shine = (x, y, w, h) => { c.fillStyle = '#ffffff5e'; rr(x, y, w, h, Math.min(w, h) / 2); c.fill(); };
  function pipe(x0, y0, x1, y1, w, col) { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = mix(col, -0.12); c.lineWidth = w; c.stroke(); const n = Math.hypot(x1 - x0, y1 - y0) || 1, ox = (y1 - y0) / n * w * 0.2, oy = -(x1 - x0) / n * w * 0.2, s = oy > 0 ? -1 : 1; c.strokeStyle = mix(col, 0.42); c.lineWidth = w * 0.28; c.beginPath(); c.moveTo(x0 + ox * s, y0 + oy * s); c.lineTo(x1 + ox * s, y1 + oy * s); c.stroke(); }
  function coil(x0, y0, x1, y1, w, col, n) { // spring: lilitan ikut panjang
    const L = Math.hypot(x1 - x0, y1 - y0) || 1; n = n || Math.max(4, Math.round(L / 11)); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [lw, st] of [[8.5, INK], [4.6, mix(col, -0.3)]]) { c.lineWidth = lw; c.strokeStyle = st; c.beginPath(); for (let i = 0; i < n; i++) { const a = L * i / n; c.moveTo(a, w); c.lineTo(a + L / n * 0.55, -w); } c.stroke(); }
    for (const [lw, st] of [[9, INK], [5.2, col], [1.6, mix(col, 0.6)]]) { c.lineWidth = lw; c.strokeStyle = st; c.beginPath(); for (let i = 0; i < n; i++) { const a = L * i / n; c.moveTo(a + L / n * 0.55, -w); c.lineTo(a + L / n, w); } c.stroke(); }
    c.restore();
  }
  function knee(x0, y0, x1, y1, l, side) { const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), l * 2 - 0.5) || 1, h = Math.sqrt(Math.max(0, l * l - d * d / 4)); return [x0 + dx / 2 - dy / d * h * side, y0 + dy / 2 + dx / d * h * side]; }
  function drill(L, r, T, col = '#cfd7e0') { // kon gerudi menghala +x, alur berpusing
    poly([[0, -r], [L, 0], [0, r]], col); c.save(); c.beginPath(); c.moveTo(0, -r); c.lineTo(L, 0); c.lineTo(0, r); c.closePath(); c.clip(); c.strokeStyle = '#4b5568'; c.lineWidth = 3.4;
    const ph = (T * 0.55) % 13; for (let x = -13 + ph; x < L; x += 13) { const k = 1 - x / L; c.beginPath(); c.moveTo(x, -r * k - 3); c.quadraticCurveTo(x + 9, 0, x - 1, r * k + 3); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(0, -r); c.lineTo(L, 0); c.lineTo(0, r); c.closePath(); c.lineWidth = 3.6; c.strokeStyle = INK; c.stroke();
  }
  function horseshoe(r, w, col) { // magnet U, hujung ke +x
    const p = () => { c.beginPath(); c.moveTo(r * 0.75, -r); c.lineTo(0, -r); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true); c.lineTo(r * 0.75, r); }; c.lineCap = 'butt'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = w + 7; p(); c.stroke(); c.fillStyle = INK; c.fillRect(r * 0.6, -r - w / 2 - 3.5, r * 0.75, w + 7); c.fillRect(r * 0.6, r - w / 2 - 3.5, r * 0.75, w + 7);
    c.strokeStyle = col; c.lineWidth = w; p(); c.stroke(); c.strokeStyle = mix(col, 0.45); c.lineWidth = w * 0.24; c.beginPath(); c.arc(0, 0, r + w * 0.2, Math.PI * 1.02, Math.PI * 1.48); c.stroke();
    c.fillStyle = '#eef3f8'; c.fillRect(r * 0.75, -r - w / 2, r * 0.48, w); c.fillRect(r * 0.75, r - w / 2, r * 0.48, w);
  }
  function arcs(x, y, r, T, col) { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = ((T * 0.03 + i / 3) % 1); c.globalAlpha *= 1; c.save(); c.globalAlpha = (1 - k) * 0.8; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + k * r, 9 + k * 13, 3 + k * 3, 0, 0, TAU); c.stroke(); c.restore(); } }

  /* ---------- Kepala (pusat leher 0,0) ---------- */
  function eyes(mood, x, y, T, col, big = 1) { // skrin mata
    box(x, y, 36, 21, 8, '#1f2438', 3); c.save(); c.shadowColor = col; c.shadowBlur = 0; c.strokeStyle = c.fillStyle = col; c.lineWidth = 3.4; c.lineCap = 'round'; const L = x + 12, R = x + 26, Y = y + 10.5;
    if (mood === 'ko') for (const a of [L, R]) { c.beginPath(); c.moveTo(a - 4, Y - 4); c.lineTo(a + 4, Y + 4); c.moveTo(a + 4, Y - 4); c.lineTo(a - 4, Y + 4); c.stroke(); }
    else if (mood === 'hurt') { c.beginPath(); c.moveTo(L - 4, Y - 4); c.lineTo(L + 3, Y); c.lineTo(L - 4, Y + 4); c.moveTo(R + 4, Y - 4); c.lineTo(R - 3, Y); c.lineTo(R + 4, Y + 4); c.stroke(); }
    else if (mood === 'win') for (const a of [L, R]) { c.beginPath(); c.arc(a, Y + 3, 4.5, Math.PI, 0); c.stroke(); }
    else if (mood === 'dizzy') for (const a of [L, R]) { c.beginPath(); c.arc(a, Y, 4.4, T * 0.2, T * 0.2 + 4.6); c.stroke(); }
    else { const bl = T % 190 < 6 ? 0.15 : 1; for (const a of [L, R]) { c.beginPath(); c.ellipse(a, Y, 4 * big, 5.6 * bl * big, 0, 0, TAU); c.fill(); } if (mood === 'mad') { c.fillStyle = '#1f2438'; c.beginPath(); c.moveTo(L - 7, Y - 9); c.lineTo(L + 6, Y - 9); c.lineTo(L + 6, Y - 1.5); c.lineTo(L - 7, Y - 6); c.moveTo(R + 7, Y - 9); c.lineTo(R - 6, Y - 9); c.lineTo(R - 6, Y - 1.5); c.lineTo(R + 7, Y - 6); c.fill(); } }
    c.restore();
  }
  const HEAD = {
    asas(P, T, md) { pipe(0, 4, 0, -6, 9, P.m); poly([[-25, -44], [27, -44], [31, -6], [-28, -6]], P.m); box(-31, -12, 65, 9, 4, P.a); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(0, -45, 22, Math.PI * 1.08, -0.08 * Math.PI); c.stroke(); c.strokeStyle = P.c; c.lineWidth = 3.4; c.stroke(); shine(-20, -39, 5, 20); eyes(md, -4, -36, T, P.glow); bolt(-18, -8); },
    gerudi(P, T, md) { pipe(0, 4, 0, -8, 13, P.c); c.save(); c.translate(2, -50); c.rotate(-Math.PI / 2 + 0.28); drill(34, 12, T * (md === 'mad' ? 2 : 0.4)); c.restore(); c.beginPath(); c.moveTo(-31, -24); c.bezierCurveTo(-30, -62, 32, -62, 33, -24); c.closePath(); ink(P.a, -56, -22); box(-29, -28, 62, 24, 9, P.c); box(-34, -30, 74, 8, 4, P.b); eyes(md, -2, -26, T, P.glow); shine(-19, -48, 16, 6); },
    spring(P, T, md, o) { const b = Math.sin(T * 0.13) * 3 + (o || 0); coil(0, 6, b * 0.6, -16, 8, P.m, 3); c.save(); c.translate(b, -12 - Math.abs(b) * 0.4); c.rotate(b * 0.02); coil(-9, -36, -16 - b, -58, 4, P.m, 3); ball(-16 - b, -62, 7, '#ff6f61', 3); box(-29, -42, 58, 42, 19, P.a); box(-33, -27, 9, 17, 4, P.b, 3); eyes(md, -8, -33, T, P.glow, 1.08); shine(-18, -37, 18, 5); c.fillStyle = '#ff9d8a99'; c.beginPath(); c.arc(-14, -9, 4, 0, TAU); c.fill(); c.restore(); },
    magnet(P, T, md) { pipe(0, 4, 0, -8, 10, P.m); c.save(); c.translate(-1, -50); c.rotate(-Math.PI / 2); horseshoe(15, 12, P.a); c.restore(); box(-28, -45, 57, 40, 13, P.c); box(-28, -13, 57, 9, 4, P.m, 3); eyes(md, -5, -39, T, P.glow); shine(-22, -40, 5, 18); if (T % 70 < 9) { c.strokeStyle = P.glow; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-17, -70); c.lineTo(-6, -65 - T % 5); c.lineTo(3, -73 + T % 4); c.lineTo(15, -68); c.stroke(); } },
  };
  /* ---------- Badan (pusat 0,0; atas -36, bawah 32) ---------- */
  const BODY = {
    asas(P) { box(-35, -36, 70, 67, 10, P.a); c.fillStyle = P.b; c.fillRect(-33, -17, 66, 6); c.fillRect(-33, 9, 66, 6); shine(-28, -31, 6, 54); box(-2, -9, 28, 16, 3, P.c, 3); c.fillStyle = INK; for (const x of [4, 11, 18]) c.fillRect(x, -5, 3, 8); bolt(-26, 23); bolt(27, 23); c.fillStyle = '#5d352c77'; c.beginPath(); c.ellipse(-14, 20, 10, 5, 0.4, 0, TAU); c.fill(); },
    gerudi(P, T, k) { poly([[-37, -33], [30, -36], [42, -10], [36, 31], [-37, 31]], P.a); c.save(); rr(-35, 12, 72, 15, 1); c.clip(); c.fillStyle = P.c; c.fillRect(-37, 12, 80, 15); c.fillStyle = P.a; for (let x = -48; x < 50; x += 20) { c.beginPath(); c.moveTo(x, 28); c.lineTo(x + 14, 11); c.lineTo(x + 24, 11); c.lineTo(x + 10, 28); c.fill(); } c.restore(); box(-4, -24, 33, 24, 5, P.c, 3); for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(255,${120 + i * 40},60,${0.55 + 0.35 * Math.sin(T * 0.1 + i)})`; c.fillRect(1, -19 + i * 6, 23, 3); } box(-46, -30, 13, 30, 5, P.c, 3); shine(-29, -28, 6, 32); },
    spring(P, T, k) { c.beginPath(); c.ellipse(0, -3, 39, 35, 0, 0, TAU); ink(P.a, -38, 32); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -14 + i * 13, 39 - Math.abs(i - 1) * 2, 7, 0, 0.12, Math.PI - 0.12); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = i === 1 ? '#fff7e2' : P.c; c.lineWidth = 4.6; c.stroke(); } shine(-24, -28, 9, 17); },
    magnet(P, T, k) { box(-34, -36, 68, 67, 22, P.c); box(-38, -6, 76, 11, 5, P.a, 3); ball(7, -2, 18, '#232a44'); const g = c.createRadialGradient(7, -2, 1, 7, -2, 15), a = 0.75 + 0.25 * Math.sin(T * 0.12); g.addColorStop(0, '#fff'); g.addColorStop(0.35, P.glow); g.addColorStop(1, '#2a7fd000'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(7, -2, 15, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 2.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(7, -2, 11.5, T * 0.08 + i * 2.09, T * 0.08 + i * 2.09 + 0.9); c.stroke(); } shine(-27, -29, 6, 20); },
  };
  /* ---------- Tangan (bahu → tangan) ---------- */
  function atEnd(x0, y0, x1, y1, fn) { c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y1 - y0, x1 - x0)); fn(); c.restore(); }
  const ARM = {
    asas(P, x0, y0, x1, y1) { const [kx, ky] = knee(x0, y0, x1, y1, 34, -1); pipe(x0, y0, kx, ky, 9, P.m); pipe(kx, ky, x1, y1, 9, P.m); ball(kx, ky, 8, P.a, 3); ball(x0, y0, 13, P.a); bolt(x0, y0, 4); atEnd(kx, ky, x1, y1, () => { box(-9, -9, 14, 18, 4, P.b, 3); poly([[4, -13], [20, -13], [27, -4], [17, -3], [6, -2]], P.m, 3); poly([[4, 13], [20, 13], [27, 4], [17, 3], [6, 2]], P.m, 3); }); },
    gerudi(P, x0, y0, x1, y1, T, k) { const [kx, ky] = knee(x0, y0, x1, y1, 35, -1); pipe(x0, y0, kx, ky, 15, P.c); pipe(kx, ky, x1, y1, 11, P.m); atEnd(kx, ky, x1, y1, () => { box(-26, -13, 30, 26, 6, P.a); c.fillStyle = P.c; c.fillRect(-19, -11, 5, 22); c.fillRect(-9, -11, 5, 22); const j = k ? (T % 4 < 2 ? 6 : 0) : 0; box(3 + j, -9, 22, 18, 3, P.m, 3); box(21 + j, -13, 10, 26, 4, '#e6ecf2', 3); }); ball(x0, y0, 15, P.a); bolt(x0, y0, 4); },
    spring(P, x0, y0, x1, y1) { coil(x0, y0, x1, y1, 8, P.m); atEnd(x0, y0, x1, y1, () => { box(-9, -12, 13, 24, 4, P.c, 3); c.beginPath(); c.ellipse(16, 0, 19, 18, 0, 0, TAU); ink('#ff6f61', -18, 18); c.beginPath(); c.ellipse(11, -13, 11, 7, -0.25, 0, TAU); ink('#ff8878', -20, -6, 3); shine(16, -11, 11, 5); }); ball(x0, y0, 14, P.a); bolt(x0, y0, 4); },
    magnet(P, x0, y0, x1, y1, T, k) { const [kx, ky] = knee(x0, y0, x1, y1, 34, -1); for (let i = 1; i <= 2; i++) ball(x0 + (kx - x0) * i / 2.6, y0 + (ky - y0) * i / 2.6, 9, P.m, 3); ball(kx, ky, 11, P.c, 3); ball(kx + (x1 - kx) * 0.45, ky + (y1 - ky) * 0.45, 9, P.m, 3); atEnd(kx, ky, x1, y1, () => { c.translate(4, 0); horseshoe(12, 11, P.a); if (k) { c.strokeStyle = P.glow; c.lineWidth = 3; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(16, 0, 14 + i * 9, -0.6, 0.6); c.stroke(); } } }); ball(x0, y0, 14, P.a); bolt(x0, y0, 4); },
  };
  /* ---------- Senjata (dipegang tangan hujung) ---------- */
  function hold(P, x0, y0, x1, y1, col) { const [kx, ky] = knee(x0, y0, x1, y1, 32, 1); pipe(x0, y0, kx, ky, 10, P.m); pipe(kx, ky, x1, y1, 10, P.m); ball(kx, ky, 8, col, 3); ball(x0, y0, 12, col); }
  const WEAPON = {
    asas(P, T) { box(-9, -6, 56, 12, 5, P.m); c.beginPath(); c.moveTo(43, -9); c.lineTo(55, -19); c.lineTo(74, -17); c.lineTo(65, -6); c.lineTo(66, 6); c.lineTo(74, 16); c.lineTo(56, 19); c.lineTo(43, 9); c.closePath(); ink(P.m, -19, 19); c.fillStyle = '#9a5a3f99'; c.beginPath(); c.ellipse(25, 1, 8, 3, 0, 0, TAU); c.fill(); shine(-2, -4, 36, 3); },
    gerudi(P, T, k) { box(-20, -17, 40, 34, 8, P.a); c.fillStyle = P.c; c.fillRect(-13, -15, 6, 30); box(17, -20, 11, 40, 4, P.c, 3); c.save(); c.translate(28, 0); drill(54, 18, T * (k ? 3 : 0.6)); c.restore(); shine(-3, -13, 15, 5); },
    spring(P, T, k) { box(-14, -5, 42, 10, 4, P.b); coil(26, 0, 42 + (k ? 9 : 0), 0, 9, P.m, 3); c.save(); c.translate(56 + (k ? 9 : 0), 0); box(-15, -30, 32, 60, 9, P.a); box(-18, -33, 38, 13, 5, P.c, 3); box(-18, 20, 38, 13, 5, P.c, 3); shine(-9, -16, 6, 30); c.restore(); },
    magnet(P, T, k, gone) { box(-14, -9, 27, 18, 5, P.m, 3); if (!gone) { c.save(); c.translate(31, 0); disc(P, T); c.restore(); } else { c.strokeStyle = P.glow; c.lineWidth = 3; c.beginPath(); c.arc(18, 0, 10, -1, 1); c.stroke(); } },
  };
  function disc(P, T) { c.rotate(T * 0.12); c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 22 : 29; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); ink(P.m, -28, 28); c.beginPath(); c.arc(0, 0, 14, 0, TAU); ink(P.a, -14, 14, 3); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; bolt(Math.cos(a) * 10, Math.sin(a) * 10, 2.4); } ball(0, 0, 5.5, P.glow, 2.4); }
  /* ---------- Kaki (pinggul → tapak) ---------- */
  const LEG = {
    asas(P, hx, hy, fx, fy, dim) { const [kx, ky] = knee(hx, hy, fx, fy - 12, 28, -1); pipe(hx, hy, kx, ky, 11, dim ? mix2(P.m) : P.m); pipe(kx, ky, fx, fy - 12, 11, dim ? mix2(P.m) : P.m); ball(kx, ky, 8, dim ? P.b : P.a, 3); c.beginPath(); c.moveTo(fx - 16, fy); c.lineTo(fx - 14, fy - 17); c.lineTo(fx + 6, fy - 18); c.quadraticCurveTo(fx + 25, fy - 15, fx + 25, fy); c.closePath(); ink(dim ? P.b : P.a, fy - 18, fy); },
    spring(P, hx, hy, fx, fy, dim) { coil(hx, hy, fx, fy - 13, 9, dim ? '#9aa8ae' : P.m, 5); c.beginPath(); c.moveTo(fx - 19, fy); c.quadraticCurveTo(fx - 19, fy - 19, fx, fy - 19); c.quadraticCurveTo(fx + 25, fy - 18, fx + 26, fy); c.closePath(); ink(dim ? P.b : '#ff6f61', fy - 19, fy); c.fillStyle = P.c; c.fillRect(fx - 17, fy - 5, 41, 4); },
    magnet(P, hx, hy, fx, fy, dim, T) { pipe(hx, hy, fx, fy - 34, 10, dim ? mix2(P.m) : P.m); c.save(); c.translate(fx, fy - 30); c.rotate(Math.PI / 2); horseshoe(12, 11, dim ? P.b : P.a); c.restore(); arcs(fx, fy - 9, 9, T + (dim ? 20 : 0), P.glow); },
  };
  const mix2 = h => { const n = parseInt(h.slice(1), 16), f = v => Math.round(v * 0.72).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); };
  function track(P, T, roll) { // kaki rantai
    rr(-52, -44, 104, 44, 21); ink(P.c, -44, 0); c.save(); rr(-52, -44, 104, 44, 21); c.setLineDash([9, 7]); c.lineDashOffset = -roll; c.lineWidth = 5; c.strokeStyle = '#7d8494'; c.stroke(); c.restore(); rr(-42, -35, 84, 26, 13); ink(P.b, -35, -9, 3);
    for (const x of [-27, 0, 27]) { ball(x, -21, 10.5, P.a, 3); c.save(); c.translate(x, -21); c.rotate(roll * 0.09); c.fillStyle = INK; c.fillRect(-7, -1.5, 14, 3); c.fillRect(-1.5, -7, 3, 14); c.restore(); }
  }
  function socket(x, y, T) { // tempat part tercabut: wayar & percik
    ball(x, y, 9, '#454154', 3); c.lineCap = 'round'; for (const [col, a] of [['#ff6f61', 0.4], ['#ffd34d', 1.5], ['#6fd8ff', 2.5]]) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 6, x + Math.cos(a + Math.sin(T * 0.1) * 0.3) * 17, y + Math.sin(a) * 16 + 2); c.stroke(); }
    if (T % 23 < 4) { c.strokeStyle = '#fff6b0'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 1.6 + T; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); } c.stroke(); }
  }

  /* Robot penuh. b.parts = set setiap slot; v = pose; on(k) = part masih ada; look(k) = {a: kelip longgar/putih 0..1} */
  function draw(ctx, b, v, T, o) {
    o = o || {}; c = ctx; const P = k => PAL[b.parts[k].s], S = k => b.parts[k].s, on = o.on || (() => true), fx = (k, fn) => { const f = o.look && o.look(k); c.save(); if (f) { if (f.dx) c.translate(f.dx, f.dy); if (f.filter) c.filter = f.filter; } fn(); c.restore(); };
    c.save(); 
    const hx = v.hip[0], hy = v.hip[1], legOn = on('kaki'), ls = S('kaki');
    c.save(); // kaki
    if (!legOn) socket(hx, hy + 10, T);
    else if (ls === 'gerudi') fx('kaki', () => { pipe(hx, hy, v.fa[0] * 0.5 + v.fb[0] * 0.5, -34, 20, P('kaki').c); c.translate((v.fa[0] + v.fb[0]) / 2, Math.min(0, Math.max(v.fa[1], v.fb[1]))); track(P('kaki'), T, v.roll || 0); });
    else fx('kaki', () => { LEG[ls](P('kaki'), hx + 9, hy, v.fb[0], v.fb[1], true, T); LEG[ls](P('kaki'), hx - 9, hy, v.fa[0], v.fa[1], false, T); });
    c.restore();
    c.save(); c.translate(hx, hy - 32); c.rotate(v.lean || 0);
    // senjata di bahu jauh (belakang badan)
    if (!on('senjata')) socket(24, -20, T); else fx('senjata', () => { hold(P('senjata'), 22, -20, v.hw[0], v.hw[1], P('senjata').a); c.save(); c.translate(v.hw[0], v.hw[1]); c.rotate(v.wa); WEAPON[S('senjata')](P('senjata'), T, v.act === 'H', o.disc); c.restore(); });
    if (on('kepala')) fx('kepala', () => { c.translate(4 + (v.head || 0), -36); c.rotate(v.ha || 0); HEAD[S('kepala')](P('kepala'), T, o.mood || '', v.bob); }); else socket(4, -38, T);
    fx('badan', () => BODY[S('badan')](P('badan'), T));
    if (!on('tangan')) socket(-16, -18, T); else fx('tangan', () => ARM[S('tangan')](P('tangan'), -16, -18, v.hl[0], v.hl[1], T, v.act === 'L'));
    c.restore(); c.restore();
  }
  // Satu part sahaja (ikon, atau part yang terpelanting). Berpusat di 0,0, saiz lebih kurang 100.
  function part(ctx, k, s, T = 0) {
    c = ctx; const P = PAL[s]; c.save();
    if (k === 'kepala') { c.translate(0, s === 'magnet' ? 38 : s === 'asas' ? 34 : 36); HEAD[s](P, 30, '', 0); }
    else if (k === 'badan') BODY[s](P, T);
    else if (k === 'tangan') ARM[s](P, -32, 13, 18, -6, T, 0);
    else if (k === 'senjata') { c.translate(s === 'magnet' ? -16 : -28, 0); if (s === 'magnet') c.scale(1.15, 1.15); WEAPON[s](P, T, 0); }
    else if (s === 'gerudi') { c.scale(0.9, 0.9); c.translate(0, 22); track(P, T, 0); }
    else { LEG[s](P, 15, -34, 24, 34, true, T); LEG[s](P, -15, -34, -20, 34, false, T); }
    c.restore();
  }
  const REST = { hip: [0, -58], fa: [-20, 0], fb: [20, 0], hl: [34, 4], hw: [50, 6], wa: -0.5, lean: 0, rot: 0 };
  const icons = {};
  function icon(k, s) { // potong ruang kosong supaya part penuh satu ikon
    const id = k + s; if (icons[id]) return icons[id]; const a = document.createElement('canvas'), Z = 400; a.width = a.height = Z; const x = a.getContext('2d', { willReadFrequently: true }); x.translate(Z / 2, Z / 2); x.scale(2.2, 2.2); part(x, k, s, 10);
    const d = x.getImageData(0, 0, Z, Z).data; let x0 = Z, y0 = Z, x1 = 0, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) { const n = i >> 2, px = n % Z, py = n / Z | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = Math.max(w, h), o = document.createElement('canvas'), n = 180; o.width = o.height = n; const q = (n - 8) / m; o.getContext('2d').drawImage(a, x0, y0, w, h, (n - w * q) / 2, (n - h * q) / 2, w * q, h * q); return icons[id] = o.toDataURL();
  }
  root.BOT = { PAL, draw, part, disc: (ctx, T) => { c = ctx; c.save(); disc(PAL.magnet, T); c.restore(); }, icon, REST };
})(window);
