import {Vector3} from '../vendor/three.module.js'
import {broadsheet} from './fold.js'
import {glide} from './flight.js'
import {refold} from './refold.js'
import {films,seal} from './blocks.js'
import {smooth} from '../shore.js'
import {line} from '../glyph.js'
import {createPortrait} from '../actors/portrait-ui.js'
const {sin,cos,PI,max,min,hypot}=Math

// A class photograph clipped from the Yearbook. Draw once onto the
// very page about to fold, using the same tiny studio as College Post.
function clipping(g,c,n,right){
  if(!g.renderer?.getRenderTarget||!Number.isFinite(n?.seed))return
  const photo=document.createElement('canvas')
  photo.width=photo.height=213
  const studio=createPortrait(g.renderer,n.seed)
  try{
    if(!studio.draw(photo,{slot:n.slot,role:n.role,stitch:n.stitch},'face'))return
    const day=g.profile.life?.encounters?.[n.id]?.paper
    const colour=['#cf7250','#477396','#477f69','#386976'][(day-1)&3]
    c.save()
    c.translate(right?855:169,186)
    c.rotate(right?.088:-.088)
    c.fillStyle='#573c274f';c.fillRect(-114,-117,246,292)
    c.fillStyle='#fff6dc';c.fillRect(-123,-130,246,292)
    c.fillStyle=colour;c.fillRect(-108,-115,216,216)
    c.fillStyle='#f6ba47'
    c.beginPath();c.arc(0,-4,99,0,2*PI);c.fill()
    c.drawImage(photo,-108,-115,216,216)
    c.fillStyle='#122e34';c.font='55px Yellowtail,cursive';c.textAlign='center';c.textBaseline='middle'
    c.fillText(n.name.startsWith('Dr. ')?n.name:n.name.split(' ')[0],0,128,213)
    c.translate(-12,-131);c.rotate(-.187)
    c.fillStyle='#d8a140be';c.fillRect(-62,-18,124,36)
    c.restore()
  }finally{
    studio.dispose()
    photo.width=1
  }
}

