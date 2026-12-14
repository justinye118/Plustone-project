"""Run from repo root with FFMPEG set. Source master is the 143s cut."""
import os,subprocess as sp,json,re,sys
from pathlib import Path
ff=os.getenv('FFMPEG','ffmpeg')
root=Path('edit/revision')
work=Path('/private/tmp/rev8')
work.mkdir(exist_ok=True)
out=Path('field/r135')
out.mkdir(exist_ok=True)
def run(*opts):
 sp.run([ff,'-nostdin','-loglevel','error','-y',*map(str,opts)],check=True)
rows=[s.split('|') for s in (root/'shots.txt').read_text().splitlines()]
cues=[]
for n,a,b,id,model,z,e,zh,en in rows:
 cues.append([int(n),int(a),int(b),int(id) if id.isdigit() else id,bool(int(model)),int(a),zh,en,z,e])
assert all(x[2]==y[1] for x,y in zip(cues,cues[1:])) and cues[-1][2]==135
(out/'cues.js').write_text('const cues='+json.dumps(cues,ensure_ascii=False,indent=1)+'\n')
def video():
 # Source start, length, target length. Detail crops and full portrait run in lockstep.
 edits=[(0,5,6,6),(0,0,5,6),(0,11,8,7),(0,19,6,5),
 (1,0,6,6),(2,5,6,6),(3,6,4,4),
 (0,25,7,6),(0,32,6,5),(0,38,4,4),(0,43,2,2),
 (0,47,7,6),(0,54,6,4),(0,60,9,5),(0,69,8,4),(0,93,7,4),
 (4,.2,4,4),(5,0,6,7),('wall',0,3,3),
 (0,83,10,10),(0,100,3,3),
 (6,0,4,4),(6,12,4,4),(0,115,7,6),(0,123,6,5),(0,132,6,5),(0,139,4,4)]
 assert sum(x[3] for x in edits)==135
 parts=[]
 for i,(id,start,length,dur) in enumerate(edits):
  src='field/fast/zh-hd.mp4' if id==0 else 'field/v23.mp4' if id==6 else root/f'src/{id}.mp4'
  args=['-ss',start,'-t',length,'-i',src]
  base=f'[0:v]setpts=(PTS-STARTPTS)*{dur}/{length},fps=24,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={dur*24},setsar=1'
  if id=='wall':
   args=['-loop','1','-i','assets/site-6.jpg','-loop','1','-i',work/'joint.jpg']
   fx='[0:v]scale=920:640:force_original_aspect_ratio=decrease,pad=920:640:(ow-iw)/2:(oh-ih)/2:color=0x242620,setsar=1[l];[1:v]scale=360:640,setsar=1[r];[l][r]hstack,fps=24[v]'
  elif id:
   center={1:.68,2:.72,3:.64,4:.49,5:.5,6:.68}[id]
   fx=base+f',split=2[p][q];[p]scale=920:-2,crop=920:640:0:(ih-oh)*{center}[l];[q]scale=360:640[r];[l][r]hstack[v]'
  else:fx=base+'[v]'
  part=work/f's{i:02}.mp4'
  run(*args,'-filter_complex',fx,'-map','[v]','-frames:v',dur*24,'-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf',16,'-g',48,'-sc_threshold',0,part)
  parts.append("file '"+str(part)+"'")
  if id==5:run('-ss',5,'-i',src,'-frames:v',1,work/'joint.jpg')
  print('shot',i,flush=True)
 (work/'list').write_text('\n'.join(parts))
 run('-f','concat','-safe',0,'-i',work/'list','-c','copy',work/'master.mp4')
 for name,w,crf,cap in [('standard',768,19,1430),('lite',576,26,370),('hd',1280,18,4100)]:
  run('-i',work/'master.mp4','-vf',f'scale={w}:-2:flags=lanczos','-c:v','libx264','-preset','fast','-crf',crf,'-maxrate',str(cap)+'k','-bufsize',str(cap*2)+'k','-g',48,'-sc_threshold',0,'-pix_fmt','yuv420p',work/(name+'.mp4'))
 run('-ss',1,'-i',work/'master.mp4','-frames:v',1,out/'poster.jpg')
if 'video' in sys.argv:video()
def hls(name,src):
 run('-i',src,'-c','copy','-f','hls','-hls_flags','single_file','-hls_playlist_type','vod','-hls_time','2','-hls_segment_filename',out/(name+'.ts'),out/(name+'.m3u8'))
if 'package' in sys.argv:
 for name,id in [('standard','768'),('hd','1280')]:hls(id,work/(name+'.mp4'))
 (out/'master.m3u8').write_bytes(Path('field/master.m3u8').read_bytes())
 for k,sec in enumerate([32,89,99,113,123]):
  run('-ss',sec,'-i',work/'master.mp4','-vf','crop=360:640:920:0','-frames:v',1,out/f'site-{7+k}.jpg')
if 'audio' in sys.argv:
 for lang in ['zh','en']:
  args=[];fx=[]
  for i,c in enumerate(cues):
   a,b=c[1:3]
   path=root/f'{lang}{a}.mp3'
   assert path.exists(),path
   args+=['-i',path]
   data=sp.run([ff,'-i',path],stderr=sp.PIPE,text=True).stderr
   dur=float(re.search(r'Duration: 00:00:([0-9.]+)',data)[1])
   rate=max(1,dur/(b-a-.26))
   print(path.name,dur,round(rate,2))
   fx.append(f'[{i}:a]aresample=48000,atempo={rate},atrim=duration={b-a-.15},adelay={1000*a+140}:all=1[s{i}]')
  fx.append(''.join(f'[s{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=8,apad,atrim=duration=135[a]')
  audio=work/(lang+'.m4a')
  run(*args,'-filter_complex',';'.join(fx),'-map','[a]','-ar',48000,'-ac',1,'-c:a','aac','-b:a','80k',audio)
  hls(lang,audio)
  for name,suffix in [('standard',''),('hd','-hd'),('lite','-lite')]:
   run('-i',work/(name+'.mp4'),'-i',audio,'-c','copy','-movflags','+faststart',out/(lang+suffix+'.mp4'))
