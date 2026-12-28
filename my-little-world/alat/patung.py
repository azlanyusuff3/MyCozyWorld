"""Potong kepingan patung kertas Lia:  python3 my-little-world/alat/patung.py
art-asal/{lia_badan,gaun*,atas*,luar,bawah*,kasut*,rambut*,aksesori,beg}.png -> art/lia/*.webp + art/lia/data.js
Ruang patung = lajur pertama lia_badan.png (512 x 1024, tengah x=256)."""
from PIL import Image, ImageDraw, ImageChops
import numpy as np, os, json, shutil
from scipy import ndimage as nd
from potong import kunci, kecil
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=R+'/art/lia/';RES=.85
shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
W,H=640,1200;MX,MY=64,150     # kanvas kerja dengan ruang tepi
DATA={}
def simpan(im,n):
    b=im.getchannel('A').point(lambda v:255*(v>8)).getbbox()
    im.crop(b) and kecil(im.crop(b),RES).save(f'{O}{n}.webp',quality=84,method=6,alpha_quality=90); return [b[0]-MX,b[1]-MY,b[2]-b[0],b[3]-b[1]]
def poli(im,p):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon([(x+MX,y+MY) for x,y in p],fill=255);o=im.copy();o.putalpha(ImageChops.multiply(im.getchannel('A'),m));return o
def topeng(im,m): o=im.copy();o.putalpha(Image.fromarray((np.asarray(im.getchannel('A'))*m).astype('uint8')));return o
def bersih(im):                                                     # buang serpihan kecil
    a=np.asarray(im.getchannel('A'));l,n=nd.label(a>40)
    if n<2:return im
    s=nd.sum(a>40,l,range(1,n+1));k=np.isin(nd.grey_dilation(l,size=(5,5)),[i+1 for i in range(n) if s[i]>90]);return topeng(im,k)
def letak(im,x,y,k=1):                                              # x = tengah, y = atas
    if k!=1: im=kecil(im,k)
    c=Image.new('RGBA',(W,H));c.paste(im,(round(MX+x-im.width/2),round(MY+y)));return c
