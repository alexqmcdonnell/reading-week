// The field camera clips to the right strap. A library loan peeks through
// the top beside the brass zip. Two tabs under the pack hold the Golden
// Loon between showers. The front pocket stays free for the club pins.
import * as T from '../vendor/three.module.js'
import {Sculpt,hash,PI,tau,sin,cos} from './sculpt.js'
import {pack,cream,honey,iron,brass,port,leather} from './outfits.js'
import {amount} from './umbrella.js'
const sets=new Map()
let finish
const silver=0xd8d4c5,ink=0x19202d,lacquer=0x294450
function camera(a){
 a.at(.184,.019,.134,[.136,.142,-.124],()=>{
   const B=(...args)=>a.block(...args)
   const R=(z0,z1,r,c,n=12)=>a.rod([-.009,0,z0],[-.009,0,z1],r,c,n,r,true)
   // Full-grain leather half-case, polished alloy cap, rangefinder,
   // two focusing rings and a glint of blue from the coated glass.
   B(0,0,0,.118,.071,.044,iron,.009,12)
   B(0,.026,0,.119,.021,.044,silver,.006,8)
   B(-.034,.038,.001,.044,.008,.035,iron,.003,8)
   B(-.026,.042,.003,.027,.014,.026,silver,.002,8)
   B(.028,.025,.022,.023,.012,.007,ink,.002,8)
   B(.031,.026,.026,.013,.009,.003,0x438995,.001,4)
   B(-.046,.025,.023,.009,.008,.004,port,.001,4)
   B(.044,-.002,.024,.017,.035,.011,leather,.004,8)
   B(0,-.031,-.001,.125,.017,.052,leather,.004,8)
   B(0,-.024,-.014,.122,.032,.032,leather,.006,8)
   a.section(.038,.039,-.002,silver,[[-.006,.011],[.005,.011],[.005,.009],[.009,.008],[.009,0]],11)
   R(.017,.035,.031,ink)
   R(.035,.058,.027,silver,16)
   R(.039,.047,.028,iron,16)
   R(.051,.073,.026,ink,16)
   R(.069,.074,.027,brass,16)
   R(.074,.078,.023,lacquer,16)
   a.oval(-.009,0,.078,.019,.019,.004,0x203c62,13,6)
   a.oval(-.014,.006,.082,.008,.006,.001,0x66a7b5,9,4)
   a.oval(-.02,.008,.083,.003,.003,.001,cream,6,4)
   for(const s of [-1,1]){
     a.pipe([[s*.054,.027,-.013],[s*.051,.059,-.029],[s*.042,.081,-.032],[-.047,.092,-.042],[-.063,.092,-.069]],.006,leather,6)
     a.oval(s*.055,.015,.019,.004,.004,.006,brass,6,4)
     a.oval(s*.054,-.029,.026,.004,.003,.002,brass,6,4)
   }
 })
}
function reader(a,source){
 const shade=[port,0x2c454e,0x266350,0x904537][source]
 a.at(.036,.175,.049,[-.068,-.097,-.095],()=>{
   const B=(...args)=>a.block(...args)
   B(0,0,0,.126,.138,.025,cream,.003,8)
   for(const k of [-1,1]){
     B(0,0,k*.0145,.135,.144,.005,shade,.002,6)
     B(k*.056,.04,.018,.002,.049,.002,brass,.0006,4)
   }
   B(-.069,0,0,.009,.142,.035,shade,.004,8)
   for(let j=0;j<2;j++)B(-.069,.048-.013*j,0,.011,.005,.037,honey,.001,4)
   B(0,.063,.018,.114,.002,.002,brass,.0004,4)
   B(0,.046,.018,.084,.007,.002,cream,.0006,4)
   B(0,.032,.018,.057,.004,.002,cream,.0005,4)
   B(.039,.071,.005,.018,.014,.011,0xe6ba3c,.002,5)
   a.oval(0,.014,.019,.016,.012,.002,brass,9,5)
 })
}
function folded(a){
 a.at(.011,-.212,.109,[0,.033,-PI*.5-.038],()=>{
   const x=(y,r)=>[y,r,r]
   a.section(0,0,0,0xeca628,[x(-.123,.008),x(-.086,.021),x(.061,.033),x(.133,.032),x(.143,.024),x(.134,0)],12)
   for(let j=0;j<10;j++){
     const u=tau*j/10
     const p=(y,r)=>[r*cos(u),y,r*sin(u)]
     a.pipe([p(-.117,.013),p(-.044,.027),p(.106,.031),p(.135,.031)],.005,j%2?honey:0xf5b12f,5)
     a.oval(...p(.136,.031),.004,.006,.004,brass,5,4)
   }
   a.section(0,0,0,port,[x(-.105,.009),x(-.096,.02),x(-.092,.021)],12)
   a.section(0,0,0,iron,[x(-.132,.005),x(-.121,.006)],8)
   a.section(0,0,0,cream,[x(.076,.036),x(.083,.036)],12)
   a.section(0,0,0,port,[x(.087,.036),x(.101,.036)],12)
   a.rod([0,.118,0],[0,.161,0],.014,leather,8)
   const hook=[[0,.155,0],[0,.178,0]]
   for(let i=1;i<=8;i++)hook.push([0,.178+.025*sin(PI*i/8),-.025+.025*cos(PI*i/8)])
   hook.push([0,.157,-.05])
   a.pipe(hook,.009,0x72442a,7)
   a.oval(0,.157,-.05,.009,.01,.009,brass,8,4)
   for(const s of [-1,1]){
     const y=.003+s*.063
     a.section(0,0,0,leather,[x(y-.011,.036),x(y+.011,.036)],12)
     a.block(-.027,y,-.038,.047,.019,.08,leather,.003,5)
     a.block(0,y,.035,.021,.019,.006,brass,.002,6)
   }
 })
}
function make(mask){
 if(sets.has(mask))return sets.get(mask)
 const a=new Sculpt()
 if(mask&1)camera(a)
 if(mask&2)folded(a)
 if(mask&4)reader(a,mask>>3)
 const geo=a.finish()
 geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.deleteAttribute('uv')
 sets.set(mask,geo)
 return geo
}
function colour(source){
 let n=0
 for(const c of String(source))n=(n*31+c.charCodeAt(0))|0
 return hash(n)%4
}
export function equipment(rig,p){
 const active=amount(p)>.213
 if(rig.book!==p.book){rig.book=p.book;rig.binding=p.book?colour(p.book):0}
 const mask=(p.hasLens&&p.gesture!=='photo'?1:0)|(p.hasUmbrella&&!active?2:0)|(p.book?4+(rig.binding<<3):0)
 if(rig.kit===mask)return
 rig.kit=mask
 if(!mask){
   if(rig.travel)rig.travel.visible=false
   return
 }
 const geo=make(mask)
 if(!rig.travel){
   finish??=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.113})
   const item=rig.travel=new T.Mesh(geo,finish)
   item.name='What you brought'
   item.receiveShadow=true
   rig.bones[pack].add(item)
 }
 rig.travel.geometry=geo
 rig.travel.visible=true
}
