// A brass drawing compass over the folded chart. Aim with the stick,
// mouse or fingertip. Once the point settles, draw the course in ink.
import * as T from '../vendor/three.module.js'
import {Boards,PI,abs,cos,sin,clamp,hypot,blend,distance,paperCanvas} from './kit.js'
import {voyage,warm} from './coastwise.js'

export function plotCourse(c,world,ticket,goal,px,pz){
  const course=voyage(world,ticket,goal,1.246)
  c.save()
  c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(px(ticket.x),pz(ticket.z))
  for(const q of course)c.lineTo(px(q.x),pz(q.z))
  c.lineTo(goal.X,goal.Y)
  c.strokeStyle='#fff2c4';c.lineWidth=10;c.stroke()
  c.setLineDash([10,12]);c.strokeStyle='#ad301b';c.lineWidth=6;c.stroke()
  c.beginPath();c.arc(goal.X,goal.Y,22,0,PI*2)
  c.setLineDash([]);c.strokeStyle='#c63c19';c.lineWidth=5;c.stroke()
  c.restore()
}
function brass(stock){
 const b=new Boards()
 const tooth=(q,x)=>[q*cos(x),q*sin(x),0]
 function circle(lo,hi,col){
    const n=40
    for(let i=0;i<n;i++){
       const a=i*2*PI/n,t=(i+1)*2*PI/n
       b.quad(tooth(lo,a),tooth(hi,a),tooth(hi,t),tooth(lo,t),col)
    }
 }
 circle(.025,.035,0x562819)
 circle(.027,.034,0xffd574)
 circle(.03,.031,0xd67129)
 // 4 engraved arms and an ivory nib
 for(let i=0;i<4;i++){
   const a=i*PI*.5
   b.quad(tooth(.017,a),tooth(.036,a-.17),tooth(.043,a),tooth(.036,a+.17),0x693426)
   b.quad(tooth(.021,a),tooth(.036,a-.106),tooth(.041,a),tooth(.036,a+.106),0xfff2c7)
 }
 const c=b.mesh('Brass rule',new T.MeshBasicMaterial({...stock,vertexColors:true}))
 c.renderOrder=2143
 return c
}
export function drafting(g,paper,stock,leaves,W,H,goals,px,pz){
 const ray=new T.Raycaster(),sight=brass(stock)
 let x,y,cx,cy,moved,goal,printed,at,ticket
 const paperCopy=paper&&paperCanvas(W,H)
 function load(next){
   x=cx=.5*W;y=cy=.5*H
   at=g.time;sight.visible=moved=false
   printed=goal=null;ticket=next
   if(paperCopy)paperCopy.drawImage(paper.image,0,0)
 }
 function position(u,v){
   x=clamp(u,50,W-53);y=clamp(v,149,H-186)
   moved=true
   let best=54,point=null
   for(const m of goals){
      if(distance(m,ticket)<11)continue
      let d=hypot(m.X-x,m.Y-y)
      if(m.box){
         const [a,b,w]=m.box
         if(x>a-13&&x<a+w+13&&y>b-17&&y<b+82)d=0
         if(x>m.X-5&&x<m.X+65&&y>m.Y-61&&y<m.Y)d*=.42
      }
      if(d<best){best=d;point=m}
   }
   if(goal!==point){
      if(point&&g.time-at>.09)g.sound?.('page',g.player.x,g.player.z,.13)
      goal=point;at=g.time
   }
 }
 function touch(a,b,phase){
   if(phase==='end'||g.time-g.activity.start<.318)return
   g.camera.updateMatrixWorld(true)
   leaves[0].parent.updateMatrixWorld(true)
   ray.setFromCamera({x:2*a-1,y:1-2*b},g.camera)
   const hit=ray.intersectObjects(leaves,false)[0]
   if(!hit)return
   position(hit.uv.x*W,(1-hit.uv.y)*H)
 }
 function print(){
   if(!paperCopy||goal===printed)return
   printed=goal
   const c=paper.image.getContext('2d')
   c.drawImage(paperCopy.canvas,0,0)
   if(goal){
      plotCourse(c,g.world,ticket,goal,px,pz)
      // Keep the fine survey type legible even when the chosen course
      // crosses a placard at the edge of the page.
      for(const m of goals)if(m.box){
         const [x,y,width]=m.box
         c.drawImage(paperCopy.canvas,x-5,y-5,width+10,79,x-5,y-5,width+10,79)
      }
   }
   paper.needsUpdate=true
 }
 function update(age,dt,dx,dy){
   warm(g.world)
   if(age<.36)return
   const {lookX,lookY}=g.input
   const u=dx*638*dt+(lookX||0)*493,v=dy*638*dt+(lookY||0)*514
   if(abs(u)+abs(v)>.247)position(x+u,y-v)
   sight.visible=moved||!g.touch
   if(!sight.visible)return
   cx=blend(cx,goal?.X??x,34,dt)
   cy=blend(cy,goal?.Y??y,34,dt)
   const j=cx<W*.25?0:cx>W*.75?2:1
   const leaf=leaves[j]
   if(sight.parent!==leaf)leaf.add(sight)
   sight.position.set(cx/W-(j+1)*.25,(.5*H-cy)/W,.014)
   sight.scale.setScalar(goal?.837+.07*sin(g.time*5.7):.576)
   if(g.time-at>.127)print()
 }
 function prepare(){
   if(!goal)return
   print()
   return {...goal,offshore:true,fromMap:true,lakeInk:paper?.image}
 }
 return {update,load,touch,prepare,get goal(){return goal},get x(){return cx},get y(){return cy}}
}
