"""Potong sheets/*.png (latar magenta, 3x2) -> <nama>.webp + list.json.
Makanan/hiasan: jalur 6 kotak 256. Ular: jalur 7 kotak 320 = muka buka, nganga, pening, pejam, bola A, bola B, telinga.
Bulatan kepala asal (garis tebal) dibuang: game lukis kepala guna bola A yang sama dengan badan, telinga di bawah, muka di atas.
python3 ular-buncit/sprites/build.py --semak   semak sahaja, tak tulis apa-apa"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/sheets/'; SEMAK = '--semak' in sys.argv
ULAR = ['pandan', 'oren', 'lebah', 'awan', 'laut', 'koko', 'panda', 'naga']; LAIN = ['makan_besar', 'makan_kecil', 'hiasan']
siap, gagal = [], 0
def kunci(im):  # buang magenta di latar dan 4px tepinya sahaja, supaya warna lavender dalam gambar kekal
    a = np.asarray(im.convert('RGB')).astype(np.float32); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); m[m < .25] = 0; m[np.asarray(Image.fromarray(((m > .8) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) == 0] = 0; al = 1 - m; al[al < .12] = 0
    c = np.clip((a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .12)[..., None], 0, 255); return Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA')
def bulatan(k):  # pusat dan jejari kepala: padankan bulatan pada tepi luar, telinga/sirip terbuang sebagai titik lari
    al = np.asarray(k)[..., 3] > 128; ys, xs = np.nonzero(al ^ cv2.erode(al.astype(np.uint8), np.ones((3, 3))).astype(bool)); h = cv2.HoughCircles(cv2.GaussianBlur((al * 255).astype(np.uint8), (5, 5), 0), cv2.HOUGH_GRADIENT, 1, 500, param1=100, param2=12, minRadius=148, maxRadius=175)[0][0]
    cx, cy, r = map(float, h)
    for had in (12, 8, 5, 3, 3, 2, 2):
        g = abs(np.hypot(xs - cx, ys - cy) - r) < had; A = np.c_[xs[g], ys[g], np.ones(g.sum())]; p = np.linalg.lstsq(A, xs[g] ** 2 + ys[g] ** 2, rcond=None)[0]; cx, cy = p[0] / 2, p[1] / 2; r = np.sqrt(p[2] + cx * cx + cy * cy)
    return cx, cy, r
def ular(kt):
    lab = lambda a: cv2.cvtColor((a[..., :3].astype(np.float32) / 255), cv2.COLOR_RGB2LAB); jalur = Image.new('RGBA', (2240, 320)); Y, X = np.mgrid[:512, :512]
    ba = np.asarray(kt[3][0]).astype(np.float32); L = lab(ba)[(ba[..., 3] > 250) & (ba[..., :3].min(-1) < 236)]; _, _, pal = cv2.kmeans(L[::40].astype(np.float32), 14, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS)
    pal = pal[pal[:, 0] < np.median(L[:, 0]) + 20]; C = [bulatan(kt[i][0]) for i in (0, 1, 2, 5)]; r = np.median([c[2] for c in C])
    for j, i in enumerate((0, 1, 2, 5)):
        a = np.asarray(kt[i][0]).astype(np.float32); cx, cy, r = C[j]; u, v = (X - cx) / r, abs(Y - cy) / r; d = np.hypot(X - cx, Y - cy); l = lab(a)
        beza = np.min([np.linalg.norm(l - p, axis=-1) for p in pal], 0); depan = (u > .5) & (v < .6); m = np.clip((beza - 13) / 14, 0, 1) * np.clip((np.where(depan, r - 13, r * .86) - d) / 4, 0, 1)
        m[(u < -.02) & (l[..., 0] > np.median(L[:, 0]) + 12) & (Y < cy + .1 * r) & (v > .15)] = 0   # buang kilat asal, bola dah ada kilat sendiri
        cakera = lambda x, y, q: np.clip((q - np.hypot(u - x, v - y)) * r / 2, 0, 1)
        if i in (0, 1): m = np.maximum(m, cakera(.245, .44, .28))   # putih mata
        m = np.maximum(m, cakera(.64, .555, .14))   # pipi
        def tampal(al, x0, k0):
            z = Image.fromarray(np.dstack([a[..., :3], al]).clip(0, 255).astype(np.uint8), 'RGBA'); f = 105 / r; z = z.transform((320, 320), Image.AFFINE, (1 / f, 0, cx - 160 / f, 0, 1 / f, cy - 160 / f), Image.BICUBIC); jalur.paste(z, (k0 * 320, 0))
        tampal(m * a[..., 3], 0, j)
        if j == 0: tampal(np.clip(d - r - 2, 0, 1) * a[..., 3], 0, 6)
    for j, i in ((4, 3), (5, 4)): k, b = kt[i]; k = k.crop(b).resize((236, 236), Image.LANCZOS); jalur.paste(k, (j * 320 + 42, 42))
    return jalur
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
        kt.append((k, b))
    if masalah: print('XX ', n, '; '.join(masalah)); gagal += 1; continue
    if n in ULAR: jalur = ular(kt)
    else:
        jalur = Image.new('RGBA', (1536, 256))
        for i, (k, b) in enumerate(kt):
            k = k.crop(b); s = 236 / max(k.size); k = k.resize((max(1, round(k.width * s)), max(1, round(k.height * s))), Image.LANCZOS); jalur.paste(k, (i * 256 + (256 - k.width) // 2, (256 - k.height) // 2))
    if not SEMAK: jalur.save(f'{D}/{n}.webp', quality=90, method=6)
    siap.append(n); print('OK ', n)
if not SEMAK: json.dump(siap, open(D + '/list.json', 'w'))
print(len(siap), 'siap'); sys.exit(1 if gagal else 0)
