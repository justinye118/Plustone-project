const $=id=>document.getElementById(id),cv=$('view'),ctx=cv.getContext('2d'),clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
let W,H,S,A,B,X,Y,step,t,angle=null,dx=0,dy=0,dz=0
function ease(a,b){const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
function point(x,y,z){return [W*.5+S*((x-X)*Math.cos(A)+z*Math.sin(A)),H*.50+S*((y-Y)*Math.cos(B)+(z*Math.cos(A)-(x-X)*Math.sin(A))*Math.sin(B))]}
function polygon(points,color,line='#15232b4a'){
 ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=.7;ctx.strokeStyle=line;ctx.stroke()
}
function bar(x,y,z,w,h,d,c,side,top,tilt=0){
 const p=(i,j,k)=>point(x+i*w,y+h-(1-j)*h*Math.cos(tilt)+k*d*Math.sin(tilt),z+(1-j)*h*Math.sin(tilt)+k*d*Math.cos(tilt))
 polygon([p(0,0,0),p(0,1,0),p(0,1,1),p(0,0,1)],side)
 polygon([p(0,1,1),p(1,1,1),p(1,0,1),p(0,0,1)],c)
 polygon([p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1)],top)
}
function line(a,b,color,width=1,dashed=false){
 ctx.beginPath();ctx.setLineDash(dashed?[5,5]:[]);ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])
}
function arrow(a,b){
 const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);line(a,b,'#ee9e47',3)
 polygon([b,...[-.53,.53].map(r=>[b[0]-11*Math.cos(theta+r),b[1]-11*Math.sin(theta+r)])],'#ee9e47')
}
function ring(p,r,alpha=1){
 ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(...p,r,0,2*Math.PI);ctx.strokeStyle='#ffb05b';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()
}
function panel(x,y,z,tilt=0){
 bar(x,y,z,84,172,3.8,'#9eb7bc','#83a8b7','#adc4c8',tilt)
 const g=ctx.createLinearGradient(0,0,W*.8,H);g.addColorStop(0,'#fffdf3');g.addColorStop(1,'#c4bcae')
 bar(x,y+3.8*Math.sin(tilt),z+3.8*Math.cos(tilt),84,172,1.2,g,'#d2cdbe','#fffdf2',tilt)
}
let cameraMove=null
function camera(target){
 if(!cameraMove)return target
 const f=clamp((performance.now()-cameraMove.start)/360,0,1)
 if(f>=1){cameraMove=null;return target}
 request()
 return cameraMove.from+(target-cameraMove.from)*(1-(1-f)**3)
}
function draw(){

 const rect=cv.getBoundingClientRect();if(!rect.width)return;W=rect.width;H=rect.height
 const dpr=Math.min(2,devicePixelRatio||1)
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H)
 // Baseboard fittings, alignment and final position, timed to the three site takes.
 if(step===-2){
  const fit=ease(.03,.29),turn=ease(.31,.48),seat=ease(.48,.75)
  A=camera(angle??(.38+.51*turn-.56*seat))
  B=.14;S=Math.min(W/266,H/156);X=0;Y=112
  for(const x of [-88,0,88])bar(x-3,53,-9,6,116,5,'#97a6a6','#56666b','#c9dadd')
  bar(-108,136,-4,216,7,5,'#b0bfc1','#687980','#e8eeee')
  const z=4+39*(1-seat),y=123+12*(1-turn)
  for(const x of [-88,0,88]){
   const h=z-3-16*(1-fit)
   bar(x-8,y+11,h,16,8,3,'#cb8740','#885428','#ffe5a1')
   if(t<.37)ring(point(x,y+15,h),8+5*(1-fit))
   else if(t<.75)line(point(x,139,1),point(x,y+15,h),'#ffc373',2,true)
  }
  ctx.save();ctx.globalAlpha=.24+.76*turn
  bar(-108,y,z,216,32,5,'#e9e2d6','#9a9489','#fff9ee')
  ctx.restore()
  if(turn>.5&&seat<.9)arrow(point(0,y+15,z+28),point(0,y+15,z+7))
  line(point(-117,156,-12),point(116,156,-12),'#a5b2af',1)
  $('tip').textContent=L('踢脚线示意','Baseboard schematic')
  return
 }
 if(step===-3){
  const fit=ease(.03,.27),wide=ease(.56,.8)
  A=camera(angle??(.64-.52*fit+.1*wide));B=.08
  S=Math.min(W/(141+94*wide),H/(140+96*wide));X=0;Y=86
  panel(-86,0,0);panel(2,0,0)
  bar(-86,173,0,172,12,5,'#ccc6bb','#939187','#fff6e4')
  const z=5+42*(1-fit)
  if(fit<1)for(const y of [50,86,122])line(point(0,y,4),point(0,y,z),'#f2a251',2,true)
  bar(-1.9,0,z,3.8,172,1,'#4c5051','#292e30','#a8b6ba')
  line(point(-1,1,z+1),point(-1,171,z+1),'#bac1be',1)
  $('tip').textContent=L('收口位置示意','Trim position')
  return
 }
 if(step===-1){
 A=camera(angle??(.52-.36*ease(0,1)));B=.105;S=Math.min(W/300,H/250);X=42;Y=86
 for(const j of [2,88,168])bar(-83,j,-8,253,4,3,'#98a5a5','#59646a','#e0e7e3')
 for(const i of [-76,-13,9,72,94,157]){
 bar(i-2.8,0,-5,5.6,173,5,'#b1baba','#68767d','#eaf0f2')
 line(point(i,0,1),point(i,173,1),'#ffffff80',1,true)
 for(const v of [22,86,150])if(t*185>=v)ring(point(i,v,1),4)
 }
 const yy=172*ease(0,.98)
 line(point(-88,yy,2),point(174,yy,2),'#ffb05b',2)
 $('tip').textContent=L('调整铝合金条共面','Align the rail faces')
 return
 }
 if(step===0&&t>=7/12){
  A=camera(angle??.14);B=.08;X=0;Y=65;S=Math.min(W/205,H/152)
  bar(-86,9,0,172,112,3,'#a4a5a0','#666966','#d6dcd9')
  bar(-72,51,3,144,28,3,'#d2d5d3','#646962','#eef0ed')
  const x=22+24*(1-ease(.59,.87))
  bar(x-9,45,6,18,40,6,'#b78347','#875d2e','#ffd798')
  line(point(22,15,13),point(22,114,13),'#ffcf80',2.6,true)
  $('tip').textContent=L('标准线示意','Guide line schematic')
  return
 }
 const close=ease(0,.42),finish=ease(.05,.85)
 A=camera(angle??[.7+.25*close,.72,.72+.52*ease(.02,.33)-.83*ease(.68,1),.41-.23*close,.18+.63*ease(.5,.73)-.62*ease(.8,1),.21+.28*finish][step])
 B=.115;S=Math.min(W/([255,250,245,236,234,321][step]),H/246)
 X=[67,64,33,2,1,43][step];Y=86
 let gap=step===0?64:step===1?64-45*ease(.4,1):step===2?19*(1-ease(.26,.57)):0
 const tilt=step===1?.22*(1-ease(0,.5)):0
 const move=0
 if(step===4){
  const time=t*23
  const f=(a,b)=>ease(a/23,b/23)
  const depth=f(16,17.7)
  A=angle??(.22+depth*.96)
  X=0
  dx=manual?dx:12*(1-f(0,3))+14*(f(3,9)-f(9,16))
  dz=manual?dz:17*(f(17,19)-f(20,22.65))
  line(point(-84,0,5),point(92,0,5),'#ffd491',1.8,true)
 }
 let x=1+move*9+dx,y=-move*6+dy,z=gap+move*4+dz
 const floor=point(0,177,0)
 ctx.save();ctx.beginPath();ctx.rect(0,floor[1]-27,W,H);ctx.clip()
 for(let i=-380;i<430;i+=29){line(point(i,177,-500),point(i,177,500),'#c0e4dd14');line(point(-500,177,i),point(500,177,i),'#c0e4dd14')}
 ctx.restore()
 ctx.save();ctx.translate(...point(41,175,3));ctx.scale(1,.065);const shadow=ctx.createRadialGradient(0,0,0,0,0,158*S);shadow.addColorStop(0,'#060e12ae');shadow.addColorStop(1,'#060e1200');ctx.fillStyle=shadow;ctx.fillRect(-160*S,-160*S,320*S,320*S);ctx.restore()
 for(const j of [2,88,168])bar(-83,j,-8,253,4,3,'#98a5a5','#59646a','#e0e7e3')
 for(const i of [157,94,72,9,-13,-76]){
 bar(i-2.8,0,-5,5.6,173,5,'#b1baba','#68767d','#eaf0f2')
 bar(i-1.6,0,0,1,173,.35,'#e7e9e5','#636d6d','#cfdfde')
 }
 if(step===5)panel(87+18*(1-finish),0,29*(1-finish))
 const anchors=[]
 for(const u of [8,71])for(const v of [22,86,150]){
 const a=point(1+u,v,0),b=point(x+u,y+172-(172-v)*Math.cos(tilt),z+(172-v)*Math.sin(tilt))
 anchors.push([a,b])
 if(step<=2&&gap>1){line(a,b,'#ffcb80',1.7,true);ring(a,4)}
 }
 ctx.save();if(step===0)ctx.globalAlpha=.57;panel(x,y,z,tilt);ctx.restore()
 panel(-85,0,0)
 if(step===0||step===2){
 for(const [a,b] of anchors){
 if(step===0||t<.59){ctx.fillStyle='#ffb263';ctx.beginPath();ctx.arc(...b,4,0,7);ctx.fill();ring(b,7+2*Math.sin(t*9))}
 else if(t<.86)ring(b,5+ease(.59,.86)*20,1-ease(.59,.86))
 }
 if(step===2&&t<.56)arrow(point(41,80,z+34),point(41,80,z+6))
 }
 if(step===3){
 const idx=Math.min(2,Math.floor(t*3)),p=t*3-idx,hit=Math.pow(Math.sin(p*Math.PI),5)
 const yy=[29,84,139][idx],xx=15
 bar(xx-8,yy-10,5,16,20,2,'#a092ac','#78718c','#d8cddb')
 const hz=7+21*(1-hit)
 bar(xx-1.6,yy,hz+4,3.2,25,3,'#c18b56','#966134','#f8dfad')
 bar(xx-6,yy-5,hz,12,10,13,'#283636','#1c2427','#516163')
 if(p>.44&&p<.78)ring(point(xx,yy,6),12+45*(p-.44),(.78-p)/.34)
 }
 if(step===4){
 let c=point(42+x,83+y,z+6)
 let sec=t*23
 const depth=manual?Math.abs(dz)>0:sec>=17
 const sign=sec<3||sec>=9&&sec<17||sec>=20?-1:1
 if(!manual&&sec<22.7){
  if(depth)arrow(point(x+42,65,z+26),point(x+42,65,z+26+sign*22))
  else arrow(c,[c[0]+sign*56,c[1]])
 }
 line(point(-82,-4,5),point(90,-4,5),'#ffb05b',2,true)
 line(point(x,-4,z+5),point(x+84,-4,z+5),'#fffffb',3)
 $('tip').textContent=L('方向示意','Simulation')+'  /  '+(manual?L('拖动板面或点击方向','Drag or tap arrows'):sec<3?L('向左','Left'):sec<9?L('向右','Right'):sec<17?L('合缝','Close gap'):sec<20?L('向前','Out'):sec<22.7?L('向后','In'):L('齐平','Flush'))
 return
 }
 const tips=[L('亮点表示预装金属卡扣','Dots mark built-in clips'),L('扶正后，对准轨道','Align with rails'),t<.56?L('正向推压','Press in'):L('卡扣已扣合','Clips engaged'),L('分处拍紧','Tap each area'),L('拖动板块微调','Drag to align'),L('查看三板拼缝','Inspect both joints')]
 $('tip').textContent=tips[step]

}
