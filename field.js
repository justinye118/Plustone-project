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
 document.querySelector('nav').innerHTML=['index.html','interactive.html','film.html'].map((p,i)=>'<a class="'+(p===page?'on':'')+'" href="'+p+'?lang='+lang+'" '+(i===2&&!cinema?'target="_blank"':'')+'>'+[one('18 mm 导览','18 mm guide'),one('八步演练','Practice'),one('安装短片 ↗','Film ↗')][i]+'</a>').join('')
 for(const a of document.links)a.onclick=()=>{v.pause();a.href=a.href.split('&')[0]+'&at='+v.currentTime.toFixed(2)}
 $('steps').replaceChildren(...titles.map(([z,e],i)=>btn(stepIcon(i,i,one(z,e),e),()=>go(i))))
 select($('mode'),[one('连续播放','Continuous'),one('逐步讲解','Step by step'),one('单步循环','Loop step')],mode)
 $('views').replaceChildren(...[['both','双画面','Compare'],['left','示意 / 细节','Detail'],['right','实拍','Site'],['model','交互模型','Model']].map(([key,z,e])=>btn(one(z,e),()=>change(key),view===key)),btn(one('相册','Photos'),gallery))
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
 [25,31,'不用一次就对得很准','No need to line up edges perfectly'],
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
 if(!dragSeek)$('seek').value=sec;const timer=document.querySelector('time');if(timer.textContent!==clock(sec))timer.textContent=clock(sec)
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
function state(){$('big').hidden=!v.paused||view==='model';$('play').textContent=v.paused?'▶':'Ⅱ';$('mute').textContent=v.muted?'× ♪':'♪'}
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
function gallery(){
 v.pause();let d=document.querySelector('dialog'),g=$('gallery');d.showModal()
 function show(i){let img=new Image();img.src='assets/site-'+i+'.jpg';g.replaceChildren(img,...Array.from({length:7},(_,j)=>btn(String(j+1),()=>show(j),i===j)))}
 show([0,1,2,3,4,5,6,1][current])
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
