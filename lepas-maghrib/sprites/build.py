"""Potong sheets/<watak>.png (6 aksi) -> orang_<watak>.webp (1536x1024, 6 kotak, kaki sebaris) + list.json.
python3 lepas-maghrib/sprites/build.py --semak   semak sahaja, tak tulis apa-apa"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/sheets/'; SEMAK = '--semak' in sys.argv
WATAK = ['makcik', 'budak', 'kakak', 'pakcik', 'abang', 'uncle', 'aunty', 'rider', 'adik', 'cikgu', 'chef', 'pembantu', 'juruwang', 'pengantin_l', 'pengantin_p']
siap, gagal = [], 0
for n in WATAK:
    if not os.path.exists(S + n + '.png'): print('-- ', n, '(belum ada)'); continue
    im = Image.open(S + n + '.png').convert('RGB'); masalah = []
    if abs(im.width / im.height - 1.5) > .02: masalah.append(f'nisbah {im.size}, patut 3:2')
    im = im.resize((1536, 1024), Image.LANCZOS) if im.size != (1536, 1024) else im
    a = np.asarray(im).astype(np.float32); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); m[m < .12] = 0; al = 1 - m; al[al < .1] = 0
    if al[:4].mean() + al[-4:].mean() + al[:, :4].mean() + al[:, -4:].mean() > .1: masalah.append('latar bukan magenta rata, atau watak kena tepi')
    c = np.clip((a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .1)[..., None], 0, 255); l, k = ndi.label(al > .3); sz = ndi.sum(np.ones_like(l), l, range(1, k + 1)) if k else []
    ob = [i + 1 for i, s in enumerate(sz) if s > 15000]; pos = sorted((int(y > 512), x, o) for (y, x), o in zip((ndi.center_of_mass(l == o) for o in ob), ob))
    if [p[0] for p in pos] != [0, 0, 0, 1, 1, 1]: masalah.append(f'jumpa {len(ob)} watak, patut 3 atas dan 3 bawah')
    if masalah: print('XX ', n, '; '.join(masalah)); gagal += 1; continue
    tinggi = []; helai = Image.new('RGBA', (1536, 1024))
    for i, (_, _, o) in enumerate(pos):
        M = ndi.binary_dilation(l == o, iterations=3); ys, xs = np.where(M & (al > .2)); tinggi.append(ys.max() - ys.min())
        if SEMAK: continue
        q = Image.fromarray(np.dstack([c, al * 255 * M]).astype(np.uint8)).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); q.thumbnail((508, 500), Image.LANCZOS); helai.paste(q, (i % 3 * 512 + (512 - q.width) // 2, i // 3 * 512 + 504 - q.height))
    if not SEMAK: helai.save(f'{D}/orang_{n}.webp', quality=88, method=6)
    print('OK ', n, 'tinggi', min(tinggi), 'hingga', max(tinggi), '(beza besar, semak saiz)' if max(tinggi) > min(tinggi) * 1.12 else ''); siap.append(n)
if not SEMAK: json.dump(siap, open(D + '/list.json', 'w'))
print(len(siap), 'daripada', len(WATAK), 'siap'); sys.exit(1 if gagal else 0)
