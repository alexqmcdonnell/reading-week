// Each object has the same footprint on the pack regardless of acquisition
// order. Six spots on the flap, six on the lower pocket. A single draw.
import * as T from '../vendor/three.module.js'
import {Sculpt,sin,cos,tau,PI} from './sculpt.js'
import {pack,cream,iron,spruce,honey,brass,port} from './outfits.js'
export const pinNames=['pedal','paddle','hike','art','social','kitchen','photo','sport','wild','jump','sky','music']
const spots=[
 [.04,-.063,.159,0xca3b29],[.09,-.063,.159,0x13827e],
 [.04,-.106,.158,0x295f70],[.09,-.106,.158,0x9f3453],
 [-.099,-.063,.158,0x58477a],[-.099,-.106,.157,0xa24c14],
 [-.052,.047,.133,0xffcc38],[0,.047,.133,0x9c3425],
 [.052,.047,.133,0x315f36],[-.067,.123,.132,0x386ea0],
 [.067,.123,.132,0x243453],[0,.161,.132,0x793854]
]
const lookup=new Map(pinNames.map((name,i)=>[name,1<<i]))
let lacquer
function pin(a,n){
 const [x,y,z,c]=spots[n]
 a.at(x,y,z,[0,0,(n%5-2)*.043],()=>{
   // Units within each design are millimetres.
   const P=(x,y,z)=>[x*.001,y*.001,z*.001]
   const disc=(x,y,z,r,c,N=10)=>a.oval(...P(x,y,z),r*.001,r*.001,.001,c,N,4)
   const line=(x,y,u,v,w=1.25,c=cream,z=4)=>a.rod(P(x,y,z),P(u,v,z),w*.001,c,5)
   const arc=(x,y,r,w,c,z=4)=>{
     const p=[]
     for(let i=0;i<=12;i++)p.push(P(x+r*cos(i*tau/12),y+r*sin(i*tau/12),z))
     a.pipe(p,w*.001,c,4)
   }
   disc(0,0,-1,19,iron,14)
   disc(0,0,0,18.7,brass,14)
   disc(0,0,1,15.8,c,14)
   switch(n){
     case 0:
       arc(-7,-4,4.8,1,cream);arc(7,-4,4.8,1,cream)
       line(-7,-4,-2,3);line(-2,3,7,-4);line(4,6,7,-4);line(-3,1,5,1)
       line(3,6,8,6);line(-5,4,0,4)
       break
     case 1:
       line(-6,-7,8,8,1.35);line(5,10,10,5,1.35)
       line(-9,-9,-3,-3,3.1);line(-9,-8,-4,-3,2.2)
       break
     case 2:
       line(-11,-7,-3,8);line(-3,8,5,-7);line(2,-1,6,4);line(6,4,11,-7)
       line(-11,-7,11,-7);line(-6,2,0,2);disc(6,8,4,2.5,honey)
       break
     case 3:
       disc(-1,1,3,10,cream);disc(5,-6,5,4,c)
       disc(-5,4,5,2.5,port);disc(1,6,5,2.5,honey);disc(-6,-3,5,2.5,spruce)
       break
     case 4:
       disc(-4,4,3,5.3,cream);disc(4,4,3,5.3,cream)
       line(-6,2,0,-7,3.3);line(6,2,0,-7,3.3);line(0,-4,0,3,4)
       break
     case 5:
       for(let i=0;i<3;i++)line(-7+i*3,-5,i*3,-8+i,1.45,honey)
       line(-7,0,6,0,2.1);line(-6,-2,-4,-8,2.2);line(-3,-6,4,-6,2.3);line(2,-6,5,-1,2.3)
       arc(6,-2,3.3,1.2,cream)
       line(-4,4,-5,8,1,cream);line(0,3,-1,8,1);line(4,4,3,8,1)
       break
     case 6:
       a.block(0,0,.003,.022,.014,.002,iron,.0007,8)
       line(-5,7,4,7,2.2,iron)
       arc(0,0,4.3,1.05,cream,6);disc(1,1,6,1.2,0x88cdee)
       break
     case 7:
       arc(0,0,9.6,1.2,cream)
       line(-9,0,9,0);line(0,-9,0,9)
       for(const side of [-1,1]){
         line(side*6,-7,side*4,0,.9);line(side*6,7,side*4,0,.9)
       }
       break
     case 8:
       disc(0,-4,3,5.7,honey)
       for(let i=0;i<4;i++)disc((i-1.5)*5.6,6-(i===0||i===3?3:0),3,2.35,honey)
       break
     case 9:
       line(-11,-6,7,7,2.2);line(7,7,-1,7,1.8);line(7,7,7,-1,1.8)
       line(0,-7,8,-3,1,honey)
       break
     case 10:
       for(let i=0;i<5;i++){
         const a=i*tau/5
         line(0,0,-10*sin(a),10*cos(a),1.7,honey)
         line(-9*sin(a),9*cos(a),-9*sin(a+tau*.4),9*cos(a+tau*.4),1.24,cream)
       }
       break
     case 11:
       line(-5,-6,-5,6);line(7,-4,7,8);line(-5,6,7,8,1.9)
       disc(-8,-6,4,3.4,cream);disc(4,-4,4,3.4,cream)
       break
   }
 })
}
function make(mask){
 const a=new Sculpt()
 for(let i=0;i<pinNames.length;i++)if(mask&(1<<i))pin(a,i)
 const g=a.finish()
 g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.deleteAttribute('uv')
 return g
}
export function displayPins(rig,names){
 let mask=0
 if(names?.[Symbol.iterator])for(const key of names)mask|=lookup.get(key)||0
 if(rig.mask===mask)return
 rig.mask=mask
 if(!mask){
   if(rig.pins)rig.pins.visible=false
   return
 }
 if(!rig.pins){
   const paint=lacquer??=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.16})
   rig.pins=new T.Mesh(make(mask),paint)
   rig.pins.name='Field club pins'
   rig.bones[pack].add(rig.pins)
 }else{
   rig.pins.visible=true
   rig.pins.geometry.dispose()
   rig.pins.geometry=make(mask)
 }
}
