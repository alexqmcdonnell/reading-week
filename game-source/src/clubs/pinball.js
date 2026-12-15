import * as T from '../vendor/three.module.js'
import {clamp} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {loon} from '../insignia.js'
const {atan2,abs,hypot,sign,sin,cos,max,min,round,PI}=Math
// Every co-op cabinet has a different bumper layout. The names also
// appear on the art between the two flippers.
const tables={
 union:['Overdue',ink,gold,[[-.199,-.302],[.146,-.282],[-.017,-.11],[-.205,.043],[.154,.109]]],
 pub:['Last Call','#7c2739','#ff9a56',[[-.221,-.274],[.033,-.28],[.182,-.109],[-.203,-.029],[.001,.139]]],
 finch:['Gull Power','#193858','#87e9ce',[[.162,-.319],[-.12,-.329],[-.071,-.116],[.171,.098],[-.271,.176]]],
 tuck:['Ship Shape','#1d465e','#ffb335',[[-.14,-.351],[.115,-.253],[-.259,-.093],[.019,.006],[-.166,.156]]],
 dive:['Soda Pop','#862e25','#ffe494',[[-.191,-.33],[.076,-.248],[-.178,-.11],[.181,-.016],[-.045,.128]]],
 covert:['Loonie Bin','#243b28','#ffe551',[[-.284,-.291],[.057,-.34],[.164,-.08],[-.089,-.123],[-.229,.126]]]
}
const bounce=(ball,x,z,vx,vz,r,gain,boost=0)=>{
  const u=ball.x-x,v=ball.z-z,d=hypot(u,v)
  if(d>=r||d<.000001)return false
  const nx=u/d,nz=v/d,rate=nx*(ball.dx-vx)+nz*(ball.dz-vz)
  ball.x=x+(r+.00003)*nx;ball.z=z+(r+.00003)*nz
  if(rate<.00001){
    const q=(1+gain)*min(rate,0)-boost
    ball.dx-=q*nx;ball.dz-=q*nz
    return -rate
  }
  return false
}
function nearest(x,z,a,b,u,v){return clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))}
const rails=[
 [-.423,-.47,-.423,.303],[-.423,.303,-.29,.493],[-.29,.493,-.236,.574],
 [.313,.57,.313,-.394],[.313,.323,.218,.494],[.218,.494,.18,.58],
 [.431,-.456,.431,.652],[.431,.652,.313,.652],
 [.431,-.456,.304,-.576],[.304,-.576,-.275,-.576],[-.275,-.576,-.423,-.47],
 [-.317,.153,-.192,.326],[-.192,.326,-.34,.273],
 [.24,.19,.135,.321],[.135,.321,.244,.261]
]
const ballR=.028
export function machine(id,sound=()=>{}){
 const [name,color,accent,spots]=tables[id]||tables.union
 const ball={x:.373,z:.48,dx:0,dz:0}
 const pegs=spots.map(([x,z],i)=>({x,z,i,r:.067,light:0,hit:false}))
 const hands=[-1,1].map((side,i)=>({x:i?.207:-.313,z:.426,angle:.425,side,omega:0,length:.196,hold:0}))
 const q={name,ball,color,accent,pegs,hands,live:false,returns:0,wakes:0,bat:0,count:3,score:0,combo:0,sets:0,serve:1,points:0,time:0,dead:false}
 let silent=0,stall=0,last=0
 function launch(){
  if(q.live||q.dead)return
  q.live=true;ball.dx=0;ball.dz=-2.77-.1*sin(q.time*8)
  q.points++;q.combo=0;q.serve=0
  sound('flick')
 }
 function stroke(i){
  const h=hands[i]
  if(q.dead)return
  if(h.hold<.025)sound('puck')
  h.hold=.104
  if(!q.live)launch()
 }
 function play(dt,left,right){
  q.time+=dt
  silent=max(0,silent-dt)
  for(const peg of pegs)peg.light=max(0,peg.light-dt*3.3)
  for(const [i,h] of hands.entries()){
    const press=i?right:left
    h.hold=max(0,h.hold-dt)
    const goal=press||h.hold>0?-.581:.425
    const rate=goal<h.angle?13.8:9.6
    const prev=h.angle
    h.angle+=clamp(goal-h.angle,-rate*dt,rate*dt)
    h.omega=(h.angle-prev)/dt
  }
  if(!q.live){
   if(!q.dead&&q.points){q.serve-=dt;if(q.serve<=0)launch()}
   return
  }
  const b=ball
  b.dz+=2.07*dt
  const friction=1-.098*dt
  b.dx*=friction;b.dz*=friction
  b.x+=b.dx*dt;b.z+=b.dz*dt
  for(const [x,z,e,l] of rails){
   const u=e-x,v=l-z,t=nearest(b.x,b.z,x,z,u,v)
   const pulse=bounce(b,x+t*u,z+t*v,0,0,.012+ballR,.765)
   if(pulse>1.24&&!silent){sound('rim');silent=.06}
  }
  for(const h of hands){
    const a=-h.side*h.length*cos(h.angle),c=h.length*sin(h.angle)
    const m=nearest(b.x,b.z,h.x,h.z,a,c)
    const ux=h.side*h.length*sin(h.angle)*m*h.omega
    const uz=h.length*cos(h.angle)*m*h.omega
    const pulse=bounce(b,h.x+a*m,h.z+c*m,ux,uz,.022+ballR,.83)
    if(pulse!==false&&h.omega<-.3&&b.dz<-.32&&q.time-q.bat>.21){
     q.bat=q.time;q.returns++;q.score+=250
    }
    if(pulse>.64&&!silent){sound('board');silent=.09}
  }
  for(const h of pegs){
    const impulse=bounce(b,h.x,h.z,0,0,h.r+ballR,.80,h.light>.7?0:.46)
    if(impulse!==false&&h.light<.69){
      q.combo=q.time-last<1.21?min(5,q.combo+1):1
      q.score+=(h.hit?20:85)*q.combo
      h.light=1;h.hit=true;last=q.time
      sound('ivory'+(h.i%4+1))
      if(pegs.every(v=>v.hit)){
       for(const v of pegs)v.hit=false
       q.sets++;q.score+=375;sound('ring')
      }
    }
  }
  const speed=hypot(b.dx,b.dz)
  if(speed>3.23){b.dx*=3.23/speed;b.dz*=3.23/speed}
  stall=speed<.126?stall+dt:0
  if(stall>1.04){
    b.dx+=b.x>0?-.57:.49;b.dz-=.47;stall=0
    sound('chink')
  }
  if(b.z>.689||abs(b.x)>.49||b.z<-.71){
   q.count--;q.combo=0;q.live=false;q.serve=1.12
   b.x=.373;b.z=.48;b.dx=b.dz=0
   if(q.count<=0){q.dead=true;q.serve=0}
   sound('sink')
  }
 }
 return Object.assign(q,{launch,stroke,play})
}
function backglass(ctx,board){
 const {color,accent,name}=board
 ctx.fillStyle=color;ctx.fillRect(0,0,600,880)
 ctx.strokeStyle=accent;ctx.lineWidth=3
 ctx.beginPath()
 for(let j=0;j<12;j++){
   ctx.moveTo(300,810);ctx.lineTo(j*72-122,0)
 }
 ctx.globalAlpha=.27;ctx.stroke();ctx.globalAlpha=1
 for(let i=0;i<128;i++)disc(ctx,300+278*sin(i*4312.9),436+420*cos(i*310.641),i%4?1.6:3,i%5?oat:accent)
 for(let n=0;n<8;n++)wire(ctx,558,206+n*44,575,193+n*44,5,accent)
 ctx.save();ctx.translate(266,517);ctx.rotate(-.135)
 ctx.fillStyle=accent;ctx.fillRect(-135,-45,270,84)
 labels(ctx,name,0,-4,'64px Yellowtail',color,250)
 ctx.restore()
 labels(ctx,'LOAN DEPT.',267,589,'19px Graduate',oat,202)
 loon(ctx,267,648,1.67)
 for(const side of [-1,1]){
  for(let j=0;j<2;j++){
   ctx.beginPath()
   ctx.moveTo(267+side*75,812-j*32);ctx.lineTo(267,781-j*32);ctx.lineTo(267-side*75,812-j*32)
   ctx.strokeStyle=accent;ctx.lineWidth=9;ctx.stroke()
  }
 }
}
export function pinball({g,s,a,frame,finish,reward}){
 a.flippers=true
 const base=s.cabinet||s.target
 const t=s.cabinet?0:s.building==='union'?.815:.706
 const origin={x:base.x+t*sin(s.yaw),y:s.y+.971,z:base.z-t*cos(s.yaw)}
 const k=sceneKit(g,s,origin)
 const {box,coin,round,paint,keep}=k
 k.group.scale.set(.925,1,.899);k.group.position.x-=.105*sin(s.yaw);k.group.position.z+=.105*cos(s.yaw)
 const board=machine(s.building,key=>g.sound(key))
 const face=k.face(0,.021,.045,.905,1.319,660,962,true)
 face.draw(c=>{c.save();c.scale(1.1,962/880);backglass(c,board);c.restore()})
 box(0,0,.045,.947,.041,1.364,wood)
 const hot=paint(board.accent,true),blue=paint('#bfeeff',true),lit=paint(oat,true)
 const brass=keep(new T.MeshStandardMaterial({color:0xffd16c,metalness:.24,roughness:.32}))
 const chrome=keep(new T.MeshStandardMaterial({color:0xc7e6e5,metalness:.2,roughness:.19,emissive:0x233944}))
 for(const [x,z,e,l] of rails){
  const d=hypot(x-e,z-l)
  const obj=box((x+e)/2,.046,(z+l)/2,d+.018,.051,.024,brass)
  obj.rotation.y=atan2(z-l,e-x)
 }
 for(const q of board.pegs){
   coin(q.x,.054,q.z,q.r,.056,wood)
   coin(q.x,.036,q.z,q.r+.015,.025,brass)
   q.top=coin(q.x,.087,q.z,q.r*.94,.022,hot)
   q.lamp=coin(q.x,.105,q.z,q.r*.59,.018,blue)
   coin(q.x,.117,q.z,.012,.013,brass)
 }
 const pads=[]
 for(const h of board.hands){
  const group=new T.Group()
  k.group.add(group);pads.push(group)
  group.position.set(h.x,.055,h.z)
  box(-h.side*h.length/2,0,0,h.length,.067,.043,paint(brick,true),group)
  coin(0,0,0,.029,.071,brass,group)
  coin(-h.side*h.length,0,0,.022,.067,lit,group)
  box(-h.side*h.length*.5,.034,0,h.length*.72,.004,.012,lit,group)
 }
 const orb=round(.38,.073,.475,ballR,ballR,ballR,chrome)
 const shade=coin(0,.024,0,.035,.003,ink)
 const stripes=[0,1,2].map(i=>coin(.375,.032,.41-i*.12,.025,.012,hot))
 const record='cabinet.'+s.building
 const best=g.profile.records[record]||0
 const step=1/240
 let slack=0,ended=false
 const held=[false,false]
 function update(dt){
  const input=g.input
  const left=input.x<-.45,right=input.x>.45
  if(left&&!held[0])board.stroke(0)
  if(right&&!held[1])board.stroke(1)
  held[0]=left;held[1]=right
  slack+=min(.085,dt)
  while(slack>step){
   board.play(step,left||input.actionHeld,right||input.secondHeld)
   slack-=step
  }
  const b=board.ball
  orb.position.set(b.x,.068,b.z);shade.position.set(b.x+.012,.023,b.z+.006)
  board.hands.forEach((h,i)=>pads[i].rotation.y=h.angle*h.side)
  for(const q of board.pegs){
   q.lamp.material=q.hit?lit:paint(board.color,true)
   q.top.material=q.light>.03?blue:hot
   q.top.scale.y=.019+q.light*.031
  }
  stripes.forEach((ob,i)=>ob.material=i<board.count?hot:paint(ink))
  const qualified=board.returns>=3
  let sub=board.returns+' / 3 returns'
  if(!board.points)sub='Flip to launch'
  else if(qualified)sub=board.combo>1?'×'+board.combo+' combo':best?'Best '+best:'Borrowed time'
  a.brief={title:board.name,stat:String(board.score),sub:sub+' · '+'●'.repeat(board.count)}
  if(qualified&&!board.prize){
    board.prize=true
    const highest=board.score>best
    if(highest)g.profile.records[record]=board.score
    reward('sport',52,5,'Triple return · '+board.score,record,highest?19:7)
  }
  if(board.dead&&!ended){
   ended=true
   const score=board.score,highest=score>best
   if(highest)g.profile.records[record]=score
   if(!board.prize)g.notice('Three flipper returns earn a pin',3)
   else g.notice((highest?'High score':'Full tilt')+' · '+score,3)
   g.save()
   finish(1.6)
  }
 }
 function controls(){return [choice('Left','arrow',()=>board.stroke(0)),choice('Right','arrow',()=>board.stroke(1))]}
 function camera(){frame(k,1.064,1.478,.226,.025,.062,1.425)}
 return {board,controls,camera,update,dispose:k.dispose}
}
