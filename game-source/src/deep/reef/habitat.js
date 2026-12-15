// Small life on sunlit ledges. Spongilla lacustris grows pale in shade,
// green when its photosynthetic guests can catch a bit of daylight.
import {rng} from '../../shore.js'
const {PI,sin,cos,max,min}=Math,TWO=2*PI
export function habitat(q,i){
 const {beds,cap,span,stem,face}=q
 const R=rng(21348+i*133)
 function sponge(x,y,z,size,pigment){
   const cols=7,T=[]
   for(let j=0;j<cols;j++){
     const a=j*TWO/cols,amp=(.66+.29*R())*size
     T.push([amp*sin(a),amp*cos(a),R()*.146])
   }
   const ring=(s,t,v)=>T.map(([u,w,h])=>[x+u*s,y+size*(t+h),z+w*s,v])
   const apex=[x+.071*size,y+.274*size,z+.107*size,.36]
   const foot=ring(.73,-.369,.47),rim=ring(1,.383,.87),lip=ring(.61,.74,.99),throat=ring(.262,.701,.86)
   span(foot,rim,pigment,7,false)
   span(rim,lip,pigment,7,false)
   span(lip,throat,0xd7d383,7,false)
   cap(throat,apex,0x41392b,7,false)
 }
 function clam(x,y,z,a,size){
   const rim=[],top=[]
   for(let j=0;j<8;j++){
      const t=TWO*j/8,u=cos(t)*size,v=sin(t)*size*(.48+.124*cos(t))
      const A=u*cos(a)+v*sin(a),B=u*sin(a)-v*cos(a)
      rim.push([x+A,y-.012,z+B,.56,u/size,v/size])
      top.push([x+.762*A,y+.391*size,z+.762*B,.93,u/size,v/size])
   }
   span(rim,top,0x503932,8,false)
   cap(top,[x+.21*size,y+.473*size,z+.14*size,1,0,0],0x997859,8,false)
 }
 if(beds.length){
   const n=beds.length,limit=1+min(8,n>>2)
   for(let j=0;j<limit;j++){
     const b=beds[(j*17+3)%n]
     if(!b||b[1]>-2.22)continue
     const [x,y,z,s]=b
     const radius=min(.18,s*.267)
     for(let m=0;m<4;m++){
        const d=m*.339*radius*2.07
        const u=x+sin(m*2.391)*d,v=z+cos(m*2.391)*d
        if(j%3===0)clam(u,y+.011,v,R()*TWO,.073+R()*.055)
        else sponge(u,y+.007,v,radius*(1.21-m*.143),j%2?0x9ebd5e:0xe4aa58)
     }
   }
 }
 if(i!==3)return
 // A spoon lost to a winter snag, still dressed in school colours.
 const x=.244,y=-3.564,z=-1.63
 const knot=[x,y,z]
 stem([.18,y-.369,.21],[x-.11,y-.271,z+.47],.087,.051,0x90796a,5)
 stem([x-.11,y-.271,z+.47],knot,.054,.021,0x9a8572,5)
 stem([x-.12,y-.28,z+.48],[x-.231,y-.159,z+.347],.044,.023,0xae9481,5)
 // The monofilament, a red and white porcupine quill, a tiny brass spoon
 // and a red wool streamer. The shader gives under the swimmer's current.
 stem(knot,[x,y-.934,z],.008,.006,0xbfd5c4,9,4)
 stem([x,y-.235,z],[x,y-.362,z],.009,.081,0xde3527,9,8)
 stem([x,y-.362,z],[x,y-.455,z],.081,.076,0xff3529,9,8)
 stem([x,y-.455,z],[x,y-.61,z],.076,.012,0xfce6b3,9,8)
 const loop=[]
 for(let j=0;j<14;j++){
   const t=TWO*j/14,u=sin(t)*.075*(1-.34*cos(t))
   loop.push([x+u,y-1.019+.12*cos(t),z+.039*sin(t),1])
 }
 for(let j=0;j<14;j++){
   face([x,y-1.03,z-.041,.91],loop[j],loop[(j+1)%14],j%9===0?0xfed2a3:0xeab463,9,false)
 }
 for(let j=-2;j<=2;j++)stem([x,y-1.119,z],[x+j*.031,y-1.249-.074*R(),z+.044*R()],.014,.003,j%2?0xff3221:0xf9c991,9,3)
}
