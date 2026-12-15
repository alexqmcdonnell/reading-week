// The heels lift material from the hill. Use the same painted leaves
// and daylight as the litter, plus cut facets and soft powder on one card.
import * as T from '../vendor/three.module.js'
import {Batch,vertexIO,fragmentIO,finish} from './light.js'
import {random} from './leafprint.js'
import {smooth} from '../shore.js'
const {min,max,sin,cos,hypot,abs}=Math

const vertexShader=vertexIO+`
 void main(){
   float kind=sprout.w;
   vec2 q=position.xy*branch.x;
   float angle=branch.y;
   mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   vec4 mvPosition=viewMatrix*vec4(sprout.xyz,1.);
   float sunlit=.56;
   if(kind<2.){
     float a=branch.z,b=branch.w;
     vec3 leaf=vec3(q.x,q.y*sin(a),q.y*cos(a));
     leaf.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*leaf.xy;
     leaf.xz=spin*leaf.xz;
     mvPosition.xyz+=mat3(viewMatrix)*leaf;
     sunlit=.66+.33*cos(angle+b);
   }else mvPosition.xy+=spin*q;
   tile=uv;
   signal.x=kind;
   paint=tint;
   paint.a*=smoothstep(1.42,2.65,-mvPosition.z);
   lightRGB=mix(vec3(.064,.093,.211),vec3(.52,.614,.78),daylight)
       +glow*sunlit*daylight*(1.-.68*cloud);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
 }
`
const fragmentShader=fragmentIO+`
 void main(){
   vec4 ink=paint;
   vec2 p=tile*2.-1.;
   if(signal.x<2.){
     vec2 st=(vec2(signal.x,3.)+.026+.948*tile)*vec2(.25,.1666667);
     vec4 leaf=texture2D(atlas,st);
     ink.rgb*=.26+.74*leaf.rgb/max(.54,leaf.a);
     ink.a*=smoothstep(.19,.58,leaf.a);
   }else if(signal.x<2.5){
     // A chipped corner and a glint on the edge of a turning pebble.
     float d=max(abs(.83*p.x-.37*p.y),abs(1.21*p.y+.24*p.x));
     ink.a*=1.-smoothstep(.69,.93,d);
     ink.rgb*=.72+.46*step(.13,p.y-.32*p.x);
   }else if(signal.x<3.5){
     ink.a*=1.-smoothstep(.27,1.,dot(p,p)+.23*abs(p.y));
     ink.rgb*=1.+.21*p.y;
   }else{
     // Broken powder hangs a moment behind the sharper ice crystals.
     vec2 q=p-vec2(.31,.18);
     float edge=max(0.,max(1.-1.46*dot(p,p),.87-1.88*dot(q,q)));
     ink.a*=edge*edge*.57;
     ink.rgb*=mix(vec3(.57,.72,.98),vec3(1.29),.62+.56*p.y);
   }
   if(ink.a<.01)discard;
   gl_FragColor=vec4(ink.rgb*lightRGB,ink.a);
   `+finish+`
 }
`
const shades=values=>values.map(x=>new T.Color(x))
const fall=shades([0xf69b22,0xc64423,0xf3c136,0xff772d,0xe64e1c])
const green=shades([0x9eca42,0x5b8237,0xb1ba4b,0xffd376])
const frost=shades([0xe4f7ff,0xffffff,0x9db9de])
const shingle=shades([0x826152,0xd1b295,0xa08874,0x79635b])
const sand=shades([0xf0cf8f,0xcc9f6a,0xe8bc85])

export function spray(g,U,atlas){
  const material=new T.ShaderMaterial({
    uniforms:{...U,atlas:{value:atlas}},vertexShader,fragmentShader,
    side:T.DoubleSide,transparent:true,depthWrite:false,fog:true
  })
  material.forceSinglePass=true
  const cards=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const pool=Array.from({length:48},()=>({}))
  const trail=new Batch(g,cards,material,pool.length,null,'Loose underfoot')
  const r=random(85941),height=g.world.height
  let count=0,carry=0,lastX,lastZ

  function kick(p,s,dx,dz,distance,dt){
    const speed=smooth(2,13,s.speed),turn=s.turn
    const snow=smooth(.31,.72,g.season.winter)
    const turf=p.surface==='grass',beach=p.surface==='sand'
    const rate=((turf?2.28:3.07)+2.57*snow+.87*abs(turn))*s.weight*(.68+.46*speed)*(g.quality===0?.7:1)
    carry+=distance*rate
    while(carry>=1){
      carry--
      if(count===pool.length)continue
      const u=carry/(distance*rate)
      const t=pool[count++]
      t.age=dt*(u-1)
      // Spray fans wider from the outside edge on a carve.
      const side=r()<.5-.32*turn?1:-1
      const forward=(side===s.side?.62:.15)/hypot(1,s.grade)-distance*u
      const across=side*((side===s.side?.18:.36)+.08*(r()-.5))
      t.x=p.x+dx*forward-dz*across
      t.z=p.z+dz*forward+dx*across
      t.y=height(t.x,t.z)+.056
      const cold=r()<snow,leaf=!cold&&turf&&r()<.57+.31*g.season.autumn
      const maple=leaf&&r()<g.season.autumn
      const palette=cold?frost:leaf?(maple?fall:green):beach?sand:shingle
      t.colour=palette[Math.floor(r()*palette.length)]
      t.kind=cold?(r()<.66?3:4):leaf?(maple&&r()<.76?0:1):2
      t.size=(t.kind===4?.46:cold?.088:maple?.226:leaf?.174:.093)*(.61+.63*r())
      t.spin=r()*6.28
      t.rate=side*(6+8*r())
      const force=(.61+.45*speed)*(1-.17*turn*side)
      const out=side*(.64+1.7*r())*force,along=min(15,distance/dt)*(.073+.19*r())
      t.vx=dx*along-dz*out
      t.vz=dz*along+dx*out
      t.lift=(1.45+1.91*r())*force
      t.slope=out*s.sideGrade-along*s.grade
    }
  }

  return function update(dt=0){
    const p=g.player,s=p?.slopeMove
    const active=s?.kind==='slide'&&s.weight>.08&&!s.roll&&!s.fading&&s.grade>.25&&s.speed>1&&
      p.mode==='foot'&&p.grounded&&!g.menu
    if(active){
      if(dt>0&&lastX!==undefined){
        const x=p.x-lastX,z=p.z-lastZ,d=hypot(x,z)
        if(d>0&&d<2.8)kick(p,s,x/d,z/d,d,dt)
      }
      lastX=p.x;lastZ=p.z
    }else{
      lastX=lastZ=undefined
      carry=0
    }
    if(!count||!dt)return
    for(let i=count-1;i>=0;i--){
      const t=pool[i],a=t.age+=dt
      const leaf=t.kind<2,mist=t.kind===4
      // Drag slows the leaves and snow faster than the heavier grit.
      const run=a/(1+a*(t.kind===2?.42:1.51))
      const x=t.x+t.vx*run,z=t.z+t.vz*run
      const y=t.y+run*t.slope+a*(t.lift-a*(leaf?4.53:t.kind===2?7.8:5.37))
      const gap=y-height(x,z)
      const fade=min(1,gap*9,(.68-a)*6)
      if(fade<=0){
        pool[i]=pool[--count];pool[count]=t
        continue
      }
      const spin=t.spin+a*t.rate,c=t.colour
      const size=t.size*(mist?.55+2.95*a:1)
      trail.write(x,y,z,t.kind,c.r,c.g,c.b,fade,size,spin,1.36*sin(spin),.98*cos(spin*.79))
    }
    trail.apply()
  }
}
