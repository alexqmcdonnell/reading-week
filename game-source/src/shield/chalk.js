// Small chalked mitts show where the student climbing club tried the
// line. As you ascend, your own chalk takes over and fades in the air.
import * as T from '../vendor/three.module.js'
import {random} from '../grove/leafprint.js'
import {smooth,clamp} from '../shore.js'
const {hypot,min,max}=Math
const pitches={redwing:16,mantle:12,east:0,west:1,cirrus:-11,pencil:2}

function print(){
 const n=96
 const data=new Uint8Array(n*n*4),r=random(67986)
 const pads=[
   [-.218,.166,-.261,.363,.063],
   [-.089,.17,-.094,.487,.069],
   [.053,.175,.067,.514,.074],
   [.201,.139,.221,.421,.073],
   [.231,.005,.43,.171,.089]
 ]
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)/n*1.24-.62,y=(j+.5)/n*1.24-.6
    let q=1-hypot(x*3.52,(y+.087)*3.216)
    q=max(q,1-hypot((x-.061)*6.03,(y+.369)*10.04))
    for(const [u,v,a,b,w] of pads){
       const dx=a-u,dy=b-v
       const t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy))
       q=max(q,1-hypot(x-u-t*dx,y-v-t*dy)/w)
    }
    const off=(i+j*n)*4
    const grit=.636+.354*r()-.379*r()**4
    const gap=smooth(-.08,.11,q-(r()-.363)*.187)
    const hand=gap*(.74+.26*grit)*(.69+.31*min(1,q*3))
    data[off]=255*clamp(hand)
    data[off+1]=255*clamp(smooth(-1.43,-.317,q)*r()**5)
    data[off+2]=255*clamp(grit)
    data[off+3]=255
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat)
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

export function chalk(g){
 const hand={value:print()},sites=new Map()
 let last=0,prev=null
 function plate(f){
   const visits=Array.from({length:6},()=>new T.Vector4(0,0,0,-7))
   const a=f.edge(pitches[f.key])
   const station=new T.Vector2(a.u,a.base)
   sites.set(f.key,{visits,station})
   return {hand,visits:{value:visits},station:{value:station}}
 }
 function update(dt){
    for(const s of sites.values()){
      for(const r of s.visits){
         if(r.w>0)r.w=max(0,r.w-dt*.181)
      }
    }
    const c=g.player?.climb
    if(!c?.rock||c.out||c.t<.09||c.lip<1.84){prev=null;return}
    if(prev===c&&c.beat===last)return
    prev=c;last=c.beat
    const side=c.beat%2?-1:1
    const s=sites.get(c.f.key)
    const v=s.visits[c.beat%s.visits.length]
    const x=c.u+side*.327+c.reach*.131
    const y=g.player.y+1.654+.059*side
    v.set(x,y,side,1)
 }
 return {plate,update}
}

export const chalkMask=`
 uniform vec4 visits[6];
 uniform vec2 station;
 uniform sampler2D hand;
 // Keep a print fixed in metres. Freestanding transparent planes here
 // would float over a fracture or disappear into one of the handholds.
 vec2 palm(vec2 d,float side,float turn,float width){
    mat2 t=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    vec2 p=(t*d)*vec2(side,1.)/width+vec2(.5,.45);
    if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)return vec2(0.);
    return texture2D(hand,p).rg;
 }
 vec3 mark(vec3 rgb,vec2 pos,float width,float grit){
    float k=1.-smoothstep(.016,.099,width);
    if(k<.01)return rgb;
    float mask=0.,powder=0.;
    vec2 p=pos-station;
    if(abs(p.x)<1.23&&p.y>.4&&p.y<3.6){
      vec2 ink=palm(p-vec2(-.263,1.473),1.,.32,.408)
              +palm(p-vec2(.361,2.041),-1.,-.249,.387)
              +palm(p-vec2(-.123,2.864),1.,.113,.299);
      mask=ink.r;powder=ink.g;
    }
    for(int i=0;i<6;i++){
      vec4 visit=visits[i];
      vec2 p=pos-visit.xy;
      if(visit.w>.001&&abs(p.x)<.26&&abs(p.y)<.29){
        vec2 ink=palm(p,-visit.z,visit.z*.281,.241);
        mask=max(mask,ink.r*min(1.,visit.w*1.41));
        powder=max(powder,ink.g*visit.w);
      }
    }
    vec3 chalk=mix(vec3(.73,.729,.653),vec3(.94,.949,.939),grit);
    return mix(rgb,chalk,clamp(k*(mask+powder*.543),0.,.896));
 }
`
