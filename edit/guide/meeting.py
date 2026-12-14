"""Make standalone English meeting films. Run from repository root."""
import os, json, subprocess, textwrap, zipfile
from pathlib import Path
out=Path('meeting')
out.mkdir(exist_ok=True)
def label(text,y,size,when='1',color='white'):
    value=text.replace("'","’").replace(':',' -')
    return f"drawtext=fontfile=/System/Library/Fonts/Supplemental/Arial.ttf:text='{value}':fontsize={size}:fontcolor={color}:x=32:y={y}:enable='{when}'"
def export(name,path,rows):
    f=['scale=1280:640:force_original_aspect_ratio=decrease','pad=1280:840:(ow-iw)/2:60:color=0x1e211e',label('HONGYE    ×    PLUSTONE      /      UHPC      /      '+name.upper(),18,24)]
    for a,b,key,caption in rows:
        w=f'gte(t,{a})*lt(t,{b})'
        f.append(label(key,720,30,w,'0xffad82'))
        for i,line in enumerate(textwrap.wrap(caption,90)):
            f.append(label(line,763+i*32,26,w))
    subprocess.run([os.getenv('FFMPEG','ffmpeg'),'-loglevel','error','-y','-i',path,'-vf',','.join(f),'-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',out/(name+'.mp4')],check=True)
for name in ['guide','removal']:
    rows=[]
    for n,a,b,id,model,_,_,sub,_,key in json.loads(Path('field',name,'cues.js').read_text().split('=',1)[1]):
        kind='Schematic + on site' if model else 'On site'
        if name=='guide' and a==94:kind='Trim position schematic + on site'
        if name=='removal' and a==8:sub+=' Slide sideways for clearance (not filmed).'
        rows.append((a,b,kind+'    /    '+key,sub))
    export(name,'field/'+name+'/en-hd.mp4',rows)
export('spray','water/comparison.mp4',[(0,6,'PLUSTONE   /   Conventional panel','Surface spray only. Compare beading on the left with the wet streak on the right.')])
export('load','plustone-review/review-assets/load-105kg/web.mp4',[
 (0,6,'Timer resets every 100 hours','Only the current cycle is visible. No cumulative reading is available.'),
 (6,12,'Posted load 105 kg (231 lb)','The client requested two hours. Weight was not independently verified.'),
 (12,19,'Suspended weights','The team reports over a month of follow-up from Nov 9 to Dec 13, 2026.'),
 (19,26,'Test setup','This fixture demonstration does not establish joint stability.'),
 (26,35,'Rear view of the fastener','This is not a rated load for a wall or an individual clip.')])
with zipfile.ZipFile(out/'UHPC-EN.zip','w') as archive:
    for name in ['guide','removal','spray','load']:archive.write(out/(name+'.mp4'),name+'.mp4')
