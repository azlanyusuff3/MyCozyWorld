/* Makanan lukisan: setiap helaian ada 6 kotak 512x512 (sprites/makanan.py). Asas dan topping dilukis setempat, jadi cukup disusun berlapis.
   Kalau satu helaian gagal dimuat, makanan.js guna model 3D seperti biasa. */
import * as T from './lib/three.module.min.js';
import { TINGGI } from './grafik.js';
import { tapakBayang } from './cantik.js';
const HELAI = ['apam', 'satay', 'ckt', 'lekor', 'gunting', 'nasi', 'kuih', 'bekas1', 'bekas2', 'air', 'balang', 'bg_padang', 'bg_surau', 'bg_lrt', 'p_jiran', 'p_prop'], LEWAT = ['bg_bank', 'd_kampung', 'd_tunang', 'd_kahwin', 'd_teres', 'd_banglo'], IM = {}, TX = {}, SEL = 1.1;
const muat = n => new Promise(ok => { const i = new Image(); i.onload = () => { if (!TINGGI) { const c = document.createElement('canvas'); c.width = 768; c.height = 512; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 768, 512); IM[n] = c; } else IM[n] = i; ok(); }; i.onerror = () => ok(); i.src = `sprites/${n.includes('_') ? '' : 'makan_'}${n}.webp`; });
await Promise.race([Promise.all(HELAI.map(muat)), new Promise(ok => setTimeout(ok, 9000))]);
const ADA = new Set(HELAI.filter(n => IM[n])); LEWAT.reduce((p, n) => p.then(() => muat(n)).then(() => IM[n] && ADA.add(n)), Promise.resolve()); export { IM }; export const adaHelai = n => ADA.has(n), adaLukisan = f => ADA.has(f) && (f !== 'air' || ADA.has('balang')) && ADA.has('bekas1') && ADA.has('bekas2');

/* [helaian, kotak, besar, x, y, pusing]; x,y dalam piksel kotak, ke kanan dan ke bawah */
const ATAS = {
  apam: { kacang: [[3, 1.06], [3, .9, 8, 5, 3.14]], jagung: [[4]] }, satay: { kuah: [[3, 1.08]], timun: [[4, 1.05]] }, ckt: { udang: [[3, 1.05]], telur: [[4, 1.35, -78, -34, .3], [4, 1.35, 74, 30, -.4], [4, 1.2, 62, -52, 1.2]] },
  lekor: { cili: [[3]], mayo: [[4]] }, gunting: { pedas: [[4, 1.1], [4, 1.05, 12, 9, 3.14], [4, .9, -14, -5, .3]], keju: [[5, 1.1], [5, 1.05, -11, 8, 3.14], [5, .9, 13, -6, -.3]] },
  nasi: { ayam: [[1, 1.18]], telur: [[2, 1.15]], sayur: [[3, 1.35]] }, kuih: { seri: [[1, 1.15]], karipap: [[2, 1.1]], onde: [[3, 1.15]] } };
