/* Cozy Robo — lukisan robot. Setiap part ialah kepingan model 3D (alat/model.js) dalam atlas.webp, dicantum ikut sendi di sini.
   Robot menghadap kanan, tapak kaki di (0,0), y ke atas = negatif. Sudut anggota: 0 = tergantung ke bawah, PI/2 = menghala kanan. */
(root => {
  const { z: Z, m: MAP, f: FAIL } = root.CR_ATLAS, TAU = Math.PI * 2, KA = 1.08, KL = 1.17, KB = 1.2, L1 = 30 * KA, L2 = 30 * KA, P1 = 27 * KL, P2 = 27 * KL, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Warna untuk serpihan dan cahaya
  const PAL = { asas: { a: '#b06a4c', b: '#7d4735', m: '#8f8a8c', glow: '#ffc24a' }, gerudi: { a: '#ffb01e', b: '#d4601a', m: '#c9d2dc', glow: '#ff8a3c' }, spring: { a: '#2fb892', b: '#17736c', m: '#fff0d2', glow: '#a9ff5e' }, magnet: { a: '#e8323f', b: '#8c1a34', m: '#e9eef6', glow: '#6fd8ff' } };
  Object.assign(PAL, { api: { a: '#4a4256', b: '#ff5a1e', m: '#c3b8b0', glow: '#ffb84a' }, ais: { a: '#58b4f0', b: '#2a55a8', m: '#f2f8ff', glow: '#bdf0ff' }, elektrik: { a: '#4a45d8', b: '#ffe01f', m: '#d9def0', glow: '#fff27a' }, minyak: { a: '#8fa822', b: '#23201f', m: '#c9b27a', glow: '#c6ff2e' }, hantu: { a: '#f0eaf2', b: '#4a1f58', m: '#9a90a8', glow: '#ff6fe0' } });
  PAL.garuda = { a: '#2467c4', b: '#2f9a45', m: '#ffcb2a', glow: '#ff5236' };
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
  /* Lengan: bahu (x0,y0) ke sasaran (x1,y1). Lebihan jarak jadi omboh, spring yang memanjang, atau penumbuk yang terbang.
     o.pegang(x,y,b) melukis senjata sebelum jari, jadi jari nampak menggenggam. */
  const FIST = 1.16; const arm = (...a) => skala(KA, () => arm0(...a));
  function arm0(s, x0, y0, x1, y1, side, T, act, far, o) {
    const [ex, ey, hx, hy, over] = ik(x0, y0, x1, y1, L1, L2, side), a = ang(x0, y0, ex, ey), b = ang(ex, ey, hx, hy); put(s + '_atas', x0, y0, a, 1, far); const sn = Math.sin(b), cs = Math.cos(b), lebih = Math.max(0, over);
    const roket = s === 'garuda' && lebih > 45, e = s === 'spring' || roket ? lebih : s === 'gerudi' && act ? (T % 4 < 2 ? 13 : 3) : Math.min(16, lebih), wx = ex + sn * (L2 + e), wy = ey + cs * (L2 + e);
    if (e > 1 && !roket) { if (s === 'spring') link('coil', ex + sn * L2, ey + cs * L2, b, e + 4, far); else link('rod', ex + sn * (L2 - 3), ey + cs * (L2 - 3), b, e + 6, far); }
    put(s + '_foreT', ex, ey, b, 1, far); if (o && o.pegang) { const l = TR; o.pegang(wx + sn * 16, wy + cs * 16, b); TR = l; SC = KA; }
    if (roket) api(wx + sn * 2, wy + cs * 2, b + Math.PI, 15, 40, T); skala(KA * FIST, () => put(s + '_hujungT', wx, wy, b, 1, far)); if (s === 'magnet' && act) zap(wx + sn * 40, wy + cs * 40, 15, T); skala(KB, () => put(s + '_bahu', x0, y0, clamp(a * 0.1, -0.12, 0.2), 1, far)); // bahu hampir tetap pada badan
  }
  // Senjata: asal = genggaman, a = arah (PI/2 = kanan)
  function senjata(s, x, y, a, T, act, far, gone, k = 0.92) {
    const sn = Math.sin(a), cs = Math.cos(a); skala(k, () => { if (s === 'gerudi') put('mata_' + (Math.floor(T * (act ? 1.1 : 0.12)) % 6 + 6) % 6, x + sn * 42 * k, y + cs * 42 * k, a, 1, far); put(s + '_senjata', x, y, a, 1, far); if (s === 'magnet' && !gone) { c.save(); c.translate(x + sn * 45 * k, y + cs * 45 * k); disc(c, act ? T * 3 : T * 0.4, far); c.restore(); } });
  }
  // Api jet: lidah api bergaris tepi, menghala sudut a
  function api(x, y, a, w, h, T) {
    c.save(); c.translate(x, y); c.rotate(-a); c.lineJoin = 'round'; const g = (n, i) => Math.sin(T * 0.55 + i * 2.3 + n) * 0.16 + 1; for (const [k, col] of [[1, '#ef3b24'], [0.68, '#ff9326'], [0.36, '#ffe98a']]) { const W = w * k, H = h * k; c.beginPath(); c.moveTo(-W, 0); c.quadraticCurveTo(-W * 1.25, H * 0.4, -W * 0.72, H * 0.78 * g(1, k)); c.lineTo(-W * 0.36, H * 0.5); c.lineTo(0, H * 1.12 * g(2, k)); c.lineTo(W * 0.36, H * 0.5); c.lineTo(W * 0.72, H * 0.74 * g(3, k)); c.quadraticCurveTo(W * 1.25, H * 0.4, W, 0); c.closePath(); if (k === 1) { c.lineWidth = 4; c.strokeStyle = '#14101f'; c.stroke(); } c.fillStyle = col; c.fill(); } c.restore();
  }
  function zap(x, y, r, T) { c.strokeStyle = '#a5ecff'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * 2.1 + T * 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.5 + 3, y + Math.sin(a) * r * 0.5 - 3); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } }
  function disc(ctx, T, far) { const o = c; c = ctx; put('cakera', 0, 0, T * 0.12, 1, far); c = o; }

  let BOOST = 0; const leg = (...a) => skala(KL, () => leg0(...a));
  function leg0(s, hx, hy, fx, fy, far, T) {
    if (s === 'garuda') { fy -= 13; api(fx + 5 * KL, fy - 1, 0, 14, 17 + Math.min(26, Math.max(0, -fy - 20) * 0.5 + (BOOST || 0)), T + (far ? 9 : 0)); }
    const ay = fy - 11.5 * KL; if (s === 'magnet') { const [kx, ky] = ik(hx, hy, fx, fy - 47 * KL, 22 * KL, 16 * KL, -1); put('magnet_paha', hx, hy, ang(hx, hy, kx, ky), 1, far); const b = clamp((fx - kx) * 0.02, -0.5, 0.5); glow(kx + Math.sin(b) * 47, ky + Math.cos(b) * 47, T + (far ? 20 : 0)); put('magnet_betis', kx, ky, b, 1, far); return; }
    const [kx, ky, ex, ey] = ik(hx, hy, fx, ay, P1, P2, -1), d = Math.hypot(fx - kx, ay - ky); put(s + '_tapak', fx, ay, 0, 1, far); put(s + '_betis', kx, ky, ang(kx, ky, fx, ay), s === 'spring' ? clamp(d / P2, 0.6, 1.6) : clamp(d / P2, 0.9, 1.2), far); put(s + '_paha', hx, hy, ang(hx, hy, kx, ky), 1, far);
  }
  function glow(x, y, T) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const k = (T * 0.035 + i / 3) % 1; c.globalAlpha = (1 - k) * 0.55; c.fillStyle = '#45ccff'; c.beginPath(); c.ellipse(x, y + k * 11, 12 - k * 2, 4 - k, 0, 0, TAU); c.fill(); } c.restore(); }

  /* Mata: dilukis atas satah depan visor, ikut unjuran kamera sebenar model.js (YAW .70, EL .10).
     Satah muka menghadap +x: bergerak ke kiri muka (z) = bergerak di skrin sebanyak (-UX, +UY). [depan visor, tinggi tengah, jarak mata, separuh tinggi, bentuk] */
  const YAW = 0.70, EL = 0.10, UX = Math.sin(YAW), UY = Math.cos(YAW) * Math.sin(EL), FX = Math.cos(YAW), FY = Math.sin(YAW) * Math.sin(EL);
  const unjur = (x, y, z) => [x * FX - z * UX, -(y * Math.cos(EL) - x * FY - z * UY)];
  const EYE = { asas: [23.6, 25, 9.5, 3.4, 0], gerudi: [24, 25, 9.5, 3.8, 0], spring: [29.1, 28, 10.5, 5.4, 1], magnet: [22.6, 26, 9.5, 3.6, 0], api: [23.6, 26, 9.5, 3.8, 0], ais: [29.1, 25, 10, 4.6, 1], elektrik: [23.6, 26, 9.5, 3.8, 0], minyak: [30.6, 27, 9.5, 4.2, 1], garuda: [26.1, 26, 10, 4.6, 0], hantu: [28.1, 26, 8.5, 4.6, 0] };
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

  /* Robot penuh. b.parts = set setiap slot; v = pose; o.on(k) = part masih ada; o.look(k) = gegar part longgar.
     Kanan (tanR, kakR) = sisi dekat, kiri (tanL, kakL) = sisi jauh. o.hold = siapa pegang senjata: tanR / tanL / B / null */
  const BX = -15, BY = -34; // cangkuk senjata belakang
  const jauh = s => s === 'api' || s === 'minyak' || s === 'magnet'; // senjata tembak
  function draw(ctx, b, v, T, o) {
    if (!IMG[0]) return; o = o || {}; c = ctx; const S = k => b.parts[k].s, on = o.on || (() => true), m = b.parts.senjata.m || 'L', hold = o.hold !== undefined ? o.hold : m === 'B' ? 'B' : m === 'R' ? 'tanR' : 'tanL', act = v.act || '', hit = act === 'H', ws = S('senjata');
    const fx = (k, fn) => { const f = o.look && o.look(k); c.save(); if (f) c.translate(f.dx, f.dy); of(b.parts[k], fn); c.restore(); }, hx = v.hip[0], hy = v.hip[1] - (['kakR', 'kakL'].every(k => !on(k) || S(k) === 'garuda') && (on('kakR') || on('kakL')) ? 13 : 0), R = on('kakR'), L = on('kakL'), r0 = S('kakR'), l0 = S('kakL'), trak = R && L && r0 === 'gerudi' && l0 === 'gerudi', kabus = R && L && r0 === 'hantu' && l0 === 'hantu', bd = S('badan');
    c.save(); c.imageSmoothingQuality = 'high'; BOOST = v.boost || 0; const up = trak ? 9 : 0, SX = 27, SY = -23, NX = -25, NY = -18;
    const torso = fn => { c.save(); c.translate(hx, hy - 37 + up); c.rotate(v.lean || 0); fn(); c.restore(); };
    // senjata belakang jenis pukul: tangan capai dan hayun masa Hentam
    const capai = hold === 'B' && hit && !jauh(ws) ? (on('tanL') ? 'tanL' : on('tanR') ? 'tanR' : null) : null, pakai = hold === 'B' ? capai : hold, wa = Math.PI / 2 - v.wa;
    const lengan = (k, x0, y0, h, far) => torso(() => { if (!on(k)) return socket(x0, y0, T); const w = pakai === k && on('senjata') ? (x, y) => fx('senjata', () => senjata(ws, x, y, wa, T, hit, far && !(hit && v.front), o.disc)) : null; fx(k, () => arm(S(k), x0, y0, h[0], h[1], 1, T, act === 'L' && v.arm === k, far, { pegang: w })); });
    lengan('tanL', SX, SY, v.hL, true);
    const gendong = on('senjata') && !pakai, meriam = gendong && jauh(ws); // senapang duduk atas bahu macam meriam, yang lain diselit di belakang
    if (gendong && !meriam) torso(() => fx('senjata', () => senjata(ws, BX - 6, BY - 8, hit && !capai ? wa : Math.PI + 0.5, T, hit, false, o.disc, 0.9))); else if (!on('senjata') && m === 'B') torso(() => socket(BX, BY, T));
    const kaki = (k, far) => { const s = S(k), x = far ? hx + 10 : hx - 10, y = far ? hy : hy + 2, f = far ? v.fb : v.fa; if (!on(k)) socket(x, hy + 12, T); else fx(k, () => leg(s, x, y, f[0], f[1] - (far ? 3 : 0), far, T)); };
    const pinggang = n => of(b.parts.badan, () => skala(KL, () => put(bd + n, hx, hy + (trak ? up : 0), 0)));
    if (trak) { fx('kakR', () => { const mx = (v.fa[0] + v.fb[0]) / 2; c.translate(mx, Math.min(0, Math.max(v.fa[1], v.fb[1]))); skala(KL, () => { put('gerudi_menara', hx - mx, hy + up - 1, 0); track(v.roll || 0); }); }); pinggang('_rok'); }
    else if (kabus) { pinggang('_pinggul'); fx('kakR', () => skala(KL, () => put('ekor', hx, hy + 5 + Math.sin(T * 0.07) * 2, clamp(((v.fa[0] + v.fb[0]) / 2 - hx) * 0.02 + (v.sway || 0), -0.7, 0.7)))); pinggang('_rok'); }
    else { kaki('kakL', true); pinggang('_pinggul'); kaki('kakR', false); pinggang('_rok'); }
    torso(() => {
      fx('badan', () => skala(1.14, () => put(bd + '_badan', 0, 0, 0))); if (on('kepala')) fx('kepala', () => { c.translate(3 + (v.head || 0) * 0.6, -37); c.rotate(v.ha || 0); c.scale(0.96, 0.96); const s = S('kepala'); put(s + '_kepala', 0, 0, 0); eyes(s, o.mood || '', T); }); else socket(2, -37, T);
      if (meriam) fx('senjata', () => { c.fillStyle = '#14101f'; c.fillRect(-47, -44, 13, 24); c.fillStyle = '#4a5064'; c.fillRect(-44, -44, 7, 24); senjata(ws, -52, -44, Math.PI / 2 - v.wb, T, hit, false, o.disc, 0.8); });
    });
    lengan('tanR', NX, NY, v.hR, false); c.restore();
  }
  // Satu part sahaja (ikon, atau part yang terpelanting). Berpusat di 0,0. k = slot atau jenis part.
  function part(ctx, k, s, T = 0, lv = 1) {
    if (!IMG[0]) return; c = ctx; TR = tier(lv); k = root.CR.kind(k); BOOST = 0; c.save(); c.imageSmoothingQuality = 'high';
    if (k === 'kepala') { c.translate(0, 28); put(s + '_kepala', 0, 0, 0); eyes(s, '', 30); } else if (k === 'badan') put(s + '_badan', 0, 0, 0); else if (k === 'tangan') arm(s, -34, -12, 26, -2, 1, 1, false, false); else if (k === 'senjata') senjata(s, -24, 12, 2.05, T, false, false, false, 0.9);
    else leg(s, -8, -36, 4, 38, false, 5);
    c.restore();
  }
  const REST = { hip: [0, -74], fa: [-25, 0], fb: [25, 0], hR: [22, 4], hL: [60, -10], wa: -0.85, wb: -0.35, lean: 0, rot: 0 }, icons = {};
  function icon(k, s, lv) { // potong ruang kosong supaya part penuh satu ikon
    k = root.CR.kind(k);     TR = tier(lv); const id = k + s + TR; if (icons[id]) return icons[id]; const a = document.createElement('canvas'), N = 520; a.width = a.height = N; const x = a.getContext('2d', { willReadFrequently: true }); x.translate(N / 2, N / 2); x.scale(2.4, 2.4); if (k === 'tangan') { c = x; const a = 2.25, sn = Math.sin(a), cs = Math.cos(a); x.translate(-34, 30); put(s + '_foreT', 0, 0, a); skala(FIST, () => put(s + '_hujungT', sn * 32, cs * 32, a)); } else if (k === 'senjata') { c = x; x.scale(0.82, 0.82); senjata(s, -36, 34, 2.3, 0, false, false, false, 1); } else part(x, k, s, 10, lv);
    const d = x.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) { const n = i >> 2, px = n % N, py = n / N | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = Math.max(w, h), o = document.createElement('canvas'), n = 200; o.width = o.height = n; const q = (n - 6) / m, y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, x0, y0, w, h, (n - w * q) / 2, (n - h * q) / 2, w * q, h * q); return icons[id] = o.toDataURL();
  }
  // Permata bersegi: warna ikut jenis, bentuk makin bersegi dan berbingkai emas bila makin besar
  const GC = { merah: [352, 88], biru: [212, 90], hijau: [146, 72], kuning: [45, 98] }, gems = {};
  function gem(id) {
    if (gems[id]) return gems[id]; const g = root.CR.gemOf(id), [h, s] = GC[g.c], o = document.createElement('canvas'); o.width = o.height = 160; const x = o.getContext('2d'), n = [4, 6, 6, 8, 8][g.lv - 1], R = [44, 48, 54, 58, 60][g.lv - 1], sy = [1.18, 1.12, 1, 1, 1][g.lv - 1], P = (r, i, dy = 0) => { const a = (i + 0.5) / n * TAU - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r * sy + dy]; }; x.translate(80, 80); x.lineJoin = 'round';
    const poli = (r, col, w) => { x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(...P(r, i)); x.closePath(); if (w) { x.lineWidth = w; x.strokeStyle = col; x.stroke(); } else { x.fillStyle = col; x.fill(); } };
    poli(R, '#14101f', g.lv > 2 ? 24 : 12); if (g.lv > 2) { poli(R, '#a8690f', 15); poli(R + 1, '#ffd04a', 9); if (g.lv > 3) for (let i = 0; i < n; i++) { const [a, b] = P(R + 3, i); x.beginPath(); x.arc(a, b, g.lv > 4 ? 7.5 : 5.5, 0, TAU); x.fillStyle = '#14101f'; x.fill(); x.beginPath(); x.arc(a, b, g.lv > 4 ? 5 : 3.4, 0, TAU); x.fillStyle = '#fff2b8'; x.fill(); } }
    for (let i = 0; i < n; i++) { const a = P(R, i), b = P(R, i + 1), c1 = P(R * 0.56, i + 1), d = P(R * 0.56, i), m = (i + 1) / n * TAU - Math.PI / 2, l = 48 - 24 * Math.sin(m + 0.7) + (i % 2 ? 5 : -5); for (const [q, L] of [[[a, b, c1], l], [[a, c1, d], l + 8]]) { x.beginPath(); q.forEach(z => x.lineTo(...z)); x.closePath(); x.fillStyle = x.strokeStyle = `hsl(${h} ${s}% ${clamp(L, 16, 84)}%)`; x.fill(); x.lineWidth = 0.8; x.stroke(); } }
    const f = x.createLinearGradient(-20, -34, 20, 34); f.addColorStop(0, `hsl(${h} ${s}% 88%)`); f.addColorStop(0.45, `hsl(${h} ${s}% 62%)`); f.addColorStop(1, `hsl(${h} ${s}% 42%)`); poli(R * 0.56, f); x.fillStyle = '#ffffffd9'; x.beginPath(); x.ellipse(-R * 0.42, -R * 0.52, 7, 3.6, -0.7, 0, TAU); x.fill();
    return gems[id] = o.toDataURL();
  }
  const shot = (ctx, n, lv, a) => { const o = c; c = ctx; TR = tier(lv); put(n, 0, 0, a); c = o; };
  root.BOT = { gem, jauh, PAL, draw, part, disc, shot, icon, REST, ready };
})(window);
