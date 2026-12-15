// Three pre-Confederation high-water survey marks are the field guide.
// Their silhouettes are the same three die-cuts in the park map and
// the field book. Bearings are computed from true positions in metres.
import * as T from '../vendor/three.module.js'
import {Sheet,WOOD,FLAT} from '../college/fabric.js'
import {card,rect,disc,line,ink,wash} from './paper.js'
import {den,sketch} from '../fauna/ink.js'
const ox=286,oy=339,scale=.361
const {PI,min,max,round,atan2,hypot,abs,cos,sin,floor}=Math
const reference=[
 ['Cairn','Summit',-333,-285,2.42],['Beacon','West Head',-485,332,1.87],['Shoal','East Beach',460,130,-1.33]
]
const water='#235758',pine='#356647',indigo='#132f32',red='#b4432a',paper='#f0e4bd',gold='#eabd62',lake='#64a2a0'
function badge(n,e){
 const lines=[
  [[-10,-3,-2,7],[-2,7,4,-2],[1,3,5,5],[5,5,10,-3],[-9,-4,9,-4],[-4,-7,3,-7]],
  [[-10,4,-5,4],[-5,4,-2,-4],[-2,-4,9,-4],[-8,0,-4,0],[-7,-4,-4,-4],[-6,-7,5,-7],[1,-1,9,-1]],
  [[-8,-4,-1,-4],[-1,-4,6,6],[6,6,9,-4],[9,-4,0,-4],[-6,1,-1,1],[-4,1,-4,6],[-5,-7,6,-7]]
 ]
 for(const l of lines[n])e.line(...l)
 if(n===1)e.sun(5,4,3)
 if(n===2)e.sun(-4,5,2)
}
function print(c,n,x,y,w,col,ground){
 const s=w/28
 c.save();c.translate(x,y)
 c.beginPath();c.arc(0,0,14*s,0,2*PI)
 c.fillStyle=ground;c.fill();c.lineWidth=s*1.2;c.strokeStyle=col;c.stroke()
 c.lineCap='round'
 badge(n,{
  line(u,v,a,b){line(c,u*s,-v*s,a*s,-b*s,1.72*s,col)},
  sun(u,v,r){disc(c,u*s,-v*s,r*s,col)}
 })
 c.restore()
}
function surveyPost(g,n,m){
 const f=new Sheet(),y=1.643,oak=0x86492a,brass=0xe7b55c,patina=0x195c52
 f.turn(0,-.3,0,.18,.185,.46,9,0x948d7a)
 f.turn(0,0,0,.122,.103,1.928,10,oak,WOOD)
 for(const h of [.18,.86,1.19,1.781,1.87])f.turn(0,h,0,.13,.13,.039,10,brass)
 f.turn(0,1.925,0,.124,.016,.157,10,patina)
 for(let i=0;i<2;i++){
  f.face(0,0,i*PI)
  f.round(0,y,.145,.302,0,patina,36)
  f.round(0,y,.149,.289,.266,brass,36,FLAT,.37)
  f.round(0,y,.151,.249,.239,brass,32)
  const d=.0185
  badge(n,{
   line(x,h,X,H){f.bar(x*d,h*d+y,X*d,H*d+y,.166,.028,.028,brass)},
   sun(x,h,r){f.round(x*d,h*d+y,.174,r*d,0,brass,14,FLAT,.41)}
  })
  for(let j=0;j<=n;j++)f.round((j-.5*n)*.056,1.054,.119,.018,0,brass,10)
 }
 f.face()
 f.turn(0,.977,0,.124,.124,.159,10,patina)
 for(let i=0;i<24;i++){
  const a=PI*i/12,x=.301*sin(a),h=y+.301*cos(a),X=.301*sin(a+.262),H=y+.301*cos(a+.262)
  f.q([x,h,-.145],[x,h,.145],[X,H,.145],[X,H,-.145],brass)
 }
 const mesh=new T.Mesh(f.geometry(),g.college.art.mat)
 mesh.position.set(m.x,m.y,m.z);mesh.rotation.y=m.yaw
 mesh.name=m.name+' survey mark';mesh.castShadow=mesh.receiveShadow=true
 g.scene.add(mesh)
 return mesh
}
function guide(w,markers){
 const canvas=document.createElement('canvas')
 canvas.width=830;canvas.height=700
 const c=canvas.getContext('2d')
 rect(c,8,9,810,689,12,'#542f20');rect(c,4,3,815,681,13,'#813a24')
 rect(c,14,7,813,679,9,wash(c,0,682,'#d9c491','#f2dfb1','#b79966'))
 rect(c,9,5,810,669,7,wash(c,0,676,'#f4e9ce','#f6e8c5','#e6d3a1'))
 c.lineCap='round';c.lineJoin='round'
 const x0=ox,y0=oy,s=scale
 c.save()
 c.beginPath();c.rect(30,54,512,570);c.clip()
 c.translate(x0,y0);c.scale(s,s)
 c.fillStyle=lake;c.fillRect(-712,-790,1424,1580)
 const field=['#e6dca8','#d3cf91','#c3cb8d','#b4c788','#a3bf7c','#89af75','#7c9d6e','#63936b','#60916b','#5d8060','#8f764e','#c8a36a','#dbad6d','#e1b780','#f0d191']
 const d=6
 for(let z=-705;z<706;z+=d)for(let x=-705;x<706;x+=d){
  const h=w.height(x,z)
  if(h< -2)continue
  c.fillStyle=h<0?h>-2?'#9ac6b7':lake:field[min(field.length-1,floor(h/4.66))]
  c.fillRect(x,z,d+1,d+1)
 }
 for(let x=-700;x<=700;x+=100)line(c,x,-790,x,790,1.12,'#23332a3d')
 for(let z=-700;z<=700;z+=100)line(c,-710,z,710,z,1.12,'#23332a3d')
 for(const path of w.paths){
  c.beginPath()
  path.points.forEach(([x,z],j)=>j?c.lineTo(x,z):c.moveTo(x,z))
  const trail=path.surface==='dirt'
  if(trail||path.id==='survey'){
   c.lineWidth=trail?7.2:9;c.strokeStyle='#865432bf';c.stroke()
   if(trail)c.setLineDash([9,8])
  }
  c.lineWidth=max(3.3,path.width);c.strokeStyle=trail?'#ffdda1':'#fff3cc';c.stroke()
  if(trail)c.setLineDash([])
 }
 for(const b of w.buildings){
  c.save();c.translate(b.x,b.z);c.rotate(-b.rot)
  c.fillStyle='#824c39';c.fillRect(-b.w/2,-b.d/2,b.w,b.d);c.restore()
 }
 c.beginPath()
 for(const {x,z} of markers)c.lineTo(x,z)
 c.closePath();c.setLineDash([7,10]);c.lineWidth=3;c.strokeStyle='#ec4d39';c.stroke()
 c.restore()
 c.strokeStyle=indigo;c.lineWidth=2;c.strokeRect(30,54,512,570)
 for(let j=0;j<4;j++){
  const x=369+j*100*s
  line(c,x,588,x+100*s,588,4,j%2?paper:indigo)
 }
 ink(c,'0',369,606,'bold 16px serif',indigo);ink(c,'400 m',505,606,'bold 16px serif',indigo)
 ink(c,'B E L L W E T H E R    /    S U R V E Y',286,31,'bold 20px serif',indigo)
 ink(c,'A   L A K E   S U P E R I O R   F I E L D   G U I D E',286,650,'bold 16px serif',water)
 ink(c,'N',490,92,'bold 21px serif',indigo)
 for(const sign of [-1,1]){
  c.beginPath();c.moveTo(490,106);c.lineTo(490+14*sign,152);c.lineTo(490,141)
  c.fillStyle=sign<0?indigo:paper;c.fill()
 }
 c.save();c.translate(488,228);c.rotate(.971)
 ink(c,'SUPERIOR',0,0,'italic bold 21px serif',water);c.restore()
 const {x,z}=w.byId.get('ranger')
 disc(c,x0+x*s,y0+z*s,8,indigo);disc(c,x0+x*s,y0+z*s,5,red)
 // A piece of office folklore. Its four feet give the location.
 const X=x0+den.x*s,Y=y0+den.z*s
 c.save();c.translate(X+1,Y-15);c.rotate(-.081)
 c.fillStyle='#ffedacda';c.fillRect(-23,-21,48,45)
 c.fillStyle='#f1843b';c.fillRect(-8,-24,18,6)
 sketch(c,1,2,41);c.restore()
 line(c,560,22,560,661,2,'#9867396d')
 for(const i of [1,2])line(c,32,54+189*i,539,54+189*i,2,'#edebbe57')
 return canvas
}
function draw(c,map,markers,pick,done,site){
 c.drawImage(map,0,0)
 ink(c,'Field marks',686,63,'bold italic 34px serif',indigo)
 ink(c,'COLLECT  THREE',686,101,'bold 19px sans-serif',red)
 for(let k=0;k<3;k++){
  const m=markers[k],active=pick===k,col=active?red:done(m)?pine:indigo
  const x=ox+m.x*scale,y=oy+m.z*scale
  if(active)disc(c,x,y,32,paper)
  print(c,k,x,y,active?54:43,paper,col)
  const h=193+k*155
  if(active)rect(c,578,h-62,220,129,9,red)
  const text=active?paper:col
  print(c,k,616,h-24,42,text,active?red:paper)
  ink(c,m.letter,707,h-23,'bold 28px serif',text)
  ink(c,m.name,688,h+14,'bold italic 24px serif',text)
  const d=round(hypot(site.x-m.x,site.z-m.z)),bearing=round(atan2(m.x-site.x,site.z-m.z)*180/PI+360)%360
  ink(c,done(m)?'STAMPED':d+' m  /  '+bearing+'°',688,h+44,'bold 19px sans-serif',text)
 }
 for(let k=0;k<3;k++)disc(c,648+37*k,609,k===pick?9:6,k===pick?red:water)
}
export function field(g){
 const markers=reference.map(([letter,name,x,z,yaw],index)=>({
  id:'survey-'+index,index,letter,name,x,z,y:g.world.height(x,z),yaw,kind:'survey'
 }))
 const posts=markers.map((m,j)=>surveyPost(g,j,m))
 for(const m of markers){
  m.label='Take rubbing';m.icon='leaf'
 }
 const done=m=>!!g.profile.stamps[m.id]
 const count=()=>markers.filter(done).length
 let map=null
 function plan(site,activity){
  let pick=max(0,markers.findIndex(m=>!done(m)))
  function paint(c){draw(c,map??=guide(g.world,markers),markers,pick,done,site)}
  activity.brief={title:'Field marks',stat:count()+' / 3'}
  const paper=card(g,site,830,700,paint,n=>pick=(pick+3+n)%3)
  function post(){
   g.navigate(markers[pick]);g.finish()
  }
  function offer(){
   g.offer({id:'ranger-plate',priority:99,label:'Pin '+markers[pick].name,icon:'map',run:post,
    secondary:{label:'Fold map',icon:'foot',run:g.finish}})
  }
  return {...paper,offer,get pick(){return pick}}
 }
 function stamp(m,activity){
  const fresh=!done(m)
  const attempt=count()+(fresh?1:0)
  const pos={x:g.player.x,y:g.player.y,z:g.player.z,target:{x:m.x,y:m.y+1.36,z:m.z}}
  let complete=!fresh,started=g.time,frame=fresh?0:18
  function trace(c){
   rect(c,5,5,426,470,5,wash(c,0,456,'#efe0b3','#f7eccf','#ddcda0'))
   ink(c,'B E L L W E T H E R',218,48,'bold 25px serif',water)
   c.save()
   c.beginPath()
   const edge=82+frame*16
   c.moveTo(22,67);c.lineTo(403,67)
   for(let i=0;i<61;i++)c.lineTo(397-i*6,edge+sin(i*1.63)*5.7-i*.29)
   c.closePath();c.clip()
   print(c,m.index,218,220,252,indigo,'#e6d6ac')
   for(let j=0;j<133;j++)line(c,65,71+2.1*j,378,95+2.09*j,.6+(j%5)/9,j%3?'#f7eee14c':'#f0e3c293')
   c.restore()
   if(frame<18){
    const x=221+sin(frame*1.64)*121,y=edge-8
    line(c,x,y,x+41,y-31,14,'#7c6244')
    line(c,x+17,y-13,x+111,y-84,18,'#70342a')
    line(c,x+18,y-18,x+112,y-89,11,'#de6232')
    line(c,x+99,y-77,x+119,y-90,18,'#cf9e68')
   }
   ink(c,m.name,218,389,'bold italic 43px serif',red)
   ink(c,'№  0'+(m.index+1)+'   /   '+round(m.y)+' m',218,441,'bold 25px serif',indigo)
  }
  const slip=card(g,pos,436,484,trace,()=>{})
  activity.brief={title:'Field marks',stat:attempt+' / 3'}
  function earn(){
   if(complete)return
   complete=true
   if(attempt<3)g.award('hike',24,0,m.name,m.id)
   else{
    g.profile.stamps[m.id]=1
    g.award('hike',68,13,'Three points make a map','north-guide')
   }
  }
  function offer(){
   const next=markers.find(s=>!done(s)&&m!==s)
   g.offer({id:'rubbing',priority:99,label:'File rubbing',icon:'leaf',run(){earn();g.finish()},
    secondary:next?{label:'Pin '+next.name,icon:'map',run(){earn();g.navigate(next);g.finish()}}:undefined})
  }
  g.sound('sketch')
  return {...slip,offer,update(){
   if(!fresh||complete)return
   const n=min(18,floor(29*(g.time-started)))
   if(frame!==n){frame=n;slip.draw()}
   if(frame===18)earn()
  }}
 }
 function update(){
  for(let k=0;k<posts.length;k++){
   const m=markers[k],eye=g.camera.position
   posts[k].visible=abs(m.x-eye.x)+abs(m.z-eye.z)<175
   m.label=done(m)?'View rubbing':'Take rubbing'
  }
 }
 return {plan,stamp,markers,update}
}
