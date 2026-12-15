// From inside the same opening. The building's era determines the
// joinery at hand-height, the window return and the roof support.
import {liningPlane} from './finishes.js'
import {samples,threads} from '../rooms/samples.js'
import {Sheet,ASHLAR,WOOD,BOARD,FLAT} from './fabric.js'
const {PI,sin,cos,min}=Math
const both=[-1,1],walnut=0x604032,claret=0x862935,cream=0xffeece,paper=0xe5d6bc,ashlar=0xcab69d
// Deliberately slender, partly gilded steel around the inlaid arches.
function arc(room,x,y,r,trim,edge){
 let u=-1,v=0
 for(let i=1;i<=10;i++){
  const a=PI*(1-i*.1),m=cos(a),n=sin(a)
  const A=[x+r*u,y+r*v,.224],B=[x+r*m,y+r*n,.224]
  const C=[x+(r+.118)*m,y+(r+.118)*n,.224],D=[x+(r+.118)*u,y+(r+.118)*v,.224]
  room.q(A,B,C,D,trim)
  u=m;v=n
 }
 room.box(x,y+r+.065,.247,.206,.263,.089,edge,FLAT,'frlu')
}
export function joinery(s,a,x,w,sill,crown,door,arch){
 const f=s.lining,r=w*.5,h=crown-sill
 const [base,trim,edge,inlay]=s.lacquer
 const full=s.big&&!s.stark,old=full&&s.era===1
 const side=s.trade&&!door&&a.side==='front'
 const colour=old?trim:base
 x=-x
 if(door)entrance(s,a,r,crown)
 // Thin jamb mouldings on the room side of each real bay.
 if(arch)arc(f,x,crown,r,trim,edge)
 else{
  f.box(x,crown+.058,.215,min(a.m-.017,w+.33),.153,.096,colour,FLAT,'ftu')
  if(door||side)f.box(x,crown+.141,.263,w+.26,.042,.057,inlay,FLAT,'f')
 }
 if(!door)f.box(x,sill-.028,.221,min(a.m-.031,w+.269),.097,.207,old?ashlar:trim,FLAT,'ftu')
 for(const i of both){
  const x1=x+i*(r+.058)
  f.box(x1,sill+h*.5,.213,.126,h,.106,colour,FLAT,'frl')
  if(full||door){
   f.panel(x1,sill+h*.5,.271,.026,h,inlay)
   f.box(x1,crown-.047,.256,.184,.168,.092,edge,FLAT,'frl')
  }
 }
}
// Dados under the windows, simple pier capitals and a return of the
// exterior palette. No volume is allowed to obstruct an actual door.
export function raisedPanel(s,a){
 const f=s.lining,h=s.b.ceiling
 const [base,trim,edge,inlay,upper]=s.lacquer
 const old=s.big&&!s.stark
 const trade=s.trade&&a.side==='front'
 const height=s.stark?.296:trade?.374:.802
 const n=a.n,m=a.m
 const wide=a.L-.352
 const mould=h-(old?.286:.349)
 if(s.form!=='glass'){
  f.box(0,mould+.127,.217,wide,.24,.124,upper,BOARD,'fu')
  f.box(0,mould,.257,wide,.084,.191,edge,FLAT,'fut')
  f.panel(0,mould+.068,.292,wide,.041,inlay)
 }
 for(let j=0;j<n;j++){
  if(a.hasDoor&&j*2===n-1)continue
  const X=(j+.5-n*.5)*m
  liningPlane(s,X,m,height)
  f.box(X,height-.046,.221,m,.118,.089,edge,FLAT,'ftu')
  if(!s.stark){
   for(let k=0;k<3;k++){
    const x=X+(k-1)*m*.331
    f.box(x,height*.505,.221,.084,height*.718,.042,old?walnut:trim,FLAT,'f')
   }
   f.panel(X,height-.091,.268,m-.143,.021,inlay)
  }
 }
 const pillar=old?.354:s.stark?.21:.149
 for(let j=1;j<n;j++){
  const x=(j-n/2)*m
  f.box(x,h*.5,.213,pillar,h,.13,old?paper:trim,old?ASHLAR:WOOD,'frl')
  f.box(x,height*.529,.225,pillar+.061,height*1.116,.17,base,WOOD,'frlt')
  if(s.form==='glass')continue
  f.box(x,mould-.089,.264,pillar+.126,.149,.124,upper,FLAT,'frlu')
  if(old){
   f.box(x,mould-.197,.244,pillar+.268,.135,.111,ashlar,FLAT,'frlu')
   f.panel(x,mould-.239,.317,pillar+.254,.046,inlay)
   f.box(x,height+.011,.218,pillar+.118,.171,.228,ashlar,FLAT,'frltu')
   f.panel(x,(mould+height)*.5,.289,.067,mould-height-.319,ashlar)
  }
 }
}
export function beginLining(s){
 s.lining??=new Sheet()
}

