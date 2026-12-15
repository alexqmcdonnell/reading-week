// Bent, layered tongues over actual split cedar. One little fire follows
// the club between rings. No scene light, full-screen effect or flipbook.
import * as T from '../vendor/three.module.js'
import {put,sin,cos,tau,smooth,clip} from '../fieldwork/art.js'
import {random} from '../actors/sculpt.js'

function smoke(){
 const n=64,raw=new Uint8Array(n*n),pixels=new Uint8Array(n*n*4),rand=random(5387)
 for(let i=0;i<n*n;i++)raw[i]=rand()*256
 // A coarse and a fine octave in one fetch, tiled both ways.
 for(let x=0;x<n;x++)for(let y=0;y<n;y++){
   const k=(x+y*n)*4
   for(let i=0;i<3;i++){
     let r=1<<i,sum=0,t=0
     for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
       const w=(r+1-Math.abs(dx))*(r+1-Math.abs(dy))
       sum+=raw[((x+dx)&63)+((y+dy)&63)*n]*w;t+=w
     }
     pixels[k+i]=clip((sum/t-127)*r*1.8+127,0,255)
   }
   pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function hearth(g){
 const source={value:new T.Vector4(0,0,0,0)}
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 // Give the three club members, their instruments, logs and the food a
 // shared warm key. Hidden surfaces still take a little bounced light.
 mat.customProgramCacheKey=()=> 'hickory1'
 mat.onBeforeCompile=s=>{
   s.uniforms.hearth=source
   s.vertexShader='uniform vec4 hearth; varying vec3 emberRay;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     emberRay=hearth.xyz-(modelMatrix*vec4(transformed,1.)).xyz;
   `)
   s.fragmentShader='uniform vec4 hearth; varying vec3 emberRay;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float d2=dot(emberRay,emberRay);
     float whisky=hearth.w/(1.22+.69*d2);
     float nl=dot(normal,(mat3(viewMatrix)*emberRay)*inversesqrt(.0001+d2));
     float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     float coverage=.196+1.37*max(0.,.15+.85*nl);
     vec3 heating=whisky*vec3(1.91,.674,.215);
     outgoingLight+=heating*diffuseColor.rgb*coverage;
     outgoingLight+=heating*(.002+.037*max(0.,nl)+.108*rim*rim*rim);
     outgoingLight+=diffuseColor.rgb*vec3(.13,.14,.19)*min(1.,whisky*3.4);
     #include <opaque_fragment>
   `)
 }
 let show=null,here=null,lastTap=-12,spit=-12
 function before(site,level){
   here=site
   const t=g.time,hit=g.bellTap
   if(hit&&hit.time>lastTap){
     lastTap=hit.time
     if(level>.16&&(hit.x-site.x)**2+(hit.z-site.z)**2<100)spit=t
   }
   const breath=1+.086*sin(t*8.72)+.063*cos(t*13.57)+.025*sin(t*25.136)+.133*sin(t*2.83)+.22*smooth(1-(t-spit))
   source.value.set(site.x+.077*sin(t*8.73),site.y+.557+breath*.061,site.z+.049*cos(t*4.3),level*breath)
 }
 function light(x,y,z,out){
   const f=source.value
   if(!f.w)return
   const d2=(x-f.x)**2+(y+.83-f.y)**2+(z-f.z)**2
   if(d2>46)return
   const q=clip((1-smooth((d2-5)/41))*f.w)
   if(q>out.amount){out.amount=q;out.x=f.x;out.y=f.y;out.z=f.z}
 }
 function kick(){spit=g.time}
 function update(on,local){
   if(!on){
     if(show)show.root.visible=false
     return
   }
   show??=build(g,source)
   const {root,U,glow}=show
   root.visible=true
   if(root.parent!==here.base){
     here.base.add(root)
     glow.install(here)
   }
   U.tick.value=g.time
   U.wind.value=g.weather.wind
   U.since.value=g.time-spit
   U.alive.value=local
 }
 return {mat,light,before,update,kick}
}

