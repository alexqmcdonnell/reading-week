// The insects pass a pulse through the glade. For a few seconds after
// a bell, their lights have the hand of the last visitor to MacLeod.
import * as T from '../vendor/three.module.js'
import {sin,cos,PI,mix,smooth,abs,max,min,hypot,distance,clamp} from './parts.js'
import {rng} from '../shore.js'

const camps=[
 [267,33],[312,-31],[353,19],[413,102],[184,54],[143,-99],
 [226,-56],[113,38],[132,85],[179,175],[229,278],[271,393],
 [33,176],[-41,202],[-71,135],[-121,224],[-296,332],[-248,240],
 [-164,388],[-286,114],[-171,-86],[-197,-211],[-327,-265],
 [-130,-308],[-48,-172],[16,-104],[118,-317],[240,-379],[139,-206]
]
const count=64,limit=count*4
function lamps(g){
 const geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
 const dim=new T.BufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('lamp',dim)
 const uniforms={pixels:{value:780}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
  uniform float pixels;
  attribute vec3 lamp;
  varying vec3 colour;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float d=max(.6,-p.z);
    gl_PointSize=clamp(1.55+lamp.y*pixels*projectionMatrix[1][1]*.5/d,4.2,68.);
    colour=vec3(lamp.x*smoothstep(.25,1.18,d),lamp.z,clamp(gl_PointSize*.035,0.,1.));
    gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`
  varying vec3 colour;
  void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float q=dot(p,p);
    if(q>=1.)discard;
    float light=colour.x;
    float area=mix(.089,.0083,colour.z);
    float core=1.-smoothstep(.0,area,q);
    float glow=(1.-q)*(1.-q)*.214+.54*exp(-29.*q);
    vec3 rim=mix(vec3(.98,.69,.18),vec3(.47,.91,.39),colour.y);
    gl_FragColor=vec4((rim*glow+vec3(.97,.98,.87)*core)*light,1.);
  }`})
 const points=new T.Points(geo,mat)
 points.visible=points.frustumCulled=false
 points.renderOrder=97;points.name='Night school · Lampyridae'
 g.scene.add(points)
 return {points,pos,dim,flush(n){
   points.visible=n>0
   if(!n)return
   uniforms.pixels.value=g.renderer?.domElement?.height||712
   pos.needsUpdate=dim.needsUpdate=true
   geo.setDrawRange(0,n)
 }}
}
// Most, but not all, of the signals are out of phase until a reply.
function swarm(w,n){
 const r=rng('Fireflies at '+n.home.x),flies=[]
 for(let i=0;i<25;i++){
   const a=i*2.391,d=.41*i,x=n.home.x+cos(a)*d,z=n.home.z+sin(a)*d
   const y=w.height(x,z)
   if(y<.681||w.indoor(x,z)||w.clear&&!w.clear(x,z,2.16,y,3.88))continue
   if(w.path?.(x,z)<1.817)continue
   if(abs(y-w.height(x+3,z))+abs(y-w.height(x-3,z))>1.53||
      abs(y-w.height(x,z+3))+abs(y-w.height(x,z-3))>1.53)continue
   n.x=x;n.z=z;n.base=y;n.y=y+1.3
   break
 }
 n.flies=flies
 if(!n.base)return
 for(let j=0;j<182&&flies.length<count;j++){
   const a=r()*2*PI,d=6.15*Math.sqrt(r()),x=n.x+d*cos(a),z=n.z+d*sin(a)
   const y=w.height(x,z)
   if(y<.161||abs(y-n.base)>1.7||w.indoor(x,z)||w.clear&&!w.clear(x,z,.463,y,1.817))continue
   flies.push({x,y:y+.31+1.49*r(),z,phase:PI*2*r(),tilt:r()*2-1,hz:.327+.38*r(),tint:r()**2,
      radius:.35+.251*r(),shift:r()*.47,delay:r(),wake:0,j:flies.length})
 }
}
function bell(){
 // Before a student has left their own shape in the sky you can see
 // who keeps the campus on time, right down to the clapper.
 const points=[]
 const shape=[[0,-.91],[.18,-.896],[.21,-.687],[.394,-.61],[.548,-.426],
   [.578,-.182],[.637,.165],[.815,.414],[.815,.513],[-.815,.513],
   [-.815,.414],[-.637,.165],[-.578,-.182],[-.548,-.426],[-.394,-.61],
   [-.21,-.687],[-.18,-.896],[0,-.91]]
 for(let j=1;j<shape.length;j++){
   const [x,y]=shape[j-1],[a,b]=shape[j],m=max(1,Math.round(hypot(a-x,b-y)*9))
   for(let i=0;i<m;i++)points.push([mix(x,a,i/m),mix(y,b,i/m)])
 }
 const remaining=count-points.length
 for(let i=0;i<remaining;i++)points.push([.18*cos(i*PI/remaining),.587+.197*sin(i*PI/remaining)])
 return points
}
export function fireflies(g){
 const w=g.world,sphere=new T.Sphere()
 const patches=camps.map(([x,z])=>({home:{x,z},x,y:0,z,flies:null,kind:'firefly',reach:1.87,started:-100,photoName:null}))
 let lanterns=null,pattern=null,last=null,ritual=null,specimen=null
 function answer(x,z){
   if(!lanterns||g.menu||!g.player||distance({x,z},g.player)>.84)return
   const eye=g.camera.position
   let pick=null,score=99
   for(const n of patches){
     if(!n.flies?.length||!n.active||g.time-n.started<10.4)continue
     const d=hypot(x-n.x,z-n.z)
     if(d>17.2||d>score||abs(n.y-g.player.y)>6)continue
     // A real clearing on the camera side of the wall.
     if(w.boom?.(eye.x,eye.y,eye.z,n.x,n.y,n.z,.071)<hypot(eye.x-n.x,eye.y-n.y,eye.z-n.z)-.51)continue
     pick=n;score=d
   }
   if(!pick)return
   const n=ritual=pick,book=g.north?.ink
   if(!pattern||book?.latest!==last){
      const ink=book?.sample?.(count)||[]
      last=book?.latest
      pattern=ink.length===count?ink:bell()
   }
   n.started=g.time
   // Face the patron at the bell. Walk around it and the drawing is
   // three dimensional. It never rotates like a sign toward the camera.
   const d=distance(eye,n)
   const yaw=g.view?.yaw||g.player.yaw||0
   n.cx=d>.087?(eye.z-n.z)/d:cos(yaw)
   n.cz=d>.087?(n.x-eye.x)/d:sin(yaw)
   n.size=clamp(d*.211,1.36,2.883)
   n.rise=max(n.size+.58,1.98)
   n.title=last?.title||'A little bell'
   n.letter=!!last
   specimen=n.title
 }
 function update(dt,p,eye,frustum,visible){
   const t=g.time,night=smooth(.712,.113,g.light??1)
   const year=g.season
   const heat=year?smooth(.11,.632,year.warmth):.72
   const glow=night*heat*(1-.817*(g.weather?.rain||0))
   if(!(glow>.018)){
     if(lanterns)lanterns.points.visible=false
     for(const n of patches)n.active=false
     return
   }
   const range=g.quality===0?38:54
   let points=0
   for(const n of patches){
     n.active=false
     const dx=eye.x-n.x,dz=eye.z-n.z
     if(abs(dx)>range||abs(dz)>range)continue
     if(!n.flies)swarm(w,n)
     if(!n.flies.length)continue
     const d=hypot(dx,dz,eye.y-n.y)
     if(d>=range)continue
     n.active=true
     sphere.center.set(n.x,n.y,n.z);sphere.radius=7.42
     if(!frustum.intersectsSphere(sphere))continue
     const alpha=glow*smooth(range,range*.67,d)
     if(alpha<.017)continue
     const age=t-n.started,remember=n===ritual&&age<9.71
     const lift=remember?smooth(.14,2.518,age)*smooth(9.46,7.127,age):0
     n.y=n.base+mix(1.317,n.rise||1.317,lift)
     n.photoName=lift>.64?n.title:null
     if(remember&&n.letter&&alpha>.193&&age>2.642&&age<7.8&&distance(n,p)<14.3&&!g.menu&&
        g.profile?.stamps&&!g.profile.stamps['trail.starlight']){
       sphere.center.y=n.y
       const seen=frustum.containsPoint?.(sphere.center)!==false&&
         !(w.boom?.(eye.x,eye.y,eye.z,n.x,n.y,n.z,.057)<sphere.center.distanceTo(eye)-.39)
       if(seen)g.award?.('wild',36,0,'Night school','trail.starlight')
     }
     if(alpha>.17)visible.push(n)
     lanterns??=lamps(g)
     const gust=g.weather?.gust||0
     for(const f of n.flies){
       if(points===limit)break
       const j=f.j,u=t*f.hz+f.phase
       let x=f.x+.71*sin(u)+.38*sin(u*.74)+gust*.37,
           y=f.y+.25*sin(u*1.34)+.107*cos(t*2.81+f.phase),
           z=f.z+.73*cos(u*.72)+.41*sin(f.phase+t*1.12)
       const d2=(p.x-x)**2+(p.z-z)**2
       f.wake=clamp((f.wake-dt*.416)+dt*5.14*(1-smooth(.72,4.66,d2)))
       y+=f.wake*(.418+.527*f.delay)
       const drift=f.wake*.29/max(1,Math.sqrt(d2))
       x+=drift*(x-p.x)
       z+=drift*(z-p.z)
       const wave=.5+.5*sin(t*(2.19+f.shift)+f.phase)
       const pulse=smooth(.702,.992,wave)
       let light=.022+.984*pulse*pulse+.283*f.wake
       if(remember){
         const offset=age-.43*f.delay-.42*j/count
         const join=smooth(0,1.65+f.shift,offset)*smooth(8.367,6.184,offset)
         const [a,b]=pattern[j]
         const X=n.x+n.cx*a*n.size,Z=n.z+n.cz*a*n.size
         const sail=sin(PI*join)*f.tilt
         let X1=X+.047*sin(u*2.1)+.117*f.tilt*n.cz,Z1=Z+.064*cos(u*2)+.117*f.tilt*n.cx
         x=mix(x,X1,join)+n.cx*.793*sail
         z=mix(z,Z1,join)+n.cz*.793*sail
         y=mix(y,n.base+n.rise-b*n.size+.051*sin(t*2.17+f.phase),join)+.46*sin(PI*join)
         const chord=sin(t*3-j*.22)*.5+.5
         light=mix(light,.775+chord*.31,join)+.41*smooth(.096,.0,abs(offset-.37))
       }
       const intensity=light*alpha
       if(intensity<=.052)continue
       lanterns.pos.setXYZ(points,x,y,z)
       lanterns.dim.setXYZ(points++,intensity,f.radius*(.884+.226*light),f.tint)
     }
   }
   if(lanterns)lanterns.flush(points)
 }
 return {patches,answer,update,get title(){return specimen},get current(){return ritual},
   get mesh(){return lanterns?.points}}
}
