// Mugs & Co. • Handle with Caribou
// The little hatch on the left takes the odd jobs nobody can fit in a
// backpack. Every ticket names a person. There is no prescribed course.
import * as T from './vendor/three.module.js'
import {Sculpt,skin} from './actors/sculpt.js'
import {Yard,paperCanvas} from './lake/kit.js'
import {offset,clamp,smooth,mix,rng} from './shore.js'
import {cycleTilt} from './cycles.js'

const {cos,sin,abs,hypot,min,max,PI,exp,atan2,round}=Math
const tau=2*PI,vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const blend=(x,y,k,dt)=>mix(x,y,1-exp(-dt*k))
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const routeBook=[
 {id:'glass',label:'Glasshouse',short:'Growers',u:5,ink:0x226454,colour:'#266457',
  name:'Mina',role:'Seed librarian',drink:'Maple cocoa',request:'Extra maple',pose:'garden',
  dialogue:'The cinnamon is for the soil. The maple is for me.',
  thanks:['That’s the good sap.','The tomatoes send their regards.'],
  splash:'Half for me, half for the ferns. Fair.',base:7,xp:44,par:17},
 {id:'ferry',label:'Tuck Ferry',short:'Ferry',u:-4.7,ink:0x206186,colour:'#20597d',
  name:'Rémi',role:'Deckhand',drink:'Dock coffee',request:'Double double',pose:'think',
  dialogue:'One double double. Two of those doubles are for the fog.',
  thanks:['Hot all the way down the hill? Beauty.','I owe you a foghorn solo.'],
  splash:'Low tide, eh? Thanks for the rescue.',base:10,xp:55,par:23},
 {id:'stars',label:'Observatory',short:'Dome',u:5.25,ink:0x65467d,colour:'#563971',
  name:'Nell',role:'Telescope tech',drink:'Midnight tea',request:'Clouds on side',pose:'read',
  dialogue:'One strong tea. The Big Dipper is hopeless at pouring.',
  thanks:['Hotter than Venus. Cheers, bud.','You made that hill look flat.'],
  splash:'Ah. A half moon.',base:16,xp:74,par:49}
]
const port=0x982f3a,ruby=0xc64137,spruce=0x133f3d,night=0x243034,honey=0xffb629,
 butter=0xffd578,cream=0xfff0ce,paper=0xfff2d5,wood=0x9b5436,old=0x5a382e,
 brass=0xd79744,copper=0xb96c34,coffee=0x562c24,silver=0xc1ccc0
const group=()=>new T.Group()

// A small local press. One print sheet for the hatch, three order stubs
// and three wind pennants. Drawn in one ink plus an overprint of ochre.
function press(){
 const c=paperCanvas(1024,1024)
 if(!c)return null
 const red='#922d36',dark='#153d38',gold='#ffbf35',ivory='#fff0ce'
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function mark(coords,col,width=0){
   c.beginPath()
   for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
   if(!width){c.closePath();c.fillStyle=col;c.fill()}
   else{c.strokeStyle=col;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}
 }
 function type(text,x,y,size,col,w,font='900',face='Georgia,serif'){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
   c.font=font+' '+size+'px '+face
   c.fillText(text,x,y,w)
 }
 function emblem(x,y,r,col){
   c.save();c.translate(x,y);c.scale(r,r)
   for(const s of [-1,1]){
     c.save();c.scale(s,1)
     mark([.11,-.09,.24,-.27,.55,-.23,.85,-.46,.8,-.75],col,.107)
     mark([.4,-.23,.36,-.58,.48,-.84],col,.104)
     mark([.65,-.33,.54,-.52],col,.08)
     mark([.13,-.03,.51,-.13,.47,.037,.31,.109,.17,.104],col)
     c.restore()
   }
   mark([-.249,-.164,.249,-.164,.15,.42,.0,.67,-.15,.42],col)
   dot(0,.53,.193,col);dot(0,.59,.107,ivory)
   c.restore()
 }
 const motif=(i,x,y,r,col,bg)=>{
   c.save();c.translate(x,y);c.scale(r,r)
   if(i===0){
     mark([-.72,.21,-.66,-.24,-.37,-.56,.14,-.63,.75,-.7,.65,-.15,.43,.29,.08,.57,-.29,.6],col)
     mark([-.68,.62,.28,-.28],bg,.078)
     mark([-.8,.77,-.36,.36],col,.094)
   }else if(i===1){
     mark([-.96,-.17,.96,-.17,.61,.34,-.62,.34],col)
     box(-.61,-.48,1.1,.4,col);box(-.32,-.79,.36,.36,col)
     for(let j=0;j<3;j++)dot(-.41+.36*j,-.31,.068,bg)
     mark([-.9,.62,-.6,.51,-.31,.62,0,.51,.31,.62,.6,.51,.9,.62],col,.105)
   }else{
     dot(-.16,.03,.71,col);dot(.143,-.244,.607,bg)
     for(const [u,v,d] of [[.49,.09,.28],[.71,-.55,.16],[.14,-.25,.135]])
       mark([u,v-d,u+d*.29,v-d*.27,u+d,v,u+d*.29,v+d*.27,u,v+d,u-d*.29,v+d*.27,u-d,v,u-d*.29,v-d*.27],col)
   }
   c.restore()
 }
 box(2,2,1020,180,red);box(8,9,1008,165,ivory);box(14,15,996,153,red)
 dot(100,92,70,ivory);emblem(100,95,71,red)
 type('THERMOS EXPRESS',587,84,83,ivory,798)
 type('M U G S    &    C O .       •       C Y C L E    D E S P A T C H',589,139,20,gold,682,'800','sans-serif')
 for(let i=0;i<3;i++){
   const r=routeBook[i],x=8+340*i
   c.save();c.translate(x,194)
   const k=r.colour
   box(0,0,324,426,ivory);box(9,9,306,408,k);box(14,14,296,398,ivory)
   box(16,17,292,92,k)
   type(r.short.toUpperCase(),162,69,59,ivory,265)
   dot(162,187,63,k);motif(i,162,187,56,ivory,k)
   type(r.drink,162,292,40,k,274)
   for(let j=0;j<21;j++)box(29+j*13,319,7,2,k)
   c.save();c.translate(161,361);c.rotate(-.05)
   type(r.request,0,0,29,red,266,'italic 700')
   c.restore()
   c.restore()
   c.save();c.translate(x,635)
   mark([0,0,321,0,321,298,161,379,0,298],gold)
   mark([11,10,310,10,310,292,161,365,11,292],k)
   dot(161,157,122,ivory);motif(i,161,157,99,k,ivory)
   mark([91,287,161,306,231,287,161,338],gold)
   c.restore()
 }
 // Reuse one print roller with a different offset on each strip.
 const rand=rng('caribou:letterpress'),grain=paperCanvas(256,256)
 if(grain){
   for(let j=0;j<1157;j++){
     grain.globalAlpha=.024+rand()*.136
     grain.fillStyle=j%2?ivory:dark
     grain.fillRect(rand()*256,rand()*256,1+rand()*3,1+rand())
   }
   c.save();c.globalCompositeOperation='source-atop'
   for(let j=0;j<4;j++)for(let i=-1;i<4;i++)c.drawImage(grain.canvas,i*256+j*71,j*256)
   c.restore()
 }
 const map=new T.CanvasTexture(c.canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.42,emissive:0x392216,emissiveMap:map})
 return function panel(u,v,w,h,x,y,z,width,height){
   const geo=new T.PlaneGeometry(width,height)
   const uv=geo.getAttribute('uv')
   for(let i=0;i<uv.count;i++)uv.setXY(i,(u+w*uv.getX(i))/1024,1-(v+h*(1-uv.getY(i)))/1024)
   const m=new T.Mesh(geo,mat)
   m.position.set(x,y,z);m.receiveShadow=true
   return m
 }
}

