import subprocess as sp, os
from pathlib import Path
ff=os.getenv('FFMPEG','ffmpeg')
def run(args):sp.run([ff,'-y','-loglevel','error',*args.split()],check=True)
def hls(name):return f'-f hls -hls_time 2 -hls_playlist_type vod -hls_flags independent_segments -hls_segment_filename film/{name}-%02d.ts film/{name}.m3u8'
m='#EXTM3U\n#EXT-X-VERSION:6\n#EXT-X-INDEPENDENT-SEGMENTS\n'
for lang,voice in [('zh','中文'),('en','English')]:
 run(f'-i edit/master.mp4 -i edit/{lang}.m4a -map 0:v -map 1:a -c copy -movflags +faststart film/HONGYE-PLUSTONE-{lang}.mp4')
 run(f'-i edit/{lang}.m4a -c:a copy '+hls(lang))
 m+=f'#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="vo",NAME="{voice}",LANGUAGE="{lang}",DEFAULT={"YES" if lang=="zh" else "NO"},AUTOSELECT=YES,URI="{lang}.m3u8"\n'
run('-i edit/master.mp4 -vf fps=1/2,scale=256:144,tile=5x6 -frames:v 1 -q:v 3 film/frames.jpg')
run('-i edit/master.mp4 -vf scale=1280:720 -frames:v 1 -q:v 2 film/poster.jpg')
for h,rate in [(540,950),(720,1750),(1080,3600)]:
 opts='-c:v copy' if h==1080 else f'-vf scale=-2:{h} -c:v libx264 -crf 17 -preset fast -maxrate {rate}k -bufsize {rate*2}k -g 48 -keyint_min 48 -sc_threshold 0'
 run(f'-i edit/master.mp4 {opts} '+hls(h))
 sizes=[p.stat().st_size for p in Path('film').glob(f'{h}-*.ts')]
 assert len(sizes)==30
 m+=f'#EXT-X-STREAM-INF:BANDWIDTH={max(sizes)*4+180000},AVERAGE-BANDWIDTH={sum(sizes)*4//30+145000},RESOLUTION={h*16//9}x{h},FRAME-RATE=24.000,AUDIO="vo"\n{h}.m3u8\n'
Path('film/master.m3u8').write_text(m)
# Bust cached segments when video or narration changes.
from hashlib import sha256
for playlist in Path('film').glob('*.m3u8'):
 lines=playlist.read_text().splitlines()
 for i,line in enumerate(lines):
  if line.endswith('.ts'):
   digest=sha256((playlist.parent/line).read_bytes()).hexdigest()[:12]
   lines[i]=line+'?v='+digest
 playlist.write_text('\n'.join(lines)+'\n')
