import {Sculpt} from '../actors/sculpt.js'
import {core,head,pack,limbs} from '../actors/outfits.js'
import * as T from '../vendor/three.module.js'
import {pad} from './edge.js'

// Reuse the real skeletons and their hand and leg poses. An economical
// silhouette keeps the moving reflection cheaper than another person.
// Project its mirrored vertices back onto the sheet along the eye ray,
// so the feet meet at every camera angle, including during a spin.
function shadow(v){
 const m=new Sculpt()
 m.joint(core)
 m.oval(0,.257,.039,.252,.329,.18,v.coat,8,5,3)
 m.joint(head)
 m.oval(0,.119,-.016,.21,.225,.207,v.skin,8,5)
 m.oval(0,.28,.024,.225,.116,.21,v.knit?v.hat:v.hair,8,4)
 if(v.pack){
   m.joint(pack)
   m.block(0,0,.033,.316,.359,.166,v.bag,.038,8)
 }
 for(const {upper,lower,hand,thigh,calf,foot} of limbs){
   for(const [id,tone,r] of [[upper,v.sleeve,.084],[lower,v.sleeve,.073],[thigh,v.pants,.089],[calf,v.pants,.078]]){
     m.joint(id);m.oval(0,-.5,0,r,.593,r,tone,6,4)
   }
   m.joint(hand);m.oval(0,0,0,.069,.088,.067,v.skin,6,4)
   m.joint(foot);m.oval(0,-.061,-.057,.075,.084,.15,v.shoes,7,4)
 }
 return m.finish()
}
function glass(){
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    depthWrite:false,side:T.BackSide,opacity:.467})
 const pane={value:new T.Vector3(pad.x,pad.y,pad.z)}
 mat.customProgramCacheKey=()=> 'macleod-reflection-2'
 mat.onBeforeCompile=s=>{
   s.uniforms.pane=pane
   s.vertexShader='uniform vec3 pane;varying vec3 printAt;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec3 pos=(modelMatrix*vec4(transformed,1.)).xyz;
     float h=max(.01,pos.y-pane.y);
     pos.y=pane.y-h;
     vec3 ray=pos-cameraPosition;
     vec3 mark=cameraPosition+ray*((pane.y+.006-cameraPosition.y)/min(ray.y,-.001));
     printAt=vec3(mark.x-pane.x,h,mark.z-pane.z);
     vec4 mvPosition=viewMatrix*vec4(mark,1.);
     gl_Position=projectionMatrix*mvPosition;
   `)
   s.fragmentShader='varying vec3 printAt;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=mat2(.78382,.62099,-.62099,.78382)*printAt.xz;
     float reach=length(p/vec2(6.04,8.98));
     float grain=.861+.113*sin(126.*p.y+21.*p.x+1.63*sin(31.*p.y));
     outgoingLight=mix(vec3(.064,.142,.184),outgoingLight,.62);
     diffuseColor.a*=grain*(1.-smoothstep(.08,2.783,printAt.y))*(1.-smoothstep(.864,1.,reach));
     #include <opaque_fragment>
   `)
 }
 return mat
}
export function mirror(rig){
 const v=rig.appearance
 let outfit=v.id
 const mesh=new T.SkinnedMesh(shadow(v),glass())
 mesh.frustumCulled=false
 mesh.bind(rig.mesh.skeleton,rig.mesh.bindMatrix)
 mesh.renderOrder=1
 rig.root.add(mesh)
 function visible(show){
   mesh.visible=show
   if(show&&outfit!==v.id){
     mesh.geometry.dispose()
     mesh.geometry=shadow(v)
     outfit=v.id
   }
 }
 visible(false)
 return visible
}