// The original seven-by-seven swatches. Each stitch has two folds,
// matching the tiny thread on the character's scarf.
function sampler(f,word,x,y,w,edge,trim){
 const p=w*.109
 f.box(x,y,.258,w,w,.088,edge,WOOD,'frltu')
 f.panel(x,y,.31,w-.025,w-.025,trim)
 f.panel(x,y,.318,w-.047,w-.047,0x283c4b,BOARD,.069)
 for(let i=-3;i<=3;i++){
   const a=x+i*p*1.144,b=y-w*.476
   f.q([a-p*.31,b-p*.614,.314],[a+p*.237,b-p*.543,.314],
       [a+p*.294,b,.314],[a-p*.286,b,.314],i%2?0xd5ac7b:cream)
 }
 for(const d of both){
   f.panel(x+d*.423*w,y,.326,p*.21,p*6.94,cream)
   f.panel(x,y+d*.421*w,.326,p*6.84,p*.21,cream)
 }
 for(let i=0;i<49;i++){
   if(word[i]==='0')continue
   const X=x+(i%7-3)*p,Y=y+(3-(i/7|0))*p,c=threads[+word[i]]
   const at=(a,b)=>[X+a*p,Y+b*p,.33]
   f.q(at(-.477,-.286),at(0,-.478),at(0,.294),at(-.477,.478),c,FLAT,null,.143)
   f.q(at(0,-.478),at(.477,-.286),at(.477,.478),at(0,.294),c,FLAT,null,.291)
 }
}

// Opposite halves of a keepsake. A student bought a minute for a
// sweetheart. Jubilee kept the time, Wren kept the pressed violet.
function keepsake(f,x,y,r,flower){
 const tan=0xf7ca75,fern=0x194b41,brass=0xd89342
 f.round(x,y+r*1.173,.293,r*.262,r*.138,brass,12)
 f.panel(x,y+r,.3,r*.37,r*.193,tan)
 f.round(x,y,.307,r,0,0x583729,21)
 f.round(x,y,.316,r*.949,0,brass,21,FLAT,.169)
 f.round(x,y,.324,r*.863,0,fern,21)
 if(!flower){
   for(let i=0;i<12;i++){
     const a=PI*i/6
     f.round(x+sin(a)*r*.709,y+cos(a)*r*.709,.331,r*(i%3?.059:.087),0,tan,5,FLAT,.147)
   }
   for(const [fraction,length,z] of [[3/60,.733,.338],[4.05/12,.557,.344]]){
     const a=fraction*PI*2
     f.bar(x,y,x+sin(a)*r*length,y+cos(a)*r*length,z,r*.114,.005,cream)
   }
   f.round(x,y,.349,r*.137,0,brass,8)
   return
 }
 for(let i=0;i<5;i++){
   const at=(t,k)=>[x+r*k*sin((i+t)*PI*.4),y+r*k*cos((i+t)*PI*.4),.337]
   const p=at(0,.735),o=[x,y,.337]
   f.q(o,at(.371,.454),at(.246,.713),p,0xd19cfc,FLAT,null,.163)
   f.q(o,p,at(-.236,.675),at(-.398,.447),0x9956b5,FLAT,null,.166)
 }
 f.round(x,y,.347,r*.171,0,0xffdb7c,8,FLAT,.121)
}

