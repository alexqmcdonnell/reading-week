import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {clamp,smooth,mix,rng} from '../shore.js'
import {subjects} from '../journal.js'
import {letterpress,tiles} from './letterpress.js'
const {sin,cos,PI,abs,min,max,hypot,atan2,floor}=Math,TAU=PI*2
const ink=0x142535,jade=0x164844,sea=0x298580,gold=0xe79a39,honey=0xffcc4a,cream=0xffedbc,
 wine=0x791831,port=0x9c2c2a,red=0xd94426,peel=0xe57821,tan=0xc48948,walnut=0x653226
const names=Object.keys(subjects)
// One atlas, one indexed batch. Parent pivots stay in tabletop coordinates,
// keeping the printed wings, wheels and clock hands mechanically connected.
function slips(holder,high){
 const root=new T.Group(),cards=[],uv=[],faces=[]
 function node(x=0,y=0,z=0,parent=root){
   const part=new T.Object3D()
   part.position.set(x,y,z)
   parent.add(part)
   return part
 }
 function card(key,x,y,z,w,h,parent=root){
   const item=node(x,y,z,parent)
   const [u,v,a,b]=tiles[key]
   const left=(u+1.25)/1536,right=(u+a-1.25)/1536
   const top=1-(v+1.25)/1536,bottom=1-(v+b-1.25)/1536
   const i=cards.length*4
   uv.push(left,bottom,right,bottom,right,top,left,top)
   faces.push(i,i+1,i+2,i+2,i+3,i)
   item.tone=new T.Color()
   cards.push({item,x:w*.5,y:(h??w*b/a)*.5})
   return item
 }
 function finish(){
   const geom=new T.BufferGeometry()
   const pos=new T.BufferAttribute(new Float32Array(cards.length*12),3).setUsage(T.DynamicDrawUsage)
   const col=new T.BufferAttribute(new Uint8Array(cards.length*12),3,true).setUsage(T.DynamicDrawUsage)
   geom.setAttribute('position',pos);geom.setAttribute('color',col)
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(faces)
   geom.boundingSphere=new T.Sphere(new T.Vector3(0,1.53,0),2.74)
   const mat=new T.MeshBasicMaterial({map:letterpress(high),alphaTest:.364,side:T.DoubleSide,vertexColors:true})
   const mesh=new T.Mesh(geom,mat);mesh.name='The paper players'
   holder.add(mesh)
   return ()=>{
     root.updateMatrixWorld()
     let i=0
     for(const q of cards){
       const a=q.item,m=a.matrixWorld.elements
       const t=a.tone
       for(let k=0;k<4;k++){
         const x=(k===1||k===2)?q.x:-q.x,y=k>1?q.y:-q.y
         pos.setXYZ(i,m[12]+x*m[0]+y*m[4],m[13]+x*m[1]+y*m[5],m[14]+x*m[2]+y*m[6])
         col.setXYZ(i++,min(t.r,1),min(t.g,1),min(t.b,1))
       }
     }
     pos.needsUpdate=col.needsUpdate=true
   }
 }
 return {node,card,finish}
}
function carcass(a){
 const box=(x,y,z,w,h,d,f,k=.008)=>a.block(x,y,z,w,h,d,f,k,8,11)
 box(0,.487,0,1.927,.876,1.063,jade,.054)
 box(0,.51,.518,1.821,.758,.071,ink)
 // A beaded marquetry panel on the back faces the main door.
 box(0,1.66,-.526,1.976,1.72,.103,walnut)
 box(0,1.618,-.586,1.782,1.547,.067,gold)
 box(0,1.619,-.615,1.745,1.51,.059,jade)
 for(const i of [-1,1]){
   const x=.912*i
   box(x,1.713,.05,.115,1.664,1.16,port)
   box(x,1.704,.573,.114,1.658,.145,jade)
   for(const dx of [-.041,.041])a.rod([x+dx,.952,.646],[x+dx,2.477,.646],.008,honey,6)
   for(let j=0;j<11;j++)a.oval(x,1.026+j*.133,.644,.019,.019,.019,gold,7,4)
   for(const j of [-1,1]){
     const u=i*.855,v=j*.456
     a.section(u,.025,v,walnut,[[0,0],[0,.114],[.076,.096],[.097,.061],[.188,.065]],11)
     a.section(u,.059,v,gold,[[0,.104],[.029,.104]],11)
   }
   for(let j=0;j<7;j++){
     const y=.18+j*.094
     box(i*.875,y,.555,.037,.092,.028,j%2?port:gold)
   }
   // Half-round inlaid organ pipes.
   for(let j=0;j<6;j++){
     const x=(.58+j*.045)*i,h=.238+.044*(5-j)
     a.rod([x,.164,.583],[x,.164+h,.583],.02,j%2?walnut:tan,7,.02,true)
     a.rod([x,.164+h-.055,.583],[x,.164+h-.022,.583],.022,gold,7)
   }
 }
 for(const [y,w,h,d,col] of [[.161,1.971,.081,1.15,walnut],[.197,1.996,.023,1.174,gold],[.903,2.01,.079,1.316,walnut],[.943,2.034,.031,1.334,honey],[.981,1.993,.047,1.29,jade],
 [2.477,2.028,.084,1.295,walnut],[2.535,2.072,.062,1.34,gold],[2.578,2.005,.036,1.288,port]]){
   box(0,y,.062,w,h,d,col,.012)
 }
 box(0,.741,.568,1.354,.241,.062,port)
 box(0,.442,.568,1.071,.291,.088,sea)
 for(let j=-5;j<=5;j++)box(j*.091,.414,.613,.063,.208,.022,ink)
 for(let i=0;i<4;i++){
   const z=-.012+i*.126
   box(0,1.023,z,1.73,.032,.045,i%2?tan:walnut,.004)
   box(0,1.041,z+.021,1.73,.007,.009,gold,.002)
 }
 // A brass viaduct with linked suspension cables carries the bike.
 box(0,1.214,.209,1.772,.023,.057,walnut,.005)
 box(0,1.222,.237,1.776,.006,.01,honey,.002)
 for(let j=-4;j<=4;j++){
   const x=.193*j
   a.rod([x,1.053,.206],[x,1.212,.206],.009,gold,6)
   if(j<4)for(const d of [0,1]){
     const u=x+.193*d
     a.rod([u,1.153,.216],[x+.091,1.214,.216],.006,tan,5)
   }
 }
 for(const i of [-1,1]){
   // Velvet inside the arch, pleated down the depth of the box.
   for(let j=0;j<10;j++){
     const x=.857*i,z=-.393+j*.103
     a.section(x,1.005,z,j%2?0xa4272b:0x7f222d,
      [[0,.044,.071],[.299,.031,.079],[.619,.022,.048],[1.101,.033,.061],[1.517,.073,.079]],8)
     a.rod([i*.821,1.6,z-.06],[i*.821,1.59,z+.071],.014,gold,6)
     a.rod([i*.831,1.668,z-.06],[i*.831,1.628,z+.071],.005,honey,5)
   }
   for(let j=0;j<9;j++){
     const x=i*(.039+.094*j),h=2.423-.181*x*x
     a.rod([x,2.467,-.443],[x,h,.55],.021,j%2?walnut:0x89342a,6,.042)
     a.rod([x,h,.469],[x,h-.052,.47],.004,gold,6)
     a.oval(x,h-.052,.47,.016,.021,.016,cream,7,5)
   }
 }
 // Slab of vinyl and a label beneath the miniature island.
 a.section(0,1.03,.005,ink,[[0,.466],[.042,.465],[.043,.01]],42)
 for(let j=0;j<6;j++){
   const r=.224+.041*j
   a.section(0,1.073,.005,0x2e4649,[[0,r],[.002,r],[.003,r-.005]],42)
 }
 a.section(0,1.075,.005,red,[[0,.173],[.003,.171],[.003,.01]],28)
}
function curtain(a){
  for(let i=0;i<5;i++){
    const x=.046*i
    a.section(x,1.019,.516,i%2?0xbb3226:0x992022,[[0,.033,.048],[.335,.032,.056],
     [.635,.024,.031],[.78,.037,.033],[1.193,.038,.054],[1.391,.044,.057]],9)
    const k=-.0024*i*i
    a.rod([x-.029,1.671+k,.55],[x+.029,1.671+k,.55],.009,honey,8)
    a.rod([x-.029,1.71+k,.55],[x+.029,1.71+k,.55],.005,gold,6)
    a.rod([x-.029,1.09,.558],[x+.029,1.09,.558],.01,gold,6)
  }
  a.rod([0,1.69,.57],[.037,1.535,.576],.006,honey,6)
  a.section(.037,1.471,.576,gold,[[0,.019],[.052,.007],[.067,.014],[.082,.008]],8)
}
function tower(a){
 const form=(y,h,w,d,c)=>a.block(0,y,0,w,h,d,c,.004,8,16)
 form(.247,.488,.228,.191,tan)
 for(const x of [-1,1])for(const z of [-1,1])a.rod([x*.097,0,z*.088],[x*.097,.476,z*.088],.021,gold,5)
 for(const y of [.071,.268,.451,.489])form(y,.012,.246,.211,cream)
 for(const y of [.464,.494])form(y,.019,.254,.217,port)
 a.section(0,.5,0,jade,[[0,.177,.149],[.04,.148,.117],[.07,.08,.077],[.091,.067,.061]],4)
 a.section(0,.581,0,cream,[[0,.068],[.005,.079],[.016,.066],[.069,.066],[.089,.078]],8)
 for(let j=0;j<7;j++){
   const x=.061*sin(j*TAU/7),z=.061*cos(j*TAU/7)
   a.rod([x,.595,z],[x,.647,z],.013,blue,5)
 }
 a.section(0,.659,0,sea,[[0,.092],[.011,.083],[.039,.059],[.066,.027],[.071,.009]],9)
 a.oval(0,.731,0,.018,.018,.018,gold,8)
 a.rod([0,.731,0],[0,.832,0],.006,cream,6)
 a.block(.047,.801,0,.09,.039,.005,red,.001,8,11)
}
const blue=0x203047
export function mechanism(g,site){
 const top=new T.Group()
 const {card,node,finish}=slips(top,g.quality>0)
 top.position.set(site.target.x,site.y,site.target.z)
 top.name='Loonlight • The pocket island'
 g.scene.add(top)
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight+=diffuseColor.rgb*vec3(.53,.42,.31)*(.91+.09*normal.y);\n#include <opaque_fragment>')
 }
 mat.customProgramCacheKey=()=> 'brass paper theatre'
 function make(fn,x=0,y=0,z=0,owner=top){
   const a=new Sculpt();fn(a)
   const geo=a.finish()
   for(const k of ['uv','skinIndex','skinWeight'])geo.deleteAttribute(k)
   const mesh=new T.Mesh(geo,mat)
   mesh.position.set(x,y,z);owner.add(mesh);return mesh
 }
 make(carcass)
 const drapes=[-1,1].map(i=>make(curtain,i*.801,0,0))
 // The reverse is a concert bill. It faces the other half of the room.
 const poster=node(0,1.628,-.655)
 poster.rotation.y=PI
 card('sky',0,.045,0,1.633,1.308,poster)
 card('trees',0,-.278,.004,1.636,.313,poster)
 card('moon',.238,.129,.007,.617,.615,poster)
 card('geese',-.532,.323,.011,.289,null,poster)
 card('loon',-.102,.03,.016,.643,null,poster)
 card('wing',-.246,.165,.023,.376,null,poster)
 card('water',0,-.369,.031,1.639,.117,poster)
 card('label',0,-.559,.035,1.219,.205,poster)
 card('title',0,.601,.036,1.637,.2,poster)
 card('arch',0,2.303,.589,1.793,.332)
 card('title',0,.755,.617,1.027,.209)
 card('base',0,.246,.621,1.727,.079)
 card('label',0,.362,.628,.671,.121)
 const sky=card('sky',0,1.692,-.451,1.859,1.591)
 const moon=card('moon',.393,1.879,-.409,.613,.613)
 const ridge=card('trees',0,1.277,-.327,1.889,.446)
 const town=card('quay',0,1.176,-.232,1.792,.375)
 const clock=make(tower,-.244,1.09,-.033)
 const towerFace=card('tower',-.244,1.337,.091,.221,.468)
 const hh=card('ray',-.244,1.476,.099,.062,.007)
 const mm=card('ray',-.244,1.476,.105,.091,.006)
 hh.tone.setHex(port);mm.tone.setHex(ink)
 const hour=card('spark',-.244,1.476,.11,.022)
 const trees=[]
 for(const [x,y,z,k,r] of [[-.656,1.307,-.162,.451,.028],[.563,1.261,-.064,.368,.012],
 [-.475,1.229,.099,.313,.012], [.748,1.267,.037,.471,.123],[-.787,1.234,.156,.303,-.116]]){
   const leaf=card('maple',x,y,z,k)
   leaf.rotation.z=r;trees.push({leaf,y})
 }
 const clouds=[card('cloud',-.412,1.864,-.37,.478),card('cloud',.31,1.634,-.298,.804)]
 const flock=card('geese',-.31,2.08,-.301,.354)
 const wave=card('water',0,1.126,.339,1.837,.194)
 const wake=card('waves',0,1.034,.518,1.84,.156)
 const sails=card('sail',.672,1.212,.284,.131,.178)
 const boat=node(-.254,1.127,.419)
 card('ferry',0,.081,0,.519,.164,boat)
 const smoke=Array.from({length:3},()=>card('smoke',0,.19,.004,.081,.052,boat))
 const ferryGear=card('gear',-.043,.084,.007,.073,.072,boat)
 const cyclist=node(-.216,1.305,.209)
 card('bike',0,0,0,.234,.149,cyclist)
 const wheels=[-.072,.071].map(x=>card('wheel',x,-.035,-.003,.084,.084,cyclist))
 const thigh=card('ray',0,0,.002,.058,.018,cyclist),calf=card('ray',0,0,.004,.057,.015,cyclist)
 thigh.tone.setHex(port);calf.tone.setHex(ink)
 const shoe=card('ray',0,0,.005,.029,.012,cyclist)
 const bird=node(.184,1.953,.025)
 const tailWing=node(-.026,.045,-.025,bird)
 const frontWing=node(-.014,.029,.007,bird)
 const far=card('wing',-.142,.12,0,.36,.247,tailWing)
 far.tone.setHex(0xb9e8dc)
 card('loon',0,0,0,.639,.331,bird)
 card('wing',-.128,.093,.001,.381,.261,frontWing)
 const cord=card('ray',0,0,0,.004,1)
 cord.tone.setHex(gold)
 const lamps=[],RR=rng('Lamp launch')
 for(let i=0;i<12;i++){
   const x=(i-5.5)*.141,y=2.341-.169*x*x
   const r=i%3*.014+.083
   const sign=card('seal'+i,x,y,.624,.091,.091)
   const glow=card('star',x+.023,y+.021,.627,.037,.061)
   const lantern=card('lamp',x,1.783,.114+.021*i,r,r*1.61)
   lamps.push({sign,glow,lantern,x,y,phase:RR()})
 }
 const stars=Array.from({length:24},(_,i)=>{
   const x=RR()*1.57-.785,y=1.354+RR()*.934
   const obj=card(i%3?'star':'spark',x,y,-.29+RR()*.45,.036,.052)
   return {obj,x,y,phase:RR()}
 })
 const posts=Array.from({length:8},(_,i)=>{
   const x=(i-3.5)*.104
   const a=card('ray',x,.528,.648,.059,.077),lamp=card('star',x,.534,.651,.027,.039)
   return {a,lamp}
 })
 const left=card('gear',-.687,.626,.626,.344,.344)
 const trim=card('gear',-.537,.482,.62,.148,.148)
 const cogs=card('gear',.684,.655,.633,.389,.389)
 const right=card('gear',.53,.504,.62,.131,.131)
 const crank=make(a=>{
   a.rod([0,0,0],[0,0,.073],.037,gold,11,.03,true)
   a.rod([0,0,.066],[0,.138,.069],.017,cream,8,.026,true)
   a.rod([0,.138,.063],[0,.138,.117],.018,tan,9,.016,true)
   a.oval(0,.138,.144,.046,.046,.069,red,12,8)
   a.oval(0,.138,.203,.02,.02,.021,gold,10,6)
 },.684,.655,.658)
 const upload=finish()
 const wrap=v=>v-floor(v)
 const ramp=x=>smooth(0,1,x)
 function rod(v,a,b){
   const dx=a[0]-b[0],dy=a[1]-b[1]
   v.position.x=(a[0]+b[0])*.5;v.position.y=(a[1]+b[1])*.5
   v.rotation.z=atan2(dy,dx)
   v.scale.x=hypot(dx,dy)/.055
 }
 function pose(q){
   const t=g.time,r=q.travel,a=q.turn,pulse=q.pulse
   const open=q.open,perform=q.shine
   const badges=g.player.badges||[]
   for(let i=0;i<2;i++){
     const dir=i?1:-1,drape=drapes[i]
     drape.position.x=dir*(.571+.217*open)
     drape.scale.x=dir*(1.45-open)
   }
   const b=wrap(r*.076),s=TAU*b
   crank.rotation.z=-a;left.rotation.z=-a*.61;trim.rotation.z=a*1.24
   cogs.rotation.z=-a;right.rotation.z=a*1.78
   const low=.707+.293*open
   sky.tone.setScalar(.697+.303*open)
   moon.position.y=1.683+.279*open+.021*cos(s*.5)
   moon.scale.setScalar(.733+.23*open+.04*pulse)
   moon.tone.setScalar(low)
   ridge.position.y=1.287-.191*(1-open)
   town.position.y=1.176-.117*(1-open)
   town.position.x=.047*sin(s)
   clouds[0].position.x=-.497+.216*sin(s*.46)
   clouds[1].position.x=.38+.139*sin(s*.46-.18)
   flock.position.x=sin(s+.61)*.57
   flock.position.y=2.073+.067*cos(s+.41)
   flock.scale.x=cos(s+.61)<0?-1:1
   const h=.253+.747*ramp(1.14*open)
   clock.scale.y=towerFace.scale.y=h
   towerFace.position.y=1.09+.247*h
   for(const q of [hh,mm,hour]){q.position.y=1.09+.386*h;q.scale.y=h}
   const arm=(v,k,w)=>{
      v.rotation.z=k
      v.position.x=-.244+cos(k)*w*.42
      v.position.y=1.09+.386*h+sin(k)*w*h*.42
   }
   arm(hh,.24-a/12,.062);arm(mm,1.726-a,.091)
   for(const {leaf,y} of trees){
     leaf.scale.y=.34+.66*open
     leaf.position.y=1.063+(y-1.063)*leaf.scale.y
   }
   const bike=s+.74
   const dir=cos(bike)>0?1:-1
   cyclist.position.x=.651*sin(bike)
   cyclist.position.y=1.294+.0026*cos(9*bike)
   cyclist.scale.x=dir*.931;cyclist.scale.y=.931
   for(const w of wheels)w.rotation.z=dir*15*cos(bike+PI*.5)
   const b1=[-.019,.019],joint=[.021+.014*cos(a*2),-.015+.017*sin(a*2)]
   const pedal=[.021*cos(a*2),-.035+.021*sin(a*2)]
   rod(thigh,b1,joint);rod(calf,joint,pedal)
   shoe.position.set(...pedal,.009)
   wave.position.x=.027*cos(s)
   wake.position.x=-.032*sin(s*2.2)
   wake.position.y=1.039+.006*cos(t*2.182)
   boat.position.x=.521*sin(s-.7)
   boat.position.y=1.051+.012*cos(s*6)-.062*(1-open)
   boat.rotation.z=.044*cos(s*6.73)
   boat.scale.x=cos(s-.7)>0?1:-1
   ferryGear.rotation.z=-a*2.11
   for(let i=0;i<smoke.length;i++){
     const f=wrap(t*.57+i/3)
     const q=smoke[i]
     q.position.set(-.053-.103*f,.156+f*.105,.004)
     q.scale.setScalar(.57*sin(f*PI))
   }
   sails.position.x=.41*cos(.5*s+.23)
   sails.rotation.z=.061*sin(t*2)
   bird.position.set(.275*sin(s-.48)-.047,1.756+.233*open+.059*cos(s*2),.062+.017*sin(s))
   bird.scale.setScalar(.517+.483*open+.034*pulse)
   bird.rotation.z=.057*sin(s*2)
   const flap=sin(r*3.78+t*.496)
   frontWing.rotation.x=.797+.526*flap
   frontWing.rotation.z=.13+.293*flap
   tailWing.rotation.x=-.452-.45*flap
   tailWing.rotation.z=-.291+.219*flap
   cord.position.set(bird.position.x,(bird.position.y+2.53)*.5,-.063)
   cord.scale.y=2.53-bird.position.y
   for(let i=0;i<12;i++){
     const {sign,glow,lantern,x,phase}=lamps[i]
     const on=badges.includes(names[i]),now=q.index%12===i
     sign.tone.setScalar(on?1:now?.737:q.wound>i?.474:.112)
     glow.scale.setScalar(on?.87+.43*sin(t*2+phase*PI)+pulse*.463:now?1.132:q.wound>i?.69:0)
     const k=wrap(phase+r*.063+t*.008)
     const size=(on?open:perform*.586)*(i%3===1?1.121:.893)*Math.pow(sin(PI*k),.68)
     lantern.position.set(x+.06*sin(k*10+i),1.261+k*.957,-.212+.014*i)
     lantern.scale.setScalar(size)
     lantern.rotation.z=.152*sin(k*15+i)
   }
   for(const {obj,x,y,phase} of stars){
     const f=wrap(t*.193+phase)
     obj.position.x=x+.026*cos(phase+f*PI)
     obj.position.y=y+.174*(f-.5)
     obj.scale.setScalar((perform+.137+.186*pulse)*sin(f*PI)**2)
   }
   const dark=[0xff7569,0xffdd58,0x37c9bd,0xbd87e5,0xf19335,0x98cca9,0x788ffc,0xd15653]
   for(let i=0;i<8;i++){
     const {a,lamp}=posts[i]
     const n=q.notes[i%q.notes.length],now=i===q.index%8
     a.tone.setHex(dark[n]).multiplyScalar(now?1:.55)
     a.position.y=.519+n*.004
     a.scale.y=.472+n*.081+(now?pulse*.427:0)
     lamp.scale.setScalar(now?1.86:0)
   }
   upload()
 }
 return {pose,top}
}
