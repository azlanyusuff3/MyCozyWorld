"""Potong sheets/*.png -> *.webp + list.json. Sheet yang belum ada dilangkau. Jalankan: python3 lepas-maghrib/sprites/build.py"""
import json, os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/sheets/'; HUB = D + '/../../assets/hub/'
GRID = {
    'makanan': ['apam_mentah', 'apam_masak', 'apam_hangus', 'apam_kacang', 'apam_jagung', 'apam_campur'],
    'bahan': ['adunan', 'kacang', 'jagung', 'laung', 'kuali', 'atm'],
    'orang1': ['org_budak', 'org_kakak', 'org_pakcik', 'org_makcik', 'org_abang', 'org_uncle'],
    'orang2': ['org_aunty', 'org_rider', 'org_adik', 'org_cikgu', 'pesaing', 'van'],
    'upgrade': ['up_kuali3', 'up_kuali4', 'up_api1', 'up_api2', 'up_kanopi', 'up_kerusi'],
}
def key(im):   # buang magenta dan warna pink di tepi
    a = np.asarray(im.convert('RGB')).astype(np.float32); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); m[m < .3] = 0
    al = 1 - m; al[al < .08] = 0; c = (a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .08)[..., None]
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)
def trim(a):
    ys, xs = np.where(a[..., 3] > 24)
    if not len(ys): raise SystemExit('Kotak kosong dalam sheet')
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
def simpan(im, n, w, h):
    im = im.convert('RGBa'); im.thumbnail((w, h), Image.LANCZOS); im.convert('RGBA').save(f'{D}/{n}.webp', quality=88, method=6)
def ada(n): return os.path.exists(S + n + '.png')
for f, nama in GRID.items():
    if not ada(f): continue
    im = Image.open(S + f + '.png').convert('RGB')
    if im.size != (1536, 1024): im = im.resize((1536, 1024), Image.LANCZOS)
    a = key(im)
    for i, n in enumerate(nama): r, c = divmod(i, 3); simpan(trim(a[r * 512:r * 512 + 512, c * 512:c * 512 + 512]), n, 384, 384)
if ada('kedai'):   # separuh atas kanopi, separuh bawah kaunter
    a = key(Image.open(S + 'kedai.png').convert('RGB').resize((1536, 1024), Image.LANCZOS)); simpan(trim(a[:512]), 'kanopi', 1100, 400); simpan(trim(a[512:]), 'kaunter', 1100, 400)
if ada('logo'): simpan(trim(key(Image.open(S + 'logo.png'))), 'logo', 800, 520)
for n in ['bg_padang', 'bg_surau', 'bg_lrt']:
    if ada(n): im = Image.open(S + n + '.png').convert('RGB'); im.thumbnail((1200, 1200), Image.LANCZOS); im.save(f'{D}/{n}.webp', quality=82, method=6)
if ada('card'):
    im = Image.open(S + 'card.png').convert('RGB'); im.thumbnail((900, 900), Image.LANCZOS); im.save(HUB + 'card_maghrib.webp', quality=84, method=6)
    l = json.load(open(HUB + 'list.json')); l += [] if 'card_maghrib' in l else ['card_maghrib']; json.dump(l, open(HUB + 'list.json', 'w'), indent=1)
l = sorted(f[:-5] for f in os.listdir(D) if f.endswith('.webp')); json.dump(l, open(D + '/list.json', 'w'), indent=1); print(len(l), 'sprite:', ', '.join(l) or '(belum ada)')
