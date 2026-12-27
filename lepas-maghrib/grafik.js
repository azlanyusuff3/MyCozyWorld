/* Tahap grafik: 0 Laju, 1 Cantik, 2 Ultra (PC). Dibaca sekali masa buka; tukar tahap = muat semula halaman. */
const K = 'mycozyworld_lepas_maghrib_grafik', baca = () => { try { return localStorage.getItem(K); } catch (e) { return null; } };
const pc = matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth > 700, lemah = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && !pc);
const s = baca(); export const DIPILIH = s !== null, TAHAP = DIPILIH && [0, 1, 2].includes(+s) ? +s : lemah ? 0 : pc ? 2 : 1, TINGGI = TAHAP > 0, ULTRA = TAHAP === 2;
export const NAMA = [['Laju', 'Ringan. Untuk phone lama'], ['Cantik', 'Untuk phone biasa ke atas'], ['Ultra', 'Paling cantik. Untuk PC dan phone kuat']];
export const tukar = t => { try { localStorage.setItem(K, t); } catch (e) { } location.reload(); };
