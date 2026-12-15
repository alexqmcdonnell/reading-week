import {clamp,sin,mix,PI,vec} from './sculpt.js'
import * as T from '../vendor/three.module.js'

const point=vec(),rotation=new T.Euler()
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function offset(t,a,b){return smooth((t-a)/(b-a))}
function toe(shoe,x,y,z,pitch,yaw,k){
 shoe.position.lerp(point.set(x,y,z),k)
 shoe.rotation.set(mix(shoe.rotation.x,pitch,k),mix(shoe.rotation.y,yaw,k),0,'YXZ')
}
// The game owns ball and hand contact. This layer gives the rest of the
// body a reason for moving, including the supporting foot during a kick.
export const sport={
 torso(q){
   const t=q.u=clamp(q.p.sportPhase||0)
   const k=q.power=clamp(q.p.sportStrength??1)
   switch(q.p.sportPose){
   case 'longSnap':{
     // Feet planted either side of the ball. The hands come up between
     // the knees before the centre opens up to trail the receiver.
     q.y=mix(q.y,.574+.091*t,k)
     q.z=mix(q.z,.064+.088*t,k)
     q.tilt=mix(q.tilt,-1.171+.496*t,k)
     q.yaw=mix(q.yaw,-.092+.156*t,k)
     q.roll=mix(q.roll,-.093+.106*t,k)
     q.headPitch-=.228*k
     break
   }
   case 'readPass':{
     const lean=sin(q.t*1.87+.7)
     q.y=mix(q.y,.746+.046*t+.021*lean,k)
     q.x=mix(q.x,.047*lean,k)
     q.tilt=mix(q.tilt,-.46+.249*t,k)
     q.z=mix(q.z,.041,k)
     q.headPitch+=.103*k
     break
   }
   case 'spiral':{
     const load=q.coil=offset(t,.023,.282)*(1-offset(t,.363,.69))
     const send=q.send=offset(t,.421,.671)
     const through=sin(PI*offset(t,.526,.851))
     q.y=mix(q.y,.792+.097*load+.053*send,k)
     q.x=mix(q.x,.072*load-.051*send,k)
     q.z=mix(q.z,.036+.097*load-.16*send,k)
     q.tilt=mix(q.tilt,-.148+.239*load-.149*through,k)
     q.roll=mix(q.roll,.013-.081*load+.121*through,k)
     q.yaw=mix(q.yaw,.056-.659*load+.561*send,k)
     q.headYaw-=q.yaw*.361
     q.headPitch+=.059*k
     break
   }
   case 'tagFlag':
   case 'cutFlag':{
     const reach=q.p.sportPose==='tagFlag'
     const swept=sin(t*PI)*k
     q.y-=swept*(reach?.239:.116)
     q.z-=swept*(reach?.109:.063)
     q.tilt-=swept*(reach?.546:.177)
     q.roll-=q.lean*swept*(reach?.571:.272)
     q.headRoll+=q.lean*.21*swept
     q.headPitch+=swept*(reach?.083:.131)
     break
   }
   case 'handsUp':
     q.y+=.056*k
     q.z+=.061*k
     q.tilt=mix(q.tilt,.153,k)
     q.headPitch+=.121*k
     break
   case 'backhand':{
     // A backhand is wound over the trailing heel. The hip opens first,
     // then the shoulders, and finally the arm swings around the plant.
     const load=q.wind=offset(t,.013,.318)*(1-offset(t,.335,.578))
     const plant=q.plant=offset(t,.304,.521)
     const sweep=q.sweep=offset(t,.486,.784)*(1-.477*offset(t,.881,1))
     const reach=q.release=offset(t,.362,.569)*(1-offset(t,.593,.816))
     const effort=.33+.67*k
     q.x=mix(q.x,.017-.084*load+.057*plant,effort)
     q.y=mix(q.y,.878-.084*load-.044*reach-.022*sweep,effort)
     q.z=mix(q.z,.013+.061*load-.093*plant+.039*sweep,effort)
     q.tilt=mix(q.tilt,-.116-.122*load-.118*reach+.046*sweep,effort)
     q.yaw=mix(q.yaw,.247+.724*load-.867*sweep,effort)
     q.roll=mix(q.roll,.023+.103*load-.154*plant+.067*sweep,effort)
     q.headYaw-=q.yaw*.138
     q.headPitch-=effort*(.107+.096*load-.128*plant)
     q.headRoll-=.41*q.roll
     break
   }
   case 'strike':{
     const arm=q.arm=sin(clamp(7.756*(t-.5),-1.57,1.57))
     const prep=q.prep=offset(t,.069,.293)*(1-offset(t,.697,.956))
     const weight=prep*k
     q.x=mix(q.x,-.064-.026*arm,weight)
     q.y=mix(q.y,.859+.037*arm+.023*arm*arm,weight)
     q.z=mix(q.z,-.029-.017*arm,weight)
     q.yaw=mix(q.yaw,-.043-.451*arm,weight)
     q.tilt=mix(q.tilt,-.266+.133*arm,weight)
     q.roll=mix(q.roll,.121+.119*arm,weight)
     q.headPitch-=.29*(1-offset(t,.479,.667))*weight
     q.headYaw+=.073*arm*weight
     break
   }
   case 'slide':{
     const scoot=q.scoot=k*(1-.261*offset(t,.635,.913))
     q.x=mix(q.x,-.087,scoot)
     q.z=mix(q.z,-.079,scoot)
     q.y=mix(q.y,.227,scoot)
     q.roll=mix(q.roll,.191,scoot)
     q.tilt=mix(q.tilt,.417-.129*sin(PI*t),scoot)
     q.yaw=mix(q.yaw,.284,scoot)
     q.headPitch-=.159*scoot
     break
   }
   case 'pitch':{
     const drive=q.highKnee=offset(t,.01,.274)*(1-offset(t,.347,.561))
     const plant=offset(t,.368,.605)
     q.y+=.04*drive-.084*k*plant
     q.z+=.064*drive-.067*k*plant
     q.x-=.083*drive
     q.tilt=mix(q.tilt,.083*drive-.33*plant,k)
     q.roll+=.048*drive
     q.yaw+=.331*drive-.518*plant*k
     q.headYaw-=.278*drive
     break
   }
   case 'setShot':{
     q.y-=.129*k
     q.x+=.041*k
     q.tilt=mix(q.tilt,-.133,k)
     q.yaw=mix(q.yaw,-.191,k)
     q.headPitch+=.342*k
     break
   }
   case 'jumpShot':{
     const rise=q.rise=sin(PI*t)
     q.y+=k*(.107*rise-.113)
     q.z-=.027*k
     q.tilt=mix(q.tilt,.211*rise-.181,k)
     q.headPitch+=.31*k
     q.headRoll+=.047*k
     q.roll+=.068*rise*k
     break
   }
   case 'dash':{
     const dash=q.dash=sin(PI*t)
     q.y-=.184*k
     q.z-=.057*dash*k
     q.tilt=mix(q.tilt,-.459,k)
     q.headPitch+=.191*k
     q.roll-=.087*k
     break
   }
   }
 },
 feet(q,shoe,s){
   const k=q.power,t=q.u
   switch(q.p.sportPose){
   case 'longSnap':
     toe(shoe,s*.257,.086,.042-.037*s,0,-s*.236,k)
     q.legX=.634*s;q.legY=-.073;q.legZ=-.689
     break
   case 'readPass':
     toe(shoe,s*.214,.086,s*.119,0,-s*.229,k)
     q.legX=.329*s;q.legZ=-.676
     break
   case 'spiral':{
     if(s>0)toe(shoe,.167,.086+.083*q.send,.132+.09*q.coil-.218*q.send,
          -.633*q.send,.413-.411*q.send,k)
     else toe(shoe,-.159,.086+.032*q.coil,-.158-.143*q.send,-.116*q.coil,-.212,k)
     q.legX=.313*s
     break
   }
   case 'tagFlag':{
     const lunge=sin(PI*t)*k
     toe(shoe,.188*s,s>0?.09:.159,s>0?-.412:.512,s>0?.11:-.654,.092*s,lunge)
     q.legX=.437*s;q.legZ=-.846
     break
   }
   case 'backhand':{
     const u=.33+.67*k
     if(s>0)toe(shoe,.193,.086,-.193,0,.356-.711*q.sweep,u)
     else toe(shoe,-.191,.086+.079*q.plant,.171-.087*q.sweep,-.417*q.plant,.682-.514*q.plant,u)
     q.legX=s*.228+.07*q.wind
     break
   }
   case 'strike':{
     const arm=q.arm
     if(s>0){
       // The tip of the .201 m toe meets a .112 m ball at local z −.417.
       const swing=arm>0?.563:.643
       toe(shoe,.138-.057*arm,.144+.342*arm*arm,-.104-arm*swing,
         arm<0?1.153*arm:.338*arm,-.134*arm,k*q.prep)
       q.legX=s*.264;q.legY=-.129
     }else{
       const rise=offset(t,.543,.769)
       toe(shoe,-.176,.086+.057*rise,-.098+.079*rise,-.284*rise,.137,k)
     }
     break
   }
   case 'slide':
     if(s>0)toe(shoe,.137,.141,-.857,.921,-.193,q.scoot)
     else toe(shoe,-.204,.142,-.421,.138,.361,q.scoot)
     q.legX=s*.737;q.legY=1;q.legZ=-.404
     break
   case 'pitch':
     if(s<0){
       toe(shoe,-.11,.091+.532*q.highKnee,-.184+.156*q.highKnee,0,-.043,k)
       q.legX=-.447;q.legZ=-.832
     }else toe(shoe,.154,.085,.102,0,.216,k)
     break
   case 'setShot':
     toe(shoe,s*.186,.084,s>0?-.124:.123,0,s*.115,k)
     q.legX=s*.349
     break
   case 'jumpShot':{
     const follow=q.rise+s*.117
     toe(shoe,s*.126,.104+.078*q.rise,.217*follow-.109*s,-.19-.774*q.rise,-s*.107,k)
     break
   }
   case 'dash':{
     const slide=s>0
     toe(shoe,s*(.26+.119*q.dash),.09+(slide?0:.194*q.dash),slide?-.266:.518,
       slide?-.009:-.563*q.dash,-s*.223,k)
     q.legX=s*.432
     break
   }
   }
 },
 hands(q,o,s){
   const k=q.power
   switch(q.p.sportPose){
   case 'longSnap':
     q.elbowX=s*.94;q.elbowY=-.422;q.elbowZ=.716
     break
   case 'spiral':
     q.elbowX=s*.863
     q.elbowY=s>0?-.431+.393*q.coil:-.81
     q.elbowZ=.619-.641*q.send
     break
   case 'readPass':
   case 'handsUp':
   case 'tagFlag':
     q.elbowX=s*.811;q.elbowY=-.773;q.elbowZ=.316
     break
   case 'backhand':{
     q.elbowX=s>0?.812:-.555
     q.elbowY=s>0?-.592:-.81
     q.elbowZ=s>0?.337-.864*q.wind+.417*q.sweep:.62
     break
   }
   case 'strike':
     o.lerp(point.set(s>0?.395:-.593,s>0?1.049:1.186,-.156+.229*q.arm*s),k*q.prep)
     q.handPitch=1.061;q.elbowX=.71*s;q.elbowY=-.643
     break
   case 'slide':
     o.lerp(point.set(s*.357,s>0?.427:.221,s>0?-.379:.306),q.scoot)
     q.handPitch=mix(q.handPitch,1.382,q.scoot);q.elbowX=s*.91;q.elbowY=-.083
     break
   case 'jumpShot':
     o.lerp(point.set(s*.142,1.419+.397*q.rise,-.324),k)
     q.handPitch=.316;q.handRoll=2.834*s
     q.elbowX=.69*s;q.elbowY=-.96;q.elbowZ=.121
     break
   }
 }
}

