const find=s=>document.querySelector(s)
const query=new URLSearchParams(location.search)
let language=query.get('lang')||'zh'
const copy={
 title:['防水对比','water-proof'],macro:['查看水珠特写','See close-up'],
 other:['传统板材','Conventional panel'],
 beads:['荷叶效应','Water beads'],wet:['水痕扩散','Water absorption'],
 detail:['放大查看 ↗','View detail ↗'],
 note:['现场喷水实拍，仅展示两块样板的表面表现。','The spray test shows the surface response of these two samples only.'],
 left:['喷水后，水在 PLUSTONE 板面凝成一颗颗水珠，边界清晰。','Water gathers into distinct, rounded droplets on the PLUSTONE surface.'],
 right:['水分渗入传统板材表层，湿润区域颜色变深，水痕沿板面向下延伸。','Water soaks into the conventional panel, leaving a darker streak down the surface.'],
 play:['播放','Play'],pause:['暂停','Pause'],again:['重播','Replay'],seek:['播放进度','Seek'],
 toRight:['查看传统板材 →','View conventional panel →'],toLeft:['← 查看 PLUSTONE','← View PLUSTONE']
}
function word(key,short=false){
 const [zh,en]=copy[key]
 return (key==='other'?'02　':'')+(language==='en'?en:language==='zh'||short?zh:zh+' · '+en)
}
const modal=find('dialog'), main=find('main video'), zoom=find('dialog video')
let side=0,resume=false
function start(video,at){
 if(!video.src)siteMedia(video,'water/spray.mp4')
 if(at!=null)video.currentTime=at
 video.play().catch(()=>refresh(video))
}
function refresh(video){
 const bar=video.closest('.player,.focus').querySelector('.transport')
 const slider=bar.querySelector('input'), button=bar.querySelector('button')
 const duration=video.duration||5.47
 slider.max=duration
 slider.value=video.currentTime
 slider.style.setProperty('--pos',100*video.currentTime/duration+'%')
 bar.querySelector('time').textContent=video.currentTime.toFixed(1)+' / '+duration.toFixed(1)+' s'
 const state=video.ended?'again':video.paused?'play':'pause'
 if(button.dataset.state!==state+language){
  button.dataset.state=state+language
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(state==='pause'?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3l15 9-15 9z')+'"/></svg>'+word(state,true)
 }
}
for(const video of [main,zoom]){
 const poster=new Image()
 poster.onload=()=>video.poster=poster.src
 siteMedia(poster,'water/cover.jpg')
 const bar=video.closest('.player,.focus').querySelector('.transport')
 bar.querySelector('button').onclick=()=>video.paused?start(video):video.pause()
 bar.querySelector('input').oninput=e=>{
  if(!video.src)siteMedia(video,'water/spray.mp4')
  video.preload='auto'
  video.currentTime=+e.target.value
 }
 for(const ev of ['timeupdate','play','pause','ended','loadedmetadata'])video.addEventListener(ev,()=>refresh(video))
}
function describe(){
 find('#sample').textContent=side?word('other'):'01　PLUSTONE'
 find('#subject').textContent=word(side?'wet':'beads')
 find('#explain').textContent=word(side?'right':'left')
 find('#swap').textContent=word(side?'toLeft':'toRight')
 find('.portrait').classList.toggle('right',!!side)
}
function render(){
 document.documentElement.lang=language==='en'?'en':'zh'
 siteNav('water.html',language,Number(query.get('at'))||0)
 document.querySelectorAll('[data-copy]').forEach(el=>{
  const key=el.dataset.copy
  el.textContent=word(key)
  if(language==='bi'&&['beads','wet','other'].includes(key)){
   el.textContent=(key==='other'?'02　':'')+copy[key][0]
   const sub=document.createElement('span')
   sub.lang='en'
   sub.textContent=copy[key][1]
   el.append(sub)
  }
 })
 document.querySelectorAll('[data-lang]').forEach((button,i)=>{
  const active=button.dataset.lang===language
  button.setAttribute('aria-pressed',active)
  if(active)button.parentElement.style.setProperty('--slot',i)
  button.onclick=()=>{
   language=button.dataset.lang
   query.set('lang',language)
   history.replaceState(null,'','?'+query)
   render()
  }
 })
 document.querySelectorAll('input').forEach(el=>el.setAttribute('aria-label',word('seek')))
 refresh(main);refresh(zoom);describe()
}
find('#macro').onclick=()=>start(main,2.5)
document.querySelectorAll('.half').forEach((button,i)=>button.onclick=()=>{
 resume=!main.paused
 main.pause()
 side=i
 describe()
 modal.showModal()
 start(zoom,0)
})
find('#swap').onclick=()=>{side=1-side;describe();start(zoom,0)}
find('.exit').onclick=()=>modal.close()
modal.onclose=()=>{zoom.pause();if(resume)start(main)}
render()
