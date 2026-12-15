// Lunch, an afternoon in the studio, or something overdue from Archives.
// Hand objects are shared, attached only when someone is using one.
import {cargo,shipment} from './cargo.js'
import * as T from '../vendor/three.module.js'
import {Sculpt,PI,cos,sin,clamp,tint,up} from './sculpt.js'
import {port,honey,iron,cream,navy,brass,spruce,leather,limbs,head} from './outfits.js'
const paints=new Map()
const keys=new Set(['read','sip','garden','phone','play','fish','photo','carry','paddle','peace','wave','cheese','offer','share','five'])
const parchment=0xe6d6bd,aluminium=0xb9c5bb,gunmetal=0x3b4145,lapis=0x326170
let enamel
function object(id,palm=navy){
 const key=id==='cheese'||id==='five'||id==='wave'?id+palm:id
 if(paints.has(key))return paints.get(key)
 const a=new Sculpt(),B=(x,y,z,w,h,d,c,b=.004,n=8)=>a.block(x,y,z,w,h,d,c,b,n),
    O=(x,y,z,w,h,d,c,n=10)=>a.oval(x,y,z,w,h,d,c,n,6),
    R=(p,q,w,c,r2=w,n=5,cap=false)=>a.rod(p,q,w,c,n,r2,cap),
    P=(p,w,c,n=6)=>a.pipe(p,w,c,n)
 if(id==='wave'||id==='five'){
   for(let i=0;i<4;i++){
     const x=(i-1.5)*.019,h=id==='wave'?.109-.013*Math.abs(i-1.2):.093-.018*Math.abs(i-1.2)
     R([x,-.025,0],[x*1.34,-h,0],.012,palm,.01,7)
     O(x*1.34,-h,0,.01,.012,.011,palm,7)
   }
 }else if(id==='peace'){
   // Two cloth fingers and a grin. These live on the same node as the
   // head, the hand IK uses the corresponding pose-relative contact.
   for(const k of [-1,1]){
     const x=.298,z=-.148
     const tip=x+k*.052-.009
     R([x+.013*k,.088,z],[tip,.182,z],.017,navy,.015,9)
     O(tip,.181,z,.015,.017,.016,navy)
     O(x+.019*k,.058,z-.032,.022,.021,.019,navy)
   }
   for(let j=0;j<=16;j++){
     const u=(j-8)/8,x=.043*u
     const h=.039+.006*u*u,d=.009+.036*u*u
     const z=-.145+.009*u*u
     const n=a.v.length/3
     a.pt(x,h,z,0,.1,-1,0x532625)
     a.pt(x,d,z+.002,0,-.1,-1,0x50201d)
     if(j)a.index.push(n-2,n,n+1,n-2,n+1,n-1)
   }
   P([[-.032,.038,-.139,.001],[-.024,.035,-.143],[-.009,.034,-.146],[.009,.034,-.146],[.024,.035,-.143],[.032,.038,-.139,.001]],.0036,cream)
   O(-.002,.015,-.144,.014,.005,.003,0xcd604d)
 }else if(id==='cheese'){
   for(const s of [-1,1]){
     for(const k of [-1,1]){
       const x=.269*s,tip=x+k*.053+.014*s
       R([x+.014*k,.049,-.121],[tip,.151,-.121],.014,palm,.012,8)
       O(tip,.151,-.121,.012,.015,.013,palm,9)
       O(x+.013*k,.018,-.153,.017,.022,.016,palm,9)
     }
   }
 }else if(id==='offer'){
   // A cut-glass salver, parchment and an iced maple shortbread.
   R([0,-.018,0],[0,-.011,0],.098,brass,.113,17,true)
   R([0,-.011,0],[0,-.004,0],.113,cream,.117,17,true)
   B(0,-.002,0,.155,.004,.142,parchment,.001,5)
   R([0,0,0],[0,.018,0],.075,0xbc6537,.075,14,true)
   R([0,.017,0],[0,.024,0],.075,0xeeb562,.073,14,true)
   O(0,.024,0,.059,.006,.059,cream)
   const syrup=0xb8382c
   for(const s of [-1,1]){
     O(s*.027,.031,-.001,.017,.004,.012,syrup)
     R([0,.032,.023],[s*.041,.033,-.015],.013,syrup,.003)
     R([0,.032,.014],[s*.019,.031,-.03],.011,syrup,.003)
   }
   R([0,.032,.041],[0,.032,-.045],.006,syrup,.005)
   R([0,.032,.013],[0,.033,-.045],.017,syrup,.003)
 }else if(id==='share'){
   const cloth=0x922a2e,foil=0xf2bc56
   B(0,0,0,.183,.224,.043,parchment,.004,8)
   for(const s of [-1,1])B(0,0,s*.024,.189,.235,.008,cloth,.003)
   B(-.091,0,0,.018,.236,.057,0x76272c,.005)
   for(const s of [-1,1]){
     for(let j=0;j<2;j++)B(-.091,s*(.078+j*.018),0,.023,.008,.062,foil,.002)
     B(0,s*.096,-.029,.152,.004,.003,foil,.001)
     B(.076*s,0,-.029,.004,.196,.003,foil,.001)
   }
   B(0,.063,-.029,.109,.012,.004,cream)
   B(.013,.047,-.029,.082,.006,.004,cream)
   O(.004,-.009,-.029,.033,.039,.003,foil)
   O(.004,-.014,-.033,.023,.009,.003,cloth)
   O(-.008,-.005,-.033,.008,.009,.003,cloth)
   B(0,-.071,-.031,.098,.007,.003,foil,.001)
   B(.048,-.122,-.007,.022,.053,.004,spruce)
 }else if(id==='read'){
   R([0,-.115,0],[0,.115,0],.021,port)
   for(const s of [-1,1])a.at(.075*s,0,.021,[0,-.22*s,0],()=>{
     B(0,0,0,.149,.235,.032,port)
     B(0,0,.013,.133,.213,.039,parchment)
     B(0,0,.033,.133,.209,.004,cream)
     if(s>0){
       O(.011,.014,-.017,.038,.039,.003,honey)
       B(0,.076,-.018,.098,.013,.004,cream)
       B(0,.058,-.018,.072,.005,.004,cream)
       O(.016,.006,-.02,.048,.016,.003,iron)
     }
     for(let j=0;j<8;j++)B(0,.071-.017*j,.036,.105-(j%4)*.008,.003,.003,j===0?port:0x9e927e,.001,4)
   })
   B(.029,-.108,.036,.012,.047,.005,spruce)
 }else if(id==='sip'){
   a.section(0,0,0,spruce,[[-.088,0],[-.086,.046],[.082,.061],[.086,.055]],14)
   a.section(0,0,0,cream,[[.044,.06],[.076,.063],[.083,.065],[.089,.065],[.091,.061],[.092,0]],14)
   a.section(0,0,0,leather,[[-.039,.053],[.025,.058]],14)
   O(0,-.011,-.055,.022,.023,.003,honey)
   R([0,.093,-.032],[0,.107,-.032],.014,cream,.012,7,true)
 }else if(id==='photo'){
   B(0,0,0,.198,.116,.067,iron,.012,12)
   B(0,.039,0,.202,.027,.069,aluminium)
   B(0,.064,0,.074,.036,.064,iron)
   R([0,0,-.032],[0,0,-.122],.049,gunmetal,.057,14,true)
   R([0,0,-.116],[0,0,-.135],.056,iron,.058,14,true)
   O(0,0,-.139,.046,.046,.009,lapis,14)
   O(.014,.02,-.147,.016,.009,.004,0x9ec3cc)
   B(.067,.021,-.039,.021,.015,.01,0xdf492f)
 }else if(id==='phone'){
   B(0,0,0,.085,.164,.018,iron,.008,12)
   B(0,0,.011,.077,.152,.008,0x8bbfc2,.003,12)
   B(0,-.044,.016,.067,.032,.005,port)
   B(-.011,.007,.016,.049,.021,.003,cream)
   B(.008,.037,.016,.047,.021,.003,cream)
   O(.021,.059,-.009,.011,.011,.006,lapis)
 }else if(id==='play'){
   // Laminated top, curved waist, sound hole, brass frets and steel strings.
   for(const [x,r] of [[-.547,.175],[-.377,.121]]){
     O(x,0,0,r*.97,r,.071,0x74391e,18)
     O(x,0,-.041,r*.945,r*.971,.034,0xd39642,18)
   }
   O(-.389,0,-.075,.051,.051,.004,iron)
   B(-.418,0,-.078,.263,.013,.009,0x894123)
   B(-.551,0,-.087,.029,.142,.018,leather)
   B(-.077,0,-.048,.487,.074,.041,leather,.01)
   B(-.098,0,-.076,.463,.067,.016,iron)
   B(.188,0,-.051,.132,.092,.056,0x783a24)
   for(let j=0;j<10;j++){
     const x=-.281+j*.044
     R([x,-.033,-.085],[x,.033,-.085],.002,brass)
   }
   for(let j=0;j<4;j++){
     const y=-.024+j*.016
     R([-.56,y,-.094],[.181,y,-.094],.0014,parchment,.0014,4)
   }
   for(const s of [-1,1])for(let j=0;j<3;j++)O(.15+j*.035,s*.051,-.05,.009,.012,.013,aluminium,5)
 }else if(id==='garden'){
   const sea=0x267269
   a.section(0,0,0,sea,[[-.091,0],[-.09,.129],[.07,.126],[.086,.096],[.078,.06]],16)
   a.section(0,0,0,iron,[[.074,.073],[.074,0]],14)
   a.section(0,0,0,brass,[[.04,.128],[.051,.128]],16)
   P([[-.094,.074,0],[-.094,.155,0],[-.054,.187,0],[.114,.189,0],[.157,.152,0],[.156,.05,0],[.094,.007,0]],.011,sea)
   R([-.089,-.061,0],[-.366,.123,0],.035,sea,.017,8)
   R([-.354,.115,0],[-.402,.151,0],.024,brass,.056,10,true)
   R([-.402,.151,0],[-.411,.158,0],.054,gunmetal,.054,10,true)
 }else if(id==='fish'||id==='angling'){
   R([.074,.016,-.013],[-.05,-.085,.143],.018,leather)
   P([[-.033,-.03,.021,.011],[.073,.169,-.35,.009],[.168,.357,-.74,.008],[.248,.48,-1.17,.006],[.29,.511,-1.55,.004]],.006,spruce)
   O(.024,-.042,-.039,.045,.047,.041,brass)
   if(id==='fish')R([.29,.511,-1.55],[.29,-1.19,-1.55],.0018,0xaeb58e,.0018,4)
   if(id==='fish')O(.29,-1.168,-1.55,.024,.039,.024,0xed5433)
 }else if(id.startsWith('crate-')){
   cargo(a,id,B,R,O)
 }else if(id==='carry'){
   B(0,0,0,.393,.24,.241,0xb88351,.006)
   B(0,.121,0,.054,.004,.243,0xe4b783)
   B(0,.096,-.121,.054,.051,.004,0xe4b783)
   B(.089,.043,-.122,.096,.078,.004,cream)
   for(let j=0;j<4;j++)B(.088,.064-j*.013,-.125,.072-j*.004,.005,.005,iron,.001)
   B(-.115,-.052,-.124,.079,.065,.006,port)
   R([-.139,-.053,-.127],[-.09,-.053,-.127],.004,cream)
 }else if(id==='paddle'){
   R([0,-.498,0],[0,.631,0],.018,0xb67536,.015,10)
   R([-.059,.619,0],[.059,.619,0],.022,leather,.023,10,true)
   a.section(0,0,0,0xd09554,[[-.93,0,0],[-.917,.021,.067],[-.858,.027,.091],[-.715,.021,.095],[-.515,.017,.051],[-.428,.018,.015]],10)
   a.section(0,0,0,port,[[-.827,.027,.095],[-.745,.024,.098]],10)
   a.section(0,0,0,cream,[[-.767,.025,.098],[-.749,.026,.098]],10)
   R([0,-.836,0],[0,-.396,0],.029,0x9c5d30,.018,7)
 }
 const g=a.finish()
 g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight')
 paints.set(key,g)
 return g
}

