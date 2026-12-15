// Canadian field stations share a palette of shellacked ash and matte
// copper. Tall operable lights admit cool air above the tropical beds.
import {BOARD,WOOD,SLATE,SEAM,FLAT,ASHLAR} from './fabric.js'
import {numbers,plaque} from './paint.js'
const {PI,sin,cos,round,min,max}=Math
const spruce=0x315346,jade=0x449483,oak=0xc18150,maple=0xe1b179,pewter=0x7f9791,
 dark=0x23343d,linen=0xffefd6,brass=0xa78451,black=0x1b2a33,slate=0x38535b,
 clay=0xbe4e2b,paper=0xf4e6d0,glass=0xb3efe7
const sides=[-1,1]
export function conservatory(s){
 const {core:c,fine:f,glass:g,b,cap}=s
 const x=b.w*.5+.234,t=b.d*.5+.292,y=cap+.052
 const royal=b.id==='glass',colour=royal?spruce:slate,W=b.w+.468
 const m=royal?3.831:2.776
 const n=max(4,round(W/2.484)),spacing=W/n
 const curve=royal?[[-t,y],[-t*.746,y+m*.732],[-t*.361,y+m],[-t*.204,y+m*1.079],
  [-t*.204,y+m*1.48],[t*.109,y+m*1.48],[t*.109,y+m*1.101],[t*.426,y+m],[t*.754,y+m*.76],[t,y]]:
  [[-t,y],[0,y+m],[t,y]]
 for(let i=0;i<curve.length-1;i++){
  const [a,h]=curve[i],[u,k]=curve[i+1]
  const opening=royal&&(i===3||i===5)
  if(opening){
   // Hinged clerestory lights.
   for(let j=0;j<n;j++){
    const L=-x+j*spacing,R=L+spacing,z=a+(i===3?-.537:.537)*(j%3===0?1:.324)
    const top=max(h,k),bottom=min(h,k)
    g.q([L,bottom,z],[R,bottom,z],[R,top,a],[L,top,a],glass)
    c.box((L+R)/2,bottom,z,spacing,.097,.061,pewter)
   }
  }else{
   // Single pane slopes cast coloured reflected ribbons through the arcade.
   g.q([-x,k,u],[x,k,u],[x,h,a],[-x,h,a],glass)
   c.box(0,h,a,W+.38,.138,.138,colour)
   if(Math.abs(u-a)>1){
    const r=round(Math.abs(u-a)/.982)
    for(let j=1;j<r;j++)f.box(0,h+(k-h)*j/r,a+(u-a)*j/r,W,.069,.076,pewter)
   }
  }
  for(const obj of [f,c,g])obj.face(0,0,PI/2)
  if(!opening){
   for(const dir of sides){
    const axis=dir*x
    if(h>y+.001||k>y+.001)g.q([-u,y,axis],[-a,y,axis],[-a,h,axis],[-u,k,axis],glass)
    if(h>y+.001)c.box(-a,(h+y)*.5,axis,.168,h-y,.168,colour)
    const cuts=round(Math.abs(u-a)/1.189)
    for(let i=1;i<cuts;i++){
     const A=a+(u-a)*i/cuts,H=h+(k-h)*i/cuts
     f.box(-A,(y+H)*.5,axis,.066,H-y,.066,pewter)
    }
   }
  }
  for(let j=0;j<=n;j++){
   const Z=spacing*(j-n/2)
   c.bar(-a,h,-u,k,Z,.184,.163,colour)
   if(j===0||j===n)continue
   if(!opening)f.bar(-a,h+.021,-u,k+.021,Z+.5*spacing,.078,.082,pewter)
   if(j%3===0)c.bar(-a,h-.181,-u,k-.181,Z,.281,.16,oak,WOOD)
  }
  for(const obj of [f,c,g])obj.face()
 }
 for(const j of sides){
  c.box(0,y-.067,j*t,W+.441,.211,.381,colour)
  c.box(j*x,y-.077,0,.26,.226,t*2,oak)
  c.box(0,y-.222,j*t,W+.453,.117,.415,jade)
  c.box(j*x,y-.229,0,.322,.106,t*2,jade)
 }
 for(let j=0;j<=n;j+=3){
  const X=spacing*(j-n/2)
  c.box(X,y-.062,0,.139,.177,t*2+.32,oak,WOOD)
  if(j>0&&j<n){
   c.box(X,y+m*.5,0,.123,m,.136,oak,WOOD)
   for(const dir of sides){
    f.face(0,0,PI/2)
    f.bar(dir*t*.671,y,0,y+m,X,.075,.067,brass)
    f.face()
    f.box(X,y-.321,dir*t*.238,.074,.651,.074,dark)
    f.turn(X,y-.659,dir*t*.238,.199,.068,.144,7,brass)
    f.turn(X,y-.872,dir*t*.238,.142,.113,.225,8,0xffeac1,FLAT,0,true,1)
   }
  }
 }
 for(let i of sides){
  const x=b.w*.5-.839
  c.turn(x*i,.106,t+.132,.104,.095,y,7,jade)
  f.turn(x*i,.093,t+.132,.159,.161,.381,7,pewter)
 }
 numbers(f,s.year,-1.933,1.881,t+.091,.243)
 if(royal)plaque(f,'ecology',1.919,1.623,t+.102,1.239,.653)
}
function dome(c,f,x,y,z,r,col,t,turn=0){
 c.turn(x,y,z,r*1.14,r*1.14,.891,24,pewter,ASHLAR)
 c.turn(x,y+.889,z,r*1.159,r*1.159,.255,24,dark)
 c.turn(x,y+1.147,z,r*1.086,r*1.086,.482,24,paper)
 c.turn(x,y+1.623,z,r*1.112,r*1.112,.117,24,slate)
 y+=1.75
 const p=14
 for(let j=0;j<6;j++){
  // A quarter circle swept around the vertical axis, save for the
  // two leaves of the open shutter and a polished telescope between.
  const a=PI*j/12,b=PI*(j+1)/12
  const h=y+r*sin(a),k=y+r*sin(b),u=r*cos(a),w=r*cos(b)
  for(let i=0;i<2*p;i++){
   const A=turn+i*PI/p,B=turn+(i+1)*PI/p
   const split=(i<2||i>=2*p-2)&&j<5
   const c0=[x+u*sin(A),h,z+u*cos(A)],c1=[x+u*sin(B),h,z+u*cos(B)]
   const c2=[x+w*sin(B),k,z+w*cos(B)],c3=[x+w*sin(A),k,z+w*cos(A)]
   c.q(c0,c1,c2,j===5?null:c3,split?black:col,split?FLAT:t)
   if(i%2===0&&!split||i===2*p-2){
    f.face(x,z,A+PI/2)
    f.bar(-u,h,-w,k,0,.081,.092,slate)
   }
   if(i===2||i===2*p-2){
    c.face(x,z,A+PI/2)
    c.bar(-u-.06,h,-w-.06,k,0,.164,.185,pewter)
    c.face()
   }
  }
 }
 f.face()
 c.turn(x,y+r-.093,z,r*.07,r*.062,.21,12,slate)
 const A=r*.716,B=.69*r
 const ends=[[.31,.213,dark],[.961,.215,paper],[.984,.237,brass],[1.31,.223,linen],[1.369,.263,slate],[1.39,.236,black],[1.394,.201,0x395476]]
 function point(a,t,v){
  const X=x+r*v*cos(a),Y=y+A*t+r*.681*v*sin(a),Z=z+B*t-r*.716*v*sin(a)
  return [x+(X-x)*cos(turn)+(Z-z)*sin(turn),Y,z+(Z-z)*cos(turn)-(X-x)*sin(turn)]
 }
 for(let j=1;j<ends.length;j++){
  const [A,u]=ends[j-1],[B,v,C]=ends[j]
  for(let i=0;i<16;i++){
   const a=i*PI/8,b=a+PI/8
   c.q(point(a,A,u),point(b,A,u),point(b,B,v),point(a,B,v),C)
   if(j===ends.length-1)c.q(point(a,B,v),point(b,B,v),point(0,B,0),null,C)
  }
 }
}
export function observatory(s){
 const {core:c,fine:f,b,cap}=s
 const field=b.id==='stars'
 const radius=b.w*(field?.317:.296)
 dome(c,f,0,cap+.146,0,radius,field?paper:jade,field?FLAT:SEAM,field?0:-1.317)
 if(field)dome(c,f,b.w*.362,cap+.146,b.d*.313,2.051,jade,SEAM)
}
