// A pink-grey shelf of Canadian Shield rock, glaciated flanks, wet
// magnetite seams and sulphur lichen. The north stacks break the water.
import * as T from '../vendor/three.module.js'
import {highlands} from '../shield/highlands.js'
import {coast} from './coast.js'
import {colonies} from './castor.js'
import {polar,radius} from '../shore.js'
import {Batch,nearby,vertexIO,fragmentIO,finish} from './light.js'
import {random} from './leafprint.js'
import {builder} from './arbor.js'
const {sin,cos,sqrt,min,max,abs,hypot,PI,floor}=Math
const tau=2*PI
const V=(x,y,z)=>new T.Vector3(x,y,z)
function stoneMesh(seed){
  const r=random(seed),out=builder(),rings=[],N=9
  const shape=Array.from({length:N},(_,i)=>({angle:(i+(r()-.5)*.42)/N*tau,extent:.81+r()*.23,top:r()*.16-.12}))
  for(const [y,length,dx,dz] of [[-.88,.52,-.08,-.11],[-.21,.97,-.05,0],[.30,1,.04,0],[.79,.84,.04,.031],[.98,.61,.09,.04]]){
    const ring=[]
    for(let i=0;i<N;i++){
      const p=shape[i],d=p.extent*length
      const x=d*cos(p.angle)+dx+(r()-.5)*.058
      const z=d*sin(p.angle)+dz+(r()-.5)*.058
      ring.push(V(x,y+p.top+.06*x+z*.126,z))
    }
    rings.push(ring)
  }
  function triangle(a,b,c){
    const i=out.count(),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    for(const p of [a,b,c]){
      const u=p.clone().normalize()
      u.y*=1.1
      const N=n.clone().lerp(u,.39).normalize()
      out.pt(p,N,0,0,0,0,.7+r()*.3,0)
    }
    out.indices.push(i,i+1,i+2)
  }
  for(let i=0;i<N;i++){
    const j=(i+1)%N
    for(let k=0;k<rings.length-1;k++){
      const a=rings[k][i],b=rings[k+1][i],c=rings[k+1][j],d=rings[k][j]
      triangle(a,b,c);triangle(a,c,d)
    }
    triangle(rings[4][i],V(.18,.93,.04),rings[4][j])
  }
  return out.finish()
}
function mineral(){
  const width=256,data=new Uint8Array(width*width*4)
  const r=random(411)
  for(let i=0;i<data.length;i+=4){
    data[i]=r()*255
    data[i+1]=r()*255
    data[i+2]=r()*255
    data[i+3]=255
  }
  const tex=new T.DataTexture(data,width,width,T.RGBAFormat)
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}
const vert=vertexIO+`
  varying vec3 rockN;
  void main(){
    #ifdef SKERRY
      worldPt=position;
      rockN=normal;
      paint=vec4(color,1.);
      signal=vec4(traits.xyz,1.);
    #else
    vec2 aspect=vec2(1.,max(.42,tint.w));
    mat2 turn=mat2(branch.x,branch.y,-branch.y,branch.x);
    vec3 p=position;
    p.xz=turn*(p.xz*aspect);
    p.y=p.y*sprout.w+dot(p.xz,branch.zw);
    worldPt=p+sprout.xyz;
    float r=max(.012,length(branch.xy));
    vec3 n=normal;
    n.xz=turn*(normal.xz/aspect)/r;
    n.y*=r/max(.07,sprout.w);
    n.xz-=branch.zw*n.y;
    rockN=normalize(n);
    paint=tint;
    signal=vec4(traits.z,position.y,traits.w,1.);
    #endif
    vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`
