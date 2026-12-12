// Serve a single timeline with separate Mandarin and English audio tracks.
function streamVideo(video,quality,failed){
 const manifest='film/master.m3u8', voice=$('narration').elements.voice
 let engine,original=false
 const url=()=> 'film/HONGYE-PLUSTONE-'+voice.value+'.mp4?v=metal'
 function loadFile(){
  const at=video.currentTime,playing=!video.paused,rate=video.playbackRate
  original=true
  if(engine){engine.destroy();engine=null}
  quality.hidden=true
  video.src=url()
  video.playbackRate=rate
  if(at)video.currentTime=at
  if(playing)video.play().catch(()=>{})
 }
 function choose(){
  $('filmError').href=url()
  if(original)return loadFile()
  if(engine){
   const n=engine.audioTracks.findIndex(t=>t.lang===voice.value)
   if(n>=0&&engine.audioTrack!==n)engine.audioTrack=n
  }else if(video.audioTracks?.length){
   for(const t of Array.from(video.audioTracks))t.enabled=t.language.startsWith(voice.value)
  }else if(video.readyState)loadFile()
 }
 $('narration').onchange=choose
 $('filmError').href=url()
 video.addEventListener('error',()=>{if(!engine){if(original)failed();else loadFile()}})
 if(location.protocol==='file:')loadFile()
 else if(window.Hls?.isSupported()){
  engine=new Hls({maxBufferLength:10,maxMaxBufferLength:16,startLevel:1,audioPreference:{lang:voice.value}})
  engine.on(Hls.Events.ERROR,(_,e)=>{if(e.fatal)loadFile()})
  engine.on(Hls.Events.AUDIO_TRACKS_UPDATED,choose)
  engine.on(Hls.Events.MANIFEST_PARSED,()=>{
   quality.hidden=false
   engine.levels.forEach(({height},i)=>quality.add(new Option(height+'p',i)))
   quality.onchange=()=>{if(engine)engine.currentLevel=Number(quality.value)}
  })
  engine.loadSource(manifest);engine.attachMedia(video)
 }else if(video.canPlayType('application/vnd.apple.mpegurl')){
  video.addEventListener('loadedmetadata',choose,{once:true})
  video.src=manifest
 }else loadFile()
}

