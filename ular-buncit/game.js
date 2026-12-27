/* Ular Buncit — lukisan, sentuhan, bunyi dan menu. Peraturan game ada dalam core.js. */
(() => {
'use strict';
const U = window.Ular, M = window.UlarMuzik, TAU = Math.PI * 2, $ = i => document.getElementById(i), cv = $('cv'), c = cv.getContext('2d');
const INK = '#4a3550', clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);

/* ---- simpanan ---- */
const KEY = 'mycozyworld_ular_buncit_v1';
let S = { best: 0, bunuh: 0, main: 0, raja: 0, kulit: 'pandan', gaya: 'jelly', lv: 1, mute: false, mus: true };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---- ular: a/b = warna dua belang, o = garis luar, lk = lebar belang (bilangan bola) ---- */
const KULIT = {
  pandan: { nama: 'Pandan', a: '#8fdc6f', b: '#c9f2a0', o: '#3f7d3a', lk: 3 },
  oren: { nama: 'Oren', a: '#ffa24d', b: '#ffd08a', o: '#a8501c', lk: 2, buka: ['best', 100, 'Capai panjang 100'] },
  lebah: { nama: 'Lebah', a: '#ffd83d', b: '#6b4a35', o: '#5a3a22', lk: 2, telinga: 'sesungut', buka: ['bunuh', 10, 'Kalahkan 10 ular'] },
  awan: { nama: 'Awan', a: '#9fd4ff', b: '#ffffff', o: '#4a7fb5', lk: 2, buka: ['main', 15, 'Main 15 kali'] },
  laut: { nama: 'Laut', a: '#3fc9bd', b: '#a6f0e2', o: '#1c706d', lk: 3, buka: ['best', 300, 'Capai panjang 300'] },
  koko: { nama: 'Koko', a: '#a9714b', b: '#ffe6c4', o: '#5e3823', lk: 2, telinga: 'beruang', buka: ['bunuh', 40, 'Kalahkan 40 ular'] },
  panda: { nama: 'Panda', a: '#ffffff', b: '#4d4a57', o: '#38353f', lk: 3, telinga: 'panda', buka: ['best', 700, 'Capai panjang 700'] },
  naga: { nama: 'Naga', a: '#f4574d', b: '#ffc93f', o: '#8a2020', lk: 2, telinga: 'tanduk', buka: ['raja', 180, 'Pakai mahkota 3 minit'] },
};
const terbuka = k => { const b = KULIT[k].buka; return !b || S[b[0]] >= b[1]; };

/* ---- gambar. ART[ular] = [muka buka, nganga, pening, pejam, bola A, bola B, telinga], kotak 320 menghadap KANAN (jejari kepala 105, jejari bola 118).
   Kepala = telinga + bola A yang sama dengan badan + muka, jadi kepala dan badan sentiasa sepadan. Lukisan kod ni cuma sementara tunggu gambar siap dimuat. ---- */
let ART = {}, MAKAN = { besar: [], kecil: [] }, HIAS = [];
let TANAH = null;
const kotak = (s, f) => { const k = document.createElement('canvas'); k.width = k.height = s; const x = k.getContext('2d'); f(x); return k; };
const bulat = (x, px, py, r, f) => { x.beginPath(); x.arc(px, py, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } };
const telinga = K => kotak(320, x => { for (const s of [-1, 1]) { if (K.telinga === 'beruang' || K.telinga === 'panda') bulat(x, 82, 160 + s * 78, 35, K.telinga === 'panda' ? K.b : K.a); else if (K.telinga) bulat(x, 48, 160 + s * 44, 15, K.b); } });
const wajahKod = (K, j) => kotak(320, x => {
  x.lineCap = 'round';
  for (const s of [-1, 1]) {
    const ex = 185, ey = 160 + s * 44; if (K.telinga === 'panda') bulat(x, ex - 3, ey, 39, K.b); x.strokeStyle = K.telinga === 'panda' ? '#fff' : INK; x.lineWidth = 8;
    if (j > 1) { x.beginPath(); x.arc(ex - 10, ey, 20, j === 3 ? -1.1 : 0, j === 3 ? 1.1 : 5); x.stroke(); } else { bulat(x, ex, ey, 29, '#fff'); bulat(x, ex + 5, ey, 20, INK); bulat(x, ex, ey - 8, 7, '#fff'); }
    bulat(x, 223, 160 + s * 65, 13, '#ff8f8a');
  }
  if (j === 1) bulat(x, 240, 160, 17, '#8e2f3c'); else { x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.arc(230, 160, 13, -1, 1); x.stroke(); }
});
for (const n in KULIT) { const K = KULIT[n], B = w => kotak(320, x => bulat(x, 160, 160, 118, w)); ART[n] = [...[0, 1, 2, 3].map(j => wajahKod(K, j)), B(K.a), B(K.b), telinga(K)]; }
const muka = (x, cx, cy, s = 1) => { bulat(x, cx - 13 * s, cy, 5 * s, INK); bulat(x, cx + 13 * s, cy, 5 * s, INK); x.strokeStyle = INK; x.lineWidth = 3 * s; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy + 3 * s, 6 * s, 0.3, Math.PI - 0.3); x.stroke(); };
const garis = (x, f, o, w = 6) => { x.fillStyle = f; x.fill(); x.strokeStyle = o; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); };
MAKAN.besar = [
  x => { x.beginPath(); x.moveTo(64, 116); x.bezierCurveTo(4, 80, 18, 34, 64, 40); x.bezierCurveTo(110, 34, 124, 80, 64, 116); garis(x, '#ff6b7d', '#a8324a'); x.beginPath(); x.moveTo(36, 36); x.lineTo(64, 14); x.lineTo(92, 36); x.lineTo(64, 46); x.closePath(); garis(x, '#7ccf5f', '#3f7d3a', 5); muka(x, 64, 70); },
  x => { bulat(x, 64, 64, 50); garis(x, '#e0a86a', '#8c5a2e'); bulat(x, 64, 62, 42, '#ff9fc0'); for (const [a, k] of [[0, '#fff'], [1, '#ffe066'], [2.1, '#8fd8ff'], [3.2, '#fff'], [4.2, '#ffe066'], [5.3, '#8fd8ff']]) bulat(x, 64 + Math.cos(a) * 31, 62 + Math.sin(a) * 31, 4, k); bulat(x, 64, 64, 15); garis(x, '#bfe8b0', '#8c5a2e', 5); },
  x => { bulat(x, 64, 64, 50); garis(x, '#e8b873', '#8c5a2e'); for (const [a, b] of [[36, 40], [88, 36], [98, 78], [62, 28], [32, 84], [66, 100]]) bulat(x, a, b, 7, '#6b4a35'); muka(x, 64, 62); },
  x => { x.beginPath(); x.moveTo(10, 40); x.lineTo(118, 40); x.arc(64, 40, 54, 0, Math.PI); garis(x, '#4fb35a', '#2f6e38'); x.beginPath(); x.arc(64, 42, 42, 0, Math.PI); x.fillStyle = '#ff6b6b'; x.fill(); muka(x, 64, 58); },
  x => { bulat(x, 64, 66, 48); garis(x, '#7fc94f', '#3f7d3a'); x.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 9 * Math.sqrt(i); x.save(); x.translate(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); x.rotate(a * 3); x.fillRect(-5, -1.5, 10, 3); x.restore(); } muka(x, 64, 64); },
  x => { bulat(x, 64, 64, 50); garis(x, '#e8a857', '#94602a'); bulat(x, 64, 64, 38, '#ffe15c'); bulat(x, 50, 50, 9, '#fff6b8'); muka(x, 64, 66); },
].map(f => kotak(128, f));
MAKAN.kecil = [['#ff8fa8', '#c44a6a'], ['#ffd34d', '#b98516'], ['#8fc8ff', '#3f7db5'], ['#b8a0ff', '#6b51b8'], ['#ff9d5c', '#b5561d'], ['#fff', '#a894ad']].map(([a, b], i) => kotak(64, x => { if (i % 3 === 1) { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 13 : 25, t = k * TAU / 10 - Math.PI / 2; x.lineTo(32 + Math.cos(t) * r, 33 + Math.sin(t) * r); } x.closePath(); } else bulat(x, 32, 32, 22); garis(x, a, b, 4); bulat(x, 25, 25, 5, '#ffffffcc'); }));
for (const w of ['#ffffff', '#ffb3c8', '#ffe066', '#c9b8ff']) HIAS.push(kotak(128, x => { for (let i = 0; i < 5; i++) bulat(x, 64 + Math.cos(i * TAU / 5) * 26, 64 + Math.sin(i * TAU / 5) * 26, 20, w); bulat(x, 64, 64, 15, '#ffc93f'); }));
HIAS.push(kotak(128, x => { for (let i = 0; i < 3; i++) bulat(x, 64 + Math.cos(i * TAU / 3) * 22, 64 + Math.sin(i * TAU / 3) * 22, 22, '#7fcf78'); }), kotak(128, x => { bulat(x, 64, 64, 40); garis(x, '#ff7b70', '#b8433c'); for (const [a, b, r] of [[50, 50, 9], [80, 58, 8], [60, 82, 9]]) bulat(x, a, b, r, '#fff'); }));
const rumput = kotak(480, x => { x.fillStyle = '#b4e8a6'; x.fillRect(0, 0, 480, 480); x.fillStyle = '#a9e09b'; x.fillRect(0, 0, 240, 240); x.fillRect(240, 240, 240, 240); x.strokeStyle = '#93d088'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 18; i++) { const a = 20 + i * 137 % 440, b = 30 + i * 167 % 430; x.beginPath(); x.moveTo(a - 8, b - 10); x.lineTo(a, b); x.lineTo(a + 8, b - 10); x.stroke(); } });