const frag=fragmentIO+`
  varying vec3 rockN;
  #ifdef SKERRY
    uniform vec3 rootCollar;
  #endif
  void main(){
    vec3 n=normalize(rockN);
    vec2 p=worldPt.xz+vec2(.49,.86)*worldPt.y;
    vec3 fleck=texture2D(atlas,p*.246).rgb;
    vec3 joint=texture2D(atlas,p*.023).rgb;
    vec3 blur=texture2D(atlas,p*.0049).rgb;
    vec3 view=normalize(cameraPosition-worldPt);
    float grazing=1.-max(0.,dot(n,view));
    float mass=signal.z;
    float x=worldPt.x;
    float z=worldPt.z;
    float y=worldPt.y;
    // Rose feldspar in rough folded ribbons with small, bright seams of
    // quartz. World-space coordinates tie neighbouring stones together.
    float seam=.93*y+.149*x-.23*z+.092*blur.r+.043*joint.b+.011*fleck.g;
    float phase=3.42*seam-.58*sin(x*.39+z*.61);
    float shortWave=sin(seam*35.);
    float edge=min(.41,fwidth(phase));
    float detail=1.-smoothstep(.081,.361,edge);
    float strata=sin(phase*2.)*.083+detail*(sin(seam*16.)*.056+shortWave*.028);
    float crack=1.-smoothstep(.017,.072+edge,abs(sin(phase*1.68)));
    float intrusion=sin(seam*1.874-.7*y+.239*x+.301*z+blur.r*.27+.397*sin(.77*x-.29*z));
    float quartz=(1.-smoothstep(.012,.067+edge*.32,abs(intrusion)))*(1.-edge*2.04);
    float water=1.-smoothstep(.064,.377,y+.146*joint.b+.051*fleck.b-.092*blur.r);
    float salt=1.-smoothstep(.028,.079,abs(y-.252+.079*joint.b-.065*blur.r));
    float mica=.19*smoothstep(.7,.92,fleck.r)+.36*smoothstep(.78,.94,fleck.b);
    float grit=.568*blur.b+.297*joint.r+.135*fleck.g;
    float moss=smoothstep(.592,.714,grit)*smoothstep(.08,.76,n.y);
    float rust=smoothstep(.67,.731,grit*.43+joint.g*.51+.06*fleck.g);
    vec3 stone=paint.rgb*(.48+.57*joint.g+.308*fleck.b+strata*(.76+mass));
    stone*=1.-(.131+.227*mass)*crack*detail;
    stone+=vec3(.31,.26,.21)*mica;
    vec3 vein=vec3(.59,.515,.455)*(.38+.672*blur.b+.324*fleck.r);
    stone=mix(stone,vein,quartz*(.21+mass*.64));
    vec3 lichen=mix(vec3(.075,.127,.113),vec3(.34,.401,.298),joint.g);
    lichen+=vec3(.21,.114,.033)*fleck.r;
    lichen=mix(lichen,vec3(.743,.32,.027)*(.54+.79*fleck.b),rust);
    stone=mix(stone,lichen,(moss+rust*(1.-moss))*(1.-water)*(.55+.41*mass));
    stone*=1.+.081*salt;
    float snow=groveYear.y*smoothstep(.18,.72,n.y+.54*grit-.34);
    stone=mix(stone,vec3(.823,.871,.911)*(.764+.349*joint.g),snow*(1.-water));
    float spec=pow(max(0.,dot(reflect(-sun,n),view)),21.);
    vec3 sky=mix(vec3(.083,.126,.184),vec3(.503,.593,.716),daylight);
    vec3 diff=glow*(.84+.17*signal.x)*daylight*(1.-cloud*.73);
    vec3 colour=stone*mix(1.,.447,water);
    float ao=clamp(.55+signal.y*.55,.178,1.);
    #ifdef SKERRY
      vec2 root=worldPt.xz-rootCollar.xz;
      float base=length(root);
      ao*=.39+.61*smoothstep(.07,.966,base);
      // The crown marks the bare stone with a loose patch of dappled shade.
      vec2 tip=root-vec2(.67,2.55)+sun.xz*max(0.,rootCollar.y+4.73-worldPt.y)/max(sun.y,.236);
      float pool=smoothstep(1.12,2.71,length(tip*vec2(.897,.653))+.61*blur.r);
      ao*=1.-(1.-pool)*daylight*(1.-cloud)*(.57-.25*joint.g);
    #endif
    colour*=sky*(.73+.418*n.y)+diff*max(0.,dot(n,sun));
    colour*=ao;
    colour+=diff*spec*(.063+.681*water);
    colour+=vec3(.131,.241,.37)*daylight*water*(.17+.68*grazing*grazing);
    gl_FragColor=vec4(colour,1.);
    `+finish+`
  }
`

