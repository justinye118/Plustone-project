const v=document.querySelector('video'),q=new URLSearchParams(location.search)
const page=location.pathname.split('/').pop()||'index.html',exercise=page==='interactive.html',cinema=page==='film.html'
document.body.classList.toggle('film',cinema)
const titles=[['龙骨检查','Check framing'],['板背预装','Pre-fitted clips'],['扶板对位','Align panel'],['正向压扣','Press in'],['隔垫拍紧','Tap through pad'],['板位微调','Adjust fit'],['验缝与收口','Joints & trim'],['正面拆卸','Front removal']]
const starts=titles.map((_,i)=>cues.find(c=>c[0]===i+1)[1]).concat(cues.at(-1)[2])
let lang=q.get('lang')||'bi',en,dual,current=-1,shot=-1,view='both',engine,mode=exercise?1:0,frame,manual=false,drag,ready=false,pending=false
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
 document.querySelector('nav').innerHTML=['index.html','interactive.html','film.html'].map((p,i)=>'<a class="'+(p===page?'on':'')+'" href="'+p+'?lang='+lang+'" '+(i===2&&!cinema?'target="_blank"':'')+'>'+[one('安装导览','Installation guide'),one('八步演练','Practice'),one('安装短片 ↗','Film ↗')][i]+'</a>').join('')
 for(const a of document.links)a.onclick=()=>{v.pause();a.href=a.href.split('&')[0]+'&at='+v.currentTime.toFixed(2)}
 $('steps').replaceChildren(...titles.map(([z,e],i)=>btn(stepIcon(i,i,one(z,e),e),()=>go(i))))
 select($('mode'),[one('连续播放','Continuous'),one('逐步讲解','Step by step'),one('单步循环','Loop step')],mode)
 $('views').replaceChildren(...[['both','双画面','Compare'],['left','示意 / 细节','Detail'],['right','实拍','Site'],['model','交互模型','Model']].map(([key,z,e])=>btn(one(z,e),()=>change(key),view===key)),btn(one('现场图解','Field notes'),gallery))
 $('prev').title=one('上一步','Previous');$('next').title=one('下一步','Next');$('again').title=one('重播','Replay');$('full').title=one('全屏','Fullscreen')
 $('quality').options[0].text=one('自动','Auto')
 current=shot=-1;update(v.currentTime);state()
}
function change(key){
 if(key==='model'&&current===7){key='both'}
 view=key;manual=false;angle=null;dx=dy=dz=0
 $('stage').className=key;cv.hidden=key!=='model';v.style.visibility=cv.hidden?'visible':'hidden';$('lab').hidden=cv.hidden
 labels();request()
}
function request(){if(!frame&&!cv.hidden)frame=requestAnimationFrame(()=>{frame=0;if(!cv.hidden){highlight(v.currentTime);draw()}})}
// Entry/exit times are in master seconds. Keep quiet gaps for inspection.
const highlights=[
 [0,4.6,'先扣上，再调齐','Snap in. Then fine-tune.'],
 [11,17.5,'金属卡扣已预装','Metal clips come pre-installed'],
 [19,24.5,'装卡扣？现场不用钻板','No panel drilling for clips'],
 [25,31,'初装时，板边大致对齐即可','No need to line up edges perfectly'],
 [32,37.6,'先对轨，后调缝','Align the clips. Adjust the gap later.'],
 [38,42.8,'从正面，一压入扣','Press straight in to engage'],
 [47,53.7,'垫一下，轻轻拍紧','Use a pad. Tap gently.'],
 [60,64.5,'扣好了，还能调','Snapped in? Still adjustable.'],
 [64.5,68.9,'左右微调，不用拆板','Slide it without taking it off'],
 [69,75.8,'缝宽了？往旁边推一点','Gap too wide? Nudge it over.'],
 [77,83,'前后调平 · 模拟','In and out · Simulation'],
 [83,88.8,'看三处，查平整','Check top, middle and bottom'],
 [90,95.8,'最后一块，按宽度裁','Cut the last panel to fit'],
 [101,105,'不锈钢条收口','Stainless steel trim'],
 [105,111.8,'接缝条能单独取出','The strip comes out separately'],
 [112,118.8,'吸盘放正面','Grip the front with suction cups'],
 [120,127.6,'从正面拉开板边','Release the edge from the front'],
 [129,134,'不用伸手到墙后','No rear access needed here']
]
const keybox=document.createElement('div')
keybox.id='keybox'
$('stage').append(keybox)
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

