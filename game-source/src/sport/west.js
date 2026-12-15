// The two clubs use one piece of grass and one texture. Canada's
// 110-yard field, two full 20-yard end zones and the 55 at centre.
// A yard here is .7 m. Retain full-height posts, players and equipment.
import {forest,cedar,tan,linen,monogram} from '../college/arms.js'
import {postMark} from './loonPress.js'
const {PI,sin,cos}=Math
const green=0x113f2f,buckskin=0xdfbd86,amber=0xffbd2a,cream=0xfff1cf
export const yd=.7,mid=-22,goal=mid+55*yd,deep=goal+20*yd,flank=32.5*yd
export const uprights=2.82,crossbar=3.048,postV=goal+1.763
export function gridironPaint(c,fill,line,type,leaf){
 const chalk='#ffda92',quarter='#ffe9be'
 c.save()
 c.rotate(PI)
 const w=flank*2,g=goal-mid
 for(const k of [-1,1]){
    c.save()
    if(k<0)c.rotate(PI)
    const col=k>0?forest:cedar
    fill(0,g+7,w,14,col)
    for(let j=-14;j<14;j++){
       line(1.76*j,g,1.76*j+5,g+13.96,.77,'rgba(255,255,194,.066)')
    }
    fill(0,g+13.14,w,1.61,col)
    for(const s of [-1,1]){
       fill(flank*s,0,.216,2*g+27.92,quarter)
       line((flank+1.21)*s,-g,(flank+1.21)*s,g,.104,'#e1d492')
       leaf(15.85*s,g+5.83,1.66,tan)
    }
    const typeface=k>0?'Graduate,serif':'Yellowtail,cursive'
    type(k>0?'LOONS':'Bellwether',0,g+5.623,k>0?7.04:6.29,26.1,cedar,typeface)
    type(k>0?'LOONS':'Bellwether',0,g+6.012,k>0?7.04:6.29,26.1,k>0?linen:tan,typeface)
    fill(0,g,w,.316,quarter)
    fill(0,g+14,w,.197,tan)
    for(let i=1;i<55;i++){
       const z=g-i*yd
       const tense=i%10===0,major=i%5===0
       if(major){
          fill(0,z,w,tense?.132:.106,tense?'#f3dc96':'rgba(242,219,138,.649)')
       }
       for(const s of [-1,1]){
          fill(flank*s,z,.931,.098,chalk)
          fill(4.55*s,z,major?1.18:.819,.098,chalk)
       }
    }
    for(const s of [-1,1]){
       c.save();c.rotate(s*PI*.5)
       for(let i=10;i<=50;i+=10){
          const u=(g-i*yd)*s
          // A dark wash behind both figures keeps a cream stripe from
          // turning the 40 into a 48 seen from the hill.
          fill(u,17.21,2.94,2.11,'#517e40')
          type(String(i),u,17.16,2.22,2.83,'#ffeab0','Graduate,serif')
       }
       if(k>0)type('55',0,17.181,2.42,3.12,linen,'Graduate,serif')
       c.restore()
    }
    c.restore()
 }
 c.save();c.scale(1,-1)
 monogram(c,0,0,10.938,tan,forest)
 c.restore();c.restore()
}
export function westEnd(ctx,f){
 const {a,b,at}=ctx
 // One western set for this one-way practice drive. The opposite set
 // comes down for the penalty drill at the east end.
 const y=at(f,0,goal,0,165,13.62,'West goal')
 const rear=goal-postV
 a.post(0,-.12,rear,2.47,.134,.114,amber,12)
 a.post(0,-.079,rear,1.879,.262,.259,green,14)
 b.post(0,.102,rear,.116,.271,.265,buckskin,14)
 b.post(0,1.594,rear,.077,.269,.267,buckskin,14)
 a.plate(0,.924,rear+.267,.326,.48,14,PI)
 const arm=[[0,2.31,rear],[0,2.571,rear+.073],[0,2.884,-1.281],[0,crossbar,-.646],[0,crossbar,0]]
 for(let i=1;i<arm.length;i++)a.rod(arm[i-1],arm[i],.112,.112,amber,11)
 a.rod([-uprights,crossbar,0],[uprights,crossbar,0],.094,.094,amber,10)
 for(const d of [-1,1]){
    a.post(d*uprights,crossbar-.087,0,9.437,.089,.067,amber,9)
    b.post(d*uprights,12.29,0,.069,.072,.072,0xb4322d,9)
    // Narrow wind ribbons, two colours and forked ends.
    for(let i=0;i<4;i++){
       const strip=(j,k)=>[d*uprights+(j*.289+.084),12.283+.128*k-.047*j+.032*sin(j*3.7),j*.044]
       const colours=[0xb82925,0xc53122,cream,0xf24a1c]
       const m=-5-i*.449,n=m-.449
       b.q(strip(i,0),strip(i+1,0),strip(i+1,1),strip(i,1),colours[i],[m,n,n,m])
    }
 }
 const p=f.xyz(0,0,goal-rear)
 f.g.world.disc(p.x,p.z,.233,y-.076,y+2.341,'soft')
 for(const v of [goal,deep-.332]){
    for(const d of [-1,1]){
      at(f,d*(flank+.117),v,0,98,1,'Goal line pylon')
      a.box(0,.246,0,.178,.512,.176,0xec4c23)
      b.box(0,.396,0,.181,.07,.181,cream)
    }
 }
 // Corkboard, rolled jerseys, spare balls, a thermos of soup and a
 // pair of leaning yardsticks. Leave the map destination in front clear.
 const turn=PI*.5
 const table=-7.621,side=-29.682
 const club=f.xyz(side,0,table)
 at(f,side,table,turn,96,4.2,'Third & Loon')
 a.box(0,.671,0,3.41,.111,.818,green)
 for(const s of [-1,1]){
   a.box(s*1.226,.288,0,.113,.768,.813,green)
   b.box(s*1.226,.287,-.419,.132,.109,.063,buckskin)
   a.post(.932*s,.72,.348,1.528,.044,.044,green)
 }
 a.box(0,1.53,.364,2.37,1.217,.094,green)
 for(const s of [-1,1])b.box(0,1.54+.558*s,.3,2.33,.034,.036,buckskin)
 postMark(f,side,table)
 a.box(.632,.793,-.052,.497,.173,.466,buckskin)
 b.box(.632,.929,-.052,.511,.124,.467,green)
 b.box(.732,.913,-.131,.064,.196,.436,buckskin)
 b.box(.669,.726,-.311,.094,.472,.028,amber,0,-.173)
 for(let j=0;j<2;j++){
   const x=-1.031+.506*j
   a.ball(x,.899,-.116,.116,.184,0x9a4220,10)
   b.post(x,.978,-.116,.018,.099,.091,cream,10)
   b.post(x,.781,-.116,.019,.088,.096,cream,10)
   for(let i=0;i<6;i++)b.box(x,.84+.022*i,-.229,.041,.007,.009,cream)
 }
 b.post(1.131,.717,-.16,.349,.076,.077,0xb6231b)
 b.post(1.131,1.054,-.16,.101,.077,.074,0xd9d5b2)
 for(let i=0;i<2;i++){
   const x=1.863+.213*i
   b.rod([x,.019,.237],[x+.236,1.87,.138],.032,.031,0xf55e19,7)
   b.ball(x+.236,1.852,.138,.127,.143,0xf55e19,9)
   b.ball(x+.236,1.857,.087,.097,.108,0x24212a,8)
 }
 f.club={x:club.x,z:club.z,y:club.y+1.219,yaw:f.yaw+turn}
}
