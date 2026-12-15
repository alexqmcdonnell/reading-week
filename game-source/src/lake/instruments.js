// Four notes used by the first field survey. A mariner learned each
// landing's reply before ever seeing it through the Superior fog.
import * as T from '../vendor/three.module.js'
import {Yard,Boards,colours as C,PI,TAU,sin,cos,exp,max,min,mix,smooth,plain,painted} from './kit.js'
const {floor}=Math
const straps=[0x433f68,0x20544f,0x893d2b,0x685135]
const brass=0xe4a548,coal=0x273744,birch=0xfde8bf,putty=0xecd9b5
function tint(k){return '#'+k.toString(16).padStart(6,'0')}
function etched(b){
 const map=painted(512,184,(c,w,h)=>{
    const line=(colour,wide,...pts)=>{
       c.strokeStyle=colour;c.lineWidth=wide;c.beginPath()
       for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
       c.stroke()
    }
    const dot=(x,y,k,col)=>{
       c.fillStyle=col;c.beginPath();c.arc(x,y,k,0,TAU);c.fill()
    }
    const ink=tint(straps[b.i]),vellum='#f9eac2',gold='#ffca55'
    c.fillStyle=ink;c.fillRect(0,0,w,h);c.lineJoin='round'
    c.lineWidth=3;c.strokeStyle=gold;c.strokeRect(8,8,w-16,h-16)
    for(const x of [19,w-19])for(const y of [17,h-17]){
       dot(x,y,3,gold);line('#5a3321',1.8,x-3,y+1,x+3,y-1)
    }
    for(let j=0;j<3;j++)line(vellum,2,26,67+j*12,41,62+j*12,57,67+j*12,71,62+j*12,84,67+j*12)
    c.save();c.translate(115,83)
    c.fillStyle=gold;c.beginPath();c.moveTo(-22,11);c.quadraticCurveTo(-16,10,-16,-12)
    c.bezierCurveTo(-14,-39,14,-39,16,-12);c.quadraticCurveTo(16,10,22,11);c.fill()
    line(gold,4,-24,16,24,16);dot(0,20,5,vellum);dot(0,-34,4,gold)
    c.restore()
    const labels=['1921  /  lead line','1954  /  choir camp','1988  /  kite lab','1913  /  mill pond']
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=gold;c.font='bold 21px Georgia, serif';c.fillText(labels[b.i],319,41,327)
    c.fillStyle=vellum;c.font='bold 48px Georgia, serif';c.fillText(b.name,315,88,344)
    for(let j=0;j<4;j++){
       const k=[2,3,1,0][b.i]
       const x=198+43*j,y=151-(j===k?15:0)
       dot(x,y,j===k?8:4,j===k?gold:vellum)
       if(j===k)line(gold,3,x+7,y,x+7,y-16)
    }
    for(let j=0;j<69;j++){
       const x=7+490*(.5+.5*sin(13.64*j)),y=5+171*(.5+.49*sin(.447+6.951*j))
       line('#f1d88237',1.1,x,y,x+9*sin(j),y+.5)
    }
 })
 return new T.MeshLambertMaterial({map,emissive:0x171007,emissiveMap:map})
}