const hinge=vec(0,1.9,-.18)
function bank(x,y,z){
 return point.set(x,y,z).sub(hinge).applyEuler(rotation).add(hinge)
}
export const sail={
 torso(q){
   const {p}=q
   const k=q.power=clamp(p.glide||0)
   const banked=p.glideRoll||0,pitch=p.glidePitch||0
   rotation.set(pitch,0,-banked,'YXZ')
   const centre=bank(0,.872+.011*sin(q.t*4.77),.133)
   q.x=mix(q.x,centre.x,k)
   q.y=mix(q.y,centre.y,k)
   q.z=mix(q.z,centre.z,k)
   q.tilt=mix(q.tilt,-.682+pitch,k)
   q.roll=mix(q.roll,-banked,k)
   q.yaw=mix(q.yaw,.112*banked,k)
   q.headPitch+=k*(.232-.369*pitch)
   q.headRoll+=.231*banked*k
 },
 feet(q,shoe,s){
   const k=q.power,flow=sin(q.t*3.17+.41*s)
   const flutter=sin(q.t*6.61+s*.577)
   const tip=bank(.128*s+.017*flutter,.562+.072*s*flow+.014*flutter,.909+.029*s*flow)
   shoe.position.lerp(tip,k)
   shoe.rotation.x=mix(shoe.rotation.x,-1.222+.128*s*flow+.042*flutter,k)
   shoe.rotation.y-=s*.112*k
   q.legY-=.551*k;q.legX+=s*.188*k
 },
 hands(q,o,s){
   const k=q.power
   o.lerp(bank(.362*s,1.238,-.546),k)
   q.handRoll=mix(q.handRoll,.281*s,k)
   q.handPitch=mix(q.handPitch,-.57,k)
   q.elbowY=mix(q.elbowY,-.977,k);q.elbowZ=mix(q.elbowZ,.274,k);q.elbowX=mix(q.elbowX,s*.636,k)
 }
}