export function accessory(rig,p,time){
 const tool=p.mode==='canoe'&&!(p.gesture==='fish'&&p.angling)?'paddle':p.mode==='bike'||p.mode==='swim'?'':p.highFive?'five':p.gesture==='phone'?(rig.hero?'':'read'):p.gesture
 const waving=tool==='wave'
 const open=waving&&!rig.layers?.mittens&&(p.mode==='foot'?
   !p.holdRight&&!p.umbrella&&!p.climb&&!p.sportPose&&(rig.hero||p.distance<16):
   rig.hero&&p.mode==='seat'&&(!p.loonRide||(p.birdSeat??1)<=.817))
 if(p.slopeMove||!keys.has(tool)||tool==='sip'&&rig.hero&&p.sip!=null||waving&&!open||!rig.hero&&p.distance>35){
   if(rig.prop)rig.prop.visible=false
   return
 }
 let part=rig.prop
 if(!part){
   part=rig.prop=new T.Mesh(object(tool),enamel??=new T.MeshStandardMaterial({vertexColors:true,roughness:.72}))
   rig.root.add(part)
 }
 part.visible=true
 part.castShadow=part.receiveShadow=(p.distance??0)<11
 part.geometry=object(tool==='carry'?shipment(p.carryAs||p.role):tool==='fish'&&p.angling?'angling':tool,rig.hero?navy:rig.appearance.skin)
 const l=rig.bones[limbs[0].hand].position,r=rig.bones[limbs[1].hand].position
 part.position.lerpVectors(l,r,.5)
 part.rotation.set(0,0,0)
 part.scale.set(1,1,1)
 if(tool==='five'){
   const k=clamp(Math.min(p.highFive.t-.092,.892-p.highFive.t)*6)
   if(k<=0){part.visible=false;return}
   const palm=rig.bones[limbs[p.highFive.side===-1?0:1].hand]
   part.position.copy(palm.position)
   part.quaternion.copy(palm.quaternion)
   part.scale.y=k
 }else if(tool==='wave'){
   if(p.mode==='foot'){
     part.scale.y=clamp((r.y-rig.bones[0].position.y-.266)*2.72)
     if(part.scale.y<.03){part.visible=false;return}
   }
   part.position.copy(r)
   part.quaternion.copy(rig.bones[limbs[1].hand].quaternion)
 }else if(tool==='cheese'||tool==='peace'){
   if(tool==='cheese'&&rig.cue?.opacity<.902){part.visible=false;return}
   part.position.copy(rig.bones[head].position)
   part.quaternion.copy(rig.bones[head].quaternion)
 }else if(tool==='offer'){
   part.position.y+=.052;part.position.z-=.031
   part.rotation.x=-.318
   if(rig.cue)part.scale.setScalar(rig.cue.opacity)
 }else if(tool==='share'){
   part.position.y+=.064;part.position.z-=.018
   part.rotation.x=-.199
   if(rig.cue)part.scale.setScalar(rig.cue.opacity)
 }else if(tool==='read'){
   part.position.z-=.033
   part.rotation.set(-.57,.235,0,'YXZ')
 }else if(tool==='sip'){
   part.position.copy(r)
   part.position.x-=.028
   const tilt=clamp((r.y-rig.bones[0].position.y-.421)*11)
   part.rotation.x=.59*tilt
 }else if(tool==='phone'){
   part.position.copy(r)
   part.position.x-=.025
   part.rotation.x=-.537
   part.rotation.y=-.23
 }else if(tool==='carry'){
   part.rotation.x=.023
 }else if(tool==='play'){
   part.position.copy(r)
   part.position.z+=.051
   part.rotation.z=.349+.021*sin(time*4.37)
 }else if(tool==='garden'){
   part.position.y-=.081
   part.rotation.z=.282+.15*sin(time*3.3)
 }else if(tool==='paddle'){
   part.position.copy(rig.paddle.bottom)
   part.quaternion.setFromUnitVectors(up,rig.paddle.axis)
   if(rig.paddle.flat)part.rotateY(1.571*rig.paddle.flat)
 }else if(tool==='photo')part.rotation.x=.046
}
