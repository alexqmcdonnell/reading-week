// A single transparent sheet for each exhalation and the little bubbles
// trapped in the fins. Positions are in lake coordinates, never glued to
// the head of the diver after leaving the valve.
import * as T from '../vendor/three.module.js'
import {PI,tau,clamp,cos,sin,mix,random,vec} from './sculpt.js'
import {exhaust} from './belljar.js'
import {limbs,head as face} from './outfits.js'
const U=vec(),V=vec()
export function breath(root){
 const count=51,slots=count+42,rand=random(4816),particles=[]
 const position=new T.BufferAttribute(new Float32Array(12*slots),3).setUsage(T.DynamicDrawUsage)
 const slip=new T.BufferAttribute(new Float32Array(12*slots),3).setUsage(T.DynamicDrawUsage)
 const uv=[],indices=[]
 for(let i=0;i<slots;i++){
   const v=i*4
   if(i<count)particles.push({pos:vec(),step:vec(),start:-10,life:1})
   uv.push(-1,-1,1,-1,1,1,-1,1)
   indices.push(v,v+1,v+2,v,v+2,v+3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('position',position)
 geometry.setAttribute('floatSize',slip)
 geometry.setIndex(indices)
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`
     attribute vec3 floatSize;
     varying vec2 vDisc;
     varying float vStrength;
     varying float vTone;
     void main(){
       vec4 eye=viewMatrix*vec4(position,1.);
       vDisc=uv;
       vStrength=floatSize.y*smoothstep(.16,.86,-eye.z);
       vTone=floatSize.z;
       eye.xy+=uv*vec2(1.02,.968)*floatSize.x;
       gl_Position=projectionMatrix*eye;
     }
   `,
   fragmentShader:`
     varying vec2 vDisc;
     varying float vStrength;
     varying float vTone;
     void main(){
       float r=length(vDisc);
       if(r>1.)discard;
       float rim=smoothstep(.641,.956,r);
       float crescent=smoothstep(.43,.61,dot(vDisc,vec2(-.49,.83)));
       float spot=1.-smoothstep(.094,.268,length(vDisc-vec2(-.394,.488)));
       vec3 col=mix(vec3(.18,.77,.96),vec3(.99,.97,.83),clamp(crescent*.664+spot+rim*.339,0.,1.));
       float power=.022+rim*.537+spot*.931+crescent*.19;
       col=mix(col,vec3(1.,.53+.31*spot,.085+.26*rim),vTone);
       power+=.452*vTone;
       if(vTone<0.) {
         vec2 star=abs(vDisc);
         float fringe=star.x+star.y+star.x*star.y*6.;
         power=.149*(1.-r)+.889*(1.-smoothstep(.45,.98,fringe));
         col=mix(vec3(.14,.927,.978),vec3(1.,.658,.122),-vTone-1.);
         col=mix(col,vec3(1.,.982,.895),1.-smoothstep(.11,.42,r));
       }
       gl_FragColor=vec4(col,vStrength*power*(1.-smoothstep(.87,1.,r)));
       #include <colorspace_fragment>
     }
   `
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Up to the light';mesh.frustumCulled=false;mesh.renderOrder=6
 root.add(mesh)
 let next=-10,last=-10,burst=0,cursor=0,foot=0,port=false
 function emit(x,y,z,boot,time){
   const q=particles[cursor]
   cursor=(cursor+1)%count
   q.pos.set(x,y,z)
   q.tone=0
   q.start=time;q.life=.849+rand()*1.067
   q.step.set((rand()-.5)*.099,.38+.44*rand(),(rand()-.5)*.12)
   q.seed=rand()*7.025
   q.size=(boot?.007:.012)+rand()**2*(boot?.016:.046)
   q.drift=.012+rand()*.061
   return q
 }
 let b=0
 function bead(x,y,z,r,a,tone=0){
   for(let j=0;j<4;j++){
     const i=4*b+j
     position.setXYZ(i,x,y,z)
     slip.setXYZ(i,r,a,tone)
   }
   b++
 }
 function signal(rig,p,time){
   const q=rig.kick
   if(q.answer&&p.diveBellPoint){
     const age=time-p.bellAt,side=q.side<0?0:1
     const hand=rig.bones[limbs[side].hand]
     U.copy(hand.position).multiply(root.scale).applyQuaternion(root.quaternion).add(root.position)
     const dest=p.diveBellPoint
     const length=U.distanceTo(dest)
     // Let the bell borrow the student's last breath. Just for a moment,
     // a gold string of pearly bubbles catches the swinging clapper.
     const n=Math.min(41,Math.max(7,Math.floor(length/.061)))
     const f=clamp((age-.038)/.152),ease=clamp((.837-age)/.198)
     for(let i=0;i<=n;i++){
       const t=(1-ease)+i*(ease*f)/n
       const arc=sin(PI*t),v=t*23.441-time*11.876
       const x=mix(U.x,dest.x,t)+.031*arc*cos(v)
       const y=mix(U.y,dest.y,t)+arc*(.135*ease-.309*(1-ease)+.023*sin(v))
       const z=mix(U.z,dest.z,t)+.031*arc*sin(v)
       bead(x,y,z,.026+.009*sin(v),q.answer*f*ease,.764+.236*cos(v))
     }
   }else if(q.press){
     const head=rig.bones[face]
     const age=time-p.echoAt
     for(let i=0;i<21;i++){
       const angle=i*tau/21,r=.043+.544*age
       V.set(.338+age*.519,.16+r*cos(angle),.052+r*sin(angle)).applyQuaternion(head.quaternion)
       V.add(head.position).multiply(root.scale).applyQuaternion(root.quaternion).add(root.position)
       bead(V.x,V.y,V.z,.014+.009*sin(i*4+time*13),q.press*.82)
     }
   }
 }
 function spindrift(rig,time,air,speed){
   for(const {wing,s} of rig.dive.boots){
     const shoe=wing.parent.parent
     V.set(.29,.047,-.139).multiply(wing.scale).applyQuaternion(wing.quaternion).add(wing.position)
     V.multiply(wing.parent.scale).applyQuaternion(shoe.quaternion).add(shoe.position)
     V.multiply(root.scale).applyQuaternion(root.quaternion).add(root.position)
     const q=emit(V.x,V.y,V.z,true,time)
     q.tone=rand()>.68?-2:-1
     q.life=(air?.231:.383)+rand()*.283
     q.size=(air?.066:.025)+rand()*.042
     q.step.set(.275*s,air?-.52:.121,.135).applyQuaternion(root.quaternion)
   }
   foot=time+(air?.013:.054-.031*speed)
 }
 function update(rig,helmet,k,p,time,air=false){
   const restart=last<0||time<last||time-last>.3
   if(restart){
     next=time;foot=time+.1
     for(const a of particles)a.start=-10
     burst=10
   }
   last=time
   const speed=rig.kick.move
   mesh.visible=k>.045
   if(!mesh.visible)return
   if(!air&&time>=next){
     const side=port?1:-1
     U.set(side*exhaust[0],exhaust[1],exhaust[2]).applyQuaternion(helmet.quaternion).add(helmet.position)
     U.multiply(root.scale).applyQuaternion(root.quaternion).add(root.position)
     emit(U.x,U.y,U.z,false,time)
     if(--burst>0)next=time+.022+rand()*.061
     else{
       port=!port;burst=4+Math.floor(rand()*7)
       next=time+(.951+rand()*.911)*(1-.58*speed)
     }
   }
   if(p.flyingFins&&(time>=foot||air&&time-p.flyingAt<.018)){
     spindrift(rig,time,air,speed)
   }else if(!p.flyingFins&&time>foot&&speed>.26){
     const boot=rig.bones[limbs[rand()<.5?0:1].foot]
     V.set(0,-.05,-.38).applyQuaternion(boot.quaternion).add(boot.position)
     V.multiply(root.scale).applyQuaternion(root.quaternion).add(root.position)
     emit(V.x,V.y,V.z,true,time)
     foot=time+.068+rand()*.129
   }
   b=0
   for(const a of particles){
     const age=time-a.start,f=age/a.life
     if(f<0||f>=1)continue
     const d=a.drift*(.03+f),t=age*6.214+a.seed
     const u=a.pos.x+a.step.x*age+d*sin(t)
     const v=a.pos.y+a.step.y*age+age*age*.16
     const w=a.pos.z+a.step.z*age+d*cos(t*.793)
     if(a.tone<0){
       const r=a.size*(.621+.183*cos(t*2.149)+.299*sin(f*PI))
       bead(u,v,w,r,clamp((1-f)*1.81)*k,a.tone)
       continue
     }
     if(v>.019)continue
     const r=a.size*(.778+.29*f+.059*cos(t))*clamp(f*18+.103)
     const alpha=clamp((1-f)*3.916)*k*clamp(-v*11)
     bead(u,v,w,r,alpha)
   }
   if(!air)signal(rig,p,time)
   geometry.setDrawRange(0,b*6)
   if((mesh.visible=b>0)){position.needsUpdate=slip.needsUpdate=true}
 }
 function dispose(){geometry.dispose();material.dispose();mesh.removeFromParent()}
 return {mesh,update,dispose}
}
