// The engineering students who keep designing bridges for chipmunks
// have finally got a prototype up. Two small decks, with a larger one
// squeezed between for the researchers. Acorns always have priority.
import * as T from '../vendor/three.module.js'
import {Sheet,WOOD} from '../college/fabric.js'
import {smooth,clamp,mix} from '../shore.js'
const {PI,sin,cos,atan2,hypot,abs,floor,max,min,exp}=Math
const rail=0x714831,paint=0xeab739,brass=0xfbca61,dark=0x48372f,teal=0x197065,
      iron=0x313d40,red=0xc63d21,paper=0xffe7b5
const colours=[0x935029,0x99572c,0xaa6534,0xb96e32,0xa66536]

function enamel(q,y){
 // A little white acorn carved into the cast face of each pole.
 q.round(0,y,.031,.166,0,brass,19)
 q.round(0,y,.041,.143,0,teal,19)
 q.cut([0,y-.109],[.071,y-.018],[.061,y+.011],[-.069,y+.011],.049,.008,paper)
 q.cut([-.084,y+.021],[.082,y+.021],[.056,y+.061],[-.058,y+.061],.051,.008,paint)
 q.bar(0,y+.053,.032,y+.107,.057,.018,.011,brass)
}
const side=.498
function art(g,b){
 const q=new Sheet()
 const {length:L,width,end,floor:h}=b
 const count=Math.round((L+2*end)/.235)
 const stride=(L+2*end)/count
 const piece=(a,c,v,r,w,depth,tone,t=WOOD)=>{
    const u=h(a)-depth+r,y=h(c)-depth+r
    q.cut([a,u],[c,y],[c,y+depth],[a,u+depth],v,w,tone,t)
 }
 for(let i=0;i<count;i++){
   const x=i*stride-end+.006,u=x+stride-.012
   const repair=i===6||i===9||i===count-4
   piece(x,u,0,0,2*width+.026*sin(i*8.42),.099,repair?paint:colours[i*13%5])
   if(i%4===1)piece(x,u,0,-.08,1.167,.121,i%3?dark:red)
   const y=h(x+.11)
   for(const s of [-1,1]){
      const z=.344*s
      q.box(x+.102,y+.004,z,.043,.016,.038,iron)
      // One lane per direction. Each has a different handrail colour.
      piece(x,u,s*side,.378,.189,.059,i%6===0?paint:colours[i*7%5])
   }
 }
 const posts=[-.45,L+.45]
 for(const s of [1,-1]){
   const lane=s>0?teal:red,v=side*s
   for(let i=0;i<16;i++){
      const x=mix(posts[0],posts[1],i/16),c=mix(posts[0],posts[1],(i+1)/16)
      const u=i/16,t=(i+1)/16
      const y=h(x)+1.183-1.88*u*(1-u),h1=h(c)+1.183-1.88*t*(1-t)
      q.bar(x,y,c,h1,v,.039,.04,dark)
      q.bar(x,h(x)-.112,c,h(c)-.112,v,.051,.051,iron)
      if(i&&i%2===0){
         q.box(x,(y+h(x)-.111)*.5,v,.041,y-h(x)+.111,.043,lane)
         q.turn(x,h(x)+.12,v,.043,.034,.084,7,brass)
      }
      if(i===4||i===12){
         q.turn(x,h(x)+.209,v,.089,.042,.114,8,brass)
         q.turn(x,h(x)+.183,v,.028,.028,.027,7,dark)
         q.turn(x,h(x)+.312,v,.046,.024,.046,8,teal)
      }
   }
 }
 for(const x of posts){
   const y=h(x)
   for(const s of [1,-1]){
     const z=s*side
     q.box(x,y+.48,z,.132,1.567,.114,rail,WOOD)
     q.box(x,y+.429,z,.147,.234,.123,s>0?teal:red,WOOD)
     q.box(x,y+1.21,z,.151,.14,.132,paint,WOOD)
     q.turn(x,y+1.273,z,.099,.02,.136,8,brass)
     q.box(x,y+.677,z,.149,.038,.141,brass)
   }
   // Draw enamel at eye level in the pedestrian's frame.
   const s=x<0?-1:1
   q.face(x,side*s,s*PI/2)
   enamel(q,y+1.05)
   q.face(x,side*s,-s*PI/2)
   enamel(q,y+1.05)
   q.box(0,y+1.044,0,.166,.216,.061,teal)
   q.face()
 }
 const mesh=new T.Mesh(q.geometry(),g.college.art.mat)
 mesh.position.set(b.a.x,0,b.a.z)
 mesh.rotation.y=atan2(-b.az,b.ax)
 mesh.name='Echo Cut • small mammal crossing'
 mesh.castShadow=mesh.receiveShadow=true
 g.scene.add(mesh)
 const pos=mesh.geometry.getAttribute('position')
 pos.setUsage(T.DynamicDrawUsage)
 const before=new Float32Array(pos.count),factor=new Float32Array(pos.count)
 for(let j=0;j<pos.count;j++){
    before[j]=pos.getY(j)
    factor[j]=b.bend(pos.getX(j))
 }
 let prev=0
 function sway(q,visible){
   mesh.visible=visible
   if(!visible||abs(q-prev)<.00061)return
   prev=q
   for(let j=0;j<pos.count;j++)pos.setY(j,before[j]-q*factor[j])
   pos.needsUpdate=true
 }
 return {mesh,sway}
}

