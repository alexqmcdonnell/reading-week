// The design a student takes home also appears in the bakery window.
// A rotating brass turntable is visible from both sides of the glass.
import * as T from '../vendor/three.module.js'
import {offset,rng,clamp} from '../shore.js'
import {frost,sketch} from './shortbread.js'
const {PI,hypot,sin,cos,sqrt}=Math,tau=2*PI
const mint=0x82b9ae,button=0xd49435,custard=0xffdfa6,honey=0xeda03f,bark=0x844c28,
 inlay=0x145551,enamel=0x215d55,cream=0xffedc3,cranberry=0xab2923
const stop={u:-1.996,v:4.26}
function print(c,actual){
 const points=sketch(actual)
 const R=rng('Golden Crust • Shaped by hand')
 const size=768
 function fill(x,z,r,col){
  c.beginPath();c.fillStyle=col;c.arc(x,z,r,0,tau);c.fill()
 }
 function annulus(x,z,r,w,col){
  c.beginPath();c.lineWidth=w;c.strokeStyle=col;c.arc(x,z,r,0,tau);c.stroke()
 }
 function curved(title,r,start,end,style,f){
  c.fillStyle=style;c.font=f;c.textBaseline='middle';c.textAlign='center'
  const widths=[...title].map(letter=>c.measureText(letter).width+6)
  const total=widths.reduce((a,b)=>a+b,0)
  const reverse=end<start
  let at=start
  for(let i=0;i<title.length;i++){
    const step=widths[i]*(end-start)/total
    c.save();c.rotate(at+step*.5);c.translate(0,-r)
    if(reverse)c.rotate(PI)
    c.fillText(title[i],0,0);c.restore()
    at+=step
  }
 }
 c.save();c.translate(size/2,size/2)
 fill(0,0,390,'#865237');fill(0,0,378,'#ffce62')
 fill(0,0,361,'#19423d');annulus(0,0,348,4,'#f5b648')
 fill(0,0,268,'#864b2f')
 const roast=c.createRadialGradient(-35,-59,100,5,13,263)
 roast.addColorStop(0,'#f2b75c');roast.addColorStop(.76,'#eda342')
 roast.addColorStop(1,'#ba5b16')
 fill(0,0,255,roast)
 annulus(0,0,279,5,'#ffdfa7')
 for(let i=0;i<64;i++){
   const a=tau*i/64
   fill(sin(a)*240,cos(a)*240,7,'#925328b6')
 }
 for(let i=0;i<5200;i++){
   const t=R()*tau,d=sqrt(R())*250
   fill(sin(t)*d,cos(t)*d,R()*2.7,R()>.36?'#ffca682e':'#974f1c2d')
 }
 curved('GOLDEN CRUST',311,-1.152,1.152,'#ffca55','bold 64px Georgia,serif')
 curved(points?'STUDENT DESIGN':'SHORTBREAD',312,PI+1.21,PI-1.21,'#fff1c9','bold 56px Georgia,serif')
 for(const j of [-1,1]){
   fill(310*j,0,22,'#ffcf71');fill(310*j,0,17,'#ae2e2b')
   fill(310*j-4,-5,6,'#ffd571')
 }
 c.lineCap='round';c.lineJoin='round'
 const segments=points||[[0,9],[0,5],[-6,6],[-5,3],[-10,-2],[-6,-3],[-4,-1],[-5,-6],[-2,-5],[0,-10],[2,-5],[5,-6],[4,-1],[6,-3],[10,-2],[5,3],[6,6],[0,5]].map(([x,z])=>({x:.055*x,z:.055*z,i:1}))
 for(let n=0;n<3;n++)for(let j=1;j<segments.length;j++){
   const a=segments[j-1],b=segments[j]
   const u=n===0?5:n===2?-3:0
   c.beginPath();c.moveTo(a.x*348+u,a.z*348+u)
   c.lineTo(b.x*348+u,b.z*348+u)
   c.lineWidth=n===0?21:n===1?18:4
   c.strokeStyle=n===0?'#9f511c':n===1?'#'+frost[b.i][1].toString(16).padStart(6,'0'):'#fff6df8d'
   c.stroke()
 }
 c.restore()
}
function stand(m,design){
 const holder=m.top,turn=new T.Group()
 turn.position.y=1.117
 holder.add(turn)
 m.make(a=>{
   // Plinth, drawers and satin ribbon handles.
   a.section(0,0,0,bark,[[0,0],[.013,.429],[.071,.424],[.113,.366],[.113,0]],28)
   a.section(0,0,0,mint,[[.091,.404],[.132,.362],[.897,.365],[.938,.404]],28)
   for(const y of [.107,.18,.825,.916,.95])a.section(0,y,0,button,[[0,.388],[.021,.388],[.021,.354]],32)
   for(let j=0;j<8;j++){
    a.at(0,0,0,[0,j*PI/4,0],()=>{
      a.block(0,.505,.359,.171,.546,.018,enamel,.009)
      a.block(0,.505,.368,.142,.518,.016,mint,.007)
      for(const i of [-1,1])a.rod([i*.116,.184,.346],[i*.116,.841,.346],.011,button,6)
      a.rod([0,.466,.374],[0,.466,.411],.018,button,10,.031,true)
      a.oval(0,.466,.411,.033,.026,.014,custard,10)
      for(const s of [-1,1])a.at(.027*s,.407,.39,[0,.24,-s*.276],()=>a.block(0,0,0,.036,.119,.009,cranberry,.002))
    })
   }
   a.section(0,.928,0,inlay,[[0,.371],[.035,.408],[.072,.445],[.103,.451],[.119,.393],[.119,0]],37)
   a.section(0,1.018,0,button,[[0,.456],[.024,.452],[.024,.426]],37)
   a.section(0,1.046,0,cream,[[0,.409],[.018,.401],[.018,0]],37)
   a.section(0,1.066,0,bark,[[0,.194],[.052,.159],[.062,0]],30)
 })
 m.make(a=>{
   a.section(0,0,0,button,[[0,.176],[.041,.18],[.05,.165],[.05,0]],28)
   a.rod([0,.017,0],[0,.134,0],.042,button,14,.022,true)
   // Two brass arms lift the biscuit clear of the display case.
   for(const s of [-1,1]){
     a.pipe([[s*.074,.024,0],[s*.274,.065,0],[s*.403,.228,0],[s*.427,.495,0],[s*.391,.534,0]],.022,button,10)
     a.oval(s*.408,.493,0,.035,.039,.034,honey,11,7)
   }
   a.rod([0,.485,-.029],[0,.485,.029],.387,bark,54,.387,true)
   for(let j=0;j<46;j++){
     const t=tau*j/46
     a.oval(.383*sin(t),.485+.383*cos(t),0,.016,.016,.026,j%2?custard:button,7,5)
   }
 },turn)
 const panel=m.face(768,768,true)
 panel.item.removeFromParent()
 for(const side of [-1,1]){
   const front=side===1?panel.item:panel.item.clone()
   turn.add(front)
   front.position.set(0,.485,.032*side)
   front.scale.set(.385,1,.385)
   front.rotation.set(PI/2,side>0?0:PI,0,'YXZ')
 }
 let last=null
 const update=(angle,stamp)=>{
   if(stamp!==last){
     print(panel.ctx,stamp);panel.tex.needsUpdate=true;last=stamp
   }
   turn.rotation.y=angle
 }
 print(panel.ctx,design);panel.tex.needsUpdate=true;last=design
 return update
}
export function prize(g,b,setup){
 if(!b||!g.scene||!globalThis.document?.createElement)return null
 const [x,z]=offset(b,stop.u,stop.v),base=b.y+.022
 g.world.box(x,z,.779,.779,b.rot,base,base+1.127,'furniture')
 const holder=new T.Group()
 holder.name='Golden Crust • student of the week'
 holder.position.set(x,base,z);holder.rotation.y=b.rot
 g.scene.add(holder)
 const standAt={x,y:base,z,kind:'display',id:'butter-medal',building:'butter',target:{x,y:base+1.53,z}}
 let spin=-10,mechanism=null
 function update(working){
   const p=g.camera?.position||g.player
   const close=distance(p)
   holder.visible=working!==standAt&&close<(g.quality?43:29)
   if(!holder.visible)return
   const design=g.profile.records['pantry.display']||g.profile.records['pantry.drawing']
   mechanism??=stand(setup(holder),design)
   const t=clamp((g.time-spin)/2.78)
   mechanism(.052*g.time+PI*.315+tau*2*(1-(1-t)**3),design)
 }
 function distance(p){return hypot(p.x-x,p.z-z)}
 function offer(start){
   if(distance(g.player)>1.91)return
   const t=standAt.target
   g.offer({id:standAt.id,x,y:t.y,z,r:1.91,priority:13,label:'Pipe icing',icon:'art',run:()=>start(standAt,'shortbread'),
   secondary:{label:'Spin stand',icon:'disc',run(){
      if(g.time-spin<2.49)return
      spin=g.time;g.sound('gear',x,z,.69)
   }}})
 }
 return {update,offer}
}