function enamel(){
 return new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.09})
}
function solid(a,material){
 const mesh=new T.Mesh(a.finish(),material)
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
function workshop(a){
 const bar=(x,y,z,w,h,d,c,e=.008,n=10)=>a.block(x,y,z,w,h,d,c,e,n)
 const pin=(x,y,z,r,c,depth=r)=>a.oval(x,y,z,r,r,depth,c,8,4)
 const tube=(u,v,r,c,n=8,r2=r,ends=false)=>a.rod(u,v,r,c,n,r2,ends)
 const spool=(x,y,z,r,h,c,n=14)=>tube([x,y,z],[x,y+h,z],r,c,n,r,true)
 return {bar,pin,tube,spool}
}
// A tiny caribou maker's mark made of bent brass tube.
function antlers(a,x,y,z,s,c){
 for(const dir of [-1,1]){
   const q=(u,v)=>[x+u*s*dir,y+v*s,z]
   a.pipe([q(.04,0),q(.30,.40),q(.58,.34),q(.79,.51),q(.80,.88)],s*.09,c,5)
   a.pipe([q(.34,.35),q(.3,.66),q(.39,.94)],s*.08,c,5)
 }
 a.oval(x,y-.21*s,z,.27*s,.53*s,.11*s,c,9,5)
}
function flask(a,x,y,z,scale=1){
 const {bar,tube,spool}=workshop(a)
 const band=(u,h,r,c)=>spool(x,y+scale*u,z,scale*r,h*scale,c,20)
 band(.01,.029,.107,night)
 a.section(x,y,z,honey,[[.032,.098],[.055,.114],[.299,.114],[.329,.103],[.346,.101],[.362,.101]].map(([h,r])=>[h*scale,r*scale]),20)
 band(.045,.011,.113,brass)
 band(.086,.018,.116,port);band(.106,.018,.116,cream)
 band(.248,.014,.116,cream);band(.266,.022,.116,port)
 band(.329,.038,.106,silver);band(.351,.011,.108,night)
 band(.357,.012,.103,coffee)
 for(const sign of [-1,1]){
   const q=(u,v)=>[x+sign*scale*u,y+scale*v,z]
   a.pipe([q(.111,.121),q(.149,.121),q(.172,.144),q(.172,.234),q(.156,.257),q(.106,.257)],.014*scale,port,8)
   tube(q(.172,.15),q(.172,.222),.016*scale,old)
 }
 antlers(a,x,y+.18*scale,z+.109*scale,.052*scale,port)
}

// The bike carries the same little metal seal as a spotless order ticket.
// It hangs off the sprung clamp just to the left of the reflector.
function seal(material,gold,clamp=false){
 const a=new Yard(),{tube,pin}=workshop(a)
 const rim=gold?honey:silver,colour=gold?port:spruce
 for(const side of [-1,1]){
   const x=.014*side
   tube([x,-.036,0],[x*2.4,-.096,-.004],.014,colour,5,.018,true)
   tube([x*2.28,-.091,-.003],[x*2.43,-.097,-.004],.018,rim,5,.018,true)
 }
 if(clamp)a.pipe([[.048,.086,-.044],[.031,.071,.002],[0,.062,.002],[0,.052,0]],.007,brass,6)
 for(let j=0;j<12;j++)pin(.055*cos(j*PI/6),.055*sin(j*PI/6),.002,.011,rim,.005)
 tube([0,0,-.003],[0,0,.009],.061,rim,22,.061,true)
 tube([0,0,.008],[0,0,.014],.052,colour,22,.052,true)
 antlers(a,0,-.004,.016,.046,rim)
 const stamp=solid(a,material)
 stamp.name=gold?'Gilt caribou':'Pewter caribou'
 return stamp
}
function seals(g,window,material,orders){
 const earned=r=>g.profile.records['mugs:'+r.building.id]
 const medals=[seal(material,false),seal(material,true)]
 const badge=seal(material,true,true)
 const ready=()=>orders.every(r=>earned(r)?.clean>0)
 let unlocked=ready(),age=12
 function refresh(){
   for(const r of orders){
     const clip=window.stubs[r.i],ticket=earned(r)
     if(!ticket)continue
     clip.getObjectByName('Pewter caribou')?.removeFromParent()
     if(clip.getObjectByName('Gilt caribou'))continue
     const stamp=medals[ticket.clean?1:0].clone()
     stamp.position.set(.225,-.492,.021);stamp.rotation.z=-.27
     clip.add(stamp)
   }
   if(!unlocked&&ready()){
     unlocked=true
     age=0
     return true
   }
   return false
 }
 function update(dt){
   const p=g.player,frame=g.bike?.root
   if(!unlocked||!frame)return
   if(frame!==badge.parent)frame.add(badge)
   age+=dt
   const swing=.103*sin(g.time*7.6)*smooth(2,12,p.speed)+.12*sin(g.time*2.9)+.2*(p.lean||0)
   badge.rotation.z=swing
   badge.rotation.x=-.23-.13*cos(g.time*4.1)
   badge.position.set(-.12+.071*sin(swing),.664,.853)
   badge.scale.setScalar(1+.17*exp(-dt)*sin(age*14)*max(0,1-age))
 }
 refresh()
 return {refresh,update}
}

function hatch(g,b,material,print){
 const root=group(),a=new Yard(),{bar,pin,tube,spool}=workshop(a)
 const [x,z]=offset(b,-4.45,b.d/2+.602),y=b.y
 root.position.set(x,y,z);root.rotation.y=b.rot
 root.name='Mugs • thermos exchange'
 // Zinc counter with an oiled wooden bullnose and two salvaged brackets.
 bar(0,.979,0,2.59,.098,.547,old,.013,20)
 bar(0,1.043,-.014,2.601,.042,.538,silver,.015,20)
 bar(0,.995,.261,2.6,.075,.061,wood)
 bar(0,.914,.203,2.36,.107,.06,port)
 bar(0,.888,.241,2.34,.013,.02,brass)
 for(const d of [-1,1]){
   const u=1.055*d
   tube([u,.55,-.266],[u,.962,.157],.043,spruce)
   bar(u,.74,-.221,.116,.59,.087,spruce)
   for(const h of [.52,.615,.78])pin(u,h,-.167,.014,brass)
   bar(1.13*d,1.535,-.214,.062,.988,.068,spruce)
 }
 bar(0,2.025,-.175,2.344,.377,.083,spruce,.013,22)
 if(print)root.add(print(3,4,1018,176,0,2.025,-.128,2.319,.359))
 tube([-1.13,1.80,-.084],[1.13,1.80,-.084],.013,brass)
 for(const d of [-1,1])pin(d*1.132,1.801,-.084,.036,honey)
 const stubs=[]
 for(let i=0;i<3;i++){
   const slot=group(),slip=new Yard(),x=(i-1)*.603
   const board=workshop(slip)
   board.bar(0,-.302,-.008,.522,.636,.029,routeBook[i].ink,.012,20)
   if(print)slot.add(print(9+340*i,196,321,422,0,-.302,.012,.509,.623))
   board.bar(0,.009,.016,.071,.117,.031,brass)
   board.pin(0,.013,.029,.021,night)
   board.bar(0,-.611,.007,.171,.042,.043,honey)
   slot.add(solid(slip,material))
   slot.position.set(x,1.797,-.096)
   root.add(slot);stubs.push(slot)
 }
 // The counter bell and a pair of fresh flasks.
 for(const d of [-1,1]){
   const u=(d<0?-.988:1.021)
   if(d<0){
     spool(u,1.064,.063,.116,.024,port)
     a.section(u,1.082,.063,brass,[[0,.109],[.024,.109],[.071,.083],[.096,.041],[.099,0]],16)
     spool(u,1.171,.063,.008,.041,night)
     pin(u,1.208,.063,.024,brass)
     spool(-.748,1.064,.056,.076,.116,cream)
     spool(-.748,1.173,.056,.077,.014,spruce)
   }else{
     flask(a,u,1.064,.007,.95)
     spool(.745,1.064,.049,.087,.033,spruce)
     spool(.745,1.09,.049,.085,.065,port)
     spool(.745,1.156,.049,.085,.008,brass)
   }
 }
 root.add(solid(a,material));g.scene.add(root)
 // The hatch is no wider than the sash and has its own small collision
 // volume. The entire front door and its approach remain open.
 g.world.box?.(x,z,2.54,.45,b.rot,y+.66,y+1.06,'counter')
 const [u,v]=offset(b,-4.45,b.d/2+.93)
 return {root,x:u,z:v,y:y+1.47,base:y,stubs,origin:vec(1.021,1.41,.007).applyQuaternion(root.quaternion).add(root.position)}
}

// The receiving stands are made from old produce boxes. Every stand has
// a clear coaster and an individual task already under way.
function receiving(g,b,order,i,material,print){
 const root=group(),a=new Yard(),{bar,pin,tube,spool}=workshop(a)
 const u=order.u,d=Math.sign(u),v=1.56+b.d*.5
 const [x,z]=offset(b,u,v),y=g.world.height(x,z)
 const [sx,sz]=offset(b,u-.84*d,v+.154)
 const id='coffee-'+b.id
 root.name=order.name+' • '+order.role
 root.position.set(x,y,z);root.rotation.y=b.rot-.27*d
 const slot={id,x:sx,z:sz,yaw:PI-b.rot+.36*d,home:b.id,pose:'talk',
   name:order.name,role:order.role,dialogue:order.dialogue}
 if(g.world.lifeSlots&&!g.world.lifeSlots.some(s=>s.id===id))g.world.lifeSlots.push(slot)
 const col=order.ink
 for(const side of [-1,1]){
   for(const front of [-1,1]){
     const u=.378*side,w=front*.207
     bar(u,.445,w,.055,.83,.057,wood)
     bar(u,.047,w,.064,.068,.063,night)
   }
   for(const h of [.147,.262,.63,.75]){
     bar(0,h,side*.228,.82,.103,.033,col)
     bar(.390*side,h,0,.033,.103,.43,col)
     if(side>0)for(const u of [-.37,.37])pin(u,h,.246,.008,silver)
   }
   tube([-.34,.27,.231*side],[.34,.64,.231*side],.022,col)
 }
 bar(0,.359,0,.81,.038,.46,wood)
 bar(0,.837,0,.885,.069,.524,old,.016,16)
 for(let k=0;k<4;k++)bar(0,.878,(k-1.5)*.128,.878,.023,.123,k%2?wood:0x9a5531)
 // Borrowers recognise the same yellow tag as on the rear rack.
 bar(-.184*d,.774,.263,.18,.19,.023,honey)
 pin(-.184*d,.839,.279,.012,old)
 antlers(a,-.184*d,.752,.279,.062,port)
 const cupX=-.174*d
 spool(cupX,.89,.014,.166,.019,spruce,20)
 spool(cupX,.907,.014,.163,.009,honey,20)
 spool(cupX,.913,.014,.134,.008,0x87563f,20)
 if(i===0){
   // Seed pots, an old copper mister and a pair of first leaves.
   for(const j of [0,1]){
     const X=.125+j*.185,Z=j?.061:-.056
     tube([X,.879,Z],[X,1.04,Z],.067,0xa64f32,12,.084,true)
     spool(X,1.018,Z,.092,.031,0xd38155)
     spool(X,1.043,Z,.075,.012,old)
     tube([X,1.051,Z],[X,1.173+j*.046,Z],.008,0x638237)
     for(const dir of [-1,1])a.at(X+.046*dir,1.166+j*.046,Z,[.18*j,dir*.18,dir*.31],()=>{
       a.oval(0,0,0,.061,.018,.044,dir===1?0x799e3a:0x478151,8)
     })
   }
   tube([.252,1,-.095],[.282,1.231,-.118],.007,cream)
   bar(.282,1.221,-.132,.086,.073,.009,paper)
 }else if(i===1){
   // A coiled hawser around a bollard, with the end draped overboard.
   spool(-.216,.89,-.036,.056,.229,night)
   spool(-.216,1.109,-.036,.077,.029,brass)
   for(let j=0;j<5;j++)a.at(-.216,.917+.036*j,-.036,[0,0,PI/2],()=>{
     a.ring(0,0,0,.112-.005*j,.021,j%2?0xd9a164:0xe6b575,18,5)
   })
   a.pipe([[-.15,.98,.002],[-.248,.94,.106],[-.32,.93,.25],[-.312,.85,.31],[-.274,.67,.32],[-.33,.495,.344]],.019,0xe2b87a)
   bar(-.33,.482,.344,.04,.061,.042,port)
 }else{
   // A brass finder scope and rolled charts.
   for(let k=0;k<3;k++)tube([.208,.98,-.028],[.208+.109*cos(k*tau/3),.89,-.028+.109*sin(k*tau/3)],.012,brass)
   spool(.211,.959,-.028,.028,.119,night)
   a.at(.21,1.083,-.028,[.38,.41,-.42],()=>{
     tube([-.147,0,0],[.161,0,0],.032,brass,12,.061,true)
     tube([.131,0,0],[.177,0,0],.068,night,12,.068,true)
     tube([-.171,0,0],[-.122,0,0],.033,night,12,.033,true)
   })
   tube([.021,.93,.14],[.35,.93,.14],.027,cream,10,.027,true)
   tube([.147,.93,.14],[.193,.93,.14],.029,port)
 }
 const pole=.372*d
 spool(pole,.866,-.176,.039,.243,old)
 spool(pole,1.058,-.176,.021,1.039,brass,9)
 pin(pole,2.115,-.176,.048,honey)
 const flag=group()
 flag.position.set(pole,1.84,-.176)
 const rod=new Yard(),r=workshop(rod)
 r.spool(0,-.22,0,.019,1.97,brass,8)
 r.tube([-.497,1.68,0],[.497,1.68,0],.026,old)
 for(const sign of [-1,1])r.pin(.502*sign,1.68,0,.04,honey)
 r.pin(0,1.79,0,.071,honey)
 flag.add(solid(rod,material))
 const cloth=print?.(9+340*i,636,318,376,0,1.154,.021,.861,1.039)
 if(cloth)flag.add(cloth)
 root.add(solid(a,material),flag)
 g.scene.add(root)
 g.world.box?.(x,z,.796,.386,root.rotation.y,y+.055,y+.885,'counter')
 const target=vec(cupX,.924,.014).applyQuaternion(root.quaternion).add(root.position)
 return {...order,i,x,z,y,id,slot,building:b,root,target,flag,
   point:{x:target.x,z:target.z,y:y+1.46,id,name:b.name}}
}

// The bottle and brass
// dial, its spring lid, level tube and cup share one skin draw.
function carrier(g){
 const a=new Sculpt(),{bar,tube,pin,spool}=workshop(a)
 a.joint(0)
 // The buckled wool cosy bridges the narrow rear carrier on the loaner.
 bar(0,.042,0,.386,.111,.281,spruce,.026,20)
 bar(0,.097,0,.361,.049,.266,old,.019,16)
 for(const d of [-1,1]){
   bar(d*.155,.082,0,.061,.164,.291,port,.021)
   bar(d*.152,.082,.145,.05,.054,.008,brass)
   bar(d*.152,.082,.151,.037,.036,.006,port)
   pin(d*.152,.077,.156,.007,brass)
   for(const i of [-1,1])bar(d*.103,.033,i*.141,.027,.078,.012,0x368679,.003)
 }
 for(const h of [.009,.056])bar(0,h,.141,.248,.009,.01,cream)
 bar(0,.043,.144,.241,.006,.01,port)
 flask(a,0,.075,0)
 // An old coffee urn's level sight glass. Etched quarter marks.
 bar(0,.235,.121,.071,.241,.027,brass,.012)
 bar(0,.235,.14,.057,.221,.017,night,.012)
 for(const h of [.127,.18,.234,.288,.341])bar(.041,h,.144,.019,.006,.004,cream)
 // Spring-loaded steel lip, an improvised tap and a little compass.
 a.joint(1)
 spool(0,0,0,.116,.018,silver,20)
 spool(0,.015,0,.117,.018,port,20)
 a.section(0,0,0,ruby,[[.031,.119],[.068,.112],[.084,.096],[.09,.087],[.09,0]],20)
 for(let j=0;j<16;j++){
   const t=tau*j/16
   bar(.113*cos(t),.044,.113*sin(t),.008,.027,.008,port,.003,5)
 }
 spool(0,.089,0,.085,.008,brass,20)
 spool(0,.095,0,.074,.005,spruce,20)
 a.joint(2)
 bar(0,.1,0,.038,.2,.014,butter)
 bar(.012,.1,.008,.007,.198,.004,paper)
 a.joint(3)
 tube([0,0,.056],[0,0,-.032],.011,cream,6)
 tube([0,0,.019],[0,0,-.069],.028,honey,6,.002,true)
 a.joint(4)
 // The little tin camp cup swings through an arc on the right.
 a.pipe([[0,.044,.013],[0,.091,.013],[.035,.108,.013],[.063,.091,.013],[.052,.049,.013]],.009,port,8)
 spool(.076,0,0,.046,.107,cream)
 spool(.076,.099,0,.049,.011,spruce)
 spool(.076,.108,0,.041,.004,old)
 spool(.076,.023,0,.047,.012,port)
 const kit=skin(a.finish(),5,'metal')
 kit.root.name='The caribou • insulated carrier'
 kit.root.visible=false;g.scene.add(kit.root)
 return kit
}

// A short trail of steam is left in world space. Droplets inherit the old
// velocity at the instant the rider brakes or goes into a skid.
function vapour(g){
 const capacity=48,rand=rng('espresso')
 const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(
   {color:0xffedcb,emissive:0x492d1a,transparent:true,opacity:.32,depthWrite:false}),capacity)
 const flecks=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshLambertMaterial(
   {color:0xffffff,emissive:0x1a1002}),capacity)
 mist.name='Warm milk';flecks.name='Foam and coffee'
 for(const cloud of [mist,flecks]){
   cloud.frustumCulled=false;cloud.visible=false;g.scene.add(cloud)
 }
 const pool=Array.from({length:capacity},()=>({life:0})),o=new T.Object3D(),colour=new T.Color()
 let index=0,tick=0
 function emit(v,dx,dz,r,j){
   const wave=pool[index++%capacity],t=rand()*tau,sp=j?rand()*1.65+.42:.08
   wave.x=v.x+.028*cos(t);wave.y=v.y;wave.z=v.z+.028*sin(t)
   wave.vx=dx*(j?.69:.19)+sin(t)*sp;wave.vy=j?.33+rand()*1.31:.47+rand()*.36
   wave.vz=dz*(j?.69:.19)+cos(t)*sp
   wave.t=t;wave.r=r*(.8+rand()*.55)
   wave.kind=j
   wave.span=wave.life=j?.34+rand()*.17:.62+rand()*.167
 }
 function update(dt,source,speed,dx,dz,spill=0){
   if(!source&&!mist.visible&&!flecks.visible)return
   if(source){
     tick-=dt
     if(tick<=0){
       emit(source,dx,dz,.021+.006*smooth(0,8,speed),0)
       tick=.096-.023*smooth(0,12,speed)
     }
     if(spill>0)for(let i=0;i<min(13,2+spill*11);i++)
       emit(source,dx,dz,.016+spill*.01,i%3+1)
   }
   mist.count=flecks.count=0
   for(const s of pool){
     if(s.life<=0)continue
     s.life-=dt
     if(s.life<=0)continue
     const k=1-s.life/s.span
     const part=s.kind?flecks:mist
     s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt
     if(s.kind)s.vy-=dt*9.81
     o.position.set(s.x,s.y,s.z)
     if(s.kind){
       const r=s.r*(1-k*k)
       o.rotation.set(k*3,0,s.t+k)
       o.scale.set(r,r*1.7,r)
       part.setColorAt(part.count,colour.setHex(s.kind===1?0x973f1f:s.kind===2?0xffb241:0xffe59c))
     }else{
       const r=s.r*(1+2.18*k)*sin(PI*k)**.61
       o.position.x+=.045*sin(k*6+s.t)+.15*k*k
       o.rotation.set(0,0,.51*sin(k*6+s.t))
       o.scale.set(r,r*1.65,r)
     }
     o.updateMatrix();part.setMatrixAt(part.count++,o.matrix)
   }
   for(const cloud of [mist,flecks]){
     cloud.visible=cloud.count>0
     if(cloud.visible)cloud.instanceMatrix.needsUpdate=true
   }
   if(flecks.visible)flecks.instanceColor.needsUpdate=true
 }
 return update
}

