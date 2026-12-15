// Postscript was built at Tuck in 1912. Bow sheer, a narrow brass stem
// band, a square transom and iron strakes over steamed cedar frames.
import {V,PI,TAU,abs,sin,cos,min,max,mix,rng,ink as C} from './foundry.js'
import {beam,deck} from './lines.js'
import {shaft} from './engine.js'
const stations=[-16,-15.81,-15.37,-14.9,-14.31,-13.6,-12.8,-12,-11.25,-10.21,-9.16,-8.11,-7,-6,-5,-4,-3,-2,-1,0,
  1,2,3,4,5,5.7,6.6,7.5,8.4,9.3,10.1,10.9,11.7,12.4,13.1,13.77,14.4,14.91,15.47,15.9,16.24]
const bands=[
 [-4.78,.206,C.coal],[-4.15,.543,C.rose],[-3.78,.736,C.rose],[-3.17,.885,0xa64029],
 [-2.47,.948,0xb84b2c],[-2.254,.965,C.patina],[-2.21,.971,C.cream],[-1.978,.98,C.tar],
 [-1.472,.99,C.lake],[-1.085,.993,C.lake],[-.626,.997,C.tar],[-.529,1,C.gold],[-.473,1,C.tar],
 [-.237,1,C.coal],[-.149,1.014,C.rose],[-.086,1.014,C.cream],[.014,1,C.pine]
]
const plank=[0xa06240,0x94674b,0x8f5c3b,0xb5794e,0x845036,0x9c755d,0x78654d]
function curve(x,k,side){
 const [y,wide]=bands[k],h=deck(x)
 return [x-h*.047+min(0,y+1.41)*x*.014,h+y,beam(x)*wide*side]
}
export function* launch(yard,lamps){
 const {a,b,finish}=yard.batch('Postscript')
 const rand=rng('A clinker boat')
 const N=stations.length
 for(const s of [-1,1]){
   for(let i=1;i<N;i++){
      const x=stations[i-1],X=stations[i]
      for(let k=0;k<bands.length-1;k++){
         let col=bands[k][2]
         if(k===9||k===8||k===7)col=rand()<.47?0x1e4646:0x19403f
         const plate=[curve(x,k,s),curve(X,k,s),curve(X,k+1,s),curve(x,k+1,s)]
         b.quad(...s===1?plate:plate.reverse(),col)
      }
   }
   // Sheer clamps, rubbing strip, gold leaf and a buried bilge keel.
   for(const [k,r,c] of [[16,.072,C.pine],[14,.066,C.coal],[12,.022,C.honey],[7,.036,C.cream],[2,.065,C.copper]]){
      a.pipe(stations.map(x=>curve(x,k,s)),r,c,k===16?7:5)
   }
   // Stagger plate seams and little copper nails as the bow tightens.
   for(let i=2;i<N-1;i+=2){
      const x=stations[i]
      const hinges=i%4?[7,8,9,10,11,12]:[2,3,4,5]
      a.pipe(hinges.map(k=>curve(x,k,s)),.018,C.iron,4)
      for(const k of [3,5,7,10,12,15])a.stud(...curve(x,k,s),.034,k>7?C.brass:C.copper,4)
   }
   // Scuttle rims are seated on the actual tangent, not flat rows along Z.
   for(const x of [-13.8,-12.54,-11.12,-9.68,-8.23,-6.81,-5.38,-3.94,-2.51,-1.07,.368,1.803,3.24,4.68,6.13,7.59,9.08,10.56,12.07]){
      const dark=rand()>.839
      const slope=(beam(x+.11)-beam(x-.11))/.22
      const y=deck(x)-.991,z=s*(beam(x)*.993+.009)
      const yaw=Math.atan2(-s,-slope)
      a.at(x,y,z,[0,yaw,0],()=>{
        a.ring(0,0,0,.216,.055,C.brass,14,5)
        a.ring(.037,0,0,.169,.019,C.iron,13,4)
        for(let j=0;j<4;j++)a.stud(.041,.222*sin(j*PI/2),.222*cos(j*PI/2),.016,C.patina,4)
      })
      lamps.eye(x,y,z,yaw,.174,dark)
   }
   // Port has lost two rail sections where survey divers come aboard.
   const span=s<0?[[-15.7,-11.1],[-7.4,-4.37],[-1.65,5.6],[9,15.77]]:[[-15.7,-8.4],[-5.32,2.55],[5.47,13.82],[14.19,15.77]]
   for(const [start,end] of span){
      const n=Math.ceil((end-start)/1.055),high=[],low=[]
      for(let i=0;i<=n;i++){
         const x=mix(start,end,i/n),h=deck(x),z=s*max(.083,beam(x)-.118)
         const fall=(x< -12.4?.33:0)+rand()*.066
         const tip=[x+.149*fall-.024,h+.928-.48*fall,z+s*fall]
         a.rail([x,h,z],tip,.027,C.cyan,6,.023)
         a.post(x,h,z,.059,.111,C.iron,6,.05)
         high.push(tip)
         if(i>0){
            const u=low.at(-1)
            low.push([(u[0]+x)*.5,h+.337-.17*fall,(u[2]+z)*.5])
         }
         low.push([x+.039*fall,h+.471-.24*fall,z+s*fall*.49])
      }
      a.pipe(high,.035,C.pine,6)
      a.pipe(low,.014,C.patina,4)
   }
   yield
 }
 for(const x of [-16,16.24]){
    for(let k=0;k<bands.length-1;k++){
       b.quad(curve(x,k,-1),curve(x,k,1),curve(x,k+1,1),curve(x,k+1,-1),bands[k][2])
    }
 }
 a.pipe(bands.map((v,i)=>curve(16.24,i,0)),.106,C.gold,8)
 a.pipe([curve(-16,16,-1),curve(-16,16,1)],.073,C.pine,8)
 // Tightly caulked cedar decks, interrupted by the stern cargo hatch.
 for(let i=1;i<N;i++){
    const x=stations[i-1],X=stations[i]
    const edge=(u,t)=>[u,deck(u)-.034,t*beam(u)]
    b.quad(edge(x,-1),edge(x,1),edge(X,1),edge(X,-1),C.pitch)
    for(let j=0;j<22;j++){
       const t=2*j/22-1,k=t+2/22-.002
       const z=(beam(x)+beam(X))*(t+k)*.25
       if(x< -11.2&&x> -14.31&&abs(z)<.71)continue
       const pt=(v,u)=>[v,deck(v),beam(v)*u]
       const c=plank[Math.floor(rand()*plank.length)],gap=(i+j)%4===0?.027:.002
       b.quad(pt(x,t),pt(x,k),pt(X-gap,k),pt(X-gap,t),c)
    }
 }
 finish()
}

