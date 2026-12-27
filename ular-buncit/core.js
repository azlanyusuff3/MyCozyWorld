/* Ular Buncit — simulasi tulen (tiada DOM), boleh jalan dalam Node. Semua nombor balance ada dalam CFG, LV dan SIFAT. */
(root => {
'use strict';
const TAU = Math.PI * 2, STEP = 6, CELL = 90;
const CFG = { R: 2300, laju: 175, boost: 320, mula: 10, makanan: 720, makananMax: 1500, minBoost: 14, dekat: 24 };
/* n = bilangan ular AI, err = peluang AI terleka setiap kali fikir, pandang = jauh AI nampak halangan, garang = darab sifat menyerang */
const LV = [
  { n: 10, err: 0.16, pandang: 0.6, garang: 0.4, besar: 60 },
  { n: 13, err: 0.07, pandang: 0.85, garang: 1, besar: 140 },
  { n: 15, err: 0.02, pandang: 1.15, garang: 1.6, besar: 260 },
];
/* serang = peluang mula memburu setiap saat, takut = jarak mula lari */
const SIFAT = {
  tamak: { serang: 0, takut: 0, ikon: '😋' }, samseng: { serang: 0.16, takut: 0, ikon: '😈' },
  penakut: { serang: 0, takut: 330, ikon: '😰' }, dendam: { serang: 0.04, takut: 0, ikon: '😤' },
};
const NAMA = ['Pak Mat Laju', 'Cik Bedah', 'Tok Gulung', 'Mak Lilit', 'Abang Boost', 'Kiah Kenyang', 'Ajis Lapar', 'Bob Donut', 'Lela Licin', 'Amin Ngap', 'Nana Nyam', 'Dol Jem', 'Wak Pusing', 'Yaya Comel', 'Jali Jeli', 'Pian Panjang', 'Cik Cendol', 'Busu Bulat'];
const KULIT = ['pandan', 'oren', 'lebah', 'awan', 'laut', 'koko', 'panda', 'naga', 'tembikai', 'strawberi', 'nanas', 'manggis', 'durian', 'donat', 'onde', 'aiskrim', 'lapis', 'kucing', 'arnab', 'lembu', 'kumbang', 'zirafah', 'harimau', 'pelangi', 'unikorn', 'robot', 'ninja', 'hantu', 'galaksi', 'emas'];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, beza = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const jejari = m => Math.min(48, 18 + 0.95 * Math.sqrt(m)), panjang = m => 110 + 7 * Math.pow(m, 0.85);

function titik(s, d, o) {            // titik badan sejauh d dari kepala, ikut jejak sebenar
  const p = s.jejak, n = p.length / 2; o = o || {};
  const lx = p[2 * n - 2], ly = p[2 * n - 1], e = Math.hypot(s.x - lx, s.y - ly);
  if (d <= e) { const t = e ? d / e : 0; o.x = s.x + (lx - s.x) * t; o.y = s.y + (ly - s.y) * t; return o; }
  const k = (d - e) / STEP, i = Math.min(n - 1, k | 0), j = Math.min(n - 1, i + 1), t = Math.min(1, k - i), a = 2 * (n - 1 - i), b = 2 * (n - 1 - j);
  o.x = p[a] + (p[b] - p[a]) * t; o.y = p[a + 1] + (p[b + 1] - p[a + 1]) * t; return o;
}
class Grid {
  constructor(R) { this.o = R + 300; this.n = Math.ceil(this.o * 2 / CELL); this.c = Array.from({ length: this.n * this.n }, () => []); this.guna = []; }
  kosong() { for (const c of this.guna) c.length = 0; this.guna.length = 0; }
  letak(x, y, v) { const c = this.c[clamp((y + this.o) / CELL | 0, 0, this.n - 1) * this.n + clamp((x + this.o) / CELL | 0, 0, this.n - 1)]; if (!c.length) this.guna.push(c); c.push(v); }
  cari(x, y, r, f) {
    const n = this.n, x0 = clamp((x - r + this.o) / CELL | 0, 0, n - 1), x1 = clamp((x + r + this.o) / CELL | 0, 0, n - 1), y0 = clamp((y - r + this.o) / CELL | 0, 0, n - 1), y1 = clamp((y + r + this.o) / CELL | 0, 0, n - 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const c = this.c[j * n + i]; for (let k = 0; k < c.length; k++) if (f(c[k])) return true; }
    return false;
  }
}
function buat({ lv = 1, kulit = 'pandan', nama = 'Kau', rand = Math.random } = {}) {
  const g = { lv, L: LV[lv], rand, t: 0, ular: [], makan: [], ev: [], id: 1, bg: new Grid(CFG.R), mg: new Grid(CFG.R), raja: null };
  g.aku = lahir(g, { nama, kulit, aku: true, m: CFG.mula, x: 0, y: 0 });
  const nm = NAMA.slice().sort(() => rand() - 0.5), sf = ['tamak', 'samseng', 'penakut', 'dendam'], kl = KULIT.filter(k => k !== kulit).sort(() => rand() - 0.5);   // tiada AI pakai ular yang sama dengan pemain
  for (let i = 0; i < g.L.n; i++) lahir(g, { nama: nm[i], sifat: sf[i % 4], kulit: kl[i % kl.length], m: CFG.mula + rand() ** 2 * g.L.besar });
  while (g.makan.length < CFG.makanan) tabur(g);
  return g;
}
function tempat(g) {                 // cari tempat lapang, jauh dari pemain
  let b, bs = -1;
  for (let i = 0; i < 14; i++) { const a = g.rand() * TAU, r = Math.sqrt(g.rand()) * (CFG.R - 250), x = Math.cos(a) * r, y = Math.sin(a) * r; let d = 1e9; for (const s of g.ular) if (s.hidup) d = Math.min(d, Math.hypot(s.x - x, s.y - y) * (s.aku ? 0.5 : 1)); if (d > bs) { bs = d; b = { x, y }; } }
  return b;
}
function lahir(g, o) {
  const p = o.x === undefined ? tempat(g) : o, a = g.rand() * TAU, s = o.s || { id: g.id++, nama: o.nama, sifat: o.sifat, kulit: o.kulit, aku: !!o.aku, bunuh: 0, musuh: null };
  Object.assign(s, { x: p.x, y: p.y, a, mahu: a, m: o.m, jejak: [], hidup: true, boost: false, ingin: false, selamat: 2.5, fikir: g.rand() * 0.1, buru: null, buruT: 0, nganga: 0, ekorT: 0, dekatT: 0, dekatN: 0 });
  s.r = jejari(s.m); s.p = panjang(s.m);
  for (let d = Math.ceil(s.p / STEP) + 2; d >= 0; d--) s.jejak.push(s.x - Math.cos(a) * d * STEP, s.y - Math.sin(a) * d * STEP);
  if (!o.s) g.ular.push(s);
  return s;
}
function tabur(g, x, y, v, jenis) {
  if (x === undefined) { const a = g.rand() * TAU, r = Math.sqrt(g.rand()) * (CFG.R - 60); x = Math.cos(a) * r; y = Math.sin(a) * r; }
  if (v === undefined) v = g.rand() < 0.07 ? 5 : 1;
  g.makan.push({ x, y, v, j: jenis === undefined ? g.rand() * 6 | 0 : jenis, r: v >= 3 ? 17 : 9, f: g.rand() * TAU, ada: true, t: g.t });
}
function mati(g, s, oleh) {
  s.hidup = false; s.matiT = g.t; s.boost = false;
  const n = clamp(s.m * 0.16 | 0, 5, 60), v = Math.max(1, s.m * 0.6 / n), o = {};
  for (let i = 0; i < n && g.makan.length < CFG.makananMax; i++) { titik(s, s.p * i / n, o); const l = Math.hypot(o.x, o.y), k = l > CFG.R - 30 ? (CFG.R - 30) / l : 1; tabur(g, o.x * k + (g.rand() - 0.5) * s.r, o.y * k + (g.rand() - 0.5) * s.r, v); }
  if (oleh) { oleh.bunuh++; if (s.sifat === 'dendam') s.musuh = oleh; }
  if (s.musuh && s.musuh !== oleh) s.musuh = null;
  g.ev.push({ e: 'mati', s, oleh });
}
function bahaya(g, s, x, y, lebih) { return g.bg.cari(x, y, s.r + 60, b => b.s !== s && (b.x - x) ** 2 + (b.y - y) ** 2 < (s.r * 0.8 + b.s.r + lebih) ** 2); }
function otak(g, s) {
  const S = SIFAT[s.sifat], L = g.L; let gx, gy, lari = false; s.ingin = false;
  // siapa nak diburu
  if (s.buru && (!s.buru.hidup || g.t > s.buruT)) s.buru = null;
  if (!s.buru && s.musuh && s.musuh.hidup) { s.buru = s.musuh; s.buruT = g.t + 22; g.ev.push({ e: 'dendam', s, ke: s.musuh }); s.musuh = null; }
  if (!s.buru && S.serang && s.m > 25) for (const o of g.ular) {
    if (o === s || !o.hidup || o.selamat > 0) continue; const d = Math.hypot(o.x - s.x, o.y - s.y);
    if (d < 620 && g.rand() < S.serang * 0.1 * L.garang * (o === g.raja ? 2.5 : 1)) { s.buru = o; s.buruT = g.t + 5 + g.rand() * 4; break; }
  }
  if (S.takut) { let ax = 0, ay = 0; for (const o of g.ular) { if (o === s || !o.hidup) continue; const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < S.takut && d > 1) { ax += (s.x - o.x) / d / d; ay += (s.y - o.y) / d / d; lari = true; if (d < 170 && s.m > 40) s.ingin = true; } } if (lari) { const l = Math.hypot(ax, ay) || 1; gx = s.x + ax / l * 300; gy = s.y + ay / l * 300; } }
  if (!lari && s.buru) {              // pintas depan kepala mangsa
    const o = s.buru, d = Math.hypot(o.x - s.x, o.y - s.y), k = 110 + d * 0.45; gx = o.x + Math.cos(o.a) * k; gy = o.y + Math.sin(o.a) * k; s.ingin = d < 480 && s.m > 35 && L.garang > 0.5;
  }
  if (gx === undefined) {
    let bs = 0; g.mg.cari(s.x, s.y, 330, f => { if (!f.ada) return; const d = Math.hypot(f.x - s.x, f.y - s.y), b = Math.abs(beza(s.a, Math.atan2(f.y - s.y, f.x - s.x))), k = f.v / (d + 50) / (1 + b * (d < 130 ? 2.5 : 0.7)); if (k > bs) { bs = k; gx = f.x; gy = f.y; } });
    if (gx === undefined) { if (!s.tuju || g.t > s.tuju.t) { const a = g.rand() * TAU, r = g.rand() * CFG.R * 0.8; s.tuju = { x: Math.cos(a) * r, y: Math.sin(a) * r, t: g.t + 5 }; } gx = s.tuju.x; gy = s.tuju.y; }
  }
  const goal = Math.atan2(gy - s.y, gx - s.x);
  if (g.rand() < L.err) { s.mahu = goal; return; }   // terleka
  let best = 1e9, pilih = goal, laluan = false;
  for (let k = -6; k <= 6; k++) {
    const a = s.a + k * 0.36; let c = Math.abs(beza(a, goal)) + Math.abs(k) * 0.05;
    for (let j = 1; j <= 5; j++) { const d = (s.r * 0.7 + 38 * j) * (0.6 + L.pandang * 0.6), x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d; if (Math.hypot(x, y) > CFG.R - 20) { c += 3 / j; break; } if (bahaya(g, s, x, y, 6)) { c += 16 / j; break; } }
    if (c < best) { best = c; pilih = a; laluan = c < 3; }
  }
  if (Math.abs(beza(s.a, goal)) < 0.3 && laluan && best < 0.5) pilih = goal;
  if (!laluan) s.ingin = false;
  s.mahu = pilih;
}
function langkah(g, dt, inp) {
  g.t += dt; const o = {};
  // grid badan & makanan
  g.bg.kosong(); g.mg.kosong();
  for (const s of g.ular) if (s.hidup) for (let d = 0, i = 0, k = s.r * 0.7; d <= s.p; d += k, i++) { titik(s, d, o); g.bg.letak(o.x, o.y, { x: o.x, y: o.y, s, i }); }
  for (const f of g.makan) g.mg.letak(f.x, f.y, f);
  for (const s of g.ular) {
    if (!s.hidup) { if (!s.aku && g.t - s.matiT > 2.5) lahir(g, { s, m: CFG.mula + g.rand() ** 2 * g.L.besar * 0.4 }); continue; }
    s.selamat = Math.max(0, s.selamat - dt);
    if (s.aku) { if (inp && inp.a !== null && inp.a !== undefined) s.mahu = inp.a; s.ingin = !!(inp && inp.boost); }
    else if ((s.fikir -= dt) <= 0) { s.fikir = 0.1; otak(g, s); }
    s.boost = s.ingin && s.m > CFG.minBoost;
    const pusing = 5.2 / (0.65 + s.r / 45) * dt; s.a += clamp(beza(s.a, s.mahu), -pusing, pusing);
    const v = s.boost ? CFG.boost : CFG.laju; s.x += Math.cos(s.a) * v * dt; s.y += Math.sin(s.a) * v * dt;
    const l = Math.hypot(s.x, s.y), had = CFG.R - s.r;    // pagar: tak mati, cuma tergelincir ikut tepi
    if (l > had) { s.x *= had / l; s.y *= had / l; const n = Math.atan2(s.y, s.x), t = beza(n, s.a) >= 0 ? n + Math.PI / 2 + 0.12 : n - Math.PI / 2 - 0.12; if (Math.abs(beza(n, s.a)) < Math.PI / 2) s.a += beza(s.a, t) * Math.min(1, dt * 14); if (s.aku && !s.pagar) g.ev.push({ e: 'pagar' }); s.pagar = true; } else if (l < had - 20) s.pagar = false;
    const p = s.jejak; let lx = p[p.length - 2], ly = p[p.length - 1], e = Math.hypot(s.x - lx, s.y - ly);
    while (e >= STEP) { lx += (s.x - lx) / e * STEP; ly += (s.y - ly) / e * STEP; p.push(lx, ly); e = Math.hypot(s.x - lx, s.y - ly); }
    if (s.boost) { const b = (2.5 + s.m * 0.022) * dt; s.m -= b; s.ekorT += b; if (s.ekorT > 1) { s.ekorT -= 1; if (g.makan.length < CFG.makananMax) { titik(s, s.p, o); tabur(g, o.x, o.y, 0.7); } } }
    // makan
    const mx = s.x + Math.cos(s.a) * s.r * 0.5, my = s.y + Math.sin(s.a) * s.r * 0.5, sedut = s.r * 1.2 + 34; s.nganga = Math.max(0, s.nganga - dt);
    g.mg.cari(mx, my, sedut, f => {
      if (!f.ada) return; const dx = mx - f.x, dy = my - f.y, d = Math.hypot(dx, dy); if (d > sedut) return;
      if (d < s.r * 0.75 + 4) { f.ada = false; s.m += f.v; s.nganga = 0.12; if (s.aku) g.ev.push({ e: 'makan', f }); return; }
      const k = Math.min(d, 330 * dt) / d; f.x += dx * k; f.y += dy * k; s.nganga = Math.max(s.nganga, 0.1);
    });
    s.r += (jejari(s.m) - s.r) * Math.min(1, dt * 6); s.p += (panjang(s.m) - s.p) * Math.min(1, dt * 4);
    const perlu = 2 * (Math.ceil(s.p / STEP) + 30); if (p.length > perlu + 240) p.splice(0, p.length - perlu);
  }
  // langgar
  for (const s of g.ular) {
    if (!s.hidup || s.selamat > 0) continue; let oleh = null, jarak = 1e9, dgn = null;
    g.bg.cari(s.x, s.y, s.r + 80, b => {
      if (b.s === s || !b.s.hidup || b.s.selamat > 0) return; const d = Math.hypot(b.x - s.x, b.y - s.y) - b.s.r * 0.88 - s.r * 0.62;
      if (d < jarak) { jarak = d; dgn = b; }
    });
    if (dgn && jarak < 0 && !(dgn.i < 2 && s.m > dgn.s.m)) oleh = dgn.s;
    if (oleh) { mati(g, s, oleh); continue; }
    if (s.aku && dgn && dgn.i > 1 && jarak < CFG.dekat) { s.dekatT += dt; if (s.dekatT > 0.3) { s.dekatT = 0; s.dekatN++; const b = Math.min(5, s.dekatN); s.m += b; g.ev.push({ e: 'nyaris', b }); } } else if (s.aku) { s.dekatT = Math.max(0, s.dekatT - dt); if (jarak > 90) s.dekatN = 0; }
  }
  g.makan = g.makan.filter(f => f.ada);
  if (g.makan.length < CFG.makanan) tabur(g);
  let raja = null; for (const s of g.ular) if (s.hidup && (!raja || s.m > raja.m)) raja = s;
  if (raja !== g.raja) { if (raja && raja.aku) g.ev.push({ e: 'raja' }); g.raja = raja; }
}
const papan = g => g.ular.filter(s => s.hidup).sort((a, b) => b.m - a.m);
root.Ular = { CFG, LV, SIFAT, KULIT, NAMA, buat, langkah, titik, papan, jejari, panjang, beza };
if (typeof module !== 'undefined') module.exports = root.Ular;
})(typeof window !== 'undefined' ? window : globalThis);