// A damped free surface in the pannier frame. Lean cancels the gentle
// corners. Hard countersteering can resonate with the last turn. The
// reserve sits below the spout so even a wobbly rider can make the run.
function slosh(q,p,dt){
 q.clink=max(0,q.clink-dt)
 q.spray=max(0,q.spray-dt)
 const ax=(p.vx-q.vx)/max(.001,dt),az=(p.vz-q.vz)/max(.001,dt)
 const side=ax*cos(p.yaw)+az*sin(p.yaw)
 const fore=ax*sin(p.yaw)-az*cos(p.yaw)
 const bike=p.mode==='bike'
 const switching=p.mode!==q.mode
 const hit=p.jolt||0
 q.vx=p.vx;q.vz=p.vz;q.mode=p.mode
 const splash=switching&&p.mode==='swim'
 const braced=p.grounded&&!switching&&q.age>.38&&(bike||p.mode==='foot')
 const dX=braced?clamp((side*cos(p.lean)-9.81*sin(p.lean))*(bike?.081:.025),-1.91,1.91):0
 const dZ=braced?clamp(fore*(bike?.045:.014),-1.42,1.42):0
 const shock=splash?1.5:braced?hit*(bike?1.64:1.1):0
 q.lift=clamp(q.lift*exp(-8*dt)+shock,0,1.9)
 const n=Math.ceil(dt*90)||1,h=dt/n
 for(let i=0;i<n;i++){
   q.ux+=((dX-q.sx)*91-8.58*q.ux)*h
   q.uz+=((dZ-q.sz)*91-8.58*q.uz)*h
   q.sx+=q.ux*h;q.sz+=q.uz*h
 }
 const load=hypot(q.sx,q.sz)+q.lift+(bike?.38*smooth(.12,.4,abs(p.slip||0)):0)
 const rim=.884+.37*(1-q.fill)
 const old=q.fill
 if(load>rim||shock>0){
   q.fill=max(.16,old-.23*max(0,load-rim)*dt-.075*clamp(shock-.62,0,1.4))
 }
 q.rattle=smooth(.43,1.34,load)
 return {load,loss:old-q.fill}
}

