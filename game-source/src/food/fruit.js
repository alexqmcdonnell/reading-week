import {rng,mix,smooth} from '../shore.js'
const {PI,sin,cos,sqrt}=Math,TAU=2*PI
const centre=-.233,apron=0x236154,flour=0xffefa4
const xy=(angle,r,y)=>[sin(angle)*r,y,-cos(angle)*r]
function fruit(a,colour,t,r,h,size=1){
 const [x,,z]=xy(t,r,0)
 const red=colour==='r'
 const d=.067*size
 const tint=red?0xc61c24:0x254390
 const k=red?0x73201e:0x1c2447
 a.oval(x,h+.015,z,d*1.14,d*.61,d*1.12,0xffe6be,11,6)
 if(red){
  for(let j=0;j<7;j++){
    const phi=TAU*j/7
    a.oval(x+cos(phi)*d*.56,h+d*.59,z+sin(phi)*d*.56,d*.49,d*.57,d*.49,tint,8,5)
  }
  a.oval(x,h+d*.71,z,d*.47,d*.54,d*.47,tint,11,6)
  a.oval(x,h+d*1.13,z,d*.24,d*.124,d*.24,k,8,5)
 }else{
  a.oval(x,h+d*.62,z,d,d*.69,d,tint,13,7)
  for(let j=0;j<5;j++){
    const phi=TAU*j/5
    a.oval(x+cos(phi)*d*.25,h+d*1.27,z+sin(phi)*d*.25,d*.187,d*.067,d*.187,k,7,4)
  }
 }
 a.oval(x-.023*size,h+1.17*d,z-.015*size,.013*size,.008,.009*size,0xffedbb,7,4)
}
function wedge(a,w,d,i){
 const R=rng('baked-'+i)
 const top=.119,rad=.584,n=7
 // The crust and spiced apple filling continue down the cut faces.
 const fan=(r,h,col)=>{
   const start=a.v.length/3
   a.pt(0,h,0,0,1,0,col)
   for(let j=0;j<=n;j++){
    const ang=w*(j/n-.5)
    a.pt(...xy(ang,r,h),0,1,0,col,.94+R()*.057)
    if(j>0)a.index.push(start,start+1+j,start+j)
   }
 }
 function side(x,y,dx,dy,col,h,l){
   const start=a.v.length/3,m=Math.hypot(dx-x,dy-y)
   const nx=(dy-y)/m,nz=(x-dx)/m
   a.pt(x,h,y,nx,0,nz,col)
   a.pt(dx,h,dy,nx,0,nz,col)
   a.pt(dx,l,dy,nx,0,nz,col,.86)
   a.pt(x,l,y,nx,0,nz,col,.86)
   a.index.push(start,start+1,start+2,start,start+2,start+3)
 }
 fan(rad,top,0xc76425)
 for(const [r,h,l,col] of [[rad,.052,.013,0xc57431],[rad,.106,.052,0xb73518],[rad,top,.106,0xeea33c]]){
   const x=sin(w/2)*r,y=-cos(w/2)*r
   side(0,0,-x,y,col,h,l);side(x,y,0,0,col,h,l)
   for(let j=0;j<n;j++){
     const ang=w*(j/n-.5),v=ang+w/n
     side(r*sin(ang),-r*cos(ang),r*sin(v),-r*cos(v),0xc36621,h,l)
   }
 }
 for(let j=0;j<38;j++){
   const phi=w*(R()-.5),r=.07+sqrt(R())*.44
   a.oval(...xy(phi,r,top),.013+R()*.024,.012,.014+R()*.012,j%3?0xe48534:0xffc24c,7,4)
 }
 for(let j=0;j<3;j++){
   const r=.179+j*.136
   const curve=Array.from({length:8},(_,k)=>xy(w*(k/7-.5),r,top+.016))
   a.pipe(curve,.018,0xf7bd60,7)
 }
 for(let j=0;j<2;j++){
   const t=w*(j-.5)*.56
   a.rod(xy(t,.043,top+.028),xy(t,.552,top+.028),.023,0xf1b051,7,.023,true)
 }
 for(let j=0;j<6;j++){
   const t=w*((j+.5)/6-.5)
   a.at(...xy(t,rad,top),[0,-t+.53,0],()=>a.oval(0,0,0,.039,.054,.091,j%2?0xe58a31:0xf2a337,11,6))
 }
 if(d.length===1)fruit(a,d,0,i%2?.417:.363,.158,1.1)
 else{fruit(a,d[0],0,.439,.158);fruit(a,d[1],0,.242,.158,.902)}
}
function cloth(c,b){
 const point=(x,z,r,col)=>{
  c.beginPath();c.fillStyle=col;c.arc(x,z,r,0,TAU);c.fill()
 }
 c.fillStyle='#e9d6b5';c.fillRect(0,0,1024,800)
 c.fillStyle='#a63f305b'
 for(let i=0;i<29;i++){
   c.fillRect(i*38,0,19,800)
   c.fillRect(0,i*38,1024,19)
 }
 c.fillStyle='#f9ebcd';c.fillRect(781,22,219,758)
 c.fillStyle='#203b39';c.fillRect(790,31,201,740)
 c.fillStyle='#ffd064';c.textBaseline='middle';c.textAlign='center';c.font='bold italic 42px serif'
 c.fillText('Orders',892,73,173)
 point(395,411,380,'#2a0e1266')
 point(393,400,380,'#183c41')
 point(393,400,375,'#fdecce')
 point(393,400,358,'#355f62')
 point(393,400,352,'#edce97')
 point(393,400,344,'#234846')
 point(393,400,337,'#173334')
 for(let i=0;i<b.pie.length;i++){
   const t=TAU*i/b.pie.length
   point(393+cos(t-PI/2)*366,400+sin(t-PI/2)*366,8,'#764430')
 }
}
const places=(n,i)=>.62-(n-i-.5)*(1.156/n)
export function splitPie(kit,b){
 const clothTag=kit.face(1024,800)
 cloth(clothTag.ctx,b);clothTag.tex.needsUpdate=true
 const parts=[]
 const w=TAU/b.pie.length
 for(let i=0;i<b.pie.length;i++){
  const food=kit.make(a=>wedge(a,w-.017,b.pie[i],i))
  food.rotation.y=-(i+.5)*w
  food.position.x=centre
  food.position.y=.011
  parts.push({food,dy:0,r:.011,s:1,rot:food.rotation.y,dx:centre,dz:0})
 }
 const target=kit.make(a=>{
  a.oval(centre,.072,0,.087,.016,.087,0x674121,16,6)
  a.oval(centre,.095,0,.068,.016,.068,flour,14,6)
  a.oval(centre,.118,0,.048,.025,.048,0xad562a,14,6)
 })
 const n=b.plates.length
 for(const [i,plate] of b.plates.entries()){
  const z=places(n,i),r=n===3?.168:.133
  const ring=kit.make(a=>{
   a.oval(0,.012,0,r+.018,.016,r+.018,0x581d1e,19,5)
   a.oval(0,.023,0,r+.015,.019,r+.015,0xfcedce,19,5)
   a.at(0,.032,0,[0,0,PI/2],()=>a.ring(0,0,0,r-.004,.007,apron,25))
  })
  ring.position.set(.741,0,z)
  plate.figure=kit.make(a=>{
    const [red,blue]=plate.berries,total=red+blue
    for(let j=0;j<total;j++){
     const r=total===2?.061:.078,h=n===3?.915:.782
     const phi=TAU*j/total-PI/2
     fruit(a,j<red?'r':'b',phi,r,.043,h)
    }
  })
  plate.figure.position.copy(ring.position)
  plate.plate=ring
  plate.shine=kit.make(a=>a.at(0,.032,0,[0,0,PI/2],()=>a.ring(0,0,0,r+.025,.017,0xffbe21,31)))
  plate.shine.position.copy(ring.position)
 }
 const left=kit.make(a=>{
  a.rod([0,.201,-.039],[0,.201,-.709],.018,0x874229,8,.022,true)
  a.rod([0,.216,-.039],[0,.216,-.713],.013,0xffedc1,8,.015,true)
 })
 const right=kit.make(a=>{
  a.rod([0,.204,-.034],[0,.204,-.726],.025,0x763224,9,.026,true)
  a.rod([0,.223,-.034],[0,.223,-.726],.016,0xffbf0d,9,.018,true)
  a.rod([0,.237,-.049],[0,.237,-.702],.005,0xffedb3,8)
  a.oval(0,.189,-.73,.052,.044,.048,0x743718,13,7)
  a.oval(0,.233,-.73,.046,.036,.046,0xffb51d,14,7)
 })
 left.position.x=right.position.x=centre
 return (e,t,time,dt)=>{
  right.visible=left.visible=!b.done
  target.visible=!b.done
  left.rotation.y=-w*b.from
  right.rotation.y=-w*(b.from+b.size)
  left.position.y=.04;right.position.y=.05+.006*sin(time*8)
  const shake=e?.bad?.034*sin(t*14)*(1-t):0
  for(const p of b.plates){
   p.figure.visible=!p.served
   p.shine.visible=b.cut===p&&!p.served
   if(!p.served)p.figure.position.x=.741+shake
  }
  for(const [i,part] of parts.entries()){
   const {food}=part
   const order=b.order.find(o=>i>=o.at&&i<o.at+o.size)
   const served=order?.plate
   const chosen=!served&&i>=b.from&&i<b.from+b.size
   const dip=chosen?.048:0
   const scaler=n===3?.25:.205
   const selectedAngle=(i+.5)*w
   const angle=served?(i+.5-order.at-order.size*.5)*w:selectedAngle
   const x=served?.741:centre+sin(angle)*dip
   const z=served?served.plate.position.z+.049:-cos(angle)*dip
   const height=served?.054:chosen?.063:.009
   const k=1-Math.exp(-dt*(served?13.5:17.3))
   const trip=served===e?.plate&&!!served
   const start=trip?smooth(.01,.923,t):1
   const hop=trip?.23*sin(PI*t):0
   part.dx=mix(part.dx,x,k);part.dz=mix(part.dz,z,k);part.r=mix(part.r,height,k)
   part.rot=mix(part.rot,-angle,k)
   part.s=mix(part.s,served?scaler:1,k)
   food.rotation.y=part.rot
   if(trip)food.rotation.y=mix(-selectedAngle,-angle,start)
   food.position.set(trip?mix(centre,x,start):part.dx+shake,part.r+hop,trip?mix(0,z,start):part.dz)
   food.scale.setScalar(trip?mix(1,scaler,start):part.s)
  }
 }
}
