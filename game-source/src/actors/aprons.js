// The same people staff the counter and sit across from you. Workwear
// fits over the existing shirt, keeping the familiar hair, scarf and bag.
// Shared shapes are attached at the chest so arms and legs remain free.
import * as T from '../vendor/three.module.js'
import {Sculpt,tint} from './sculpt.js'
import {core,cream,fir,brass,leather,buckskin} from './outfits.js'
const roster={
 bell:'pass',archives:'pass',stage:'press',union:'pass',gannet:'pass',harvey:'pass',
 press:'pass',fm:'pass',pavilion:'pass',arena:'pass',astro:'pass',stars:'pass',
 glass:'garden',orchid:'garden',coops:'garden',pond:'garden',till:'linen',apiary:'linen',
 aquatic:'lake',field:'lake',lifeguard:'lake',boathouse:'lake',rescue:'lake',geology:'tools',
 works:'press',gallery:'paint',prints:'paint',sleeves:'sew',kite:'tools',bike:'tools',
 corral:'tools',wool:'tools',chippy:'linen',spoon:'linen',fix:'press',mill:'tools',
 mugs:'coffee',bagel:'linen',owl:'coffee',dive:'coffee',butter:'berry',apples:'berry'
}
const roles={
 'Clock restorer':'tools','Mechanical design':'tools','Acoustics engineer':'tools',
 'Press operator':'press','Artist in residence':'paint','Garden assistant':'garden',
 'Chemistry':'linen','Astronomy club':'pass','Boat loans':'lake','Water safety':'lake',
 'Baker':'linen','Barista':'coffee','Pastry cook':'berry','Fishmonger':'linen',
 'Farm volunteer':'garden','Market gardener':'garden','Swim coach':'lake'
}
const wardrobe=new Map()
const apron={coffee:0x294d52,linen:0xf5ebcc,garden:0x436842,berry:0x943144,tools:0x9c502c,
 sew:0x673645,paint:0xe0c08c,press:0x253648}
