"""Potong sheets/f_*.png (6 kotak) -> makan_<nama>.webp, latar jadi lutsinar, kedudukan dikekalkan.
python3 lepas-maghrib/sprites/makanan.py --semak   semak sahaja"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/sheets/'; SEMAK = '--semak' in sys.argv
NAMA = ['apam', 'satay', 'ckt', 'lekor', 'gunting', 'nasi', 'kuih', 'bekas1', 'bekas2', 'air', 'balang']; ASAS = {'apam': 3, 'satay': 3, 'ckt': 3, 'lekor': 3, 'gunting': 4}
def sayur(h):
    """Mangkuk sayur (kotak 5) terlukis jadi telur. Timbun semula dengan sayur dari f_nasi kotak 4."""
    s = Image.open(D + '/makan_nasi.webp').crop((0, 512, 512, 1024)); s = s.crop(s.getbbox())
    w = Image.new('RGBA', (1024, 1024)); ImageDraw.Draw(w).ellipse((190, 338, 834, 642), fill=(38, 74, 20, 255)); h.alpha_composite(w.resize((512, 512), Image.LANCZOS), (512, 512))
    letak = [(-88, -52), (0, -64), (88, -50), (-104, -22), (100, -20), (-48, -34), (46, -34), (-62, 0), (62, 0), (0, -14), (0, 14), (-20, -44), (28, -8)]
    for i, (x, y) in enumerate(letak):
        t = s.resize((int(s.width * 1.12), int(s.height * 1.12)), Image.LANCZOS).rotate([0, 25, -20, 180, 160][i % 5], expand=True, resample=Image.BICUBIC); h.alpha_composite(t, (768 + x - t.width // 2, 768 + y - t.height // 2))
    return h
siap = gagal = 0
for n in NAMA:
    f = S + 'f_' + n + '.png'
    if not os.path.exists(f): print('-- ', n, '(belum ada)'); continue
    im = Image.open(f).convert('RGB'); mas = []
    if abs(im.width / im.height - 1.5) > .02: mas.append(f'nisbah {im.size}, patut 3:2')
    im = im.resize((1536, 1024), Image.LANCZOS) if im.size != (1536, 1024) else im
    a = np.asarray(im).astype(np.float32); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); m[m < .12] = 0; al = 1 - m; al[al < .1] = 0; bb = []
    for i in range(6):
        r, k = divmod(i, 3); q = al[r * 512:r * 512 + 512, k * 512:k * 512 + 512] > .3
        if q.sum() < 4000: mas.append(f'kotak {i + 1} kosong'); bb.append(None); continue
        if q[:3].any() or q[-3:].any() or q[:, :3].any() or q[:, -3:].any(): mas.append(f'kotak {i + 1} kena tepi')
        ys, xs = np.where(q); bb.append((xs.min(), ys.min(), xs.max(), ys.max()))
    b = [x for x in bb[:ASAS.get(n, 0)] if x]
    if b:
        w = [x[2] - x[0] for x in b]; cx = [(x[0] + x[2]) / 2 for x in b]; cy = [(x[1] + x[3]) / 2 for x in b]
        if max(w) > min(w) * 1.12: mas.append(f'lebar asas tak sama {w}')
        if max(cx) - min(cx) > 26 or max(cy) - min(cy) > 34: mas.append('asas tak setempat')
    if mas: print('XX ', n, '; '.join(mas)); gagal += 1; continue
    print('OK ', n, [f'{x[2] - x[0]}x{x[3] - x[1]}' for x in bb]); siap += 1
    if not SEMAK:
        c = np.clip((a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .1)[..., None], 0, 255); h = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8))
        if n == 'bekas2': h = sayur(h)
        h.save(f'{D}/makan_{n}.webp', quality=88, method=6)
print(siap, 'daripada', len(NAMA), 'siap'); sys.exit(1 if gagal else 0)
