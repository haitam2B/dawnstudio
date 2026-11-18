import numpy as np, json, sys
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
OUT='/home/claude/asptt/out/'
def mask_of(path):
    im=Image.open(path).convert('RGB'); a=np.array(im).astype(float)
    r,g,b=a[...,0],a[...,1],a[...,2]
    lum=.299*r+.587*g+.114*b
    blue=(b-r>38)&(b>70)
    dark=lum<72
    m=blue|dark
    m=ndi.binary_closing(m,structure=np.ones((5,5)),iterations=2)
    m=ndi.binary_fill_holes(m)
    lab,n=ndi.label(m); sizes=ndi.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    m=ndi.binary_opening(m,structure=np.ones((3,3)),iterations=2)
    lab,n=ndi.label(m); sizes=ndi.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    return im,m
fi,fm=mask_of('/tmp/asptt/img-000.png'); bi,bm=mask_of('/tmp/asptt/img-004.png')
def bbox(m):
    ys,xs=np.where(m); return xs.min(),xs.max()+1,ys.min(),ys.max()+1
print('front bbox',bbox(fm),'back bbox',bbox(bm))
Image.fromarray((fm*255).astype('uint8')).save('/tmp/asptt/work/fm.png'); Image.fromarray((bm*255).astype('uint8')).save('/tmp/asptt/work/bm.png')

# ---------- cadre commun, alpha, profondeur ----------
X0,X1,Y0,Y1=87,1104,27,1274
Wc=720; S=Wc/(X1-X0); Hc=int(round((Y1-Y0)*S))
print('frame',Wc,Hc,'scale',S)
def frame(im,m,flip):
    c=im.crop((X0,Y0,X1,Y1)).resize((Wc,Hc),Image.LANCZOS)
    mm=Image.fromarray((m*255).astype('uint8')).crop((X0,Y0,X1,Y1)).resize((Wc,Hc),Image.BILINEAR)
    if flip: c=c.transpose(Image.FLIP_LEFT_RIGHT); mm=mm.transpose(Image.FLIP_LEFT_RIGHT)
    a=np.array(mm).astype(float)/255
    a=ndi.gaussian_filter(a,.8); a=np.clip((a-.5)*3+.5,0,1)
    mb=a>.5
    # contamination du fond : on prolonge la couleur du bord vers l'extérieur
    er=ndi.binary_erosion(mb,iterations=2)
    idx=ndi.distance_transform_edt(~er,return_distances=False,return_indices=True)
    rgb=np.array(c)[idx[0],idx[1]]
    rgb=np.where(er[...,None],np.array(c),rgb)
    return rgb.astype('uint8'),a,mb
fr,fa,fmb=frame(fi,fm,False); br,ba,bmb=frame(bi,bm,True)
Image.fromarray(np.dstack([fr,(fa*255).astype('uint8')]),'RGBA').save(OUT+'kit_front.webp',quality=90,method=6)
Image.fromarray(np.dstack([br,(ba*255).astype('uint8')]),'RGBA').save(OUT+'kit_back.webp',quality=90,method=6)
U=fmb|bmb
print('symétrie union/inter',U.sum(),(fmb&bmb).sum())
# profondeur : réduction x4 de l'union
dw,dh=Wc//4,Hc//4
Us=np.array(Image.fromarray((U*255).astype('uint8')).resize((dw,dh),Image.BILINEAR))>127
Us=ndi.binary_fill_holes(Us)
dist=ndi.distance_transform_edt(Us)
R=.20*dw
t=np.clip(dist/R,0,1); D=1-(1-t)**1.9
D=ndi.gaussian_filter(D,.8)
edge=Us&~ndi.binary_erosion(Us)
D[edge]=-.25   # anneau de fermeture : face et dos se recouvrent sans fente
D[~Us]=0
enc=np.clip((D+.25)/1.25,0,1)*65535
enc=enc.astype(np.uint16)
R_=(enc>>8).astype('uint8'); G_=(enc&255).astype('uint8'); B_=(Us*255).astype('uint8')
Image.fromarray(np.dstack([R_,G_,B_]),'RGB').save(OUT+'kit_depth.png',optimize=True)
json.dump({'Wc':Wc,'Hc':Hc,'dw':dw,'dh':dh,'S':S,'X0':X0,'X1':X1,'Y0':Y0},open(OUT+'kit_meta.json','w'))
# aperçu
bgc=Image.new('RGBA',(Wc*2,Hc),(10,40,70,255))
f=Image.fromarray(np.dstack([fr,(fa*255).astype('uint8')]),'RGBA'); b=Image.fromarray(np.dstack([br,(ba*255).astype('uint8')]),'RGBA')
bgc.alpha_composite(f,(0,0)); bgc.alpha_composite(b,(Wc,0)); bgc.convert('RGB').resize((Wc,Hc//2)).save('/tmp/asptt/work/kit_prev.png')
import os
for n in ('kit_front.webp','kit_back.webp','kit_depth.png'): print(n,os.path.getsize(OUT+n))
