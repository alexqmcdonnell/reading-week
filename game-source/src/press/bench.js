import * as T from '../vendor/three.module.js'
import {mix,smooth} from '../shore.js'
import {cutWing} from './wings.js'
import {proof,stock} from './atelier.js'
import {uncover} from '../worklight.js'
import {compositor} from './compositor.js'
import {films,roundel,seal} from './blocks.js'
const {sin,max,min,hypot,PI,atan}=Math
export function bench(g,s,chart,source,traces,issue){
 const {camera:c,view:v,input,player:p}=g
 const view={pos:c.position.clone(),q:c.quaternion.clone(),f:c.fov,y:v.yaw,p:v.pitch,close:v.close}
 const model=compositor(g,source,chart,traces)
 const doc=model.edition
 const group=new T.Group(),forward=new T.Vector3()
 const pivot=new T.Vector3().copy(s.target)
 group.name='Wren • the drawing board'
 group.position.copy(pivot)
 group.rotation.set(s.paper.pitch,s.paper.yaw,0,'YXZ')
 c.updateMatrixWorld()
 const screen=new T.Vector3(),pointer=new T.Vector2(),ray=new T.Raycaster()
 const owned=[]
 function keep(r){owned.push(r);return r}
 function flat(pic,width=1,height=1,z=0,alpha=false){
   const tex=keep(new T.CanvasTexture(pic))
   tex.colorSpace=T.SRGBColorSpace
   tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
   const m=keep(new T.MeshBasicMaterial({map:tex,transparent:alpha,fog:false,toneMapped:false}))
   const obj=new T.Mesh(keep(new T.PlaneGeometry(width,height)),m)
   obj.position.z=z;group.add(obj)
   return obj
 }
 const sheet=flat(document.createElement('canvas'))
 const nib=stock(192,192),tip=flat(nib.canvas,.107,.107,.019,true)
 tip.visible=false
 const card=stock(1024,768)
 const stack=flat(card.canvas,1.2,.9,.04)
 stack.visible=false
 const wing=stock(852,554)
 const airmail=flat(wing.canvas,1,.65,.059,true)
 airmail.visible=false
 const curtain=keep(new T.MeshBasicMaterial({color:0x103f31}))
 const plank=new T.Mesh(keep(new T.BoxGeometry(1.03,1.03,.021)),curtain)
 plank.position.z=-.013;group.add(plank)
 let lastStyle='',age=0,lastInk=-1,started=0,down=false,held=0
 let last=null,ready=0
 const a={id:'wren',station:s,exclusive:true,tabletop:true,freeze:true,noJump:true,noMove:true,noLook:true,job:{mouse:true,touch,key},stop,model,group}
 function key(code){
   if(!a.done&&code==='KeyZ'){model.back();return true}
   if(!a.done&&code==='KeyR'){model.pick('tracks');return true}
   if(code==='Space'||code==='KeyF'){
     if(!a.done)accept()
     return true
   }
 }
 function touch(u,v,phase){
   if(a.done||ready<.95)return
   if(phase==='end'||phase==='cancel'){
     model.sample(phase);return
   }
   pointer.set(2*u-1,1-2*v)
   c.updateMatrixWorld();group.updateWorldMatrix(true,true)
   ray.setFromCamera(pointer,c)
   const hit=ray.intersectObject(sheet,false)[0]
   if(hit)model.point(hit.uv.x,1-hit.uv.y,phase)
 }
 function animate(dt){
   const life=a.done?age-started:0
   const tall=c.aspect<=1.06
   const l=model.nib(tall)
   const width=tall?.851:2.14,height=width*l.H/l.W
   const q=ready=smooth(0,.52,age)*smooth(1.963,1.456,life)
   const u=1-q
   const w=mix(2.602,width,q),h=mix(1.34,height,q)
   sheet.scale.set(w,h,1)
   plank.scale.set(w,h,1)
   // The surface stays attached to the brass rail. Narrow phones
   // receive the hinged portrait leaf and a tray along the bottom.
   const half=max(width*.5/((tall?.946:.71)*c.aspect),height*.5/(tall?.684:.893))
   forward.set(0,0,tall?1.13:1.46).applyQuaternion(group.quaternion)
   forward.add(pivot)
   const fov=360*atan(half/(tall?1.13:1.46))/PI
   c.position.copy(forward).lerp(view.pos,u)
   c.quaternion.copy(group.quaternion).slerp(view.q,u)
   c.fov=mix(view.f,fov,q)
   v.close=q>.27||view.close
   v.yaw=view.y;v.pitch=view.p
   c.setViewOffset(c.aspect,1,0,(tall?.071:0)*q,c.aspect,1)
   c.updateProjectionMatrix();c.updateMatrixWorld()
   uncover(g,group,(tall?.88:1.22),q)
   if(last!==l||age-lastInk>.039||!model.down){
     const pic=model.drape(age)
     if(pic){
       const ink=sheet.material.map
       if(last&&last!==l){
         const tex=new T.CanvasTexture(pic)
         tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
         tex.colorSpace=T.SRGBColorSpace
         ink.dispose();owned.splice(owned.indexOf(ink),1)
         sheet.material.map=keep(tex)
       }else{
         ink.image=pic;ink.needsUpdate=true
       }
       lastInk=age;last=l
     }
   }
   tip.visible=!a.done&&model.hovering
   if(tip.visible){
      const {u,v,key}=model.tip
      const t=key+doc.film
      if(lastStyle!==t){
        nib.clearRect(0,0,192,192)
        const f=films[doc.film]
        roundel(nib,96,96,77,'#fff4d777',f.dark,12)
        roundel(nib,96,96,79,'#ffffff00',f.light,7)
        if(['pen','pencil','erase'].includes(key)){
          roundel(nib,96,96,23,key==='pen'?f.line:key==='pencil'?f.dark:f.light,f.dark,6)
        }else seal(nib,g,key,96,96,122,f)
        tip.material.map.needsUpdate=true
        lastStyle=t
      }
      tip.scale.setScalar(width*(tall?.921:.78)*(model.down?.674:1))
      tip.position.set(w*(u-.5),h*(.5-v),.019)
   }
   if(a.done){
     stack.visible=true
     const t=smooth(0,.398,life),pop=sin(PI*t)
     const z=smooth(1.106,1.91,life)
     const f=min(width*.726,height*.786)
     stack.scale.setScalar(f*(.213+.787*t+.164*pop)*(1-.933*z))
     stack.rotation.z=-.121+.027*pop+.856*z
     stack.position.set(.083*(1-t)+z*.453,z*.379,.04+.094*t+.188*pop+.196*z)
     const bank=smooth(.27,.756,life)
     airmail.visible=bank>.001
     const fly=smooth(.942,1.785,life)
     airmail.position.set(f*(.244-.555*fly*fly),f*(-.27+.1*bank-.148*sin(fly*PI)+1.22*fly*fly),stack.position.z+.015)
     airmail.rotation.z=.151+.229*sin(fly*PI)-.404*fly
     airmail.scale.setScalar(f*.625*bank*(1-fly*.45))
     if(life>1.958)g.finish()
   }
 }
 function accept(){
   if(ready<.94||a.done)return
   model.close()
   if(!model.changed&&!source.n&&!doc.lines.length&&!doc.stamps.length){
     if(traces.some(a=>a.length>4))model.pick('tracks')
     else model.point(.5*last.span/last.W+.028,.5*last.span/last.H+.02,'end')
   }
   a.done=true
   started=age
   const next=editionNumber()
   issue(next)
   proof(card,g,next,chart)
   stack.material.map.needsUpdate=true
   cutWing(wing,g,next,chart,426,288,831)
   airmail.material.map.needsUpdate=true
   g.sound('stamp')
 }
 function editionNumber(){return {...doc,n:(source.n||0)+1,day:g.day}}
 function offer(){
   if(a.done)return
   const print={label:'Print map',icon:'map',run:accept}
   const tap={label:'Draw',icon:'art',run:()=>{
     if(!down&&!model.down&&ready>=.94){
       model.sample('start')
       down=true
     }
   }}
   // On a phone, all the tools under the finger work directly, leaving
   // the sole bottom action to run off a copy on the press.
   g.offer({id:'printing',priority:113,...(g.touch?print:tap),secondary:g.touch?null:print})
 }
 function before(dt){
   age+=dt
   if(!a.done&&ready>.88){
     const dx=(input.x||0)*dt+(input.lookX||0)*.715
     const dy=-(input.z||0)*dt-(input.lookY||0)*.715
     if(hypot(dx,dy)>.00007){
       held+=dt
       const speed=mix(588,1142,smooth(.12,.69,held))
       model.move(dx*speed,dy*speed)
     }else held=0
     if(down&&!input.actionHeld){down=false;model.close()}
   }
   animate(dt)
 }
 function begin(){
   if(!g.begin(a)){for(const m of owned)m.dispose();return false}
   g.scene.add(group)
   g.lockCamera=true
   p.speed=p.vx=p.vz=0
   p.gesture='hands';p.gestureEnd=g.time+1.31
   g.sound('page')
   animate(0)
   return true
 }
 function stop(){
   group.removeFromParent()
   for(const m of owned)m.dispose()
   v.yaw=view.y;v.pitch=view.p;v.close=view.close
   c.clearViewOffset()
   c.position.copy(view.pos);c.quaternion.copy(view.q);c.fov=view.f
   c.updateProjectionMatrix();c.updateMatrixWorld()
   g.lockCamera=false
 }
 return {before,offer,begin,a}
}
