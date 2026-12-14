const v=document.querySelector('video'),q=new URLSearchParams(location.search)
const page=location.pathname.split('/').pop()||'index.html',exercise=page==='interactive.html'
const removal=page==='removal.html'
const mediaDir=removal?'field/removal/':'field/guide/'
document.body.classList.toggle('removal',removal)
if(location.hash==='#removal'&&!removal)location.replace('removal.html?lang='+encodeURIComponent(q.get('lang')||'zh'))
let cinema=false
const theater=document.createElement('button')
theater.id='theater'
theater.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M3 9h18M3 15h18"/></svg><span></span>'
if(!exercise)document.querySelector('.seek').append(theater)
function theaterLabel(){
 const title=cinema?one('退出影院','Exit cinema'):one('影院模式','Cinema mode')
 theater.title=title
 theater.setAttribute('aria-label',title)
 theater.setAttribute('aria-pressed',cinema)
 theater.lastChild.textContent=title
}
function toggleCinema(){
 cinema=!cinema
 document.body.classList.toggle('cinema',cinema)
 theaterLabel()
 request()
 const url=new URL(location.href)
 url.hash=cinema?'video':''
 history.replaceState(null,'',url)
 const scroller=document.fullscreenElement||document.querySelector('body.wide')||document.scrollingElement
 scroller.scrollTop=0
 if(!cinema)theater.scrollIntoView({block:'nearest'})
}
theater.onclick=toggleCinema
document.addEventListener('keydown',e=>{
 if(cinema&&e.key==='Escape'&&!document.fullscreenElement&&!document.querySelector('dialog[open],.picker [role=menu]:not([hidden])'))toggleCinema()
})
const titles=removal?[['拆踢脚线','Baseboard'],['取收口条','Joint trim'],['吸盘取板','Suction removal']]:[['轨道调平','Level the rails'],['卡扣定位','Position the clips'],['装踢脚线','Fit the baseboard'],['对轨压扣','Align and press'],['拍紧调缝','Tap and adjust'],['裁切补板','Cut to fit on site'],['线条收口','Joint trims'],['整墙检查','Final check']]
const starts=titles.map((_,i)=>cues.find(c=>c[0]===i+1)[1]).concat(cues.at(-1)[2])
const cutCue=cues.find(c=>c[3]==='cut')
let lang=q.get('lang')||'zh',en,dual,current=-1,shot=-1,view='both',engine,mode=exercise?1:0,frame,manual=false,drag,ready=false,pending=false
const L=(z,e)=>en?e:dual?z+' · '+e:z,one=(z,e)=>en?e:z
const clock=x=>[Math.floor(x/60),Math.floor(x%60)].map(i=>String(i).padStart(2,'0')).join(':')
const btn=(s,f,on=false)=>{let b=document.createElement('button');b.innerHTML=s;b.onclick=f;b.classList.toggle('on',on);return b}
function select(el,names,idx){el.replaceChildren(...names.map((n,i)=>new Option(n,i)));el.selectedIndex=idx}
$('lang').value=lang
$('voice').value=lang==='en'?'en':'zh'
for(let x of [.5,.75,1,1.25,1.5])$('speed').add(new Option(x+'×',x))
$('speed').value='1'
function labels(){
 en=lang==='en';dual=lang==='bi';document.documentElement.lang=en?'en':'zh'
 theaterLabel()
 siteNav(page,lang)
 const meeting=$('meetingLink')
 if(meeting){
  meeting.href='meeting.html?lang='+lang
  meeting.querySelector('span').textContent=one('会议播放与下载','Meeting & downloads')
  meeting.title=L('会议播放与英文离线下载','Meeting playback and offline downloads')
 }
 for(const a of document.querySelectorAll('nav a'))a.onclick=()=>{
  v.pause()
  if(!removal&&/\/(index|interactive)\.html$/.test(a.pathname))a.href=a.href.split('&')[0]+'&at='+v.currentTime.toFixed(2)
 }

 document.body.classList.toggle('dual',dual)
 $('steps').replaceChildren(...titles.map(([z,e],i)=>{
  const button=btn(stepIcon((removal?[2,5,7]:[0,1,2,3,4,6,5,8])[i],i,one(z,e),e),()=>go(i))
  button.title=L(z,e)
  button.setAttribute('aria-label','0'+(i+1)+' '+button.title)
  return button
 }))
 select($('mode'),[one('连续播放','Continuous'),one('逐步讲解','Step by step'),one('单步循环','Loop step')],mode)
 $('views').replaceChildren(...[['both','双画面','Compare'],['left','示意 / 细节','Detail'],['right','实拍','Site'],['model','交互模型','Model']].map(([key,z,e])=>btn(one(z,e),()=>change(key),view===key)),btn(one('现场图解','Field notes'),gallery))
 if(removal)$('views').children[3].hidden=true
 $('prev').title=one('上一步','Previous');$('next').title=one('下一步','Next');$('again').title=one('重播','Replay');$('full').title=one('全屏','Fullscreen')
 $('quality').options[0].text=one('自动','Auto')
 if(!endcard.hidden)showNext()
 current=shot=-1;update(v.currentTime);state()
}
function change(key){
 if(key==='model'&&current===7){key='both'}
 view=key;manual=false;angle=null;dx=dy=dz=0
 $('stage').className=key
 labels();request()
}
function request(){if(!frame&&!cv.hidden)frame=requestAnimationFrame(()=>{frame=0;if(!cv.hidden){highlight(v.currentTime);draw()}})}
const highlights=cues.map(c=>[c[1],c[2],c[8],c[9]])
const keybox=document.createElement('div')
keybox.id='keybox'
const caption=document.createElement('div')
caption.id='caption'
$('sub').append(keybox,caption)
$('sub').after($('lab'))
let lastMessage=''
function highlight(sec){
 const item=highlights.find(([a,b])=>sec>=a&&sec<b)
 const words=manual?['左右调缝，前后调平 · 模拟','Gap & depth · Simulation']:item?.slice(2)
 const message=words?lang+words[0]:''
 if(message===lastMessage)return
 lastMessage=message
 keybox.hidden=!words
 if(!words)return
 const line=document.createElement('strong')
 line.textContent=one(...words)
 keybox.replaceChildren(line)
 if(dual){
  const second=document.createElement('span')
  second.textContent=words[1]
  keybox.append(second)
 }
}

