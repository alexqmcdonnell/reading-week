// The loaner. Only the diver carries this model; the gear and particle
// buffers do not exist until somebody actually goes in over their head.
import * as T from '../vendor/three.module.js'
import {sin,cos,clamp,vec,PI,mix} from './sculpt.js'
import {limbs,core,head} from './outfits.js'
import {airline} from './airline.js'
import {breath} from './plume.js'
import * as bell from './belljar.js'
const smooth=t=>(t=clamp(t),t*t*(3-2*t))

function copper(){
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.351,metalness:.217})
 metal.customProgramCacheKey=()=> 'copper-and-brass'
 metal.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vPatina;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     vPatina=position;
     #include <begin_vertex>
   `)
   shader.fragmentShader='varying vec3 vPatina;\n'+shader.fragmentShader
    .replace('#include <opaque_fragment>',`
      vec3 V=normalize(vViewPosition);
      float fresh=1.-clamp(dot(normal,V),0.,1.);
      float rim=fresh*fresh;
      float glint=pow(max(0.,dot(normal,normalize(vec3(-.39,.58,.723)))),27.);
      float ray=sin(31.*vPatina.x+135.*vPatina.y+vPatina.z*23.);
      float scallop=.037*cos(226.*vPatina.x+ray+.819*sin(137.*vPatina.z));
      vec3 copper=diffuseColor.rgb;
      outgoingLight*=1.+scallop;
      outgoingLight+=copper*(vec3(.259,.224,.178)+.187*glint);
      outgoingLight+=vec3(.697,.912,1.)*rim*(.08+.172*fresh);
      outgoingLight+=vec3(1.,.754,.396)*glint*.36;
      #include <opaque_fragment>
    `)
 }
 return metal
}
function glass(){
 const lens=new T.MeshPhongMaterial({color:0x76cfda,transparent:true,
   shininess:55,specular:0xffecc9,depthWrite:false,opacity:.215})
 lens.customProgramCacheKey=()=> 'Superior glass'
 lens.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float f=1.-max(0.,dot(normal,normalize(vViewPosition)));
     float streak=smoothstep(.643,.713,normal.y-.32*normal.x);
     outgoingLight+=vec3(.402,.813,.977)*(f*f+streak*.29);
     diffuseColor.a=.053+.584*f*f+.163*streak;
     #include <opaque_fragment>
   `)
 }
 return lens
}
function projector(){
 const beam=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   uniforms:{intensity:{value:1}},
   vertexShader:`
     varying vec3 vSource;
     varying vec3 vRay;
     varying vec3 vDir;
     void main(){
       vec4 mv=modelViewMatrix*vec4(position,1.);
       vRay=mv.xyz;
       vSource=position;
       vDir=mv.xyz*mat3(modelViewMatrix);
       gl_Position=projectionMatrix*mv;
     }
   `,
   fragmentShader:`
     uniform float intensity;
     varying vec3 vSource;
     varying vec3 vRay;
     varying vec3 vDir;
     void main(){
       float depth=-vSource.z/5.75;
       // Integrate the light through a short slice of the water. The
       // rolloff is circular even when looking directly across the beam.
       vec3 ray=normalize(vDir);
       float slope=.26139;
       float width=.057-vSource.z*slope;
       float a=dot(ray.xy,ray.xy)-slope*slope*ray.z*ray.z;
       float b=dot(ray.xy,vSource.xy)+slope*ray.z*width;
       float cap=ray.z>.0?-vSource.z/max(.001,ray.z):(5.75+vSource.z)/max(.001,-ray.z);
       float span=a>.0001?clamp(-2.*b/a,0.,cap):cap;
       float power=0.;
       for(int i=0;i<7;i++){
         vec3 P=vSource+ray*(float(i)+.5)*span/7.;
         float z=max(0.,-P.z),r=.057+z*slope;
         float unit=max(0.,1.-dot(P.xy,P.xy)/(r*r));
         power+=unit*unit*(1.-smoothstep(.02,5.66,z))/(.111+.25*z);
       }
       power*=span*.026*smoothstep(.29,.866,length(vRay));
       power=min(power,.337);
       vec3 colour=mix(vec3(.999,.882,.533),vec3(.62,.857,.813),depth);
       gl_FragColor=vec4(colour,power*intensity);
       #include <colorspace_fragment>
     }
   `
 })
 return beam
}