// A tracing of the actual island, folded while still between your hands.
// Also used for addresses handed over in conversation and for water routes.
export function surveyFlight(g){
 const p=g.player,w=g.world
 // The sender is a real neighbour, but a saved location needn't retain
 // a reference to the resident or their pooled model.
 const mail=new WeakMap(),signed=new WeakMap(),startAt=new Vector3()
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 function receive(nav,resident){
    if(nav&&resident?.name){
      mail.set(nav,resident)
      signed.set(nav,resident.name.split(' ')[0])
    }
 }
 const writer=o=>signed.get(o)
 let lead=null
 let paper,plane,active=null,at=0,air=0,land=-1,fast=false,waking,carried=false
 function retire(){
   lead=waking=null
   plane?.hide()
   active=null;land=-1;air=0;carried=false
 }
 function touchDown(o){
   if(active!==o||!air)return
   land=g.time
 }
 function render(o,again=false){
   if(!paper){paper=broadsheet(g);plane=glide(g,paper);paper.sheet.name='The folded island'}
   paper.chart((c,W,H)=>{
     c.fillStyle='#fff1d1';c.fillRect(0,0,W,H)
     // For a route from the map use that very impression. Other guide
     // requests get a wide crop of the same survey and the actual route.
     const chart=o.fromChart&&g.lake?.chart?.reprint?.(c,W,H,o)
     if(o.lakeInk)c.drawImage(o.lakeInk,0,0,W,H)
     else if(!chart&&g.mapInk)g.mapInk(c,W,H,o)
     else if(!chart){
       c.fillStyle='#78baa9';c.fillRect(16,16,W-32,H-32)
       c.strokeStyle='#fff4d3';c.lineWidth=4
       for(const way of w.paths||[]){
         c.beginPath()
         for(const [x,z] of way.points)c.lineTo(W*.5+x*.48,H*.5+z*.48)
         c.stroke()
       }
     }
     const plate=g.wren?.current
     const f=plate?.n?films[plate.film]:null
     c.strokeStyle=f?.dark||'#115450';c.lineWidth=4;c.strokeRect(9,9,W-18,H-18)
     // Printer's red register and postage corners remain visible on the tips.
     for(const u of [0,W]){
       c.save();c.translate(u,H);c.scale(u?-1:1,1)
       c.fillStyle=f?.edge||'#b43e2a'
       c.beginPath();c.moveTo(0,0);c.lineTo(189,0);c.lineTo(0,-215);c.fill()
       c.strokeStyle='#fff6d6';c.lineWidth=19
       c.beginPath();c.moveTo(136,0);c.lineTo(0,-155);c.stroke()
       c.fillStyle='#fff3ce'
       if(f){
          c.translate(49,-49);if(u)c.scale(-1,1)
          seal(c,g,plate.mark,0,0,65,f)
       }else{
          c.beginPath();c.arc(47,-47,23,0,2*PI);c.fill()
       }
       c.restore()
     }
     c.fillStyle=f?.dark||'#123d3b';c.fillRect(179,H-(again?111:90),W-358,again?88:67)
     c.fillStyle=f?.light||'#ffedbd';c.font=(again?53:36)+'px Graduate, serif';c.textAlign='center';c.textBaseline='middle'
     c.fillText(o.name||'Reading Week',W/2,H-(again?65:54),W-396)
     const {ringNote:note}=o
     if(note&&line[note.mark]){
        const red=note.mark==='skate'?'#254473':note.mark==='monarch'?'#b35121':'#b33624'
        c.save();c.translate(W-132,135);c.rotate(.117)
        c.fillStyle='#fff2ca';c.strokeStyle=red;c.lineWidth=7
        c.beginPath();c.arc(0,0,101,0,2*PI);c.fill();c.stroke()
        c.lineWidth=3;c.beginPath();c.arc(0,0,89,0,2*PI);c.stroke()
        c.fillStyle=red;c.font='bold 26px Georgia,serif';c.fillText(note.when,0,44,130)
        if(typeof Path2D==='function'){
          c.translate(-51,-78);c.scale(4.27,4.27);c.lineWidth=1.82
          c.lineCap=c.lineJoin='round';c.stroke(new Path2D(line[note.mark]))
        }
        c.restore()
     }
     const n=writer(o)
     if(n){
       c.save();c.translate(again?203:163,again?104:86);c.rotate(-.067)
       if(again)c.scale(1.31,1.31)
       c.fillStyle='#49322455';c.fillRect(-118,-42,249,101)
       c.fillStyle=f?.light||'#fff2cf';c.fillRect(-125,-49,249,101)
       c.strokeStyle=f?.dark||'#153b31';c.lineWidth=2;c.strokeRect(-119,-43,237,89)
       c.fillStyle=f?.dark||'#153b31';c.font='bold 16px Georgia,serif'
       c.fillText(o.ringNote?'A   G U E S T   O F':'D I R E C T I O N S   B Y',0,-21,188)
       c.font='48px Yellowtail,cursive';c.fillText(n,0,12,189)
       c.restore()
     }
     const face=g.life?.reunion?.address?.(o)?.student
     if(face&&!note)clipping(g,c,face,n||(o.x-p.x)*(o.z-p.z)>=0)
   })
 }
 function resume(o,by,stowed=false){
   if(active)retire()
   if(by)signed.set(o,by)
   active=o;lead=null;land=-1;air=0;carried=false
   render(o,true)
   waking=refold(g,paper,stowed)
 }
 function start(o){
   waking=null;carried=false
   const same=active&&active.id===o.id&&(o.racing||o.offshore)&&land<0&&air
   active=o;land=-1
   if(same)return
   at=g.time;air=0;fast=!!g.activity?.exclusive||!o.fromMap&&(o.racing||o.offshore||!!g.activity||p.speed>6)
   render(o)
   plane.hide()
   if(g.hello)g.hello.depart=g.time+(mail.has(o)?.26:0)
   lead=null
   if(!fast&&!still&&!o.racing&&!o.offshore&&p.grounded&&p.speed<.83&&p.mode==='foot'){
     // A nod towards the first corner, never through the wall towards
     // the place itself. The mail goes first if the sender is still here.
     const path=o.points||[]
     const [x,z]=path.find(([a,b])=>hypot(a-p.x,b-p.z)>2.37)||[o.x,o.z]
     const yaw=g.view.yaw,a=Math.atan2(x-p.x,p.z-z)-yaw
     const diff=Math.atan2(sin(a),cos(a))
     if(Number.isFinite(diff)&&hypot(x-p.x,z-p.z)>1.97&&Math.abs(diff)>.105)
       lead={o,yaw,diff,pitch:g.view.pitch,start:mail.has(o)?.438:.032,duration:.46+.201*Math.abs(diff)}
   }
   if(!fast&&!g.glider?.flying&&p.mode==='foot'&&p.grounded&&!p.gesture){
     p.gesture='hands';p.gestureEnd=at+.45
   }
 }
 function before(){
   if(!lead)return
   const {o,yaw,diff,pitch,start,duration}=lead
   const h=g.input
   if(o!==g.nav||g.cinema||g.activity||g.lockCamera||!p.grounded||p.mode!=='foot'||
       p.speed>.85||Math.abs(h?.lookX||0)+Math.abs(h?.lookY||0)>.001||
       Math.abs(h?.x||0)+Math.abs(h?.z||0)>.042){
     lead=null;return
   }
   const t=smooth(start,start+duration,g.time-at)
   g.view.yaw=yaw+diff*t
   g.view.pitch=pitch+(-.134-pitch)*t
   if(t>=1)lead=null
 }
 function update(dt,o){
   if(!o&&land<0||o?.outing||g.loonlight?.riding||g.orbit?.riding||g.deep?.active||g.cinema||g.activity?.tabletop||g.outings?.composing){
     if(o&&active===o&&land<0){
       // Put the page away while the player needs both hands. When
       // they are free, a neighbour who has since left the room need
       // not come back to hand them the same directions a second time.
       if(!carried){
         plane.hide()
         mail.delete(o)
         lead=waking=null
         air=0;carried=true
       }
     }else if(active)retire()
     return
   }
   if(o&&o!==active)start(o)
   if(!active)return
   if(carried){
      carried=false
      refold(g,paper).approach(1)
      air=g.time
      plane.begin()
   }
   if(waking){
      if(!waking.ready(dt))return
      waking=null
      air=g.time
      plane.begin()
   }
   const age=g.time-at,end=land<0?0:g.time-land
   if(end>1.49){retire();return}
   if(!air){
     const from=mail.get(active)
     const pass=from&&!fast&&!still
     const t=fast?1:pass?smooth(.614,1.191,age):smooth(.079,.56,age)
     paper.display(age,t,1)
     if(pass&&age<.487){
       const s=paper.sheet,u=smooth(.033,.487,age)
       const a=from.actor
       if(a?.resident===from&&a.root?.visible&&a.bones?.[15]){
         a.bones[15].getWorldPosition(startAt)
       }else{
         startAt.set(from.x+.37*sin(from.yaw),from.y+1.31,from.z-.37*cos(from.yaw))
       }
       // Most of the distance is in the first part of the arc. A soft
       // turn of the wrist brings the signer's name into view.
       const near=1-(1-u)**3
       s.position.lerp(startAt,1-near)
       s.position.y+=sin(PI*near)*.16
       s.rotateZ((1-u)*-.351)
       s.rotateX((1-u)*-.82)
       s.scale.multiplyScalar(.91+.09*u)
       s.material.opacity=smooth(0,.077,age)
     }
     if(fast){
       // A timed start shouldn't cost the rider any visibility.
       const s=paper.sheet
       s.position.set(p.x+.43*cos(g.view.yaw),p.y+1.55,p.z+.43*sin(g.view.yaw))
       s.scale.setScalar(.11)
     }
     if(t<1)return
     if(!fast){
       if(p.gesture==='hands'||p.mode==='foot'&&!p.gesture){p.gesture='throw';p.gestureEnd=g.time+.47}
       g.sound('page',p.x,p.z,.55)
     }
     mail.delete(active)
     air=g.time
     plane.begin()
   }
   plane.fly(dt,active,g.time-air,end)
   if(active.bike&&paper.sheet.visible)g.chimes?.plane?.(paper.sheet)
 }
 return {update,before,touchDown,receive,writer,resume,approach:left=>waking?.approach(left),get sheet(){return paper?.sheet}}
}
