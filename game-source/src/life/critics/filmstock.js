// Pocket Cinema • a student cut-paper short. The bicycle cranks, wheels
// and webbed feet share one distance. A ring from the stalls lifts the
// riders over the boards. The pictures in their luggage are real prints.
import {clamp,smooth} from '../../shore.js'
const {sin,cos,PI,sqrt,hypot,min,max,abs,floor}=Math
const night='#13253a',ink='#1d1d31',leaf='#115358',spruce='#153849',milk='#fff2c8',
  red='#bd3440',fire='#e95532',blue='#68bdc4',teal='#288995',ochre='#dc8129',gold='#ffc64c'
const TAU=PI*2
function board(w,h){
 const page=document.createElement('canvas');page.width=w;page.height=h
 return page.getContext('2d')
}
function dot(c,x,y,r,col,h=r,a=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,a,0,TAU);c.fill()
}
function ring(c,x,y,r,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
}
function rect(c,x,y,w,h,col){
 c.fillStyle=col;c.fillRect(x,y,w,h)
}
function path(c,col,w,...a){
 c.beginPath();c.moveTo(a[0],a[1])
 for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 else {c.fillStyle=col;c.fill()}
}
function type(c,str,x,y,size,w,col,font='Alfa,serif'){
 c.font=size+'px '+font;c.fillStyle=col;c.textAlign='center';c.fillText(str,x,y,w)
}
function star(c,x,y,k,col){
 path(c,col,0,x,y-1.5*k,x+.33*k,y-.32*k,x+k,y,x+.29*k,y+.32*k,x,y+1.38*k,x-.31*k,y+.31*k,x-k,y,x-.34*k,y-.36*k)
}
function heart(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 c.beginPath();c.moveTo(0,.9)
 c.bezierCurveTo(-2,-.18,-.76,-1.54,0,-.59)
 c.bezierCurveTo(.76,-1.54,2,-.18,0,.9)
 c.fillStyle=red;c.fill();dot(c,.42,-.58,.13,milk,.08,.4)
 c.restore()
}
function glints(c,t,love,n=23){
 for(let i=0;i<n;i++){
  const x=31+(i*197)%938+14*sin(t*1.23+i),y=27+(i*83)%272+8*cos(t*1.15+i*4.1),r=5.1+4.7*sin(t*4.61+4.2*i)
  if(love&&i%5===1)heart(c,x,y,r+3)
  else star(c,x,y,r,i%4?milk:gold)
 }
}
function sunburst(c,t,lit){
 c.save()
 const a=lit?'#fbbb61':'#163f53',b=lit?'#ef9750':'#1a5964'
 rect(c,0,0,1000,340,a)
 c.translate(500,171);c.rotate(.083*t)
 for(let j=0;j<22;j++){
   path(c,b,0,0,0,681,38,670,134);c.rotate(TAU/22)
 }
 c.restore()
}
function card(c,p,x,y,w,h,r=0){
 if(!p)return
 const ratio=min(w/p.width,h/p.height)
 const a=p.width*ratio,b=p.height*ratio
 c.save();c.translate(x,y);c.rotate(r)
 rect(c,-a/2-9,-b/2-3,a+18,b+18,ink)
 rect(c,-a/2-8,-b/2-8,a+16,b+16,milk)
 rect(c,-a/2,-b/2,a,b,night)
 c.drawImage(p,-a/2,-b/2,a,b)
 c.restore()
}
function medallion(c,reel,x,y,r,tilt){
 if(reel.cup){
   c.save();c.translate(x,y);c.rotate(tilt)
   dot(c,0,6,r+7,night)
   dot(c,0,0,r+7,gold)
   c.drawImage(reel.cup,-1.06*r,-1.06*r,2.9*r,2.12*r)
   c.restore()
 }else card(c,reel.feature,x,y,2.46*r,1.86*r,tilt)
}
function pine(c,x,y,h,col){
 path(c,col,0,x,y-h,x-.18*h,y-.49*h,x-.09*h,y-.49*h,x-.24*h,y-.26*h,x-.14*h,y-.26*h,x-.3*h,y,x+.3*h,y,x+.12*h,y-.26*h,x+.24*h,y-.26*h,x+.086*h,y-.49*h,x+.18*h,y-.49*h)
}
function scenery(blueHour,season){
 const frost=season==='winter',petals=season==='spring'
 const c=board(1000,340)
 rect(c,0,0,1000,340,blueHour?'#244362':'#65bfce')
 for(let i=0;i<26;i++)star(c,(907*i)%1000,8+(43*i)%130,1.8+i%4,milk)
 dot(c,708,102,81,blueHour?'#f1cb6e':'#ffeab5')
 dot(c,708,102,64,blueHour?milk:'#ffcc63')
 for(const [x,y] of [[530,122],[761,72],[222,80],[826,141],[59,28]]){
   dot(c,x,y,48,'#ffefcf',4)
   dot(c,x+56,y,37,'#ffefcf',2.5)
   dot(c,x+9,y-5,31,'#ffefcf',5.5)
 }
 for(let j=0;j<2;j++){
   const col=frost?(j?blue:'#d6edf1'):j?teal:blueHour?'#8a748c':'#b4d9cc'
   for(let i=0;i<13;i++){
     const x=i*95-103,h=132+39*cos(i*1.41+j)+j*36
     path(c,col,0,x-112,226,x-30,h+4,x,h,x+58,h+23,x+126,226)
   }
 }
 for(let x=4;x<1000;x+=11){
   const h=16+32*(1+.69*sin(x*.5017)+.3*cos(x*.2015))
   pine(c,x,211,h,leaf)
   if(frost)pine(c,x,211-h*.5,h*.5,'#c3e1e9')
   if(petals&&x%3===1)dot(c,x,185,22,'#efaaa0',25)
 }
 // The home shore, including the clock atop the library of bells.
 for(let j=0;j<8;j++){
   const x=354+j*39,y=177+(j*17)%23
   rect(c,x,y,38,47,night)
   path(c,night,0,x-6,y,x+11,y-13,x+33,y-13,x+42,y)
   for(let k=0;k<3;k++)rect(c,x+5+k*11,y+5,5,8,k===1?ochre:gold)
 }
 rect(c,477,101,54,107,ink)
 rect(c,470,91,68,13,ink)
 path(c,ink,0,471,91,504,42,537,91)
 path(c,ink,3,504,51,504,22)
 path(c,red,0,505,22,533,27,504,38)
 dot(c,504,125,18,gold);dot(c,504,125,14,milk)
 path(c,night,3,496,121,504,125,507,115)
 for(let i=0;i<5;i++)rect(c,481+i*10,157,6,23,blueHour?gold:leaf)
 rect(c,0,207,1000,133,blueHour?'#235775':'#2a909f')
 for(let j=0;j<147;j++)rect(c,(913*j)%1000,208+(j*19)%111,12+j%44,2,j%9===2?gold:'#8dcad2')
 return c.canvas
}
function spokes(c,x,phase){
 c.save();c.translate(x,-35);c.rotate(phase)
 ring(c,0,0,34,9,ink);ring(c,0,0,32,3,milk);ring(c,0,0,29,3,ochre)
 for(let k=0;k<6;k++){path(c,milk,1.8,0,-27,0,27);c.rotate(PI/6)}
 dot(c,0,0,7,night);dot(c,0,0,3,milk)
 c.restore()
}
function foot(c,a,near){
 // Two links of a paper leg, between the saddle and the moving pedal.
 const x=1+12*cos(a),y=-34+12*sin(a),dx=x+21,dy=y+77
 const length=hypot(dx,dy),arc=sqrt(max(0,34*34-length*length/4))
 const kneeX=-21+dx*.5+arc*dy/length,kneeY=-77+dy*.5-arc*dx/length
 path(c,near?ochre:ink,6,-21,-77,kneeX,kneeY,x,y-4)
 path(c,near?gold:ochre,0,x-6,y-4,x+15,y-11,x+22,y-4,x+16,y,x+5,y)
 path(c,ink,5,x-7,y+1,x+9,y+1)
}
function bicycle(c,x,y,size,travel,t,lift,col,thief=false){
 const pedal=travel/69
 c.save();c.translate(x,y-72*lift);c.scale(size,size);c.rotate(-lift*.195)
 spokes(c,-53,travel/34);spokes(c,54,travel/34)
 foot(c,pedal+PI,false)
 for(const [w,colour] of [[12,ink],[6,col]]){
   path(c,colour,w,-53,-35,-22,-76,0,-35,-53,-35)
   path(c,colour,w,-22,-76,39,-76,0,-35)
   path(c,colour,w,54,-35,34,-94,50,-102)
 }
 dot(c,-22,-80,20,ink,6)
 ring(c,0,-35,13,3,milk)
 path(c,milk,5,0,-35,12*cos(pedal),-35+12*sin(pedal))
 dot(c,0,-35,4,night)
 foot(c,pedal,true)
 dot(c,48,-102,8,gold)
 ring(c,48,-102,8,2,ink)
 path(c,ink,5,-96,-84,-54,-84,-41,-78)
 path(c,ink,3,-77,-84,-51,-35)
 goose(c,-24,-107+3*sin(pedal*2),.944,t,col,thief,lift)
 c.restore()
}
function goose(c,x,y,size,t,col,mask=false,jump=0,tilt=0){
 c.save();c.translate(x,y);c.scale(size,size);c.rotate(tilt)
 // White cheek and a long black neck. Their scarf trails a beat behind
 // the head, on the far side of the wing and handlebar.
 c.save();c.rotate(.11*sin(t*5.3))
 path(c,ink,0,-20,-8,-83,-21,-69,-3,-87,-8,-58,8,-17,14)
 c.restore()
 dot(c,0,4,54,milk,30,-.145)
 dot(c,-6,-3,52,'#8f603a',24,-.126)
 c.save()
 c.translate(24,0);c.rotate(.08+.048*sin(t*4.3)-.15*jump)
 path(c,ink,33,0,0,8,-36,5,-61,7,-74)
 dot(c,14,-77,28,ink,23)
 dot(c,8,-70,19,milk,12,.21)
 const blink=sin(t*2.03)<-.981
 dot(c,20,-82,8,milk,blink?1:9)
 if(!blink){dot(c,23,-82,4,ink);dot(c,24,-84,1.39,milk)}
 if(mask){
   path(c,ink,6,-10,-89,12,-88,30,-91)
   dot(c,9,-101,34,ink,4)
   dot(c,6,-112,20,ink,14)
   rect(c,-12,-107,39,4,red)
 }else{
   dot(c,1,-99,21,col,13,.04)
   path(c,ink,9,-20,-97,23,-98)
   path(c,red,6,-20,-98,23,-99)
   dot(c,-7,-114,6,milk)
 }
 path(c,ink,0,34,-83,59,-77,53,-71,36,-72)
 path(c,ink,0,34,-74,54,-71+4*sin(t*13),44,-68+4*sin(t*13),27,-67)
 const wave=6*sin(t*7.42)
 path(c,col,13,7,-41,-18,-41,-36,-45+wave,-57,-46+wave,-83,-51-wave)
 path(c,gold,4,-73,-48-wave*.52,-76,-57-wave*.57)
 path(c,col,17,-6,-43,19,-42)
 c.restore()
 c.save();c.rotate(-.27+.07*sin(7*t)+.43*jump)
 dot(c,-12,-2,44,'#4d3640',18)
 for(let j=0;j<6;j++){
   path(c,j%2?ochre:milk,3,-43+j*8,-2,-38+j*8,6,-33+j*8,-2)
 }
 c.restore()
 path(c,'#795046',9,16,-5,59,-10,75,7)
 dot(c,75,7,6,ink,4)
 c.restore()
}
function title(c,reel,t){
 sunburst(c,t,false)
 glints(c,t,reel.romance,23)
 for(const j of [-1,1]){
   rect(c,156,170+j*87,688,3,gold)
   rect(c,224,170+j*95,552,2,ochre)
   star(c,500+j*369,170,29,milk)
   star(c,500+j*393,170,10,gold)
 }
 const rise=19*(1-smooth(.9,1.92,t))+2*sin(t*4.33)
 c.save();c.translate(500,171+rise);c.rotate(-.05+.009*sin(t))
 const fancy=reel.romance||!reel.heist
 const font=fancy?'Yellowtail,serif':'Alfa,serif'
 type(c,reel.title,2,44,96,612,ink,font)
 type(c,reel.title,0,36,96,612,fancy?milk:gold,font)
 c.restore()
 type(c,'P O C K E T    C I N E M A',500,61,26,470,milk,'Graduate,serif')
 type(c,'B E L L W E T H E R',500,306,22,380,gold,'Graduate,serif')
}
// Songs of the same road, seen through four different club windows.
function skates(c,x,y,size,travel,t,lift,col,mask){
 c.save();c.translate(x,y-68*lift);c.scale(size,size)
 const phase=travel/45,weight=sin(phase)
 for(const side of [-1,1]){
   const swing=weight*side
   const toe=swing*38-6,sole=-14-22*max(0,side*cos(phase))-abs(lift)*16
   path(c,ochre,9,-12*side,-93,12+21*swing,-68,toe,sole)
   path(c,col,19,toe,sole,toe+21,sole)
   path(c,ink,6,toe-14,sole+12,toe+31,sole+12,toe+39,sole+5)
   path(c,milk,3,toe-5,sole-4,toe+6,sole-6,toe+2,sole+3)
 }
 goose(c,8,-106+5*cos(phase*2),.962,t,col,mask,lift,.12+.045*weight)
 path(c,ink,6,41,-114,80,-80,116,-110)
 for(let k=0;k<4;k++)dot(c,-56-k*4,-3-k*k,3,milk)
 c.restore()
}
function paddle(c,x,y,size,travel,t,lift,col,mask){
 const stroke=travel/59
 c.save();c.translate(x,y+5*sin(t*4.73)-24*lift);c.scale(size,size)
 c.rotate(.047*sin(stroke*2)-.092*lift)
 path(c,ink,0,-156,-93,-61,-67,91,-67,125,-75,156,-97,122,-32,78,-5,-81,-5,-128,-37)
 goose(c,1,-93,.943,t,col,mask,lift,.046+.103*sin(stroke))
 path(c,col,0,-151,-83,-75,-54,72,-54,150,-87,106,-25,75,-9,-69,-9,-124,-35)
 path(c,gold,6,-148,-86,-72,-56,73,-56,147,-88)
 path(c,milk,3,-115,-36,-66,-24,67,-24,114,-41)
 c.save();c.translate(63,-93);c.rotate(.59*sin(stroke)-.44)
 path(c,'#67412e',13,0,-31,0,61)
 path(c,ochre,8,0,-31,0,61)
 dot(c,0,83,16,gold,35);dot(c,0,-33,13,ochre,6)
 c.restore();c.restore()
 for(let j=0;j<8;j++){
   const age=(t*6+j)%8
   dot(c,x-151*size-age*8,y-5*sin(age),24-2.5*age,milk,1.49)
 }
}
function blossoms(c,t){
 for(let j=0;j<35;j++){
   const u=1-((j*.71+t*.33)%1)
   const a=4.31*t+j*27
   dot(c,1020*u-11,45+((j*53+t*82)%286),3.16+1.34*sin(a),'#ffe1d2',6.01,a)
 }
}
function stroll(c,reel,t,kick,end){
 c.drawImage(end?reel.lake:reel.rise,0,0)
 const a=end?t-14.47:t-4.26
 const d=a*(end?237:179)
 const x=end?-89+a*280:-67+a*149
 const billboard=(pic,x,roll)=>{
   if(!pic)return
   const marker=x-a*52
   for(const u of [marker-72,marker+72])rect(c,u,161,12,129,ink)
   card(c,pic,marker,122,261,183,roll)
 }
 if(end){
   billboard(reel.chalk||reel.paint,456,.033)
   if(reel.chalk)billboard(reel.paint,942,-.029)
 }else billboard(reel.chart||reel.pic,830,.033)
 for(let i=0;i<8;i++){
   const marker=(i*195-d*.42)%1560
   if(marker<333||marker>932)pine(c,marker,257,57+15*(i%4),night)
 }
 const ice=reel.season==='winter',lake=reel.season==='summer'
 const ride=ice?skates:lake?paddle:bicycle
 if(ice){
   rect(c,0,216,1000,154,'#93cede')
   for(let i=1;i<52;i++)rect(c,((i*317+2000-d)%1040)-46,220+(i*27)%106,61,2.6,milk)
 }else if(!lake){
   rect(c,0,208,1000,8,leaf)
   for(let i=-1;i<14;i++)rect(c,113*i-(d%113),201,11,87,leaf)
   rect(c,0,282,1000,58,'#b4513f')
   for(let j=0;j<16;j++)rect(c,j*70-d%70,282,4,40,night)
   rect(c,0,292,1000,4,ochre);rect(c,0,312,1000,27,ink)
 }
 const tip=Math.sin(PI*smooth(.51,1.46,a))
 const hop=max(kick,.33*tip)
 if(end){
   const behind=x-290+37*Math.sin(a*2.3)
   ride(c,behind,269,.881,(d+behind)/.881,t+.74,hop*.8,red)
   if(reel.romance)heart(c,(x+behind)*.5,62+sin(t*4)*12,24)
 }
 ride(c,x,285,1,d+x,t,hop,reel.heist&&end?leaf:red,reel.heist&&end)
 if(ice){
   path(c,ink,5,x-42,201-68*hop,x-83,253-48*hop)
   path(c,red,10,x-160,263-48*hop,x-77,263-48*hop,x-68,251-48*hop)
 }
 const cargo=ice?215-48*hop:lake?176-24*hop:149-72*hop
 if(!ice&&!lake)path(c,ink,6,x-119,199-72*hop,x-82,199-72*hop)
 medallion(c,reel,x-(lake?92:116),cargo,42,-.19+.12*hop)
 if(reel.season==='spring')blossoms(c,t)
 if(ice)for(let j=1;j<74;j++)dot(c,((j*341+4019-t*121)%1021),17+(j*13+t*65)%298,j%3+1,milk)
 if(hop>.06){
   for(let i=0;i<4;i++)star(c,x-i*43-55,272+9*sin(i*3+t),hop*(11-i),milk)
 }
}
function sugar(c,t,x,d){
 c.save();c.translate(x+12*sin(t*5),129-77*sin(PI*d));c.rotate(.23*cos(5*t))
 rect(c,-23,-21,48,44,ink);rect(c,-22,-23,43,42,milk)
 path(c,gold,0,-22,-23,-10,-34,33,-34,22,-23)
 path(c,ochre,0,22,-23,33,-34,33,7,22,19)
 dot(c,-9,-5,3,ink);dot(c,9,-5,3,ink)
 path(c,ink,2,-4,6,0,8,5,6)
 c.restore()
}
function meeting(c,reel,t,kick){
 const {heist,romance}=reel
 const a=t-9.36
 sunburst(c,t,true)
 glints(c,t,romance,19)
 const meet=smooth(.11,1.25,a)-smooth(4.38,5.1,a)
 const steal=heist?smooth(2.22,3.78,a):0
 const leap=sin(PI*steal)
 const dip=romance?sin(PI*smooth(1,3.6,a)):0
 const x=500+256*steal,y=193-81*leap+5*sin(3*a)-21*kick
 dot(c,500,300,362,'#d67536',17)
 goose(c,23+235*meet,253+9*sin(4*t),1.64,t,red,false,kick,.22*dip)
 c.save();c.translate(1000,0);c.scale(-1,1)
 goose(c,11+247*meet-112*steal,252-22*leap+7*sin(t*6),1.64,t+.67,heist?leaf:red,heist,kick,.22*dip)
 c.restore()
 rect(c,352,276,297,19,night)
 rect(c,342,268,313,13,milk)
 rect(c,332,281,334,9,leaf)
 if(romance){
   for(const j of [-1,1])sugar(c,t+j*.48,500+143*j-74*j*dip,smooth(.47,3.15,a))
   heart(c,500,59,13+26*dip)
 }
 if(heist&&a>2.07){
   path(c,ink,6,x+140,y-52,x+40,y-9)
   for(let j=0;j<5;j++)star(c,472+j*41,116+36*sin(t*11+j*3),13*leap,milk)
 }
 medallion(c,reel,x,y,96,-.03+sin(3*t)*.067-.42*leap)
}
function bow(c,reel,t,kick){
 sunburst(c,t,false)
 glints(c,t,reel.romance)
 const p=reel.pic||reel.paint||reel.chalk||reel.chart
 const rise=smooth(19.31,20.14,t)
 if(p)card(c,p,500,403-236*rise,411,235,.031*sin(t*3))
 else medallion(c,reel,500,407-237*rise,121,.035*sin(t*3))
 const lean=sin(PI*smooth(20.54,21.74,t))*.74
 for(const sign of [-1,1]){
   c.save();c.translate(sign===1?0:1000,0);c.scale(sign,1)
   goose(c,93+58*rise,255-kick*84,1.62,t,sign>0?fire:teal,reel.heist&&sign===-1,kick,lean)
   c.restore()
 }
 if(reel.romance)heart(c,500,49,27)
}
export function artwork(g,pairs){
 const [chalk,paint,steam,wren]=pairs
 const reel={heist:steam.record?.answer===2,romance:steam.record?.answer===1}
 reel.season=g.season?.key||'autumn'
 reel.rise=scenery(false,reel.season);reel.lake=scenery(true,reel.season)
 reel.title=reel.heist?'The Great Bean Robbery':reel.romance?'Two Sugars':
    chalk.record?.answer?chalk.script.choices[chalk.record.answer-1]:'Wish You Were Here'
 if(steam.work){
   const ctx=board(435,318)
   if(g.pantry.gallery.print(ctx,159,159,300,milk))reel.cup=ctx.canvas
 }
 if(wren.work){
   const context=board(576,432)
   if(g.wren.print(context))reel.chart=context.canvas
 }
 if(chalk.work)reel.chalk=g.clubs.art.boards[0].sheet.pic
 if(paint.work)reel.paint=g.clubs.art.boards[1].sheet.pic
 const pic=g.profile.photos?.roll?.[0]
 const file=(pic&&g.photos?.printURL?.(pic.slot))||(g.profile.photos?.front&&g.photos?.printURL?.('Front'))
 if(file?.startsWith('data:image/jpeg')){
   const still=document.createElement('img')
   still.onload=()=>{
     if(!still.width||!still.height)return
     // Keep just a projection print here. The album owns the negative.
     const scale=min(1,528/max(still.width,still.height))
     const art=board(max(1,floor(still.width*scale)),max(1,floor(still.height*scale)))
     art.drawImage(still,0,0,art.canvas.width,art.canvas.height)
     reel.pic=art.canvas
     still.onload=null
   }
   still.src=file
 }
 Object.defineProperty(reel,'feature',{get:()=>reel.chalk||reel.pic||reel.paint||reel.chart})
 return reel
}
// The pin from the projection booth ends up on the visitors’ proofs.
export function medal(c,x,y,size){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 for(const hand of [-1,1]){
   path(c,ink,0,0,12,hand*31,9,hand*45,56,hand*24,47,hand*9,60)
   path(c,red,0,0,12,hand*28,9,hand*39,49,hand*24,42,hand*12,55)
 }
 dot(c,0,-8,44,ink);dot(c,0,-8,40,gold)
 dot(c,0,-8,36,red);ring(c,0,-8,32,2,milk)
 dot(c,0,-27,5,gold);dot(c,0,10,6,gold)
 c.beginPath();c.moveTo(-21,7)
 c.bezierCurveTo(-9,-1,-19,-23,0,-23)
 c.bezierCurveTo(19,-23,9,-1,21,7)
 c.fillStyle=gold;c.fill()
 path(c,milk,3,-19,5,19,5)
 path(c,milk,3,-8,-9,-5,-16)
 c.restore()
}
export function frame(c,reel,t,jump=-18){
 c.save()
 c.scale(c.canvas.width/1000,c.canvas.height/340)
 c.lineCap=c.lineJoin='round'
 const kick=sin(PI*clamp((t-jump)/.828))
 if(t<4.26)title(c,reel,t)
 else if(t<9.36)stroll(c,reel,t,kick,false)
 else if(t<14.47)meeting(c,reel,t,kick)
 else if(t<19.31)stroll(c,reel,t,kick,true)
 else bow(c,reel,t,kick)
 if(kick>.08){
   c.save();c.translate(894,77);c.rotate(.36*sin(kick*6))
   medal(c,0,0,105*kick)
   for(let i=0;i<4;i++)star(c,78*cos(i*2),58*sin(i*2),9*kick,milk)
   c.restore()
 }
 for(let j=0;j<13;j++){
   const x=(j*733.6+floor(t*12)*413)%986
   const y=(7+j*37+floor(t*12)*163)%334
   dot(c,x,y,j%4?1:1.9,j%3?'#79442f66':'#fffbceab',.64)
 }
 for(let i=0;i<=1;i++){
   rect(c,i*992,0,8,340,ink)
   rect(c,0,i*334,1000,6,ink)
 }
 c.restore()
}