const palette=[0x6d6b72,0x7b6962,0x5a616b,0x68646a,0x806b5f,0x959392,0x786d68,0x494756,0x606771].map(c=>new T.Color(c))
function place(w){
  const r=random(33703052),stones=[]
  if(!w.shore||w.groveOnly)return stones
  const land=w.land??w.height
  // Parameter angles follow arc length on the island's folded coast.
  // Pick stacks by geographic bearing on the outermost shore, then
  // recover the closest arc and use its real outward normal.
  const shoreArc=[]
  for(let i=0;i<2048;i++){
    const arc=tau*i/2048
    const [x,z]=polar(arc)
    if(z< -102)shoreArc.push({arc,x,z})
  }
  const burrows=colonies.map(deg=>polar(deg*PI/180))
  function free(x,z,r){
    if(z< -480+r&&x>15-r&&x<119+r)return false
    for(const [a,b] of burrows)if((x-a)**2+(z-b)**2<(r+14)**2)return false
    if(w.skerries?.some(t=>(x-t.x)**2+(z-t.z)**2<(r+t.R+1.81)**2))return false
    return true
  }
  function headland(deg){
    const a=deg*PI/180,d=radius(a)
    const x=d*cos(a),z=d*sin(a)
    let arc=0,best=Infinity
    for(const site of shoreArc){
      const cost=(x-site.x)**2+(z-site.z)**2
      if(cost>=best||!free(site.x,site.z,9.4))continue
      best=cost;arc=site.arc
    }
    return arc
  }
  const farSpot=(x,z,b)=>!(w.spots||[]).some(t=>(t.x-x)**2+(t.z-z)**2<(b+4.4)**2)
  function put(x,z,r0,h,depth=.78,start=null,wall=false){
    if(wall&&!free(x,z,r0))return false
    if(w.path(x,z)<r0+1.8||w.indoor(x,z)||w.insideDock?.(x,z))return false
    const y=start??land(x,z)
    if(y< -h*.92)return false
    const sx=wall?0:(land(x+r0,z)-land(x-r0,z))*.5/r0
    const sz=wall?0:(land(x,z+r0)-land(x,z-r0))*.5/r0
    const a=r()*tau
    const t={x,y,z,radius:r0,h,depth,sx,sz,ax:cos(a)*r0,az:sin(a)*r0,wall,
      shade:palette[floor(r()*palette.length)]}
    if(!wall){
      // Never straddle a cliff or the cut side of a glider skerry.
      if(sx*sx+sz*sz>.793)return false
      if(w.skerries?.some(t=>(x-t.x)**2+(z-t.z)**2<(r0+t.R+.85)**2))return false
      const dx=t.ax,dz=t.az
      if(abs(land(x+dx,z+dz)-y-dx*sx-dz*sz)>.165||
         abs(land(x-dx,z-dz)-y+dx*sx+dz*sz)>.165)return false
    }
    stones.push(t)
    return true
  }
  // Low, broken shelves at the exposed northern edge. Southern
  // beaches and boat launches are deliberately left clear.
  for(let n=0;n<512;n++){
    const a=shoreArc[floor((n+r())*shoreArc.length/512)].arc
    if(r()>.67+.22*sin(a*12))continue
    const [x,z]=polar(a,r()*6.4-.41)
    if(!farSpot(x,z,4)||!free(x,z,4))continue
    const rr=.31+r()**2*1.61
    put(x,z,rr,.086+r()*.235,.51+r()*.41)
    for(let i=0;i<4;i++){
      const b=r()*tau,v=.31+r()*.76
      put(x+cos(b)*(rr+v),z+sin(b)*(rr+v),.135+.68*r(),.056+r()*.167,.53+.42*r())
    }
  }
  // The northern teeth stand on the seaward side of the old light.
  // Leave a water channel outside each group for round-island paddlers.
  for(const degrees of [-144.6,-130.1,-118.2,-101.7,-94.8,-90.9,-71.8,-55.4]){
    const a=headland(degrees)
    const [x,z]=polar(a,-5-r()*5)
    if(w.shore(x,z)>-.5||!farSpot(x,z,9.7))continue
    const stacks=degrees> -97&&degrees< -70?5:3
    for(let n=0;n<stacks;n++){
      const b=n*2.401+a,v=n===0?0:3.1+r()*2.55
      const cx=x+cos(b)*v,cz=z+sin(b)*v
      const radius=n===0?2.86+r()*.48:1.32+r()*1.28
      const h=n===0?2.23+r()*1.9:1.21+r()*1.08
      if(w.shore(cx,cz)>-.37)continue
      if(put(cx,cz,radius,h,.88,-.56,true)){
        // Maintain the open channel used by the round-island paddlers.
        let edge=0
        for(let j=0;j<16;j++){
          const a=tau*j/16
          edge=min(edge,w.shore(cx+cos(a)*radius,cz+sin(a)*radius))
        }
        if(edge< -15.35){stones.pop();continue}
        w.disc?.(cx,cz,radius*.79,-5,h-.46,'stack')
      }
    }
  }
  // Exposed rock faces in northern woods, and a few polished stones in
  // the curving, shaded verges. Always flush enough to ride straight over.
  for(let i=0;i<1170;i++){
    const x=r()*1090-553,z=r()*628-558
    if(w.shore(x,z)<6||w.path(x,z)<2||!w.plantable?.(x,z,1.25))continue
    const slope=hypot(land(x+1.5,z)-land(x-1.5,z),land(x,z+1.5)-land(x,z-1.5))/3
    if(slope<.165&&r()>.13)continue
    let h=.13+r()*.13,radius=.37+r()*(slope>.17?1.38:.65)
    if(slope>.58)radius=min(radius,.81)
    put(x,z,radius,h,.79)
    if(slope>.19){
      const a=r()*tau
      put(x+cos(a)*radius,z+sin(a)*radius,radius*.51,h*.7,.69)
    }
  }
  return stones
}
export function granite(g,U,leaves){
  const stones=place(g.world)
  const mat=new T.ShaderMaterial({
    uniforms:{...U,atlas:{value:mineral()}},
    vertexShader:vert,fragmentShader:frag,
    fog:true,side:T.FrontSide
  })
  if(g.world.shield?.faces)g.shield=highlands(g,mat.uniforms,leaves)
  const stone=new Batch(g,stoneMesh(8012),mat,512,null,'Shield • granite')
  const banks=coast(g,mat,stones)
  const sphere=new T.Sphere()
  const range=(t,q)=>t.outcrop?0:t.wall?470:(q===0?52:92)*min(1.75,t.radius*1.18+.22)
  const candidates=nearby(stones,range)
  function update(frustum){
    const eye=g.camera.position
    const q=g.quality??1
    for(const r of candidates(eye,q)){
      const dx=eye.x-r.x,dy=eye.y-r.y,dz=eye.z-r.z
      const d2=dx*dx+dz*dz+dy*dy
      const limit=range(r,q)
      if(d2>limit*limit)continue
      sphere.center.set(r.x,r.y+r.h*.4,r.z)
      sphere.radius=r.radius+r.h
      if(!frustum.intersectsSphere(sphere))continue
      const f=clamp((limit*limit-d2)*2.5/(limit*limit))
      const c=r.shade
      stone.write(r.x,r.y,r.z,r.h*f,c.r,c.g,c.b,r.depth,r.ax*f,r.az*f,r.sx,r.sz)
    }
    stone.apply();banks.update(frustum)
  }
  return {stones,update,banks}
}
const clamp=x=>min(1,max(0,x))