function kitDriver(g,kit){
 const {root,bones}=kit
 const anchor=group(),v=vec(),lid=vec(),aim=vec(),inverse=new T.Quaternion()
 const vapourFX=vapour(g)
 function update(q,dt,hatch,spill){
   const p=g.player,t=g.time
   const on=q&&!g.menu
   root.visible=!!on&&(q.delivered||!g.view.close)
   if(!on){
     vapourFX(dt,!g.menu&&hatch.root.visible&&distance(p,hatch)<31?hatch.origin:null,0,0,0)
     return
   }
   const p0=q.order.target
   const bike=p.mode==='bike'
   let dx=0,dz=0
   if(q.delivered){
     const k=smooth(0,.57,t-q.end)
     root.position.lerpVectors(q.from,p0,k)
     root.position.y+=sin(k*PI)*.66
     root.quaternion.slerpQuaternions(q.orientation,q.order.root.quaternion,k)
     root.scale.setScalar(mix(q.scale,.82,k)*(1-smooth(9,9.4,t-q.end)))
     q.lift=1.36*sin(PI*smooth(.46,.79,t-q.end))
     q.rattle*=exp(-5*dt);q.sx*=exp(-8*dt);q.sz*=exp(-8*dt)
   }else{
     if(bike){
       cycleTilt(anchor,p)
       v.set(0,.769,.608).applyQuaternion(anchor.quaternion).add(anchor.position)
     }else{
       anchor.rotation.set(0,-p.yaw,0,'YXZ')
       const bone=g.hero?.bones?.[5]
       if(bone)bone.localToWorld(v.set(-.212,-.125,.061))
       else v.set(-.21,1.04,.2).applyQuaternion(anchor.quaternion).add(p)
     }
     const k=smooth(0,.54,q.age)
     root.position.lerpVectors(hatch.origin,v,k)
     root.position.y+=.61*sin(PI*k)
     root.quaternion.slerpQuaternions(hatch.root.quaternion,anchor.quaternion,k)
     root.rotateZ(.205*sin(k*tau))
     q.scale=blend(q.scale,bike?1:.63,13,dt)
     root.scale.setScalar(q.scale)
     dx=p.vx;dz=p.vz
   }
   const lift=.041*q.rattle*(.51+.49*cos(t*26))+.039*q.lift
   const cap=bones[1]
   cap.position.set(0,.437+lift,0)
   cap.rotation.set(.083*q.sz+.093*q.lift,.19*q.rattle*sin(t*24),.166*q.sx)
   bones[2].position.set(0,.135,.153);bones[2].scale.y=q.fill
   // The needle points in the same world direction as the current ticket.
   inverse.copy(root.quaternion).invert()
   aim.subVectors(p0,root.position);aim.y=0;aim.applyQuaternion(inverse)
   bones[3].position.set(0,.107,0).applyQuaternion(cap.quaternion).add(cap.position)
   bones[3].rotation.set(cap.rotation.x,atan2(-aim.x,-aim.z),cap.rotation.z,'ZXY')
   bones[4].position.set(.122,.24,.084)
   bones[4].rotation.set(-.15*q.sz,.22*q.rattle*sin(t*17),.203*q.sx+.14*q.lift)
   lid.copy(bones[3].position).multiplyScalar(root.scale.x).applyQuaternion(root.quaternion).add(root.position)
   vapourFX(dt,root.visible?lid:null,p.speed,dx,dz,spill)
 }
 return update
}

