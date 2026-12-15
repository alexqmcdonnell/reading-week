// Pairs of paper tails flutter on the frame. The taller pennant unfurls
// after a climb and stays up on later visits. The bell sets a local
// circulation going; paired maple keys make the usable air visible.
import * as T from '../vendor/three.module.js'
import {vertexIO,fragmentIO,finish} from '../grove/light.js'
import {random} from '../grove/leafprint.js'
const vert=vertexIO+`
 uniform float height,pressure,flying;
 uniform vec3 pennant;
 void main(){
   vec3 loc=position;
   float t=uv.x;
   float gust=sin(time*3.07)+sin(time*1.22+height);
   if(traits.x<.5){
     float a=traits.y;
     float primary=1.-step(.1,a);
     float up=mix(.53+.139*gust,.937,clamp(.176+pressure+flying*.28,0.,1.));
     float lift=mix(.211,1.,up);
     float wave=sin(t*8.+a-time*5.1)*(.21+pressure*.131);
     float run=mix(2.11,3.21,primary);
     float spread=mix(.18,1.12,primary);
     float tail=(1.-t*.812)*spread*uv.y;
     loc=vec3(t*run*(.76+.211*lift),height-a+tail-(1.-up)*1.67*t,wave*t*1.27);
     loc.x+=.056*uv.y*t;
     loc.y+=t*(.121*gust+.053*wave);
     loc.z+=mix(.143,.07,primary)+t*uv.y*(wave*.56+.063*gust);
     loc.x+=.08;
     loc.y=mix(1.02+(loc.y-height)*.33,loc.y,flying);
     loc.x=mix(.361,1.,flying)*loc.x;
     paint=vec4(mix(pennant,vec3(.947,.672,.11),step(.67,a)),1.);
     signal=vec4(1.,a,up,primary);
   }else{
     float r=traits.w;
     float t=fract(traits.y+time*(.118+r*.071));
     float a=traits.z+(1.37+1.87*r)*time;
     float rate=sin(t*3.14159);
     float l=(.82+rate*4.41)*(.68+.53*r);
     float turn=a+time*6.;
     float flap=sin(.49*time*23.+1.28*turn+position.x);
     float sz=rate*(.679+.361*r);
     loc=vec3(l*cos(a),.231+t*12.,l*sin(a)+3.31);
     loc+=vec3(position.x*cos(turn),position.y+abs(position.x)*flap*.43,position.x*sin(turn))*sz;
     paint=vec4(mix(vec3(.917,.411,.021),vec3(1.,.934,.62),step(.391,traits.y)),1.);
     signal=vec4(rate*pressure,0.,1.,0.);
   }
   worldPt=(modelMatrix*vec4(loc,1.)).xyz;
   tile=uv;
   vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
 }
`
const frag=fragmentIO+`
 uniform float pressure,flying;
 void main(){
   float noise=paper();
   if(min(signal.x,opening())<noise)discard;
   vec3 cream=vec3(.99,.858,.566);
   vec3 col=paint.rgb;
   if(signal.w>.5){
     vec2 p=vec2((tile.x-.198)*2.4,(tile.y-.46)*.593);
     float r=length(p);
     if((r>.127&&r<.161)||abs(p.x)<.021&&abs(p.y)<.121||abs(p.y)<.02&&abs(p.x)<.121)col=cream;
     if(tile.x>.671&&tile.x<.731)col=cream;
     if(tile.y<.05||tile.y>.935)col*=.696;
   }
   vec3 n=normalize(cross(dFdx(worldPt),dFdy(worldPt)));
   vec3 lit=vec3(.21,.229,.24)+daylight*(.571+glow*abs(dot(sun,n))*.731);
   col*=lit*(.91+.37*pressure);
   col+=cream*.231*pressure;
   gl_FragColor=vec4(col,1.);
   `+finish+`
 }
`
export function colours(g,t,U){
 const r=random(32817+t.H)
 const points=[],uv=[],traits=[],idx=[]
 function v(x,y,u,v,a=0,b=0,c=0,d=0){
   points.push(x,y,0)
   uv.push(u,v)
   traits.push(a,b,c,d)
 }
 for(const h of [0,.271,.736]){
    for(let i=0;i<=16;i++){
      const a=points.length/3
      v(0,0,i/16,0,0,h)
      v(0,0,i/16,1,0,h)
      if(i>0)idx.push(a-2,a,a+1,a+1,a-1,a-2)
    }
 }
 const pennants=idx.length
 for(let j=0;j<37;j++){
    const t=r(),u=r()*6.28,w=r()
    for(const s of [1,-1]){
      const a=points.length/3
      v(0,0,0,0,1,t,u,w);v(.127*s,.086,0,0,1,t,u,w)
      v(.179*s,.039,0,0,1,t,u,w);v(.132*s,.004,0,0,1,t,u,w)
      idx.push(a,a+1,a+2,a+2,a+3,a)
    }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('traits',new T.Float32BufferAttribute(traits,4))
 geo.setIndex(idx)
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,5,3),11.3)
 const uniforms={...U,height:{value:t.H-1.17},pennant:{value:new T.Color(t.ink)},
    pressure:{value:0},flying:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,fog:true,side:T.DoubleSide,vertexShader:vert,fragmentShader:frag})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Shield • Weather Club pennants'
 mesh.position.set(t.x,t.y,t.z)
 mesh.rotation.y=-t.f.yaw
 g.scene.add(mesh)
 const update=(show,flying,strength)=>{
   mesh.visible=show
   uniforms.pressure.value=strength
   uniforms.flying.value=flying
   geo.setDrawRange(0,strength>.01?idx.length:pennants)
 }
 return {mesh,update}
}
