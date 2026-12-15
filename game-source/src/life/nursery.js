// Branta canadensis. Something glints in the long grass.
import * as T from '../vendor/three.module.js'
import {Sculpt,sides,ink,cream,sin,cos,PI,TAU,clamp,mix,angle,hypot,min,max,abs,smooth,damp} from '../fauna/parts.js'
const reeds=0xbc8138,linen=0xe7cf92,brown=0x75513a,dark=0x33272b
const corn=0xf9b749,gold=0xffd66a,straw=0xffe592
const strawColours=[0x664330,0xb27e42,0x896038,0x966432,0xdcaa52,0xf6d783,0x716b39]
function nest(r){
 const m=new Sculpt()
 // A deep woven bowl. Grey-white flank feathers line the inside.
 m.section(0,0,0,brown,[[-.181,.721,.698],[.016,.766,.731],[.13,.592,.697,.04,.03,1,reeds],
   [.188,.518,.482],[.141,.43,.398,.024,.02,1,linen],[.076,.371,.364],[.071,0]],15)
 for(let j=0;j<124;j++){
   const a=2.413*j,h=r(),v=.74-.273*h+r()*.074,x=v*sin(a),z=v*cos(a),y=.172*h
   const w=.081+r()*.216
   m.rod([x-w*cos(a),y,z+w*sin(a)],[x+w*cos(a),y+.021+r()*.038,z-w*sin(a)],j%3?.014:.021,
     strawColours[j%7],4,.007)
 }
 for(let i=0;i<23;i++){
   const a=i*2.38,d=i%5?.483:.311
   m.oval(d*cos(a),.168,r()*.09+d*sin(a),.183,.041,.069,i%3?0xd4bd92:0xece0c6,6,3)
 }
 // Bits of grass caught between the reeds.
 for(let i=0;i<9;i++){
   const a=i*2.731+.178,D=.807+r()*.224,x=sin(a)*D,z=cos(a)*D
   for(let j=0;j<5;j++){
      const u=r()*TAU
      m.rod([x,-.064,z],[x+.171*cos(u),.079+.224*r(),z+.161*sin(u)],.032,j%3?0x908333:0x8da74b,4,.001)
   }
 }
 return m.finish()
}
function clutch(){
 const m=new Sculpt()
 for(let i=0;i<4;i++){
   const a=i*PI*.5+.32,x=.217*cos(a)+.031,z=.19*sin(a)-.01
   const colour=i%2?0xf8edd2:0xfff8df
   m.at(x,.201,z,[.413,.211+i*.17,-.476],()=>{
     m.section(0,0,0,colour,[[-.173,0],[-.141,.093,.093],[-.084,.123,.123],[0,.126,.126],
       [.087,.097,.097],[.137,.06,.06],[.156,0]],9)
   })
 }
 return m.finish()
}
function scarf(){
 const m=new Sculpt()
 m.oval(0,.181,0,.503,.142,.42,0xfff4da,10)
 m.oval(0,.243,.056,.33,.114,.25,0xf9fbfd,9)
 m.at(0,.236,0,[0,.128,-.18],()=>{
    m.oval(0,.038,.031,.269,.161,.219,0xc92b26,10)
    for(let i=0;i<16;i++){
      const a=TAU*i/16
      m.oval(.221*sin(a),.022,.057+.18*cos(a),.06,.071,.062,0xe23427,6)
    }
    m.oval(0,.092,.049,.253,.021,.205,cream,9)
    m.oval(.057,.203,0,.092,.093,.091,cream,8)
    for(let i=0;i<7;i++)m.oval(.057+.058*cos(i*TAU/7),.22,.056*sin(i*TAU/7),.053,.061,.056,cream,6)
 })
 return m.finish()
}
function gosling(){
 const m=new Sculpt()
 m.oval(0,.09,0,.103,.093,.151,corn,10)
 m.oval(0,.056,-.043,.091,.073,.115,straw,9)
 m.oval(0,.097,.062,.091,.087,.128,0xac7738,9)
 m.oval(0,.139,.139,.046,.036,.09,gold,8)
 for(const s of sides){
   m.oval(s*.069,.103,.023,.046,.059,.117,0xb48435,9)
   m.oval(s*.076,.097,.031,.043,.041,.098,0xec9c25,9)
   m.oval(s*.047,.019,-.041,.031,.018,.071,brown,7)
 }
 m.oval(0,.177,-.112,.068,.11,.073,straw,9)
 m.oval(0,.267,-.131,.095,.103,.107,gold,11)
 m.oval(0,.312,-.108,.093,.061,.096,0xc6842b,10)
 for(const s of sides){
    m.oval(s*.069,.242,-.158,.033,.036,.055,straw,7)
    m.oval(s*.066,.281,-.142,.029,.022,.062,brown,9)
 }
 m.rod([0,.361,-.118],[-.036,.402,-.09],.022,0xc6842b,6,.002)
 m.oval(0,.242,-.222,.048,.029,.065,dark,8)
 m.oval(0,.221,-.224,.039,.011,.051,ink,8)
 m.oval(0,.257,-.259,.038,.012,.037,0x684334,8)
 for(const s of sides){
    m.oval(.071*s,.281,-.181,.024,.023,.023,ink,8)
    m.oval(.08*s,.291,-.197,.006,.006,.006,cream,6)
 }
 return m.finish()
}
// Scavenged bicycle bells. Three different lengths of fishing line
// tied to a fork of driftwood, complete with thumb levers and strikers.
const wires=[.48,.76,.57]
const perch=i=>-1.08+(i-1)*.58
function branch(g,f){
 const m=new Sculpt(),r=g.rng(6771+f.id),bark=0x78513a
 m.pipe([[-2.11,-.58,1.26,.17],[-2.15,.34,1.35,.14],[-1.98,1.57,1.21,.112],
   [-2.07,2.13,1.24,.089],[-1.84,2.66,1.26,.066],[-1.9,2.99,1.31,.036]],.08,bark,8)
 m.pipe([[-2.05,2.08,1.25,.1],[-1.69,2.56,1.25,.081],[-.49,2.61,1.25,.046],
   [.05,2.75,1.34,.02],[.17,2.89,1.31,.008]],.06,0xab784c,7)
 m.pipe([[-2,1.44,1.22,.068],[-2.36,1.68,1.28,.052],[-2.61,2.16,1.13,.016]],.04,0x946046)
 for(let i=0;i<3;i++){
   const x=perch(i),y=2.56+.024*i
   for(let k=-1;k<=1;k++)m.ring(x+.026*k,y,1.25,.092,.017,linen,10,4)
 }
 // A bit of a college scarf knotted around the wood.
 for(let i=0;i<5;i++)m.oval(-2,1.58+.047*i,1.22,.156,.049,.158,i===1?linen:0x145146,9,4)
 m.pipe([[-2.12,1.68,1.14],[-2.32,1.54,1.12],[-2.48,1.17,1.09]],.063,0x145146,5)
 for(let i=0;i<4;i++)m.rod([-2.51+i*.027,1.18,1.1],[-2.58+i*.038,1.08-.07*r(),1.08],.015,linen,4)
 // Individually planted on the uphill and downhill sides of the bowl,
 // leaving an opening toward the path for the welcoming committee.
 const c=cos(f.angle),s=sin(f.angle)
 // A few low junipers shelter the glade. Keep the needles irregular
 // and in loose families so the birds haven't planted a hedge.
 for(const side of sides){
   const start=side*(1.72+.39*r()),step=.94+.34*r()
   for(let i=0;i<3;i++){
     const a=start-side*i*step,d=4.03+r()*.62
     if(i===2&&(side>0||f.id%3===1))continue
     const x=d*sin(a),z=d*cos(a)
     const y=g.world.height(f.x+c*x-s*z,f.z+s*x+c*z)-f.y
     const h=.99+r()*.82
     for(let k=0;k<9;k++){
       const u=k*2.4,v=k/8
       const l=h*(1-.55*v),dx=sin(u)*v,dz=cos(u)*v
       const color=[0x285249,0x416654,0x467755,0x315c46][k%4]
       m.section(x+dx*.83,y,z+dz*.83,color,[
         [-.22,.08],[.14*l,.43,.35,0,0,.64],[.57*l,.36,.32,dz*.21,dx*.21],
         [.83*l,.19,.17,dz*.25,dx*.25,1.32],[l,0,0,dz*.31,dx*.31,1.58]
       ],6)
       for(let j=0;j<3;j++){
         const b=u+j*1.7
         m.rod([x+dx,y+.61*l,z+dz],[x+dx+.35*sin(b),y+l*(.71+.25*r()),z+dz+.35*cos(b)],.117,
           j===0?0x578356:color,4,.004)
       }
     }
   }
 }
 for(let j=0;j<17;j++){
   const a=(j/16-.5)*4.12+.17*r(),d=2.5+.81*r()
   const x=d*sin(a),z=d*cos(a)
   const y=g.world.height(f.x+c*x-s*z,f.z+s*x+c*z)-f.y
   const h=.58+.48*r(),light=j%3?0xb59039:0xc47231
   for(let k=0;k<7;k++){
     const u=r()*TAU,b=.23+.31*r(),l=h*(.38+.62*r()),dx=sin(u)*b,dz=cos(u)*b
     m.pipe([[x,y-.14,z,.039],[x+.4*dx,y+.68*l,z+.4*dz,.052],[x+dx,y+l,z+dz,.003]],.03,
       k%3?0x858331:light,3)
   }
   if(j%3===1)continue
   const b=x+.24*sin(a)
   m.rod([x,y-.13,z],[b,y+h*1.45,z],.019,0x9c8436,4,.011)
   m.rod([b-.035*sin(a),y+h*1.29,z],[b+.02*sin(a),y+h*1.57,z],.049,0x743b25,6,.038,true)
 }
 return m.finish()
}
function bicycleBell(i){
 const m=new Sculpt(),y=-wires[i],brass=0xffbc32
 m.rod([0,.016,0],[0,y,0],.011,linen,5)
 m.at(0,y,0,null,()=>{
   m.section(0,0,0,brass,[[-.116,0],[-.116,.154],[-.088,.184,.184,0,0,1,dark],
     [-.066,.19],[-.034,.19,.19,0,0,1,straw],[.055,.164],[.112,.087],[.116,0]],16)
   m.oval(0,.113,0,.058,.036,.058,dark,9)
   m.rod([.13,-.089,0],[.24,.044,0],.017,dark,6)
   m.oval(.207,.055,0,.041,.04,.039,cream,7)
   m.rod([-.12,-.102,0],[-.246,-.139,0],.022,dark,6)
   m.block(-.242,-.135,0,.084,.044,.114,[0xd94029,0x196659,0x29678d][i],.013,8)
   m.at(0,-.162,0,[0,PI/2,0],()=>m.ring(0,0,0,.063,.014,ink,12,4))
 })
 return m.finish()
}
function glimmer(){
 const vertices=[],faces=[]
 for(let j=0;j<8;j++){
   const a=TAU*j/8,k=j%2?.21:1
   vertices.push(.79*k*sin(a),k*cos(a),0)
   faces.push(8,j,(j+1)%8)
 }
 vertices.push(0,0,0)
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 mesh.setIndex(faces)
 return mesh
}
// A bow from both parents is the cue for a very short campus tour.
// Each youngster remembers the way back, even round a bush or a rock.
function fieldTrip(g,f,q,t,dt,j){
 const {world:w,player:p}=g
 const c=cos(f.angle),s=sin(f.angle)
 const dx=(j?-.218:.196),dz=-.236
 const hx=f.x+dx*c-dz*s,hz=f.z+dx*s+dz*c
 const set=()=>{
   q.x=hx;q.z=hz;q.y=f.y+.166;q.yaw=f.angle;q.speed=0
   q.away=false;q.path.length=0;q.hopping=0;q.test=-1
 }
 if(t-q.last>.612)set()
 q.last=t
 const active=f.outing&&t>f.walkAt+j*.476&&t>q.wait
 if(active&&!q.away){
   q.away=true
   q.named=false
   g.sound?.('gosling',q.x,q.z,.58)
 }
 if(!q.away)return
 const distance=hypot(q.x-p.x,q.z-p.z),home=hypot(q.x-hx,q.z-hz)
 let goalX=hx,goalZ=hz
 if(active){
    // Walk beside a quiet visitor. Fall into a little diagonal queue
    // behind one who gets going. No rails or invisible leader.
    const moving=clamp((p.speed||0)*.594)
    const side=(j?1:-1)*(.847-.288*moving)
    const back=.136+(.41+.491*j)*moving
    goalX=p.x+side*cos(p.yaw)-back*sin(p.yaw)
    goalZ=p.z+side*sin(p.yaw)+back*cos(p.yaw)
    if(distance<1.355&&!q.named){
      q.named=true;q.hopping=t+.399
      g.sound?.('gosling',q.x,q.z,.82)
    }
 }else{
    if(home<.07){set();return}
    // Once the grass between us and the bowl is clear, make a beeline
    // for the family. Otherwise retrace the little steps around a rock.
    if(q.path.length&&t>q.test){
      q.test=t+.291
      let clear=true,h=w.height(q.x,q.z)
      for(let r=.187;r<home;r+=.187){
         const x=mix(q.x,hx,r/home),z=mix(q.z,hz,r/home),y=w.height(x,z)
         if(y<.314||abs(y-h)>.227||!w.clear(x,z,.286,y,.433)||w.indoor(x,z)){clear=false;break}
         h=y
      }
      if(clear)q.path.length=0
    }
    while(q.path.length&&hypot(q.x-q.path.at(-1).x,q.z-q.path.at(-1).z)<.077)q.path.pop()
    if(q.path.length){
      goalX=q.path.at(-1).x;goalZ=q.path.at(-1).z
    }
 }
 const d=hypot(q.x-goalX,q.z-goalZ)
 const yaw=d>.271?Math.atan2(goalX-q.x,q.z-goalZ):active?Math.atan2(p.x-q.x,q.z-p.z):f.angle
 q.yaw+=clamp(angle(yaw-q.yaw),-dt*8.5,dt*8.5)
 const pace=active?min(2.94,d*5.2)*clamp((d-.217)*6):q.path.length?3.46:min(3.46,d*5.2)
 q.speed=damp(q.speed,pace,14,dt)
 const ds=min(d,dt*q.speed)
 if(ds>.0001){
    const x=mix(q.x,goalX,ds/d),z=mix(q.z,goalZ,ds/d),y=w.height(x,z)
    if(y<.314||!w.clear(x,z,active?.274:.181,y,.433)||abs(y-w.height(q.x,q.z))>.227||w.indoor(x,z)){
       if(active)q.wait=f.truce
       else q.path.pop()
       q.speed=0
    }else{
       const prev=q.path.at(-1)
       if(active&&(!prev||hypot(q.x-prev.x,q.z-prev.z)>.342)){
          q.path.push({x:q.x,z:q.z})
          if(q.path.length>96)q.wait=f.truce
       }
       q.x=x;q.z=z;q.stride+=ds*15.6
    }
 }
 const r=hypot(q.x-f.x,q.z-f.z)
 const step=clamp(q.speed*.711)
 q.y=w.height(q.x,q.z)+smooth(1.03,.491,r)*.166+
   .052*step*abs(sin(q.stride))+.142*max(0,sin(clamp((q.hopping-t)/.399)*PI))
}
export function nursery(g){
 const shapes=[],warm=new T.MeshStandardMaterial({vertexColors:true,roughness:.836})
 const brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,emissive:0x9f550c,emissiveIntensity:.36})
 const lit=brass.clone()
 lit.emissive.setHex(0xffb620)
 lit.emissiveIntensity=1.41
 const spark=new T.MeshBasicMaterial({color:0xfff7c3,side:T.DoubleSide,toneMapped:false})
 const rig=new T.Group()
 rig.name='Adopted by the Grounds Department'
 g.scene.add(rig)
 function make(i,fn){
    const o=new T.Mesh(shapes[i]??=fn(),warm)
    o.castShadow=o.receiveShadow=true;rig.add(o)
    return o
 }
 function start(f){
    const group=new T.Group()
    group.name='The registrar’s nursery'
    group.position.set(f.x,f.y,f.z)
    group.rotation.y=-f.angle
    rig.add(group)
    const bowl=make(0,()=>nest(g.rng(338617))),eggs=make(1,clutch),cap=make(2,scarf)
    const chicks=[make(3,gosling),make(3,gosling)]
    f.followers=chicks.map(()=>({x:0,z:0,y:0,last:-50,path:[],stride:0,wait:-1,away:false}))
    const fork=new T.Mesh(branch(g,f),warm)
    fork.receiveShadow=fork.castShadow=true
    const bells=wires.map((_,i)=>{
      const bell=make(4+i,()=>bicycleBell(i))
      bell.position.set(perch(i),2.56+.024*i,1.25)
      return bell
    })
    const gleam=new T.Mesh(shapes[7]??=glimmer(),spark)
    group.add(bowl,eggs,cap,...chicks,fork,...bells,gleam)
    return {group,eggs,cap,chicks,bells,gleam}
 }
 function mobile(f,t,{bells,gleam}){
   const reply=f.salute>0,age=reply?2.42-f.salute:t-f.bell
   const count=reply?3:age<5.984?f.rings:0
   const beat=(t+f.phase)%3.95
   gleam.visible=false
   for(let i=0;i<3;i++){
     const bell=bells[i],litUp=count>i
     const k=reply?age-.12*i:age
     const kick=(reply||count===i+1)&&k>0?sin(12*k)*Math.exp(-2.03*k):0
     bell.rotation.z=.064*sin(2.83*t+f.phase+i*1.05)+.59*kick
     bell.material=litUp?lit:brass
     const flash=reply?age-i*.33:beat-i*.41
     if(flash<0||flash>.39)continue
     const h=wires[i],a=bell.rotation.z
     gleam.position.set(perch(i)+h*sin(a)-.05,2.64+.024*i-h*cos(a),1.084)
     gleam.scale.setScalar((reply?.24:.18+smooth(5,14,f.range)*.16)*sin(PI*flash/.39))
     gleam.rotation.set(0,f.angle-(g.view?.yaw??0),.16+flash,'YXZ')
     gleam.visible=true
   }
 }
 function show(f,t,dt,shadow){
    const art=f.art??=start(f)
    const {eggs,cap,chicks}=art
    art.group.visible=true
    mobile(f,t,art)
    const cold=g.season?.winter||0,spring=g.season?.spring||0,summer=g.season?.summer||0
    // A red toque over the nest in the deep of winter. In spring a
    // clutch of four. As the thaw settles the nest watches you back.
    cap.visible=cold>.462
    eggs.visible=!cap.visible&&spring>.368
    for(let j=0;j<2;j++){
      const n=chicks[j]
      const q=f.followers[j]
      n.visible=!cap.visible&&!eggs.visible&&(!j||summer>.383)
      if(!n.visible){q.away=false;q.last=-50;continue}
      fieldTrip(g,f,q,t,dt,j)
      if(q.away){
         const x=q.x-f.x,z=q.z-f.z,r=Math.min(1,q.speed*.64)
         n.position.set(x*cos(f.angle)+z*sin(f.angle),q.y-f.y,z*cos(f.angle)-x*sin(f.angle))
         n.rotation.set(.077*sin(8.19*t)-r*.112,f.angle-q.yaw,r*.176*sin(q.stride),'YXZ')
         n.scale.setScalar(1.23)
         shadow(q.x,g.world.height(q.x,q.z),q.z,.257,.164,q.yaw)
         continue
      }
      const a=t*.48+f.phase+j*3.4,look=sin(a)*.441+.349*sin(a*3.14)
      const c=clamp(f.watch*.72+f.temper*.28)
      const duck=1-.321*f.temper
      const hop=f.salute>0?Math.max(0,sin(f.salute*8.7-j*2))*.173:0
      n.position.set((j?-.218:.196)+.036*cos(a*.834),.166+hop+.011*sin(9.4*a),-.236+.076*sin(a))
      n.rotation.set(.071*sin(2.9*a),-(look*(1-c)+c*(f.facing-f.angle)),.071*cos(a*3.3),'YXZ')
      n.scale.set(1.23,1.23*duck,1.23)
    }
 }
 function hide(f){
    if(f.art)f.art.group.visible=false
    if(f.followers)for(const q of f.followers)q.away=false
 }
 return {show,hide}
}