/* dua gaya: jelly (gambar ChatGPT, sprites/build.py) dan clay (sprites/clay.py). list.json senaraikan gambar yang ada. */
const ASAS = { ART, MAKAN, HIAS }, GAYA = {};
function muatGaya(nama) {
  if (GAYA[nama]) return GAYA[nama]; const dir = nama === 'clay' ? 'sprites/clay/' : 'sprites/', G = GAYA[nama] = { ART: { ...ASAS.ART }, MAKAN: { ...ASAS.MAKAN }, HIAS: ASAS.HIAS, TANAH: null, logo: null };
  fetch(dir + 'list.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).catch(() => { delete GAYA[nama]; return []; }).then(l => l.forEach(n => {
    const i = new Image(); i.onload = () => {
      const ptg = (w, s, b, f) => Array.from({ length: b }, (_, k) => kotak(s, x => { x.drawImage(i, k * w, 0, w, w, 0, 0, s, s); if (f) f(x, s); }));
      if (KULIT[n]) G.ART[n] = ptg(320, 320, 7); else if (n === 'makan_besar') G.MAKAN.besar = ptg(256, 128, 6); else if (n === 'makan_kecil') G.MAKAN.kecil = ptg(256, 64, 6);
      else if (n === 'hiasan') G.HIAS = ptg(256, 160, 6, (x, s) => { x.globalCompositeOperation = 'source-atop'; x.fillStyle = nama === 'clay' ? '#c4e2a680' : '#d8f8b880'; x.fillRect(0, 0, s, s); });   // dipucatkan supaya tak disangka makanan
      else if (n === 'tanah') G.TANAH = i; else if (n === 'logo') { i.alt = 'Ular Buncit'; G.logo = i; }
      if (S.gaya === nama) pakaiGaya(G);
    }; i.src = dir + n + '.webp';
  })); return G;
}
function pakaiGaya(G) { ({ ART, MAKAN, HIAS } = G); if (TANAH !== G.TANAH) { TANAH = G.TANAH; corak = null; } if (G.logo && $('logo').firstChild !== G.logo) $('logo').replaceChildren(G.logo); isiKulit(); }

