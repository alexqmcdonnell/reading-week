import {VINE} from './peal.js'
// Virginia creeper reaches the eaves on the sheltered walls while other
// plants have already begun to lose their leaves. These silhouettes change
// with elevation, age, exposure and distance. Fine veins are the last cut.
import {rng} from '../shore.js'
import {WOOD,FLAT,STONE} from './fabric.js'
const {PI,sin,cos,max,min,round,abs}=Math
const colours=[
 [0x99402d,0xb23421,0xd34029,0xc8562f,0x8d3924,0xe67335],
 [0x943727,0xc84522,0xd78029,0xdf8637,0xc6942d,0xd6a043],
 [0x79312c,0x9b2f2c,0xb03223,0xb34424,0xc55327,0x7c3b2f],
 [0x784929,0x928038,0xa99533,0xc85d20,0xa0542b,0xcc852d]
]
// Front-edge signatures. Negative for left and positive for right. Other
// walls borrow the reflected stem, occasionally continuing around corners.
const fronts={
 archives:[-.99,.68],bell:[-.52,.98],finch:[-.93,.63],eden:[.84],chapel:[-.73,.34],
 stage:[.54],works:[-.33],mill:[-.49],ranger:[.78],maple:[.71],prints:[.54],cottage0:[-.59],
 cottage3:[-.74],wool:[.72],flock:[-.46],sleeves:[.62],cottage2:[.42],runes:[.71],owl:[-.43]
}
const backs={bike:.51,pub:-.7,butter:.37,covert:.73,discs:-.81,harvey:-.61,lark:.84,mugs:-.52,union:.59}
function creeper(s,a,v,R){
 const f=s.fine,c=s.core,m=s.big
 const d=v>0?1:-1,palette=colours[round(R()*17)%4],cap=s.cap
 // Leave headroom and glazing clear at the shop fronts.
 const corner=d*(a.L*.5-.287),height=(cap-.39)*abs(v)
 const z=(m?.39:.357)+(s.ribbon?.271:0)
 const n=max(2,round(height/.396)),full=height>6.1
 const roots=m?.449:.277
 let l=corner,h=.12
 const pick=(u=0)=>palette[max(0,min(5,round(R()*4+.7-u)))]
 function leaf(x,y,o,r,b,col,large){
  const u=sin(b)*r,v=cos(b)*r
  const p=(k,h,t=0)=>[x+u*k+v*h,y-v*k+u*h,o+t]
  if(!large){
   f.q(p(1,0),p(.032,.734),p(-.69,0),p(-.173,-.645),col,VINE)
   return
  }
  const mid=p(0,0,.024)
  // Pointed overlapping leaflets. Counterclockwise winding to the path.
  f.q(p(.88,0),p(.26,.76),p(-.42,.58),mid,col,VINE)
  f.q(mid,p(-.42,.58),p(-.63,0),p(-.42,-.54),col,VINE)
  f.q(p(-.42,-.54),p(.23,-.69),p(.88,0),mid,large?pick(1):col,VINE)
  if(large){
   f.q(p(.312,.237),p(0,1.11),p(-.38,.538),null,pick(1),VINE)
   f.q(p(.116,-.235),p(-.339,-.482),p(-.013,-1.029),null,pick(1),VINE)
  }
 }
 for(let i=0;i<n;i++){
  const t=(i+1)/n,k=.99-t
  const y=.112+t*height,X=corner+.191*sin(t*13.731)-d*(.036+.231*sin(t*6.11)**2)
  const reach=roots*(.37+.591*R()+.779*t+.411*sin(5.817*t)**2)
  // Brown twig and a ground of shadow under the mass.
  f.bar(l,h,X,y,z-.022,.026+.039*k,0,0x614228)
  if(i>0){
   const dx=reach*.768
   const c0=palette[0]
   c.q([l-.72*dx,h-.242,z],[l+.721*dx,h-.106,z+.009],[X+dx,y+.132,z+.037],[X-dx,y+.024,z+.012],c0,VINE)
   if(m&&i%2===0){
    const A=X-d*dx,B=A-d*reach
    if(d>0)c.q([B,h-.062,z+.011],[A,h-.11,z+.016],[A+.058,y+.068,z+.047],[B+.023,y+.028,z+.045],c0,VINE)
    else c.q([A,h-.123,z+.014],[B,h-.069,z+.018],[B-.021,y+.059,z+.034],[A-.064,y+.103,z+.048],c0,VINE)
   }
  }
  const density=m?7:5
  for(let j=0;j<density;j++){
   const side=j/(density-1)
   const r=(.166+.087*R())*(i?.991:.62)
   const x=X+(side-.5)*reach*1.78-d*R()*.129
   leaf(x,y-R()*.371,z+.087+R()*.059,r,(side-.5)*1.62,pick(),j%3===0)
  }
  if(full&&i>2&&i%3===0||!full&&i===n-2){
   const arm=reach*(1.047+R()*1.275)+(s.trade?.0:.246)
   const steps=round(arm/.218)
   let x=X-d*.283
   for(let j=0;j<steps;j++){
    const u=j/steps,A=x-d*.211,b=y-.246*u+.129*sin(3.93*u)
    f.bar(x,b-.028,A,b-.067,z+.067,.024,0,0x68442e)
    leaf(A,b-.131,z+.11+R()*.058,.14+.069*R(),-d*.8,pick(),j%3===0)
    if(j%2)leaf(x,b+.031,z+.198,.196,-d*1.73,pick(),false)
    if(j>1&&j===steps-2){
     let len=.38+.851*R()
     const X=r=>A+.06*sin(r*9.191)
     for(let r=0;r<len;r+=.187){
      const u=X(r),v=X(r+.187)
      f.bar(u,b-r-.13,v,b-r-.319,z+.097,.018,0,0x804b2c)
      if(R()<.754)leaf(v+sin(r*33)*.08,b-r-.254,z+.156,.131-.046*r,.8*sin(r*17),pick(),false)
     }
    }
    x=A
   }
  }
  l=X;h=y
 }
 // A late flush follows one of the outgoing joints in the belt course.
 if(full&&v>.86){
  const w=min(a.L*.144,4.97),n=round(w/.236),Y=s.b.ceiling-.184
  for(let j=1;j<n;j++){
   const t=j/n,r=Y-.129*sin(4.16*t)
   const x=corner-j*.236
   leaf(x,r,z+.162,.184+.08*R(),-.487,pick(),j%3===0)
   if(j<.63*n)leaf(x,r-.221,z+.183,.159+.092*R(),.346,pick(1),false)
  }
 }
}
function pipe(s,a,d,R){
 const f=s.fine,L=a.L,H=s.cap-.469,x=d*(L*.5-.178)
 const paint=s.harbour?0x4c4843:s.big?0x436158:s.trade?0x4a3634:0x655045,
  brass=s.era===1?0xa27947:0x844b34,dark=0x2c3435
 f.box(x,H*.5+.027,.423,.107,H-.037,.139,paint,FLAT,'frl')
 f.box(x,H*.5,.492,.068,H-.107,.043,paint,FLAT,'frl')
 for(let j=1;j<H;j+=2.137){
  f.box(x,j,.423,.143,.092,.222,brass,FLAT,'frltu')
  f.box(x,j+.074,.417,.189,.04,.111,dark,FLAT,'frl')
 }
 f.box(x,H-.036,.454,.237,.231,.256,paint)
 f.box(x,H+.102,.454,.324,.082,.382,brass)
 f.box(x,H+.215,.394,.311,.135,.303,dark)
 f.box(x,.145,.516,.177,.182,.259,dark)
 f.box(x,.11,.592,.214,.143,.158,paint)
 f.box(x,.119,.674,.119,.068,.028,0x271d1a,FLAT,'f')
}
function rosette(f,x,y,z,R){
 // Mortar plugs and bolts from a previous occupancy.
 const col=R()>.45?0x7a634d:0x424738
 f.round(x,y,z,.083,0,col,7)
 f.round(x,y,z+.013,.047,0,0x82604a,6)
 f.round(x-.006,y+.008,z+.022,.022,0,0xb18a63,5)
}
export function seasons(s){
 if(s.era>=4||s.shed||s.form==='light')return
 const {b,core:c,fine:f}=s
 const R=rng('winter vine '+b.id),nodes=fronts[b.id],rail=backs[b.id]
 for(const a of s.sides){
  const side=a.side
  c.face(a.U,a.V,a.a);f.face(a.U,a.V,a.a)
  if(side==='front'&&nodes)for(const n of nodes)creeper(s,a,n,R)
  if(side==='back'&&rail)creeper(s,a,rail,R)
  if(f.v<52071&&nodes&&side==='right'&&R()>.29)creeper(s,a,-.349-R()*.442,R)
  if(s.era<3&&b.kind!=='barn'&&side!=='left'&&side!=='right'){
   const d=side==='back'||s.trade?1:-1
   if(!nodes||side==='back'||nodes.every(n=>n*d<0))pipe(s,a,d,R)
   if(s.big&&side==='back'&&!rail)pipe(s,a,-d,R)
   const y=b.ceiling-.468
   for(let j=1;j<a.n;j++){
    if(j%2===0||a.L/a.n<3.09||R()>.62)continue
    const X=(j-a.n*.5)*a.m
    rosette(f,X,y,.351,R)
   }
  }
 }
 c.face();f.face()
}
