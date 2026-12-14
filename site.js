const cosRoot = 'https://jentoor-1304126918.cos.ap-hongkong.myqcloud.com/plustone/'
function siteNav(page, lang, at) {
  let credit=document.querySelector('.credit')
  if(!credit){
    credit=document.createElement('div')
    credit.className='credit'
    credit.setAttribute('role','contentinfo')
    document.body.append(credit)
  }
  const mark='<img src="assets/digitwalk.png" width="36" height="36" alt="">'
  const zh='<a href="https://digitwalk.co/" target="_blank" rel="noopener" lang="zh">'+mark+'数字漫步科技 技术支持</a>'
  const en='<a href="https://digitwalk.io/" target="_blank" rel="noopener" lang="en">'+(lang==='en'?mark:'')+'Powered by DigitWalk</a>'
  credit.innerHTML=lang==='en'?en:lang==='bi'?zh+en:zh
  const links = [
    ['index.html','安装导览','Installation'],
    ['removal.html','拆卸导览','Removal'],
    ['interactive.html','交互演练','Interactive'],
    ['water.html','防水对比','water-proof'],
    ['load.html','承重展示','Load demo']
  ]
  document.querySelector('nav').replaceChildren(...links.map(([path,zh,en])=>{
    const a=document.createElement('a')
    a.textContent=lang==='en'?en:zh
    a.href=path+'?lang='+encodeURIComponent(lang)+(at?'&at='+at:'')
    if(path===page){a.className='on';a.setAttribute('aria-current','page')}
    return a
  }))
}
const playingMedia=new WeakSet()
document.addEventListener('play',e=>playingMedia.add(e.target),true)
document.addEventListener('pause',e=>{
  if(!e.target.error)playingMedia.delete(e.target)
},true)
function siteMedia(el,path,local=path) {
  el.onerror=null
  if(location.protocol==='file:'){el.src=path;return}
  const prefix=/^field\/(guide|removal)\//.test(path)?'r111a/':
    path.startsWith('water/')||path.startsWith('field/r135/')?'':'r143a/'
  const url=cosRoot+prefix+path
  el.onerror=()=>{
    if(el.src!==url)return
    el.onerror=null
    const t=el.currentTime, resume=playingMedia.has(el)||el instanceof HTMLVideoElement && !el.paused
    el.src=local
    if(t)el.currentTime=t
    if(resume)el.play().catch(()=>{})
  }
  el.src=url
}