// From the same exchange as the flying parcel. These two reliefs
// show two different ways to balance the very first load at the desk.
function shipment(f,x,y,r,outer){
 const pine=0x164a36,red=0xba3828,gold=0xfeb933
 for(const i of both){
   f.bar(x,y-.064*r,x+i*r*.534,y+.814*r,.204,.016,0,pine)
 }
 for(const i of [-1,1,0]){
   const X=x+i*r*.518,Y=y+r*(i?.665:1.061)
   f.round(X,Y,.214,.337*r,0,i<0?red:i?gold:pine,11,FLAT,.144)
   f.round(X-.116*r,Y+.132*r,.225,.061*r,0,cream,6,FLAT,.183)
 }
 f.panel(x,y-.149*r,.21,2*r,.094*r,pine)
 f.round(x,y-.153*r,.222,.138*r,0,0xa03d2a,8)
 for(const d of both){
   for(let j=1;j<=2;j++){
     const X=x+r*j*.406*d
     const two=(j===2)===outer
     f.panel(X,y-.416*r,.213,.042*r,.531*r,pine)
     f.panel(X,y-1.049*r,.221,.334*r,.214*r,claret)
     f.panel(X,y-.935*r,.226,.375*r,.064*r,pine)
     f.round(X,y-.785*r,.239,.13*r,0,pine,8)
     if(two)f.round(X,y-.514*r,.239,.13*r,0,pine,8)
   }
 }
}

