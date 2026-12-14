const find=s=>document.querySelector(s)
const query=new URLSearchParams(location.search)
let language=query.get('lang')||'zh'
const copy={
 title:['防水效果','water-proof'],spray:['表面喷水对比','Spray comparison'],soak:['浸水测试','Water exposure'],
 material:['复合背衬板','Composite backer board'],photos:['现场实拍','Field photos'],expand:['放大查看 ↗','Enlarge ↗'],macro:['查看水珠特写','See close-up'],
 other:['传统板材','Conventional panel'],
 beads:['荷叶效应','Water beads'],wet:['水痕扩散','Wet streak'],
 detail:['放大查看 ↗','View detail ↗'],
 note:['现场喷水实拍，仅展示两块样板的表面表现。','The spray test shows the surface response of these two samples only.'],
 left:['喷水后，水在 PLUSTONE 板面凝成一颗颗水珠，边界清晰。','Water gathers into distinct, rounded droplets on the PLUSTONE surface.'],
 right:['喷水后，湿润区域颜色变深，水痕沿板面向下延伸。','The conventional panel shows a darker streak down the surface.'],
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
  el.textContent=word(key,['spray','soak','expand'].includes(key))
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
   history.replaceState(null,'','?'+query+location.hash)
   render()
  }
 })
 document.querySelectorAll('input').forEach(el=>el.setAttribute('aria-label',word('seek')))
 refresh(main);refresh(zoom);describe();selectStudy()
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
const photos=[
 ['face','出水饰面','Surface after soaking'],
 ['pool','水池全景','Tank overview'],
 ['inlet','进水口','Water inlet'],
 ['panel','水面近景','At the waterline'],
 ['edge','板边剖面','Edge profile']
]
const viewer=find('#viewer')
let position=0
function setImage(img,i){
 const [id,zh,en]=photos[i]
 img.src='water/soak/'+id+'.jpg'
 img.alt=language==='en'?en:language==='bi'?zh+' · '+en:zh
 return img.alt
}
function showPhoto(i){
 position=(i+photos.length)%photos.length
 for(const box of [find('.specimen'),viewer]){
  const label=setImage(box.querySelector('img'),position)
  box.querySelector('small').textContent='0'+(position+1)+' / 05　'+label
 }
 document.querySelectorAll('.samples button').forEach((b,j)=>b.setAttribute('aria-pressed',j===position))
}
function openPhoto(i){
 showPhoto(i)
 viewer.showModal()
}
function selectStudy(){
 const soaking=location.hash==='#soak'
 if(soaking)main.pause()
 else if(viewer.open)viewer.close()
 for(const b of document.querySelectorAll('.studies button')){
  const active=(b.dataset.copy==='soak')===soaking
  b.setAttribute('aria-pressed',active)
  find('#'+b.dataset.copy).hidden=!active
 }
 if(soaking){
  find('#soak').dataset.lang=language
  const strip=find('.samples')
  photos.forEach((photo,i)=>{
   let b=strip.children[i]
   if(!b){
    b=document.createElement('button')
    b.append(document.createElement('img'))
    b.onclick=()=>showPhoto(i)
    strip.append(b)
   }
   setImage(b.firstChild,i)
  })
  showPhoto(position)

 }
}
for(const b of document.querySelectorAll('.studies button'))b.onclick=()=>{
 history.replaceState(null,'',location.pathname+location.search+(b.dataset.copy==='soak'?'#soak':''))
 selectStudy()
}
window.addEventListener('hashchange',selectStudy)
find('.plate').onclick=find('#allPhotos').onclick=()=>openPhoto(position)
viewer.querySelector('.exit').onclick=()=>viewer.close()
for(const b of document.querySelectorAll('[data-move]')){
 b.setAttribute('aria-label',b.dataset.move==='1'?'下一张 Next':'上一张 Previous')
 b.onclick=()=>showPhoto(position+Number(b.dataset.move))
}
for(const box of [viewer,find('#soak')]){
 box.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  showPhoto(position+(e.key==='ArrowRight'?1:-1))
  if(e.target.closest('.samples'))find('.samples').children[position].focus()
 }
}
let startX
box.ontouchstart=e=>{startX=e.touches.length===1?e.touches[0].clientX:null}
box.ontouchend=e=>{
 const delta=e.changedTouches[0].clientX-startX
 if(startX!==null&&Math.abs(delta)>60)showPhoto(position+(delta<0?1:-1))
 startX=null
}
}
render()
