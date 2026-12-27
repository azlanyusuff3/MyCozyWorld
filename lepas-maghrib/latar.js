/* Latar, gerai jiran, barang dan impian lukisan (sprites/latar.py). Kalau gambar tak ada, dunia.js dan impian.js guna model 3D. */
import * as T from './lib/three.module.min.js';
import { adaHelai, IM } from './lukisan.js';
const TX = {}, bahan = [];
function teks(h) { if (TX[h]) return TX[h]; const t = TX[h] = new T.Texture(IM[h]); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }
const satah = (h, o) => { const m = new T.MeshBasicMaterial({ map: teks(h), toneMapped: false, fog: false, side: T.DoubleSide, ...o }); bahan.push(m); return m; };
export const malap = v => bahan.forEach(m => m.color.setScalar(v));
/* kotak ke-k dari helaian lajur x 2; w = lebar kotak dalam dunia; dasar = berapa jauh bawah kotak tu yang duduk atas tanah (0 atas, 1 bawah) */
export function papanKad(ibu, h, k, w, dasar, x, y, z, lajur = 3) {
  const t = w * (lajur === 3 ? 1 : 2 / 3), q = new T.PlaneGeometry(w, t), g = new T.Group(), m = TX['m' + h] ||= satah(h, { transparent: true, alphaTest: .04 }), p = new T.Mesh(q, m); q.translate(0, (dasar - .5) * t, 0);
  g.kotak = k => { const uv = q.attributes.uv, a = k % lajur / lajur + .001, b = a + 1 / lajur - .002, y = k < lajur ? .5 : 0; uv.setXY(0, a, y + .499); uv.setXY(1, b, y + .499); uv.setXY(2, a, y + .001); uv.setXY(3, b, y + .001); uv.needsUpdate = true; };
  g.kotak(k); g.add(p); g.badan = p; g.position.set(x, y, z); ibu && ibu.add(g); return g;
}
/* lukisan penuh; ufuk = tinggi garisan yang jatuh pada bahagian "di" dari atas; bahagian atas disambung dengan warna langit yang sama */
export function latarPenuh(ibu, h, w, di, ufuk, x, z, atas = 10) {
  const t = w / 1.5, q = new T.PlaneGeometry(w, t + atas), uv = q.attributes.uv; uv.setY(0, 1 + atas / t); uv.setY(1, 1 + atas / t); const m = new T.Mesh(q, satah(h)); m.position.set(x, ufuk + di * t - t / 2 + atas / 2, z); ibu.add(m); return m;
}
export const ada = adaHelai;
const TEMPAT = { kuali: [1, 0], api: [1, 1], lampu: [1, 2], kerusi: [1, 3], kanopi: [1, 4], van: [1, 5], radio: [2, 0], upgrade: [2, 1], pekerja: [2, 2], impian: [2, 3], atm: [2, 4], laung: [2, 5] };
/* ikon untuk butang (HTML) */
export const ikon = n => { const [h, k] = TEMPAT[n]; return `<em class="ik" style="background-image:url(sprites/ikon${h}.webp);background-position:${k % 3 * 50}% ${k > 2 ? 100 : 0}%"></em>`; };
export const muka = n => `<em class="ik" style="background-image:url(sprites/orang_${n}.webp);background-size:480% 320%;background-position:9.5% 6%"></em>`;