function chime(root,f,b){
 const side=b.i===3?1:-1,u=side*(b.w*.5-.102),z=-b.d+2.541
 f.post(u,1.08,z,.076,2.31,C.pine,8,.064)
 f.post(u,1.136,z,.104,.222,coal)
 f.post(u,3.342,z,.106,.089,brass)
 f.box(u+side*.303,2.897,z,.86,.114,.134,C.oak)
 f.rail([u,2.316,z],[u+side*.565,2.906,z],.03,C.pine)
 const ch=new Yard()
 ch.section(0,-.405,0,brass,[[0,.226],[.034,.224],[.064,.188],[.223,.133],[.335,.109],[.379,.052],[.41,.044]],16)
 ch.post(0,-.374,0,.213,.012,C.gold,16)
 ch.post(0,-.21,0,.144,.021,C.gold,16)
 ch.stud(0,-.432,0,.061,coal,9)
 ch.pipe([[0,-.47,0],[-.09*side,-.614,.021],[-.031*side,-.804,.114]],.014,C.rope)
 ch.post(-.031*side,-.865,.114,.033,.117,b.hull)
 ch.stud(-.031*side,-.884,.114,.048,b.bag)
 const bell=ch.mesh('Cathcart Bell Works',plain(),false)
 bell.position.set(u+.623*side,2.841,z)
 root.add(bell)
 f.box(u+side*.332,1.485,z+.129,1.853,.683,.078,C.oak,.013)
 const face=new T.Mesh(new T.PlaneGeometry(1.796,.642),etched(b))
 face.position.set(u+side*.332,1.485,z+.172)
 root.add(face)
 return bell
}
// In a rainstorm the glass is easier to read upside down. The lead
// on the marked line actually sinks to the lake bed under this pier.
function sounder(root,a,b,g){
 const x=b.w*.5+.181,z=-b.d+1.94
 const boom=new Yard(),bob=new Yard(),rig=new Yard()
 const ix=straps[b.i]
 for(let j=0;j<2;j++){
   const v=z+.792*j
   a.post(x-.248,1.06,v,.068,2.61,C.pine)
   a.post(x-.248,1.12,v,.105,.149,coal)
   a.rail([x-.25,1.69,v],[x-.25,3.04,z+.397],.027,brass)
 }
 a.rail([x-.248,3.57,z],[x-.248,3.57,z+.819],.096,b.hull)
 a.rail([x-.248,3.317,z+.4],[x+1.72,3.317,z+.4],.097,C.pine)
 a.rail([x-.248,3.583,z+.4],[x+1.72,3.317,z+.4],.042,ix)
 a.rail([x-.248,2.426,z+.4],[x+1.2,3.309,z+.4],.053,ix)
 a.at(x+1.682,3.31,z+.41,[0,PI*.5,0],()=>{
   a.ring(0,0,0,.169,.032,brass,18)
   a.rail([.084,0,0],[-.082,0,0],.069,coal)
 })
 const pulley=new Yard()
 pulley.ring(0,0,0,.341,.033,ix)
 for(let k=0;k<8;k++){
    const y=.327*sin(k*PI/4),z=.327*cos(k*PI/4)
    pulley.rail([0,0,0],[0,y,z],.024,C.gold)
    pulley.stud(0,y,z,.034,C.honey)
 }
 pulley.rail([0,.28,0],[-.173,.28,0],.027,C.oak)
 const wheel=pulley.mesh('Handline',plain(),false)
 wheel.position.set(x-.361,2.182,z+.41)
 bob.post(0,-.437,0,.161,.353,brass,9,.084)
 bob.stud(0,-.457,0,.163,b.hull)
 bob.post(0,-.527,0,.155,.054,birch,12)
 bob.stud(0,-.074,0,.063,coal)
 const weight=bob.mesh('Lead and tallow',plain(),false)
 const spot=b.way(x+1.79,-z-.41)
 const floor=min(-.22,g.world.land(spot.x,spot.z)+.684)
 rig.post(0,-1,0,.011,1,C.rope,5)
 for(let j=0;j<10;j++)rig.post(0,-.096*j-.08,0,.018,.031,j%2?b.hull:brass)
 const cable=rig.mesh('Fathoms',plain(),false)
 cable.position.set(x+1.79,3.31,z+.41)
 root.add(wheel,weight,cable)
 let dipped=false
 return (t,age)=>{
   const f=smooth(.026,1.24,age)*smooth(4.839,1.689,age)
   const y=mix(2.083+.093*sin(t*.76),floor,f)
   weight.position.set(x+1.79,y,z+.41)
   cable.scale.y=3.356-y
   wheel.rotation.x=.25*sin(t*.76)+f*PI*7
   if(y<.23&&!dipped){
      g.lake?.water?.pop(spot.x,spot.z,.646)
      g.sound('splash',spot.x,spot.z,.486)
   }
   dipped=y<.23
 }
}
function pipes(root,a,b,g){
 const x=b.w*.5-.086,z=-b.d+1.612
 const set=[]
 for(const end of [-1,1]){
   const v=z+.885*end
   a.post(x,1.076,v,.074,2.994,C.pine)
   a.post(x,1.156,v,.098,.191,C.coal)
   a.stud(x,4.092,v,.098,brass)
   a.rail([x,3.24,v],[x,4,z+.312*end],.033,brass)
 }
 a.rail([x,4,z-1.015],[x,4,z+1.015],.083,b.hull)
 for(let j=0;j<7;j++){
   const y=.278+.137*((j*3)%7),length=.943+y
   const f=new Yard()
   f.rail([0,-.1,0],[0,-.271,0],.013,C.rope)
   f.post(0,-length,0,.063,length-.244,j%2?brass:C.silver,10)
   f.post(0,-length,0,.068,.052,b.hull)
   f.post(0,.064-length,0,.068,.022,birch)
   f.stud(0,-length-.137,0,.051,brass)
   f.rail([0,-length,0],[0,-length-.114,0],.01,C.rope)
   f.rail([0,-length-.191,0],[0,-length-.353,0],.01,C.rope)
   f.box(0,-length-.459,0,.133,.213,.021,j%2?b.hull:b.bag)
   const p=f.mesh('Flume '+j,plain(),false)
   p.position.set(x,4,z+(j-3)*.229)
   root.add(p);set.push(p)
 }
 return (t,age)=>{
   for(let j=0;j<set.length;j++){
     const phase=max(0,age-.187*j)
     set[j].rotation.z=.067*sin(t*1.872+j*.78)+.59*sin(phase*6.31)*exp(-phase*1.37)
   }
 }
}
function osprey(root,a,b,g){
 const x=b.w*.5+.061,z=-b.d+1.17
 const wings=new Boards(),f=new Yard()
 const paint=b.hull
 a.post(x,1.013,z,.09,2.92,b.hull,8,.047)
 for(let j=0;j<3;j++)a.post(x,3.192+.146*j,z,.067,.085,birch)
 a.stud(x,3.955,z,.096,brass)
 a.rail([x,1.48,z],[x,2.416,z+.743],.032,C.light)
 a.post(x,1.091,z+.741,.061,1.474,C.pine)
 a.coil(x-.249,1.14,z+.118,.128)
 for(const side of [-1,1]){
   const tip=v=>[v*side*2.316,.46*v-.217*sin(v*PI),.211*sin(v*PI)]
   for(let i=0;i<6;i++){
     const u=i/6,v=(i+1)/6
     const quill=t=>[t*side*2.316,.26*t-.156*sin(t*PI),.664+.294*sin(t*PI)+.481*(1-t)]
     const prop=t=>[t*side*2.316,.341*t-.129*sin(t*PI),.42+.167*sin(t*PI)+.297*(1-t)]
     wings.quad(tip(u),tip(v),prop(v),prop(u),i<3?putty:i<5?paint:C.coal)
     wings.quad(prop(u),prop(v),quill(v),quill(u),i<2?paint:i<5?C.coal:putty)
   }
   wings.quad([0,0,.851],[.35*side,0,.821],[.677*side,-.19,1.989],[0,-.244,1.611],C.night)
   f.rail([0,0,.098],tip(1),.011,brass)
   f.stud(side*.181,.076,-.114,.043,coal)
 }
 f.oval(0,.027,-.108,.189,.172,.24,birch,8)
 f.rail([0,.046,-.294],[0,-.067,-.587],.096,brass,5,.01)
 f.rail([0,0,-.182],[0,-.22,1.68],.024,C.oak)
 const bird=wings.mesh('The windfinder',new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 bird.add(f.mesh('Student kite',plain(),false))
 const cable=new T.Mesh(new T.CylinderGeometry(.009,.009,1,4),new T.MeshLambertMaterial({color:C.light}))
 const knot=new T.Vector3(x,3.914,z),up=new T.Vector3(0,1,0),thread=new T.Vector3()
 root.add(cable,bird)
 return (t,age)=>{
    const flight=smooth(.14,2.496,age)*smooth(9.3,5.61,age)
    const phase=.94*t+1.53*flight
    bird.position.set(x+1.726+1.859*flight+.64*sin(phase),
       5.86+.73*cos(.859*t)+9.696*flight,z-1.049-.814*cos(phase)-4.77*flight)
    bird.rotation.set(-.376-.38*flight+.228*sin(phase),-.87+.646*sin(phase),.319*sin(phase*2.176),'YXZ')
    thread.copy(bird.position).sub(knot)
    cable.position.lerpVectors(knot,bird.position,.5);cable.scale.y=thread.length()
    cable.quaternion.setFromUnitVectors(up,thread.normalize())
 }
}
function mill(root,a,b,g){
 const x=-b.w*.5-.377,z=-b.d+1.76,top=.93
 const drum=new Yard()
 for(const s of [-1,1]){
   const u=x+s*.298
   a.post(u,-2.81,z,.081,3.89,C.pine)
   a.rail([u-.072,top,z],[u+.081,top,z],.094,coal)
   drum.ring(s*.238,0,0,.77,.048,coal,32,6)
   drum.ring(s*.238,0,0,.894,.023,brass,32,5)
 }
 for(let i=0;i<12;i++){
   const t=i*TAU/12
   drum.at(0,0,0,[t,0,0],()=>{
     const wood=i%3===2?C.light:C.pine
     for(const s of [-1,1]){
        drum.box(s*.231,.428,0,.049,.849,.073,wood)
        drum.stud(s*.266,.743,0,.021,brass)
     }
     drum.box(0,.886,.023,.543,.324,.053,i%3===1?b.hull:wood)
     drum.box(0,.884,.058,.487,.062,.011,birch)
   })
 }
 drum.rail([-.416,0,0],[.416,0,0],.092,C.gold,12)
 const spinner=drum.mesh('Moore & Ross 1913',plain(),false)
 spinner.position.set(x,top,z)
 root.add(spinner)
 for(let j=0;j<4;j++){
   const v=z+2.57+j*.88
   a.post(x+.246,-.463,v,.11,1.92,C.pine)
   a.post(x+.246,1.453,v,.129,.071,b.hull)
   const wing=j===0?brass:C.light
   a.box(x+.246,1.637,v,.131,.214,.099,wing)
   a.rail([x+.246,1.703,v],[x+.246,1.867,v-.081],.038,coal)
 }
 const where=b.way(x,-z)
 let last=0
 return (t,age,dt)=>{
   const power=exp(-age*.594)*smooth(.01,.21,age)
   spinner.rotation.x-=dt*(.314+10.73*power)
   if(power>.179&&g.time>last){
      g.lake?.water?.pop(where.x,where.z-.734,.42)
      last=t+.226
   }
 }
}
export function mechanism(g,b,group){
 const a=new Yard(),root=new T.Group()
 root.position.set(b.x,0,b.z)
 root.rotation.y=-b.yaw
 const rhythm=[sounder,pipes,osprey,mill][b.i](root,a,b,g)
 const bell=chime(root,a,b)
 for(const side of [-1,1]){
   const x=side*(b.w*.5-.16)
   const span=b.d/Math.ceil(b.d/3.14)
   for(let j=0;j<=Math.ceil(b.d/3.14);j++){
     const v=min(b.d-.119,.164+span*j),z=-v
     const spot=b.way(x,v)
     const y=max(-12,g.world.land(spot.x,spot.z)-.18)
     if(y>=1.119)continue
     a.post(x,y,z,.114,1.171-y,C.pine)
     a.post(x,1.138,z,.123,.064,b.hull)
     if(v<b.d-3.64){
       a.post(x,1.11,z,.06,.552,C.light)
       a.post(x,1.59,z,.072,.071,b.hull)
       if(j>0)a.rail([x,1.522,z],[x,1.522,z+span],.018,C.rope)
     }else a.bollard(x,1.162,z,.068)
   }
   a.lifeRing(side*(b.w*.5+.11),.853,-b.d+.81,.216,side*PI/2)
 }
 root.add(a.mesh('Survey crew • landing '+b.name,plain(),false));group.add(root)
 return (t,age,dt)=>{
    const t0=max(0,age)
    bell.rotation.z=.026*sin(t*2.861)+.711*sin(11.537*t0)*exp(-t0*1.761)
    rhythm(t,t0,dt)
 }
}