export function courier(g){
 const {player:p,world:w,profile}=g
 const building=id=>w.byId?.get(id)||w.buildings.find(b=>b.id===id)
 const print=press(),material=enamel()
 const window=hatch(g,building('mugs'),material,print)
 const orders=routeBook.map((r,i)=>receiving(g,building(r.id),r,i,material,print))
 const prizes=seals(g,window,material,orders)
 const kit=carrier(g),show=kitDriver(g,kit)
 for(const r of orders){r.flag.visible=false;r.root.visible=false}
 const records=profile.records
 const next=Number(records['mugs:next'])
 let selected=Number.isInteger(next)&&orders[next]?next:0
 let active=null,landed=null
 const slotTime=r=>records['mugs:'+r.building.id]?.clean||0
 function select(){
   if(g.activity||distance(p,window)>4.57)return
   selected=(selected+1)%orders.length
   const r=orders[selected],best=slotTime(r)
   g.sound('page',window.x,window.z)
   g.notice(r.drink+' · '+r.label+(best?'   '+best.toFixed(1)+' s':''),2)
 }
 function stop(q){
   if(q!==active)return
   if(g.nav?.id===q.order.id)g.navigate(null)
   if(!q.delivered)g.sound('return',p.x,p.z,.59)
   active=null
 }
 function start(){
   if(g.activity||distance(p,window)>4.57||!p.grounded||!['bike','foot'].includes(p.mode))return
   const order=orders[selected]
   const q={id:'courier',title:'Handle with Caribou',order,
     age:0,sx:0,sz:0,ux:0,uz:0,lift:0,scale:.88,rattle:0,fill:1,clink:.35,spray:0,
     vx:p.vx,vz:p.vz,mode:p.mode,ride:0,brief:{},stop(){stop(q)}}
   if(!g.begin(q))return
   active=q;landed=null
   if(p.mode==='foot'){
     const bike=g.bikes.closest(p,3.8,true)
     if(bike)g.bikes.mount(bike,true)
   }
   g.navigate(order.point)
   g.sound('brew',window.x,window.z,.78)
   g.notice(order.drink+' · Mind the foam',3.75)
 }
 function host(q){
   const order=q.order
   return order.person??=g.life?.locals?.find(n=>n.id==='local-'+order.id)
 }
 function deliver(q){
   if(g.activity!==q||q!==active||q.delivered)return
   const r=q.order,pt=r.point
   const d=distance(pt,p)
   if(d>5.51||abs(p.y-r.y)>2.2)return
   // An offer can be consumed on the next simulation tick. Check there is
   // still a clear handoff rather than handing it through the back wall.
   if(w.boom(p.x,p.y+1.32,p.z,pt.x,pt.y,pt.z,.05)<hypot(d,pt.y-p.y-1.32)-.22)return
   q.delivered=true;q.end=g.time
   q.from=kit.root.position.clone();q.orientation=kit.root.quaternion.clone()
   landed=q
   const key='mugs:'+r.building.id,old=records[key]||{}
   const seconds=round(max(.01,g.time-q.since)*100)/100
   const steady=q.fill>=.944
   const personal=steady&&old.clean&&seconds<old.clean
   const cycling=q.ride>distance(window,pt)*.58
   const streak=steady?1:0
   records[key]={count:(old.count||0)+1,full:(old.full||0)+streak,
     best:min(seconds,old.best||Infinity),
     clean:steady?min(seconds,old.clean||Infinity):old.clean||0,
     most:max(old.most||0,round(q.fill*100))}
   records['mugs:next']=selected=(selected+1)%orders.length
   q.unlocked=prizes.refresh()
   const fast=steady&&seconds<=r.par

   const title=(personal?'Personal best':fast?'Express delivery':steady?'Full to the brim':'Special delivery')+' · '+seconds.toFixed(1)+' s'
   const xp=r.xp+(fast?24:steady?12:0)
   g.award(cycling?'pedal':'hike',xp,0,title,profile.stamps[key]?undefined:key)
   g.finish()
 }
 function thanks(q){
   const r=q.order
   const text=q.fill<.69?r.splash:r.thanks[(records['mugs:'+r.building.id].count-1)%r.thanks.length]
   if(!g.life?.sayAt?.(r.id,text))g.bark(text,r.slot.x,r.y+1.79,r.slot.z)
   g.sound('chink',r.x,r.z,.76)
   const n=host(q)
   if(n){n.response='sip';n.gestureUntil=g.time+4.35}
 }
 function ride(q,dt){
   const r=q.order,d=distance(p,r.point)
   q.age+=dt
   if(d<3.25&&!g.nav)q.passed=true
   if(d>18&&q.passed){
     q.passed=false
     if(!g.nav)g.navigate(r.point)
   }
   if(p.mode==='bike')q.ride+=dt*p.speed
   if(d<29){
     const n=host(q)
     if(n){
       n.interestUntil=g.time+.7
       n.response=d<5?'carry':'wave';n.gestureUntil=g.time+.65
     }
   }
   const {loss,load}=slosh(q,p,dt)
   let spill=0
   if(loss>.00002&&q.spray<=0){
     spill=min(1,.18+1.1*max(0,load-.9)+loss*4)
     q.spray=.115
   }
   if(q.clink<=0&&load>.70){
     g.sound('chink',p.x,p.z,clamp(load*.72,.4,.93))
     q.clink=.37+.14*smooth(0,1,q.fill)
   }
   q.brief.title=r.label
   q.brief.stat=round(d)+' m  ·  '+round(100*q.fill)+'%'
   return spill
 }
 function update(dt){
   const c=g.camera?.position||p,t=g.time
   prizes.update(dt)
   window.root.visible=distance(window,c)<83
   if(window.root.visible){
     window.stubs.forEach((s,i)=>{
       const live=!active&&selected===i
       const k=s.userData.raise=blend(s.userData.raise??Number(live),Number(live),11,dt)
       s.rotation.x=-.128-.56*k+.029*sin(2*t+i*1.6)
       s.rotation.z=.019*sin(i*7.25)+.018*cos(t*1.2+i)
       s.position.y=1.763+.055*k
     })
   }
   for(const r of orders){
     const near=distance(r,c)<86,here=active?.order===r
     r.root.visible=near||here&&distance(r,c)<167
     if(!r.root.visible)continue
     if(near&&!here&&r!==landed?.order&&distance(p,r)<17){
       const n=host({order:r})
       if(n&&n.chatUntil<t&&n.gestureUntil<t){n.response=r.pose;n.gestureUntil=t+2.62}
     }
     const flag=r.flag
     const h=flag.userData.height=blend(flag.userData.height||0,Number(here),6,dt)
     flag.visible=h>.025
     if(flag.visible){
       flag.scale.y=.09+.91*h
       flag.rotation.y=atan2(c.x-r.x,c.z-r.z)-r.root.rotation.y+.132*sin(t*3+r.i)
       flag.rotation.z=.04*sin(t*3.3+r.i)
       const cloth=flag.children[1]
       if(cloth){
         cloth.rotation.x=.11*sin(3.2*t+r.i)
         cloth.position.z=.021-.515*sin(cloth.rotation.x)
       }
     }
   }
   if(landed){
     const age=t-landed.end
     if(age>.54&&!landed.received){landed.received=true;thanks(landed)}
     if(age>1.4&&landed.unlocked){
       landed.unlocked=false
       g.notice('Three gold seals · Caribou badge fitted',3.9)
       g.sound('unlock',p.x,p.z)
     }
     if(age>9.42||distance(landed.order,c)>124)landed=null
   }
   const spill=active?ride(active,dt):0
   show(active||landed,dt,window,spill)
 }
 function offer(){
   if(active&&g.activity===active){
     const q=active,r=q.order
     if(distance(p,r.point)<5.1)g.offer({...r.point,id:'mugs:handoff',label:'Serve '+r.name,icon:'mug',
       r:4.2,priority:48,run:()=>deliver(q)})
   }else if(!g.activity&&p.grounded&&(p.mode==='foot'||p.mode==='bike')&&distance(p,window)<4){
     g.offer({id:'mugs:dispatch',label:'Deliver to '+orders[selected].label,icon:'bike',r:3.33,
       x:window.x,z:window.z,y:window.y,priority:21,run:start,
       secondary:{label:'Next ticket',icon:'note',run:select}})
   }
 }
 return {update,offer}
}
