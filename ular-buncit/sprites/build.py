"""Potong sheets/*.png (latar magenta, 3x2) -> <nama>.webp (jalur 6 kotak 256) + list.json.
python3 ular-buncit/sprites/build.py --semak   semak sahaja, tak tulis apa-apa"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/sheets/'; SEMAK = '--semak' in sys.argv
ULAR = ['pandan', 'oren', 'lebah', 'awan', 'laut', 'koko', 'panda', 'naga']; LAIN = ['makan_besar', 'makan_kecil', 'hiasan']
siap, gagal = [], 0
def kunci(im):  # buang magenta di latar dan 4px tepinya sahaja, supaya warna lavender dalam gambar kekal
    a = np.asarray(im.convert('RGB')).astype(np.float32); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); m[m < .25] = 0; m[np.asarray(Image.fromarray(((m > .8) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) == 0] = 0; al = 1 - m; al[al < .12] = 0
    c = np.clip((a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .12)[..., None], 0, 255); return Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA')
for n in ULAR + LAIN + ['logo', 'tanah', 'card']:
    f = S + n + '.png'
    if not os.path.exists(f): print('-- ', n, '(belum ada)'); continue
    im = Image.open(f)
    if n in ('tanah', 'card'):
        z = (1024, 1024) if n == 'tanah' else (900, 900); k = min(im.size); im = im.convert('RGB').crop(((im.width - k) // 2, (im.height - k) // 2, (im.width + k) // 2, (im.height + k) // 2)).resize(z, Image.LANCZOS)
        if not SEMAK: im.save(D + ('/tanah.webp' if n == 'tanah' else '/../card.webp'), quality=84, method=6)
        if n == 'tanah': siap.append(n)
        print('OK ', n); continue
    q = kunci(im)
    if n == 'logo':
        q = q.crop(q.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); q.thumbnail((900, 700), Image.LANCZOS)
        if not SEMAK: q.save(D + '/logo.webp', quality=90, method=6)
        siap.append(n); print('OK ', n); continue
    masalah = [] if abs(im.width / im.height - 1.5) < .02 else [f'nisbah {im.size}, patut 3:2']
    q = q.resize((1536, 1024), Image.LANCZOS); kt = []
    for i in range(6):
        k = q.crop((i % 3 * 512, i // 3 * 512, i % 3 * 512 + 512, i // 3 * 512 + 512)); al = np.asarray(k)[..., 3] > 60; b = Image.fromarray(al).getbbox()
        if not b or al.mean() < .03: masalah.append(f'kotak {i + 1} kosong'); continue
        if al.mean() > .92 or al[:3].any() or al[-3:].any() or al[:, :3].any() or al[:, -3:].any(): masalah.append(f'kotak {i + 1} kena tepi atau latar bukan magenta')
        kt.append((k.crop(b), b))
    if masalah: print('XX ', n, '; '.join(masalah)); gagal += 1; continue
    jalur = Image.new('RGBA', (1536, 256))
    for i, (k, b) in enumerate(kt):
        # semua kepala guna skala yang sama, supaya saiz tak melompat bila mulut buka; bola dan makanan penuhi kotak
        s = 236 / max(max(x.size) for j, (x, _) in enumerate(kt) if j not in (3, 4)) if n in ULAR and i not in (3, 4) else 236 / max(k.size)
        k = k.resize((max(1, round(k.width * s)), max(1, round(k.height * s))), Image.LANCZOS); jalur.paste(k, (i * 256 + (256 - k.width) // 2, (256 - k.height) // 2))
    if not SEMAK: jalur.save(f'{D}/{n}.webp', quality=90, method=6)
    siap.append(n); print('OK ', n)
if not SEMAK: json.dump(siap, open(D + '/list.json', 'w'))
print(len(siap), 'siap'); sys.exit(1 if gagal else 0)
