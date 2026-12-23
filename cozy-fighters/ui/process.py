"""Potong art UI dari ChatGPT: ui/src/*.png -> ui/*.webp + kad hub. Guna: python3 cozy-fighters/ui/process.py"""
import os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..'); S = os.path.join(H, 'src')
sys.path.insert(0, os.path.join(R, 'salon', 'sprites'))
from process import key
def trim(i): return i.crop(i.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox())
def out(i, n, q=84): f = os.path.join(H, n + '.webp'); i.save(f, 'WEBP', quality=q); print(n, i.size, os.path.getsize(f) // 1024, 'KB')
logo = trim(key(Image.open(os.path.join(S, 'logo.png')))); l = logo.copy(); l.thumbnail((640, 640), Image.LANCZOS); out(l, 'logo', 90)
NAMES = ['fist', 'slam', 'dagger', 'daggers', 'arrow', 'bow', 'spark', 'orb', 'boot', 'trophy', 'dummy', 'book']
sh = Image.open(os.path.join(S, 'icons.png')); w, h = sh.width / 4, sh.height / 3
for k, n in enumerate(NAMES):
    c, r = k % 4, k // 4; i = trim(key(sh.crop((round(c * w), round(r * h), round(c * w + w), round(r * h + h))))); i.thumbnail((120, 120), Image.LANCZOS)
    o = Image.new('RGBA', (128, 128)); o.paste(i, ((128 - i.width) // 2, (128 - i.height) // 2)); out(o, 'i_' + n, 90)
pp = Image.open(os.path.join(S, 'pip_props.png'))
for k, (n, z) in enumerate([('p_mine', 140), ('p_turret', 190), ('p_bomb', 110), ('p_rocket', 380), ('i_gun', 0), ('i_bomb', 0)]):
    i = trim(key(pp.crop((k % 3 * 512, k // 3 * 512, k % 3 * 512 + 512, k // 3 * 512 + 512))))
    if z: i.thumbnail((z, z), Image.LANCZOS); out(i, n, 88)
    else: i.thumbnail((120, 120), Image.LANCZOS); o = Image.new('RGBA', (128, 128)); o.paste(i, ((128 - i.width) // 2, (128 - i.height) // 2)); out(o, n, 90)
pp = Image.open(os.path.join(S, 'icons2.png'))
for k, n in enumerate(['flame', 'blast', 'cannon', 'leaf', 'flower', 'heart']):
    i = trim(key(pp.crop((k % 3 * 512, k // 3 * 512, k % 3 * 512 + 512, k // 3 * 512 + 512)))); i.thumbnail((120, 120), Image.LANCZOS); o = Image.new('RGBA', (128, 128)); o.paste(i, ((128 - i.width) // 2, (128 - i.height) // 2)); out(o, 'i_' + n, 90)
for n in ['stage_forest', 'stage_desert', 'stage_snow', 'stage_volcano', 'menu_portrait', 'menu_landscape']:
    i = Image.open(os.path.join(S, n + '.png')).convert('RGB'); out(i, n, 82); t = i.crop((0, 0, i.width, 8)).resize((1, 1), Image.BOX).getpixel((0, 0)); print('   langit', t)
# kad hub
b = Image.open(os.path.join(S, 'stage_forest.png')).convert('RGBA').crop((330, 0, 1130, 800))
for n, x, f, s in [('bear_side_attack', 235, 0, 1.0), ('assassin_side_windup', 590, 1, .9)]:
    p = Image.open(os.path.join(R, 'assets/heroes/opt', n + '.webp')).convert('RGBA'); p = p.resize((round(576 * s),) * 2, Image.LANCZOS)
    if f: p = p.transpose(Image.FLIP_LEFT_RIGHT)
    b.alpha_composite(p, (max(0, round(x - 288 * s)), round(745 - 462 * s))) if x - 288 * s >= 0 else b.alpha_composite(p.crop((round(288 * s - x), 0, p.width, p.height)), (0, round(745 - 462 * s)))
g = logo.copy(); g.thumbnail((620, 400), Image.LANCZOS); b.alpha_composite(g, ((800 - g.width) // 2, 14))
b.convert('RGB').save(os.path.join(R, 'assets/hub/card_fighters.webp'), 'WEBP', quality=84)
