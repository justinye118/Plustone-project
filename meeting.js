const params=new URLSearchParams(location.search)
function renderMeeting(lang){
 const label=(zh,en)=>lang==='en'?en:lang==='bi'?zh+' · '+en:zh
 document.documentElement.lang=lang==='en'?'en':'zh'
 siteNav('meeting.html',lang)
 document.querySelectorAll('[data-lang]').forEach((b,i)=>{
  b.setAttribute('aria-pressed',lang===b.dataset.lang)
  if(lang===b.dataset.lang)b.parentElement.style.setProperty('--slot',i)
  b.onclick=()=>{history.replaceState(null,'','?lang='+b.dataset.lang);renderMeeting(b.dataset.lang)}
 })
 document.querySelector('h1').textContent=label('会议播放','Meeting')
 document.querySelector('main a').textContent=label('英文离线合集','English offline pack')+' ↓ ZIP'
 document.querySelector('section').replaceChildren(...[
  ['index','guide','安装导览','Installation','field/guide/preview.jpg'],
  ['removal','removal','正面拆卸','Front removal','field/removal/preview.jpg'],
  ['load','load','挂件测试','Load test','assets/test/04-label.jpg'],
  ['water','spray','表面喷水','Surface spray','water/cover.jpg']
 ].map(([page,file,zh,en,src])=>{
  const div=document.createElement('div')
  div.innerHTML='<a href="'+page+'.html?lang='+lang+'"><img alt="" src="'+src+'">'+label(zh,en)+' ↗</a><a download href="meeting/'+file+'.mp4">↓ EN · MP4</a>'
  return div
 }))
}
renderMeeting(['bi','en'].includes(params.get('lang'))?params.get('lang'):'zh')