// A pair of shallow inlaid panels, confined to the existing plaster
// either side of the entrance. No marks cross an opening.
function entrance(s,a,r,crown){
 const {mark,dado}=s.finish
 const f=s.lining,old=s.big&&!s.stark
 const [base,,edge,inlay]=s.lacquer
 const width=(a.m*.5-r)-(old?.416:.326)
 if(width<.156)return
 for(const side of both){
   const x=side*(r+.187+width*.5)
   const high=dado[1]
   const w=width+.117
   liningPlane(s,x,w,high)
   f.panel(x,high-.049,.231,w,.097,edge)
   f.panel(x,high+.024,.236,w,.043,inlay)
   const u=min(.452,width*.463),y=(high+crown)*.5+.049
   // The card added to Anya's box after the visit has an original.
   // Always look for the fastening on the left as you come back out.
   if(a.side==='front'&&side===-1){
     const sample=samples.find(t=>t.place===s.b.id)
     if(sample){
       const low=mark==='sun'
       const height=low?1.117:mark==='tide'?2.195:1.588
       const span=min(.708,width+(old?.221:.174))
       const X=-(r+(a.m*.5-r-span)*.583+span*.5)
       sampler(f,sample.word,X,height,span,edge,inlay)
       if(mark==='stitch')continue
     }
   }
   if(!mark||width<.22)continue
   if(a.side==='front'&&side===1&&(s.b.id==='bell'||s.b.id==='archives')){
     keepsake(f,x+.04,1.812,min(.241,width*.5+.069),s.b.id==='archives')
   }
   // Inset timber panels at the billiard room and the old library.
   if(mark==='panels'||mark==='league'){
     const h=crown-high-.311
     f.panel(x,y,.203,2*u,h,edge)
     f.panel(x,y,.213,2*u-.05,h-.07,inlay)
     f.panel(x,y,.224,2*u-.087,h-.112,base,WOOD)
     for(const t of both)f.panel(x,high*.49+t*.34,.234,1.54*u,.043,inlay)
     // Each brass and maple boss bears the pitch of an eight-peg board.
     // The player can play the full-size original at the Late Fee.
     if(mark==='league'){
       const a=min(u*.785,h*.379)
       f.round(x,y,.233,a,.861*a,inlay,8,FLAT,.147,PI/8,PI*2.125)
       f.round(x,y,.24,.816*a,0,0xe6b678,18)
       f.round(x,y,.249,.547*a,.491*a,edge,17)
       f.round(x,y,.249,.122*a,0,edge,8)
       for(let j=0;j<8;j++){
        const k=(j+.5)*PI/4
        f.round(x+cos(k)*.328*a,y+sin(k)*.328*a,.252,.057*a,0,edge,5)
       }
       f.round(x+side*.341*a,y+.488*a,.261,.204*a,0,side<0?0x2a5182:claret,9)
       f.round(x-side*.433*a,y-.391*a,.261,.18*a,0,cream,9)
     }
   }else if(mark==='sun'||mark==='fan'){
     const deco=mark==='fan',k=deco?1.45:1
     const Y=y-u*.68,n=deco?7:9
     for(let i=0;i<n;i++){
       const point=j=>{
         const t=j*PI/n,scale=deco?u*(1+.54*sin(t)):u
         return [x+scale*cos(t),Y+k*scale*sin(t),.204]
       }
       f.q([x,Y,.204],point(i),point(i+1),null,i%2?inlay:base)
     }
     f.round(x,Y,.215,u*.39,0,deco?cream:inlay,8,FLAT,.12,0,PI)
     f.panel(x,Y-.024,.216,2*u,.046,edge)
     for(const i of both)f.panel(x+i*u*.278,Y-.145,.218,u*.435,.037,inlay)
     // Seven encores for the gull at the opening night of Huntsman.
     if(deco&&s.b.id==='stage'){
       const p=(a,b)=>[x+u*a,Y+u*b,.23]
       f.q(p(0,.699),p(-.286,1.053),p(-.867,1.186),null,cream,FLAT,null,.317)
       f.q(p(.869,1.394),p(.286,1.23),p(0,.699),null,cream,FLAT,null,.317)
     }
   }else if(mark==='wheat'){
     // Sun-baked wheat on both sides of the bakery door. The dark
     // ground recalls a baker's peel, with the handle disappearing low.
     f.panel(x,y,.199,1.63*u,1.175,base)
     f.round(x,y+.583,.2,u*.815,0,base,7,FLAT,0,0,PI)
     f.panel(x,y-.143,.219,.028,.724,inlay)
     for(const d of both)for(let j=0;j<4;j++){
        const A=x+d*u*.344,B=y-.269+j*.169
        f.q([A,B+.053,.222],[A-u*.289,B-d*.115,.222],[A,B-.077,.222],[A+u*.289,B+d*.115,.222],d>0?cream:inlay)
     }
     f.q([x,y+.57,.222],[x-u*.141,y+.42,.222],[x,y+.276,.222],[x+u*.141,y+.42,.222],cream)
   }else if(mark==='rim'||mark==='vinyl'||mark==='porthole'){
     const vinyl=mark==='vinyl',rim=mark==='rim'
     f.round(x,y,.204,u,0,vinyl?0x282430:inlay,12)
     f.round(x,y,.215,u*.782,0,rim?cream:vinyl?0x463e3a:edge,12)
     if(rim){
       for(let i=0;i<4;i++){
         const a=i*PI/4,dx=u*.777*cos(a),dy=u*.777*sin(a)
         const U=.019*sin(a),V=.019*cos(a)
         f.q([x-dx+U,y-dy-V,.226],[x+dx+U,y+dy-V,.226],[x+dx-U,y+dy+V,.226],[x-dx-U,y-dy+V,.226],edge)
       }
     }else if(!vinyl)f.panel(x,y-.063,.227,u*1.22,.044,cream)
     f.round(x,vinyl||rim?y:y+u*.184,.236,u*(rim?.24:vinyl?.378:.213),0,vinyl?claret:inlay,7)
     if(vinyl){
       for(const i of [0,PI]){
         f.round(x,y,.242,.917*u,.429*u,0x73818a,5,FLAT,.156,i+.684,i+.919)
         f.round(x,y,.242,.864*u,.482*u,0xbda87e,3,FLAT,.186,i+1.082,i+1.162)
       }
       f.round(x,y,.246,.109*u,0,cream,7)
     }else if(rim&&s.b.id==='bike'){
       f.round(x,y,.22,u*.976,u*.817,0xbd3924,19)
       f.round(x,y,.247,u*.127,0,0xac2d25,8)
     }
   }else if(mark==='tide'){
     f.panel(x,1.346,.218,w,.126,0xf4bf51,WOOD)
     for(const i of both)f.round(x+i*w*.358,1.346,.232,.027,0,edge,6)
     for(let i=0;i<3;i++)f.panel(x+side*u*.051*i,1.6+i*.104,.211,u*(1.376-i*.265),.036,base)
   }else if(mark==='post'){
     shipment(f,x,y,min(.394,u+.039),side>0)
   }else if(mark==='comb'){
     const r=u*.582
     for(let j=0;j<5;j++){
       const X=x+(j%2?1:-1)*r*.773,Y=y+r*(j-2)*.902
       f.round(X,Y,.204,r,.75*r,0x874426,6)
       if(j===1||j===4)f.round(X,Y,.215,r*.69,0,0xffad2e,6,FLAT,.25)
     }
   }else if(mark==='stack'){
     for(let i=0;i<6;i++){
       const span=u*(.747+i*.204)
       f.panel(x+side*(u-span*.5),y+.365-i*.136,.204,span,.063,i===1?inlay:base)
     }
   }else if(mark==='spire'){
     for(let i=-1;i<=1;i++){
       const h=i?.617:1.074
       f.panel(x+i*u*.664,y,.204,u*.408,h,edge)
       f.panel(x+i*u*.664,y,.216,.038,h*.81,inlay)
     }
   }else if(mark==='kite'||mark==='stitch'||mark==='stamp'){
     const n=mark==='kite'?1:3
     if(n===1&&s.b.id==='kite'){
       for(let j=0;j<3;j++){
         const Y=y-u*(1.978+j*.318),X=x+side*u*.172*j
         for(const d of both)f.q([X,Y,.221],[X+u*d*.227,Y-u*d*.129,.221],
              [X+u*d*.271,Y+u*d*.09,.221],null,j%2?base:inlay)
       }
     }
     for(let j=0;j<n;j++){
       const Y=y+.335*(j-(n-1)/2),w=n===1?u*.84:u*.451,h=n===1?u*1.42:.137
       f.q([x,Y+h,.206],[x-w,Y,.206],[x,Y-(n===1?1.41:1)*h,.206],null,j===1?edge:base)
       f.q([x,Y+h,.206],[x,Y-(n===1?1.41:1)*h,.206],[x+w,Y,.206],null,j===1?base:inlay)
     }
   }else if(mark==='peak'){
     const a=x+.332*u,d=x-.209*u
     f.round(a,y+.33*u,.201,.539*u,0,0xfeb054,11)
     f.q([a-.77*u,y-.511*u,.212],[x+u,y-.511*u,.212],[a+.137*u,y+.49*u,.212],null,inlay)
     const p=[d-.283*u,y+.141*u,.235],q=[d+.362*u,y+.016*u,.235]
     const peak=[d,y+.864*u,.235],cut=[d-.013*u,y+.298*u,.235]
     f.q([x-.98*u,y-.749*u,.223],[x+.712*u,y-.749*u,.223],[peak[0],peak[1],.223],null,base)
     f.q(p,cut,peak,null,cream)
     f.q(cut,q,peak,null,paper)
     f.panel(x,y-.794*u,.241,1.987*u,.035,edge)
   }else if(mark==='orbit'){
     for(const [dx,dy,k]of [[-.32,-.451,.53],[.22,-.15,1],[-.16,.344,.69]]){
       const X=x+side*u*dx,Y=y+dy
       f.panel(X,Y,.201,u*k,.047,inlay);f.panel(X,Y,.213,.046,u*k*1.4,cream)
     }
   }
 }
}
