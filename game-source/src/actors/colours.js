// In the tin at the back of every studio sits an absurdly small version
// of the work. The first colleague to spot a matching crest pins it on.
import * as T from '../vendor/three.module.js'
import {Sculpt,PI,tau,cos,sin,clamp} from './sculpt.js'
import {pack,fir,cream,iron,port} from './outfits.js'
const gold=0xe8a744,bright=0xffd680,dark=0x743c20,shale=0x264553,glint=0x9ce4ef
export const keepsakes={
 bell:'Foundry bell',archives:'Pocket atlas',houses:'Spare key',trade:'Counting frame',
 pedal:'Penny-farthing',paddle:'Cedar paddle',jump:'Brass cog',wild:'Spruce sprig',
 social:'Paper plane',hike:'Compass',sky:'Little Dipper',music:'Quavers',
 art:'Paintbrush',sport:'Pigskin',kitchen:'Sunny-side up',photo:'Box camera'
}
export const keepsakeNote=key=>'Pinned “'+keepsakes[key]+'” to my pack.'
const cache=new Map()
let finish
function casting(key){
 // A bit of enamel and rolled wire. The drawings use millimetres.
 const a=new Sculpt()
 const rod=(x,y,u,v,r,c=gold,z=0)=>a.rod([x,y,z],[u,v,z],r,c,7,r,true)
 const dot=(x,y,r,c,z=0)=>a.oval(x,y,z,r,r,r,c,9,5)
 const box=(x,y,w,h,c,z=0,d=6)=>a.block(x,y,z,w,h,d,c,1.05,8)
 const loop=(x,y,r,w=4,c=gold,z=0)=>a.at(x,y,z,[0,PI*.5,0],()=>a.ring(0,0,0,r,w,c,24))
 const plate=(x,y,r,c,z=0,d=3)=>a.oval(x,y,z,r,r,d,c,19,7,3.1)
 const path=(c,r,...pts)=>{
   for(let i=2;i<pts.length;i+=2)rod(pts[i-2],pts[i-1],pts[i],pts[i+1],r,c)
 }
 loop(0,0,8,2.7)
 // A forest green ribbon threaded through a brass eyelet.
 rod(-4,-3,-39,-47,6,fir)
 rod(-8,-1,-42,-44,2,bright,4)
 loop(-42,-49,8,2.8)
 rod(-46,-53,-53,-65,3)
 a.at(-62,-101,9,[0,.052,-.207],()=>{
   // The chain is physically joined to the tallest point of the token.
   a.rod([1,37,-9],[0,29,0],2.96,gold,7,2.74,true)
   loop(0,37,6,2.45,gold,-3)
   switch(key){
     case 'archives':
       box(0,0,69,77,gold,0,21);box(1,0,61,68,cream,1,20)
       box(0,1,62,70,port,11,6)
       box(-25,1,4,69,gold,15)
       for(let j=0;j<2;j++)box(3,19-j*8,32,3,bright,15)
       box(7,-13,14,14,gold,15)
       box(9,-39,9,17,fir)
       break
     case 'houses':
       loop(0,18,20,6);loop(0,24,7,3,bright)
       rod(0,-2,0,-47,6);rod(-4,-3,-4,-47,1.5,bright,5)
       for(let j=0;j<2;j++)box(10,-24-18*j,j?24:17,9,gold,0,11)
       break
     case 'trade':
       for(const d of [-1,1]){box(d*34,0,7,71,gold);box(0,d*34,71,7,gold)}
       for(let i=0;i<3;i++){
         const y=20-i*20
         rod(-31,y,31,y,1.6,bright)
         for(let j=0;j<4;j++)a.oval(-26+j*10+(j>i?21:0),y,0,5,8,6,j>i?port:bright,7)
       }
       break
     case 'pedal':
       loop(9,-1,33,4)
       for(let i=0;i<5;i++)rod(9-31*cos(i*.63),31*sin(i*.63),9+31*cos(i*.63),-31*sin(i*.63),1,bright)
       dot(9,-1,5,gold,4)
       loop(-33,-23,12,3)
       path(gold,3,-33,-21,-29,11,-9,32,9,31,9,0)
       rod(10,30,4,41,3);rod(4,41,20,41,3)
       break
     case 'paddle':
       a.at(0,-1,0,[0,0,.385],()=>{
         box(0,26,7,62,gold)
         box(0,54,24,8,dark)
         a.section(0,-14,0,gold,[[-42,0,0],[-37,15,4],[-29,19,6],[6,18,6],[18,6,3],[19,0,0]],12)
         box(0,-27,33,12,fir,0,13);box(0,-17,33,4,cream,0,13)
       })
       break
     case 'jump':
       loop(0,0,27,9)
       for(let i=0;i<9;i++)a.at(0,0,0,[0,0,tau*i/9],()=>box(0,35,14,14,gold,0,14))
       loop(0,0,19,2.2,bright,5)
       break
     case 'wild':
       rod(-4,-36,1,39,5)
       for(let j=0;j<4;j++)for(const d of [-1,1]){
         const y=24-14*j
         rod(0,y,d*(15+j*6),y-12-j*2,6,j%2?gold:fir)
         dot(d*(14+j*6),y-13-j*2,3.7,bright,4)
       }
       break
     case 'social':
       for(const z of [0,3])for(const d of [-1,1]){
         const i=d*34
         const pts=[[0,39,z],[i,-20,z],[0,-8,z+7]]
         const f=d===1?[0,2,1]:[0,1,2]
         const v=a.v.length/3
         for(const p of pts)a.pt(...p,d*.33,.1,1,cream,1)
         a.index.push(...f.map(j=>v+j))
         rod(0,39,i,-20,2.1,gold,z)
         rod(i,-20,0,-8,2,gold,z)
       }
       rod(0,39,0,-35,4,gold,7)
       break
     case 'hike':
       plate(0,0,34,cream);loop(0,0,34,5)
       for(let j=0;j<8;j++)a.at(0,0,0,[0,0,j*.785],()=>box(0,25,2,j%2?4:8,fir,3,2))
       a.rod([0,0,5],[12,22,5],7,port,6,1)
       a.rod([0,0,5],[-12,-22,5],7,fir,6,1)
       dot(0,0,4,gold,9)
       break
     case 'sky':{
       const stars=[[34,15],[22,36],[-7,30],[1,8],[-11,-11],[-30,-22],[-37,-40]]
       path(gold,2,...stars.flat())
       rod(34,15,1,8,2)
       for(const [i,[x,y]] of stars.entries())dot(x,y,i===6?8:5,i===6?bright:gold)
       break
     }
     case 'music':
       path(gold,4,-12,-27,-12,25,26,39,26,-13)
       rod(-12,15,26,29,3.7)
       for(const d of [0,1])a.oval(-22+d*38,-25+d*14,2,14,11,6,bright,12)
       break
     case 'art':
       a.at(0,0,0,[0,0,-.443],()=>{
         a.rod([0,-44,0],[0,16,0],3,port,10,9)
         box(0,19,21,12,gold,0,12)
         a.rod([0,25,0],[0,39,0],12,bright,10,16)
         a.rod([0,38,0],[0,45,0],16,fir,10,16,true)
         dot(-12,33,4,fir,14)
       })
       break
     case 'sport':
       a.at(0,0,0,[0,0,.556],()=>{
         const row=y=>[y,25*Math.sqrt(Math.max(0,1-(y/44)**2))]
         a.section(0,0,0,0xab4b22,[-44,-39,-32,-24,-13,0,13,24,32,39,44].map(row),14)
         for(const t of [-1,1])a.section(0,0,0,cream,[-3,3].map(v=>{const [y,r]=row(t*28+v);return [y,r+1]}),14)
         rod(0,-13,0,13,2,cream,25)
         for(let i=0;i<4;i++)rod(-7,i*7-10,7,i*7-10,1.8,cream,25)
       })
       break
     case 'kitchen':
       rod(0,8,0,41,6,iron)
       plate(0,-9,32,iron);loop(0,-9,32,4)
       plate(-2,-7,24,cream,4);dot(0,-7,12,gold,8)
       break
     case 'photo':
       box(0,-4,74,55,iron,0,24)
       box(-7,26,31,12,gold,0,17)
       box(0,15,76,6,gold,0,25)
       loop(0,-8,18,4.5,gold,16);plate(0,-8,13,shale,18)
       dot(-6,-4,4.5,glint,22);box(28,7,6,4,port,13)
       break
     default:
       loop(0,26,10,3.7)
       a.section(0,0,0,gold,[[-26,0],[-25,33],[-20,35],[-14,27],[-5,24],[16,21],[22,11],[23,0]],14)
       a.section(0,0,0,fir,[[-13,28],[-8,26]],14)
       dot(0,-29,7,bright)
   }
 })
 const geo=a.finish()
 for(const attr of ['uv','skinIndex','skinWeight'])geo.deleteAttribute(attr)
 return geo
}
export function colours(rig,p,dt,t){
 const key=p.crest||'bell'
 let trinket=rig.trinket
 if(!p.colours||!Object.hasOwn(keepsakes,key)){
   if(trinket)trinket.visible=false
   return
 }
 let shape=cache.get(key)
 if(!shape){shape=casting(key);cache.set(key,shape)}
 if(!trinket){
   finish??=new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.34})
   trinket=rig.trinket=new T.Mesh(shape,finish)
   trinket.position.set(-.128,.046,.163)
   trinket.scale.setScalar(.001)
   rig.bones[pack].add(trinket)
 }
 trinket.name=keepsakes[key]
 trinket.visible=true;trinket.geometry=shape
 const state=trinket.userData
 const pace=clamp(Math.abs(p.speed||0)/8),phase=p.stride||0
 const drive=(p.ring||0)*.32+.03*sin(t*3.2)+sin(phase*2)*pace*.26
 const bend=clamp(-(p.vy||0)*.067,-.12,.56)+pace*.09
 state.roll??=0;state.vel??=0
 const h=clamp(dt,0,.05)
 state.vel=(state.vel+(drive-state.roll)*h*136)*Math.exp(-h*6.14)
 state.roll=clamp(state.roll+state.vel*h,-.31,.31)
 trinket.rotation.z=-.122+state.roll
 trinket.rotation.y=.21*cos(phase)*pace
 trinket.rotation.x+=(-.116-bend-trinket.rotation.x)*Math.min(1,h*8)
}