const red=0xad3624,teal=0x1e686d,iron=0x27293a,steel=0xa9bbc9,yellow=0xf7a22c
const tools=new Set(['tools','sew','paint','press','garden'])
export function livery(n){
 const s=n.slot
 if(!s||s.seat)return
 if(s.cargo)return 'press'
 if(s.staff){
   if(s.home==='market')return roles[n.role]
   return roles[n.role]||roster[s.home]
 }
 if(s.interior&&['Boat loans','Farm volunteer','Water safety','Chemistry'].includes(n.role))return roles[n.role]
}
function pocket(a,bg,ox){
 const contrast=bg===apron.linen||bg===apron.paint?fir:cream
 const x=ox
 a.block(x,.071,-.17,.249,.108,.023,bg,.01,14)
 a.block(x,.103,-.182,.244,.012,.006,contrast,.002,8)
 for(const d of [-1,1]){
   a.block(x+d*.031,.053,-.183,.003,.071,.003,contrast,.001,4)
   a.oval(x+d*.108,.102,-.189,.005,.005,.003,brass,6)
 }
}
function toolsIn(a,job){
 const z=-.17
 if(job==='tools'){
   a.block(.083,.148,z,.033,.125,.012,buckskin,.002,7)
   for(let i=0;i<7;i++)a.block(.094,.136+.01*i,z-.007,i%2?.009:.015,.002,.002,iron,.001,4)
   a.rod([-.074,.101,z],[-.08,.174,z],.011,steel,7)
   for(const d of [-1,1])a.rod([-.08,.171,z],[-.08+.02*d,.19,z],.008,steel,6)
 }else if(job==='garden'||job==='paint'){
   const leaf=job==='garden'
   for(let j=0;j<3;j++){
     const x=.074+(j-1)*.023,y=.178+.015*(j%2)
     a.rod([x,.092,z],[x+.009*(j-1),y,z],.006,leaf?fir:leather,5)
     a.oval(x+.009*(j-1),y,z,.012,.024,.014,leaf?(j%2?0x50992e:0xabc450):[red,teal,yellow][j],7)
   }
   if(!leaf)for(let j=0;j<5;j++)a.oval(-.076+(j%2)*.03,.127+j*.026,z,.007+j*.001,.011,.005,[fir,red,yellow,teal,iron][j],7)
 }else if(job==='sew'){
   a.block(.079,.122,z,.062,.088,.043,red,.019,12)
   for(let j=-1;j<=1;j++){
     a.rod([.079+j*.013,.148,z],[.079+j*.023,.194,z],.002,steel)
     a.oval(.079+j*.023,.194,z,.007,.008,.007,[cream,teal,yellow][j+1],6)
   }
   a.block(-.067,.125,z,.072,.113,.019,cream)
   for(let j=-1;j<=1;j++)a.block(-.067,.128+j*.015,z-.01,.052,.006,.005,j===1?red:fir)
 }else{
   for(const j of [-1,1]){
     a.block(-.066+j*.013,.139,z,.019,.097,.014,j<0?red:steel,.003)
     a.block(-.066+j*.013,.179,z-.008,.016,.004,.006,brass,.002)
   }
   a.block(.079,.107,z,.067,.082,.026,cream)
   a.block(.079,.134,z-.014,.039,.011,.004,iron)
 }
}
function smock(a,job){
 const field=apron[job],dark=tint(field,.67)
 const trim=job==='linen'?fir:job==='garden'?buckskin:cream
 // Two rolled collar straps meet a lower apron, tied above the hip.
 a.section(0,0,0,dark,[[.017,.186,.133],[.058,.214,.151],[.104,.205,.147],[.116,.188,.142]],14,2.57)
 a.block(0,.151,-.145,.279,.35,.036,field,.027,16)
 a.block(0,.304,-.165,.259,.014,.005,trim,.002,6)
 for(const d of [-1,1]){
   a.pipe([[d*.103,.305,-.159],[d*.108,.401,-.137],[d*.102,.481,-.107],[d*.105,.501,-.052]],.013,trim,7)
   a.oval(d*.104,.303,-.174,.011,.011,.005,brass,7)
   a.rod([d*.113,.058,-.15],[d*.189,.089,-.067],.014,field,6)
 }
 if(tools.has(job))toolsIn(a,job)
 else{
   // A folded side towel, double stitched over a canvas strap.
   a.block(-.127,.047,-.179,.059,.193,.021,job==='linen'?teal:cream,.007,9)
   for(const k of [0,1])a.block(-.127,-.027+.013*k,-.19,.058,.006,.003,job==='linen'?cream:red)
 }
 pocket(a,field,0)
}
function floatCoat(a){
 const orange=0xe35818
 for(const d of [-1,1]){
   const x=.091*d
   a.block(x,.253,-.136,.157,.342,.089,orange,.034,14)
   a.pipe([[x,.379,-.123],[d*.111,.479,-.083],[d*.111,.483,.052]],.053,orange,9)
   a.block(x,.36,-.182,.086,.034,.01,cream,.004)
   a.block(x,.085,-.137,.164,.06,.081,orange,.018)
 }
 for(const y of [.109,.177]){
   a.block(0,y,-.186,.319,.025,.012,iron,.003)
   a.block(0,y,-.193,.062,.043,.019,steel,.003)
   a.block(0,y,-.204,.032,.026,.006,iron,.002)
 }
}
function pass(a){
 // A volunteer's old ferry ticket punch clipped to the back of the pass.
 for(const d of [-1,1]){
   a.pipe([[d*.109,.448,-.119],[d*.078,.368,-.161],[d*.01,.294,-.173]],.009,buckskin,6)
 }
 a.block(0,.245,-.167,.105,.123,.018,cream,.011,12)
 a.block(0,.241,-.176,.096,.104,.007,fir,.006,10)
 a.block(0,.302,-.181,.037,.019,.012,brass,.003,7)
}
function cut(job){
 const a=new Sculpt()
 if(job==='pass')pass(a)
 else if(job==='lake')floatCoat(a)
 else smock(a,job)
 const geo=a.finish()
 geo.deleteAttribute('skinWeight');geo.deleteAttribute('skinIndex')
 return geo
}
export function workwear(rig,job,v){
 const coat=rig.apron
 if(!job){
   if(coat)coat.visible=false
   return
 }
 let geo=wardrobe.get(job)
 if(!geo){geo=cut(job);wardrobe.set(job,geo)}
 if(!coat){
   const shop=rig.apron=new T.Mesh(geo,rig.mesh.material)
   shop.receiveShadow=true
   shop.name='Working clothes'
   rig.bones[core].add(shop)
 }else{
   coat.visible=true;coat.geometry=geo;coat.material=rig.mesh.material
 }
 rig.apron.scale.x=.42+.58*v.width
}