function createCinema(){
 const dialog=$('cinema'),movie=$('feature'),panel=$('theatre'),rail=$('scenes')
 const seek=$('filmSeek'),hint=$('filmHint'),quality=$('quality')
 const symbols={
  play:'M6 4 20 12 6 20Z',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M19 5 5 19',
  prev:'M5 5v14M19 5 8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  shrink:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11'
 }
 function glyph(id,key,label){
  const b=$(id)
  b.title=label;b.setAttribute('aria-label',label)
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[key]+'"/></svg>'
 }
 const cuts=[
 ['整板概览','Panel overview'],['龙骨检查','Check framing'],['预埋卡扣','Panel clips'],
 ['扶正板材','Lift upright'],['对准槽口','Align channel'],['正向压扣','Press in'],
 ['隔垫拍紧','Tap snug'],['调齐板边','Align edges'],['沿缝检查','Check joints'],['完成面','Final check']]
 let current=-1,loaded=false,resume=false,idle,failed=false,dragging=false
 const stamp=v=>'0'+Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
 function sprite(el,t){
  const i=Math.min(29,Math.floor(t/2))
  el.style.backgroundPosition=(i%5)*25+'% '+Math.floor(i/5)*20+'%'
 }
 function jumpTo(i){
  movie.currentTime=Math.max(0,Math.min(9,i))*6
  play()
 }
 function update(){
  const t=movie.currentTime,n=Math.min(9,Math.floor(t/6))
  if(!dragging)seek.value=t
  seek.style.setProperty('--pos',(100*seek.value/60)+'%')
  $('filmClock').textContent=stamp(+seek.value)+' / 01:00'
  $('shot').textContent=String(n+1).padStart(2,'0')+'  /  10'
  if(n!==current){
   current=n
   for(const [j,b] of [...rail.children].entries())b.setAttribute('aria-current',j===n?'step':'false')
   const active=rail.children[n]
   if(active){
    const a=active.getBoundingClientRect(),r=rail.getBoundingClientRect()
    if(a.bottom>r.bottom||a.top<r.top)rail.scrollTop+=a.top-r.top-(r.height-a.height)/2
    if(a.right>r.right||a.left<r.left)rail.scrollLeft+=a.left-r.left-(r.width-a.width)/2
   }
   $('filmPrev').disabled=n===0;$('filmNext').disabled=n===9
  }
 }
 function state(){
  const off=movie.paused||movie.ended
  glyph('filmPlay',off?'play':'pause',off?L('播放','Play'):L('暂停','Pause'))
  glyph('centrePlay','play',movie.ended?L('重播','Replay'):L('播放','Play'))
  $('centrePlay').hidden=!off||dragging||failed
  if(off)panel.classList.remove('quiet')
 }
 function volume(){
  const silent=movie.muted||movie.volume===0
  glyph('filmMute',silent?'mute':'sound',silent?L('开启声音','Unmute'):L('静音','Mute'))
  $('volume').value=silent?0:movie.volume
 }
 function play(){
  if(failed)return
  if(movie.ended)movie.currentTime=0
  movie.play().catch(()=>{if(movie.paused)state()})
 }
 function toggle(){movie.paused?play():movie.pause()}
 function wake(){
  panel.classList.remove('quiet');clearTimeout(idle)
  idle=setTimeout(()=>{if(!movie.paused&&!dragging&&!$('filmDeck').matches(':hover'))panel.classList.add('quiet')},3200)
 }
 function fullscreen(){
  const on=document.fullscreenElement===panel||panel.classList.contains('expanded')
  glyph('filmFull',on?'shrink':'full',on?L('退出全屏','Exit full screen'):L('全屏','Full screen'))
 }
 async function expand(){
  if(panel.classList.contains('expanded'))panel.classList.remove('expanded')
  else if(document.fullscreenElement===panel)await document.exitFullscreen()
  else try{await panel.requestFullscreen()}catch{panel.classList.add('expanded')}
  fullscreen()
 }
 function dismiss(){
  movie.pause()
  if(document.fullscreenElement===panel)document.exitFullscreen().catch(()=>{})
  panel.classList.remove('expanded')
  dialog.close()
 }
 $('filmClose').onclick=dismiss
 dialog.onclose=()=>{movie.pause();clearTimeout(idle);document.body.classList.remove('watching')}
 dialog.onclick=e=>{if(e.target===dialog)dismiss()}
 movie.onplaying=()=>{state();wake();panel.classList.remove('loading')}
 movie.onwaiting=()=>panel.classList.add('loading')
 movie.oncanplay=()=>panel.classList.remove('loading')
 movie.onpause=state
 movie.onended=()=>{update();state()}
 movie.ontimeupdate=movie.onseeked=update
 movie.onvolumechange=volume
 movie.onclick=$('filmPlay').onclick=$('centrePlay').onclick=toggle
 $('filmPrev').onclick=()=>jumpTo(current-1)
 $('filmNext').onclick=()=>jumpTo(current+1)
 $('filmMute').onclick=()=>{if(movie.volume===0){movie.volume=.8;movie.muted=false}else movie.muted=!movie.muted}
 $('volume').oninput=e=>{movie.muted=false;movie.volume=Number(e.target.value)}
 $('filmSpeed').onchange=e=>movie.playbackRate=Number(e.target.value)
 $('filmFull').onclick=expand
 document.addEventListener('fullscreenchange',fullscreen)
 panel.onpointermove=wake
 panel.onfocusin=wake
 $('filmList').onclick=()=>{dialog.classList.toggle('noList');$('filmList').setAttribute('aria-expanded',!dialog.classList.contains('noList'))}
 function peek(t){
  sprite($('peekFrame'),t)
  $('peekLabel').textContent=stamp(t)+'  '+L(...cuts[Math.min(9,Math.floor(t/6))])
  hint.hidden=false
  hint.style.left='clamp(84px,'+(100*t/60)+'%,calc(100% - 84px))'
 }
 seek.onpointerdown=e=>{resume=!movie.paused;dragging=true;seek.setPointerCapture(e.pointerId);movie.pause()}
 seek.onpointermove=e=>{const r=seek.getBoundingClientRect();peek(60*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)))}
 seek.oninput=()=>{movie.currentTime=Number(seek.value);peek(+seek.value);update()}
 seek.onpointerup=seek.onpointercancel=()=>{dragging=false;hint.hidden=true;if(resume&&+seek.value<60)play();resume=false;state()}
 seek.onpointerleave=seek.onblur=()=>hint.hidden=true
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&panel.classList.contains('expanded')){e.preventDefault();expand();return}
  if(e.target.matches('input,select'))return
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();movie.currentTime=Math.max(0,Math.min(60,movie.currentTime+(e.key==='ArrowRight'?5:-5)))}
  if(e.key==='m')$('filmMute').click()
  if(e.key==='f')expand()
  wake()
 }
 return function openFilm(){
  stop()
  const audio=$('narration'),lang=en?'en':'zh'
  if((!loaded||!dual)&&audio.elements.voice.value!==lang){
   audio.elements.voice.value=lang
   if(loaded)audio.dispatchEvent(new Event('change'))
  }
  $('filmName').textContent=L('安装短片','Installation film')
  $('sceneLabel').textContent=L('章节','Chapters')
  $('filmError').textContent=L('视频加载失败，点击打开原片','Open the original video')
  for(const [id,key,label] of [['filmClose','close',L('返回导览','Back to guide')],['filmPrev','prev',L('上一章','Previous chapter')],['filmNext','next',L('下一章','Next chapter')],['filmList','list',L('章节','Chapters')]])glyph(id,key,label)
  for(const [id,label] of [['volume',L('音量','Volume')],['filmSeek',L('进度','Timeline')],['quality',L('画质','Quality')],['filmSpeed',L('倍速','Speed')]])$(id).setAttribute('aria-label',label)
  quality.options[0].textContent=L('自动','Auto')
  rail.replaceChildren(...cuts.map((cut,i)=>{
   const b=document.createElement('button')
   b.innerHTML='<i></i><span></span><time>'+stamp(i*6)+'</time>'
   b.querySelector('span').textContent=L(...cut)
   sprite(b.firstChild,i*6+3)
   b.onclick=()=>jumpTo(i)
   return b
  }))
  if(movie.ended)movie.currentTime=0
  current=-1;dialog.showModal();document.body.classList.add('watching')
  if(!loaded){
   loaded=true
   streamVideo(movie,quality,()=>{failed=true;panel.classList.remove('loading');$('filmError').hidden=false;state()})
  }
  volume();fullscreen();update();state();play()
 }
}
