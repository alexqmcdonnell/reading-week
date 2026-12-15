// The strongest nearby fixture supplies a warm key and a small grazing
// reflection. Keep the number of scene lights (and programs) independent
// of how many lanterns there are along a promenade.
import * as T from '../vendor/three.module.js'
import {clamp,mix} from './sculpt.js'
export function heroLight(rig){
 const light={value:new T.Vector4(.58,.64,.48,0)}
 const ambient={value:new T.Vector3(0,0,0)}
 const material=rig.mesh.material.clone()
 let reset=true
 material.onBeforeCompile=shader=>{
   shader.uniforms.campusKey=light
   shader.uniforms.campusFill=ambient
   shader.vertexShader='varying float visor;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     visor=0.;
     #ifdef USE_SKINNING
       visor=float((skinIndex.x>=1.&&skinIndex.x<=2.)||skinIndex.x>=19.);
     #endif
     #include <begin_vertex>
   `)
   shader.fragmentShader='uniform vec4 campusKey; uniform vec3 campusFill; varying float visor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 keyDir=mat3(viewMatrix)*campusKey.xyz;
     float night=campusFill.x;
     float room=campusFill.y;
     float lamp=campusKey.w*(.178+.822*night);
     float facing=clamp(dot(keyDir,normal)*.81+.19,0.,1.);
     float angle=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     float edge=angle*angle;
     float rim=edge*angle;
     float bounce=.79+.19*normal.y+.091*abs(normal.x);
     vec3 frost=vec3(.145,.163,.238)*night*(1.-.68*room);
     vec3 fillLight=vec3(.386,.26,.186)*room+frost;
     vec3 warmLight=vec3(1.,.615,.321)*lamp*(.218+.873*facing);
     outgoingLight+=diffuseColor.rgb*(fillLight*bounce+warmLight);
     outgoingLight+=vec3(.027,.036,.061)*edge*night*(1.-room);
     outgoingLight+=vec3(.204,.116,.051)*lamp*(.638*rim+.224*edge)*(.238+.762*facing);
     // A little warm light spills through the copper lip of the helmet.
     outgoingLight+=diffuseColor.rgb*vec3(.68,.48,.31)*visor*campusFill.z;
     #include <opaque_fragment>
   `)
 }
 material.customProgramCacheKey=()=> 'bellwether-hero-light-1'
 function update(p,indoor,dt){
   rig.mesh.material=material
   ambient.value.set(clamp(p.night||0),+indoor,p.mode==='swim'?clamp(p.diveKit||0):0)
   const a=light.value,l=p.lamp
   const k=reset||!dt||dt>.183?1:1-Math.exp(-dt*19)
   reset=false
   const amount=l?.amount||0
   a.w=mix(a.w,clamp(amount),k)
   if(amount>.001&&Number.isFinite(l.x+l.y+l.z)){
     const x=l.x-p.x,y=l.y-p.y-(p.mode==='swim'?1.377:p.mode==='canoe'?.829:p.mode==='seat'?.987:1.231),z=l.z-p.z
     const d=Math.max(.028,Math.hypot(x,y,z))
     a.x=mix(a.x,x/d,k);a.y=mix(a.y,y/d,k);a.z=mix(a.z,z/d,k)
   }
 }
 return {update,dispose:()=>material.dispose()}
}