function crossingGuard(g,b,direction){
 const {length:L}=b
 const left=-.291,right=L+.291
 let from=direction>0?left:right,to=direction>0?right:left
 let x=from,delay=direction>0?1.26:4.03,startled=0,time=0,before=0,move=0
 const offset=direction>0?0:3.2
 const who={kind:'chipmunk',photoName:'The commute',beat:0,scale:1.181,rise:1,busy:0,x:0,y:0,base:0,z:0,yaw:0,
   pitch:0,bank:0,look:0,nod:0}
 function call(){
   if(!move)delay=min(delay,direction>0?.18:.681)
   startled=3.4
 }
 function scurry(dt,p,eye,draw,visible){
   time+=dt
   startled=max(0,startled-dt)
   const dist=hypot(eye.x-b.a.x,eye.z-b.a.z,eye.y-b.a.top)
   if(dist>39||g.light<.07&&!startled)return
   const approaching=hypot(p.x-who.x,p.z-who.z)<3.7&&p.speed>1.31
   if(!move){
     if(approaching)call()
     delay-=dt
     if(delay<=0){move=dt||.0001;before=0}
   }
   const t=min(1,move)
   const progress=t*.686+.314*smooth(0,1,t)
   x=mix(from,to,progress)
   if(move){
     if(before<.25&&progress>=.25||before<.75&&progress>=.75){
       g.sound?.('chink',who.x,who.z,.41)
     }
     before=progress
     move+=dt/(2.72-.42*smooth(0,.8,startled))
     if(t>=1){
        move=0;delay=4.2+1.3*sin(time+offset)
        const next=from;from=to;to=next
     }
   }
   const at=b.world(x,side*direction)
   const pace=move?1:0,yaw=atan2(b.ax,-b.az)+(to>from?0:PI)
   const turn=atan2(sin(yaw-who.yaw),cos(yaw-who.yaw))
   who.yaw+=turn*(1-exp(-dt*11))
   who.busy+=(pace-who.busy)*(1-exp(-dt*16))
   who.rise=1-who.busy
   who.beat+=dt*(4.1+who.busy*31)
   who.x=at.x;who.z=at.z
   who.base=b.height(x)+.381+who.busy*.094*max(0,sin(who.beat))
   who.y=who.base+.176
   who.look=who.rise*(.483*sin(time*4.199+offset)+.37*direction)
   who.nod=.131*cos(time*4.7+offset)*who.rise
   who.pitch=(b.height(x+.131)-b.height(x-.131))*(to>from?1:-1)*3.81
   who.bank=.082*sin(who.beat)
   const faded=1-smooth(19,31,hypot(at.x-eye.x,who.y-eye.y,at.z-eye.z))
   if(faded>.032){
     draw.enter(who,faded)
     visible.push(who)
   }
 }
 return {who,call,scurry}
}

export function bridge(g){
 const b=g.world.shield.bridge
 const {length:L,load}=b
 const frame=art(g,b)
 const pair=[crossingGuard(g,b,1),crossingGuard(g,b,-1)]
 let v=0,entry=0,visiting=false,heard=0,last=0
 function ring(){
   const p=g.player
   if(!p||hypot(p.x-b.a.x,p.z-b.a.z)>L+11)return
   for(const guard of pair)guard.call()
   heard=4
   if(visiting)v+=.619
 }
 function crossing(dt,p,eye,draw,visible){
   for(const guard of pair)guard.scurry(dt,p,eye,draw,visible)
 }
 function before(dt){
   const p=g.player
   const show=hypot(g.camera.position.x-b.a.x,g.camera.position.z-b.a.z)<161
   if(!show){
      frame.sway(0,false)
      load.sag=v=entry=0;visiting=false
      return
   }
   const u=b.along(p.x,p.z),across=b.across(p.x,p.z)
   const here=abs(across)<b.width+.121&&u>=-.64&&u<=L+.64
   const on=here&&p.grounded&&abs(p.y-b.height(u))<.261
   const foot=p.mode==='foot'
   const target=on?(foot?.136:.186)*b.bend(u):0
   if(on){
      p.surface='wood'
      if(!visiting){
         entry=u<L*.27?-1:u>L*.73?1:0
         visiting=true;last=floor(u)
         v+=clamp((p.touchdown||0)*.842)
      }
      if(foot&&(!p.gesture||p.gesture==='balance')){
         p.gesture='balance'
         p.gestureEnd=g.time+.131
         p.lean=mix(p.lean,.129*sin(p.stride)+.27*across,.44)
      }
      if(last!==floor(u)){
        v+=.067
        last=floor(u)
        g.sound?.('plank',p.x,p.z,.227)
      }
      if(entry&&(entry>0?u<.54:u>L-.54)){
        if(!g.activity&&!g.profile?.stamps?.['shield.research'])g.award?.('wild',33,0,'Field assistant','shield.research')
        entry=0
      }
   }else if(!here||abs(p.y-b.height(u))>2.9){
      entry=0;visiting=false
   }
   const press=heard>0?.021*sin(heard*15):0
   heard=max(0,heard-dt)
   if(Math.abs(v)+Math.abs(target+press-load.sag)>1e-4){
      const n=Math.ceil(dt*75)
      for(let i=0;i<n;i++){
         const k=dt/n
         v+=k*(169*(target+press-load.sag)-9.3*v)
         load.sag=clamp(load.sag+v*k,-.083,.247)
      }
   }
   frame.sway(load.sag,show)
 }
 return {before,crossing,ring,pair}
}