function cueLabel(c){return L(c[8],c[9])}
function update(sec){
 const ci=Math.max(0,cues.findLastIndex(c=>c[1]<=sec)),c=cues[ci],i=c[0]-1
 if(i!==current){
  current=i;manual=false;angle=null;dx=dy=dz=0
  if(i===7&&view==='model'){change('both');return}
  $('kind').textContent='UHPC   /   '+(removal?'REMOVAL':exercise?'PRACTICE':'INSTALLATION')+'   /   0'+(i+1)+' — 0'+titles.length
  document.querySelector('h1').textContent=L(...titles[i])
  const rail=$('steps')
  Array.from(rail.children).forEach((b,n)=>{
   b.classList.toggle('on',n===i)
   b.setAttribute('aria-current',n===i?'step':'false')
  })
  if(rail.scrollWidth>rail.clientWidth){
   const active=rail.children[i]
   rail.scrollLeft+=active.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-active.offsetWidth)/2
  }
  $('anchors').replaceChildren(...cues.filter(x=>x[0]===c[0]).map(x=>btn(clock(x[1])+'　'+cueLabel(x),()=>jump(x[1],true))))
  $('views').children[3].disabled=i===7
  if(i===4)$('anchors').append(btn(one('试调左右与进深 →','Try lateral & depth →'),()=>{v.pause();if(v.currentTime<67)jump(67,false);change('model');manual=true;dx=12;t=1;request()}))

  $('dirs').replaceChildren(...(i===4?['←','→',one('向前','Out'),one('向后','In'),one('调齐','Flush')].map((a,j)=>btn(a,()=>adjust(j))):[]))
  if(i===4){
   let depth=document.createElement('input')
   depth.type='range';depth.min=0;depth.max=28;depth.value=0;depth.id='depth';depth.setAttribute('aria-label',one('进深示意','Depth simulation'))
   depth.oninput=()=>{v.pause();manual=true;step=4;t=1;angle=1.15;dz=+depth.value;dx=dy=0;request()}
   $('dirs').append(depth)
  }
  $('angles').replaceChildren(...[one('正面','Front'),one('斜视','Oblique'),one('侧面','Side')].map((s,j)=>btn(s,()=>{cameraMove={start:performance.now(),from:A||0};angle=[0,.78,1.34][j];request()})))
 }
 if(ci!==shot){
  shot=ci
  caption.innerHTML='<div>'+one(c[6],c[7])+(dual?'<small>'+c[7]+'</small>':'')+'</div>'
  if(!removal&&c[1]===51&&view!=='model')$('tip').textContent=L('扣合原理示意','Clip engagement · schematic')
  else if(!removal&&i===7)$('tip').textContent=L('样墙全景','Mock-up overview')
  else if(c===cutCue)$('tip').textContent=L('切割示意','Cutting schematic')
  else if(view!=='model'||i===5)$('tip').textContent=c[4]?L('原理示意','Schematic'):L('实拍放大','Detail')
  $('site').textContent=view==='both'||view==='right'?L('现场','On site'):''
  $('notice').textContent='Noiz　/　'+L('内部试装 · 示意不代表实际轨向、调节范围或验收结果','Mock-up only. Rail orientation and travel are illustrative.')
  const notes=removal?{
   8:['取条后，左右移板留出操作缝隙。此动作未拍摄。','After removing the trim, slide the panels sideways for clearance. This step is not shown.'],
   24:['本片记录开放样架正面拆板，未记录同板复装。','Front removal on an open rig. Reinstallation was not filmed.']
  }:{
   51:['剖面上方为室内侧，下方为墙体侧。向下箭头表示朝墙面压入。','Room above, wall below. The arrow shows pressure toward the wall.'],
   76:['检查板缝上、中、下三处及相邻板面。限位方式和受力后位移待验证。','Check the top, middle and bottom of the joint. Restraint and movement under load remain unverified.'],
   80:['裁切前确认余板仍有可固定的位置。','Confirm fixing points will remain on the cut panel.'],
   94:['如需涂装，先刷漆，再装铝合金收口条。','If painting is required, paint before fitting the aluminum joint trim.']
  }
  if(notes[c[1]])$('notice').textContent=L(...notes[c[1]])
  if(!removal&&c[1]===76){
   const link=document.createElement('a')
   link.href='load.html?lang='+lang+'#joint'
   link.textContent=one('调整后检查 ↗','After adjustment ↗')
   $('notice').append('　',link)
  }
  Array.from($('anchors').children).forEach((b,j)=>b.classList.toggle('on',j===ci-cues.findIndex(x=>x[0]===c[0])))
 }
 const seek=$('seek')
 if(!dragSeek)seek.value=sec
 seek.style.setProperty('--progress',100*seek.value/seek.max+'%')
 const timer=document.querySelector('time');if(timer.textContent!==clock(sec))timer.textContent=clock(sec)
 highlight(sec)
 const model=view==='model'
 // Split the combined chapters at the actual action boundaries.
 step=[-1,0,-2,sec<51?1:2,sec<67&&!manual?3:4,5,-3,5][i]
 const from=step===2?51:step===4?67:starts[i]
 const end=step===1?51:step===3?67:starts[i+1]
 t=manual?1:clamp((sec-from)/(end-from),0,1)
 const overlay=!removal&&(i===2||i===6&&sec<99||i===1&&sec>=19)&&(view==='both'||view==='left')
 if(overlay&&i===1)$('tip').textContent=L('标准线示意','Guide line schematic')
 cv.classList.toggle('inset',overlay)
 const stage=$('stage')
 stage.classList.toggle('left',view==='left'||(model&&i===5))
 const showModel=model&&i!==5
 if($('lab').hidden===showModel)$('lab').hidden=!showModel
 v.style.visibility=showModel?'hidden':'visible'
 if(cv.hidden===(showModel||overlay))cv.hidden=!(showModel||overlay)
 if(!cv.hidden)request()

}
function adjust(j){
 step=4
 if(!manual){dx=12;dy=0;dz=0}

 v.pause();manual=true;t=1;angle=j===2||j===3?1.15:.38
 if(j===0||j===1){dx=clamp(dx+(j===0?-10:10),0,28)}
 if(j===2||j===3){dz=clamp(dz+(j===2?14:-14),0,28)}
 if(j===4)dx=dy=dz=0; $('depth').value=dz
 request()
}
cv.onpointerdown=e=>{if(current!==4)return;v.pause();step=4;manual=true;t=1;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy]}
cv.onpointermove=e=>{if(!drag)return;dx=clamp(drag[2]+(e.clientX-drag[0])/S,-1,32);dy=clamp(drag[3]+(e.clientY-drag[1])/S,-18,18);request()}
cv.onlostpointercapture=()=>drag=null
function play(){if(!engine&&!v.src)fallback();if(manual)angle=null;manual=false;dx=dy=dz=0;v.play().catch(()=>state())}
function jump(sec,run){pending=false;manual=false;v.currentTime=sec;update(sec);run?play():v.pause()}
function go(i,run=true){jump(starts[(i+titles.length)%titles.length],run)}
function tick(){
 if(!v.paused&&!v.seeking&&!dragSeek&&v.readyState>=2){
  let b=starts[current+1]
  if(mode&&(mode===2||current<titles.length-1)&&v.currentTime>=b-.018){
   if(mode===2)go(current)
   else{v.pause();v.currentTime=b-.05;pending=true;update(b-.05)}
  }else update(v.currentTime)
 }
 if(!v.paused)raf=requestAnimationFrame(tick)
}
function toggle(){if(!v.paused)v.pause();else if(pending)go(current+1);else play()}
function state(){$('big').hidden=!v.paused||view==='model'||v.ended}
$('big').onclick=$('play').onclick=toggle
let raf=0; v.onplay=()=>{state();cancelAnimationFrame(raf);tick()};v.onpause=v.onvolumechange=state
const endcard=document.createElement('div')
endcard.className='endcard'
endcard.hidden=true
$('stage').append(endcard)
function showNext(){
 const next=removal?'index.html':'removal.html'
 const link=document.createElement('a')
 link.href=next+'?play=1&lang='+encodeURIComponent(lang)+(cinema?'#video':'')
 const thumb=removal?'guide':'removal'
 const label=removal?L('观看安装导览','Watch installation'):L('观看拆卸导览','Watch removal')
 const complete=removal?L('拆卸演示结束','Removal complete'):L('安装演示结束','Installation complete')
 link.innerHTML='<img alt="" src="field/'+thumb+'/preview.jpg"><span><small>'+complete+'</small><strong>'+label+' ↗</strong><time>'+(removal?'01:51':'00:28')+'</time></span>'
 endcard.replaceChildren(link,btn('↻　'+L('重播本片','Replay'),()=>jump(0,true)))
 endcard.hidden=false
 $('big').hidden=true
}
v.onended=()=>{if(mode===2)go(current);else showNext()}
v.addEventListener('play',()=>endcard.hidden=true)
v.addEventListener('seeking',()=>{if(!v.ended)endcard.hidden=true})
v.onseeked=()=>{update(v.currentTime);state()}
$('prev').onclick=()=>go(current-1);$('next').onclick=()=>go(current+1);$('again').onclick=()=>go(current)
$('speed').onchange=()=>v.defaultPlaybackRate=v.playbackRate=+$('speed').value
$('mode').onchange=()=>{mode=+$('mode').value;pending=false}
$('mute').onclick=()=>v.muted=!v.muted
let dragSeek=false
$('seek').oninput=e=>{dragSeek=true;pending=false;v.currentTime=+e.target.value;update(+e.target.value)}
$('seek').onchange=()=>dragSeek=false
$('lang').onchange=e=>{lang=e.target.value;labels();if(!dual){$('voice').value=lang;voice()}}
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.requestFullscreen)await document.body.requestFullscreen();else document.body.classList.toggle('wide')}
window.onresize=request
document.querySelector('dialog').onclose=()=>$('gallery').replaceChildren()
// Photo, detail centre (%), related film cue and field notes.
const allPlates=[
 [0,80,53,0,'板背与龙骨','Panel and frame','从侧面看竖向龙骨与板背卡扣的相对位置。','From the side, compare the position of the clip with the vertical framing.'],
 [1,56,77,12,'板背连接细节','Clip detail','沿板背纹理找到金属卡扣，观察它与龙骨的接合位置。','Follow the textured panel back to the clip where it meets the frame.'],
 [2,28,38,40,'扶板靠近框架','Bringing the panel into position','扶稳板材，让板边大致对齐。扣合后还可以微调。','Support the panel and roughly align the edges. Fine adjustments come after engagement.'],
 [3,46,42,51,'侧看板边间隙','Gap at the panel edge','沿蓝色板边向下看，留意板背与竖向龙骨之间的间隙。','Follow the blue edge down to see the gap between the panel and the upright.'],
 [4,40,30,57,'隔垫拍紧','Tapping through a pad','留意锤头和板面之间的保护垫，以及它相对板缝的位置。','Notice the pad between the mallet and the panel, just beside the joint.'],
 [5,29,32,67,'沿缝微调','Fine-tuning the joint','从上到下观察两块板之间的缝宽变化。','Compare the width of the joint at the top and bottom of the panels.'],
 [6,52,51,105,'样墙整体效果','Finished mock-up','从斜侧面看整面样墙，观察光线在相邻板面上的变化。','Look across the wall at an angle to see how the light falls on adjacent panels.'],
 [7,52,69,30,'踢脚线就位','Baseboard alignment','观察踢脚线背面配件与下方铝合金条的位置。','Compare the fittings on the back with the lower rail.'],
 [8,36,50,99,'线条收口','Aluminum joint trim','沿两块板之间的铝合金收口条查看收口线。','Follow the aluminum joint trim along the joint.'],
 [9,51,48,80,'裁切补板','Cut to fit on site','按墙边余量裁切未上墙的板材。','Cut the loose panel to fit the remaining space.'],
 [10,40,71,0,'拆出踢脚线','Remove the baseboard','先抽出踢脚线，再取出竖向铝合金收口条。','Remove the baseboard before taking out the vertical strip.'],
 [11,41,68,14,'正面吸盘拆板','Front removal','先用吸盘拉开板面下沿，再拉开上沿。','Release the lower edge first, then the upper edge.']
]
const plates=removal?[allPlates[10],[8,36,50,8,'取收口条','Remove the trim','沿板缝取出铝合金收口条。','Remove the aluminum joint trim from the joint.'],allPlates[11]]:[0,1,7,2,3,4,5,9,8,6].map(i=>allPlates[i])
function gallery(){
 const d=document.querySelector('dialog'),g=$('gallery'),resume=!v.paused
 v.pause()
 d.classList.add('study')
 d.setAttribute('aria-labelledby','plateTitle')
 $('close').setAttribute('aria-label',L('关闭','Close'))
 g.innerHTML=`
  <div class="lightbox">
   <button class="platePhoto"><img draggable="false"></button>
   <span class="photoScale"></span>
   <div class="plateNav">
    <button aria-label="${L('上一张','Previous photo')}">←</button>
    <span></span><div class="plateTicks"></div>
    <button aria-label="${L('下一张','Next photo')}">→</button>
   </div>
  </div>
  <div class="fieldNotes">
   <div class="plateKicker">${L('现场图解','Field notes')}</div>
   <div aria-live="polite"><h2 id="plateTitle"></h2><p></p></div>
   <button class="detailCrop" aria-label="${L('放大细节','Magnify detail')}"><img alt=""></button>
   <button class="cueLink"></button>
  </div>`
 const get=s=>g.querySelector(s),photo=get('.platePhoto'),pic=photo.firstChild,crop=get('.detailCrop')
 const pair=(z,e)=>one(z,e)+(dual?'<small lang="en">'+e+'</small>':'')
 let index,zoom=false,start
 function magnify(on,x,y){
  zoom=on
  photo.classList.toggle('magnified',on)
  pic.style.transformOrigin=x+'% '+y+'%'
  photo.setAttribute('aria-pressed',on)
  photo.setAttribute('aria-label',on?L('还原','Fit image'):L('放大','Zoom in'))
  get('.photoScale').textContent=on?'−  1×':'+  2.5×'
 }
 function show(n){
  index=(n+plates.length)%plates.length
  const [file,x,y,at,z,e,info,translation]=plates[index]
  const sec=at
  magnify(false,x,y)
  for(const img of [pic,crop.firstChild])siteMedia(img,file<7?'assets/site-'+file+'.jpg':'field/r135/site-'+file+'.jpg')
  pic.alt=L(z,e)
  crop.firstChild.style.objectPosition=x+'% '+y+'%'
  crop.firstChild.style.transformOrigin=x+'% '+y+'%'
  get('#plateTitle').innerHTML=pair(z,e)
  get('.fieldNotes p').innerHTML=pair(info,translation)
  get('.plateNav span').textContent='0'+(index+1)+' / 0'+plates.length
  get('.plateTicks').replaceChildren(...plates.map((p,j)=>{
   const b=btn('',()=>show(j));b.setAttribute('aria-label',L(p[4],p[5]));b.setAttribute('aria-current',index===j);return b
  }))
  get('.cueLink').innerHTML='<span>▶　'+L('观看片段','Watch clip')+'</span><time>'+clock(sec)+'</time>'
  get('.cueLink').onclick=()=>{d.close('jump');change('both');jump(sec,true)}
  crop.onclick=()=>magnify(!zoom,x,y)
 }
 get('.plateNav button').onclick=()=>show(index-1)
 get('.plateNav button:last-child').onclick=()=>show(index+1)
 photo.onpointerdown=e=>{start=e.clientX;photo.setPointerCapture(e.pointerId)}
 photo.onpointercancel=()=>{start=null}
 photo.onclick=e=>{
  if(e.detail&&start!=null&&Math.abs(e.clientX-start)>42){show(index+(e.clientX<start?1:-1));return}
  const r=pic.getBoundingClientRect()
  magnify(!zoom,e.detail?100*(e.clientX-r.left)/r.width:50,e.detail?100*(e.clientY-r.top)/r.height:50)
 }
 const keys=e=>{
  e.stopPropagation()
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
  if(e.key==='Escape'&&zoom){e.preventDefault();magnify(false,50,50)}
 }
 d.addEventListener('keydown',keys)
 d.addEventListener('close',()=>{
  d.removeEventListener('keydown',keys)
  d.classList.remove('study');d.removeAttribute('aria-labelledby')
  if(resume&&d.returnValue!=='jump')v.play().catch(()=>state())
 },{once:true})
 d.returnValue=''
 show(removal?current:[0,1,2,3,5,7,8,9][current]??0)
 d.showModal()
}
$('close').onclick=()=>document.querySelector('dialog').close()
// Use a fast-start COS file by default. Keep the same-origin HLS player available.
const useHls=q.get('stream')==='hls'&&location.protocol!=='file:'
const net=navigator.connection
let light=net?.saveData||net?.downlink<2||['slow-2g','2g','3g'].includes(net?.effectiveType)
function loadFile(){
 const langCode=$('voice').value
 const selected=$('quality').value
 const size=selected==='auto'?(light?'lite':'standard'):selected
 const standard=mediaDir+langCode+'.mp4'
 const path=size==='standard'?standard:mediaDir+langCode+'-'+size+'.mp4'
 const at=v.currentTime, resume=!v.paused
 siteMedia(v,path,standard)
 if(at)v.currentTime=at
 if(resume)play()
}
let stallTimer
function cancelStall(){clearTimeout(stallTimer)}
v.addEventListener('waiting',()=>{
 cancelStall()
 if(useHls||light||v.paused||v.seeking||!v.played.length)return
 stallTimer=setTimeout(()=>{
  if(!v.paused&&v.readyState<3&&$('quality').value==='auto'&&v.src.startsWith(cosRoot)){
   light=true
   loadFile()
  }
 },2500)
})
for(const event of ['playing','pause','seeking','emptied'])v.addEventListener(event,cancelStall)
function fallback(){
 let at=v.currentTime,run=!v.paused
 if(engine)engine.destroy();engine=null;$('quality').hidden=true
 siteMedia(v,mediaDir+$('voice').value+'.mp4');v.currentTime=at;if(run)play()
}
function voice(){
 if(!useHls)return loadFile()
 let code=$('voice').value
 if(engine){const i=engine.audioTracks.findIndex(a=>a.lang===code);if(i>=0)engine.audioTrack=i}
 else if(v.src.includes('m3u8')&&v.audioTracks){for(let a of Array.from(v.audioTracks))a.enabled=a.language.startsWith(code)}
 else fallback()
}
$('voice').onchange=voice
$('quality').add(new Option('Auto',useHls?'-1':'auto'))
if(!useHls){
 for(const [value,label] of [['lite','288p'],['standard','384p'],['hd','640p']])
  $('quality').add(new Option(label,value))
}
$('quality').onchange=e=>{if(!useHls)return loadFile();if(engine)engine.nextLevel=+e.target.value}
v.addEventListener('loadedmetadata',()=>{if(ready)return;ready=true;let x=Math.min(starts.at(-1)-.1,Math.max(0,Number(q.get('at'))||0));if(x)jump(x,false);if(exercise&&x<starts[7])change('model');if(q.get('play')==='1')play()})
labels()
function startStream(){
 if(v.src)return
 if(window.Hls&&Hls.isSupported()){
 $('quality').hidden=false
 engine=new Hls({maxBufferLength:8,maxMaxBufferLength:14,maxBufferSize:6500000,backBufferLength:5,capLevelToPlayerSize:true,startLevel:0,audioPreference:{lang:$('voice').value}})
 engine.on(Hls.Events.MANIFEST_PARSED,()=>{engine.levels.forEach((l,i)=>$('quality').add(new Option(l.height+'p',i)));voice()})
 engine.on(Hls.Events.ERROR,(_,e)=>{if(e.fatal)fallback()})
 engine.loadSource(mediaDir+'master.m3u8');engine.attachMedia(v)
}else if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=mediaDir+'master.m3u8';$('quality').hidden=true;v.addEventListener('loadedmetadata',voice,{once:true})}
else fallback()
}
$('quality').hidden=useHls
if(!useHls)loadFile()
else {
 const lib=document.createElement('script')
 lib.src='film/hls.min.js'
 const timer=setTimeout(startStream,2200)
 lib.onload=lib.onerror=()=>{clearTimeout(timer);startStream()}
 document.head.append(lib)
}
window.onkeydown=e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.key==='ArrowRight')go(current+1);if(e.key==='ArrowLeft')go(current-1)}
if(location.hash==='#video'&&!exercise)toggleCinema()
tick()