const PUSAT = { satay: { 3: [0, -75], 4: [0, 113] }, lekor: { 3: [0, -15], 4: [0, 13] }, nasi: { 1: [-76, 30], 2: [68, 39], 3: [0, 85] }, kuih: { 1: [-78, -24], 2: [75, -23], 3: [0, 56] } };
const BEKAS = { kacang: 0, jagung: 1, cili: 2, mayo: 3, kuah: 4, timun: 5, pedas: 6, keju: 7, udang: 8, telur: 9, sayur: 10, onde: 11 }, BEKAS2 = { nasi: { ayam: 4, telur: 5 }, kuih: { seri: 4, karipap: 5 } };
/* tempat masak: helaian, kotak, lebar dunia sebenar kotak, tengah permukaan (piksel), besar makanan di dalamnya, tinggi */
const ALAS = { apam: ['apam', 5, 1.14, -62, .74, .08, .46, .42, .04], ckt: ['ckt', 5, 1.16, -62, .7, .08, .46, .42, .04], lekor: ['lekor', 5, 1.1, -22, .7, .1, .45, .34, .045], gunting: ['lekor', 5, 1.1, -22, .7, .1, .45, .34, .045], satay: ['satay', 5, 1.08, -30, .72, .1, .47, .31, .06] };
function bulat(lukis) { const c = document.createElement('canvas'); c.width = c.height = 256; lukis(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
let txC, txA; const cincinTx = () => txC ||= bulat(x => { x.strokeStyle = '#fff'; for (const [l, a] of [[26, .1], [18, .16], [11, .35], [7, 1]]) { x.lineWidth = l; x.globalAlpha = a; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke(); } });
/* kepul asap lembut */
export function asap(ibu) { txA ||= bulat(x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 126); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }); const s = new T.Sprite(new T.SpriteMaterial({ map: txA, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 14; ibu.add(s); return s; }

function teks(h) { if (TX[h]) return TX[h]; const t = TX[h] = new T.Texture(IM[h]); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; }
const potongan = {}; function kotakTx(h, k, asing) { const n = h + k; if (!asing && potongan[n]) return potongan[n]; const t = teks(h).clone(); t.repeat.set(1 / 3, .5); t.offset.set(k % 3 / 3, k < 3 ? .5 : 0); t.needsUpdate = true; if (!asing) potongan[n] = t; return t; }
export function kad(ibu, h, k, susun, o = {}) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: kotakTx(h, k, o.asing), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })), b = o.b || 1, [px, py] = o.pusat || [0, 0], x = px * (1 - b) + (o.x || 0), y = py * (1 - b) + (o.y || 0);
  s.material.rotation = o.r || 0; s.w = (o.w || SEL) * b; s.scale.set(s.w, s.w, 1); s.renderOrder = susun; s.r0 = o.r || 0;
  /* yang berpusing mesti berpusing di tempat sendiri, jadi geserannya ikut arah pusingan */
  const c = Math.cos(-s.r0), n = Math.sin(-s.r0), u = x / 512 / b, v = -y / 512 / b; s.center.set(.5 - (u * c - v * n), .5 - (u * n + v * c)); ibu.add(s); return s;
}
const lapisan = (f, n) => (ATAS[f][n] || []).map(([k, b = 1, x = 0, y = 0, r = 0]) => ({ k, b, x, y, r, pusat: PUSAT[f] && PUSAT[f][k] }));
/* cawan: 0 kosong, 1-3 penuh sirap/oren/melon (bentuk sama), 4 straw, 5 tumpah. Air naik dengan memotong gambar cawan penuh. */
const RASA = { sirap: 1, oren: 2, melon: 3 }, WR = { sirap: '#f0405c', oren: '#ffa63a', melon: '#b6e85a' }, SC = 1.0, DASAR = 408, BIBIR = 118; let txB;
const lebarCawan = y => 196 + (DASAR - y) / (DASAR - BIBIR) * 58;
function airKad() {
  const g = new T.Group(), O = 10, cy = .5 - 158 / 512, sm = o => { const s = kad(g, 'air', o.k, O + o.o, { w: SC, asing: o.asing, ...o }); s.center.y = o.k === 5 ? .5 : s.center.y - .5 + cy; s.k = o.k; return s; };
  txB ||= bulat(x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); });
  const tumpah = sm({ k: 5, o: -.6, b: 1.0 }), kosong = sm({ k: 0, o: 0 }), A = {}, B = {}, straw = sm({ k: 4, o: .6, b: 1.35, pusat: [62, -68] });
  for (const n in RASA) { A[n] = sm({ k: RASA[n], o: .1, asing: true }); B[n] = sm({ k: RASA[n], o: .2, asing: true }); }
  const muka = [.15, .3].map(o => { const s = new T.Sprite(new T.SpriteMaterial({ map: txB, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = O + o; g.add(s); return s; }), semua = [tumpah, kosong, straw, ...Object.values(A), ...Object.values(B), ...muka];
  const potong = (s, a, b) => { const z = (b - a) / 512, m = s.material.map; s.visible = z > .004; m.repeat.y = .5 * z; m.offset.y = (s.k < 3 ? .5 : 0) + .5 * (1 - b / 512); s.scale.y = SC * z; s.center.y = (b - 512 * (1 - cy)) / (b - a); };
  const paras = (s, y, n, v) => { s.visible = v; if (!v) return; const w = lebarCawan(y) / 512 * SC * .93; s.material.color.set(WR[n]); s.scale.set(w, w * .24, 1); s.center.set(.5, .5 - (512 * (1 - cy) - y) / 512 * SC / (w * .24)); };
  g.lukisan = true; g.susun = z => semua.forEach(s => s.renderOrder += z);
  g.kemas = s => {
    const [p, q] = s.isi, t = s.hangus ? 1 : s.p, penuh = t >= 1, y = DASAR - (DASAR - BIBIR) * Math.max(.04, t), tengah = q ? (DASAR + y) / 2 : y; tumpah.visible = !!s.hangus; straw.visible = penuh && !s.hangus && !!p;
    for (const n in RASA) { if (n === p) potong(A[n], q ? tengah : penuh ? 0 : y, 512); else A[n].visible = false; if (n === q) potong(B[n], penuh ? 0 : y, tengah); else B[n].visible = false; }
    paras(muka[0], tengah, q, !!q); paras(muka[1], y, q || p, !!p && !penuh);
  };
  return g;
}
export function makananKad(f) {
  if (f === 'air') return airKad();
  const g = new T.Group(), O = 10, plat = f === 'nasi' || f === 'kuih', hg = f === 'gunting' ? 3 : 2, a = plat ? [kad(g, f, 0, O)] : [kad(g, f, 0, O), kad(g, f, 1, O + .1), kad(g, f, hg, O + .4)], ptg = f === 'gunting' ? kad(g, f, 2, O + .2, { asing: true }) : null, at = {}, semua = [...a]; if (ptg) semua.push(ptg);
  let i = 0; for (const n in ATAS[f]) at[n] = lapisan(f, n).map(o => { const s = kad(g, f, o.k, O + .5 + .02 * i++, o); semua.push(s); return s; });
  g.lukisan = true; g.susun = z => semua.forEach(s => s.renderOrder += z);
  g.kemas = s => {
    if (!plat) { const p = s.hangus ? 1 : s.p; a[1].material.opacity = p * p * (3 - 2 * p); a[1].visible = p > .01; a[0].visible = p < 1; const q = s.hangus ? 1 : (s.q || 0) * (s.q || 0) * .55; a[2].material.opacity = q; a[2].visible = q > .01; }
    if (ptg) { const z = s.p < 1 || s.hangus ? 0 : Math.min(1, (s.potong || 0) / 3); ptg.visible = z > 0; if (z) { ptg.material.map.repeat.x = z / 3; ptg.scale.x = ptg.w * z; ptg.center.x = .5 / z; } a[1].visible &&= z < 1; }
    for (const n in at) for (const l of at[n]) l.visible = s.isi.includes(n);
    const t = s.putar ? Math.max(.1, Math.abs(Math.cos(s.putar * Math.PI))) : 1, r = s.goyang ? Math.sin(s.goyang * 2) * .16 : 0; if (s.putar !== undefined || s.goyang !== undefined) for (const l of semua) { l.scale.y = l.w * t; l.material.rotation = l.r0 + r; l.position.y = s.putar ? Math.sin(s.putar * Math.PI) * .22 : 0; }
  };
  return g;
}
export function tempatKad(f, ibu) {
  const g = new T.Group(); ibu && ibu.add(g); const A = ALAS[f]; tapakBayang(g, 0, .004, .05, A ? .54 : .48); if (f === 'air') { kad(g, 'balang', 3, 8, { w: .92 }).position.y = .05; g.muat = 1; g.y = .03; } else if (A) { kad(g, A[0], A[1], 8, { w: A[2], y: -A[3] }).position.y = A[5]; g.muat = A[4]; g.y = A[5] + .01; g.minyak = A[0] === 'lekor'; } else { g.muat = .98; g.y = .07; }
  const R = A ? [A[6], A[7], A[8]] : f === 'air' ? [.36, .26, 0] : [.42, .32, 0], c = g.cincin = new T.Sprite(new T.SpriteMaterial({ map: cincinTx(), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); c.renderOrder = 7; c.position.y = g.y; c.lebar = (R[0] + .055) * 2.28; c.tinggi = (R[1] + .055) * 2.28; c.center.set(.5, .5 + R[2] / c.tinggi); c.scale.set(c.lebar, c.tinggi, 1); c.visible = false; g.add(c); return g;
}
const mangkuk = (f, n) => { const k = BEKAS2[f] && BEKAS2[f][n]; return k !== undefined ? [f, k] : BEKAS[n] < 6 ? ['bekas1', BEKAS[n]] : ['bekas2', BEKAS[n] - 6]; };
export function bekasKad(f, n, g) { if (f === 'air') { tapakBayang(g, 0, .004, 0, .4); kad(g, 'balang', RASA[n] - 1, 5, { w: .8 }).position.y = .24; return; } const [h, c] = mangkuk(f, n); tapakBayang(g, 0, .004, .03, .44); kad(g, h, c, 5, { w: 1.0 }).position.y = .14; }
/* gambar pesanan: lapisan yang sama, terus ke kanvas */
export function gambarKad(f, isi) {
  if (f === 'air') { const c = document.createElement('canvas'), x = c.getContext('2d'), z = IM.air.width / 1536, k = .6, isiK = (q, a, b, s = 1, X = 0, Y = 0) => x.drawImage(IM.air, q % 3 * 512 * z, ((q > 2 ? 512 : 0) + a) * z, 512 * z, (b - a) * z, 132 - 256 * k * s + X, 126 - 256 * k * s + a * k * s + Y, 512 * k * s, (b - a) * k * s); c.width = 264; c.height = 240; x.imageSmoothingQuality = 'high';
    const [p, q] = isi, t = (DASAR + BIBIR) / 2; if (!p) isiK(0, 0, 512); else { isiK(RASA[q || p], 0, 512); if (q) { isiK(RASA[p], t, 512); x.fillStyle = WR[q]; x.beginPath(); x.ellipse(132, 126 + (t - 256) * k, lebarCawan(t) / 2 * k * .95, 14, 0, 0, 7); x.fill(); } isiK(4, 0, 512, 1.35, -13, 14); } return c.toDataURL('image/png'); }
  const c = document.createElement('canvas'), x = c.getContext('2d'), plat = f === 'nasi' || f === 'kuih', ada = !plat && isi.length > 0, k = f === 'satay' ? (ada ? .42 : .58) : plat ? .64 : ada ? .56 : .645, ay = ada ? (f === 'satay' ? 84 : 76) : 120; c.width = 264; c.height = 240; x.imageSmoothingQuality = 'high';
  const im = IM[f], z = im.width / 1536, lukis = o => { const [px, py] = o.pusat || [0, 0], b = o.b || 1; x.save(); x.translate(132 + (px * (1 - b) + (o.x || 0)) * k, ay + (py * (1 - b) + (o.y || 0)) * k); x.rotate(-(o.r || 0)); x.drawImage(im, o.k % 3 * 512 * z, (o.k > 2 ? 512 : 0) * z, 512 * z, 512 * z, -256 * b * k, -256 * b * k, 512 * b * k, 512 * b * k); x.restore(); };
  lukis({ k: f === 'gunting' ? 2 : plat ? 0 : 1 }); for (const n in ATAS[f]) if (isi.includes(n)) lapisan(f, n).forEach(lukis);
  if (ada) { const s = 1 / 512 * 168, a = Object.keys(ATAS[f]).filter(n => isi.includes(n)); a.forEach((n, i) => { const [h, q] = mangkuk(f, n), m = IM[h], w = m.width / 1536; x.drawImage(m, q % 3 * 512 * w, (q > 2 ? 512 : 0) * w, 512 * w, 512 * w, 132 + (i - (a.length - 1) / 2) * 124 - 256 * s, 187 - 256 * s, 512 * s, 512 * s); }); }
  return c.toDataURL('image/png');
}
