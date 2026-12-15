// The corner of a field case has room for a lab partner’s initials
// and a tiny drawing in the same colours as their yearbook portrait.
import * as T from '../vendor/three.module.js'
import {cast} from '../actors/outfits.js'
import {model,group,paper,cs,hex} from '../fieldwork/art.js'
import {script} from '../fieldwork/case.js'
import {cue,labPartner,signTogether} from './keepers.js'
import {PI,cos,sin,angle} from './parts.js'

export function workbench(ctx,station,tone){
 const {g}=ctx
 const n=labPartner(g,station)
 const v=n&&cast(n.seed,false)
 const name=n?.name?.split(' ')[0]
 const ink=0x2a1a26
 function card(c){
   if(!n)return
   c.save();c.translate(-4.091,3.136)
   c.fillStyle=hex(tone);c.fillRect(-.869,-.4,2.121,.8)
   script(c,name,.445,-.012,.333,cs.paper,'bold italic','serif',1.49)
   c.translate(-.498,.002);c.scale(.006,.006)
   function oval(x,y,w,h,k){
     c.fillStyle=hex(k);c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
   }
   function line(x,y,a,b,w,k){
     c.lineWidth=w;c.strokeStyle=hex(k)
     c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
   }
   c.lineCap='round'
   oval(0,0,61,61,cs.gold)
   oval(0,0,58,58,cs.mint)
   c.clip()
   oval(0,-55,52,22,v.sleeve)
   oval(0,-54,36,28,v.coat)
   oval(0,-36,11,10,v.skin)
   oval(0,7,35,39,v.hair)
   if(v.cut==='bun')oval(-7,46,18,14,v.hair)
   for(const s of [-1,1])oval(s*33,-7,7,10,v.skin)
   oval(0,-5,31,33,v.skin)
   if(v.cut==='curls')for(let i=0;i<10;i++){
     const a=.61+i*.217
     oval(28*cos(a),5+26*sin(a),10.4,10.3,v.hair)
   }
   else if(v.cut==='wave'){
     oval(0,26,27,12,v.hair)
     oval(12,21,21,11,v.hair)
   }
   if(v.beard)oval(0,-21,24,14,v.hair)
   if(v.specs)line(-7,-3,7,-3,3,ink)
   for(const s of [-1,1]){
     if(v.specs){oval(15*s,-5,14,12,ink);oval(15*s,-5,11,9,v.skin)}
     oval(15*s,-5,5,7,ink)
     oval(15*s-1,-3,1.8,2.1,cs.white)
     line(s*11,8,s*19,10,3,v.brow)
   }
   c.beginPath();c.arc(0,-14,9,3.71,5.72)
   c.strokeStyle=hex(v.beard?cs.paper:v.lips);c.lineWidth=4;c.stroke()
   c.restore()
 }
 function finish(line){
   if(!n)return
   signTogether(g,n,line)
   cue(g,n,g.player,'wave',2.719)
 }
 if(n)cue(g,n,station.target||station,'point',2.16)
 return {n,v,name,card,finish}
}

// The partner takes the handheld inspection lamp. Even if the next
// fleck is on the underside, the path of their beam gives away its side.
export function lightTable(parent,partner){
 const pivot=group(parent,0,0,.126)
 const light=group(pivot,2.348,0,.433)
 const coat=partner.v?.coat||cs.red
 const brass=0xe49836
 model(light,m=>{
   m.rod([.406,0,0],[.313,0,0],.142,cs.ink,10,.111)
   m.rod([.34,0,0],[-.051,0,0],.116,coat,10,.121)
   for(let i=0;i<3;i++)
     m.rod([.213-.081*i,0,0],[.161-.081*i,0,0],.123,brass,10)
   m.rod([.051,0,0],[-.133,0,0],.122,cs.ink,10,.25)
   m.rod([-.091,0,0],[-.186,0,0],.239,brass,10,.26)
   m.rod([-.186,0,0],[-.213,0,0],.261,cs.white,10)
   m.oval(.236,.091,.033,.056,.047,.068,cs.red,8)
 },paper(0xffffff,{vertexColors:true}))
 const reflect=new T.BufferGeometry()
 reflect.setAttribute('position',new T.Float32BufferAttribute([
    -.221,.178,.114, -.221,-.178,.114, -1.419,.73,1.71, -1.419,-.73,1.71],3))
 reflect.setAttribute('color',new T.Float32BufferAttribute([
    .97,.68,.13, .97,.68,.13, 0,0,0, 0,0,0],3))
 reflect.setIndex([0,1,2,2,1,3])
 const beam=new T.Mesh(reflect,paper(0xffffff,{transparent:true,opacity:.73,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending}))
 light.add(beam)
 let theta=.624
 pivot.rotation.z=theta
 function focus(aim,dt,t,locked){
   const goal=Math.atan2(aim.y,aim.x)
   theta+=angle(goal-theta)*(1-Math.exp(-dt*14))
   pivot.rotation.z=theta
   light.position.x=2.378+(locked?.104:.04)*sin(8*t)
   light.rotation.z=.031*sin(t*7.1)
   beam.material.color.setHex(locked?0x91f777:0xffefc9)
   beam.material.opacity=.621+.072*sin(6.4*t)
 }
 return {focus,off(){pivot.visible=false}}
}