// Shared controls for the guide, practice and film.
function installDeck(){
 const path={
  prev:'M5 5v14M19 5L8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',
  again:'M3 10a9 9 0 1 1 2 8M3 4v6h6',full:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',
  play:'M6 4l13 8-13 8Z',pause:'M8 5v14M16 5v14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  silent:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  voice:'M2 10v4m5-8v12m5-16v20m5-15v10m5-7v4',
  lang:'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  quality:'M3 5h18v12H3zM8 21h8',down:'M6 9l6 6 6-6',check:'M4 12l5 5L20 6',
  speed:'M3 18a10 10 0 1 1 18 0M12 15l5-7',
  mode0:'M3 5l10 7-10 7zM13 5l9 7-9 7',mode1:'M4 5l10 7-10 7zM19 5v14',
  mode2:'M17 2l4 4-4 4M21 6H8a5 5 0 0 0-5 5M7 22l-4-4 4-4M3 18h13a5 5 0 0 0 5-5'
 }
 const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path[k]+'"/></svg>'
 const names={lang:['界面语言','Language'],voice:['配音','Narration'],mode:['播放模式','Playback mode'],speed:['播放速度','Playback speed'],quality:['画质','Quality']}
 const modes=[['连续播放','Play all'],['逐步讲解','Step by step'],['单步循环','Loop step']]
 const sync=[]
 function choose(el,i){
  if(el.selectedIndex!==i){el.selectedIndex=i;el.dispatchEvent(new Event('change'))}
 }
 for(const id of Object.keys(names)){
  const el=$(id),box=document.createElement('div')
  box.id=id+'Control'
  el.after(box)
  el.classList.add('sourceOnly')
  if(id==='lang'||id==='voice'){
   box.className='tabs'
   box.setAttribute('role','group')
   box.innerHTML=svg(id)
   const items=(id==='lang'?['中','EN','双语']:['中文','English']).map((s,i)=>{
    const b=btn(s,()=>choose(el,i))
    b.lang=i===1?'en':'zh'
    b.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault()
     const target=items[(i+items.length+(e.key==='ArrowLeft'?-1:1))%items.length]
     target.focus();target.click()
    }
    box.append(b);return b
   })
   sync.push(()=>{
    box.setAttribute('aria-label',L(...names[id]))
    box.style.setProperty('--slot',el.selectedIndex)
    items.forEach((b,i)=>b.setAttribute('aria-pressed',i===el.selectedIndex))
   })
  }else{
   box.className='picker'
   const trigger=btn('',()=>menu.hidden?open():close(true))
   const menu=document.createElement('div')
   menu.id=id+'Menu';menu.setAttribute('role','menu');menu.hidden=true
   trigger.setAttribute('aria-controls',menu.id);trigger.setAttribute('aria-haspopup','menu')
   box.append(trigger,menu)
   const icon=i=>svg(id==='mode'?'mode'+i:id)
   function refresh(){
    box.hidden=el.hidden
    const i=el.selectedIndex,label=L(...names[id]),text=el.options[i].text
    trigger.innerHTML=icon(i)+'<span>'+text+'</span>'+svg('down')
    trigger.setAttribute('aria-label',label+' · '+text)
    menu.setAttribute('aria-label',label)
   }
   function close(focus=false){
    menu.hidden=true;trigger.setAttribute('aria-expanded','false')
    if(focus)trigger.focus({preventScroll:true})
   }
   function open(){
    const heading=document.createElement('div')
    heading.textContent=L(...names[id])
    menu.replaceChildren(heading)
    for(const opt of el.options){
     const i=opt.index
     const label=id==='mode'&&dual?modes[i][0]+'<small>'+modes[i][1]+'</small>':opt.text
     const b=btn(icon(i)+'<span>'+label+'</span>'+svg('check'),()=>{close(true);choose(el,i)})
     b.tabIndex=-1;b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',opt.selected)
     menu.append(b)
    }
    trigger.setAttribute('aria-expanded','true');menu.hidden=false
    menu.style.right='0px'
    const r=menu.getBoundingClientRect()
    menu.style.right=Math.min(r.left-8,Math.max(0,r.right-innerWidth+8))+'px'
    menu.querySelector('[aria-checked=true]').focus({preventScroll:true})
   }
   box.onkeydown=e=>{
    if(e.key==='Escape'&&!menu.hidden){e.preventDefault();close(true);return}
    if(e.key==='Tab'){close(true);return}
    if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    e.preventDefault()
    if(menu.hidden)return open()
    const items=[...menu.querySelectorAll('button')],i=items.indexOf(e.target),n=items.length
    items[{ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]].focus()
   }
   const outside=e=>{if(!menu.hidden&&!box.contains(e.target))close()}
   document.addEventListener('pointerdown',outside)
   document.addEventListener('focusin',outside)
   window.addEventListener('resize',()=>{if(!menu.hidden)close(true)})
   close();sync.push(refresh)
   if(id==='quality')new MutationObserver(refresh).observe(el,{childList:true,attributes:true,attributeFilter:['hidden']})
  }
  el.addEventListener('change',()=>sync.forEach(f=>f()))
 }
 function icons(){
  for(const id of ['prev','play','next','again','mute','full']){
   const b=$(id),key=id==='play'&&!v.paused?'pause':id==='mute'&&v.muted?'silent':id
   const label=({play:L('播放','Play'),pause:L('暂停','Pause'),mute:L('静音','Mute'),silent:L('取消静音','Unmute')})[key]||b.title
   b.setAttribute('aria-label',label)
   b.innerHTML=svg(key)
   if(id==='play'){
    const [main,sub]=label.split(' · ')
    b.innerHTML+='<span>'+main+(sub?'<small>'+sub+'</small>':'')+'</span>'
   }
  }
 }
 sync.push(icons);sync.forEach(f=>f())
 for(const event of ['play','pause','volumechange','seeked'])v.addEventListener(event,icons)
 const seek=$('seek')
 seek.style.setProperty('--cuts',starts.slice(1,-1).map(t=>'linear-gradient(#202321 0 0) '+100*t/seek.max+'% 50% / 4px 7px no-repeat').join(','))
}
installDeck()
const toolsBar=document.createElement('div')
toolsBar.className='settings'
$('full').after(toolsBar)
toolsBar.append($('modeControl'),$('speedControl'),$('qualityControl'),$('voiceControl'))
