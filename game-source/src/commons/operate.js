// Local actions that leave the other streets, games and dialogue running.
import {vibrate} from './mobile.js'
import * as T from '../vendor/three.module.js'
const {PI,sin,cos,max,min,abs,floor}=Math
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
function vapour(ctx){
 const {g,steam=[],ink:{U}}=ctx
 const points=new Float32Array(4*(steam.length*8+49))
 const seeds=new T.InstancedBufferAttribute(points,4).setUsage(T.DynamicDrawUsage)
 const plane=new T.PlaneGeometry()
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',plane.attributes.position)
 geo.setAttribute('seed',seeds)
 geo.setIndex(plane.index)
 const mat=new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,
   vertexShader:`
    uniform float studioTime,bright;
    attribute vec4 seed;
    varying vec2 uvp;
    varying vec4 colour;
    void main(){
      vec3 p=seed.xyz;
      vec2 shape;
      float k=seed.w;
      if(k<0.){
        float a=fract(-k+studioTime*.689);
        p.x+=.061*a+.022*sin(k*8.+a*5.);
        p.y+=a*.401;
        p.z+=.027*cos(a*4.+k*5.);
        shape=vec2(.061+.148*a,.067+.208*a);
        colour=vec4(vec3(1.,.958,.903),(.42-.35*a)*smoothstep(0.,.12,a));
      }else{
        float t=fract(k+studioTime*2.821);
        float phi=k*15.16;
        p.y+=1.382-.728*t*t;
        p.x+=(.024+.28*t)*cos(phi);
        p.z+=(.025+.165*t)*sin(phi);
        shape=vec2(.019,.023+.043*t);
        colour=vec4(.42,.886,1.,.842-.25*t);
      }
      vec4 mv=viewMatrix*vec4(p,1.);
      mv.xy+=position.xy*shape;
      gl_Position=projectionMatrix*mv;
      uvp=position.xy*2.;
      colour.rgb*=.21+.79*bright;
    }`,
    fragmentShader:`
      varying vec2 uvp;
      varying vec4 colour;
      void main(){
        float r=dot(uvp,uvp);
        if(r>1.)discard;
        gl_FragColor=vec4(colour.rgb,colour.a*(1.-r));
        #include <colorspace_fragment>
      }`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.name='A hot cup and a little rain';mesh.frustumCulled=false
 mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.renderOrder=10
 g.scene.add(mesh)
 return function update(){
   const eye=g.camera.position
   let n=0
   for(const [x,y,z] of steam)if((eye.x-x)**2+(eye.z-z)**2<243){
    for(let i=0;i<8;i++)seeds.setXYZW(n++,x,y,z,-(i*.125+abs(.016*x+.042*z)+.33))
   }
   const {x,y,z,w}=U.water.value,t=g.time-w
   if(t>.516&&t<2.066){
    const maxDrop=floor(49*min(1,6*(t-.516),6*(2.066-t)))
    for(let i=0;i<maxDrop;i++)seeds.setXYZW(n++,x,y,z,i*.618034)
   }
   mesh.visible=n>0
   if(n){
    seeds.clearUpdateRanges();seeds.addUpdateRange(0,4*n);seeds.needsUpdate=true;geo.instanceCount=n
   }
 }
}
// A survivor of the old exchange. Campus information and important calls.
const line=[
 ['First bike went out in ’73. Still due back Wednesday.','first','bell'],
 ['The Dean’s on line two.','clover','honk'],
 ['Wind at North Light? Hold onto both your hats.','lightShare','gull'],
 ['Sorry, I’ve put you through to the pond.','stone','duck'],
 ['We tried going car-free in ’96. We’ll see how it goes.','sprint','bell'],
 ['Did you hear that? That’s your cue.','gig','guitar'],
 ['The first ferry leaves with or without your lunch.','liner','ship'],
 ['Bellwether exchange, 1958. Please hold for the future.','bellboard','ring'],
 ['For apples, take a left at most of the trees.','apple','rustle'],
 ['Someone’s on the other line. Sounds like a loon.','owlWatch','loon']
]
function stamp(s){return 'commons.'+s.id}
export function promenade(ctx){
 const {g,stations,ink:{U}}=ctx
 const vapours=vapour(ctx),chime=vibrate(ctx)
 const actions=stations.filter(s=>['garden','cafe','market','phone'].includes(s.kind))
 const flowers=stations.filter(s=>s.kind==='garden')
 let active=null,spoken=null,callAt=-23
 const roots=U.roots.value
 for(const s of flowers){
  roots[2*s.bed]=s.y+.55
  roots[2*s.bed+1]=g.profile?.stamps?.[stamp(s)]?1:0
 }
 function gesture(what,time){
  const p=g.player
  p.gesture=what;p.gestureEnd=g.time+time
 }
 function nearestBed(s){
   let target,nearest=Infinity
   for(const flower of flowers){
     const d=(s.x-flower.x)**2+(s.z-flower.z)**2
     if(d<nearest){nearest=d;target=flower}
   }
   return target
 }
 function call(s){
   if(g.time-callAt<.83)return
   callAt=g.time
   const r=g.profile.records,i=(r['commons.line']||0)%line.length
   r['commons.line']=i+1
   const [says,to,tone]=line[i]
   const place=g.world.spots.find(p=>p.id===to)
   spoken={says,place,tone,at:g.time,s}
   gesture('phone',1.66);g.sound('ring',s.x,s.z)
   g.award('social',5,0,'Operator, please','commons.dial')
   g.save()
 }
 function water(s){
  if(active)return
  active={station:s,at:g.time,watered:!!g.profile?.stamps?.[stamp(s)]}
  U.water.value.set(s.x,s.y,s.z,g.time)
  gesture('garden',2.331)
  g.sound('chink',s.x,s.z,.51)
 }
 function offer(){
   const p=g.player
   if(g.activity||p.mode!=='foot'||!p.grounded||active||p.airborneRoof||p.gliding)return
   if(g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z))return
   for(const s of actions){
    const {x,z,kind,id}=s
    const dist=(p.x-x)**2+(p.z-z)**2
    if(dist>8.49)continue
    const o={id:'commons-'+id,x,z,y:s.y+1.163,r:2.41,priority:9}
    let label,icon,run
    if(kind==='phone'){
      label='Dial campus';icon='call';run=()=>call(s)
      o.y=s.y+1.45;o.priority=13
      // The handset is mounted on a solid post. Mark the front face.
      o.x+=.32*sin(s.yaw);o.z-=.32*cos(s.yaw)
      if(g.friends?.available?.()){
        o.secondary={label:'Contacts',icon:'talk',run:()=>g.friends.dial(s)}
      }else if(spoken?.place&&g.time-callAt<12){
        o.secondary={label:spoken.place.name,icon:'map',run:()=>g.navigate(spoken.place)}
      }
    }else if(kind==='garden'){
      const watered=g.profile?.stamps?.[stamp(s)]
      label=watered?'Sprinkle':'Water flowers';icon='leaf';run=()=>water(s)
      o.r=2.07;o.priority=watered?4:8
    }else{
      const menu=g.pantry?.sidewalk?.(s,nearestBed(s))
      if(!menu)continue
      const [primary,secondary]=menu
      ;({label,icon,run}=primary)
      o.item=primary.item
      o.secondary=secondary
      o.r=kind==='market'?2.54:1.93
      o.priority=kind==='market'?13:9
    }
    g.offer({...o,label,icon,run})
   }
 }
 function update(){
   vapours();chime()
   if(spoken){
    const {says,tone,s}=spoken
    if(!spoken.said&&g.time-spoken.at>.38){
      spoken.said=true
      g.bark(says,s.x,s.y+2.11,s.z)
    }
    if(!spoken.played&&g.time-spoken.at>1.23){
      spoken.played=true
      g.sound(tone,s.x,s.z,.82)
    }
   }
   if(!active)return
   const t=g.time-active.at,s=active.station
   if(!active.pouring&&t>.53){
     active.pouring=true
     g.sound('pour',s.x,s.z,.89)
   }
   const k=2*s.bed+1
   const growth=smooth((t-.7)*.84)
   roots[k]=(active.watered?1:growth)+.037*sin(t*12.7)*(1.-smooth((t-1.23)*.85))
   if(!active.wet&&t>1.95){
     active.wet=true
     g.fx('stars',s.x,s.y+.785,s.z)
     const records=g.profile.records
     const firstWater=records['pantry.gardener']!==g.day
     records['pantry.gardener']=g.day
     const first=g.award('wild',5,0,s.name,stamp(s))
     if(!first)g.save?.()
     if(firstWater)g.notice?.('Garden club · snack at the sidewalk cafés',3.15)
     if(first){
      const done=flowers.filter(a=>g.profile.stamps[stamp(a)]).length
      if(done%5===0||done===flowers.length)g.award('wild',6,0,'Garden club · '+done+' beds','commons.bedset.'+done)
     }else g.sound('rustle',s.x,s.z)
   }
   if(t>=2.62){roots[k]=1;active=null}
 }
 return {offer,update}
}
