// Printed from the same survey as the world. At street level we render
// vector roads on top, so the little lane beside a shop never disappears.
import {backing} from './press/bleed.js'
import {banks,crossing} from './press/straits.js'
import {pines} from './press/pines.js'
import {avenues,roofAt} from './press/birdseye.js'
import {grounds,pigment} from './press/grounds.js'
import {polar,rng,clamp} from './shore.js'
import {line,aliases,icon} from './glyph.js'
import {$,write,markup,escape,distance,palette,target,addresses} from './guide.js'
import {cuts,dusk,reflection,folds,compass,marginalia} from './press/edition.js'
import {seasons as circles} from './embers/rings.js'
import {offshore} from './lake/channel.js'
import {pencil,shallows} from './controls/pencil.js'
const {sin,cos,PI,hypot,abs,round,floor,min,max}=Math
const spruce='#0f4340',cream='#fff3d7',deep='#133834',ink='#635946',gold='#ffc53f',red='#b23931',water='#74b7bc'
const tau=PI*2,square=1480,half=square/2
const districts=[
 ['North Head',118,-491],['The Shield',-260,-328],['North Campus',-12,-193],['West Field',-295,-50],['The Fens',316,-60],
 ['Jubilee Quad',1,-45],['Cedar Village',-144,116],['Pencil Hill',29,95],['The Switchbacks',337,286],['Pommes Point',-233,302],['Tuck Harbour',62,280]
]
const bold=['nest','bell','stars','loonlight','ferry','pavilion','lighthouse','glass','arena','mill','wool','fm','pond','hut','climber','boats','foul','mugs','kite','prints','first','archives','stage','union']
const favourites=['bell','nest','mugs','slope','clover','chalk','loonlight','boats','archives','arena','pavilion','stars','glass','foul','lighthouse','stage','fm']
function circle(c,x,z,r,color,out,width=1){
 c.beginPath();c.arc(x,z,r,0,tau);c.fillStyle=color;c.fill()
 if(out){c.strokeStyle=out;c.lineWidth=width;c.stroke()}
}
const art={}
function symbol(c,id,x,y,r,color=cream){
 c.save();c.translate(x-r,y-r);c.scale(r/12,r/12)
 c.lineWidth=2.33;c.strokeStyle=color;c.lineJoin=c.lineCap='round'
 let path=art[id]
 if(typeof Path2D!=='undefined'){
   if(!path)path=art[id]=new Path2D(line[id]||line[aliases[id]]||line.stars)
   c.stroke(path)
 }else{
  c.fillStyle=color;c.font='18px serif';c.textAlign='center';c.fillText(id.charAt(0).toUpperCase(),12,18)
 }
 c.restore()
}
function arrow(c,x,y,q,r){
 c.save();c.translate(x,y);c.rotate(q)
 c.strokeStyle=cream;c.lineWidth=2.75;c.fillStyle=red;c.lineJoin='round'
 c.beginPath();c.moveTo(0,-r*1.15);c.lineTo(r*.77,r);c.lineTo(0,r*.64);c.lineTo(-r*.77,r);c.closePath()
 c.shadowColor='#17393f9e';c.shadowBlur=5;c.stroke();c.fill();c.restore()
}
function shape(c,b,color,x=0,z=0,stroke,width=.5){
 c.save();c.translate(b.x+x,b.z+z);c.rotate(-b.rot||0)
 c.fillStyle=color;c.fillRect(-b.w/2,-b.d/2,b.w,b.d)
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.strokeRect(-b.w/2,-b.d/2,b.w,b.d)}
 c.restore()
}
function strokeWay(c,r,color,w){
 c.lineWidth=w;c.strokeStyle=color;c.beginPath()
 for(const [x,y] of r.points)c.lineTo(x,y)
 c.stroke()
}
export function survey(w,n,grove){
 const chart=document.createElement('canvas')
 chart.width=chart.height=n
 const c=chart.getContext('2d'),R=rng(1973)
 c.scale(n/square,n/square);c.translate(half,half)
 c.lineJoin=c.lineCap='round'
 c.fillStyle=water;c.fillRect(-half,-half,square,square)
 c.strokeStyle='#c9e4d6a8';c.lineWidth=1.6
 c.beginPath()
 for(let i=0;i<990;i++){
  const x=R()*square-half,z=R()*square-half
  if(hypot(x,z)<300)continue
  c.moveTo(x,z)
  for(let j=1;j<=1+R()*3;j++)c.quadraticCurveTo(x+10*j-5,z+3,x+10*j,z)
 }
 c.stroke()
 cuts(c)
 function coast(f){
  c.beginPath()
  for(let a=0;a<tau;a+=.006)c.lineTo(...polar(a,f))
  c.closePath()
 }
 for(let k=3;k;k--){
  coast(-k*12)
  c.fillStyle=['','#b6dccc','#9ad0cd','#85c2c5'][k];c.fill()
  c.lineWidth=1.5;c.strokeStyle='#d4ebd6';c.stroke()
 }
 coast(0);c.fillStyle='#edddae';c.fill();c.strokeStyle='#487c73';c.stroke()
 coast(6);c.fillStyle='#b2c98a';c.fill();c.save();c.clip()
 const {row,step,samples}=w.grid
 // Terrain contours from the physical heightfield, engraved in five-metre intervals.
 const t=document.createElement('canvas')
 t.width=t.height=row
 const d=t.getContext('2d'),pixels=d.createImageData(row,row)
 for(let x=0;x<row*row;x++){
   const y=samples[x]
   if(y<=2.4)continue
   const shadow=(y-samples[x+row])*16+(y-samples[x+1])*7
   const band=(floor(y/4)!==floor(samples[x+1]/4)||floor(y/4)!==floor(samples[x+row]/4))?19:0
   const light=round(clamp(shadow*2+R()*12-6,-34,24))-band,i=x*4
   pixels.data[i]=175+light+floor(y/8)*4
   pixels.data[i+1]=201+light-floor(y/9)
   pixels.data[i+2]=138+light+floor(y/9)*2
   pixels.data[i+3]=230
 }
 d.putImageData(pixels,0,0)
 c.drawImage(t,-w.grid.half,-w.grid.half,row*step,row*step)
 // Tiny printed forests. Leave breathing space for every little footpath.
 if(!pines(c,grove,'autumn'))for(let j=0;j<790;j++){
   const x=R()*1120-560,z=R()*1140-570
   if(R()>.26&&abs(x)<130&&abs(z)<230)continue
   const b=R()*.5+.6
   const fir=R()>.48
   c.fillStyle=fir?'#3e806291':R()>.5?'#cf883bad':'#669856ad'
   for(let k=0;k<4;k++){
     const u=x+R()*25,v=z+R()*15,s=b*(R()*.5+.75)
     c.beginPath()
     if(fir){c.moveTo(u,v-12*s);c.lineTo(u-4.3*s,v);c.lineTo(u+4.3*s,v)}
     else c.arc(u,v-4*s,4*s,0,tau)
     c.fill();c.fillRect(u-.6*s,v-2,1.3*s,4*s)
   }
 }
 c.restore()
 for(const b of w.patches){
   const tone={stone:'#e0c697',asphalt:'#ccb788',dirt:'#deb46e'}[b.surface]
   if(tone&&b.id!=='diamond')shape(c,b,tone)
 }
 pigment(c,w)
 banks(c,w,0,0,1000)
 for(const r of w.paths)strokeWay(c,r,'#56664d83',r.width+1.8)
 for(const r of w.paths)strokeWay(c,r,r.surface==='dirt'?'#ffdd9d':cream,r.width)
 for(const b of w.buildings){
   shape(c,b,'#5d604690',1.2,2.4)
   shape(c,b,b.colour||'#b85b41',0,0,cream,1.05)
 }
 return chart
}
function streets(c,w,x,z,dx,dz,k){
 c.lineJoin=c.lineCap='round'
 for(const [stroke,way] of [[1,1],[0,0]])for(const r of w.paths){
  if(!r.extent){
    const xs=r.points.map(q=>q[0]),zs=r.points.map(q=>q[1])
    r.extent=[min(...xs),min(...zs),max(...xs),max(...zs)]
  }
  const a=r.extent
  if(a[0]>x+dx+9||a[1]>z+dz+9||a[2]<x-dx-9||a[3]<z-dz-9)continue
  strokeWay(c,r,stroke?'#9d996f':r.surface==='dirt'?'#ffe0aa':cream,r.width+(way?max(.5,k):0))
 }
 for(const b of w.buildings){
  if(abs(b.x-x)>dx+36||abs(b.z-z)>dz+36)continue
  shape(c,b,'#67573c70',.7,1.4)
  shape(c,b,b.colour||'#b15b46',0,0,'#fff2d3',.58)
  for(const d of b.portals||[])circle(c,d.x,d.z,.95,cream)
 }
}
function plate(c,g,k,x,z,W,H,rooms){
 const dx=W/k*.512,dz=H/k*.548,span=max(dx,dz)
 if(k>1.12){
   banks(c,g.world,x,z,span,k)
   grounds(c,g.world,k,x,z,span,g,dx,dz)
   pines(c,g.grove,g.season?.key||'autumn',x,z,dz,dx)
   streets(c,g.world,x,z,dx,dz,.719/k)
 }
 const late=1-(g.light??1)
 dusk(c,g,k,x,z,W,H,late)
 if(k>.7)crossing(c,g,x,z,span,k)
 avenues(c,g.world,k,x,z,dx,rooms,g.hour,late,dz)
 reflection(c,g,k,x,z,dx,dz,late)
 folds(c,k,x,z,W,H)
}
function route(c,pts,scale){
 if(pts?.length>1){
  c.lineCap=c.lineJoin='round'
  c.strokeStyle=red;c.lineWidth=3.35/scale
  c.setLineDash([1.4/scale,6.8/scale]);c.beginPath()
  for(const [x,z] of pts)c.lineTo(x,z)
  c.stroke();c.setLineDash([])
 }
}
// A cutaway made from the same collision survey used by foot traffic.
// The emblems appear when you visit. Farther out the island map keeps
// its original roof silhouettes and simple place names.
const drafts=[new WeakMap(),new WeakMap()]
function levelSurvey(w,b,upper=false){
 const plans=drafts[+upper],y=upper?b.loft.y:b.y
 let room=plans.get(b)
 if(room)return room
 const fittings=[],walls=[]
 for(const q of w.shapes){
    if(q.hidden||q.tag==='ceiling'||q.top<=y+.17||q.bottom>y+1.54)continue
    if(w.outline(b,q.x,q.z)>.46)continue
    const wall=q.tag==='wall'
    if(!wall&&w.outline(b,q.x,q.z)>-.2)continue
    if(!wall&&(q.r<.13||!q.r&&(q.w+q.d)<.29))continue
    const item={x:q.x,z:q.z,r:q.r,rot:Math.atan2(q.s,q.c),w:q.w*2,d:q.d*2}
    if(wall)walls.push(item)
    else fittings.push(item)
 }
 const inside=(b.stations||[]).filter(s=>!!s.upstairs===upper).map(s=>({
    x:s.x,z:s.z,id:'desk.'+s.id,type:'desk',skill:s.skill,area:b.name,name:s.name||s.label,glyph:s.icon||'stars',
    building:b.id,upstairs:upper,info:b.name+(upper?' · Upstairs':''),y,dest:{x:s.x,z:s.z,y,upstairs:upper,yaw:s.target?Math.atan2(s.target.x-s.x,s.z-s.target.z):s.yaw||0}
 }))
 if(b.id==='finch'){
   const pin=(u,v,key,name,glyph,skill,yaw,du=0,dv=0)=>inside.push({
     x:b.x+u,z:b.z+v,id:key,type:'desk',skill,name,glyph,info:'My room · Finch House',
     dest:{x:b.x+u+du,z:b.z+v+dv,yaw}
   })
   pin(11,-.424,'shelf','Keepsakes','trophy','sky',PI,0,-1.45)
   pin(7.58,-6,'records','Browse records','disc','music',-PI/2,1.04)
   pin(14.12,-3.35,'print','Frame a photo','camera','photo',PI/2,-1.22)
   pin(10.86,-7.4,'bed','Daydream','moon','hike',0,0,1.34)
 }
 room={walls,fittings,inside};plans.set(b,room)
 return room
}
function cutaway(c,w,b,upper=false){
 const plan=levelSurvey(w,b,upper)
 shape(c,b,'#ffe8bc',0,0,spruce,.37)
 c.save()
 c.translate(b.x,b.z);c.rotate(-b.rot)
 c.strokeStyle='#a45b2f36';c.lineWidth=.056;c.beginPath()
 for(let i=-b.d/2+1.36;i<b.d/2;i+=1.36){
    c.moveTo(-b.w/2,i);c.lineTo(b.w/2,i)
 }
 c.stroke()
 c.restore()
 for(const q of plan.fittings){
    if(q.r)circle(c,q.x,q.z,q.r,'#bf926a')
    else shape(c,q,'#c59e71',0,0,'#8f714d',.102)
 }
 for(const q of plan.walls)shape(c,q,spruce,0,0,spruce,.17)
 if(b.loft){
    c.save()
    c.translate(b.x,b.z);c.rotate(-b.rot)
    if(upper){
      c.fillStyle='#76513266'
      for(const [left,right,top,bottom] of b.loft.wells)c.fillRect(left,top,right-left,bottom-top)
    }
    for(const s of b.loft.stairs){
      c.fillStyle='#ffdaa4';c.fillRect(s.x-s.w*.5,s.z,s.w,s.length)
      c.beginPath()
      for(let i=0;i<=14;i++){
        const v=s.z+s.length*i/14
        c.moveTo(s.x-s.w*.5,v);c.lineTo(s.x+s.w*.5,v)
      }
      c.strokeStyle='#a7794d';c.lineWidth=.09;c.stroke()
    }
    c.restore()
 }
 if(upper)return plan.inside
 // The gold pegs bracket every opening. Pale paths cross the sill.
 for(const d of b.portals||[]){
   c.save()
   c.translate(d.x,d.z);c.rotate(d.yaw)
   c.fillStyle=cream;c.fillRect(-d.width*.5,-.96,d.width,1.92)
   c.strokeStyle='#c5882544';c.lineWidth=.18;c.beginPath()
   for(const z of [.41,.82]){c.moveTo(-d.width*.5,z);c.lineTo(d.width*.5,z)}
   c.stroke()
   for(const s of [-1,1])circle(c,s*d.width*.5,0,.299,gold,spruce,.151)
   c.restore()
 }
 return plan.inside
}