/* ---- keadaan ---- */
let W = 0, H = 0, D = 1, g = null, mod = 'menu', cam = { x: 0, y: 0, z: 1 }, corak = null, hias = [], bit = [], teks = [], hantu = [], lalu = 0, baki = 0, slow = 0, gegar = 0, tamatT = 0, combo = 0, comboT = 0, pecahRekod = false, rajaT = 0, papanT = 0, toastT = 0, kalahOleh = null, tertinggi = 0, sebelum = [];
function saiz() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }
addEventListener('resize', saiz); saiz();
const R = U.CFG.R;
for (let i = 0; i < 150; i++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * R; hias.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: rnd(24, 44), k: Math.random() * 6 | 0, a: rnd(0, TAU) }); }

/* ---- bunyi ---- */
let ac, keluar, noise;
function audio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); keluar = ac.createGain(); keluar.gain.value = S.mute ? 0 : 0.8; keluar.connect(ac.destination);
  M.enable(S.mus); M.init(ac, keluar);
}
function nada(f, d, v = 0.15, t = 0, type = 'sine', f2) { if (!ac || S.mute) return; const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d); a.gain.setValueAtTime(0.0001, n); a.gain.linearRampToValueAtTime(v, n + 0.008); a.gain.exponentialRampToValueAtTime(0.0008, n + d); o.connect(a); a.connect(keluar); o.start(n); o.stop(n + d + 0.02); }
const PENTA = [0, 2, 4, 7, 9], bunyi = {
  makan: n => { const k = Math.min(n, 19), f = 392 * 2 ** ((PENTA[k % 5] + 12 * (k / 5 | 0)) / 12 * 1); nada(f * 0.7, 0.09, 0.16, 0, 'sine', f); }, besar: () => [0, 4, 7].forEach((s, i) => nada(660 * 2 ** (s / 12), 0.14, 0.13, i * 0.05, 'triangle')),
  nyaris: n => nada(900 + n * 120, 0.16, 0.09, 0, 'triangle', 1500 + n * 150), bunuh: () => [0, 4, 7, 12].forEach((s, i) => nada(523 * 2 ** (s / 12), 0.2, 0.15, i * 0.07, 'triangle')),
  raja: () => [0, 0, 7, 12].forEach((s, i) => nada(523 * 2 ** (s / 12), 0.26, 0.15, i * 0.12, 'triangle')), mati: () => { nada(500, 0.7, 0.22, 0, 'triangle', 90); nada(160, 0.3, 0.2, 0, 'sine', 50); }, pagar: () => nada(180, 0.12, 0.12, 0, 'sine', 90), klik: () => nada(700, 0.07, 0.1),
};
const getar = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };

