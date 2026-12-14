"""Run from repo root with FFMPEG set. Source master is the 135s cut."""
import os,subprocess as sp,json,re,sys
from pathlib import Path
ff=os.getenv('FFMPEG','ffmpeg')
root=Path('edit/guide')
removal=sys.argv[1]=='removal'
name='removal' if removal else 'guide'
duration=28 if removal else 111
work=Path('/private/tmp')/('pl-'+name)
work.mkdir(exist_ok=True)
out=Path('field')/name
out.mkdir(exist_ok=True)
def run(*opts):
 sp.run([ff,'-nostdin','-loglevel','error','-y',*map(str,opts)],check=True)
rows=[s.split('|') for s in (root/('removal.txt' if removal else 'shots.txt')).read_text().splitlines()]
cues=[]
for n,a,b,id,model,z,e,zh,en in rows:
 cues.append([int(n),int(a),int(b),int(id) if id.isdigit() else id,bool(int(model)),int(a),zh,en,z,e])
assert all(x[2]==y[1] for x,y in zip(cues,cues[1:])) and cues[-1][2]==duration
(out/'cues.js').write_text('const cues='+json.dumps(cues,ensure_ascii=False,indent=1)+'\n')
def video():
 # Keep the original frame rate. Each pair describes the source in/out points.
 ranges=[(107,135)] if removal else [(0,80),(94,104),(104,107),(80,84),(84,91),(91,94)]
 lengths=[28] if removal else [80,10,4,5,6,6]
 filters=[]
 for i,((start,end),length) in enumerate(zip(ranges,lengths)):
  filters.append(f'[0:v]trim=start={start}:end={end},setpts=(PTS-STARTPTS)*{length}/{end-start},fps=24,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={length*24}[v{i}]')
 filters.append(''.join(f'[v{i}]' for i in range(len(ranges)))+f'concat=n={len(ranges)}:v=1:a=0[out]')
 run('-i','field/r135/zh-hd.mp4','-filter_complex',';'.join(filters),'-map','[out]','-c:v','libx264','-preset','veryfast','-crf',15,work/'master.mp4')
 for name,w,crf,cap in [('standard',768,19,1430),('lite',576,26,370),('hd',1280,18,4100)]:
  run('-i',work/'master.mp4','-vf',f'scale={w}:-2:flags=lanczos','-c:v','libx264','-preset','fast','-crf',crf,'-maxrate',str(cap)+'k','-bufsize',str(cap*2)+'k','-g',48,'-sc_threshold',0,'-pix_fmt','yuv420p',work/(name+'.mp4'))
 run('-ss',1,'-i',work/'master.mp4','-frames:v',1,out/'poster.jpg')
if 'video' in sys.argv:video()
def hls(name,src):
 run('-i',src,'-c','copy','-f','hls','-hls_flags','single_file','-hls_playlist_type','vod','-hls_time','2','-hls_segment_filename',out/(name+'.ts'),out/(name+'.m3u8'))
if 'package' in sys.argv:
 for name,id in [('standard','768'),('hd','1280')]:hls(id,work/(name+'.mp4'))
 (out/'master.m3u8').write_bytes(Path('field/master.m3u8').read_bytes())
 run('-ss',17 if removal else 43,'-i',work/'master.mp4','-frames:v',1,'-vf','scale=800:400',out/'preview.jpg')
if 'audio' in sys.argv:
 for lang in ['zh','en']:
  args=[];fx=[]
  for i,c in enumerate(cues):
   a,b=c[1:3]
   key=a+107 if removal else a
   folder=root if key in [80,90,94,99,105,115] else Path('edit/revision')
   path=folder/f'{lang}{key}.mp3'
   assert path.exists(),path
   args+=['-i',path]
   data=sp.run([ff,'-i',path],stderr=sp.PIPE,text=True).stderr
   dur=float(re.search(r'Duration: 00:00:([0-9.]+)',data)[1])
   rate=max(1,dur/(b-a-.26))
   print(path.name,dur,round(rate,2))
   fx.append(f'[{i}:a]aresample=48000,atempo={rate},atrim=duration={b-a-.15},adelay={1000*a+140}:all=1[s{i}]')
  fx.append(''.join(f'[s{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=8,apad,atrim=duration={duration}[a]')
  audio=work/(lang+'.m4a')
  run(*args,'-filter_complex',';'.join(fx),'-map','[a]','-ar',48000,'-ac',1,'-c:a','aac','-b:a','80k',audio)
  hls(lang,audio)
  for name,suffix in [('standard',''),('hd','-hd'),('lite','-lite')]:
   run('-i',work/(name+'.mp4'),'-i',audio,'-c','copy','-movflags','+faststart',out/(lang+suffix+'.mp4'))
