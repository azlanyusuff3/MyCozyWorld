/* Cozy Robo — lukisan robot. Setiap part ialah kepingan model 3D (alat/model.js) dalam atlas.webp, dicantum ikut sendi di sini.
   Robot menghadap kanan, tapak kaki di (0,0), y ke atas = negatif. Sudut anggota: 0 = tergantung ke bawah, PI/2 = menghala kanan. */
(root => {
  const { z: Z, m: MAP, f: FAIL } = root.CR_ATLAS, TAU = Math.PI * 2, KA = 1.08, KL = 1.17, KB = 1.2, L1 = 30 * KA, L2 = 30 * KA, P1 = 27 * KL, P2 = 27 * KL, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Warna untuk serpihan dan cahaya
  const PAL = { asas: { a: '#b06a4c', b: '#7d4735', m: '#8f8a8c', glow: '#ffc24a' }, gerudi: { a: '#ffb01e', b: '#d4601a', m: '#c9d2dc', glow: '#ff8a3c' }, spring: { a: '#2fb892', b: '#17736c', m: '#fff0d2', glow: '#a9ff5e' }, magnet: { a: '#e8323f', b: '#8c1a34', m: '#e9eef6', glow: '#6fd8ff' } };
  Object.assign(PAL, { api: { a: '#4a4256', b: '#ff5a1e', m: '#c3b8b0', glow: '#ffb84a' }, ais: { a: '#58b4f0', b: '#2a55a8', m: '#f2f8ff', glow: '#bdf0ff' }, elektrik: { a: '#4a45d8', b: '#ffe01f', m: '#d9def0', glow: '#fff27a' }, minyak: { a: '#8fa822', b: '#23201f', m: '#c9b27a', glow: '#c6ff2e' }, hantu: { a: '#f0eaf2', b: '#4a1f58', m: '#9a90a8', glow: '#ff6fe0' } });
  // TR = tahap rupa part yang sedang dilukis (0 lusuh, 1 kilat, 2 emas), setiap tahap ada atlas sendiri
  let c = null, TR = 0, SC = 1; const IMG = [], DARK = [], tier = lv => root.CR.tier(lv || 1), of = (p, fn) => { const o = TR; TR = tier(p.lv); fn(); TR = o; };
  const ready = Promise.all([0, 1, 2].map(h => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[h] = i; ok(); }; i.onerror = no; i.src = FAIL[h]; })));
  const gelap = h => { if (DARK[h]) return DARK[h]; const i = IMG[h], d = document.createElement('canvas'); d.width = i.width; d.height = i.height; const x = d.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(22,18,52,.3)'; x.fillRect(0, 0, i.width, i.height); return DARK[h] = d; }; // salinan gelap dibuat bila perlu sahaja
  // Lukis satu keping: sendi di (x,y), menghala sudut a, dipanjangkan k kali, far = sisi belakang (gelap)
  function put(n, x, y, a, k = 1, far = false) { const q = MAP[TR][n]; if (!q) return; c.save(); c.translate(x, y); if (SC !== 1) c.scale(SC, SC); if (k !== 1) { c.rotate(-a); c.scale(1, k); c.rotate(q[6]); } else c.rotate(q[6] - a); c.drawImage(far ? gelap(TR) : IMG[TR], q[0], q[1], q[2], q[3], -q[4] / Z, -q[5] / Z, q[2] / Z, q[3] / Z); c.restore(); }
  const ang = (x0, y0, x1, y1) => Math.atan2(x1 - x0, y1 - y0);
  function ik(x0, y0, x1, y1, a, b, side) { // sendi tengah untuk dua tulang panjang a dan b
    let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1; const D = clamp(d, Math.abs(a - b) + 6, a + b - 0.5); const u = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - u * u)), nx = dx / d, ny = dy / d; return [x0 + nx * u - ny * h * side, y0 + ny * u + nx * h * side, x0 + nx * D, y0 + ny * D, d - D];
  }
  const link = (n, x, y, a, len, far) => { if (len > 1) put(n, x, y, a, len / 40 / SC, far); };

  const skala = (k, fn) => { const o = SC; SC = k; fn(); SC = o; }; // besarkan keping (badan mecha: kepala kecil, bahu dan kaki besar)
  /* Lengan: bahu (x0,y0) ke sasaran (x1,y1). Lebihan jarak jadi omboh atau spring yang memanjang. */
  const arm = (...a) => skala(KA, () => arm0(...a));
  function arm0(kind, s, x0, y0, x1, y1, side, T, act, far, o) {
    const [ex, ey, hx, hy, over] = ik(x0, y0, x1, y1, L1, L2, side), a = ang(x0, y0, ex, ey), b = ang(ex, ey, hx, hy); put(s + '_atas', x0, y0, a, 1, far); let e = 0; const sn = Math.sin(b), cs = Math.cos(b);
    if (kind === 'T') e = s === 'spring' ? Math.max(0, over) : s === 'gerudi' && act ? (T % 4 < 2 ? 13 : 3) : Math.min(16, Math.max(0, over)); else e = s === 'spring' ? (act ? 15 : 5) : Math.min(14, Math.max(0, over));
    const wx = ex + sn * (L2 + e), wy = ey + cs * (L2 + e);
    if (e > 1) { if (s === 'spring') link('coil', ex + sn * L2, ey + cs * L2, b, e + 4, far); else link('rod', ex + sn * (L2 - 3), ey + cs * (L2 - 3), b, e + 6, far); }
    const end = () => { if (kind === 'S' && s === 'gerudi') put('mata_' + (Math.floor(T * (act ? 1.1 : 0.12)) % 6 + 6) % 6, wx, wy, b, 1, far); else put(`${s}_hujung${kind}`, wx, wy, b, 1, far); if (kind === 'S' && s === 'magnet' && !(o && o.gone)) { c.save(); c.translate(wx + sn * 21, wy + cs * 21); disc(c, act ? T * 3 : T * 0.4, far); c.restore(); } };
    if (kind === 'S' && s !== 'gerudi') { end(); put(`${s}_fore${kind}`, ex, ey, b, 1, far); } else { put(`${s}_fore${kind}`, ex, ey, b, 1, far); end(); }
    if (kind === 'T' && s === 'magnet' && act) zap(wx + sn * 36, wy + cs * 36, 15, T); skala(KB, () => put(s + '_bahu', x0, y0, clamp(a * 0.1, -0.12, 0.2), 1, far)); // bahu hampir tetap pada badan
  }
  function zap(x, y, r, T) { c.strokeStyle = '#a5ecff'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * 2.1 + T * 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.5 + 3, y + Math.sin(a) * r * 0.5 - 3); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } }
  function disc(ctx, T, far) { const o = c; c = ctx; put('cakera', 0, 0, T * 0.12, 1, far); c = o; }

  const leg = (...a) => skala(KL, () => leg0(...a));
  function leg0(s, hx, hy, fx, fy, far, T) {
    const ay = fy - 11.5 * KL; if (s === 'magnet') { const [kx, ky] = ik(hx, hy, fx, fy - 47 * KL, 22 * KL, 16 * KL, -1); put('magnet_paha', hx, hy, ang(hx, hy, kx, ky), 1, far); const b = clamp((fx - kx) * 0.02, -0.5, 0.5); glow(kx + Math.sin(b) * 47, ky + Math.cos(b) * 47, T + (far ? 20 : 0)); put('magnet_betis', kx, ky, b, 1, far); return; }
    const [kx, ky, ex, ey] = ik(hx, hy, fx, ay, P1, P2, -1), d = Math.hypot(fx - kx, ay - ky); put(s + '_tapak', fx, ay, 0, 1, far); put(s + '_betis', kx, ky, ang(kx, ky, fx, ay), s === 'spring' ? clamp(d / P2, 0.6, 1.6) : clamp(d / P2, 0.9, 1.2), far); put(s + '_paha', hx, hy, ang(hx, hy, kx, ky), 1, far);
  }
  function glow(x, y, T) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const k = (T * 0.035 + i / 3) % 1; c.globalAlpha = (1 - k) * 0.55; c.fillStyle = '#45ccff'; c.beginPath(); c.ellipse(x, y + k * 11, 12 - k * 2, 4 - k, 0, 0, TAU); c.fill(); } c.restore(); }

  /* Mata: dilukis atas satah depan visor, ikut unjuran kamera sebenar model.js (YAW .70, EL .10).
     Satah muka menghadap +x: bergerak ke kiri muka (z) = bergerak di skrin sebanyak (-UX, +UY). [depan visor, tinggi tengah, jarak mata, separuh tinggi, bentuk] */
  const YAW = 0.70, EL = 0.10, UX = Math.sin(YAW), UY = Math.cos(YAW) * Math.sin(EL), FX = Math.cos(YAW), FY = Math.sin(YAW) * Math.sin(EL);
  const unjur = (x, y, z) => [x * FX - z * UX, -(y * Math.cos(EL) - x * FY - z * UY)];
  const EYE = { asas: [23.6, 25, 9.5, 3.4, 0], gerudi: [24, 25, 9.5, 3.8, 0], spring: [29.1, 28, 10.5, 5.4, 1], magnet: [22.6, 26, 9.5, 3.6, 0], api: [23.6, 26, 9.5, 3.8, 0], ais: [29.1, 25, 10, 4.6, 1], elektrik: [23.6, 26, 9.5, 3.8, 0], minyak: [30.6, 27, 9.5, 4.2, 1], hantu: [28.1, 26, 8.5, 4.6, 0] };
  function eyes(s, mood, T) {
    const [X, Y, Z0, H0, bulat] = EYE[s], col = PAL[s].glow, [ox, oy] = unjur(X, Y, 0); c.save(); c.translate(ox, oy); c.transform(UX, -UY, 0, 1, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round'; // paksi x = kanan muka, y = ke bawah
    const kelip = T % 190 < 6, W0 = bulat ? 5 : 6.4; for (const d of [-1, 1]) { // -1 = sebelah kiri skrin
      const a = d * Z0; c.beginPath(); let isi = 1; const h = kelip ? 0.8 : H0;
      if (mood === 'ko') { c.moveTo(a - 5, -3.4); c.lineTo(a + 5, 3.4); c.moveTo(a + 5, -3.4); c.lineTo(a - 5, 3.4); isi = 0; } else if (mood === 'hurt') { c.moveTo(a + 5 * d, -3.6); c.lineTo(a - 4 * d, 0); c.lineTo(a + 5 * d, 3.6); isi = 0; } else if (mood === 'win') { c.moveTo(a - 5.6, 2.2); c.quadraticCurveTo(a, -5.6, a + 5.6, 2.2); isi = 0; } else if (mood === 'dizzy') { c.ellipse(a, 0, 5, 3.4, 0, T * 0.2, T * 0.2 + 4.6); isi = 0; }
      else if (bulat && mood !== 'mad') c.ellipse(a, 0, W0, h, 0, 0, TAU); else { const luar = mood === 'mad' ? -1.15 : -0.95, dalam = mood === 'mad' ? 0.05 : -0.45; c.moveTo(a + d * W0, h * luar); c.lineTo(a - d * W0, h * dalam); c.lineTo(a - d * W0 * 0.8, h * 0.85); c.lineTo(a + d * W0 * 0.72, h * 0.85); c.closePath(); } // mata mecha: tajam, dalam lebih rendah
      c.strokeStyle = c.fillStyle = col; c.globalAlpha = 0.3; c.lineWidth = isi ? 3.6 : 6; c.stroke(); c.globalAlpha = 1; if (isi) { c.fill(); if (!kelip) { c.globalAlpha = 0.7; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(a + d * 0.6, -h * 0.05, W0 * 0.34, h * 0.3, 0, 0, TAU); c.fill(); } } else { c.lineWidth = 2.6; c.stroke(); }
    } c.restore();
  }
  function socket(x, y, T) { // tempat part tercabut: wayar dan percik
    c.lineCap = 'round'; c.fillStyle = '#14101f'; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.fillStyle = '#3d4152'; c.beginPath(); c.arc(x, y, 7.6, 0, TAU); c.fill(); c.fillStyle = '#0c0a14'; c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill();
    for (const [col, a] of [['#ff5a4a', 0.4], ['#ffc83d', 1.5], ['#45ccff', 2.5]]) { const e = [x + Math.cos(a + Math.sin(T * 0.1) * 0.3) * 18, y + Math.sin(a) * 17 + 2]; for (const [w, k] of [[4.4, '#14101f'], [2.3, col]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 11, y + Math.sin(a) * 6, e[0], e[1]); c.stroke(); } c.fillStyle = '#e0a83a'; c.beginPath(); c.arc(e[0], e[1], 1.8, 0, TAU); c.fill(); }
    if (T % 23 < 4) { c.strokeStyle = '#fff6b0'; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 1.6 + T; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } c.stroke(); }
  }
  const track = (roll) => put('rantai_' + ((Math.floor(-roll / 2.4) % 4) + 4) % 4, 0, 0, 0);

  /* Robot penuh. b.parts = set setiap slot; v = pose; o.on(k) = part masih ada; o.look(k) = gegar part longgar */
  function draw(ctx, b, v, T, o) {
    if (!IMG[0]) return; o = o || {}; c = ctx; const S = k => b.parts[k].s, on = o.on || (() => true), fx = (k, fn) => { const f = o.look && o.look(k); c.save(); if (f) c.translate(f.dx, f.dy); of(b.parts[k], fn); c.restore(); }, hx = v.hip[0], hy = v.hip[1], legs = on('kaki'), ls = S('kaki'), act = v.act || '';
    c.save(); c.imageSmoothingQuality = 'high'; const up = legs && ls === 'gerudi' ? 9 : 0;
    const torso = fn => { c.save(); c.translate(hx, hy - 37 + up); c.rotate(v.lean || 0); fn(); c.restore(); }, SX = 27, SY = -23, NX = -25, NY = -18;
    // sisi jauh: senjata
    const far = act === 'H' && v.front; const weapon = () => torso(() => { if (!on('senjata')) return socket(SX, SY, T); fx('senjata', () => arm('S', S('senjata'), SX, SY, v.hw[0], v.hw[1], 1, T, act === 'H', !far, { gone: o.disc })); }); if (!far) weapon();
    if (!legs) socket(hx, hy + 8, T); else fx('kaki', () => { if (ls === 'gerudi') { c.translate((v.fa[0] + v.fb[0]) / 2, Math.min(0, Math.max(v.fa[1], v.fb[1]))); skala(KL, () => { put('gerudi_pinggul', hx - (v.fa[0] + v.fb[0]) / 2, hy + up - 1, 0); track(v.roll || 0); put('gerudi_rok', hx - (v.fa[0] + v.fb[0]) / 2, hy + up, 0); }); } else if (ls === 'hantu') skala(KL, () => { put('ekor', hx, hy + 5 + Math.sin(T * 0.07) * 2, clamp(((v.fa[0] + v.fb[0]) / 2 - hx) * 0.02 + (v.sway || 0), -0.7, 0.7)); put('hantu_rok', hx, hy, 0); }); else { leg(ls, hx + 10, hy, v.fb[0], v.fb[1] - 3, true, T); skala(KL, () => put(ls + '_pinggul', hx, hy, 0)); leg(ls, hx - 10, hy + 2, v.fa[0], v.fa[1], false, T); skala(KL, () => put(ls + '_rok', hx, hy, 0)); } });
    torso(() => {
      fx('badan', () => skala(1.14, () => put(S('badan') + '_badan', 0, 0, 0))); if (on('kepala')) fx('kepala', () => { c.translate(3 + (v.head || 0) * 0.6, -37); c.rotate(v.ha || 0); c.scale(0.96, 0.96); const s = S('kepala'); put(s + '_kepala', 0, 0, 0); eyes(s, o.mood || '', T); }); else socket(2, -37, T);
    }); if (far) weapon();
    torso(() => { if (!on('tangan')) socket(NX, NY, T); else fx('tangan', () => arm('T', S('tangan'), NX, NY, v.hl[0], v.hl[1], 1, T, act === 'L', false)); }); c.restore();
  }
  // Satu part sahaja (ikon, atau part yang terpelanting). Berpusat di 0,0.
  function part(ctx, k, s, T = 0, lv = 1) {
    if (!IMG[0]) return; c = ctx; TR = tier(lv); c.save(); c.imageSmoothingQuality = 'high';
    if (k === 'kepala') { c.translate(0, 28); put(s + '_kepala', 0, 0, 0); eyes(s, '', 30); } else if (k === 'badan') put(s + '_badan', 0, 0, 0); else if (k === 'tangan') arm('T', s, -34, -12, 26, -2, 1, 1, false, false); else if (k === 'senjata') arm('S', s, -44, -4, 12, -10, 1, 1, false, false);
    else if (s === 'gerudi') { c.translate(0, 25); track(0); } else if (s === 'hantu') put('ekor', 0, -30, 0); else { leg(s, 11, -40, 23, 36, true, 5); skala(KL, () => put(s + '_pinggul', 0, -42, 0)); leg(s, -11, -39, -17, 36, false, 5); skala(KL, () => put(s + '_rok', 0, -42, 0)); }
    c.restore();
  }
  const REST = { hip: [0, -74], fa: [-25, 0], fb: [25, 0], hl: [24, -2], hw: [76, -16], lean: 0, rot: 0 }, icons = {};
  function icon(k, s, lv) { // potong ruang kosong supaya part penuh satu ikon
    TR = tier(lv); const id = k + s + TR; if (icons[id]) return icons[id]; const a = document.createElement('canvas'), N = 520; a.width = a.height = N; const x = a.getContext('2d', { willReadFrequently: true }); x.translate(N / 2, N / 2); x.scale(2.4, 2.4); if (k === 'tangan' || k === 'senjata') { c = x; const K = k === 'tangan' ? 'T' : 'S', a = 2.25, sn = Math.sin(a), cs = Math.cos(a), end = () => { if (K === 'S' && s === 'gerudi') put('mata_0', sn * 30, cs * 30, a); else put(`${s}_hujung${K}`, sn * 32, cs * 32, a); }; x.translate(-34, 30); if (K === 'S' && s !== 'gerudi') end(); put(`${s}_fore${K}`, 0, 0, a); if (K === 'T' || s === 'gerudi') end(); if (K === 'S' && s === 'magnet') { x.translate(sn * 53, cs * 53); disc(x, 0); } } else part(x, k, s, 10, lv);
    const d = x.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) { const n = i >> 2, px = n % N, py = n / N | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = Math.max(w, h), o = document.createElement('canvas'), n = 200; o.width = o.height = n; const q = (n - 6) / m, y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, x0, y0, w, h, (n - w * q) / 2, (n - h * q) / 2, w * q, h * q); return icons[id] = o.toDataURL();
  }
  const shot = (ctx, n, lv, a) => { const o = c; c = ctx; TR = tier(lv); put(n, 0, 0, a); c = o; };
  root.BOT = { PAL, draw, part, disc, shot, icon, REST, ready };
})(window);
