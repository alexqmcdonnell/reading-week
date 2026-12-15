import * as T from '../vendor/three.module.js'
import {circles,bright,equatorial,skyMatrix} from './catalog.js'
import {watch} from './watch.js'
import {galacticLight,summerDust} from '../orrery/galaxy.js'
import {rng} from '../shore.js'
const {sin,cos,PI,sqrt,min,max,abs}=Math
// All vertices live on a unit celestial sphere and share one rotation.
// Sky-depth points obey the island depth buffer. A tree or the rim of
// the observatory really can hide a star.
const starVertex=`
uniform mat3 equator;
uniform float night,clockTime,resolution,optic,scale;
attribute vec3 rvData;
attribute float selected;
varying vec4 lamp;
varying float code;
varying float size;
void main(){
 vec3 d=equator*position;
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);
 gl_Position=clip.xyww;
 code=selected;
 float rise=smoothstep(.012,.186,d.y);
 float large=step(.5,selected);
 float flicker=.904+.071*sin(clockTime*1.87+rvData.z*31.)+.025*cos(clockTime*5.36+rvData.z*49.);
 float factor=max(night,optic*.965);
 float p=pow(clamp((6.34-rvData.x)/7.1,.063,1.),1.44);
 vec3 hot=mix(vec3(.55,.71,1.),vec3(.89,.934,1.),clamp(rvData.y+1.,0.,1.));
 vec3 col=mix(hot,vec3(1.,.6,.32),clamp(rvData.y*.311,0.,1.));
 if(selected>.5)col=mix(vec3(1.,.863,.452),vec3(.451,1.,.926),step(1.5,selected));
 float power=clamp(.13+p*1.571,.089,1.);
 if(large>.5)power=1.;
 size=resolution*(mix(3.22+p*13.,17.9+selected*1.2,large)+optic*2.31)*scale;
 gl_PointSize=max(1.,size);
 lamp=vec4(col,factor*flicker*power*mix(rise,1.,large));
}
`
const starFragment=`
varying vec4 lamp;
varying float code,size;
uniform float clockTime;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=length(p);
 float spark=2.*exp(-41.*r*r)+.27*exp(-7.*r*r);
 if(code>.5){
  vec2 a=abs(p);
  float star=max(0.,1.-r*1.12)*exp(-27.*min(a.x,a.y));
  spark+=star*1.22;
  float ring=.684+.073*sin(clockTime*2.82+code);
  if(code>2.5)spark+=1.9*(1.-smoothstep(.016,.123,abs(r-ring)));
  else if(code<1.5)spark+=.47*(1.-smoothstep(.014,.137,abs(r-.751)));
 }
 gl_FragColor=vec4(lamp.rgb*min(1.5,spark),lamp.a*clamp(6.*(1.-r),0.,1.));
 #include <colorspace_fragment>
}`
const lineVertex=`
uniform mat3 equator;
varying float fog;
void main(){
 vec3 d=equator*position;
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);
 gl_Position=clip.xyww;
 fog=smoothstep(.013,.16,d.y);
}
`
const lineFragment=`
varying float fog;
uniform float optic,night;
void main(){
 gl_FragColor=vec4(.55,1.,.976,fog*mix(night*.132,.822,optic));
}
`
// A dark cobalt plate in front of the daytime sky only, not the treetops.
const filterVertex=`varying vec2 point; void main(){point=uv;gl_Position=vec4(position.xy,1.,1.);}`
const filterFragment=`
varying vec2 point;
uniform float night;
void main(){
 float fog=mix(.92,.122,night);
 gl_FragColor=vec4(mix(vec3(.126,.268,.412),vec3(.031,.071,.206),point.y),fog);
}
`
export function heavens(g){
 const events=watch(g)
 const stars=[],starIds=[],lines=[]
 const R=rng('Ontario sky field')
 for(const lane of circles){
  const indices=[]
  for(const [name,a,d,m,t] of lane.stars){
   indices.push(stars.length)
   stars.push({name,v:equatorial(a,d),m,t})
  }
  starIds.push(indices)
 }
 const named=stars.length
 for(const [name,a,d,m,t] of bright)stars.push({name,v:equatorial(a,d),m,t})
 // Faint atmosphere beyond the catalogue, fixed to the same rotating sky.
 for(let j=0;j<1351;j++){
  const y=R()*1.84-.84,r=sqrt(1-y*y),q=R()*PI*2
  stars.push({v:new T.Vector3(r*cos(q),y,r*sin(q)),m:3.17+R()*2.9,t:R()*2.71-1})
 }
 summerDust(stars)
 const uniforms={equator:{value:skyMatrix(g)},optic:{value:0},night:{value:0},resolution:{value:1},clockTime:{value:0},scale:{value:1}}
 const galactic=galacticLight(g,uniforms)
 const material=(vertexShader,fragmentShader,additive=true)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
   depthTest:true,depthWrite:false,transparent:true,toneMapped:false,blending:additive?T.AdditiveBlending:T.NormalBlending})
 const data=new T.BufferGeometry(),xyz=[],attr=[]
 for(const f of stars){
  xyz.push(f.v.x,f.v.y,f.v.z);attr.push(f.m,f.t,R())
 }
 data.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 data.setAttribute('rvData',new T.Float32BufferAttribute(attr,3))
 const markers=new T.BufferAttribute(new Uint8Array(stars.length),1)
 data.setAttribute('selected',markers)
 const sky=new T.Points(data,material(starVertex,starFragment))
 const chart=new T.BufferGeometry(),segments=new T.BufferAttribute(new Float32Array(6*32),3)
 chart.setAttribute('position',segments)
 chart.setDrawRange(0,0)
 const join=new T.LineSegments(chart,material(lineVertex,lineFragment))
 const glass=new T.Mesh(new T.PlaneGeometry(2,2),material(filterVertex,filterFragment,false))
 for(const [object,label,p]of [[glass,'Cobalt lens',451],[sky,'Northern sky',452],[join,'Student atlas',453]]){
  object.name=label;object.renderOrder=p;object.frustumCulled=false;object.visible=false
  g.scene.add(object)
 }
 let personal=-1,last='',active=-1,focus=-1,marked=0
 const matrix=uniforms.equator.value
 const v=new T.Vector3()
 function marker(which,selected,bits){
  active=which;focus=selected;marked=bits
 }
 function update(){
  skyMatrix(g,matrix)
  const night=uniforms.night.value=1-min(1,(g.light??1)*2.463)
  const a=active>=0||personal>=0
  events.update(night,a)
  galactic(night)
  uniforms.optic.value=+a
  uniforms.clockTime.value=g.time
  uniforms.resolution.value=min(2,max(.66,(g.renderer?.domElement?.height||656)/720))
  uniforms.scale.value=a?1.36:1
  glass.visible=a;sky.visible=night>.011||a
  join.visible=sky.visible
  if(!sky.visible)return
  const stamps=g.profile.stamps
  const key=personal+'/'+active+'/'+focus+'/'+marked+'/'+circles.map(o=>+!!stamps['north-'+o.id]).join('')
  if(last===key)return
  last=key
  markers.array.fill(0,0,named)
  let j=0
  for(let q=0;q<circles.length;q++){
   const circuit=circles[q],ix=starIds[q]
   const available=active===q,finished=!!stamps['north-'+circuit.id]
   if(!available&&(a||!finished))continue
   const hit=available?marked:0xffff
   for(let i=0;i<ix.length;i++)markers.array[ix[i]]=available?(focus===i?3:hit&(1<<i)?2:1):0
   const order=circuit.lines
   for(let i=1;i<order.length;i++){
    const m=order[i-1],n=order[i]
    if(!((1<<m)&hit&&(1<<n)&hit))continue
    if(m===0&&n===3&&q===1)continue
    for(const k of [m,n])stars[ix[k]].v.toArray(segments.array,3*j++)
   }
  }
  markers.needsUpdate=true;segments.needsUpdate=true
  chart.setDrawRange(0,j)
 }
 function at(group,index,out=new T.Vector3()){
  return out.copy(stars[starIds[group][index]].v).applyMatrix3(matrix)
 }
 return {update,marker,at,matrix,stars,skyUniforms:uniforms,personal(id){personal=id},get aurora(){return events.bright}}
}
