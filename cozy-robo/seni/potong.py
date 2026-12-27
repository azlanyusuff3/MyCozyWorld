# sheets/*.png -> ../ui/*.webp. Logo: buang latar magenta.   python3 cozy-robo/seni/potong.py
import os
import numpy as np
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__));O=D+'/../ui';os.makedirs(O,exist_ok=True)
for n in('bengkel','pelabuhan','kilang'):Image.open(f'{D}/sheets/arena_{n}.png').convert('RGB').save(f'{O}/arena_{n}.webp',quality=84,method=6)
a=np.asarray(Image.open(D+'/sheets/logo.png').convert('RGB')).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
k=np.clip((np.minimum(r,b)-g)/255,0,1);al=np.clip((1-k)*1.12-.1,0,1) # k: banyak mana magenta
al[k<.12]=1;c=(a-np.array([255,0,255])*(1-al[...,None]))/np.maximum(al[...,None],.05);x=np.minimum(c[...,0],c[...,2])>c[...,1]+60;x&=al<.98;c[x]=[20,22,48]
im=Image.fromarray(np.dstack([c.clip(0,255),al*255]).astype('uint8'));im=im.crop(im.getchannel('A').point(lambda v:255*(v>20)).getbbox());im.resize((900,round(900*im.height/im.width)),Image.LANCZOS).save(O+'/logo.webp',quality=90,method=6)
for f in sorted(os.listdir(O)):print(f,os.path.getsize(O+'/'+f)//1024,'KB')