/* ---- kawalan ---- */
const inp = { a: null, boost: false }, jari = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, kunci = {}; let bJari = null, tetikus = false;
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audio(); if (mod !== 'main') return;
  if (e.pointerType === 'mouse') { tetikus = true; bJari = 'm'; arahTetikus(e); return; }
  tetikus = false; if (jari.id === null) { jari.id = e.pointerId; jari.ox = jari.x = e.clientX; jari.oy = jari.y = e.clientY; } else if (bJari === null) bJari = e.pointerId;
});
function arahTetikus(e) { const dx = e.clientX - W / 2, dy = e.clientY - H / 2; if (dx * dx + dy * dy > 100) inp.a = Math.atan2(dy, dx); }
addEventListener('pointermove', e => {
  if (mod !== 'main') return; if (e.pointerType === 'mouse') { arahTetikus(e); return; }
  if (e.pointerId !== jari.id) return; jari.x = e.clientX; jari.y = e.clientY; const dx = jari.x - jari.ox, dy = jari.y - jari.oy, l = Math.hypot(dx, dy);
  if (l > 8) inp.a = Math.atan2(dy, dx); if (l > 54) { jari.ox = jari.x - dx / l * 54; jari.oy = jari.y - dy / l * 54; }
});
const lepas = e => { if (e.pointerId === jari.id) jari.id = null; if (e.pointerId === bJari || bJari === 'm' && e.pointerType === 'mouse') bJari = null; };
addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
$('bBoost').addEventListener('pointerdown', e => { e.preventDefault(); audio(); bJari = e.pointerId; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  kunci[e.code] = true; if (e.repeat) return;
  if (e.code === 'Escape') { if (mod === 'main') jeda(); else if (mod === 'pause') sambung(); }
  if ((e.code === 'Space' || e.code === 'Enter') && mod === 'over' && performance.now() - tamatT > 400) { e.preventDefault(); mula(); }
});
addEventListener('keyup', e => { kunci[e.code] = false; });
function bacaInput() {
  const x = (kunci.ArrowRight || kunci.KeyD ? 1 : 0) - (kunci.ArrowLeft || kunci.KeyA ? 1 : 0), y = (kunci.ArrowDown || kunci.KeyS ? 1 : 0) - (kunci.ArrowUp || kunci.KeyW ? 1 : 0);
  if (x || y) inp.a = Math.atan2(y, x); inp.boost = bJari !== null || !!kunci.Space;
}

