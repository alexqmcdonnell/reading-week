// World-space legs. Local -Z is forward. The feet move back through
// the stance at exactly the rate the ground moves. Every hoof follows
// its own ground sample, including on the long slopes of the Shield.
import {cos,sin,TAU,hypot,max,sqrt,smooth,clamp,joint,blink} from './parts.js'
import {paw} from './step.js'
const foot={}
function link(b,y,z,a,c){
 const dy=a-y,dz=c-z
 joint(b,b.position.x,y,z,Math.atan2(-dz,-dy))
 b.scale.y=hypot(dy,dz)
}
function leg(b,k,x,y,z,toeY,toeZ,L,rear,lift){
 const dz=toeZ-z,dy=toeY-y,d=max(.002,hypot(dz,dy))
 const l=(dz*dz+dy*dy+(rear?.046:-.014)*L*L)/(2*d)
 const h=sqrt(max(0,(L*(L>1?.512:.55))**2-l*l))*(rear?1:-1)
 const kneeZ=z+(dz*l-dy*h)/d,kneeY=y+(dy*l+dz*h)/d
 b[k].position.x=x;b[k+1].position.x=x
 link(b[k],y,z,kneeY,kneeZ);link(b[k+1],kneeY,kneeZ,toeY,toeZ)
 joint(b[k+2],x,toeY,toeZ,-.41*lift)
}
// Both moose and fox place the feet under their own mass. An ambling
// moose has a conspicuously longer step than a fox.
export function four(w,n,b,body,roll,tilt,large){
 const c=cos(n.yaw),s=sin(n.yaw)
 const toes=large?.127:.058
 const leap=n.leap||0
 for(let i=0;i<4;i++){
   paw(n,i,foot)
   const {x,z,p,up}=foot,rear=i>=2
   const X=n.x+(x*c-p*s)*n.scale,Z=n.z+(p*c+x*s)*n.scale
   const ground=w.height(X,Z)
   const bias=clamp((ground-n.base+(n.jump||0))/n.scale,large?-.32:-.16,large?.32:.16)
   const H=up*(large?.224:.128)+leap*(rear?.018+.026*(n.pounce||0):.092+.049*leap)
   const y=body+x*roll-z*sin(tilt)
   const target=toes+bias+H
   leg(b,11+3*i,x,y,z*cos(tilt),target,p,large?1.187:rear?.271:.24,rear,up+(rear?.38:.85)*leap)
 }
}
export const parents={1:0,2:1,3:2,4:2,5:2,6:2,7:2,8:2,9:2,10:0}
export function poseMoose(g,n,b){
 const t=g.time+n.phase,head=n.look,nod=n.nod,raise=n.alert,turn=n.turn
 const beat=n.stride*TAU/1.81,idle=t*.934
 const stride=n.step,sway=.041*stride*sin(beat+1.78)
 const shift=.018*cos(idle*2)+.035*stride*cos(beat*2+.26)
 const lowerChest=n.graze*n.graze
 const pitch=n.grade+shift*.41-.135*lowerChest,base=1.311+shift-.09*lowerChest
 joint(b[0],0,base,0,pitch,0,sway)
 const dip=n.graze
 // The neck pivots separately from the face. Ears find a moving sound
 // first. The pendant hangs nearly plumb as the jaw comes down.
 const neck=.297+.044*sin(idle*2)+.154*raise-1.235*dip-.071*stride*sin(beat*2)
 const yaw=head*.42+turn*.16
 const lower=-.481+nod+.069*dip
 joint(b[1],0,.174,-.704,neck,yaw,-sway*.83)
 joint(b[2],0,.053,-.618,lower,head*.58,-.062*sin(idle)*raise)
 for(const side of [-1,1]){
   const d=t*(side<0?.33:.57)
   const twitch=.17*cos(13*t+side)*smooth(.71,1,sin(3.11*t))
   joint(b[side<0?3:4],side*.126,.119,.129,-.396+.57*raise,side*.49+.28*sin(d)+twitch,
      -side*(.746-.394*raise+.23*sin(d*3.3)+twitch))
   const antler=b[side<0?8:9]
   joint(antler,side*.109,.174,-.049)
   const winter=g.season?.winter||0,spring=g.season?.spring||0
   const amount=(1-winter)*(1-spring*.76)
   antler.scale.setScalar(max(.0001,smooth(side===1?.19:.23,.912,amount)))
 }
 joint(b[5],0,-.211,-.168,-.041-.126*(.5+.5*sin(t*12))*n.chew)
 joint(b[6],0,-.138,.022,-(pitch+neck+lower)*.92-.071-.116*stride*cos(beat*2))
 joint(b[7],0,.008,-.106)
 b[7].scale.y=blink(t,0)
 joint(b[10],0,.118,.932,.26+.22*sin(t*.71)+.325*max(0,sin(t*3.08))**12)
 four(g.world,n,b,base,sway,pitch,true)
}

