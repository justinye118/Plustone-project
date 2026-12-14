// Outline drawings follow the physical sequence of the panel installation.
const stepDrawings=[
 ['M6 5h4v30H6zM18 5h4v30h-4zM30 5h4v30h-4zM10 10h8m4 0h8M10 30h8m4 0h8','M3 20h34M8 17v6m12-6v6m12-6v6'],
 ['M5 7l14-4v29L5 36zM19 3l4 2v29l-4-2M5 36l4 1 14-3','M23 10h6v-2h4v7h-4v-2h-6m0 10h6v-2h4v7h-4v-2h-6'],
 ['M6 4h5v32H6zM24 6l9 3-5 27-9-3z','M24 3H14m4-3-4 3 4 3M13 32h4'],
 ['M5 4h5v32H5zM19 5h5v30h-5zM19 11h-6v4h6m0 10h-6v4h6','M37 20H27m5-5-5 5 5 5'],
 ['M4 5h4v30H4zM11 13h4v16h-4zM20 12l8 3-3 10-8-3zM22 24l-3 11 3 1 3-11','M31 9l4-4m-3 9 5-1M26 7l1-4'],
 ['M4 5h13v30H4zM22 7h12v7M22 32v4h12v-5','M28 13v16m-4-12 4-4 4 4m-8 8 4 4 4-4M20 21h16m-13-3-3 3 3 3m10-6 3 3-3 3'],
 ['M4 5h14v30H4zM22 12V5h13v10M22 32v3h5','M35 23a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-2 6 5 6M23 23l3 3 5-6'],
 ['M5 5h5v30H5zM16 10l8-4 9 25-8 4z','M16 5h-4m13 0h10l-4-4m4 4-4 4M14 33h6m-3-3-3 3 3 3']
]
function stepIcon(shape,number,title,english){
 const [outline,detail]=[
  stepDrawings[0],stepDrawings[1],
  ['M4 5h32v30H4zM4 27h32','M6 31h28M20 11v12m-4-4 4 4 4-4'],
  stepDrawings[3],stepDrawings[4],
  ['M4 5h13v30H4zM23 5h13v30H23z','M20 5v30'],
  ['M4 6h32v28H4z','M24 3v34M16 16l4 4-4 4M32 16l-4 4 4 4'],
  stepDrawings[7],stepDrawings[6]
 ][shape]
 return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+outline+'"/><path class="detail" d="'+detail+'"/></svg><span><b>0'+(number+1)+'</b>'+title+(dual?'<small lang="en">'+english+'</small>':'')+'</span>'
}

// Keep plain text for native controls, split visual labels into language lines.
function bilingualLabels(){
 document.body.classList.toggle('bilingual',dual)
 if(!dual)return
 const targets='.editions a,#brand,#full,#railLabel,#watchLabel,#watchInfo,#actions button,#actions>span,.caption button,.caption span,#switch>button,.tools button,.tools .tag,#gesture,#keys,#note,#center,#depth,#movie,#live,#angleA,#play span,#repeat span,#mainTab,#siteTab,.bar #repeat,.bar #next,.bar #play'
 for(const el of document.querySelectorAll(targets)){
  const [cn,english]=el.textContent.split('\n')
  if(!english)continue
  const pair=document.createElement('span'),sub=document.createElement('small')
  pair.className='pair';sub.lang='en'
  sub.textContent=english;pair.append(cn,sub);el.replaceChildren(pair)
 }
}
function renderIntro(heading,description){
 const title=document.getElementById('title')
 const translation=document.getElementById('translation')
 translation.hidden=!dual
 if(dual){
  const subtitle=document.createElement('span')
  subtitle.lang='en';subtitle.textContent=heading
  title.append(subtitle)
  translation.textContent=description
 }
}
function progressAt(fraction){
 const active=document.querySelector('#steps .active')
 if(active)active.style.setProperty('--fraction',Math.min(1,Math.max(0,fraction)))
}