export function machinery(yard){
 const {a,b,finish}=yard.batch('Quarterdeck')
 // A cracked hatch with daylight under the loose boards.
 for(const s of [-1,1]){
    b.rect(-12.63,.194,.82*s,2.91,.26,.091,C.iron)
    b.rect(-12.63,.322,.822*s,2.97,.041,.142,C.pine)
 }
 for(const x of [-14,-11.26])b.rect(x,.17,0,.115,.291,1.62,C.iron)
 for(let i=0;i<10;i++)if(i!==1&&i!==6&&i!==7){
    const h=i===2?.46:.329
    a.at(-13.85+i*.273,h,0,[i===2?.23:.02,i===8?.22:0,0],()=>a.box(0,0,0,.245,.096,1.692,plank[i%7],.014,5))
 }
 for(const x of [-14.63,-3.32,8.43,13.71]){
   for(const s of [-1,1]){
      const z=(beam(x)-.382)*s,h=deck(x)
      a.bollard(x,h,z,.104)
      if(x< -5||x>10)a.coil(x,h+.067,z,.156,3)
   }
 }
 // Mail derrick on the stern and its pair of windlasses.
 a.post(-12.38,.125,-1.378,.174,4.529,C.pine,10,.082)
 for(const height of [.261,.617,2.58,3.71,4.49])a.collar(-12.38,height,-1.378,.162-.016*height,.027,C.brass,11)
 a.stud(-12.38,4.677,-1.378,.119,C.honey)
 const shoulder=[-12.39,1.16,-1.372],head=[-15.37,2.71,-.483]
 a.rail(shoulder,head,.106,C.pine,9,.073,true)
 a.rail(head,[-12.4,4.19,-1.39],.021,C.coal,5)
 a.rail([-12.42,4.237,-1.4],[-8.8,.139,-2.82],.014,C.patina,4)
 a.rail([-12.4,4.18,-1.377],[-9.4,.132,2.85],.012,C.patina,4)
 a.ring(...head,.207,.037,C.gold,12,5)
 for(const x of [-14.9,10.666]){
   const y=deck(x)
   b.rect(x,y+.12,0,1.014,.26,.8,C.iron)
   a.section(x,y+.246,0,C.patina,[[0,.35],[.083,.36],[.198,.248],[.491,.246],[.604,.326],[.692,.326],[.744,.16],[.75,0]],12)
   a.coil(x,y+.385,0,.265,5)
   a.collar(x,y+.906,0,.318,.027,C.brass,13)
 }
 // A three-bladed propeller hangs a handspan over the silt.
 a.rail([-14.5,shaft,0],[-17.34,shaft,0],.138,C.iron,11)
 a.rail([-15.984,shaft,0],[-16.479,shaft,0],.269,C.patina,11,.165,true)
 a.rail([-15.962,-1.069,0],[-16.639,shaft,0],.069,C.copper,7,.149)
 finish()
}
