from pathlib import Path
import subprocess as sp,os
ff=os.getenv('FFMPEG','ffmpeg')
for lang in ('zh','en'):
 args=[];fx=[]
 for i in range(10):
  args+=['-i',f'edit/{lang}/noiz-{i:02}.mp3']
  t=6000*i+(230 if i in (5,9) else 460)
  fx.append(f'[{i}:a]aresample=48000,adelay={t}[n{i}]')
 fx.append(''.join(f'[n{i}]' for i in range(10))+'amix=inputs=10:normalize=0,highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=8,apad,atrim=duration=60[a]')
 sp.run([ff,'-loglevel','error','-y']+args+['-filter_complex',';'.join(fx),'-map','[a]','-ar','48000','-c:a','aac','-b:a','144k',f'edit/{lang}.m4a'],check=True)