/* ---- lukis ---- */
const o = {};
function lukisUlar(x, s, t, lihat) {
  const K = KULIT[s.kulit], A = ART[s.kulit], r = s.r, jr = r * 0.6, n = Math.max(3, Math.ceil(s.p / jr)), ts = [];
  if (s.selamat > 0 && g && g.t > 0.1) x.globalAlpha = 0.55 + 0.35 * Math.sin(t * 14);
  for (let i = n; i >= 1; i--) {
    U.titik(s, i * jr, o); if (lihat && (o.x < lihat.x0 - 70 || o.x > lihat.x1 + 70 || o.y < lihat.y0 - 70 || o.y > lihat.y1 + 70)) continue;
    let k = i > n - 5 ? 0.42 + (n - i) * 0.12 : 1; if (s.bonjol) for (const b of s.bonjol) { const q = (i * jr - b) / (r * 1.5); if (q > -2 && q < 2) k += 0.24 * Math.exp(-q * q); }
    ts.push(o.x, o.y, r * k, i);
  }
  const bul = (dx, dy, l, f) => { x.beginPath(); for (let i = 0; i < ts.length; i += 4) { x.moveTo(ts[i] + dx + ts[i + 2] + l, ts[i + 1] + dy); x.arc(ts[i] + dx, ts[i + 1] + dy, ts[i + 2] + l, 0, TAU); } x.fillStyle = f; x.fill(); };
  const clay = S.gaya === 'clay'; if (!clay) { bul(4, 9, 1, '#2f5a3a26'); bul(0, 0, 2.5, K.o); }
  for (let i = 0; i < ts.length; i += 4) { const q = ts[i + 2] * 1.356; x.drawImage(A[((ts[i + 3] / K.lk) | 0) % 2 ? 5 : 4], ts[i] - q, ts[i + 1] - q, q * 2, q * 2); }
  lukisKepala(x, A, K, s.x, s.y, r * (s.nganga > 0 ? 1.26 : 1.2), s.a, s.nganga > 0 ? 1 : (t + s.id * 0.77) % 3.4 < 0.13 ? 3 : 0, clay); x.globalAlpha = 1;
}
function lukisKepala(x, A, K, px, py, r, a, j, clay) {   // bola tak berpusing (kilat kekal atas kiri macam badan), telinga dan muka berpusing
  const q = r * 160 / 105, b = r * 1.356, pusing = n => { x.save(); x.translate(px, py); x.rotate(a); x.drawImage(A[n], -q, -q, q * 2, q * 2); x.restore(); };
  pusing(6); if (!clay) bulat(x, px, py, r + 2.5, K.o); x.drawImage(A[4], px - b, py - b, b * 2, b * 2); pusing(j);
}
function mahkota(x, px, py, s) { x.save(); x.translate(px, py); x.scale(s, s); x.beginPath(); x.moveTo(-20, 8); x.lineTo(-24, -14); x.lineTo(-10, -3); x.lineTo(0, -20); x.lineTo(10, -3); x.lineTo(24, -14); x.lineTo(20, 8); x.closePath(); garis(x, '#ffd23f', '#9a6410', 5); bulat(x, 0, 0, 4, '#ff6b8a'); x.restore(); }
function lukis(t, dt) {
  const f = mod === 'menu' || !g.aku.hidup && mod !== 'over' && mod !== 'main' ? (g.raja || g.ular.find(s => s.hidup)) : g.aku;
  if (f) {
    const z = Math.min(W, H) / clamp(430 + f.r * 7.5, 560, 790), kk = Math.min(1, dt * (mod === 'menu' ? 2 : 14)), ty = mod === 'menu' && H > W ? f.y + H * 0.02 / cam.z : f.y;
    cam.x += (f.x - cam.x) * kk; cam.y += (ty - cam.y) * kk; cam.z += (z - cam.z) * Math.min(1, dt * 1.5);
  }
  const z = cam.z, gx = gegar > 0 ? rnd(-1, 1) * gegar * 14 : 0, gy = gegar > 0 ? rnd(-1, 1) * gegar * 14 : 0; gegar = Math.max(0, gegar - dt * 2);
  const v = { x0: cam.x - W / 2 / z, x1: cam.x + W / 2 / z, y0: cam.y - H / 2 / z, y1: cam.y + H / 2 / z };
  c.setTransform(D * z, 0, 0, D * z, D * (W / 2 - cam.x * z + gx), D * (H / 2 - cam.y * z + gy));
  if (!corak) { if (TANAH) { const w = 900, k = document.createElement('canvas'); k.width = k.height = w * 2; const x = k.getContext('2d'); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.setTransform(a ? -1 : 1, 0, 0, b ? -1 : 1, a ? w * 2 : 0, b ? w * 2 : 0); x.drawImage(TANAH, 0, 0, w, w); } corak = c.createPattern(k, 'repeat'); } else corak = c.createPattern(rumput, 'repeat'); }
  c.fillStyle = '#6fbf73'; c.fillRect(v.x0 - 30, v.y0 - 30, v.x1 - v.x0 + 60, v.y1 - v.y0 + 60);
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = corak; c.fill();
  const dl = (p, m) => p.x > v.x0 - m && p.x < v.x1 + m && p.y > v.y0 - m && p.y < v.y1 + m;
  for (const h of hias) if (dl(h, 50)) { c.save(); c.translate(h.x, h.y); c.rotate(h.a * 0.15); c.drawImage(HIAS[h.k % HIAS.length], -h.s / 2, -h.s / 2, h.s, h.s); c.restore(); }
  if (Math.hypot(cam.x, cam.y) + Math.hypot(W, H) / 2 / z > R - 60) { const n = 190, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = { x: Math.cos(a) * (R + 26), y: Math.sin(a) * (R + 26), i }; if (dl(q, 80)) p.push(q); } for (const q of p) bulat(c, q.x, q.y, 54, '#3f8a50'); for (const q of p) bulat(c, q.x, q.y, 49, q.i % 2 ? '#5fb868' : '#6cc473'); for (const q of p) if (q.i % 3 === 0) bulat(c, q.x - 8, q.y - 8, 8, '#ff9db5'); }
  for (const m of g.makan) if (dl(m, 30)) { const b = m.v >= 3, l = Math.min(1, (g.t - m.t) * 5), r = (b ? 21 : 11.5) * (0.4 + 0.6 * l) * (1 + 0.07 * Math.sin(t * 4 + m.f)); if (b) bulat(c, m.x + 2, m.y + 7, r * 0.8, '#2f5a3a24'); c.drawImage((b ? MAKAN.besar : MAKAN.kecil)[m.j], m.x - r, m.y - r, r * 2, r * 2); }
  const u = g.ular.filter(s => s.hidup).sort((a, b) => a.m - b.m);
  for (const s of u) { s.bonjol = s.bonjol || []; if (s.nganga > 0.11 && (!s.bonjol.length || s.bonjol[s.bonjol.length - 1] > s.r * 2.6)) s.bonjol.push(0); if (mod !== 'pause') for (let i = 0; i < s.bonjol.length; i++) s.bonjol[i] += dt * 420; if (s.bonjol[0] > s.p) s.bonjol.shift(); lukisUlar(c, s, t, v); if (s.boost && Math.random() < 0.5 && dl(s, 0)) { U.titik(s, s.r * rnd(1, 5), o); bit.push({ x: o.x + rnd(-1, 1) * s.r, y: o.y + rnd(-1, 1) * s.r, vx: 0, vy: 0, r: rnd(3, 6), t: 0.4, m: 0.4, w: '#fff8c9' }); } }
  for (const h of hantu) { h.t -= dt; if (h.t <= 0) continue; c.globalAlpha = Math.min(1, h.t * 2); c.save(); c.translate(h.x, h.y - (0.9 - h.t) * 40); c.rotate(h.a + (0.9 - h.t) * 7); lukisKepala(c, ART[h.k], KULIT[h.k], 0, 0, h.r * 1.2, 0, 2, S.gaya === 'clay'); c.restore(); c.globalAlpha = 1; } hantu = hantu.filter(h => h.t > 0);
  for (const b of bit) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.94; b.vy *= 0.94; if (b.t > 0) { c.globalAlpha = b.t / b.m; bulat(c, b.x, b.y, b.r * (0.4 + 0.6 * b.t / b.m), b.w); } } c.globalAlpha = 1; bit = bit.filter(b => b.t > 0); if (bit.length > 260) bit.splice(0, bit.length - 260);
  c.textAlign = 'center'; c.lineJoin = 'round';
  const tulis = (s, x, y, px, w, a = 1) => { c.globalAlpha = a; c.font = `400 ${px / z}px "Lilita One",Nunito,sans-serif`; c.lineWidth = 4.5 / z; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = w; c.fillText(s, x, y); c.globalAlpha = 1; };
  for (const s of u) if (dl(s, 60)) { const top = s.y - s.r * 1.7 - 5; if (s === g.raja) mahkota(c, s.x, top - 6, 0.6 + s.r / 60); if (!s.aku) tulis((s.buru && s.buru.aku ? '😤 ' : '') + s.nama, s.x, top - (s === g.raja ? 26 + s.r * 0.5 : 0), 13, s.buru && s.buru.aku ? '#ffb3b3' : '#fff', 0.95); }
  for (const q of teks) { q.t -= dt; q.y -= 42 * dt; if (q.t > 0) tulis(q.s, q.x, q.y, q.p, q.w, Math.min(1, q.t * 3)); } teks = teks.filter(q => q.t > 0);
  c.setTransform(D, 0, 0, D, 0, 0);
  if (mod === 'main' && g.aku.hidup) {
    if (jari.id !== null) { c.globalAlpha = 0.35; bulat(c, jari.ox, jari.oy, 54, '#fff'); c.globalAlpha = 0.8; bulat(c, jari.x, jari.y, 22, '#fff'); c.globalAlpha = 1; }
    const m = 38, mx = 14 + m, my = 72 + m + (parseFloat(getComputedStyle($('bPause')).top) - 12 || 0); c.globalAlpha = 0.6; bulat(c, mx, my, m, '#fff'); c.globalAlpha = 1;
    for (const s of u) if (s !== g.aku) bulat(c, mx + s.x / R * (m - 4), my + s.y / R * (m - 4), s === g.raja ? 4 : 2, s === g.raja ? '#f0a500' : '#8b7a90'); bulat(c, mx + g.aku.x / R * (m - 4), my + g.aku.y / R * (m - 4), 4, '#ff4f7b');
  }
}

