// First pin takes the west side of the south walk. The other bells
// answer in order round the gallery. Both the lamps on the eaves and
// the little bezels on the four faces are fed from these four cams.
import * as T from '../vendor/three.module.js'
import {CENTRE as Z} from './clockspace.js'
const {sin,cos,min,max,exp,PI}=Math
export const quadrant=(x,z)=>z>0?x<0?0:1:x<0?3:2
function aureole(b,art){
 const P=[],k=[],body=[]
 const lamp=(x,y,z,i,d)=>{
   P.push(b.x+x,b.y+y,b.z+z);k.push(i);body.push(d)
 }
 for(let i=0;i<4;i++){
   const a=PI*i/2,U=sin(a),V=cos(a)
   for(let x of [-1,1])for(let y of [-1,1]){
     const X=x*3.184
     lamp(U*5.117+V*X,22.8+y*2.417,Z+V*5.117-U*X,quadrant(x,-y),1.03)
     if(!i)lamp(x*4.566,28.978,Z+y*4.563,quadrant(x,y),1.922)
   }
   lamp(U*5.618,32.713,Z+V*5.618,i,1.377)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('quarter',new T.Float32BufferAttribute(k,1))
 geo.setAttribute('spread',new T.Float32BufferAttribute(body,1))
 const uniforms={lit:art.quarters,unit:{value:360},dusk:art.darkSky}
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,
   blending:T.AdditiveBlending,vertexShader:`
    uniform vec4 lit;
    uniform float dusk,unit;
    attribute float quarter,spread;
    varying float heat;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      float d=max(.01,-p.z);
      heat=lit[int(quarter)]*(.346+.214*dusk)*smoothstep(2.4,6.1,d)*(1.-smoothstep(143.,258.,d));
      if(spread>1.74)p.z+=.64;
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(unit*projectionMatrix[1].y*(1.12+.86*heat)*spread/d,1.,183.);
    }`,fragmentShader:`
    varying float heat;
    void main(){
      vec2 uv=gl_PointCoord*2.-1.;
      float D=dot(uv,uv);
      if(D>1.||heat<.001)discard;
      float glow=.587*exp(-3.981*D);
      float glint=.172*exp(-26.*min(abs(uv.x),abs(uv.y)));
      gl_FragColor=vec4(1.,.492,.126,heat*(glow+glint)*(1.-D));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})
 const glint=new T.Points(geo,mat)
 glint.name='Four lamps'
 glint.renderOrder=1
 glint.visible=false
 return glint
}
export function signal(g,art){
 const b=g.world.buildings.find(b=>b.id==='bell')
 const light=b?aureole(b,art):null
 if(light)g.scene.add(light)
 let last=-1,heard=-100,previous=-1,pins=-1,wake=-100,lit=-1
 return camera=>{
   const now=g.time||0,h=g.hour||0,k=Math.floor(h)
   if(previous!==k){
     if(previous>=0&&(k-previous+24)%24===1&&k>=7&&k<=21&&!g.menu)heard=now
     previous=k
   }
   const ring=g.belfry?.rig?.lastStrike
   if(ring>last){last=ring;heard=ring+.44}
   // The first walk across the quad makes the promise. The pin state
   // is authoritative when resuming or on a second trip up the lift.
   const event=g.jubilee?.struck
   const greeting=Number.isFinite(event)?now-event:100
   const promise=greeting>=0&&greeting<3.5
   const age=promise?greeting:now-heard
   const n=min(g.player?.badges?.length||0,4)
   if(n!==pins){
     if(pins>=0&&n>pins){wake=now;lit=n-1}
     pins=n
   }
   const vane=.327*sin(now*.416)+.132*sin(now*.934)+.08*(g.wind?.z||0)
   art.founder.value.set(age<0||age>9?10:age,h%12,vane,.157*sin(PI*now))
   let on=0
   for(let j=0;j<4;j++){
     const a=age-(promise?0:.032*j)
     const hit=a>=0&&a<3.5?min(1,a*7)*min(1,3.5-a)*(promise?1.471:1.08*exp(-.411*a)):0
     const t=now-wake
     const earned=j===lit&&t>=0&&t<3?1.108*min(1,t*7)*exp(-.8*t):0
     const value=max(hit,j<n?.499+.061*sin(now*2.915+j*1.745)+earned:0)
     art.quarters.value.setComponent(j,value)
     on+=value
   }
   if(light){
     const eye=camera?.position||g.player
     light.visible=!!eye&&on>.001&&Math.abs(eye.x-b.x)<258&&Math.abs(eye.z-b.z)<258
     if(light.visible)light.material.uniforms.unit.value=(g.renderer?.domElement?.height||584)*.5
   }
 }
}
