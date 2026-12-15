// A student-built three-hole circuit in the orchard. The cider works
// supplies the loan crates; the metal shop bends the chain baskets.
import {fill,line,round,leaf,oval,text,pine} from '../commons/press.js'
const {cos,sin,PI,round:nearest,sqrt,atan2}=Math,tau=2*PI
const plum=0x8b3340,fox=0xd24026,sun=0xffbc27,paper=0xffecc2,milk=0xfffbde
const fir=0x153b39,ivy=0x255749,black=0x191d27,cedar=0x945532,iron=0x465957
const zinc=0xaeb8ae,birch=0xf3c980,honey=0xc47c41,blue=0x3e9cb2
const cherry='#a93035',cream='#ffe6b7',forest='#0a3535',gold='#ffc446',sky='#83c0c8'
function apple(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 line(c,forest,7,-6,-19,-3,-29,7,-36)
 oval(c,'#21806b',14,-29,12,5,.38)
 oval(c,cherry,-8,1,18,23,-.24)
 oval(c,cherry,8,1,18,23,.24)
 oval(c,'#ea6531',-8,-1,15,20,-.29)
 oval(c,cream,-13,-9,3,7,.48)
 c.restore()
}
export function cider(c,tile){
 const k=tile-16,index=k%3
 const hue=[cherry,'#216863','#bc6725'][index]
 const words=['First Pick','The Switch','Long Weekend']
 const f=(message,x,y,size,col=cream,width=212,type='Graduate,serif',style='400')=>text(c,message,x,y,size,col,width,type,style)
 fill(c,forest,0,0,256,256)
 if(k<=2){
    // A small course print. The two pale flight lines on the harder
    // holes deliberately suggest curving a disc around the pines.
    fill(c,cream,4,4,248,248)
    fill(c,forest,11,11,234,73)
    f('CIDER PRESS',128,37,31,gold,210)
    f('D I S C   G O L F',128,65,16)
    fill(c,hue,11,84,234,118)
    oval(c,forest,179,143,22,48,index===2?.213:-.27)
    if(index)pine(c,184,173,.62,forest)
    for(let j=0;j<9;j++){
      const a=j/8
      const dx=index?(index===1?-28:28)*sin(a*PI):0
      oval(c,gold,183+dx-17*a,185-a*78,2.69,3.41)
    }
    line(c,cream,3,157,102,157,116)
    fill(c,gold,153,97,16,9)
    oval(c,forest,63,140,45,46)
    f(String(index+1),64,140,83,cream,83,'serif','italic bold')
    f(['37 m','59 m','89 m'][index]+'  /  PAR '+(index+2),80,188,17,cream,117)
    f(words[index],128,225,34,forest,217,'Yellowtail,serif')
 }else if(k<6){
    fill(c,hue,0,0,256,256)
    for(let j=0;j<3;j++)fill(c,cream,0,31+j*22,256,9)
    oval(c,cream,128,128,110,110);round(c,forest,128,128,97,8)
    f('0'+(index+1),123,126,104,hue,158,'serif','italic bold')
    f('P A R  '+(index+2),128,192,22,forest,120)
 }else if(k===6){
    fill(c,cream,0,0,256,256)
    for(let i=0;i<8;i++){
      const x=i*32
      line(c,'#ebd199',2,x,0,x,256)
    }
    f('Pommes',128,51,59,forest,214,'Yellowtail,serif')
    round(c,cherry,127,144,68,4);round(c,cherry,127,144,73,2)
    apple(c,128,149,1.68)
    fill(c,forest,0,205,256,53)
    f('ON LOAN',128,231,34,gold)
 }else{
    fill(c,gold,0,0,256,256)
    f('TAKE ONE',128,50,44,forest,219)
    for(let i=0;i<3;i++){
      const y=153-i*26
      oval(c,forest,128,y+8,99,21,-.24)
      oval(c,[cream,sky,cherry][i],128,y,97,18,-.24)
    }
    f('RETURN BY WED.',128,218,25,forest,225)
 }
}
// At the orchard crossing a metal-shop offcut points down the line
// towards the first tee. The gold broadhead is visible from both paths.
function trailhead(ctx,g){
 const m=ctx.a,f=ctx.b
 const x=-219.6,z=149.7,y=g.world.height(x,z),yaw=-.241
 m.at(x,y,z,yaw,83,2.421,'Orchard crossing')
 f.at(x,y,z,yaw,39,2.52,'Hand-painted sign')
 m.box(0,.945,0,.123,2.21,.129,cedar)
 m.box(0,2.026,0,.171,.073,.177,fir)
 m.post(0,2.05,0,.131,.117,.008,birch,5)
 m.post(0,-.056,0,.247,.121,.097,iron,6)
 m.box(-.13,1.4,0,1.183,.643,.081,black)
 m.box(-.13,1.391,0,1.196,.557,.096,fir)
 for(const sign of [-1,1]){
    const face=sign===1?PI:0
    // A stylised basket in cream paint, with chainwork and an old disc.
    const panel=sign*.056,line=sign*.075
    f.plate(.184,1.39,panel,.511,.511,22,face,.096)
    f.box(-.37,1.341,line,.014,.311,.013,birch)
    f.box(-.37,1.487,line,.309,.048,.018,fox)
    f.box(-.37,1.49,line+sign*.012,.261,.02,.006,sun)
    f.box(-.37,1.269,line,.321,.021,.013,milk)
    f.box(-.37,1.205,line,.253,.021,.013,milk)
    for(let j=-2;j<3;j++){
       f.rod([-.37+.061*j,1.478,line],[-.37+.024*j,1.286,line],.007,.006,paper,5)
       f.rod([-.37+.081*j,1.271,line],[-.37+.062*j,1.204,line],.009,.009,paper,4)
    }
    f.box(-.538,1.55,line,.231,.037,.024,sun,0,0,-.265)
    for(const h of [1.14,1.651])f.ball(-.676,h,line,.015,.014,honey)
 }
 m.box(-.33,.853,0,.976,.138,.088,sun)
 m.box(.123,.853,0,.029,.143,.093,fox)
 for(const sign of [-1,1])m.beam([-1.061,.847,0],[-.661,.851+sign*.258,0],.139,.091,sun)
 m.box(0,.279,0,.127,.058,.139,sun)
 m.box(0,.217,0,.131,.036,.141,fox)
 g.world.disc(x,z,.133,y-.11,y+2.09,'soft')
}
function hoop(m,r,y,rim,color,n=21){
 const p=i=>[r*cos(i*tau/n),y,r*sin(i*tau/n)]
 for(let i=0;i<n;i++)m.rod(p(i),p(i+1),rim,rim,color,5,false)
}
function basket(ctx,g,row){
 const b=row.basket,yaw=row.yaw,color=row.tint
 const a=ctx.a,d=ctx.b
 a.at(b.x,b.y,b.z,yaw,145,3.79,'Chain basket')
 d.at(b.x,b.y,b.z,yaw,47,3.55,'Galvanized chains')
 g.world.disc(b.x,b.z,.122,b.y-.14,b.y+1.638,'soft')
 a.post(0,-.141,0,.244,.114,.094,iron)
 a.post(0,0,0,1.93,.049,.041,zinc)
 a.post(0,.442,0,.156,.056,.055,sun)
 a.post(0,.624,0,.05,.303,.314,black,14)
 a.post(0,.666,0,.036,.322,.335,color,16)
 a.post(0,.818,0,.046,.401,.405,color,19,false)
 a.post(0,1.542,0,.118,.344,.339,color,18)
 a.post(0,1.666,0,.029,.347,.339,sun,18,true,.269)
 a.post(0,1.691,0,.012,.323,.246,iron,18)
 for(let j=0;j<14;j++){
   const theta=j*tau/14,c=cos(theta),s=sin(theta)
   const point=(width,y,d=0)=>[width*c-d*s,y,width*s+d*c]
   a.rod(point(.312,.671),point(.4,.84),.014,.012,zinc,4,false)
   const anchor=t=>point(.084+.207*t,.874+.689*t)
   for(let k=0;k<5;k++)a.rod(anchor(k*.2),anchor((k+1)*.2),.011,.009,j%2?zinc:paper,4,false,-8)
   for(const v of [-1,1]){
     d.rod(point(.336,.682),point(.394,.824,v*.072),.008,.008,iron,4,false)
   }
   for(let k=0;k<12;k++){
     const f=k/12,h=.89+.653*f,r=.082+.211*f
     const bright=(k+j)%2?iron:milk
     if(k%2){
       d.rod(point(r,h,.019),point(r+.014,h+.041,.017),.006,.005,bright,4,false,-8)
       d.rod(point(r,h,-.017),point(r+.017,h+.051,-.019),.005,.005,bright,4,false,-8)
     }else d.rod(point(r-.007,h,-.016),point(r+.024,h+.029,.013),.008,.008,bright,4,false,-8)
   }
 }
 hoop(d,.389,.802,.011,zinc)
 hoop(d,.392,.864,.009,birch)
 hoop(d,.082,.891,.012,iron,12)
 hoop(d,.334,1.534,.008,zinc)
 for(const side of [-1,1]){
    const angle=side>0?PI:0
    d.plate(0,1.598,.348*side,.211,.103,18+row.number,angle,.051)
 }
 // The same pennant supplies a line of sight from the loan crate and
 // a visible response to a clean shot.
 a.post(0,1.677,0,1.081,.019,.014,black,6)
 a.ball(0,2.771,0,.036,.041,sun,6,.45)
 for(let i=0;i<6;i++){
   const u=i/6,q=(i+1)/6
   const at=(u,v)=>[u*.825,2.732-v*.451-.067*u,.067*sin(u*6)]
   const p=at(u,0),b=at(q,0),c=at(q,1),e=at(u,1)
   a.q(p,b,c,e,0xffffff,[-5-u,-5-q,-5-q,-5-u],18+row.number,[[u,0],[q,0],[q,1],[u,1]])
   const hem=v=>[v*.825,2.28-v*.067-.033,.067*sin(v*6)]
   a.q(e,c,hem(q),hem(u),sun,[-5-u,-5-q,-5-q,-5-u])
 }
 ctx.lights.dot(b.x,b.y+1.677,b.z,.96)
 ctx.lights.pool(b.x,b.y,b.z,2.461)
}
function paintPad(g,m,row){
 const w=g.world,p=row.pad
 m.at(p.x,p.y,p.z,row.yaw,55,2.62,'Throw line')
 function node(u,v){
   const [x,z]=m.world(u,v)
   return [u,w.height(x,z)-p.y+.039,v]
 }
 const x=[-.706,-.627,-.46,-.18,.18,.46,.627,.706]
 const z=[-1.032,-.912,-.624,-.318,-.049,.24,.533,.81,1.14,1.418,1.56]
 for(let i=0;i<x.length-1;i++)for(let j=0;j<z.length-1;j++){
   const top=x[i],u=x[i+1],v=z[j],bottom=z[j+1]
   const col=!j?sun:j===9||i===0||i===6?cedar:(i+j)%2?0x45553d:0x4b634c
   m.q(node(top,v),node(top,bottom),node(u,bottom),node(u,v),col)
 }
 const line=(A,B,r,col)=>m.rod(node(...A),node(...B),r,r,col,5,false)
 for(const k of [-1,1]){
   line([.699*k,-1.04],[.699*k,1.56],.021,birch)
   line([.165*k,.69],[0,.541],.024,paper)
   line([.165*k,.918],[0,.767],.024,paper)
 }
}
function locker(ctx,g,row){
 const p=row.sign,m=ctx.a,f=ctx.b
 const turn=row.yaw-1.02
 m.at(p.x,p.y,p.z,turn,119,3.964,'Cider Press · '+row.name)
 f.at(p.x,p.y,p.z,turn,46,3.964,'Loan crate')
 g.world.disc(p.x,p.z,.31,p.y-.149,p.y+1.86,'soft')
 for(const k of [-1,1]){
   m.box(k*.336,.813,0,.112,1.982,.108,cedar)
   f.box(k*.336,.013,0,.132,.281,.122,iron)
   f.box(k*.336,.855,0,.121,.083,.12,row.tint)
   m.box(0,1.492,k*.069,.921,.919,.051,birch)
   m.plate(0,1.49,k*.099,.827,.828,k===1?15+row.number:22,k>0?PI:0,.093)
   for(const x of [-1,1])for(const h of [1.115,1.873]){
      f.ball(.404*x,h,k*.116,.018,.019,iron,5)
   }
 }
 m.box(0,2.022,0,1.134,.082,.384,fir,0,.11)
 m.box(0,1.963,0,1.048,.045,.252,ivy)
 for(const sign of [-1,1]){
   f.box(0,2.017,.188*sign,1.132,.032,.027,zinc,0,.112)
 }
 // A metal-shop rack for fruit bells. The left post carries a
 // windsock high enough for the wind off the lake to reach it.
 for(const k of [-1,1]){
   m.post(k*.521,2.036,0,.723,.031,.034,iron,7)
   f.box(k*.521,2.097,0,.095,.068,.096,sun)
   f.box(k*.521,2.683,0,.089,.042,.093,honey)
 }
 m.box(0,2.756,0,1.296,.078,.113,cedar)
 f.box(0,2.799,0,1.314,.019,.121,birch)
 m.post(-.521,2.77,0,.881,.019,.017,iron,7)
 m.ball(-.521,3.683,0,.057,.056,sun,7)
 for(let i=-1;i<2;i++){
   f.post(i*.327,2.663,0,.056,.011,.012,iron,6)
   f.ball(i*.327,2.659,0,.023,.021,sun,6)
 }
 // Slatted cedar crate. Discs lean against opposite corners.
 m.box(0,.452,.232,.869,.084,.429,cedar)
 for(const sign of [-1,1]){
   m.box(sign*.402,.603,.232,.054,.286,.419,honey)
   f.beam([sign*.338,.257,.067],[sign*.338,.439,.398],.05,.036,birch)
 }
 for(let j=0;j<3;j++){
   const h=.521+j*.087
   m.box(0,h,.437,.846,.069,.04,j===1?honey:cedar)
   f.box(0,h,.054,.839,.061,.034,birch)
   for(const k of [-1,1])f.ball(.352*k,h,.461,.01,.012,iron,5)
 }
 const discs=[fox,sun,plum,blue,paper,ivy,fox,sun]
 for(let i=0;i<8;i++){
   const x=-.298+i*.079,dx=.018+.031*i/7
   m.rod([x,.661,.228],[x+.031,.661+dx*.39,.228],.177,.17,discs[i],11)
   f.rod([x+.006,.661,.228],[x+.009,.664,.228],.179,.179,paper,14,false)
 }
 m.box(-.018,.607,.469,.442,.239,.026,paper)
 f.plate(-.018,.605,.485,.426,.23,23,PI)
 f.rod([.336,.981,.06],[.379,.836,.221],.011,.011,iron)
 f.box(.371,.798,.224,.071,.107,.028,sun,0,.047,.138,.28)
 f.ball(.369,.842,.24,.012,.014,black)
 ctx.lights.dot(p.x,p.y+1.978,p.z,.734)
 ctx.lights.pool(p.x,p.y,p.z,3.073)
}
export function ciderWorks(ctx,g,courses){
 g.world.discGreens=courses.map(c=>c.basket)
 if(courses.length)trailhead(ctx,g)
 for(const row of courses){
   paintPad(g,ctx.a,row)
   locker(ctx,g,row)
   basket(ctx,g,row)
 }
}
