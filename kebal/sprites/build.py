"""Potong sheets/*.png -> atlas.webp + atlas.js, bg_*.webp, logo.webp. Jalankan: python3 kebal/sprites/build.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/sheets/'
TEAM = [None, (209, .82, 1.0), (143, .70, .80), (271, .55, .97), (78, .30, .72)]   # merah asal, biru, hijau, ungu, 4 = tank tak bertuan: hue, sat, terang

def key(im):   # buang magenta, siap nyah-campur tepi supaya tiada garis pink
    a = np.asarray(im.convert('RGB')).astype(np.float32); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1)
    m[m < .06] = 0; al = 1 - m; al[al < .06] = 0
    c = (a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .06)[..., None]
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)

def tint(a, t):
    if TEAM[t] is None: return a
    h, s, v = TEAM[t]; hsv = np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).astype(np.float32); d = np.abs((hsv[..., 0] * 360 / 255 - 3 + 180) % 360 - 180)
    w = np.clip((16 - d) / 4, 0, 1) * np.clip((hsv[..., 1] - 95) / 40, 0, 1); n = hsv.copy(); n[..., 0] = h * 255 / 360; n[..., 1] = np.clip(hsv[..., 1] * s * 1.25, 0, 255); n[..., 2] *= v
    rgb = np.asarray(Image.fromarray(n.astype(np.uint8), 'HSV').convert('RGB')).astype(np.float32); o = a.copy(); o[..., :3] = (a[..., :3] * (1 - w[..., None]) + rgb * w[..., None]).astype(np.uint8); return o

def patch(f, r, c, rgb):   # magenta DALAM objek (topi sihir, permata) bukan latar: tukar jadi warna rgb sebelum potong
    a = np.asarray(Image.open(S + f).convert('RGB')).astype(np.float32)[r * 512:r * 512 + 512, c * 512:c * 512 + 512]; m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1)
    l, _ = ndi.label(m > .5); inside = ndi.binary_fill_holes(l != l[0, 0]); inside = ndi.binary_erosion(inside, iterations=3); k = m[..., None]
    fix = np.clip(a - k * np.array([255, 0, 255]) + k * np.array(rgb), 0, 255); o = key(Image.fromarray(a.astype(np.uint8))); o[inside, :3] = fix[inside]; o[inside, 3] = 255; return o

def cells(f):
    a = key(Image.open(S + f)); return [a[r * 512:r * 512 + 512, c * 512:c * 512 + 512] for r in range(2) for c in range(3)]
def biggest(a): l, n = ndi.label(a[..., 3] > 60); k = np.argmax(ndi.sum(np.ones_like(l), l, range(1, n + 1))) + 1; o = a.copy(); o[~ndi.binary_dilation(l == k, iterations=2)] = 0; return o

out = []
def add(name, a, scale, teams=0, box=0):
    if box: a = a[256 - box:256 + box, 256 - box:256 + box]
    else: ys, xs = np.where(a[..., 3] > 20); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    for t in range(teams or 1):
        p = Image.fromarray(tint(a, t)); im = p.convert('RGBa').resize((round(p.width * scale), round(p.height * scale)), Image.LANCZOS).convert('RGBA'); out.append((name + (str(t) if teams else ''), im))
b, r, s, h, p, w = map(cells, ['tank_body.png', 'tank_barrel.png', 'soldier.png', 'weapon_hand.png', 'weapon_shell.png', 'weapon_tool.png'])
for i, n in enumerate(['tank', 'berat', 'laju', 'artileri']): add('b_' + n, b[i], .46, 5); add('l_' + n, r[i], .27, 5)
for i, n in enumerate(['askar', 'sniper', 'jurubom', 'medik']): add('s_' + n, s[i], .34, 4)
q = cells('soldier_pose.png')   # j_ = jalan, a_ = di udara
for n, j, a in [('askar', s[4], s[5]), ('sniper', q[0], q[3]), ('jurubom', q[1], q[4]), ('medik', q[2], q[5])]: add('j_' + n, j, .34, 4); add('a_' + n, a, .34, 4)
for i, e in enumerate(cells('explosion.png')): add('x_' + str(i), e, 1, 0, 112)   # kotak tetap supaya pusat tak lari
add('helmet', r[5], .2, 4); add('payung', r[4], .4); add('peti', b[4], .4); add('darah', b[5], .4)
for i, n in enumerate(['bazuka', 'snipe', 'shotgun', 'bat', 'grenade', 'dinamit']): add('w_' + n, h[i], .3)
for i, n in enumerate(['shell', 'cluster', 'lantun', 'drill', 'napalm', 'mega']): add('w_' + n, p[i], .3)
add('w_bomblet', biggest(p[1]), .24)
for i, n in enumerate(['mine', 'medkit', 'teleport', 'air', 'jet']): add('w_' + n, w[i], .3 if n != 'jet' else .45)

if os.path.exists(S + 'hat.png'):   # topi ganjaran + pistol tali
    ht = cells('hat.png'); ht[3] = patch('hat.png', 1, 0, (124, 76, 214)); ht[4] = patch('hat.png', 1, 1, (214, 60, 190))
    for n, e in zip(['h_koboi', 'h_chef', 'h_ayam', 'h_sihir', 'h_mahkota', 'w_tali'], ht): add(n, e, .3)

out.sort(key=lambda o: -o[1].height); W = 1024; x = y = rh = 2; m = {}; pos = []
rh = 0
for n, im in out:
    if x + im.width + 2 > W: x = 2; y += rh + 2; rh = 0
    pos.append((im, x, y)); m[n] = [x, y, im.width, im.height]; x += im.width + 2; rh = max(rh, im.height)
A = Image.new('RGBA', (W, y + rh + 2))
for im, x, y in pos: A.paste(im, (x, y))
A.save(D + '/atlas.webp', quality=90, method=6, exact=False); open(D + '/atlas.js', 'w').write('/* Dijana oleh build.py */\nwindow.KEBAL_ATLAS = ' + json.dumps(m, separators=(',', ':')) + ';\n')
for n in ['sunset', 'green', 'snow', 'night', 'volcano', 'city', 'space', 'beach']: Image.open(S + f'bg_{n}.png').convert('RGB').save(D + f'/bg_{n}.webp', quality=82, method=6)
l = key(Image.open(S + 'logo.png')); ys, xs = np.where(l[..., 3] > 20); l = Image.fromarray(l[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); l.convert('RGBa').resize((900, round(900 * l.height / l.width)), Image.LANCZOS).convert('RGBA').save(D + '/logo.webp', quality=88, method=6)
print(A.size, len(m), {f: os.path.getsize(D + '/' + f) // 1024 for f in os.listdir(D) if f.endswith('.webp')})
