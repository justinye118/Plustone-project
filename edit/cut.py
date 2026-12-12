from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
from pathlib import Path
import os,subprocess as sp,glob,math,functools
ff=os.getenv('FFMPEG','ffmpeg')
cn=glob.glob('/System/Library/AssetsV2/com_apple_MobileAsset_Font*/*/AssetData/PingFang.ttc')[0]
en='/System/Library/Fonts/HelveticaNeue.ttc'
paper='#f4f1e8';ink='#272720';rust='#a94324';line='#bcb7aa'
@functools.lru_cache(None)
def font(size,idx=0,ch=False):return ImageFont.truetype(cn if ch else en,size,index=idx)
def text(draw,pos,words,size,color=ink,weight=0,anchor='lm'):
 ch=any(ord(x)>10000 for x in words)
 draw.text(pos,words,font=font(size,([3,11,7][weight] if ch else [0,1,10][weight]),ch),fill=color,anchor=anchor)
hy=Image.open('edit/hongye.png').convert('RGBA').getchannel('A')
pl=ImageOps.invert(Image.open('assets/mark.png').convert('L'))
def signature(im,x,y,size,colour=ink):
 d=ImageDraw.Draw(im)
 ft=font(size,1);h=round(size*1.6)
 for j,(m,name) in enumerate([(hy,'HONGYE'),(pl,'PLUSTONE')]):
  mask=m.resize((h,h),Image.Resampling.LANCZOS)
  im.paste(colour,(x,y-h//2,x+h,y-h//2+h),mask)
  x+=h+int(size*.45)
  for ch in name:
   text(d,(x,y),ch,size,colour,1)
   x+=round(ft.getlength(ch)+size*.08)
  if j==0:
   x+=size
   d.line((x,y-int(.68*size),x,y+int(.68*size)),line,2)
   x+=size
titles=['复合背衬板','龙骨定位','预装卡扣','扶板就位','对准槽口','正向压扣','隔垫拍紧','板边微调','检查板缝','整体复核']
eng=['Composite panels','Vertical framing','Pre-fitted clips','Lift into place','Clip alignment','Engagement','Protective pad','Edge alignment','Joint inspection','Final review']
zh=['平整的板缝，从板背的连接开始。','检查龙骨垂直度，核对间距与卡扣位置。','金属卡扣已预装在铝合金底板上。','扶稳板材，缓缓立起。','将板背的卡扣对准龙骨槽口。','从正面向内压，扣合后可左右微调。','扣点处垫好保护垫，再逐个轻拍。','调齐板材上沿，再调整缝宽。','沿板缝检查上、中、下三处。','确认每个卡扣都已扣合，再松开支撑。']
english=Path('edit/en/script.txt').read_text().strip().splitlines()
def grade(r,g,b):
 y=.25*r+.65*g+.1*b
 sat=.19 if b>r and g<r+.11 else .74
 return tuple(max(0,min(1,(y-.3)*1.075+.28+sat*(v-y)+t)) for v,t in zip((r,g,b),(.024,.015,-.009)))
lut=ImageFilter.Color3DLUT.generate(25,grade)
def fit(frame,w,h,k=1):
 a,b=frame.size
 r=max(w/a,h/b)*k
 box=((a-w/r)/2,(b-h/r)/2,(a+w/r)/2,(b+h/r)/2)
 return frame.resize((w,h),Image.Resampling.BILINEAR,box=box)
def base(j):
 im=Image.new('RGB',(1920,1080),paper);d=ImageDraw.Draw(im)
 signature(im,84,65,28)
 text(d,(1836,65),'18 MM     /     INSTALLATION                                      %02d   /   10'%(j+1),23,ink,2,'rm')
 d.line((84,116,1836,116),line,2)
 d.line((84,906,1836,906),line,2)
 text(d,(84,955),zh[j],34,ink,2)
 text(d,(84,1010),english[j],29,'#58594f')
 text(d,(1836,986),'%02d'%(j+1),69,rust,0,'rm')
 return im
bases=[base(j) for j in range(10)]
def make(raw,n):
 t=n/24;j=n//144;u=t%6
 im=bases[j].copy();d=ImageDraw.Draw(im)
 # Retain the source's animated geometry, cutting out the old UI.
 model=raw.crop((68,230,1275,898)).filter(lut)
 detail=raw.crop((1355,230,1805,982)).filter(lut)
 if t<2.75 or t>=58.0:
  if t<2.75:
   im.paste(fit(model,988,742,1.04+.045*t),(848,140))
   text(d,(84,286),'18 mm',112,rust,0)
   text(d,(84,463),'复合背衬板',84,ink,1)
   text(d,(84,555),'Composite panels',54,ink,0)
   d.line((85,710,85+round(220*min(1,t/1.6)),710),rust,4)
   text(d,(84,774),'安装工艺    /    Installation',34,ink,2)
  else:
   im=Image.new('RGB',(1920,1080),paper);d=ImageDraw.Draw(im)
   signature(im,454,495,60)
   d.line((450,612,1470,612),line,2)
   text(d,(960,692),'18 mm    /    复合背衬板    /    Composite panels',34,ink,0,'mm')
   if t<58.55:im=Image.blend(last,im,(t-58)/.55)
  return im
 # Site evidence alternates with sectional details at each operation.
 split=(j in [0,3,6,9] or (j==1 and u<3) or (j==2 and u<1.8) or (j==7 and u>3.45) or (j==8 and u>2.5))
 if split:
  reverse=j in [3,7,9]
  x1,x2=(544,84) if reverse else (84,1392)
  im.paste(fit(model,1292,742,1.0+.035*u/6),(x1,140))
  im.paste(fit(detail,444,742,1.01+.025*u/6),(x2,140))
  d.rectangle((x1,140,x1+340,202),fill=ink)
  text(d,(x1+22,171),titles[j],25,paper,2)
  text(d,(x1+170,171),eng[j],19,paper)
 else:
  im.paste(fit(model,1340,742,1.02+.025*u/6),(496,140))
  text(d,(84,257),'%02d'%(j+1),78,rust,0)
  d.line((84,340,448,340),line,2)
  text(d,(84,430),titles[j],51,ink,1)
  text(d,(84,510),eng[j],34,ink,0)
  for i in range(10):
   x=85+i*34
   d.line((x,810,x,810-(46 if i==j else 18)),rust if i==j else line,5 if i==j else 2)
 d.line((84,906,84+int(1752*(u/6)),906),rust,3)
 return im
src=sp.Popen([ff,'-loglevel','error','-i','installation-18mm.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
out=sp.Popen([ff,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-g','48','-keyint_min','48','-sc_threshold','0','-preset','fast','-movflags','+faststart','edit/master.mp4'],stdin=sp.PIPE)
for n in range(1440):
 raw=Image.frombytes('RGB',(1920,1080),src.stdout.read(1920*1080*3))
 im=make(raw,n)
 if n==1391:last=im
 if n%144==20 or n in [385,620,1419]:im.resize((768,432)).save('/private/tmp/plcut%d.jpg'%n,quality=94)
 out.stdin.write(im.tobytes())
 if n%144==0:print(n,flush=True)
out.stdin.close()
assert out.wait()==0 and src.wait()==0