// Keep the chosen pin in the little patch of paper still showing on a
// sideways phone. Usually it needn't move at all. If covered, the nearest
// clear point is on an edge or at the crossing of two sticker edges.
export function clearPin(W,H,u,v,stickers){
 const pad=24
 const masks=stickers.filter(o=>o.offsetWidth&&o.offsetHeight).map(o=>({
   l:o.offsetLeft-pad,r:o.offsetLeft+o.offsetWidth+pad,
   t:o.offsetTop-pad,b:o.offsetTop+o.offsetHeight+pad
 }))
 let best=Infinity,x=u,y=v
 const rows=[clamp(v,pad,H-pad),...masks.flatMap(q=>[q.t,q.b])]
 for(const a of [clamp(u,pad,W-pad),...masks.flatMap(q=>[q.l,q.r])]){
  if(a<pad||a>W-pad)continue
  for(const b of rows){
   if(b<pad||b>H-pad||masks.some(q=>q.l<a&&a<q.r&&q.t<b&&b<q.b))continue
   const d=(a-u)**2+(b-v)**2
   if(d<best){best=d;x=a;y=b}
  }
 }
 return {x,y}
}

// The field guide opens at island scale. Pinch anywhere, use the wheel,
// or hit a place name. No destination is armed by a solitary map tap.
export function paper(g,resume){
 const guide=addresses(g.world)
 const {records,ids}=guide
 function extra(a){
   a.index=[a.name,a.area,a.info,a.skill,a.keywords].join(' ').toLowerCase()
   records.push(a);ids.set(a.id,a)
 }
 if(g.loonlight){
   const o=g.loonlight.bell
   extra({...o,area:'Tuck Harbour',info:'Lantern flight · 9 pm',glyph:'stars',type:'spot',skill:'sky',keywords:'lantern society hand bell light ride pilot night festival',
    dest:{x:o.x+.84,z:o.z-1.73,yaw:3.03}})
 }
 for(const r of g.race?.starts||[]){
   const original=ids.get(r.id)
   if(original){
     original.info=r.info||original.info
     original.index+=' '+[r.name,r.info,r.keywords].join(' ')
   }else extra({...r,area:g.world.district(r.x,r.z),type:'spot',dest:r})
 }
 const lobby=g.world.byId.get('bell')
 const lever=lobby?.stations?.find(s=>s.kind==='lift')
 if(lever)extra({...lever,id:'jubileeLift',name:'Tower lift',area:lobby.name,glyph:'bell',type:'desk',skill:'music',info:'Any four pins to ring',building:'bell',
    indexOnly:true,keywords:'elevator clock belfry bell four pins',dest:{...lever,yaw:PI/2}})
 for(const [key,s] of Object.entries(circles)){
   const id='embers-'+key
   const dest={x:s.x-sin(s.yaw)*2.75,z:s.z+cos(s.yaw)*2.75,yaw:s.yaw}
   extra({id,x:s.x,z:s.z,name:s.name,area:g.world.district(s.x,s.z),glyph:'campfire',type:'spot',skill:'kitchen',
     info:s.flavour+' · '+s.clock+' pm',keywords:'campfire bonfire picnic camp fire marshmallow s’more smore club toast sing folk music dusk night hot cocoa',
     enabled:()=>g.embers?.site?.id===id,dest})
 }
 if(g.skating?.site){
   const site=g.skating.site
   extra({...site,area:'The Shield',glyph:'skate',type:'spot',skill:'sport',info:'Skate on the frozen pond',
     enabled:()=>g.season.key==='winter',keywords:'skating skate rink winter ice figure stars constellation night',dest:site})
 }
 if(g.migration?.site){
   const site=g.migration.site
   extra({...site,area:'East Meadow',glyph:'monarch',type:'spot',skill:'wild',info:'Wildflowers & kites',
     keywords:'field meadow spring garden kite summer flight silk glider butterfly monarch milkweed club',dest:site})
 }
 if(g.orbit?.site){
   const site=g.orbit.site
   extra({...site,area:'The Fens',glyph:'stars',type:'spot',skill:'sky',info:'Sandwich Orbit Society',
     keywords:'rocket ship club astronomy flight soar fly launch lunch',dest:site})
 }
 if(g.sport?.mascot?.home){
   const dog=g.sport.mascot.home
   extra({...dog,id:'gordie',name:'Gordie',area:'West Field',info:'Play fetch',glyph:'disc',type:'spot',skill:'sport',
     enabled:()=>g.profile.xp.sport>=50,keywords:'dog retriever fetch disc catch rosette puppy',
     dest:{x:dog.x+1.3,z:dog.z+.7,yaw:-1.37}})
 }
 if(g.nest){
   const home=g.nest.home
   const finch=ids.get('finch')
   const room=g.world.byId?.get('finch')
   if(room&&g.homeRecords){
      const turntable=levelSurvey(g.world,room).inside.find(q=>q.id==='records')
      if(turntable)extra({...turntable,building:room.id,area:room.name,
         keywords:'waltz gramophone play records turntable finch house room vinyl music lp',indexOnly:true})
   }
   if(finch)finch.index+=' home dorm residence your room sleep bedroom'
   extra({...home,area:'Finch House',info:'Home · Keepsakes',glyph:'home',type:'spot',skill:'social',
      keywords:'finch bedroom nap rest gramophone private lodging residence keepsakes dorm room bed reading postcards',dest:home})
 }
 if(g.golden)extra({...g.golden.s,area:'Jubilee Quad',info:'Borrow an umbrella',type:'spot',skill:'social',keywords:'Union rain',
   glyph:'umbrella',dest:{x:g.golden.s.x+1.66,z:g.golden.s.z-.45,yaw:-1.71}})
 for(const b of g.world.buildings)if(b.loft){
    for(const s of levelSurvey(g.world,b,true).inside)if(s.glyph!=='seat'){
      extra({...s,keywords:'upstairs upper floor '+(s.id.endsWith('draught')?'maps map cartography drafting drawing':''),indexOnly:true})
    }
 }
 for(const a of g.shield?.marks||[])extra({...a})
 for(const a of g.lake?.docks?.marks||[])extra({...a,area:g.world.district(a.x,a.z),glyph:'paddle',type:'spot',skill:'paddle',
   keywords:'launch pier paddle canoe ferry landing water lake slip',dest:a})
 for(const a of g.glider?.airmail||[]){
   extra({...a,id:'air-'+a.id,type:'roof',airmail:true,glyph:'letter',area:'Campus airmail',info:'Glide to the roof',skill:'jump',keywords:'airmail glider terrace rooftop letter '+a.mark})
 }
 for(let n=0;n<(g.deep?.buoys.length||0);n++){
   if(n===1)continue
   const q=g.deep.buoys[n],garden=g.deep.gardens[n-2]
   const yaw=n?Math.atan2(garden.x-q.x,q.z-garden.z):Math.PI
   const u=n?3.7:17.5
   extra({id:'dive-'+(garden?.id||'postscript'),name:garden?.name||'S.S. Postscript',x:q.x,z:q.z,glyph:n?'wave':'bell',
     area:'Lake Superior',type:'spot',skill:n?'photo':'hike',info:n?'Dive and photograph':'Dive for the ship’s bell',
     keywords:'deep underwater wreck dive diving club buoy swim fish sturgeon spring '+(n?'garden camera geology':'mail lost letter post steamer'),
     stamp:n?'photo.'+garden.id:'deep.mail',
     dest:{x:q.x-Math.sin(yaw)*u,z:q.z+Math.cos(yaw)*u,yaw,pitch:-.096,offshore:true}})
 }
 const backingPlate=backing(draw)
 const chart=g.surveySheet??=survey(g.world,g.touch?1408:1856,g.grove)
 // The map glass and the folding prop use one survey. A hand-picked
 // destination takes the exact impression left on the map at the pause.
 g.mapInk=(ink,width,height,mark)=>{
   const p=g.player
   const {x:a,z:b}=mark
   const crop=mark.fromMap&&el.width&&el.height
   ink.save()
   ink.beginPath();ink.rect(17,17,width-34,height-34);ink.clip()
   ink.fillStyle=water;ink.fillRect(0,0,width,height)
   if(crop){
      const mag=max((width-34)/el.width,(height-34)/el.height)
      const rw=el.width*mag,rh=el.height*mag
      const sx=clamp(width/2-X(a)*r*mag,width-rw-17,17)
      const sz=clamp(height/2-Y(b)*r*mag,height-rh-17,17)
      ink.drawImage(c.canvas,sx,sz,rw,rh)
   }else{
      const x=(a+p.x)*.5,z=(b+p.z)*.5
      const k=min(6.25,(width-185)/max(1,abs(a-p.x)),(height-224)/max(1,abs(b-p.z)))
      const u=width*.5,v=height*.46
      ink.save()
      ink.translate(u,v);ink.scale(k,k);ink.translate(-x,-z)
      ink.drawImage(chart,-half,-half,square,square)
      plate(ink,g,k,x,z,width,height)
      g.wren?.under?.(ink,k)
      g.footprints?.ink(ink,k)
      route(ink,mark.points||[[p.x,p.z],[a,b]],k)
      ink.restore()
      const gx=u+k*(a-x),gz=v+k*(b-z)
      circle(ink,gx,gz,26,red,cream,4);symbol(ink,'pin',gx,gz,16)
      arrow(ink,u+k*(p.x-x),v+k*(p.z-z),g.view.yaw,17)
   }
   ink.restore()
 }
 const el=$('paperMap'),c=el.getContext('2d'),frame=$('mapPage')
 const results=$('results'),details=$('pinDetails'),field=$('query')
 const foldName=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[-·]/g,' ')
 for(const item of records)item.index=foldName(item.index)
 const pops=records.filter(o=>!o.indexOnly).sort((a,b)=>(bold.indexOf(a.id)+1||500)-(bold.indexOf(b.id)+1||500))
 let W=0,H=0,r=1,z=0,x=0,k=1,a=0,last=null,picked=null,hits=[],drag=null,started=false
 let exposed=null
 let pending,dirty=false,watchPin=false
 let controller=false,aim=false,wide=false,blocked=null,previous=null,directory=null,bookmark=null
 const fingers=new Map()
 const X=u=>Math.round(W*.5+(u-x)*k),Y=v=>Math.round(H*.5+(v-z)*k)
 function centre(){
   if(W>=220&&H>=205)return {x:W/2,y:H/2}
   return clearPin(W,H,W/2,H/2,[$('find'),$('zoom'),$('putAway')])
 }
 function bounds(){
   // A controller has a fixed drawing point. Every inlet must be
   // reachable with the whole island still visible on a wide screen.
   if(controller||wide){x=clamp(x,-half,half);z=clamp(z,-half,half);return}
   const dx=half-min(.26*W/k,half),dz=half-min(.26*H/k,half)
   x=clamp(x,-dx,dx);z=clamp(z,-dz,dz)
 }
 function render(){
   if(frame.hidden||W===0||H===0)return
   const away=$('putAway')
   away.hidden=!!picked||!g.nav||!!g.nav.racing||!results.hidden
   if(!away.hidden){
     markup(away,icon('plane')+'<span>'+escape(g.nav.name)+'</span>'+icon('stop'))
     away.onclick=()=>{g.navigate(null);draw();g.sound('page')}
   }
   bounds()
   c.setTransform(r,0,0,r,0,0)
   c.fillStyle=water;c.fillRect(0,0,W,H)
   c.imageSmoothingEnabled=true
   const offX=W*.5-x*k,offZ=H*.5-z*k
   c.save()
   c.translate(offX,offZ);c.scale(k,k)
   const show=k>=5.65&&!g.glider?.flying&&!g.loonlight?.riding&&!picked?.airmail
   const desks=[],rooms=show?new Set():null,floors=show?new Set():null
   if(rooms){
     const here=g.world.indoor(g.player.x,g.player.z)
     const heading=g.nav&&g.world.indoor(g.nav.x,g.nav.z)
     for(const b of g.world.buildings){
       if(!b.stations?.length||!g.profile.discovered[b.id])continue
       rooms.add(b.id)
       const target=picked?.building===b.id?picked:heading===b?g.nav:null
       const upper=!!b.loft&&(target?!!target.upstairs:here===b&&g.player.y>b.loft.y-.65)
       if(upper)floors.add(b.id)
       if(abs(b.x-x)<=W/(2*k)+42&&abs(b.z-z)<=H/(2*k)+42){
         desks.push(...levelSurvey(g.world,b,upper).inside)
       }
     }
   }
   function paint(ctx,cx,cz,scale,w,h){
     // Only expose the visible part of the ground sheet on large displays.
     const p=chart.width/square,dx=w*.51/scale+2,dz=h*.51/scale+2
     const l=max(-half,cx-dx),r=min(half,cx+dx),t=max(-half,cz-dz),b=min(half,cz+dz)
     if(l<r&&t<b)ctx.drawImage(chart,(l+half)*p,(t+half)*p,(r-l)*p,(b-t)*p,l,t,r-l,b-t)
     plate(ctx,g,scale,cx,cz,w,h,rooms)
     g.wren?.under?.(ctx,scale)
     g.footprints?.ink(ctx,scale)
     if(rooms)for(const b of g.world.buildings){
        if(rooms.has(b.id)&&abs(b.x-cx)<=w/(2*scale)+42&&abs(b.z-cz)<=h/(2*scale)+42)
           cutaway(ctx,g.world,b,floors.has(b.id))
     }
   }
   backingPlate.blit(c,paint,x,z,k,r,W,H,rooms?'open-'+[...floors].join(','):'closed')
   exposed=rooms
   const nav=g.nav
   route(c,nav?.points||nav&&[[g.player.x,g.player.z],[nav.x,nav.z]],k)
   c.restore()
   c.textBaseline='middle';c.textAlign='center';c.lineJoin=c.lineCap='round'
   const scaleShown=!picked&&W>325&&(away.hidden||W>674)
   // Typeset after the pins. Keep the lettering on its own patch of the
   // island, even when a narrow sheet needs two lines around a stamp.
   function names(){
     if(k>=1.25)return
     const taken=[]
     function block(u,v,w,h=w){taken.push({u,v,w,h})}
     block(px,py,16)
     for(const h of hits){
       if(h.w)block(h.u,h.v,h.w+4,10)
       else block(h.u,h.v,size+(h.o===picked||h.o.id===nav?.id?7:4))
     }
     if(scaleShown)block(67,H-20,66,20)
     if(W>350&&H>300)block(W-32,36,21,28)
     for(const el of [$('find'),$('zoom'),away,details,results]){
       if(el.hidden||!el.offsetWidth)continue
       const w=el.offsetWidth/2,h=el.offsetHeight/2
       block(el.offsetLeft+(el===away&&W>368?0:w),el.offsetTop+h,w+4,h+4)
     }
     if(aim&&!picked&&results.hidden){
       const {x:u,y:v}=centre(),o=point(u,v,true)
       const h=o&&hits.find(h=>!h.w&&h.o===o)
       const a=h?.u??u,b=h?.v??v
       block(a,b,30)
       if(o&&o.id!=='point'&&!hits.some(h=>h.w&&h.o===o)){
         c.font='600 15px Barlow,sans-serif'
         const w=min(W-24,c.measureText(o.name).width)/2
         block(clamp(a,w+12,W-w-12),b+(h?size+19:24),w+10,14)
       }
     }else if(blocked)block(X(blocked.x),Y(blocked.z),15)
     function free(u,v,w,h){
       if(u-w<2||v-h<2||u+w>W-2||v+h>H-2)return false
       return !taken.some(b=>abs(u-b.u)<w+b.w&&abs(v-b.v)<h+b.h)
     }
     const area=(u,v)=>g.world.district(x+(u-W/2)/k,z+(v-H/2)/k)
     const lake='Lake Superior'
     if(k<.95){
       c.fillStyle='#235a59df';c.font='11px Graduate,serif'
       c.lineWidth=3;c.strokeStyle='#fff3d5cb'
       function caption(label,lines,x,z){
         const w=5+max(...lines.map(s=>c.measureText(s).width))/2,h=lines.length*6+2
         // Slide to the nearest clear edge of a stamp, another place
         // name or the paper itself. Keep the ink on whole pixels.
         const cols=[x,Math.ceil(w)+3,W-Math.ceil(w)-3],rows=[z,h+3,H-h-3]
         const reach=min(36,6+145*k)
         for(const b of taken){
           if(abs(x-b.u)>w+b.w+reach||abs(z-b.v)>h+b.h+reach)continue
           cols.push(floor(b.u-b.w-w),Math.ceil(b.u+b.w+w))
           rows.push(floor(b.v-b.h-h),Math.ceil(b.v+b.h+h))
         }
         let best=reach*reach,a,b
         for(const u of cols)for(const v of rows){
           const d=(u-x)**2+(v-z)**2
           if(d>=best||!free(u,v,w,h))continue
           // On a phone even a small offset can put us in another district.
           const here=area(u,v)
           if(here!==label&&!(label==='Tuck Harbour'&&here===lake&&v>z))continue
           best=d;a=u;b=v
         }
         if(a==null)return false
         block(a,b,w,h)
         for(let i=0;i<lines.length;i++){
           const y=b+(i-(lines.length-1)/2)*12
           c.strokeText(lines[i],a,y);c.fillText(lines[i],a,y)
         }
         return true
       }
       for(const [label,x,z] of districts){
         if(k<.5&&(label==='North Campus'||label==='Cedar Village'||label==='Pencil Hill'))continue
         const s=label.toUpperCase(),u=X(x),v=Y(z)
         if(u<0||u>W||v<0||v>H)continue
         if(!caption(label,[s],u,v)&&!s.startsWith('THE '))caption(label,s.split(' '),u,v)
       }
     }
     c.font=W<380?'18px Yellowtail,cursive':'22px Yellowtail,cursive';c.fillStyle=g.light<.5?'#c4ead5bb':'#27656fa8'
     const w=c.measureText(lake).width/2+4
     for(const [x,z] of [[-518,515],[545,-436]]){
       const u=clamp(X(x),w+3,W-w-3)
       if(abs(u-X(x))>min(27,120*k))continue
       for(const dy of [0,24,44]){
         const v=Y(z)+(z<0?-dy:dy)
         if(free(u,v,w,15)&&area(u,v)===lake&&area(u+w-6,v)===lake&&area(u-w+6,v)===lake){block(u,v,w,15);c.fillText(lake,u,v);break}
       }
     }
   }
   const boxes=[],dots=[],labels=[]
   hits=[]
   const p=g.player
   const px=X(p.x),py=Y(p.z)
   const size=clamp(10.5+k*1.48,11,15.5)
   const iconMargin=(u,v,d)=>u<d+1||v<d+1||u>W-d-1||v>H-d-1||
    W>350&&H>300&&u>W-55-d&&v<64+d||scaleShown&&v>H-40-d&&u<129+d
   function print(o,u,v,active){
     const found=g.profile.discovered[o.id]||g.profile.seated[o.id]||g.profile.stamps[o.stamp]
     const tone=active?red:palette[o.skill]||spruce
     const big=active||bold.includes(o.id)
     const d=active?size+4:big?size+1:o.type==='venue'&&k>=1.5?size-2.43:size-.8
     circle(c,u,v+1,d+1,'#7248397a')
     circle(c,u,v,d,active?tone:found?cream:tone,active?cream:found?tone:cream,active?3:2)
     symbol(c,o.glyph||'pin',u,v,d*.76,!active&&found?tone:cream)
     if(found)circle(c,u+d*.72,v+d*.68,3.3,gold,spruce,1.5)
     hits.push({o,u,v})
     if(!active&&k<1.5||k<2&&!big)return
     labels.push({o,u,v,d,active})
   }
   function label({o,u,v,d,active}){
     c.font='600 14.5px Barlow,sans-serif'
     const w=c.measureText(o.name).width,l=u-w*.5
     if(l<4||l+w>W-4)return
     const y=[v+d+11,v-d-12].find(y=>{
       if(y+12>H||y<13||y>H-48&&l<129||y>H-146&&l+w>W-66||y<75&&l+w>W-58)return false
       if(dots.some(([x,z,q])=>(x!==u||z!==v)&&(q||size+1)+11>abs(z-y)&&x>l-(q||size+1)-4&&x<l+w+(q||size+1)+4))return false
       return !boxes.some(b=>l<b.r&&l+w>b.l&&abs(b.y-y)<19)
     })
     if(y===undefined)return
     boxes.push({l:l-5,r:l+w+5,y})
     c.lineWidth=3.5;c.strokeStyle=cream;c.fillStyle=deep;c.strokeText(o.name,u,y);c.fillText(o.name,u,y)
     hits.push({u,v:y,w:w*.5,o})
   }
   const flight=!!(g.glider?.flying||picked?.airmail||nav?.airmail)
   const stack=flight?[...pops.filter(o=>o.airmail),...pops.filter(o=>!o.airmail)]:pops
   for(const o of desks.length?[...desks,...stack]:stack){
    if(o.type!=='desk'&&rooms&&(rooms.has(o.id)||o.id==='nest'&&rooms.has('finch')))continue
    if(o.airmail&&!flight||o.enabled&&!o.enabled())continue
    if(picked?.id===o.id||nav?.id===o.id)continue
    // Keep the clock, the light and the dome clear of the venue seals.
    const tower=['bell','lighthouse','stars','astro'].includes(o.id)
    const b=tower&&k>1?g.world.byId.get(o.id):null
    const u=X(b?b.x+min(13,b.w*.319):o.x),v=Y(b?b.z+.18*b.d:o.z)
    if(iconMargin(u,v,size+1))continue
    // Let the drawings carry the middle scales. You can still tap a
    // roof or a steeple directly. Move closer for the small shop signs.
    const compact=o.kind==='house'||o.kind==='rack'||o.kind==='chair'
    const major=bold.includes(o.id)
    if(!o.airmail&&!major&&k<(compact?2.25:o.type==='venue'?1.54:.86))continue
    const room=major||o.airmail||o.type==='desk'||k<.55||k>3.42?size*2.21:min(52,size*3.33)
    if(hypot(px-u,py-v)<size+12||dots.some(([a,b])=>hypot(u-a,v-b)<room))continue
    if(picked&&hypot(X(picked.x)-u,Y(picked.z)-v)<size*2.6)continue
    if(nav&&hypot(X(ids.get(nav.id)?.x??nav.x)-u,Y(ids.get(nav.id)?.z??nav.z)-v)<size*2.6)continue
    dots.push([u,v]);print(o,u,v,false)
   }
   g.wren?.spots?.(c,k,(x,z)=>{
     const u=X(x),v=Y(z)
     if(u<0||v<0||u>W||v>H||hypot(px-u,py-v)<24)return
     return {u,v,available:(id,size)=>id!==picked?.id&&id!==nav?.id&&!dots.some(([x,z])=>hypot(u-x,v-z)<size/2+11),
       add:o=>{hits.push({u,v,o});dots.push([u,v])}}
   })
   if(g.loan&&!g.loan.hidden&&p.mode!=='bike'&&k>=1&&distance(g.loan,p)>16){
    const u=X(g.loan.x),v=Y(g.loan.z)
    circle(c,u,v,13,gold,spruce,2);symbol(c,'bike',u,v,9,spruce);dots.push([u,v,13])
    hits.push({o:{...g.loan,id:'currentLoan',name:'My bike',glyph:'bike',info:'On loan',area:g.world.district(g.loan.x,g.loan.z)},u,v})
   }
   if(nav&&nav.id!==picked?.id)print(ids.get(nav.id)||{...nav,glyph:nav.airmail?'letter':'pin',info:'Destination'},X(nav.x),Y(nav.z),true)
   if(picked)print(picked,X(picked.x),Y(picked.z),true)
   circle(c,px,py,14,deep,cream,2)
   if(nav||picked)for(const h of labels)if(h.active)dots.push([h.u,h.v,h.d])
   dots.push([px,py,15])
   for(const entry of labels)if(entry.active)label(entry)
   for(const entry of labels)if(!entry.active)label(entry)
   names()
   arrow(c,px,py,g.view.yaw,8.8)
   // True scale ticks and compass.
   if(scaleShown){
    const dist=[200,100,50,20,10,5,2].find(n=>n*k<min(107,W*.25))||1
    c.fillStyle=c.strokeStyle=g.light<.45?cream:spruce;c.lineWidth=2
    c.beginPath();c.moveTo(17,H-20);c.lineTo(17,H-15);c.lineTo(17+dist*k,H-15);c.lineTo(17+dist*k,H-20);c.stroke()
    c.textAlign='left';c.font='14px Graduate,serif';c.fillText(dist+' m',17,H-29)
   }
   if(W>350&&H>300)compass(c,W-32,40,19)
   if(aim&&!picked&&results.hidden){
      const {x:u,y:v}=centre(),o=point(u,v,true)
      const hit=o&&hits.find(h=>!h.w&&h.o===o)
      if(!o)shallows(c,u,v)
      else if(!hit&&hypot(px-u,py-v)<5)pencil(c,px,py,19,null,W)
      else pencil(c,hit?.u??u,hit?.v??v,hit?size+5:0,
         o.id==='point'||hits.some(h=>h.w&&h.o===o)?null:o.name,W)
   }else if(blocked)shallows(c,X(blocked.x),Y(blocked.z))
 }
 function draw(){
  if(dirty)return
  dirty=true;pending=requestAnimationFrame(()=>{dirty=false;render()})
 }
 function cancelInk(){
   if(dirty)globalThis.cancelAnimationFrame?.(pending)
   dirty=false
 }
 function uncover(){
  if(!picked)return
  frame.style.setProperty('--choice-edge',(details.offsetHeight||0)+18+'px')
  if(!watchPin)return
  const u=X(picked.x),v=Y(picked.z)
  const q=clearPin(W,H,u,v,[details,$('find'),$('zoom')])
  x+=(u-q.x)/k;z+=(v-q.y)/k
 }
 function size(){
  const w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  fitSearch()
  W=w;H=h;r=min(2,devicePixelRatio||1)
  const initial=max(.041,min((W-39)/1350,(H-66)/1360))
  if(!started){k=initial*1.02;started=true;x=0;z=-20-min(40,15/k)}
  a=initial*.86;k=clamp(k,a,10)
  el.width=round(W*r);el.height=round(H*r)
  uncover();render()
 }
 function zoom(f,u=W/2,v=H/2){
  watchPin=false;blocked=null
  const start=k;k=clamp(k*f,a,10)
  if(k===start)return
  x+=(u-W*.5)*(1/start-1/k)
  z+=(v-H*.5)*(1/start-1/k)
  draw()
 }
 // On iOS the keyboard can cover the paper without resizing the page.
 // Shorten just the scrolling list, leaving the island and pin in place.
 let viewport=null,fitFrame=null
 function fitSearch(){
  if(!viewport||fitFrame!==null)return
  fitFrame=requestAnimationFrame(()=>{
    fitFrame=null
    if(!viewport)return
    const room=max(0,floor(viewport.height+(viewport.offsetTop||0)-el.getBoundingClientRect().top))
    results.style.setProperty('--visible-paper',room+'px')
    results.classList.toggle('oneLine',room<142)
  })
 }
 function resetSearch(){
  if(viewport){
    viewport.removeEventListener('resize',fitSearch)
    viewport.removeEventListener('scroll',fitSearch)
    if(fitFrame!==null)cancelAnimationFrame(fitFrame)
    viewport=fitFrame=null
    results.style.removeProperty('--visible-paper')
    results.classList.remove('oneLine')
  }
  field.value='';field.blur();results.hidden=true;$('clear').hidden=true
  if(directory){directory=null;results.replaceChildren();caption()}
 }
 function select(o,center=false){
  picked=o||null;watchPin=!!o;blocked=null
  details.hidden=!o
  resetSearch()
  if(!o){draw();return}
  if(center){x=o.x;z=o.z;k=max(k,o.upstairs?8.67:min(2.2,max(1.1,W/280)))}
  const there=target(o),range=Math.ceil(distance(there,g.player))
  const active=!!g.nav&&hypot(g.nav.x-there.x,g.nav.z-there.z)<.5&&abs((g.nav.y??0)-(there.y??0))<.5
  const known=!!g.profile.discovered[o.id]||!!g.profile.seated[o.id]||!!g.profile.stamps[o.stamp]
  details.innerHTML='<div class="place"><i>'+icon(o.glyph||'pin')+'</i><div><strong>'+escape(o.name)+'</strong><span>'+escape(o.info||o.area||'Island')+' · '+range+' m</span></div>'+(known?icon('accept'):'')+'</div>'+
   '<div class="actions"><button id="navigate">'+icon(active?'stop':'arrow')+(active?'Clear route':'Navigate')+'</button><button id="teleport">'+icon('stars')+'Teleport</button></div><button id="dropPin" aria-label="Close">'+icon('stop')+'</button>'
  $('dropPin').onclick=()=>controller?back():select(null)
  $('navigate').onclick=()=>{
    g.navigate(active?null:there)
    if(g.nav){
      g.nav.fromMap=true
      g.signs?.plan()
      render()
    }
    select(null);resume()
  }
  if(o.airmail)$('teleport').hidden=true
  else $('teleport').onclick=()=>{g.teleport(there);select(null);started=false;resume()}
  if(controller){aim=false;focus($('navigate'))}
  uncover();draw()
 }
 function find(){
  if(!viewport&&(g.touch||globalThis.navigator?.maxTouchPoints)&&globalThis.visualViewport?.addEventListener){
    viewport=globalThis.visualViewport
    viewport.addEventListener('resize',fitSearch)
    viewport.addEventListener('scroll',fitSearch)
    fitSearch()
  }
  if(directory){directory=null;caption()}
  const words=foldName(field.value).trim().split(/\s+/).filter(Boolean)
  $('clear').hidden=!words.length
  const filtered=words.length?records.filter(o=>(!o.enabled||o.enabled())&&(!o.airmail||g.glider?.can)&&words.every(s=>o.index.includes(s))):favourites.map(id=>ids.get(id)).filter(Boolean)
  if(words.length)filtered.sort((a,b)=>Number(b.name.toLowerCase().startsWith(words[0]))-Number(a.name.toLowerCase().startsWith(words[0]))||distance(a,g.player)-distance(b,g.player))
  list(filtered.slice(0,32))
 }
 function list(filtered){
  results.hidden=false;results.replaceChildren();results.scrollTop=0
  if(filtered.length===0)results.textContent='No matches. Try “coffee”, “bike” or “hockey”.'
  for(const o of filtered){
    const item=document.createElement('button')
    item.innerHTML='<i>'+icon(o.glyph)+'</i><span>'+escape(o.name)+'<small>'+escape(o.info)+'</small></span><b>'+Math.round(distance(o,g.player))+' m</b>'
    item.onclick=()=>{
      if(controller&&directory){bookmark=o;previous={x,z,k}}
      select(o,true)
      if(!g.touch&&!controller)focus($('navigate'))
    }
    results.append(item)
  }
 }
 field.oninput=field.onfocus=find
 field.addEventListener('keydown',e=>{
   if(e.code==='Enter'){results.querySelector('button')?.click();e.preventDefault();e.stopPropagation()}
   if(e.code==='ArrowDown'||e.code==='ArrowUp'){
      const buttons=results.querySelectorAll('button'),q=buttons[e.code==='ArrowUp'?buttons.length-1:0]
      if(q){q.focus();g.focusedButton=q;e.preventDefault();e.stopPropagation()}
   }
   if(e.code==='Escape'){resetSearch();e.stopPropagation()}
 })
 $('clear').onclick=()=>{resetSearch();field.focus()}
 function touch(e){
  const rect=el.getBoundingClientRect()
  return {x:e.clientX-rect.left,y:e.clientY-rect.top}
 }
 function separation(){
  const [l,r]=fingers.values()
  return r?hypot(l.x-r.x,l.y-r.y):0
 }
 function manual(){
   if(!controller&&!blocked)return
   // Changing hands mid-pan mustn't move the destination out from
   // under the first tap or click.
   if(controller)wide=true
   controller=aim=false;previous=bookmark=blocked=null
   caption();draw()
 }
 frame.addEventListener('pointerdown',manual,true)
 el.addEventListener('wheel',e=>{
   e.preventDefault();manual()
   const p=touch(e);zoom(Math.exp(-clamp(e.deltaY,-115,115)*.0037),p.x,p.y)
 },{passive:false})
 el.addEventListener('pointerdown',e=>{
   if(e.button&&e.button!==0)return
   resetSearch()
   const v=touch(e);try{el.setPointerCapture?.(e.pointerId)}catch{};fingers.set(e.pointerId,v)
   last=separation();drag=fingers.size===1?v:null
 })
 el.addEventListener('pointermove',e=>{
   const prev=fingers.get(e.pointerId)
   if(!prev)return
   const v=touch(e);fingers.set(e.pointerId,v)
   if(drag&&hypot(drag.x-v.x,drag.y-v.y)>6){drag=null;watchPin=false}
   if(fingers.size>1){
    const cur=separation(),[l,r]=fingers.values()
    if(last>0)zoom(cur/last,(l.x+r.x)*.5,(l.y+r.y)*.5)
    last=cur
   }else{
    x-=(v.x-prev.x)/k;z-=(v.y-prev.y)/k;draw()
   }
 })
 // Named places and surveyed stations win over a new dot. Blank lake
 // beyond the return current is paper only, even at the widest zoom.
 function point(u,v,stick=false){
   let nearest=19,item=null
   for(let j=hits.length-1;j>=0;j--){
     const h=hits[j]
     if(h.w){
       if(!stick&&abs(u-h.u)<h.w&&abs(v-h.v)<8)return h.o
     }else{
       const d=hypot(u-h.u,v-h.v)
       if(d<nearest){if(!stick)return h.o;nearest=d;item=h.o}
     }
   }
   if(item)return item
   const px=x+(u-W*.5)/k,pz=z+(v-H*.5)/k
   const club=marginalia(g,k,px,pz)
   if(club&&ids.has(club)&&g.world.shore(px,pz)<-22)return {...ids.get(club),margin:true}
   const place=ids.get(g.world.indoor(px,pz)?.id||roofAt(c,g.world,k,px,pz,exposed))
   if(place)return place
   if(k>.7&&g.lake?.ferry){
     const f=g.lake.ferry
     if(hypot(px-f.x,pz-f.z)<max(7.51,8.61/k)&&ids.has('liner'))return ids.get('liner')
   }
   if(!(hypot(px,pz)<850&&offshore(g.world,px,pz)<130))return null
   const dot={name:g.world.district(px,pz),info:'Dropped pin',x:px,z:pz,glyph:'pin',id:'point'}
   if(g.world.height(px,pz)<-.97)dot.dest={x:px,z:pz,offshore:true}
   return dot
 }
 function up(e){
   if(!fingers.has(e.pointerId))return
   fingers.delete(e.pointerId)
   if(e.type==='pointerup'&&drag&&!fingers.size){
    const v=touch(e)
    const o=point(v.x,v.y)
    if(picked&&(!o||o.id==='point'))select(null)
    else if(o)select(o,o.margin)
    else{
      blocked={x:x+(v.x-W*.5)/k,z:z+(v.y-H*.5)/k}
      draw()
    }
   }
   drag=null
 }
 for(const evt of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(evt,up)
 $('zoomIn').onclick=()=>zoom(1.6)
 $('zoomOut').onclick=()=>zoom(.625)
 $('home').onclick=()=>{
  if(k>1&&hypot(g.player.x-x,g.player.z-z)<6){x=z=0;k=a*1.19}
  else{x=g.player.x;z=g.player.z;k=g.world.indoor(x,z)&&!g.player.airborneRoof?9.3:clamp(W/175,1.8,4.1)}
  select(null)
 }
 function caption(letter){
   field.placeholder=controller?(letter?'‹  '+letter.toUpperCase()+'  ›    Places':'X · Places    L · Pan'):
     (g.touch?'':'F · ')+'Find a place or activity'
 }
 function focus(button,scroll=false){
   g.focusedButton=button
   button.focus({preventScroll:true})
   if(scroll)button.scrollIntoView?.({block:'nearest',inline:'nearest'})
 }
 function ready(){
   if(aim)return
   aim=true;g.focusedButton=null
   el.tabIndex=-1;el.focus({preventScroll:true})
   draw()
 }
 // X opens the same result buttons as a typed search. Flip directly
 // between letters with the shoulders, or take the entries one by one.
 function browse(start){
   aim=false
   select(null)
   directory=records.filter(o=>(!o.enabled||o.enabled())&&(!o.airmail||g.glider?.can))
     .map(o=>({o,word:foldName(o.name).replace(/^the /,'')}))
     .sort((p,q)=>p.word.localeCompare(q.word))
   list(directory.map(q=>q.o))
   const n=max(0,directory.findIndex(row=>row.o===start))
   caption(directory[n]?.word[0])
   if(directory.length)focus(results.children[n],true)
 }
 function back(){
   if(previous){
     x=previous.x;z=previous.z;k=clamp(previous.k,a,10)
   }
   previous=null
   if(bookmark){browse(bookmark);bookmark=null}
   else{select(null);ready()}
 }
 function choose(holder,key){
   if(!key)return
   const items=Array.from(holder.querySelectorAll('button')).filter(e=>!e.hidden)
   if(!items.length)return
   let n=items.indexOf(document.activeElement)
   if(n<0)n=items.indexOf(g.focusedButton)
   if(key==='Enter'){items[max(0,n)].click();return}
   const next=key==='ArrowRight'||key==='Next',prev=key==='ArrowLeft'||key==='Previous'
   if(directory&&(prev||next)){
     const initial=directory[n]?.word[0]
     const step=prev?-1:1
     for(let j=0;j<items.length;j++){
       n=(n+step+items.length)%items.length
       if(directory[n].word[0]!==initial)break
     }
     while(n>0&&directory[n-1].word[0]===directory[n].word[0])n--
   }else{
     const forward=next||key==='ArrowDown'
     if(n<0)n=forward?-1:0
     n=(n+(forward?1:-1)+items.length)%items.length
   }
   if(directory)caption(directory[n].word[0])
   focus(items[n],true)
 }
 function pad(press){
   if(!press){manual();return false}
   if(!W||!H||fingers.size)return false
   if(!controller){controller=true;caption()}
   const {key,dt,cross}=press
   if(key==='Home'){
     bookmark=previous=null
     $('home').click();ready()
     return true
   }
   if(key==='Index'){
     if(directory)back()
     else{previous=bookmark=null;browse()}
     return true
   }
   if(picked||!results.hidden){
     if(key==='Escape')back()
     else choose(!results.hidden?results:details,key)
     return true
   }
   if(key==='Escape')return false
   if(cross&&key!=='Enter'){
     if(aim&&key){
       aim=false;draw()
       const dest=key==='ArrowUp'?field:key==='ArrowRight'?$('zoomIn'):
         key==='ArrowLeft'?$('mapTab'):!$('putAway').hidden?$('putAway'):$('go')
       focus(dest)
       if(dest===field&&results.hidden)find()
       return true
     }
     return false
   }
   if(key==='Enter'){
     if(!aim&&g.focusedButton?.isConnected&&!g.focusedButton.closest('[hidden]'))return false
     if(dirty){cancelInk();render()}
     const centrePoint=centre(),o=point(centrePoint.x,centrePoint.y,true)
     if(o){previous={x,z,k};select(o,o.margin)}
     else ready()
     return true
   }
   const magnitude=hypot(press.x,press.y)
   const scale=key==='Previous' ? .625 : key==='Next'?1.6:
     abs(press.zoom)>.19?Math.exp(dt*press.zoom*2.12):1
   if(magnitude>.119||scale!==1){
     ready()
     if(scale!==1){
       const u=centre()
       zoom(scale,u.x,u.y)
     }
     if(magnitude>.119){
       const ox=x,oz=z
       const speed=clamp((magnitude-.119)/.881)
       const step=dt*clamp(min(W,H)*.93,180,794)*speed*(.19+.81*speed)/(k*magnitude)
       x+=step*press.x;z+=step*press.y
       bounds();if(x!==ox||z!==oz)draw()
     }
     return true
   }
   return false
 }
 function close(){
   backingPlate.clear()
   cancelInk()
   controller=aim=wide=false;blocked=bookmark=previous=drag=null
   picked=null;details.hidden=true
   fingers.clear();resetSearch()
 }
 function open(id){
   close()
   controller=!!g.pad&&!g.touch
   caption();size()
   if(id&&ids.has(id))select(ids.get(id),true)
   else if(controller)ready()
 }
 function key(code){
  if(code==='KeyF'){manual();field.focus();field.select?.();return true}
  if(code==='Escape'){
   if(!results.hidden){resetSearch();return true}
   if(picked){select(null);return true}
  }
  if(code==='Equal'||code==='NumpadAdd'){zoom(1.47);return true}
  if(code==='Minus'||code==='NumpadSubtract'){zoom(.68);return true}
  return false
 }
 return {guide,chart,open,close,size,draw:render,select,key,pad}
}

