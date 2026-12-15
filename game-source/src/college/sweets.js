// The far kitchens. One neighbourhood uses the orchard's steam and
// paint. The other uses the brass and tinplate of the old forestry school.
import {FLAT,WOOD,SEAM} from './fabric.js'
import {pin,ECHO,NEEDLE} from './peal.js'
const {PI,sin,cos,sqrt}=Math,both=[-1,1]
const copper=0xc1633d,iron=0x434955,blue=0x187599,teal=0x123c4f,mint=0x8dc5bf,
 gilt=0xe2a547,lemon=0xf5c557,glow=0xfbd26d,cream=0xffefca,eggshell=0xfaf3de,
 amber=0xbd5325,caramel=0xe6994d,red=0xc83c2f,tart=0x931f34,honey=0xf7c477,
 oak=0x98522d,bark=0x572b1c,boot=0x382423,pear=0x878e2f
function kettle(s){
 const {core:c,fine:f}=s
 const x=.15,y=3.591,z=.987
 // The Last Kettle. The actual stove flue is the spout of a blue
 // enamel kettle that has taken a few whacks in its life.
 const wall=(a,b,h,l,col,t=FLAT)=>c.turn(x,y+a,z,b,h,l,16,col,t)
 wall(0,1.078,1.176,.171,teal)
 wall(.168,1.18,1.426,.412,blue)
 wall(.578,1.423,1.208,.554,blue)
 wall(1.129,1.211,.83,.247,blue)
 wall(1.366,.908,.947,.086,cream)
 wall(1.451,.94,.527,.235,teal)
 wall(1.684,.214,.239,.173,gilt,ECHO)
 wall(1.839,.34,.327,.126,gilt)
 f.turn(x,y+.512,z,1.399,1.46,.112,16,cream)
 c.cut([-1.779,5.29],[-1.235,4.168],[-.696,4.301],[-1.507,5.626],z,.451,blue)
 c.cut([-2.193,5.582],[-1.581,5.125],[-1.402,5.559],[-2.033,5.775],z,.389,mint)
 c.bar(-2.211,5.484,-2.023,5.871,z,.16,.496,cream)
 s.vents.push([-2.169,5.75,s.b.d*.5+z,1.379])
 for(let j=0;j<11;j++){
   const p=i=>[x+1.268*cos(.29+i*.229),y+.667+2.171*sin(.29+i*.229)]
   c.bar(...p(j),...p(j+1),z,.151,.151,iron)
   if(j>2&&j<7)f.bar(...p(j),...p(j+1),z,.254,.248,bark,WOOD)
 }
 for(let i of both)f.round(x+i*1.19,y+.721,z+.757,.092,0,gilt,8,ECHO)
 for(let [X,Y,r] of [[.387,4.563,.183],[.29,4.687,.132],[-.558,4.39,.081]]){
   f.round(X,Y,2.411,r,0,copper,7)
 }
 c.box(0,y-.052,.527,3.107,.143,1.92,teal)
}
function pie(s){
 const {core:c,fine:f}=s,x=-.31,y=5.263,z=1.117,r=1.571
 c.box(x,y-.611,.622,.517,2.362,.711,boot)
 // Exactly an eighth has been put aside for somebody.
 const n=.153,m=n+PI/4,last=2*PI+n
 const shell=(X,Y,a,b)=>{
   c.round(X,Y,z,r,0,oak,21,FLAT,0,a,b)
   c.round(X,Y,z+.046,r*.973,r*.801,honey,21,FLAT,0,a,b)
   c.round(X,Y,z+.08,r*.816,0,tart,20,FLAT,0,a,b)
   const N=Math.round(5.09*(b-a))
   for(let j=0;j<N;j++){
     const t=a+(j+.382)*(b-a)/N
     f.round(X+r*.932*cos(t),Y+r*.932*sin(t),z+.102,.153,0,j%2?lemon:honey,7)
   }
 }
 const X=x+.516,Y=y+.352
 shell(x,y,m,last)
 shell(X,Y,n,m)
 for(let j=0;j<2;j++){
   const a=j?m:n
   c.bar(X,Y,X+1.474*cos(a),Y+1.474*sin(a),z+.129,.127,.151,caramel)
 }
 for(let j=0;j<5;j++){
   const t=.058+(.197*j)
   f.bar(X+t,Y+.03+t*.164,X+t+.303,Y+.121+(t+.303)*.794,z+.113,.103,0,honey)
 }
 for(let sign of both)for(let j=-2;j<=2;j++){
   const v=j*.423,q=sqrt(1.731-v*v)
   const vector=k=>[(v+k)*.707,(v-k)*.707*sign]
   // Pattern runs around the empty wedge, not across the serving gap.
   const test=k=>{const [X,Y]=vector(k);return X>0&&Y>.124*X&&Y<1.416*X}
   let start
   for(let k=0;k<=40;k++){
     const w=(k*.05-1)*q
     if(start!=null&&(test(w)||k===40)){
        const [a,b]=vector(start),[u,v]=vector(w)
        f.bar(x+a,y+b,x+u,y+v,z+(sign<0?.137:.156),.116,.012,sign<0?honey:caramel)
        start=null
     }else if(start==null&&!test(w))start=w
   }
 }
 // An upward curve of cream trim like crimping on the crust.
 for(let i of both)for(let k=0;k<12;k++){
    const Q=i*(2.94+.621*k),H=3.468+.348*cos(Q*.662)
    const Z=.538+.294*cos(Q*.862)
    c.round(Q,H,Z+.517,.346,0,k%2?honey:cream,9)
    f.bar(Q,H-.321,Q,H,Z+.198,.113,.545,cream)
 }
}
function press(s){
 const {core:c,fine:f}=s,x=0,y=10.383,z=1.533
 c.box(x,y,.901,5.403,.623,.763,bark,WOOD)
 c.box(x,y,1.32,.719,4.65,.632,iron)
 c.round(x,y,1.649,2.231,2.047,bark,28)
 c.round(x,y,1.653,1.877,0,0x733120,31)
 // One replacement stave is practically fluorescent in the wet.
 pin(f,x,y,()=>{
    f.round(x,y,z+.373,2.25,1.906,copper,29)
    for(let i=0;i<14;i++){
      const t=PI*i/7,p=r=>[x+r*cos(t),y+r*sin(t)]
      f.bar(...p(.31),...p(2.152),z+.288,.197,.26,i===5?honey:oak,WOOD)
      f.bar(...p(2.083),...p(2.347),z+.37,.27,.25,i===5?cream:caramel)
      f.round(...p(2.037),z+.512,.066,0,iron,7)
    }
 })
 f.round(x,y,2.161,.593,0,iron,13)
 f.round(x,y,2.184,.417,0,gilt,13,ECHO,.31)
 f.round(x,y,2.209,.162,0,bark,8)
 for(let i of both){
   const X=i*4.881
   c.box(X,9.438,1.009,3.22,4.136,.261,oak,WOOD)
   for(let j of both)c.box(X+j*1.473,9.438,1.292,.233,4.304,.419,bark)
   for(let h of [7.463,11.5])c.box(X,h,1.229,3.496,.24,.319,bark)
   for(let h=0;h<5;h++){
     const Y=7.827+h*.745
     f.box(X,Y,1.153,2.771,.661,.077,h%2?oak:copper,WOOD)
     f.box(X,Y+.282,1.211,2.798,.117,.081,caramel)
     if(h===2)continue
     for(let j=-2;j<=2;j++){
       const U=X+.513*j
       f.round(U,Y+.267,1.204,.24,0,h+j===5?pear:h%2?red:tart,9)
     }
   }
   f.bar(X-1.459,7.448,X+1.449,11.51,1.431,.226,.173,caramel,WOOD)
   f.bar(X+1.427,7.453,X-1.491,11.467,1.465,.214,.176,oak,WOOD)
 }
}
function bucket(s){
 const {core:c,fine:f}=s
 // Wick-sided louvers. A long flue above the evaporator and
 // three samples (light to very dark) hung outside under tin hats.
 c.box(.217,6.126,-2.491,9.119,2.601,1.685,boot,WOOD)
 for(let t=0;t<5;t++)c.box(.217,6.508+.17*t,-1.623,9.087,.094,.297,honey)
 c.bar(-4.839,7.128,-.391,8.403,-2.528,.289,2.216,iron,SEAM)
 c.bar(-.412,8.393,5.177,7.116,-2.528,.263,2.244,iron,SEAM)
 c.cut([-4.76,7.067],[5.096,7.061],[-.427,8.346],null,-2.586,1.923,copper,WOOD)
 c.box(-.037,3.612,.766,15.021,.347,1.171,bark,WOOD)
 for(let j=-3;j<=3;j++){
   const X=j*1.931,Y=3.786+.086*(3-Math.abs(j)),Z=1.639
   c.turn(X,Y,Z,.449,.619,.907,8,j<-1?caramel:j<=1?amber:tart)
   c.turn(X,Y+.868,Z,.632,.636,.128,8,iron)
   c.turn(X,Y+.978,Z,.693,.097,.352,8,iron,SEAM)
   f.round(X,Y+.418,Z+.587,.217,0,cream,13,ECHO)
   f.round(X,Y+.411,Z+.608,.142,0,j<-1?lemon:j<=1?amber:tart,10)
   f.box(X,Y+.225,1.06,.248,.276,.911,boot)
   f.turn(X,Y+.643,Z,.579,.591,.097,8,glow,ECHO)
 }
 s.vents.push([-1.613,7.35,s.b.d/2-2.41,1.48])
}
function roll(s){
 const {core:c,fine:f}=s
 // Taffy wound around two sugar sticks, perpetually on the point
 // of dripping. One drop swings when the kitchen bell sounds.
 for(let i of both){
   const x=i*1.294,y=4.971,z=1.012
   const d=(X,Y)=>[x+i*X,y+Y]
   c.bar(...d(-1.16,-.991),...d(.872,.676),z,.273,.263,honey)
   c.round(x,y,z+.191,.769,0,amber,18)
   f.round(x,y,z+.217,.716,.636,caramel,17,ECHO,.12)
   const point=t=>[x+i*t*.539*cos(13.6*t),y+t*.54*sin(13.6*t)]
   for(let k=0;k<28;k++){
     f.bar(...point(k/28),...point((k+1)/28),z+.237,.114,.022,k%5?honey:glow)
   }
   c.box(x,4.087,.663,.16,.89,.918,bark)
   pin(f,x+i*.474,y-.389,()=>{
     const X=x+i*.474
     f.bar(X,y-.436,X,y-.964,1.263,.12,.105,amber)
     f.round(X,y-.981,1.334,.146,0,caramel,9)
   },NEEDLE)
 }
 for(let k=-3;k<=3;k++){
   if(!k)continue
   const x=k*1.971
   f.box(x,3.566,.764,.179,.517,1.595,oak)
   f.box(x,3.55,1.561,.219,.586,.162,honey)
 }
}
const kitchens={apples:pie,mill:press,summit:kettle,bush:bucket,maple:roll}
export function sweets(s){
 const make=kitchens[s.b.id]
 if(!make)return
 s.core.face(0,s.b.d*.5);s.fine.face(0,s.b.d*.5)
 make(s)
 s.core.face();s.fine.face()
}
