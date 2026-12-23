"""Cozy Fighters: potong assets/heroes/sheets/<hero>_fight_sheet.png (1536x1024, magenta, 3x2)
-> assets/heroes/opt/<hero>_fight_{air,hop,guard,fly,down,getup}.webp (576x576, tapak kaki y=462).
Guna: python3 assets/heroes/process_fight.py archer"""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', '..', 'salon', 'sprites'))
from process import key  # magenta keying
NAMES = ['air', 'hop', 'guard', 'fly', 'down', 'getup']
# scale = saiz webp hero / saiz sheet; anchor = (x tengah badan, y tapak) dalam sel 512
CFG = {'archer': (0.872, [(245, 427), (248, 428), (240, 461), (230, 396), (232, 462), (240, 461)]),
       'bear': (0.823, [(250, 444), (255, 401), (250, 461), (240, 382), (240, 461), (255, 461)]),
       'assassin': (0.892, [(250, 462), (270, 414), (288, 461), (250, 400), (265, 461), (275, 461)]),
       'mage': (0.869, [(215, 446), (230, 424), (215, 461), (250, 406), (250, 462), (230, 461)]),
       'pyro': (0.841, [(235, 426), (250, 426), (265, 461), (250, 426), (255, 461), (250, 461)]),
       'healer': (0.847, [(195, 398), (225, 419), (215, 462), (235, 419), (255, 461), (215, 463)]),
       'gunner': (1.0, [(215, 419), (245, 419), (230, 461), (240, 419), (255, 461), (215, 461)]),
       'knight': (0.88, [(235, 439), (255, 439), (240, 461), (255, 439), (255, 461), (240, 461)])}
# Bulwark ada sheet sisi khas dengan perisai (Cozy Arena kekal guna knight_side_*)
SIDE = {'knight': ('shield', ['idle', 'walk1', 'walk2', 'windup', 'attack', 'hurt'], [(285, 461), (262, 461), (267, 461), (300, 461), (240, 461), (290, 461)])}
hero = sys.argv[1]; sc, anc = CFG[hero]
jobs = [('fight', NAMES, anc)] + ([SIDE[hero]] if hero in SIDE else [])
for kind, names, anc in jobs:
  sheet = Image.open(os.path.join(H, 'sheets', f'{hero}_{kind}_sheet.png'))
  for i, n in enumerate(names):
      x, y = i % 3 * 512, i // 3 * 512
      im = key(sheet.crop((x, y, x + 512, y + 512))).convert('RGBA')
      s = round(512 * sc); im = im.resize((s, s), Image.LANCZOS)
      out = Image.new('RGBA', (576, 576)); ax, ay = anc[i]
      out.paste(im, (round(288 - ax * sc), round(462 - ay * sc)))
      f = os.path.join(H, 'opt', f'{hero}_{kind}_{n}.webp'); out.save(f, 'WEBP', quality=88); print(n, out.getbbox(), os.path.getsize(f))
