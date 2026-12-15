// The fold-out bench came from the old boathouse. The cloth crew use
// the same wooden trestles as the bicycle co-op but different tools.
import {rng} from '../shore.js'
import {fir,buckskin,cream} from '../actors/outfits.js'
import {forest,linen,tan} from '../college/arms.js'
const {PI,sin,cos}=Math
const brass=0xdd9c40,oak=0x834630,walnut=0x512d25,rust=0x932b2b,clamp=0x28373c
export function bench(kit,h,b){
 const fabric=b.type==='mend'||b.type==='crest'
 const seed=rng('Benches of Bellwether')
 const peg=fabric?fir:clamp
 kit.make(a=>{
   a.block(0,-.198,0,3.862,.189,2.526,walnut,.041)
   const maple=[0xa86231,0xb06c3c,0xbb7443,0xb9733b,0x9c5533]
   for(let j=0;j<11;j++){
     const z=(j-5)*.225
     a.block(0,-.136,z,3.812,.083,.223,maple[j%5],.011)
     for(let k=0;k<8;k++)a.block((seed()-.5)*3.39,-.094,z+(seed()-.5)*.188,.082+seed()*.352,.0022,.0019+seed()*.006,k%2?0xbd7246:0x9e592d)
   }
   for(const s of [-1,1]){
     a.block(1.887*s,-.183,0,.081,.183,2.508,oak,.019)
     for(const t of [-1,1]){
       const X=s*1.662,Z=t*1.061
       a.oval(X,-.097,Z,.027,.006,.027,brass,9)
       a.block(X,-h*.5,Z,.139,h-.222,.161,peg,.016)
       a.block(X,-h+.111,Z,.171,.213,.191,walnut,.024)
     }
     a.rod([s*1.662,-h+.349,1.061],[s*1.662,-.287,-1.062],.073,oak,8)
     a.rod([s*1.662,-h+.349,-1.061],[s*1.662,-.287,1.062],.073,oak,8)
     const x=s*.729
     a.block(x,-.471,1.062,1.44,.392,.326,peg,.029)
     a.block(x,-.467,1.228,1.359,.309,.019,oak,.011)
     a.block(x,-.444,1.259,.302,.077,.053,brass,.024)
   }
   if(fabric){
     // A rolled pattern, a drawer of thread and the tea that went cold.
     a.block(-1.411,-.014,-.333,.514,.184,1.371,peg,.046)
     for(let k=0;k<5;k++){
       const z=-.829+k*.246
       a.rod([-1.583,.151,z],[-1.229,.151,z],.048,buckskin,12,.048,true)
       a.rod([-1.544,.151,z],[-1.267,.151,z],.087,[0x2e7289,0xdaa425,rust,0x463a69,0xffc67c][k],14)
       for(const x of [-1.572,-1.243])a.rod([x,.151,z],[x+.012,.151,z],.114,oak,14,.114,true)
     }
     a.rod([1.369,.043,-.335],[1.612,.043,.773],.141,cream,18,.141,true)
     a.rod([1.555,.043,.512],[1.578,.043,.616],.148,rust,18)
     a.rod([1.612,.043,.774],[1.613,.043,.776],.082,oak,14,.067,true)
     a.block(-1.048,-.073,1.033,1.367,.031,.163,buckskin,.011)
     for(let i=0;i<31;i++)a.block(-1.699+i*.044,-.0556,1.086,.007,.005,i%5?.032:.066,walnut,.001,4)
   }else{
     // Stencils, spanners and the cup of loose washers.
     for(const side of [-1,1]){
       const x=side*1.27
       a.block(x,-.042,.019,.247,.111,1.412,peg,.024)
       for(const t of [-1,1])a.at(x,.021,.617*t,[0,0,PI*.5],()=>a.ring(0,0,0,.103,.018,brass,14))
       a.block(x,.03,.002,.027,.017,1.148,brass,.003)
       a.block(x,.024,0,.067,.019,.497,cream,.005)
     }
     a.section(-1.636,-.087,-.639,clamp,[[0,0],[0,.15],[.217,.195],[.229,.183],[.043,.137],[.035,0]],14)
     for(let k=0;k<7;k++)a.at(-1.645+.046*cos(k*1.8),.047+k*.013,-.64+.046*sin(k*1.8),[0,0,PI*.5],()=>a.ring(0,0,0,.072,.022,k%2?brass:0xcadad8,12))
   }
   const x=1.474,z=-.828
   a.section(x,-.085,z,cream,[[0,0],[0,.118],[.213,.158],[.221,.136],[.053,.11],[.053,0]],15)
   a.section(x,-.085,z,peg,[[.134,.147],[.202,.159]],15)
   a.at(x+.177,.017,z,[0,PI*.5,0],()=>a.ring(0,0,0,.076,.017,cream,13))
   a.oval(x,.093,z,.138,.012,.138,0x532616,14)
 })
 const {item,ctx:c,tex}=kit.face(512,167)
 c.fillStyle=tan;c.fillRect(0,0,512,167)
 c.fillStyle=forest;c.fillRect(6,5,500,157)
 c.fillStyle=linen;c.textBaseline='middle';c.textAlign='center'
 c.font='bold 68px Georgia,serif';c.fillText(b.company?.mate?.first||'Co-op',256,104,446)
 c.fillStyle=tan;c.font='bold 34px Georgia,serif'
 c.fillText(fabric?'M E N D I N G  C L U B':'B I K E  C O - O P',256,38,454)
 item.position.set(.613,-.073,1.041)
 item.rotation.y=.063;item.scale.setScalar(.398)
 tex.needsUpdate=true
}