function build(g,source){
 const root=new T.Group()
 root.name='Summer carried all the way through winter'
 const U={tick:{value:0},wind:{value:0},grain:{value:smoke()},since:{value:0},hearth:source,alive:{value:1}}
 const rand=random(433)
 function blend(geo,n,v,f,extra={}){
   const mat=new T.ShaderMaterial({uniforms:U,
    transparent:true,depthWrite:false,
    vertexShader:'uniform float tick,wind,since,alive;uniform vec4 hearth;\n'+v,
    fragmentShader:'uniform float tick,wind,since,alive;uniform vec4 hearth;uniform sampler2D grain;\n'+f,...extra})
   const m=put(root,geo,mat);m.name=n
   m.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),5)
   return m
 }
 function tongues(){
   // Meshed in three dimensions, so even a glider right overhead sees the bed.
   const N=11,H=14,R=8,pos=[],info=[],uv=[],idx=[]
   for(let i=0;i<N;i++){
     const a=i*2.399,r=i<4?.095:.206+.123*rand(),x=r*cos(a),z=r*sin(a),phase=rand()*tau
     const scale=i===0?1:i<4?.84:.53+.29*rand(),w=i===0?.221:.089+rand()*.069
     for(let j=0;j<=H;j++){
       const t=j/H
       for(let k=0;k<=R;k++){
         const b=k*tau/R,id=pos.length/3
         pos.push(cos(b),t,sin(b));uv.push(k/R,t)
         info.push(x,z,w,scale+.024*phase)
         if(j&&k)idx.push(id-R-2,id-1,id,id-R-2,id,id-R-1)
       }
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setAttribute('param',new T.Float32BufferAttribute(info,4))
   geo.setIndex(idx)
   const m=blend(geo,'Cedar heart',`
    attribute vec4 param;
    varying vec3 flame;
    varying float seed;
    void main(){
      float h=position.y;
      seed=67.*param.x+28.*param.y;
      float u=tick*5.16-seed;
      float wave=sin(u-7.3*h);
      float live=.48+.52*alive;
      float H=live*param.w*(.669+.088*sin(.5*u+.2*tick)+.093*sin(1.39*u)+.066*wave);
      float pinch=(1.-h)*(.93+.45*sin(5.*h)+.17*wave+.11*sin(17.*h-1.72*u));
      vec2 pull=h*vec2(.113*sin(tick*4.6-5.*h)+wind*h*.31,.063*cos(tick*2.73-5.31*h));
      vec2 bend=vec2(wave,.77*cos(u*.87-7.97*h))*h*.116+h*vec2(cos(seed),sin(seed))*.047;
      vec2 xz=param.xy*(1.-.51*h)+position.xz*pinch*param.z+pull+bend;
      flame=vec3(xz,h);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(xz.x,.119+H*h,xz.y,1.);
    }`,`
    varying vec3 flame;
    varying float seed;
    void main(){
      float y=flame.z;
      vec2 uv=flame.xy*vec2(.59,-.32)+vec2(.184,-.584)*y;
      vec3 n=texture2D(grain,uv+vec2(seed*.31+.043*tick,.637*tick)).rgb-.5;
      float k=y+.31*length(flame.xy)-.047+.2*n.z+.097*n.y+.052*n.x;
      vec3 hot=mix(vec3(1.,.842,.254),vec3(1.,.311,.027),smoothstep(.076,.523,k));
      hot=mix(hot,vec3(1.,.041,.003),smoothstep(.418,.826,k));
      float boost=1.-smoothstep(.48,.993,k);
      gl_FragColor=vec4(hot,alive*max(0.,.836*boost+.11*(1.-k)));
      #include <colorspace_fragment>
    }`)
   m.renderOrder=5
 }
 function flecks(){
   const plane=new T.PlaneGeometry()
   const geo=new T.InstancedBufferGeometry()
   geo.setAttribute('position',plane.attributes.position);geo.setIndex(plane.index)
   const count=74,seed=[]
   geo.instanceCount=count
   for(let i=0;i<count;i++)seed.push(i,rand(),rand(),rand())
   geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),4))
   const m=blend(geo,'Sparks among the smoke',`
     attribute vec4 seed;
     varying vec2 offset;
     varying vec4 tint;
     varying float mist;
     void main(){
       float i=seed.x,k=seed.y,b=seed.z,c=seed.w;
       vec2 axis=vec2(sin(i*17.53),cos(i*17.53));
       float phi=fract(c+tick*(.305+.412*k));
       float a=min(phi*6.,1.)*(1.-phi*phi);
       vec3 p;
       vec2 d=position.xy*2.,size;
       mist=0.;
       if(i<2.){
         // Two soft haloes. The outer just catches the tree canopy.
         p=vec3(0.,.52,0.);
         size=i<1.?vec2(.72,.85):vec2(1.88);
         tint=vec4(1.,.311,.065,i<1.?.193:.11);
       }else if(i<14.){
         mist=k+1.;
         float t=fract(k+tick*(.213+.064*c));
         float y=t*3.2;
         p=vec3(.32*y*wind+.112*sin(y*3.-tick*1.8)+.24*axis.x,.492+y,.12*cos(y*2.-tick*1.137)+.29*axis.y);
         size=vec2(.321+.578*t);
         tint=vec4(.666,.675,.74,smoothstep(.016,.336,t)*(1.-t)*.143);
       }else if(i<29.){
         // The last resin in the log. A shower on the bell.
         float t=since*(.579+.27*b)-k*.26;
         float phase=clamp(t,0.,1.);
         float y=phase*(3.5+1.93*c)-2.15*phase*phase;
         float r=(.081+phase*(.706+.49*b));
         p=vec3(axis.x*r+y*y*wind*.27,.35+y,axis.y*r+.141*sin(phase*13.+i));
         size=vec2(.015,.027)*(.55+b);
         tint=vec4(1.,.46+.39*b,.119,step(0.,t)*(1.-phase*phase));
       }else{
         float y=phi*(.954+1.9*c);
         float r=.208*axis.x+.318*phi;
         p=vec3(.243*y*wind+.246*axis.x+.184*sin(1.81*y+.955*tick+i)*y,.281+y,.253*axis.y+.128*sin(4.72*y-tick*1.14+i));
         size=vec2(.008,.015)*(.72+b);
         tint=vec4(1.,.28+.53*b,.083,a*(.616+.368*sin(i+13.*tick)));
       }
       vec4 mv=modelViewMatrix*vec4(p,1.);
       if(i>=14.)size+=vec2(max(0.,-mv.z-.2)*.00155);
       mv.xy+=d*size;
       gl_Position=projectionMatrix*mv;
       offset=d;
     }`,`
     varying vec2 offset;
     varying vec4 tint;
     varying float mist;
     void main(){
       float r=dot(offset,offset);
       if(r>1.)discard;
       float f=1.-r;
       if(mist>0.){
         vec2 uv=offset*vec2(.21,.307)+vec2(.024*tick+mist,-.122*tick);
         vec3 n=texture2D(grain,uv).rgb;
         f*=max(0.,1.36*n.z+n.y-.771);
       }else f*=f*f;
       gl_FragColor=vec4(tint.rgb,tint.a*f*alive*(mist>0.?1.:min(1.26,hearth.w+.23)));
       #include <colorspace_fragment>
     }`,{blending:T.AdditiveBlending})
   m.renderOrder=6
 }
 function carpet(){
   const geo=new T.PlaneGeometry(10,10,16,16)
   geo.rotateX(-Math.PI*.5)
   const m=blend(geo,'Warm ground',`
      varying vec2 xy;
      void main(){
        xy=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,`
      varying vec2 xy;
      void main(){
        float r=dot(xy,xy);
        float n=texture2D(grain,xy*.731).y;
        float heat=(1.-smoothstep(2.,22.,r))/(1.3+.667*r);
        // The figures and the logs cast long, soft radial shadows.
        float t=atan(xy.y,xy.x);
        float gaps=smoothstep(.84,.984,cos(5.*t-.493));
        float shadow=1.-.81*(1.-gaps)*smoothstep(2.5,3.7,r);
        gl_FragColor=vec4(1.,.276,.04,heat*hearth.w*(.476+.21*n)*shadow);
        #include <colorspace_fragment>
      }`,{blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3})
   m.renderOrder=1
   function install(site){
     const p=geo.attributes.position
     for(let i=0;i<p.count;i++)p.setY(i,site.height(p.getX(i),p.getZ(i))+.022)
     p.needsUpdate=true
   }
   return {install}
 }
 const glow=carpet()
 tongues();flecks()
 return {root,U,glow}
}
