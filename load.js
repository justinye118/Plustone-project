const find=s=>document.querySelector(s)
const film=find('video'), slider=find('input'), toggle=find('.run')
const query=new URLSearchParams(location.search)
let language=query.get('lang')||'zh', lens=0
const copy={
 title:['承重展示','Load demo'],kicker:['现场实拍','On site'],
 heading:['样板挂载','Panel load demonstration'],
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
 find('time').textContent=film.currentTime.toFixed(1)+' / '+Number(slider.max).toFixed(1)+' s'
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
 document.documentElement.lang=language==='en'?'en':'zh'
 document.querySelectorAll('[data-copy]').forEach(el=>el.textContent=textFor(el.dataset.copy,el.tagName==='BUTTON'))
 document.querySelectorAll('[data-lang]').forEach((b,i)=>{
  b.setAttribute('aria-pressed',language===b.dataset.lang)
  if(language===b.dataset.lang)b.parentElement.style.setProperty('--slot',i)
  b.onclick=()=>{
   language=b.dataset.lang
   query.set('lang',language)
   history.replaceState(null,'','?'+query)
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
render()