function update(sec){
 const ci=Math.max(0,cues.findLastIndex(c=>c[1]<=sec)),c=cues[ci],i=c[0]-1
 if(i!==current){
  current=i;manual=false;angle=null;dx=dy=dz=0
  if(i===7&&view==='model'){change('both');return}
  $('kind').textContent='18 MM   /   '+(cinema?'FILM':exercise?'PRACTICE':'FIELD GUIDE')+'   /   0'+(i+1)+' — 08'
  document.querySelector('h1').textContent=L(...titles[i])
  const rail=$('steps')
  Array.from(rail.children).forEach((b,n)=>b.classList.toggle('on',n===i))
  if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft+=rail.children[i].getBoundingClientRect().left-rail.getBoundingClientRect().left
  $('anchors').replaceChildren(...cues.filter(x=>x[0]===c[0]).map(x=>btn(clock(x[1])+'　'+(x[3]>0?'V'+String(x[3]).padStart(2,'0'):one('旧实拍','Archive'))+' · '+(x[4]?'3D':one('局部','Detail')),()=>jump(x[1],true))))
  $('views').children[3].disabled=i===7
  if(i===5)$('anchors').append(btn(one('试调左右与进深 →','Try lateral & depth →'),()=>{v.pause();change('model');manual=true;dx=12;t=1;request()}))
  if(i===7)$('anchors').append(btn(one('底条拆出','Base trim'),()=>extra(23)),btn(one('样墙挂载','Load demo'),()=>extra(26)))
  $('dirs').replaceChildren(...(i===5?['←','→',one('向前','Out'),one('向后','In'),one('调齐','Flush')].map((a,j)=>btn(a,()=>adjust(j))):[]))
  if(i===5){
   let depth=document.createElement('input')
   depth.type='range';depth.min=0;depth.max=28;depth.value=0;depth.id='depth';depth.setAttribute('aria-label',one('进深示意','Depth simulation'))
   depth.oninput=()=>{v.pause();manual=true;t=1;angle=1.15;dz=+depth.value;dx=dy=0;request()}
   $('dirs').append(depth)
  }
  $('angles').replaceChildren(...[one('正面','Front'),one('斜视','Oblique'),one('侧面','Side')].map((s,j)=>btn(s,()=>{cameraMove={start:performance.now(),from:A||0};angle=[0,.78,1.34][j];request()})))
 }
 if(ci!==shot){
  shot=ci
  $('sub').innerHTML='<div>'+one(c[6],c[7])+(dual?'<small>'+c[7]+'</small>':'')+'</div>'
  if(view!=='model')$('tip').textContent=c[4]?L('原理示意','Schematic'):L('实拍放大','Detail')
  $('site').textContent=view==='both'||view==='right'?L('现场','On site'):''
  $('notice').textContent=(c[5]==null?L('本段配音待录','Voice pending'):'Noiz')+'　 /　'+L('内部试装 · 示意不代表实际轨向、调节范围或验收结果','Mock-up only. Rail orientation and travel are illustrative.')
  Array.from($('anchors').children).forEach((b,j)=>b.classList.toggle('on',j===ci-cues.findIndex(x=>x[0]===c[0])))
 }
 const seek=$('seek')
 if(!dragSeek)seek.value=sec
 seek.style.setProperty('--progress',100*seek.value/seek.max+'%')
 const timer=document.querySelector('time');if(timer.textContent!==clock(sec))timer.textContent=clock(sec)
 highlight(sec)
 step=i-1;t=manual?1:clamp((sec-starts[i])/(starts[i+1]-starts[i]),0,1)
 const overlay=i===5&&sec>=77&&(view==='both'||view==='left')
 cv.classList.toggle('inset',overlay)
 const hide=view!=='model'&&!overlay;if(cv.hidden!==hide)cv.hidden=hide
 if(!cv.hidden)request()

}
function adjust(j){
 if(!manual){dx=12;dy=0;dz=0}

 v.pause();manual=true;t=1;angle=j===2||j===3?1.15:.38
 if(j===0||j===1){dx=clamp(dx+(j===0?-10:10),0,28)}
 if(j===2||j===3){dz=clamp(dz+(j===2?14:-14),0,28)}
 if(j===4)dx=dy=dz=0; $('depth').value=dz
 request()
}
cv.onpointerdown=e=>{if(current!==5)return;v.pause();manual=true;t=1;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy]}
cv.onpointermove=e=>{if(!drag)return;dx=clamp(drag[2]+(e.clientX-drag[0])/S,-1,32);dy=clamp(drag[3]+(e.clientY-drag[1])/S,-18,18);request()}
cv.onlostpointercapture=()=>drag=null
function play(){if(manual)angle=null;manual=false;dx=dy=dz=0;v.play().catch(()=>state())}
function jump(sec,run){pending=false;manual=false;v.currentTime=sec;update(sec);run?play():v.pause()}
function go(i,run=true){jump(starts[(i+8)%8],run)}
function tick(){
 if(!v.paused&&!v.seeking&&!dragSeek&&v.readyState>=2){
  let b=starts[current+1]
  if(mode&&v.currentTime>=b-.018){
   if(mode===2)go(current)
   else{v.pause();v.currentTime=b-.05;pending=true;update(b-.05)}
  }else update(v.currentTime)
 }
 if(!v.paused)raf=requestAnimationFrame(tick)
}
function toggle(){if(!v.paused)v.pause();else if(pending)go(current+1);else play()}
function state(){$('big').hidden=!v.paused||view==='model'}
$('big').onclick=$('play').onclick=toggle
let raf=0; v.onplay=()=>{state();cancelAnimationFrame(raf);tick()};v.onpause=v.onvolumechange=state
v.onended=()=>{if(mode===2)go(current);else state()}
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
function extra(n){
 v.pause();let d=document.querySelector('dialog'),g=$('gallery')
 const clip=document.createElement('video');clip.controls=true;clip.muted=true;clip.playsInline=true;clip.src='field/v'+n+'.mp4'
 g.replaceChildren(clip,document.createTextNode(n===26?L('样墙挂载演示 · 桶身标注 25 kg，未称量，不代表额定载荷','Bucket marked 25 kg. Unverified weight, not a load rating.'):L('底条拆出 · 独立机位','Base trim removal · separate take')))
 d.showModal();clip.play().catch(()=>{})
}
document.querySelector('dialog').onclose=()=>$('gallery').replaceChildren()
// Photo, detail centre (%), related film cue and field notes.
const plates=[
 [0,80,53,5,'板背与龙骨','Panel and frame','从侧面看竖向龙骨与板背卡扣的相对位置。','From the side, compare the position of the clip with the vertical framing.'],
 [1,56,77,11,'板背连接细节','Clip detail','沿板背纹理找到金属卡扣，观察它与龙骨的接合位置。','Follow the textured panel back to the clip where it meets the frame.'],
 [2,28,38,25,'扶板靠近框架','Bringing the panel into position','扶稳板材，让板边大致对齐。扣合后还可以微调。','Support the panel and roughly align the edges. Fine adjustments come after engagement.'],
 [3,46,42,38,'侧看板边间隙','Gap at the panel edge','沿蓝色板边向下看，留意板背与竖向龙骨之间的间隙。','Follow the blue edge down to see the gap between the panel and the upright.'],
 [4,40,30,47,'隔垫拍紧','Tapping through a pad','留意锤头和板面之间的保护垫，以及它相对板缝的位置。','Notice the pad between the mallet and the panel, just beside the joint.'],
 [5,29,32,69,'沿缝微调','Fine-tuning the joint','从上到下观察两块板之间的缝宽变化。','Compare the width of the joint at the top and bottom of the panels.'],
 [6,52,51,83,'样墙整体效果','Finished mock-up','从斜侧面看整面样墙，观察光线在相邻板面上的变化。','Look across the wall at an angle to see how the light falls on adjacent panels.']
]
function gallery(){
 const d=document.querySelector('dialog'),g=$('gallery'),resume=!v.paused
 const removal=current===7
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
  const related=removal&&index===1
  const sec=related?112:at
  magnify(false,x,y)
  pic.src=crop.firstChild.src='assets/site-'+file+'.jpg'
  pic.alt=L(z,e)
  crop.firstChild.style.objectPosition=x+'% '+y+'%'
  crop.firstChild.style.transformOrigin=x+'% '+y+'%'
  get('#plateTitle').innerHTML=pair(z,e)
  get('.fieldNotes p').innerHTML=related?pair('这里展示板背连接位置。正面吸盘拆卸请看视频。','This view shows the rear connection. The film shows removal with suction cups from the front.'):pair(info,translation)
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
 show(removal?1:Math.max(0,current))
 d.showModal()
}
$('close').onclick=()=>document.querySelector('dialog').close()
function fallback(){
 let at=v.currentTime,run=!v.paused
 if(engine)engine.destroy();engine=null;$('quality').hidden=true
 v.src='field/'+$('voice').value+'.mp4';v.currentTime=at;if(run)play()
}
function voice(){
 let code=$('voice').value
 if(engine){const i=engine.audioTracks.findIndex(a=>a.lang===code);if(i>=0)engine.audioTrack=i}
 else if(v.src.includes('m3u8')&&v.audioTracks){for(let a of Array.from(v.audioTracks))a.enabled=a.language.startsWith(code)}
 else fallback()
}
$('voice').onchange=voice
$('quality').add(new Option('Auto','-1'))
$('quality').onchange=e=>{if(engine)engine.nextLevel=+e.target.value}
v.addEventListener('loadedmetadata',()=>{if(ready)return;ready=true;let x=location.hash==='#removal'?105:Math.min(starts.at(-1)-.1,Math.max(0,Number(q.get('at'))||0));if(x)jump(x,false);if(exercise&&x<105)change('model')})
labels()
if(location.protocol==='file:')fallback()
else if(window.Hls&&Hls.isSupported()){
 engine=new Hls({maxBufferLength:8,maxMaxBufferLength:14,maxBufferSize:6500000,backBufferLength:5,capLevelToPlayerSize:true,startLevel:0,audioPreference:{lang:$('voice').value}})
 engine.on(Hls.Events.MANIFEST_PARSED,()=>{engine.levels.forEach((l,i)=>$('quality').add(new Option(l.height+'p',i)));voice()})
 engine.on(Hls.Events.ERROR,(_,e)=>{if(e.fatal)fallback()})
 engine.loadSource('field/master.m3u8');engine.attachMedia(v)
}else if(v.canPlayType('application/vnd.apple.mpegurl')){v.src='field/master.m3u8';$('quality').hidden=true;v.addEventListener('loadedmetadata',voice,{once:true})}
else fallback()
window.onkeydown=e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.key==='ArrowRight')go(current+1);if(e.key==='ArrowLeft')go(current-1)}
if(location.hash==='#video'&&!cinema)location.replace('film.html')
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
