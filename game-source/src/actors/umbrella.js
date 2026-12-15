// Campus loan umbrellas, with alternating waxed panels, a cane handle,
// bent brass stretchers and a little loon cruising under the yellow one.
import {Sculpt,skin,tint,blend,tau,clamp,mix,sin,cos,max,min,vec} from './sculpt.js'
import {iron,port,honey,brass,leather,cream,navy,spruce,limbs} from './outfits.js'
const pairs=[
 [0xffc429,0xf59e16,0xa62e28], [0xb92130,0xd64b37,cream], [0x137878,0x115755,honey],
 [0x1d486b,0x306d94,cream], [0x903d5e,0xb26068,honey], [0x53846d,0x728f53,cream],
 [0xe5d5ac,0xeee2bd,spruce], [0xe59a38,0xde6b2c,navy]
]
const library=new Map(),latch=vec(),origin=vec(0,1.066,0)
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function build(index){
 const hero=index===0
 const [c0,c1,band]=pairs[index],a=new Sculpt()
 const W=hero?.754:.686,Y=hero?.236:.221
 const n=hero?8:6
 const R=(p,q,w,c,j=n)=>a.rod(p,q,w,c,j,w,true)
 const O=(p,x,y,z,c)=>a.oval(...p,x,y,z,c,n,5)
 a.joint(0)
 R([0,-.069,0],[0,.072,0],.019,leather)
 R([0,.071,0],[0,1.132,0],.008,iron)
 R([0,.066,0],[0,.089,0],.022,brass)
 const handle=[[0,-.05,0],[0,-.17,0]]
 for(let i=0;i<=9;i++)handle.push([0,-.17-.049*sin(i*tau/18),.049-.049*cos(i*tau/18)])
 handle.push([0,-.134,.098])
 a.pipe(handle,.017,0x894c23,7)
 O([0,-.134,.098],.017,.016,.017,brass)
 O([0,1.135,0],.017,.027,.017,band)
 a.joint(1)
 const stop=hero?[0,.18,.45,.697,.85,.863,.932,.949,1]:[0,.39,.791,.942,1]
 function point(i,f,k){
   const u=tau*(i+f)/8
   const fold=sin(f*Math.PI)
   const r=k*W*(1-.047*fold*k)
   const y=-Y*k*k+fold*.035*k*k*k
   return [r*sin(u),y,r*cos(u)]
 }
 const steps=hero?5:3
 for(let i=0;i<8;i++){
   const shade=i%2?c0:c1
   for(const under of [false,true]){
     const d=under?-1:1
     for(let k=1;k<stop.length;k++){
       const row=stop[k]
       const edge=hero?(k===5||k===7):k===4
       const c=edge?band:hero&&k===8?cream:shade
       const color=under?blend(c,cream,.137):c
       for(let j=0;j<=steps;j++){
         const f=j/steps,angle=tau*(i+f)/8
         const v=a.v.length/3
         for(const u of [stop[k-1],row]){
           const p=point(i,f,u),s=.674*u
           a.pt(...p,d*sin(angle)*s,d,d*cos(angle)*s,color,.934+.068*sin(f*Math.PI))
         }
         if(j){
           if(under)a.index.push(v-2,v+1,v-1,v-2,v,v+1)
           else a.index.push(v-2,v-1,v+1,v-2,v+1,v)
         }
       }
     }
   }
   const pts=[]
   for(const t of [0,.33,.65,.876,1]){
     const q=point(i,0,t);q[1]-=.002
     pts.push(q)
   }
   a.pipe(pts,.0044,hero?leather:iron,4)
   O(pts.at(-1),.009,.012,.009,brass)
   if(hero){
     // A tiny colour lithograph applied directly to each arched panel.
     const angle=tau*(i+.5)/8
     function spot(x,y,w,h,colour,height){
       const v=a.v.length/3
       function vtx(x,y){
         const f=.5+x/.371,k=.664+y/.761
         const p=point(i,f,k)
         p[1]+=height
         a.pt(...p,.373*sin(angle),1,.373*cos(angle),colour)
       }
       vtx(x,y)
       for(let j=0;j<=18;j++){
         const r=tau*j/18
         vtx(x+w*sin(r),y+h*cos(r))
         if(j)a.index.push(v,v+j,v+j+1)
       }
     }
     if(i%2===0){
       spot(0,0,.076,.074,band,.004)
       spot(.013,.023,.039,.033,cream,.008)
       spot(-.004,-.017,.058,.017,navy,.012)
       spot(.029,.003,.016,.018,navy,.013)
       spot(.043,.003,.026,.005,navy,.015)
       spot(.034,.007,.004,.004,cream,.017)
       spot(-.028,-.041,.029,.003,cream,.014)
     }else{
       for(const k of [-1,1]){
         spot(k*.016,.006,.027,.009,band,.003)
         spot(k*.063,.009,.009,.009,cream,.003)
       }
     }
   }
 }
 a.joint(2)
 R([0,-.046,0],[0,.029,0],.018,brass)
 for(let i=0;i<8;i++){
   const q=point(i,0,.519)
   q[1]+=.337
   R([0,0,0],q,.0041,hero?leather:iron,4)
 }
 return a.finish()
}
export function amount(p){
 if(!p.umbrella||p.mode!=='foot'||p.glide||p.highFive||p.sportPose||p.holdRight||p.pet||p.boardBoat||p.pullUp||p.dismount||p.dive)return 0
 if(p.gesture&&p.gesture!=='talk'&&p.gesture!=='think'&&p.gesture!=='listen')return 0
 // Free the supporting hand without changing the student's rain setting.
 return clamp(p.umbrella)*(1-smooth((p.slopeMove?.weight||p.climb?.grip||0)*1.52))
}
export function rainGrip(p,o,x,y,time){
 const fraction=amount(p)
 if(fraction<.001)return 0
 const h=smooth(fraction/.49)
 const t=time+(p.stride||0)
 latch.set(x+.311+.014*sin(t),1.196+.21*(y-.911)+.014*sin(time*2.073),-.226-.011*cos(t*2.1))
 o.lerp(latch,h)
 return h
}
export function umbrella(rig,p,time){
 const f=amount(p)
 if(f<.001||p.distance>34){
   if(rig.rain)rig.rain.root.visible=false
   return
 }
 let canopy=rig.rain
 if(!canopy){
   const index=rig.hero?0:1+rig.appearance.seed%(pairs.length-1)
   if(!library.has(index))library.set(index,build(index))
   canopy=rig.rain=skin(library.get(index),3)
   canopy.root.name=rig.hero?'The Golden Loon':'Co-op umbrella'
   canopy.mesh.castShadow=rig.hero
   canopy.mesh.receiveShadow=rig.hero
   rig.root.add(canopy.root)
 }
 const {root,bones}=canopy
 root.visible=true
 const arm=smooth(f/.481)
 const stretch=smooth((f-.271)/.729)
 const ripple=sin(stretch*Math.PI)
 root.position.copy(rig.bones[limbs[1].hand].position)
 root.scale.setScalar(max(.01,arm))
 const stride=p.stride||0,turn=clamp(p.turn||0,-3,3)
 const rush=clamp((p.speed||0)/6.17)
 const sway=.043*sin(stride)*rush+.025*sin(time*2.174)
 root.rotation.set(-.077-.083*rush+.036*cos(stride)-.619*(1-stretch),
   sway+.076*sin(time*1.74),-.098-.306*(1-stretch)+.014*turn+sway,'YXZ')
 const breadth=.054+.946*stretch+.067*ripple
 bones[1].position.copy(origin)
 bones[1].scale.set(breadth,1+1.928*(1-stretch)-.182*ripple,breadth)
 const runner=.413-.067*stretch+.027*ripple
 bones[2].position.set(0,1.066-runner,0)
 bones[2].scale.set(breadth,(runner-.061*bones[1].scale.y)/.276,breadth)
}
