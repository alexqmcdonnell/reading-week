// Sewn by the Huntsman costume club. A scalloped proscenium hangs over
// the Union's little self-portrait booth just like at the real theatre.
import {ink,sea,port,walnut,copper,brass,honey,oak,steel,cream,paper,spruce,navy,clay,FLATINK,LINEN,WOOD,tau} from './studio.js'
import {choice} from './home.js'
const {sin,cos,max,abs}=Math
const sides=[-1,1]
export function drape(s,x,y,z,w,h,side=1,c=port,n=15){
 const pts=[]
 for(let j=0;j<=5;j++){
   const t=j/5
   const u=1-.429*sin(t*Math.PI)**2
   const v=j===0?.064:0
   const ring=[]
   for(let i=0;i<=n;i++){
     const d=side>0?i/n:1-i/n
     const a=i*2.8812+t*.45,k=sin(a)*.087*w
     const p=[x-side*d*w*u,y+h*t+v*(sin(a+.33)+1),z+k+.066*(1-t)*w]
     ring.push(p)
     if(j>0&&i>0){
       const a=pts[j-1][i-1],b=pts[j-1][i],d=ring[i-1]
       const col=i%2?c:0x87223e
       s.q(b,a,d,p,col,LINEN)
       s.q(a,b,p,d,col,LINEN)
     }
   }
   pts.push(ring)
 }
 s.pole([x+side*.016,y+h*.425,z+.173*w],[x-side*w*.629,y+h*.39,z+.168*w],.037*h*.54,brass,7)
 s.pole([x-side*w*.444,y+h*.416,z+.17*w],[x-side*w*.513,y+h*.301,z+.37*w],.017,brass)
 s.turn(x-side*w*.513,y+h*.222,z+.37*w,.057,.027,h*.079,7,honey)
}
export function photoBooth(s){
 s.spot(0,0,1.541,1.415,.813)
 s.box(0,.061,0,2.049,.083,1.864,ink,WOOD)
 s.box(0,1.203,-.882,2.013,2.378,.112,navy,WOOD)
 // Crushed teal velvet, moon and stars, gilt trim. Keep the stool
 // separate so the player can step inside the actual booth.
 for(let i=-8;i<=8;i++)s.box(i*.107,1.167,-.798,.11,2.236,i%2?.034:.077,i%2?spruce:sea,LINEN)
 for(let i=0;i<43;i++){
   const x=s.rnd()*1.57-.785,y=.635+s.rnd()*1.419
   s.round(x,y,-.75,.008+s.rnd()*.012,0,cream,5,FLATINK,.21)
 }
 for(const k of sides){
   const x=.927*k
   s.box(k*.95,1.225,0,.109,2.4,1.866,navy,WOOD)
   s.box(k*.95,1.104,.94,.118,2.146,.045,brass)
   s.box(k*.909,1.102,.957,.042,2.155,.013,cream)
   for(let j=0;j<8;j++)s.round(k*.964,.231+j*.248,.966,.036,0,honey,8,FLATINK,.72)
   drape(s,k*.927,.126,.781,.461,2.09,k,port,12)
 }
 s.box(0,2.373,0,2.146,.408,1.973,navy)
 s.box(0,2.583,0,2.19,.049,2.021,brass)
 s.box(0,2.142,.956,2.098,.072,.063,brass)
 s.picture(0,2.378,1.013,1.698,.289,'desk',null,.64)
 s.box(0,2.151,-.096,.92,.037,.51,cream,FLATINK,'fblrtu',1)
 s.turn(0,.102,0,.273,.244,.053,14,ink)
 s.turn(0,.143,0,.069,.039,.272,10,brass)
 s.turn(0,.373,0,.284,.284,.095,14,port,LINEN)
 s.turn(0,.381,0,.287,.287,.019,14,brass)
 // Adjacent coin slot. Three trial exposures have been left unclaimed.
 s.box(.919,.943,1.092,.281,.692,.264,ink)
 s.round(.923,1.19,1.234,.073,0,brass,10)
 s.panel(.92,1.192,1.238,.064,.015,walnut)
 s.box(.911,1.031,1.237,.229,.051,.053,brass)
 s.panel(.897,.848,1.25,.156,.387,paper)
 for(let i=0;i<3;i++){
   const y=.981-.129*i
   s.panel(.899,y,1.256,.123,.11,navy)
   s.round(.887,y+.012,1.26,.028,0,cream,8)
   s.round(.914,y-.008,1.261,.023,0,honey,8)
   s.panel(.887,y-.034,1.264,.064,.037,port)
 }
}
export function bunting(s,o){
 const {w=4.8,y=3.048,fall=.333,n=15,c=port}=o
 const span=w/n
 function sag(u){return y-fall*(1-u*u*4)}
 const start=[-w/2,y,0],end=[w/2,y,0]
 for(const [u,h] of [start,end])s.pole([u,h,0],[u,s.b.ceiling,0],.013,ink,5)
 let p=start
 for(let i=0;i<n;i++){
   const x=(i+.5)/n-.5,H=sag(x)
   const q=[(x+.5/n)*w,sag(x+.5/n),0]
   s.pole(p,q,.009,walnut,4)
   p=q
   const f=(i%4===1?c:i%4===2?honey:i%4===3?spruce:cream),A=[x*w-span*.371,sag(x-.371/n),.003],B=[x*w+span*.371,sag(x+.371/n),.003],C=[x*w,H-span*(.8+.12*s.rnd()),.036+.031*s.rnd()]
   s.q(A,B,C,null,f,LINEN)
   s.q(B,A,C,null,f,LINEN)
 }
}
export const drapery={photoBooth,bunting}
