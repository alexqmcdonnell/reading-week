import * as T from '../vendor/three.module.js'
import {limbs} from '../actors/outfits.js'
import {paint} from './sketches.js'

const {sin,cos,PI,hypot,min,max}=Math
const ease=u=>{u=max(0,min(1,u));return u*u*(3-2*u)}

function wash(c,art){
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,192,192)
 c.setTransform(2,0,0,2,0,0)
 if(art!=='leaves'){
   c.fillStyle='#fff1cc'
   c.fillRect(4,5,88,86)
   c.beginPath()
   for(let i=8;i<=88;i+=8)for(const k of [4,92]){
     c.moveTo(i,k);c.arc(i,k,2.42,0,2*PI)
     c.moveTo(k,i);c.arc(k,i,2.42,0,2*PI)
   }
   c.globalCompositeOperation='destination-out';c.fill()
   c.globalCompositeOperation='source-over'
   c.lineWidth=1.5;c.strokeStyle='#c06945';c.strokeRect(11,11,74,74)
   c.translate(16,16)
 }else{
   // Two real leaves, not a stamp of two leaves.
   c.translate(3.2,3.2);c.scale(1.4,1.4)
 }
 paint(c,art)
}

function stamp(g){
 const paper=typeof document!=='undefined'&&document.createElement('canvas')
 if(!paper?.getContext||!g.scene)return
 paper.width=paper.height=192
 const c=paper.getContext('2d')
 if(!c)return
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace
 const stock=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.26,toneMapped:false})
 const piece=new T.Mesh(new T.PlaneGeometry(.458,.458,6,1),stock)
 piece.name='A bit of margin'
 piece.visible=false
 piece.frustumCulled=false
 g.scene.add(piece)
 return {piece,draw(key){wash(c,key);map.needsUpdate=true}}
}

// A hand-me-down, in the world. It flutters out of the same hand that
// waves to you. The slip follows the satchel, never the camera or HUD.
export function postmark(g){
 const p=g.player,from=new T.Vector3()
 let print,since=0,sender,side=1,took=false,dx=0,dz=0,drift=0
 function give(n,art){
   if(!n.visible||!art||sender)return
   print??=stamp(g)
   if(!print)return
   print.draw(art)
   sender=n;since=g.time;took=false
 }
 function close(){
   print.piece.visible=false
   sender=null
 }
 function update(){
   if(!sender)return
   const n=sender,t=g.time-since
   if(t<.13)return
   if(t>1.79||g.activity||g.cinema||g.lockCamera||hypot(p.x-n.x,p.z-n.z)>9)return close()
   if(!took){
     if(!n.visible)return close()
     const hand=(n.actor||n.body)?.bones?.[limbs[1].hand]
     if(hand)hand.getWorldPosition(from)
     // A few visitors have their own rigs instead of a student hand.
     if(!hand||hypot(from.x-n.x,from.z-n.z)>1.15){
       from.set(n.x,n.y+(n.mode==='seat'?1.093:1.38),n.z)
     }
     // The greeting camera steps past one shoulder. Pass the drawing
     // through the opening between the two faces. When they line up
     // instead, catch a little breeze so it clears the player's toque.
     const hello=g.hello?.n===n?g.hello:null
     const a=(g.view?.yaw??p.yaw)+(hello?.a||0)
     dx=cos(a);dz=sin(a)
     const room=(from.x-p.x)*dx+(from.z-p.z)*dz
     side=hello?.side||(room<0?-1:1)
     drift=max(.078,.861-.646*Math.abs(room))
     took=true
     g.sound?.('page',n.x,n.z,.39)
   }
   const piece=print.piece,u=ease((t-.13)/1.66),k=sin(PI*u)
   const back=p.mode==='bike'?.49:.26
   const x=p.x-sin(p.yaw)*back,z=p.z+cos(p.yaw)*back
   const y=p.y+(p.mode==='bike'?1.46:1.11)
   const bend=side*(drift+.053*sin(4*PI*u)+.245*u*u)*k
   piece.position.set(from.x+(x-from.x)*u+dx*bend,
     from.y+(y-from.y)*u+k*(.616+.081*cos(PI*u*3.25)),from.z+(z-from.z)*u+dz*bend)
   piece.quaternion.copy(g.camera.quaternion)
   piece.rotateZ(side*(-.52+1.313*u+.27*sin(PI*u*3)))
   piece.rotateY((1.15-.83*k)*sin(t*9.7))
   piece.rotateX(.314*cos(PI*u*3.4))
   piece.scale.setScalar(ease((t-.13)/.23)*ease((1.79-t)/.35)*(1+.277*k))
   const vert=piece.geometry.attributes.position
   for(let i=0;i<vert.count;i++){
     vert.setZ(i,.038*cos(3.6*vert.getX(i)+.92*i-12.3*t))
   }
   vert.needsUpdate=true;piece.visible=true
 }
 return {give,update}
}
