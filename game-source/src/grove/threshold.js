// Terrazzo and Arts & Crafts metalwork at the five old campus walks.
// Inlays sit flush and follow the architecture. They never face the lens.
import {colours as C} from '../commons/workshop.js'
const {PI,sin,cos}=Math
const cream=0xecd8ae, brass=0xc49a55, green=0x2c6563, jade=0x1e4946,
 red=0xb54d39, rust=0x894331, ash=0x5f6061, sky=0x568490,
 slate=0x394c53, brassDark=0x8b6837, amber=0xf3c46b
const pair=[-1,1],turn=2*PI
function loom(v,y=0){
 const flat=(col,a,b,c,d,h=y)=>{
   const point=p=>[p[0],h,p[1]]
   v.q(point(a),point(b),point(c),d?point(d):null,col)
 }
 const tile=(x,z,r,h,c)=>flat(c,[x-r,z-h],[x-r,z+h],[x+r,z+h],[x+r,z-h])
 const disc=(r,inner,col,n=24,x=0,z=0,h=y)=>{
   for(let i=0;i<n;i++){
    const a=i*turn/n,b=(i+1)*turn/n
    const p=(t,s)=>[x+s*cos(t),z+s*sin(t)]
    flat(Array.isArray(col)?col[i%col.length]:col,p(b,r),p(a,r),p(a,inner),inner?p(b,inner):null,h)
   }
 }
 return {flat,tile,disc}
}
function bell(v){
 const {tile,disc}=loom(v,.015)
 tile(0,0,1.49,1.49,0x695843)
 const rim=loom(v,.022)
 rim.tile(0,0,1.464,1.464,0xc6ac85)
 for(const d of pair){
  for(const i of pair){
   const X=d*1.19,Z=i*1.19
   rim.flat(jade,[X-.209,Z],[X,Z+.209],[X+.209,Z],[X,Z-.209],.03)
   rim.flat(cream,[X-.112,Z],[X,Z+.112],[X+.112,Z],[X,Z-.112],.038)
  }
 }
 const ring=loom(v,.029)
 ring.disc(1.364,1.293,jade,36)
 ring.disc(1.293,1.069,[rust,red,cream],36)
 ring.disc(1.069,1.014,brassDark,36)
 ring.disc(1.014,0,green,36)
 // A bronze bell and its twelve hour marks.
 const {flat,disc:centre,tile:inlay}=loom(v,.036)
 for(let i=0;i<12;i++){
   const a=i*PI/6
   const xy=(u,r)=>[cos(a+u)*r,sin(a+u)*r]
   flat(i%3===0?amber:cream,xy(-.029,.955),xy(-.032,.798),xy(.032,.798),xy(.029,.955))
 }
 centre(.106,0,brass,8,0,.53)
 centre(.067,0,brass,8,0,-.534)
 inlay(0,.37,.519,.058,amber)
 for(const d of pair){
   flat(d===1?brass:amber,[0,-.512],[0,.278],[.447*d,.278],[.307*d,-.319])
 }
 const lip=loom(v,.043)
 lip.tile(0,.226,.426,.032,cream)
 lip.tile(-.169,-.123,.035,.182,cream)
}
function library(v){
 const {flat,tile}=loom(v,.017)
 tile(0,0,1.74,1.241,slate)
 const edge=loom(v,.026)
 for(const d of pair){
  edge.tile(0,d*1.188,1.722,.018,brass)
  edge.tile(d*1.688,0,.016,1.167,brass)
  // Leaves opened to the same page as the book in the tympanum.
  edge.flat(jade,[d*.036,-.411],[d*.036,.973],[d*1.39,.688],[d*1.39,-.838])
  edge.flat(brass,[d*.036,.973],[d*1.39,.688],[d*1.39,.592],[d*.036,.83],.03)
  edge.flat(d<0?cream:0xbda980,[d*.041,-.45],[d*.041,.754],[d*1.239,.477],[d*1.239,-.766],.034)
  const cut=loom(v,.043)
  for(let j=0;j<5;j++){
   const h=-.264+j*.192,s=j===4?.729:1.03
   cut.flat(ash,[d*.185,h],[d*.185,h+.034],[d*s,h+.081-s*.256],[d*s,h+.044-s*.256])
  }
 }
}
// A walk of stage lights. The four outer stars have one tarnished point
// where the ushers have always turned on their way to the box office.
function stage(v){
 const {tile}=loom(v,.016)
 tile(0,0,1.39,2,0x872c31)
 const edge=loom(v,.024)
 for(const d of pair){
   edge.tile(d*1.31,0,.034,2,brass)
   edge.tile(d*1.204,0,.013,2,cream)
   for(let i=-3;i<=3;i++)edge.disc(.044,0,i%2?brass:cream,6,d*1.082,i*.536)
 }
 for(let i=-1;i<=1;i++){
   for(let j=0;j<8;j++){
     const p=(t,h)=>[cos(t)*h,i*1.27+sin(t)*h]
     const a=j*PI*.25
     edge.flat(j%2?amber:brass,p(a-.393,.204),p(a,.536),p(a+.393,.204),p(a,0))
   }
 }
}
function orbit(v){
 const board=loom(v,.014)
 board.tile(0,0,1.47,1.47,slate)
 const inset=loom(v,.022)
 inset.tile(0,0,1.423,1.423,sky)
 inset.disc(1.27,0,slate,28,0,0,.028)
 for(let j=0;j<3;j++){
   const ring=loom(v,.034+.003*j),a=j*PI/3
   const p=(t,h)=>[cos(a)*h*cos(t)-sin(a)*h*sin(t)*.378,sin(a)*h*cos(t)+cos(a)*h*sin(t)*.378]
   for(let i=0;i<20;i++){
    const t=i*PI*.1,b=(i+1)*PI*.1
    ring.flat(cream,p(t,1.15),p(t,1.077),p(b,1.077),p(b,1.15))
   }
   const point=p(.59+j*PI,1.124)
   ring.disc(.091,0,amber,8,...point,.046)
 }
 inset.disc(.22,0,red,12,0,0,.042)
}
function petals(v){
 const rim=loom(v,.018)
 rim.disc(1.54,1.434,jade,24)
 rim.disc(1.434,1.267,[sky,cream,jade],24)
 rim.disc(1.267,0,0x477765,24)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  const p=(u,r)=>[cos(u+a)*r,sin(u+a)*r]
  const r=i%2?1.12:.928
  rim.flat(i%2?cream:jade,p(0,.0),p(.448,.67),p(0,r),p(-.448,.67),.026)
  rim.flat(i%2?0xbcb485:brass,p(0,.08),p(.057,.64),p(0,r*.93),p(-.057,.64),.034)
 }
 rim.disc(.192,0,brass,9,0,0,.042)
}
const artists={bell,archives:library,stage,till:orbit,glass:petals}
export function inlays(ctx,b){
 const maker=artists[b.id]
 if(!maker)return
 const [x,z]=ctx.w.offset(b,0,b.d*.5+(b.id==='stage'?2.205:1.995))
 const v=ctx.v.at(x,b.y,z,-b.rot,48,2.71,b.name+' · floor mosaic')
 maker(v)
}
