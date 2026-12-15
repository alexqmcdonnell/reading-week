// The tower has a continuous atrium through several overlapping volumes.
// Subtract it once when cutting stonework, before draw-range bucketing.
// The shafts, counterweights and landing need no clipping planes at runtime.
import {WOOD,BOARD,ASHLAR,STONE,FLAT} from './fabric.js'
import {numbers} from './paint.js'
const {PI,sin,cos,abs,min,max}=Math
const pair=[-1,1]
const spruce=0x16493d,pitch=0x152833,steel=0x263942,brass=0xc89b50,oak=0x966041,walnut=0x613e2e,
 paper=0xfff0cf,ash=0xe4d6b8,lime=0xf8e7c7,clay=0x8f4937,shadow=0x6d594b
export const DECK=26.748,LOBBY=.062,CABX=2.65,CABZ=8.15,CENTRE=9.46
// World-space cut planes in building coordinates (the two horizontal
// axes may be rotated on the workbench to draw a particular wall).
const volume=[[1,1,-4.759],[1,-1,DECK-.011],[0,1,4.018],[0,-1,4.018],
  [2,1,-CENTRE+4.017],[2,-1,CENTRE+4.017]]
function cutFaces(sheet){
 const raw=sheet.q
 sheet.q=function(a,b,c,d,col,t,uv,light){
  if(a[1]<4.759&&b[1]<4.759&&c[1]<4.759&&(!d||d[1]<4.759)||
     a[1]>DECK&&b[1]>DECK&&c[1]>DECK&&(!d||d[1]>DECK)){
   raw.call(this,a,b,c,d,col,t,uv,light)
   return
  }
  const pts=d?[a,b,c,d]:[a,b,c]
  const project=(p,i)=>[this.x+this.c*p[0]+this.s*p[2],p[1],this.z-this.s*p[0]+this.c*p[2],p[0],p[2],uv?.[i*2]||0,uv?.[i*2+1]||0]
  let poly=pts.map(project)
  let whollyInside=true
  for(const [k,m,h] of volume){
   let inside=0
   for(let i=0;i<poly.length;i++)if(poly[i][k]*m+h>=0)inside++
   if(inside===0){raw.call(this,a,b,c,d,col,t,uv,light);return}
   if(inside<poly.length)whollyInside=false
  }
  if(whollyInside)return
  const point=p=>[p[3],p[1],p[4]]
  const emit=poly=>{
   for(let j=2;j<poly.length;j++){
    const a=poly[0],b=poly[j-1],c=poly[j]
    raw.call(this,point(a),point(b),point(c),null,col,t,uv?[a[5],a[6],b[5],b[6],c[5],c[6]]:null,light)
   }
  }
  for(const [k,m,h] of volume){
   const inside=[],outside=[]
   let prev=poly[poly.length-1],d0=prev[k]*m+h
   for(const p of poly){
    const d1=p[k]*m+h
    if((d1<0)!==(d0<0)){
     const t=d0/(d0-d1)
     const c=prev.map((v,j)=>v+t*(p[j]-v))
     outside.push(c);inside.push(c)
    }
    ;(d1>=0?inside:outside).push(p)
    prev=p;d0=d1
   }
   if(outside.length>=3)emit(outside)
   if(inside.length<3)return
   poly=inside
  }
 }
}
export function cutTower(s){
 cutFaces(s.core);cutFaces(s.fine)
}
export function gallery(s){
 const {core:c,fine:f}=s
 delete c.q;delete f.q
 c.face();f.face()
 // The threshold runs level with the three planks of the moving sill.
 const y=DECK,z=CENTRE,R=4.347
 function plank(a,b,u,v){
  c.box((a+b)/2,y-.096,(u+v)/2,b-a,.192,v-u,oak,WOOD,'frlbt')
 }
 plank(-R,R,z-R,CABZ-1.297);plank(-R,R,CABZ+1.297,z+R)
 plank(-R,1.297,CABZ-1.297,CABZ+1.297);plank(3.985,R,CABZ-1.297,CABZ+1.297)
 for(const j of pair){
  f.box(0,y+.007,z+j*3.539,7.029,.009,.037,brass,FLAT,'t')
  f.box(j*3.534,y+.008,z,.038,.009,7.052,brass,FLAT,'t')
 }
 // Shoulder-high limestone parapet interrupted by the four corner columns.
 // Safety remains invisible at eye height so the full island is readable.
 for(let k=0;k<4;k++){
  const a=k*PI/2
  c.face(0,z,a);f.face(0,z,a)
  c.box(0,y+.281,4.072,8.422,.604,.482,ash,STONE)
  c.box(0,y+.568,4.086,8.426,.137,.553,shadow)
  c.box(0,y+.671,4.079,8.524,.103,.601,paper)
  c.box(0,y+.967,3.996,7.467,.094,.121,brass)
  c.box(0,y+.902,3.997,7.436,.061,.083,steel)
  for(let j=-5;j<=5;j++)c.box(j*.645,y+.831,3.997,.061,.354,.077,pitch)
  for(let j=-4;j<=4;j++){
   const x=j*.766
   c.box(x,y+.72,4.299,.386,.417,.42,lime)
   f.box(x,y+.955,4.307,.444,.107,.497,ash)
  }
  for(let i of pair){
   c.bar(3.806*i,y+2.367,2.817*i,y+3.274,3.689,.227,.192,walnut,WOOD)
   f.bar(3.615*i,y+2.296,2.797*i,y+3.116,3.627,.078,.086,brass)
  }
  c.box(0,y+3.241,3.677,7.833,.31,.341,walnut,WOOD)
  c.box(0,y+3.461,3.703,8.237,.147,.487,brass)
  f.box(0,y+3.113,3.633,7.261,.073,.471,oak)
 }
 c.face();f.face()
 for(const i of pair)for(const j of pair){
  const X=3.852*i,Z=z+j*3.852
  c.turn(X,y+.397,Z,.438,.396,2.911,8,ash,ASHLAR)
  c.turn(X,y+2.981,Z,.543,.482,.206,8,shadow)
  c.turn(X,y+3.146,Z,.571,.626,.218,8,lime)
  c.turn(X,y+.936,Z,.496,.439,.173,8,steel)
 }
 // Tongue-and-groove ceiling and broad hand-hewn transoms.
 c.box(0,y+3.549,z,8.826,.186,8.826,0xb88456,BOARD,'fblur')
 for(let k=-2;k<=2;k++){
  c.box(.021,y+3.334,z+k*1.289,7.616,.271,.175,walnut,WOOD)
  f.box(0,y+3.177,z+k*1.289,7.588,.054,.222,steel)
 }
 for(const dir of pair){
  c.box(3.323*dir,y+3.097,z,.192,.231,7.038,oak,WOOD)
  for(const q of pair){
   const X=3.12*dir,Z=z+q*2.986
   c.turn(X,y+2.672,Z,.177,.176,.329,8,0xffca74,FLAT,0,false,1)
   c.turn(X,y+2.553,Z,.059,.206,.129,8,brass)
   c.turn(X,y+2.974,Z,.249,.151,.103,8,steel)
   f.turn(X,y+3.066,Z,.039,.039,.381,6,steel)
  }
 }
 // Rise from the stationary mahogany and brass arch in the main hall.
 // This collar bridges the 1m between the period cage and the open works.
 const X=CABX,Z=CABZ
 for(const h of [3.747,4.698]){
  c.box(X,h,Z+1.341,2.804,.132,.178,brass)
  c.box(X,h,Z-1.341,2.804,.132,.178,brass)
  for(const k of pair)c.box(X+1.349*k,h,Z,.186,.133,2.871,brass)
 }
 for(const q of pair){
  c.box(X,4.229,Z+q*1.303,2.747,1.023,.19,spruce,WOOD)
  c.box(X+q*1.315,4.229,Z,.17,1.037,2.736,spruce,WOOD)
 }
 // A circular mechanical floor indicator over the landing arches.
 for(const h of [4.21,y+2.771]){
  c.face(X,Z,-PI/2);f.face(X,Z,-PI/2)
  c.round(0,h,1.421,.391,0,brass,16)
  c.round(0,h,1.435,.327,0,paper,20,FLAT,.238)
  for(let i=-3;i<=3;i++){
   const a=PI*i/6
   f.bar(.206*sin(a),h+.206*cos(a),.289*sin(a),h+.289*cos(a),1.463,.033,.038,steel)
  }
  f.bar(0,h,.241*(h>12?1:-1),h+.128,1.487,.043,.036,clay)
  c.round(0,h,1.498,.071,0,pitch,9)
 }
 c.face();f.face()
 // No open shaft at either landing. When you step off at the observation
 // level the car stays with you, ending flush with the figured bronze sill.
 c.box(1.297,y-.013,Z,.401,.075,2.593,brass)
 c.box(1.278,y+.024,Z,.344,.021,2.543,pitch)
 c.box(1.31,y+.039,Z,.264,.018,2.446,brass)
 for(const i of pair){
  c.box(1.347,y+1.341,Z+1.183*i,.223,2.789,.266,spruce,WOOD)
  c.box(1.233,y+1.396,Z+1.172*i,.122,2.741,.066,brass)
  c.box(2.651,y+.056,Z+1.166*i,2.634,.169,.284,pitch)
  c.box(2.642,y+1.043,Z+1.185*i,2.431,.111,.137,brass)
  c.box(2.651,y+2.591,Z+1.169*i,2.654,.186,.281,spruce)
  c.box(3.879,y+1.418,Z+1.188*i,.129,2.859,.179,spruce)
  for(let j=0;j<5;j++)f.box(1.715+.459*j,y+.591,Z+1.187*i,.058,1.033,.056,steel)
 }
 c.box(3.825,y+.464,Z,.292,.956,2.389,spruce,WOOD)
 c.box(1.343,y+2.731,Z,.236,.379,2.515,spruce)
 c.box(1.365,y+2.966,Z,.337,.143,2.662,brass)
 for(const i of pair)f.box(1.179,y+1.979,Z+1.162*i,.089,.137,.129,0xffdd95,FLAT,'frbl',1)
}
