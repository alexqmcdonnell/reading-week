import {PI,tau,sin,cos,random,tint,blend,max} from './sculpt.js'
import {head,eyes,voice,leftBrow,rightBrow,iris,cream,buckskin,fir,honey,brass,iron,port} from './outfits.js'

export function portrait(a,v){
 const full=a.lod===0,hi=full&&v.hero,mid=a.lod<2
 const {hair,skin,cut,brow}=v
 const n=hi?24:full?14:mid?9:6,r=hi?12:full?8:6
 const cap=tint(hair,.76),lock=blend(hair,0x9f6948,.085)
 const rand=random(v.seed+107)
 const rose=blend(skin,0xad4132,.18)
 const O=(x,y,z,rx,ry,rz,c,j=r,m)=>a.oval(x,y,z,rx,ry,rz,c,j,m)
 const B=(x,y,z,w,h,d,c,b=.003,j=8)=>a.block(x,y,z,w,h,d,c,b,j)
 const R=(u,w,r,c,j=6)=>a.rod(u,w,r,c,j)
 const P=(pts,r,c,m=hi?7:5)=>a.pipe(pts,r,c,m)
 a.joint(head)
 if(!mid){
   O(0,.132,-.006,.153,.168,.151,skin,7,4)
   O(0,.208,.018,.164,.131,.167,v.knit?v.hat:hair,8,4)
   return
 }
 // Full sculpted face. The generous soft cheeks narrow below a little nose.
 const tints=Array.from({length:15},(_,k)=>blend(skin,0xbd402e,k*.018))
 if(full)a.paint=(x,y,z,c)=>{
   if(z>-.071)return c
   const r=((Math.abs(x)-.093)/.043)**2+((y-.07)/.025)**2
   return tints[Math.round(Math.max(0,1-r)*14)]
 }
 a.section(0,0,0,skin,[
   [-.036,0,0,-.041,0,.72],[-.028,.066,.073,-.040,0,.82],
   [-.009,.099,.111,-.019,0,.91],[.031,.127,.132,-.006,0,.98],
   [.065,.144,.142,-.003,0,1],[.112,.147,.145,.002,0,1],
   [.152,.149,.149,.002,0,1],[.206,.147,.151,.009,0,.96],
   [.249,.125,.135,.018,0,.9],[.288,.071,.078,.018,0,.87],[.3,0,0,.018]
 ],n,2.26)
 a.paint=null
 O(0,.078,-.147,.018,.016,.015,rose,hi?12:7,5)
 if(full){
   O(0,.088,-.146,.012,.019,.008,skin,10,6)
   for(const s of [-1,1]){
     O(s*.01,.071,-.157,.004,.0028,.0035,tint(v.lips,.73),6,3)
     if(v.freckles)for(const [x,y] of [[.073,.071],[.092,.076],[.101,.066],[.086,.061],[.091,.068]]){
       const z=-.0026-.142*(1-(x/.144)**2.26)**(1/2.26)
       O(s*x,y,z,.0019,.00165,.0015,tint(v.lips,.82),5,3)
     }
   }
 }
 const lip=v.lips
 if(full){
   P([[-.036,.041,-.136,.001],[-.027,.035,-.138],[-.012,.031,-.14],[.007,.030,-.14],[.023,.033,-.139],[.035,.04,-.136,.001]],.0039,tint(lip,.46))
   O(-.002,.024,-.138,.016,.003,.002,blend(lip,skin,.44),8,4)
   // The inside of the mouth and the teeth move together. Their narrow
   // leaf shape is hidden entirely inside the face at rest.
   a.joint(voice)
   for(let i=0;i<=12;i++){
     const u=(i-6)/6,x=.038*u,z=-.146+.009*u*u,top=.006+.003*u*u
     const bottom=-.021+.030*u*u
     const k=a.v.length/3
     a.pt(x,top,z,0,.18,-1,0x5c2528)
     a.pt(x,bottom,z+.001,0,-.156,-1,0x441e1f)
     if(i)a.index.push(k-2,k,k+1,k-2,k+1,k-1)
   }
   O(0,-.014,-.146,.015,.004,.002,0xca5f57,10,4)
   P([[-.027,.004,-.143,.001],[-.019,.003,-.146],[-.009,.001,-.147],[.008,.001,-.147],[.019,.003,-.146],[.027,.004,-.143,.001]],.0034,cream)
   a.joint(head)
 }else R([-.024,.035,-.14],[.025,.035,-.14],.0035,tint(lip,.45),4)
 for(const s of [-1,1]){
   O(s*.146,.092,.002,.024,.035,.027,skin,full?9:6,5)
   if(full){
     O(s*.157,.093,-.012,.012,.022,.015,rose,7,5)
     if(v.hero||v.gender>.5)O(s*.16,.071,-.016,.007,.007,.007,brass,8,5)
   }
   // Tilt the eyebrow and iris planes toward the cheek contour.
   const yaw=-s*.321
   a.joint(s<0?leftBrow:rightBrow)
   a.at(s*.062,.118,-.138,[0,yaw,0],()=>{
     if(full){
       P([[-s*.032,.041,-.004,.002],[-s*.014,.049,-.007],[s*.009,.052,-.006],[s*.026,.048,-.004],[s*.034,.043,-.003,.001]],.006,brow)
     }else R([-.023,.043,-.006],[.023,.043,-.006],.0055,brow,4)
   })
   a.joint(eyes)
   a.at(s*.062,0,-.138,[0,yaw,0],()=>{
     if(full){
       O(0,.002,-.002,.031,.029,.009,brow,r,7)
       O(0,-.001,-.003,.030,.025,.010,0xfff2de,r,7)
       a.joint(iris)
       O(-s*.002,.001,-.0108,.019,.022,.007,0x241b21,r,6)
       O(-s*.002,-.001,-.013,.017,.020,.006,v.iris,r,6)
       O(-s*.001,.002,-.016,.011,.014,.004,0x16121c,r,6)
       O(-.006,.01,-.021,.0047,.0053,.0021,0xfff9e4,7,5)
       a.joint(eyes)
       if(hi){
         P([[-s*.027,.007,-.003,.001],[-s*.019,.018,-.011],[-s*.003,.025,-.013],[s*.014,.023,-.011],[s*.029,.012,-.005],[s*.032,.01,-.004,.0001]],.003,brow,6)
         P([[-s*.024,-.012,-.003,.001],[-s*.014,-.023,-.006],[0,-.025,-.006],[s*.012,-.023,-.006],[s*.025,-.012,-.002,.001]],.0027,tint(skin,.86),6)
       }
       if(hi)O(.006,-.009,-.021,.0019,.0019,.0019,0xffdf8f,6,5)
     }else{
       O(0,0,-.005,.021,.027,.009,0x271e21,7,4)
       O(-.006,.01,-.013,.005,.006,.002,cream,4,3)
     }
   })
   a.joint(head)
   if(v.specs){
     const pts=[]
     for(let j=0;j<=14;j++){
       const t=j*tau/14
       pts.push([s*(.062+.045*cos(t)),.12+.041*sin(t),-.161+.016*cos(t)])
     }
     P(pts,.004,iron,5)
     P([[s*.105,.123,-.146],[s*.134,.127,-.089],[s*.155,.119,-.007]],.004,iron,5)
   }
 }
 if(v.specs)R([-.019,.126,-.175],[.019,.126,-.175],.004,iron,5)
 if(v.beard){
   P([[-.128,.069,-.081,.012],[-.122,.02,-.085,.018],[-.089,-.007,-.103,.024],[0,-.026,-.107,.032],[.086,-.007,-.103,.024],[.122,.02,-.085,.018],[.128,.069,-.081,.012]],.016,cap,7)
   for(const s of [-1,1])P([[0,.059,-.146,.007],[s*.023,.052,-.142,.012],[s*.045,.042,-.135,.004]],.01,hair,6)
 }
 // A cap of hair follows the back of the skull. Distinct outer silhouettes
 // carry in a crowd even when eyes and knit stitches disappear.
 O(0,.138,.085,.149,.146,.097,cap,n,8)
 O(0,.225,.012,.165,.102,.166,hair,n,7)
 for(const s of [-1,1]){
   a.at(s*.14,.153,-.027,[0,0,-.1*s],()=>O(0,0,0,.024,.061,.064,hair,8,6))
 }
 if(cut==='buzz'){
   for(const s of [-1,1])O(.109*s,.196,-.101,.042,.042,.037,hair,8,5)
 }else if(cut==='curls'){
   const count=full?25:13
   for(let j=0;j<count;j++){
     const angle=j*2.4,q=1-j/count,d=.167*Math.sqrt(1-q*q)
     const x=d*sin(angle),z=d*cos(angle)
     const rad=.049+rand()*.026
     const fringe=z<-.076&&Math.abs(x)<.123
     const y=.194+q*.127+.06*cos(angle)
     O(x,fringe?max(y,.161+rad):y,z,rad,rad,rad,j%4===0?lock:j%3===0?cap:hair,full?8:6,5)
   }
 }else{
   const count=cut==='bangs'?8:6
   for(let i=0;i<count;i++){
     const t=i/(count-1)*2-1,x=t*.12,z=-.127+.063*t*t
     const y=.216-(cut==='part'?.028*t*t:cut==='swoop'?.015*sin(i):0)
     const tilt=cut==='part'?-.47*Math.sign(x):cut==='bangs'?-.06:.53
     a.at(x,y,z,[.21,-t*.51,tilt],()=>{
       O(0,0,0,.035,.049+rand()*.019,.034,i%3===0?lock:hair,full?10:6,6)
     })
   }
 }
 if(cut==='bob'||cut==='wave'||cut==='bangs'){
   const count=hi?15:full?11:7
   for(let j=0;j<count;j++){
     const t=(j/(count-1)-.5)*3.32
     const dx=sin(t),dz=cos(t),x=.133*dx,z=.03+.118*dz
     const w=.038+rand()*.011
     const y=(cut==='bob'?.041:cut==='bangs'?.024:.092)+.015*rand()
     a.at(x,y,z,[-.12*dz,t,.25*dx+.1],()=>{
       O(0,0,0,w,(cut==='wave'?.078:.117)+.014*rand(),.044,j%4===0?lock:j%2===0?hair:cap,full?10:7,6)
       if(hi&&j%2===0){
         P([[-.01,.014,.023,.022],[.004,-.019,.027,.024],[.012,-.037,.027,.021],[.024,-.053,.032,.008],[.032,-.052,.036,.0003]],.014,j%4===0?hair:lock,7)
       }
       if(hi)P([[-.008,.051,.034,.0008],[.005,.004,.046,.003],[.012,-.031,.038,.001]],.002,tint(hair,1.65),4)
     })
   }
 }
 if(cut==='bun'){
   O(0,.318,.104,.095,.088,.11,hair,10,7)
   O(0,.274,.086,.078,.021,.08,v.wool,10,5)
 }
 if(cut==='pony'){
   O(0,.238,.16,.049,.054,.037,v.wool)
   P([[0,.233,.18,.046],[0,.207,.232,.063],[0,.121,.262,.066],[.031,.029,.264,.045],[.042,-.025,.301,.014]],.04,hair,10)
 }
 if(cut==='braid'){
   for(const s of [-1,1]){
     for(let j=0;j<=5;j++)O(s*(.126+j*.008),.133-j*.041,.061+.012*j,.042-j*.002,.047,.039,j%2?lock:hair,8,5)
     O(s*.172,-.076,.123,.032,.014,.033,v.wool)
   }
 }
 if(v.knit)toque(a,v,n)
}
function toque(a,v,n){
 const hi=a.lod===0&&v.hero,H=v.hat
 const deep=tint(H,.68),light=tint(H,1.12)
 // A double turn of wool, a stuffed crown, and a tab folded over the brim.
 a.at(0,.234,.011,[-.115,0,-.034],()=>{
   a.section(0,0,0,H,[
     [0,.165,.168],[.039,.18,.187],[.082,.178,.178,.009],
     [.103,.169,.17,.017],[.121,.154,.156,.025],[.14,.127,.131,.038],[.154,.087,.097,.048],[.162,.044,.055,.054],[.162,0,0,.057]
   ],n)
   a.section(0,0,0,H,[
     [-.034,.14,.147,0,0,.52],[-.034,.174,.178,0,0,.71],[-.027,.186,.19],
     [.017,.187,.193],[.038,.185,.19],[.046,.178,.185],[.046,.17,.177,0,0,.63]
   ],n)
   if(hi){
     for(let j=0;j<66;j++){
       const t=tau*j/66,c=cos(t),s=sin(t)
       const line=j%2===0?tint(H,.84):light
       a.rod([.185*c,-.024,.19*s],[.184*c,.038,.19*s],.0026,line,4)
       if(j%3===0)a.pipe([[.177*c,.045,.182*s],[.177*c,.082,.178*s+.009],
         [.168*c,.103,.17*s+.017],[.153*c,.121,.156*s+.025],[.126*c,.14,.131*s+.038],[.086*c,.154,.097*s+.048],[.044*c,.162,.055*s+.054]],.00176,deep,4)
     }
   }
   if(a.lod===0){
     a.at(.054,.004,-.183,[0,-.275,0],()=>{
       // Folded label on the ribbing. The cast members' labels are
       // plain twill. The hero's letter is printed with the jacket.
       if(v.hero){
         a.block(0,-.006,0,.054,.059,.012,buckskin,.002,10)
         a.block(0,-.006,-.005,.047,.054,.007,fir,.002,10)
       }else{
         a.block(0,0,0,.062,.037,.008,buckskin,.003,10)
         for(const i of [-1,1])a.block(0,i*.005,-.005,.032,.003,.002,v.coat,.001,5)
       }
     })
   }
 })
}