/* ---- peristiwa ---- */
function toast(s, d = 1.7) { $('toast').textContent = s; $('toast').classList.add('on'); toastT = d; }
const letup = (x, y, w, n, k) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, k); bit.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(3, 8), t: rnd(0.3, 0.7), m: 0.7, w }); } };
function urus() {
  const a = g.aku;
  for (const e of g.ev) {
    if (e.e === 'mati') { hantu.push({ x: e.s.x, y: e.s.y, a: e.s.a, r: e.s.r, k: e.s.kulit, t: 0.9 }); for (let i = 0; i < 8; i++) { U.titik(e.s, e.s.p * i / 8, o); letup(o.x, o.y, KULIT[e.s.kulit].a, 3, 170); } }
    if (mod !== 'main') continue;
    if (e.e === 'makan') { combo = comboT > 0 ? combo + 1 : 0; comboT = 0.9; e.f.v >= 3 ? bunyi.besar() : bunyi.makan(combo); if (e.f.v >= 3) letup(e.f.x, e.f.y, '#fff3b0', 5, 150); }
    if (e.e === 'nyaris') { bunyi.nyaris(e.b); teks.push({ s: 'Nyaris! +' + e.b, x: a.x, y: a.y - a.r * 2.2, p: 17 + e.b, w: '#ffe15c', t: 0.8 }); getar(12); }
    if (e.e === 'pagar') bunyi.pagar();
    if (e.e === 'raja' && g.t > 3) { bunyi.raja(); toast('Kau raja sekarang! 👑'); }
    if (e.e === 'dendam' && e.ke === a) toast(e.s.nama + ' nak balas dendam!');
    if (e.e === 'mati' && e.oleh === a) { S.bunuh++; bunyi.bunuh(); getar([20, 30, 40]); gegar = 0.35; slow = 0.28; toast(e.s.nama + ' terlanggar kau!'); }
    if (e.e === 'mati' && e.s === a) { kalahOleh = e.oleh; bunyi.mati(); getar(120); gegar = 0.7; slow = 0.7; tamatT = performance.now(); $('hud').classList.add('hidden'); }
  }
  g.ev.length = 0;
}
function hudKini(dt) {
  const a = g.aku, m = Math.floor(a.m); tertinggi = Math.max(tertinggi, m); comboT -= dt; if (g.raja === a) rajaT += dt;
  if (!pecahRekod && S.best > 0 && m > S.best) { pecahRekod = true; bunyi.raja(); toast('Rekod baru!'); letup(a.x, a.y, '#ffd34d', 24, 320); }
  if ((papanT -= dt) > 0) return; papanT = 0.25;
  $('sP').textContent = m; $('sR').textContent = S.best && m <= S.best ? (S.best - m + 1) + ' lagi nak pecah rekod' : '';
  const p = U.papan(g), k = p.indexOf(a), l = p.slice(0, 4).map((s, i) => [i + 1, s]); if (k >= 4) l.push([k + 1, a]);
  $('papan').replaceChildren(...l.map(([i, s]) => { const li = document.createElement('li'), n = document.createElement('span'), b = document.createElement('b'); n.textContent = i + '. ' + s.nama; b.textContent = Math.floor(s.m); li.append(n, b); if (s === a) li.className = 'aku'; return li; }));
  $('bBoost').classList.toggle('on', a.boost); $('bBoost').classList.toggle('lapar', a.m <= U.CFG.minBoost);
}

