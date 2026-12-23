"""Cozy Fighters: potong 3 sheet boss (boss_{side,fight,action}_sheet.png) -> opt/boss_*.webp + ui/portrait_boss.webp.
Guna: python3 assets/heroes/process_boss.py"""
import os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', '..', 'salon', 'sprites'))
from process import key
# nama, (x tengah badan, y tapak) dalam sel 512; saiz kekal 1:1, kanvas 576, tapak y=462
CELLS = {
    'side': [('side_idle', 255, 461), ('side_walk1', 255, 461), ('side_walk2', 255, 461), ('side_windup', 262, 461), ('side_attack', 205, 461), ('side_hurt', 258, 461)],
    'fight': [('fight_air', 250, 450), ('fight_hop', 230, 401), ('fight_guard', 247, 461), ('fight_fly', 255, 392), ('fight_down', 255, 461), ('fight_getup', 240, 461)],
    'action': [('windup', 257, 461), ('attack', 205, 461), ('cast', 268, 461), ('throw1', 268, 461), ('throw2', 200, 461), ('victory', 266, 461)],
}
for sh, cells in CELLS.items():
    sheet = Image.open(os.path.join(H, 'sheets', f'boss_{sh}_sheet.png'))
    for i, (n, ax, ay) in enumerate(cells):
        x, y = i % 3 * 512, i // 3 * 512
        im = key(sheet.crop((x, y, x + 512, y + 512))).convert('RGBA')
        out = Image.new('RGBA', (576, 576)); out.paste(im, (288 - ax, 462 - ay))
        if out.getchannel('A').histogram()[128:] and sum(out.getchannel('A').histogram()[128:]) < 0.995 * sum(im.getchannel('A').histogram()[128:]): print('TERPOTONG', n)
        out.save(os.path.join(H, 'opt', f'boss_{n}.webp'), 'WEBP', quality=86)
        if n == 'side_idle':
            face = im.crop((175, 30, 425, 280)).resize((256, 256), Image.LANCZOS)
            bg = Image.new('RGBA', (256, 256)); px = bg.load()
            for v in range(256):
                for u in range(256):
                    d = min(1, (((u - 128) ** 2 + (v - 150) ** 2) ** .5) / 180); px[u, v] = (int(240 - 170 * d), int(110 - 90 * d), int(40 - 20 * d), 255)
            bg.alpha_composite(face); bg.convert('RGB').save(os.path.join(H, '..', 'ui', 'portrait_boss.webp'), 'WEBP', quality=88)
