"""Semak dan potong helaian dalam PROMPTS_LATAR.md (f_* dipotong oleh makanan.py).
python3 lepas-maghrib/sprites/latar.py --semak   semak sahaja"""
import os, sys
import numpy as np
from PIL import Image
S = os.path.dirname(os.path.abspath(__file__)) + '/sheets/'
A = {'f_air': 4, 'f_balang': 3, 'p_jiran': 0, 'p_prop': 0, 'ikon1': 0, 'ikon2': 0}; B = ['bg_padang', 'bg_surau', 'bg_lrt', 'bg_bank']; C = ['d_kampung', 'd_tunang', 'd_kahwin', 'd_teres', 'd_banglo']
siap = gagal = 0
for n in [*A, *B, *C]:
    f = S + n + '.png'
    if not os.path.exists(f): print('-- ', n, '(belum ada)'); continue
    im = Image.open(f).convert('RGB'); mas = []; bb = []
    if abs(im.width / im.height - 1.5) > .02: mas.append(f'nisbah {im.size}, patut 3:2')
    a = np.asarray(im.resize((1536, 1024))).astype(np.float32); latar = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255 > .7
    if n in B:
        if latar.mean() > .02: mas.append('latar penuh tak patut ada magenta')
    else:
        lebar = 768 if n in C else 512
        for r in range(2):
            for k in range(1536 // lebar):
                q = ~latar[r * 512:r * 512 + 512, k * lebar:k * lebar + lebar]; i = len(bb) + 1; ys, xs = np.where(q)
                if len(ys) < 4000: mas.append(f'kotak {i} kosong'); bb.append((0, 0, 0, 0)); continue
                if q[:3].any() or q[-3:].any() or q[:, :3].any() or q[:, -3:].any(): mas.append(f'kotak {i} kena tepi')
                bb.append((xs.min(), ys.min(), xs.max(), ys.max()))
        s = bb[:A.get(n, 0)]
        if s and max(max(x[j] for x in s) - min(x[j] for x in s) for j in range(4)) > 14: mas.append('cawan/balang tak sama saiz atau tempat')
        if n in C and max(x[3] for x in bb) - min(x[3] for x in bb) > 40: mas.append('garis tanah tak sama')
    if not mas and '--semak' not in sys.argv and n[:2] != 'f_':
        D = os.path.dirname(os.path.abspath(__file__)); k = im.resize((1536, 1024), Image.LANCZOS) if im.size != (1536, 1024) else im
        if n in B: k.save(f'{D}/{n}.webp', quality=82, method=6)
        else: m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); m[m < .12] = 0; al = 1 - m; al[al < .1] = 0; c = np.clip((a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .1)[..., None], 0, 255); Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8)).save(f'{D}/{n}.webp', quality=86, method=6)
    print('XX ' if mas else 'OK ', n, '; '.join(mas) or [f'{x[2] - x[0]}x{x[3] - x[1]}' for x in bb]); gagal += bool(mas); siap += not mas
print(siap, 'daripada 15 siap'); sys.exit(1 if gagal else 0)
