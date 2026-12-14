const find=s=>document.querySelector(s)
const film=find('#sampleFilm video'), slider=find('.player input'), toggle=find('.run')
const query=new URLSearchParams(location.search)
let language=query.get('lang')||'zh', lens=0
const copy={
 title:['承重展示','Load demo'],kicker:['现场实拍','On site'],
 heading:['吸盘悬桶演示','Suction cup demonstration'],
 rigTitle:['105 kg 挂件测试','105 kg sustained load test'],
 goal:['客户要求','Client requirement'],tracked:['现场记录','Site follow-up'],two:['2 小时','2 hours'],month:['超过一个月','Over a month'],
 basis:['105 kg（约 231 lb）为标牌标注值。按项目方记录，试件自 2026 年 11 月 9 日挂载，截至 12 月 13 日已超过一个月。未独立核重。','The sign lists 105 kg (231 lb). The team reports suspension from Nov 9 through Dec 13, 2026. Weight was not independently verified.'],
 timer:['计时器每 100 小时归零。照片中的 37:17:12 仅为本轮读数。','The timer resets every 100 hours. The photo shows 37:17:12 in the current cycle only.'],
 test:['105 kg 挂件测试','105 kg test'],pail:['吸盘悬桶','Suction cups'],
 joint:['接缝检查','Joint check'],
 check:['检查同一板缝上、中、下的缝宽和相邻板面高差。限位方式、受力及卸载后的位移仍待核实。挂载记录不能替代接缝检查。','Compare joint width and face offsets at the top, middle and bottom. Restraint and displacement during and after loading remain unverified.'],
 fix:['固定位置','Fixing point'],
 back:['背面照片可见螺杆与横向金属件。记录仅对应这组试架，不能据此确定单个卡扣或整墙的额定承载力。','The rear view shows a threaded rod and a horizontal metal member. This setup does not establish a load rating for a clip or wall.'],
 whole:['全景','Overview'],cup:['吸盘','Suction cups'],bucket:['桶身','Bucket'],
 note:['桶身标注 25 kg，现场未称重。此演示不代表板材的额定承载力。','The bucket is marked 25 kg. Its weight was not verified. This demonstration does not establish a rated load.'],
 play:['播放','Play'],pause:['暂停','Pause'],again:['重播','Replay'],seek:['播放进度','Seek'],
 scene0:['观察样板、吸盘和悬挂水桶的相对位置。','See how the bucket hangs from the suction handle on the panel.'],
 scene1:['两个吸盘贴合板面，挂绳连接在手柄中间。','Two suction cups grip the panel. The cord hangs from the center of the handle.'],
 scene2:['桶身的手写标记清晰可见。实际挂载重量未经称量。','The handwritten marking is visible on the bucket. The suspended weight was not measured.']
}
function textFor(id,short=false){
 const [zh,en]=copy[id]
 return language==='en'?en:language==='bi'&&!short?zh+' · '+en:zh
}
function refresh(){
 slider.max=film.duration||11.71
 slider.value=film.currentTime
 slider.style.setProperty('--pos',100*slider.value/slider.max+'%')
 find('.player time').textContent=film.currentTime.toFixed(1)+' / '+Number(slider.max).toFixed(1)+' s'
 const label=textFor(film.ended?'again':film.paused?'play':'pause',true)
 toggle.textContent=(film.paused?'▶　':'Ⅱ　')+label
 find('#sampleFilm').setAttribute('aria-label',label)
 find('#sampleFilm span').hidden=!film.paused
}
function focusLens(i){
 lens=i
 film.style.transform=['none','translateY(27%) scale(2.05)','translateY(-22%) scale(1.55)'][i]
 find('#observation').textContent=textFor('scene'+i)
 document.querySelectorAll('.lenses button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
}
function render(){
 siteNav('load.html',language)
 renderRig()
 document.documentElement.lang=language==='en'?'en':'zh'
 document.querySelectorAll('[data-copy]').forEach(el=>el.textContent=textFor(el.dataset.copy,el.tagName==='BUTTON'))
 document.querySelectorAll('[data-lang]').forEach((b,i)=>{
  b.setAttribute('aria-pressed',language===b.dataset.lang)
  if(language===b.dataset.lang)b.parentElement.style.setProperty('--slot',i)
  b.onclick=()=>{
   language=b.dataset.lang
   query.set('lang',language)
   history.replaceState(null,'','?'+query+location.hash)
   render()
  }
 })
 slider.setAttribute('aria-label',textFor('seek'))
 focusLens(lens)
 refresh()
}
function source(){if(!film.src)siteMedia(film,'field/v26.mp4')}
toggle.onclick=find('#sampleFilm').onclick=()=>{
 source()
 if(film.paused)film.play().catch(refresh)
 else film.pause()
}
slider.oninput=()=>{source();film.preload='auto';film.currentTime=+slider.value}
document.querySelectorAll('.lenses button').forEach((b,i)=>b.onclick=()=>focusLens(i))
for(const event of ['loadedmetadata','timeupdate','pause','play','ended'])film.addEventListener(event,refresh)

const rig=find('#rig'),seekRig=find('#rigSeek'),photo=find('#photo')
const base='plustone-review/review-assets/load-105kg/'
const images=['04-label','05-timer','01-weights','02-back','03-front']
const names=[['标牌','Sign'],['计时','Timer'],['配重','Weights'],['背面','Rear'],['正面','Front']]
function statusRig(){
 const t=rig.currentTime
 seekRig.max=rig.duration||34
 seekRig.value=t
 seekRig.style.setProperty('--pos',100*t/seekRig.max+'%')
 find('#rigTime').textContent=t.toFixed(1)+' / '+Number(seekRig.max).toFixed(1)+' s'
 const action=textFor(rig.ended?'again':rig.paused?'play':'pause',true)
 find('#rigToggle').textContent=action
 find('#rigPlay').setAttribute('aria-label',action)
 find('#rigPlay').hidden=!rig.paused
}
function renderRig(){
 seekRig.setAttribute('aria-label',textFor('seek'))
 find('.photos').replaceChildren(...images.map((key,i)=>{
  const b=document.createElement('button'),name=names[i][language==='en'?1:0]
  b.innerHTML='<img src="assets/test/'+key+'.jpg" alt="">'+name
  b.onclick=()=>{rig.pause();const img=photo.querySelector('img');img.alt=name;img.src=base+key+'.jpg';photo.showModal()}
  return b
 }))
 statusRig()
}
photo.onclick=()=>photo.close()
function prepareRig(){if(!rig.src)rig.src=base+'web.mp4'}
find('#rigPlay').onclick=find('#rigToggle').onclick=rig.onclick=()=>{
 prepareRig();film.pause()
 if(rig.paused)rig.play().catch(statusRig);else rig.pause()
}
film.addEventListener('play',()=>rig.pause())
seekRig.oninput=()=>{prepareRig();rig.preload='auto';rig.currentTime=+seekRig.value}
for(const event of ['loadedmetadata','timeupdate','pause','play','ended'])rig.addEventListener(event,statusRig)

const studies=[...document.querySelectorAll('.studies button')]
const drawing=find('#drawing')
function study(i){
 if(i)rig.pause();else film.pause()
 find('#sustained').hidden=!!i
 find('#suction').hidden=!i
 find('.references').hidden=!!i
 studies.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
studies.forEach((b,i)=>b.onclick=()=>{
 study(i)
 history.replaceState(null,'',location.pathname+location.search+(i?'#bucket':''))
})
function showDrawing(i){
 rig.pause()
 drawing.querySelector('img').src=i?'assets/test/02-back.jpg':'assets/test/joint.jpg'
 drawing.querySelector('small').textContent=i?'02   /   REAR VIEW':'01   /   ALIGNMENT'
 drawing.querySelector('h2').textContent=textFor(i?'fix':'joint')
 drawing.querySelector('p').textContent=textFor(i?'back':'check')
 const link=drawing.querySelector('a')
 link.href=i?base+'02-back.jpg':'index.html?at=76&lang='+language
 link.textContent=(i?(language==='en'?'Full image':'查看原图'):(language==='en'?'View adjustment':'查看调缝片段'))+' ↗'
 drawing.showModal()
}
document.querySelectorAll('.references button').forEach((b,i)=>b.onclick=()=>showDrawing(i))
drawing.querySelector('button').onclick=()=>drawing.close()
drawing.onclick=e=>{if(e.target===drawing)drawing.close()}
drawing.onclose=()=>{if(location.hash==='#joint')history.replaceState(null,'',location.pathname+location.search)}
render()
study(location.hash==='#bucket'?1:0)
if(location.hash==='#joint')showDrawing(0)