def sel(fail,L,B):
    im=kunci(Image.open(f'{R}/art-asal/{fail}.png'));w,h=im.width//L,im.height//B;o=[]
    for i in range(L*B):
        c=bersih(im.crop((i%L*w,i//L*h,i%L*w+w,i//L*h+h)));b=c.getchannel('A').point(lambda v:255*(v>40)).getbbox();o.append((c.crop(b),b[0]+(b[2]-b[0])/2-w/2,b[1]))   # imej, sasar dari tengah lajur, y asal
    return o
# ---------- badan
A=kunci(Image.open(R+'/art-asal/lia_badan.png'));d=Image.new('RGBA',(W,H));d.paste(A.crop((0,0,512,1024)),(MX,MY))
kiri=lambda p:[(512-x,y) for x,y in p]
TG=[(0,270),(186,262),(188,300),(190,394),(176,430),(130,560),(110,660),(0,660)]
KL=[(0,300),(120,340),(131,357),(186,392),(192,400),(176,430),(130,560),(110,660),(0,660)]        # kulit tangan di bawah lengan baju T
dua=lambda p:Image.alpha_composite(poli(d,p),poli(d,kiri(p)))
DATA['tangan']=simpan(bersih(dua(TG)),'tangan')
DATA['kulit_tangan']=simpan(bersih(dua(KL)),'kulit_tangan')
DATA['badan']=simpan(poli(d,[(180,258),(332,258),(334,300),(326,394),(350,518),(256,530),(162,518),(186,394),(178,300)]),'badan')
DATA['leher']=simpan(poli(d,[(226,236),(287,236),(291,272),(270,288),(243,288),(222,272)]),'leher')
DATA['kepala']=simpan(poli(d,[(120,0),(400,0),(400,240),(284,252),(284,262),(228,262),(228,252),(120,240)]),'kepala')
DATA['kaki']=simpan(poli(d,[(100,500),(412,500),(412,1024),(100,1024)]),'kaki')
k=poli(d,[(100,708),(412,708),(412,1024),(100,1024)]);jl=k.crop((0,MY+712,W,MY+716)).resize((W,96));k.paste(jl,(0,MY+620));DATA['kulit_kaki']=simpan(k,'kulit_kaki')
# ---------- pakaian
def pakaian(id,im,lengan=True,kaki=False):
    a=np.asarray(im.getchannel('A'))>60;D={}
    if lengan:
        # setiap belah: cari ketiak (tempat paling atas ada ruang antara lengan dan badan), potong dari bahu ke ketiak
        m=np.ones(a.shape,bool);bwh=[0,0]
        for q in (0,1):
            f=a[:,::-1] if q else a
            for y in range(MY+300,MY+600):
                v=np.where(f[y,:MX+256])[0]
                g=np.where(np.diff(v)>3)[0] if len(v)>1 else []
                if len(g):
                    x1,y1=v[g[-1]]+2,y;x0,y0=MX+187,MY+250;bwh[q]=y1
                    for t in range(0,y1+4):
                        x=int(x0+(x1-x0)*max(0,t-y0)/max(1,y1-y0))
                        if q:m[t,W-x-2:W-x+1]=0
                        else:m[t,x-1:x+2]=0
                    break
        l,n=nd.label(a&m);teng=set(np.unique(l[:,W//2-50:W//2+50]))-{0};luar=np.isin(l,list(set(range(1,n+1))-teng))
        if luar.sum()>800:
            yy=np.arange(a.shape[0])[:,None];had=np.where(np.arange(W)<W//2,bwh[0],bwh[1])[None,:]
            luas=nd.binary_dilation(luar,iterations=16)&(yy<had+8)
            sl=topeng(im,luar|luas|nd.binary_dilation(luar,iterations=3)&~a);bd=topeng(im,~nd.binary_dilation(luar,iterations=2)|(~luar&a))
            D['l']=simpan(bersih(sl),id+'_l');im=bersih(bd)
    if kaki:
        c=a[MY+480:,W//2-3:W//2+3].any(1);D['c']=int(480+np.where(~c)[0][0])
    D['b']=simpan(im,id);DATA[id]=D
def baris(fail,L,B,ids,fn):
    for id,s in zip(ids,sel(fail,L,B)):fn(id,*s)
KAKI={'pijama','dungaree','jeans','seluarsukan','oren','ungu','kargo','denimpendek'}
for f,ids in(('gaun1',['pinafor','kurungbunga','puteri']),('gaun2',['polka','tembikai','pijama']),('gaun3',['gaunhijau','uniform','dungaree'])):
    baris(f,3,1,ids,lambda id,im,x,y:pakaian(id,letak(im,256+x,261),kaki=id in KAKI))
for f,ids in(('atas1',['kemeja','bajusukan','jalur','pelaut','hati','oyen']),('atas2',['kurungbiru','kebaya','blaus','sweater','hoodie','petak'])):
    baris(f,3,2,ids,lambda id,im,x,y:pakaian(id,letak(im,256+x,{'hoodie':254,'petak':254}.get(id,261))))
baris('luar',3,2,['denim','kardigan','bajuhujan','bomber','vest','renda'],lambda id,im,x,y:pakaian(id,letak(im,256+x,252 if id!='vest' else 262,1.04),lengan=id!='vest'))
for f,ids in(('bawah1',['jeans','seluarsukan','oren','ungu','kargo','denimpendek']),('bawah2',['skirtkoral','skirtpetak','tutu','kain','kainbiru','skirttingkat'])):
    baris(f,3,2,ids,lambda id,im,x,y:pakaian(id,letak(im,256+x,466),lengan=False,kaki=id in KAKI))
baris('kasut1',3,2,['kuning','putih','merah','ballet','selipar','but'],lambda id,im,x,y:pakaian(id,letak(im,256,979-im.height),lengan=False))
# ---------- kepala: rambut ikut tengah lajur, bukan tengah gambar (tocang dan ekor tak simetri)
Y={'ekor':26,'sanggul':42,'pendek':50}
baris('rambut1',3,2,['bob','pendek','panjang','tocang','ekor','sanggul'],lambda id,im,x,y:pakaian(id,letak(im,256+x,Y.get(id,56)),lengan=False))
def r2(id,im,x,y):
    pakaian(id,letak(im,256,46,1.13) if id.startswith('tudung') else letak(im,256+x,56),lengan=False)
baris('rambut2',3,2,['ikal','kerinting','tocangsisi','tudungmint','tudungros','tudungkuning'],r2)
AK={'bintang':(334,112,1.15),'reben':(322,66,1.05),'bunga':(176,78,1.05),'mahkota':(256,20,1.12),'jerami':(256,-14,1.2),'kucingt':(256,6,1.16)}
baris('aksesori',3,2,list(AK),lambda id,im,x,y:pakaian(id,letak(im,*AK[id]),lengan=False))
BG={'sling':(338,284,1),'galas':(256,292,1.18),'kucing':(446,556,1),'bakul':(446,556,1),'beret':(250,18,1.22),'kacamata':(257,147,1.02)}
baris('beg',3,2,list(BG),lambda id,im,x,y:pakaian(id,letak(im,*BG[id]),lengan=False))
open(O+'data.js','w').write('// dijana oleh alat/patung.py: kedudukan setiap keping dalam ruang patung [x, y, w, h]\nconst KEPING='+json.dumps(DATA,separators=(',',':'))+'\n')
print(len(DATA),'keping',sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB','; lengan sebelah:',[k for k,v in DATA.items() if isinstance(v,dict) and v.get('l',[0,0,0])[2]<250 and k in('pinafor','kurungbunga','puteri','polka','tembikai','pijama','gaunhijau','uniform','dungaree','kemeja','bajusukan','jalur','pelaut','hati','oyen','kurungbiru','kebaya','blaus','sweater','hoodie','petak','denim','kardigan','bajuhujan','bomber','renda')])