/* ---- aliran ---- */
const tunjuk = id => { for (const k of ['menu', 'pause', 'over']) $(k).classList.toggle('hidden', k !== id); $('hud').classList.toggle('hidden', id !== null); };
function kosong() { bit = []; teks = []; hantu = []; slow = baki = gegar = combo = comboT = rajaT = tertinggi = papanT = 0; pecahRekod = false; jari.id = bJari = null; inp.a = null; $('toast').classList.remove('on'); }
function mula() { audio(); bunyi.klik(); kosong(); S.main++; simpan(); sebelum = U.KULIT.filter(terbuka); g = U.buat({ lv: S.lv, kulit: S.kulit }); cam.x = cam.y = 0; mod = 'main'; tunjuk(null); }
function menu() { kosong(); g = U.buat({ lv: 1 }); g.aku.hidup = false; g.aku.matiT = 0; for (let i = 0; i < 240; i++) { U.langkah(g, 1 / 60, null); } g.ev.length = 0; mod = 'menu'; if (g.raja) { cam.x = g.raja.x; cam.y = g.raja.y; } tunjuk('menu'); isiKulit(); }
function jeda() { if (mod !== 'main' || !g.aku.hidup) return; mod = 'pause'; jari.id = bJari = null; tunjuk('pause'); }
function sambung() { mod = 'main'; tunjuk(null); lalu = performance.now(); }
function kiraRekod() { const lama = S.best; S.best = Math.max(S.best, tertinggi); S.raja += Math.round(rajaT); rajaT = 0; simpan(); return lama; }
function tamat() {
  mod = 'over'; const lama = kiraRekod(), m = tertinggi, a = g.aku;
  $('oT').textContent = kalahOleh ? 'Terlanggar ' + kalahOleh.nama : 'Habis!'; $('oP').textContent = m;
  $('oR').textContent = m > lama ? 'Rekod baru!' : m === lama ? 'Sama dengan rekod kau!' : (lama - m + 1) + ' lagi nak pecah rekod';
  $('oS').textContent = 'Kalahkan ' + a.bunuh + ' ular'; const b = U.KULIT.filter(k => terbuka(k) && !sebelum.includes(k)); $('oU').textContent = b.length ? 'Ular baru: ' + b.map(k => KULIT[k].nama).join(', ') + '!' : '';
  tunjuk('over'); $('hud').classList.add('hidden');
}
function isiKulit() {
  if (mod !== 'menu') return; let lihat = S.kulit;
  const info = k => { const b = KULIT[k].buka; $('kInfo').textContent = terbuka(k) ? KULIT[k].nama + (S.best ? ' · Rekod ' + S.best : '') : `${b[2]} (${Math.min(S[b[0]], b[1])}/${b[1]})`; };
  $('kulit').replaceChildren(...U.KULIT.map(k => {
    const b = document.createElement('button'), n = document.createElement('canvas'), x = n.getContext('2d'), K = KULIT[k], A = ART[k]; n.width = 260; n.height = 170; b.type = 'button'; b.append(n);
    b.setAttribute('aria-label', K.nama + (terbuka(k) ? '' : ', terkunci')); b.className = (k === S.kulit ? 'on ' : '') + (terbuka(k) ? '' : 'kunci');
    const t = []; for (let i = 8; i >= 1; i--) t.push([168 - i * 17, 92 + Math.sin(i * 0.75) * 20, 36 * (i > 5 ? 1 - (i - 5) * 0.17 : 1), i]);
    if (S.gaya !== 'clay') for (const q of t) bulat(x, q[0], q[1], q[2] + 4, K.o); for (const q of t) { const r = q[2] * 1.356; x.drawImage(A[((q[3] / K.lk) | 0) % 2 ? 5 : 4], q[0] - r, q[1] - r, r * 2, r * 2); } lukisKepala(x, A, K, 180, 86, 52, 0, 0, S.gaya === 'clay');
    b.onclick = () => { audio(); bunyi.klik(); if (terbuka(k)) { S.kulit = k; simpan(); isiKulit(); } info(k); }; return b;
  })); info(lihat);
}
const seg = () => { for (const b of $('lv').children) { b.classList.toggle('on', +b.dataset.v === S.lv); b.setAttribute('aria-pressed', +b.dataset.v === S.lv); } };
for (const b of $('lv').children) b.onclick = () => { S.lv = +b.dataset.v; simpan(); seg(); audio(); bunyi.klik(); };
const segGaya = () => { for (const b of $('gaya').children) { b.classList.toggle('on', b.dataset.v === S.gaya); b.setAttribute('aria-pressed', b.dataset.v === S.gaya); } };
for (const b of $('gaya').children) b.onclick = () => { S.gaya = b.dataset.v; simpan(); segGaya(); audio(); bunyi.klik(); pakaiGaya(muatGaya(S.gaya)); };
const butang = () => { document.querySelectorAll('.mute').forEach(b => { b.textContent = 'Bunyi: ' + (S.mute ? 'tutup' : 'buka'); }); document.querySelectorAll('.mus').forEach(b => { b.textContent = 'Muzik: ' + (S.mus ? 'buka' : 'tutup'); }); };
document.querySelectorAll('.mute').forEach(b => { b.onclick = () => { S.mute = !S.mute; simpan(); audio(); if (keluar) keluar.gain.value = S.mute ? 0 : 0.8; butang(); }; });
document.querySelectorAll('.mus').forEach(b => { b.onclick = () => { S.mus = !S.mus; simpan(); audio(); M.enable(S.mus); butang(); }; });
$('cara').textContent = matchMedia('(pointer:coarse)').matches ? 'Seret jari untuk gerak. Jangan langgar badan ular lain!' : 'Gerak ikut tetikus, klik untuk pecut. Jangan langgar badan ular lain!';
$('go').onclick = $('oGo').onclick = mula; $('oQuit').onclick = menu; $('bPause').onclick = jeda; $('pGo').onclick = sambung; $('pQuit').onclick = () => { kiraRekod(); menu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) jeda(); });

function gelung(n) {
  const nyata = Math.min(0.1, (n - lalu) / 1000 || 0); lalu = n; let dt = nyata;
  if (slow > 0) { slow -= nyata; dt *= 0.35; }
  if (mod !== 'pause') { bacaInput(); baki = Math.min(baki + dt, 0.07); while (baki >= 1 / 60) { U.langkah(g, 1 / 60, inp); baki -= 1 / 60; urus(); } if (mod === 'main' && g.aku.hidup) hudKini(dt); if (mod === 'main' && !g.aku.hidup && n - tamatT > 900) tamat(); }
  else dt = 0;
  if (toastT > 0 && (toastT -= nyata) <= 0) $('toast').classList.remove('on');
  lukis(n / 1000, dt); requestAnimationFrame(gelung);
}
window.UB = { get ART() { return ART; }, KULIT, lukisUlar, get g() { return g; }, get mod() { return mod; } };
butang(); seg(); segGaya(); menu(); pakaiGaya(muatGaya(S.gaya)); requestAnimationFrame(gelung);
})();