const path=vec(),start=vec(),stroke=new T.Quaternion()
function delivery(rig,p,note,time,k){
 const age=time-p.mailAt,q=rig.kick
 if(!(age>=.139&&age<3.179&&k>.24&&p.diveBellPoint)){
   note.visible=false;return
 }
 note.visible=true
 const side=q.mailSide||1
 const hand=rig.bones[limbs[side<0?0:1].hand]
 const tr=smooth((age-.139)/.531),pack=smooth((age-2.436)/.648),arc=sin(tr*PI)
 path.set(.069*side,.108,.018).applyQuaternion(q.flow).add(hand.position)
 if(tr<1){
   start.copy(p.diveBellPoint).sub(rig.root.position).applyQuaternion(stroke.copy(rig.root.quaternion).invert())
   path.lerp(start,1-tr)
   path.y+=.214*arc
 }
 const stow=rig.bones[core]
 start.set(.149*side,.195,.29).applyQuaternion(stow.quaternion).add(stow.position)
 note.position.copy(path).lerp(start,pack)
 note.rotation.set(-.376-.264*arc+.087*cos(time*5)-.89*pack,.162*side+2.312*arc,-.114*side+.121*sin(time*4.33))
 note.quaternion.premultiply(q.flow)
 note.scale.setScalar(smooth(tr*3.711)*(1-pack)*smooth((k-.24)/.502)*(1.28+.264*arc))
}
function fit(rig){
 const helmet=new T.Group(),jacket=new T.Group(),boots=[]
 const lampOrigin=vec(),lampDir=vec()
 const parts=[helmet,jacket]
 const brass=copper(),gold=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const shine=glass(),haze=projector()
 const reflected=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.771,depthWrite:false})
 const b=rig.bones,headBone=b[head],torso=b[core]
 function add(parent,name,g,material=brass){
   const m=new T.Mesh(g,material)
   parent.add(m);m.name=name
   return m
 }
 headBone.add(helmet)
 add(helmet,'The old loaner',bell.helmet())
 add(helmet,'Porthole',bell.glazing(),shine).renderOrder=2
 add(helmet,'Specular spots',bell.glints(),reflected).renderOrder=3
 add(helmet,'Bellwether Light Works',bell.luminous(),gold)
 const hand=add(helmet,'Fathom gauge',bell.pointer())
 hand.position.set(...bell.dialCentre)
 const cone=new T.CylinderGeometry(.057,1.56,5.75,19,1,true)
 cone.rotateX(PI*.5);cone.translate(0,0,-2.875)
 const beam=add(helmet,'Headlamp',cone,haze)
 beam.position.set(0,bell.lensY,bell.lensZ-.026)
 beam.renderOrder=4
 const line=airline(rig.root,brass)
 let note=null
 const bubbles=breath(rig.root)
 torso.add(jacket)
 add(jacket,'Oxygen flasks',bell.jacket())
 const shoe=bell.bootee(),cut=bell.blade()
 for(const {s,foot} of limbs){
   const sock=new T.Group()
   b[foot].add(sock)
   add(sock,'Frog shoes',shoe)
   const flip=add(sock,'Kick fin',cut)
   flip.position.set(0,-.047,-.164)
   flip.rotation.order='YXZ'
   boots.push({sock,flip,s})
   parts.push(sock)
 }
 let active=false,wings=null
 function adorn(){
   const art=bell.wing()
   const iris=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
   wings=iris
   for(const boot of boots){
     const mesh=add(boot.sock,'Flying fish',art,iris)
     mesh.rotation.order='YXZ'
     boot.wing=mesh
   }
 }
 function kick(p,k,q,time,jump=-1){
   const air=jump>=0
   const play=!!p.flyingFins
   if(play&&!wings)adorn()
   for(const {s,sock,flip,wing} of boots){
     sock.visible=k>.028
     const f=smooth((k-(s<0?.02:.156))/.755)
     sock.scale.setScalar(.259+.741*smooth(k/.437))
     flip.scale.set(.676+.324*f,1,.03+.97*f)
     flip.rotation.x=-.473*(1-f)+(air?.165*sin(jump*15):(.134+.185*q.move)*s*sin(q.u-.49))
     flip.rotation.y=-.059*s
     if(!wing)continue
     wing.visible=play
     if(!play)continue
     const flap=air?.442*sin(jump*20):.277*sin(q.u+s*1.57)
     const spread=air?1.18+.262*sin(jump*4):.68+.212*q.move
     wing.position.set(.048*s,-.047,-.164)
     wing.scale.set(spread*f*s,f,f)
     wing.rotation.set(flip.rotation.x,-.148*s*(1-f),s*(flap-.045))
   }
 }
 function update(p,time){
   const k=p.mode==='swim'?clamp(p.diveKit||0):0
   const jump=time-(p.flyingAt??-20)
   if(p.flyingFins&&p.mode==='foot'&&!p.grounded&&!p.gliding&&jump>=0&&jump<.95&&rig.kick){
     active=true
     helmet.visible=jacket.visible=line.line.visible=false
     if(note)note.visible=false
     const open=smooth((.95-jump)/.294)
     kick(p,open,rig.kick,time,jump)
     bubbles.update(rig,headBone,open,p,time,true)
     return
   }
   if(k<=.001){
     if(active){
       for(const m of parts)m.visible=false
       if(note)note.visible=false
       bubbles.mesh.visible=line.line.visible=false
       active=false
     }
     return
   }
   active=true
   const q=rig.kick,r=rig.root
   const land=smooth((k-.03)/.741),e=1-land
   const sway=sin(PI*land)
   helmet.visible=k>.039
   // The dome settles over the hat while the fins flip open behind.
   helmet.position.set(-.117*sway,e*.811-.027*sin(land*PI*3)*land,.061*e)
   helmet.rotation.set(.167*e,-.549*e,-.178*sway)
   helmet.scale.setScalar(.174+.826*smooth(k/.356))
   hand.rotation.z=1.941-3.882*clamp((-p.y-1.16)/25)+.046*cos(q.u)
   jacket.visible=k>.039
   const vest=smooth((k-.017)/.551)
   jacket.scale.set(vest,.5+.5*vest,vest)
   kick(p,k,q,time)
   line.update(torso,headBone,time,k>.735)
   bubbles.update(rig,headBone,land,p,time)
   if(!note&&p.mailAt!=null&&time-p.mailAt<3.13){
     note=add(rig.root,'Postmarked 1912',bell.mail(),gold)
     parts.push(note)
   }
   if(note)delivery(rig,p,note,time,k)
   haze.uniforms.intensity.value=smooth((k-.414)/.327)*(.941+.027*sin(time*7.673))
   // This same articulated light drives the moving pool on the bottom.
   lampOrigin.copy(beam.position).multiply(helmet.scale).applyQuaternion(helmet.quaternion).add(helmet.position)
   lampOrigin.applyQuaternion(headBone.quaternion).add(headBone.position).multiply(r.scale).applyQuaternion(r.quaternion).add(r.position)
   lampDir.set(0,0,-1).applyQuaternion(helmet.quaternion).applyQuaternion(headBone.quaternion).applyQuaternion(r.quaternion).normalize()
 }
 function dispose(){
   wings?.dispose();line.dispose();bubbles.dispose();note?.geometry.dispose()
   const geometry=new Set()
   for(const m of parts){
     m.removeFromParent()
     for(const child of m.children)geometry.add(child.geometry)
   }
   for(const asset of [...geometry,brass,gold,shine,haze,reflected])asset.dispose()
 }
 return {lampOrigin,lampDir,helmet,jacket,boots,update,dispose,get active(){return active}}
}
export function diving(rig,p,time){
 if(!rig.dive&&p.mode==='swim'&&p.diveKit>.001)rig.dive=fit(rig)
 rig.dive?.update(p,time)
}
