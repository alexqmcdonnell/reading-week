// The brass automata of Finch House. Cabinet drawings in millimetres.
import * as T from '../vendor/three.module.js'
import {Paper,PI,tau,sin,cos,cream,brass,gold,wine,teal,spruce,ink,soot,orange,lemon,wood} from '../festival/cane.js'
const black=0x111621,dark=0x462422,red=0xcc3831,ice=0xbfecef,milk=0xfff9e9
const clamp=t=>Math.max(0,Math.min(t,1))
export function field(g,club,skin){
 const root=new T.Group()
 let p,at,tick
 function finish(){p.finish(club,at).geometry.scale(.001,.001,.001)}
 function part(x=0,y=0,z=0,parent=root){
   if(p)finish()
   at=new T.Group()
   at.position.set(x*.001,y*.001,z*.001);parent.add(at)
   p=new Paper(skin)
   return at
 }
 const O=(x,y,z,w,h,d,c,n=8,k=4)=>p.sphere(x,y,z,w,h,d,c,-.38,n,k)
 const R=(a,b,r,c,n=5,r1=r)=>p.rod(a,b,r,c,-.52,n,r1)
 const L=(a,r,c,n=4)=>p.bend(a,r,c,-.46,n)
 const F=(a,c)=>{for(let i=2;i<a.length;i++)p.quad(a[0],a[i-1],a[i],null,c,-.38)}
 const B=(x,y,z,w,h,d,c,t=0)=>{
   const f=(i,j,k)=>[x+(i*w*cos(t)-j*h*sin(t))*.5,y+(i*w*sin(t)+j*h*cos(t))*.5,z+k*d*.5]
   const A=k=>[f(-1,-1,k),f(1,-1,k),f(1,1,k),f(-1,1,k)]
   const a=A(1),b=A(-1)
   for(let i=0,j=3;i<4;j=i++)p.quad(a[i],b[i],b[j],a[j],c,-.42)
   F(a,c);F(b,c)
 }
 function ring(x,y,z,r,h,n,flat){
   return Array.from({length:n+1},(_,i)=>{
     const a=tau*i/n,v=sin(a)*h
     return [x+cos(a)*r,y+(flat?0:v),z+(flat?v:0)]
   })
 }
 const rim=(x,y,z,r,h,w,c,n=12,flat=false)=>L(ring(x,y,z,r,h,n,flat),w,c)
 const D=(x,y,z,r,c,n=12,flat=false)=>F(ring(x,y,z,r,r,n,flat).slice(0,n),c)
 const Y=(x,y,z,h,r,c,n=12,r1=r)=>{
   R([x,y,z],[x,y+h,z],r,c,n,r1)
   D(x,y+h,z,r1,c,n,true)
 }
 function cog(x,y,z,r,n=9){
   D(x,y,z,r,brass)
   for(let i=0;i<n;i++){
      const a=tau*i/n
      B(x+r*cos(a),y+r*sin(a),z,r*.43,r*.35,7,gold,a)
   }
   D(x,y,z+4,r*.71,gold);D(x,y,z+6,r*.51,spruce)
   D(x,y,z+8,r*.22,brass,8)
 }
 part()

 if(club==='wild'){
   const fur=0xb8622e,honey=0xe79842,nut=0xd08031
   function leaf(x,y,z,a,s,c){
     const v=(u,b,t=0)=>[x+s*(u*cos(a)-b*sin(a)),y+s*(b*cos(a)+u*sin(a)),z+t]
     const edge=[[0,0],[19,22],[12,25],[34,44],[29,51],[19,49],[41,72],[35,79],[17,76],[20,91],[0,110]]
     for(const i of [-1,1]){
       let last=v(0,0)
       for(let j=1;j<edge.length;j++){
         const q=v(i*edge[j][0],edge[j][1],-4)
         p.quad(last,q,v(0,61,6),null,c,-.27)
         last=q
       }
     }
     R(v(0,-9),v(0,97,9),2.7,lemon,3,1)
   }
   function acorn(x,y,z){
     O(x,y,z,37,50,35,nut,9,6)
     O(x,y+25,z,41,25,39,dark,9,4)
     Y(x,y+9,z,9,40,brass,9)
     R([x,y+48,z],[x+12,y+67,z],6,wood,5,4)
   }
   // Wood slices, frost-bitten leaves and the larder under an oak.
   O(0,56,-5,383,56,180,wood,18,5)
   O(0,81,-4,361,37,174,0x948335,16,4)
   L([[-269,55,-96],[-332,245,-96],[-291,381,-123],[-166,513,-141]],21,wood,7)
   L([[-171,513,-141],[46,546,-138],[259,482,-137]],10,brass)
   L([[-301,359,-144],[-367,462,-153],[-358,563,-153]],10,wood)
   const autumn=[red,gold,orange,lemon]
   for(let i=0;i<9;i++)leaf(-315+77*i,71,179,(i%2?1:-1)*1.115,.57,autumn[i%3])
   for(const x of [-352,-202,285]){
     const h=x===-202?119:93
     Y(x,53,84,h-53,13,cream,7,9)
     O(x,h,84,32,21,31,red,8,4)
     for(const u of [-1,1])O(x+u*11,h+7,110,4,5,5,milk,5,3)
   }
   for(let i=0;i<11;i++){
     const x=i*57-328
     leaf(x,543-.0011*x*x,-123,i%2?2.42:-.61,.92,autumn[i%4])
   }
   for(const x of [-301,-207,235])acorn(x,124,51)
   const swing=part(249,486,-129)
   L([[0,0,0],[0,-52,0]],4,brass)
   cog(0,0,64,29,8)
   acorn(0,-107,0)
   leaf(-3,-18,0,-2,.85,gold)
   const tail=part(107,126,-42)
   const curve=new T.CatmullRomCurve3([[0,0,0],[120,35,0],[189,117,31],[173,198,29],[133,229,27]].map(a=>new T.Vector3(...a)))
   let previous
   for(let j=0;j<=14;j++){
     const t=j/14,pos=curve.getPoint(t),dir=curve.getTangent(t)
     const r=(44+29*sin(t*PI))*(1-clamp((t-.73)*3.65)),ring=[]
     for(let i=0;i<=14;i++){
       const a=(i-.5)*tau/14
       ring.push([pos.x-r*dir.y*sin(a),pos.y+r*dir.x*sin(a),pos.z+r*cos(a)])
       if(i&&previous)p.quad(previous[i-1],previous[i],ring[i],ring[i-1],i===1?dark:i===2||i===14?cream:fur,-.26)
     }
     previous=ring
   }
   const body=part(-43,77,-14)
   O(0,126,0,149,158,119,fur,12,7)
   O(0,110,70,116,118,71,cream,10,5)
   acorn(0,135,173)
   for(const s of [-1,1]){
     O(84*s,28,67,78,26,60,honey)
     O(72*s,131,147,46,35,37,honey)
     R([109*s,177,46],[72*s,131,146],39,fur,7,31)
   }
   const head=part(-4,201,0,body)
   O(0,86,17,145,116,111,honey,14,8)
   for(const s of [-1,1]){
     O(s*92,177,0,41,56,24,fur)
     O(s*92,180,17,27,39,14,dark)
     O(s*86,63,75,63,57,53,lemon)
     O(s*44,52,115,49,37,38,cream)
     for(const j of [-1,0,1]){
       const y=99+j*21
       R([s*63,y,119],[s*104,y+3,96],9,j?cream:dark,6,j?9:14)
       R([s*104,y+3,96],[s*134,y+12,51],j?9:14,j?cream:dark,6,3)
     }
     for(const i of [-1,1])R([s*51,50,152],[s*164,49+i*21,154],2,dark,3,1)
   }
   O(0,71,142,22,14,17,dark)
   O(-7,74,157,6,4,3,lemon,5,3)
   const eyes=part(0,94,0,head)
   for(const s of [-1,1]){
     O(67*s,0,124,18,24,11,black)
     O(64*s,8,135,6,7,4,milk,6,3)
   }
   tick=(t,e,a)=>{
     swing.rotation.z=.16*sin(3*t)+.66*e*sin(3*a)
     tail.rotation.z=.12*sin(t*2.2)+e*.22*(.28+sin(a*8))
     const blink=clamp(8+8*cos(a*5))
     body.scale.y=.94+.02*sin(t*2.6)+e*(.134+.04*cos(9*t))
     head.rotation.x=.186-e*.22
     head.rotation.z=-.149+.18*e+.117*sin(3*t)*e
     eyes.scale.y=.109+.891*e*blink
   }
 }
 if(club==='sport'){
   // Three at the buzzer. A wooden chute returns the ball to the spring.
   for(const x of [-292,247]){
     B(x,212,-154,31,423,31,teal)
     B(x,212,-137,6,423,5,brass)
     for(let j=0;j<3;j++)Y(x,105+j*102,-154,17,21,brass,8)
     B(x,22,-12,109,44,336,wine)
     B(x,461,-154,43,91,42,brass)
   }
   B(247,417,-126,110,107,33,wood)
   // Two varsity pennants in the rafters.
   for(const s of [-1,1]){
     const x=71*s
     R([x-68,331,-169],[x+68,331,-169],6,brass)
     R([x,333,-168],[x+s*156,418,-159],3,brass,4)
     B(x,288,-165,108,82,8,s>0?teal:wine)
     F([[x-54,250,-161],[x+54,250,-161],[x,201,-159]],s>0?teal:wine)
     B(x,310,-159,108,9,6,lemon)
     B(x,296,-159,108,6,6,lemon)
     for(const a of [-.42,.42])B(x-26*a,256,-155,11,51,5,cream,a)
   }
   B(0,73,0,665,21,237,wood,.112)
   for(const z of [-118,118]){
     B(0,82,z,664,25,12,red,.112)
     B(0,96,z,664,6,15,lemon,.112)
   }
   for(let j=-5;j<=5;j++)B(j*55,84+j*6.18,0,45,5,205,j%2?brass:gold,.112)
   B(-336,91,0,23,146,239,ink)
   B(-336,149,0,25,17,244,gold)
   B(338,147,0,24,111,211,spruce)
   B(250,447,-106,265,199,24,cream)
   B(250,447,-91,250,185,8,red)
   B(250,447,-85,235,172,7,ice)
   B(250,410,-78,135,102,8,red)
   B(250,410,-72,118,86,7,spruce)
   B(250,349,-87,96,27,72,brass)
   rim(250,354,0,83,83,8,red,18,true)
   for(const x of [166,334])for(const y of [388,516])D(x,y,-76,8,brass)
   for(let i=0;i<2;i++){
     const x=212+i*79
     R([x,54,-113],[x,34,163],20,brass)
     cog(x,34,166,i?20:25)
   }
   R([252,74,-154],[252,34,140],11,wood)
   // Flipped brass numerals sit proud of the clock.
   B(-185,486,-138,388,229,42,teal)
   B(-185,487,-113,368,206,9,gold)
   B(-185,487,-106,356,195,9,ink)
   for(let i=0;i<9;i++)for(const y of [412,566])
     O(-345+i*40,y,-96,9,9,7,i%2?red:cream,6,3)
   function number(x,y,n,s=1){
     const code={2:'abdeg',4:'bcfg',5:'acdfg'}[n]
     B(x,y,s*6,63,114,10,black)
     for(let j=0;j<7;j++)if(code.includes('abcdefg'[j])){
        const horiz=j===0||j===3||j===6
        B(x+(horiz?0:j<3?21:-21),y+[42,21,-21,-42,-21,21,0][j],s*14,horiz?39:9,horiz?9:32,5,gold)
     }
   }
   const digits=p.pos.length
   number(-130,0,2);number(49,0,2);number(127,0,4)
   for(const y of [-24,18])D(-1,y,15,8,cream)
   for(let i=digits;i<p.pos.length;i+=3){p.pos[i]-=185;p.pos[i+1]+=487;p.pos[i+2]-=93}
   const flip=part(-241,487,-93)
   number(0,0,2);number(0,0,2,-1)
   const net=part(250,349,0)
   for(let i=0;i<11;i++)for(const sign of [-1,1]){
     const line=[]
     for(let k=0;k<4;k++){
       const a=tau*i/11+k*.25*sign,r=82-8*k
       line.push([r*cos(a),-k*38,r*sin(a)])
     }
     L(line,3,cream)
   }
   rim(0,-114,0,59,59,3,cream,11,true)
   const ball=part(-271,105,0)
   O(0,0,0,50,50,50,orange,16,10)
   for(const s of [-1,0,1]){
     const loop=[]
     for(let i=0;i<=15;i++){
       const a=i*tau/15,r=51
       const x=s*(.53+.18*cos(2*a)),v=r*Math.sqrt(1-x*x)
       loop.push([r*x,v*cos(a),v*sin(a)])
     }
     L(loop,2.8,dark)
   }
   rim(0,0,0,51,51,2.7,dark,15,true)
   const paddle=part(-282,39,0)
   B(7,-2,0,66,12,119,teal)
   R([0,0,-88],[0,0,129],14,brass,9)
   cog(0,0,142,29,10)
   R([-22,2,52],[42,13,55],8,gold,6)
   // Three perfect catches. The little enamel pin lives on this pennant too.
   const paw=part(0,297,-139)
   for(const s of [-1,1])B(s*22,-52,0,32,66,7,red,.294*s)
   D(0,0,5,55,gold,20);D(0,0,6,47,wine,20)
   for(const s of [-1,1]){
     D(s*9,-11,8,15,cream);D(s*9,20,8,8,cream);D(s*26,9,8,7,lemon)
   }
   paw.visible=false
   tick=(t,e,time)=>{
      paw.visible=g?.profile?.records?.gordie>=3
      paw.rotation.z=.05*sin(4*t)+e*.18*sin(7*t)
      const a=clamp((time-.34)/1.55),b=clamp((time-1.89)/.326)
      const c=clamp((time-2.246)/1.954)
      const x=-271+521*(a-c*c),kick=31*c*(1-c)*Math.abs(sin(c*17))
      const y=107+247*a+1251*a*(1-a)-193*b-54*c*c+kick
      ball.position.set(x*.001,y*.001,-.016*Math.min(a/.93,(1-a)/.07));ball.rotation.z=-6*a+10*c*c
      ball.rotation.y=.18*sin(t*1.6)
      const hit=clamp((time-1.91)/.48)
      net.scale.y=1+.264*sin(PI*hit)
      net.rotation.z=.033*sin(2*t)+.184*sin(hit*tau)
      paddle.rotation.z=-.071*sin(t*3.6)+.91*sin(PI*clamp((time-.29)/.47))
      const goal=clamp((time-2.13)/.45)
      flip.rotation.x=PI*goal*clamp(e*2.1)
   }
 }
 if(club==='social'){
   // The Dean confers a degree on an empty lecture theatre.
   for(let i=0;i<3;i++){
     const w=520-i*34,y=i*39,c=[wine,spruce,teal][i],t=(i-1)*11
     B(t,y+18,0,w,36,282,c)
     B(t+3,y+18,9,w-8,21,276,cream)
     for(const x of [-1,1])B(t+x*(w/2-45),y+18,149,11,25,7,gold)
   }
   O(0,227,-11,172,139,141,spruce,16,8)
   B(-125,111,136,33,69,16,red)
   O(0,247,55,112,96,101,cream,12,7)
   for(const s of [-1,1]){
     O(78*s,124,81,61,18,52,black)
     const a=[s*133,310,65],b=[s*51,128,149]
     R(a,b,26,red,6,21)
     R([s*111,316,72],[s*34,128,149],10,gold)
     for(let i=0;i<6;i++)
       O((105-i*14)*s,315-i*12,82+i*14,12,13,9,gold,6,3)
     O(153*s,311,10,52,34,64,wine)
     O(129*s,294,88,22,22,19,gold)
     D(129*s,294,109,14,red)
   }
   cog(0,229,162,41,13);D(0,229,172,25,teal)
   F([[-14,237,174],[15,237,174],[0,212,174]],lemon)
   const wings=[]
   for(const s of [-1,1]){
     wings.push(part(144*s,288,0))
     O(59*s,-46,0,93,63,62,teal,10,5)
     for(let i=0;i<5;i++){
       const x=(36+i*25)*s,y=-157+24*i
       R([54*s,-31,9],[x,y,28],34,i%2?teal:ink,7,23)
       O(x,y,28,26,29,26,0x25323c,6,3)
       R([x-7*s,y+18,52],[x+11*s,y+11,53],4,gold)
     }
   }
   const head=part(0,310,-7)
   Y(0,-47,0,159,58,0x192637,12,51)
   O(0,48,18,78,26,71,cream,11,4)
   Y(0,9,0,22,59,gold,12,56)
   Y(0,2,0,11,63,red,12,59)
   O(0,116,5,111,91,90,black,16,8)
   for(const s of [-1,1]){
     O(69*s,88,36,42,38,44,milk,10,6)
     O(45*s,128,82,21,23,13,ice)
     O(44*s,127,92,14,16,8,black)
     O(40*s,132,101,4,6,3,milk,6,3)
     rim(48*s,127,106,36,34,4,gold)
     R([84*s,126,104],[112*s,126,6],3,gold)
   }
   R([-15,128,107],[15,128,107],4,brass)
   O(0,95,96,57,22,76,0x203436,12,6)
   for(const s of [-1,1])O(s*17,104,150,6,3,14,black,6,3)
   const cap=part(0,0,0,head)
   Y(0,174,-7,41,76,wine,12,87)
   Y(0,207,-7,11,88,gold)
   B(0,223,-5,279,15,199,spruce,.04)
   O(0,238,-5,16,10,16,gold)
   L([[0,240,0],[112,239,101],[119,195,103],[128,143,99]],4,gold)
   R([128,163,99],[138,117,102],8,lemon,7,21)
   const beak=part(0,82,63,head)
   O(0,-6,47,43,14,49,wine)
   O(0,-12,53,51,13,55,0x263438)
   tick=(t,e,a)=>{
     const beat=.5+.5*sin(a*14)
     for(let j=0;j<2;j++)wings[j].rotation.z=(j?1:-1)*(.09+.09*sin(t*2)+e*(.87+.48*sin(a*8.2)))
     head.rotation.set(-.08*e-.06*cos(t*2),(.17+.22*e)*sin(t*2.8),.089*cos(t*1.92))
     cap.position.y=.033*e*(.5+.5*cos(a*14))
     cap.rotation.z=.084*e*sin(a*14)
     head.position.y=.325+.004*sin(t*3)+e*.019*beat
     beak.rotation.x=.78*beat*e
   }
 }
 if(club==='kitchen'){
   // Little double-double. Copper vessel, pressure arm and two spouts.
   B(0,32,5,692,61,355,spruce)
   B(0,68,5,702,13,359,gold)
   B(-11,257,-80,462,375,184,teal)
   B(4,318,-31,476,169,233,spruce)
   B(4,440,-32,518,136,269,teal)
   B(4,383,-31,525,19,275,brass)
   B(4,506,-31,528,13,274,gold)
   Y(39,515,-48,37,79,brass)
   O(39,551,-48,78,39,77,teal,12,5)
   Y(39,576,-48,31,22,gold)
   O(39,609,-48,19,18,18,wine)
   for(const s of [-1,1]){
      const u=39+s*120
      L([[u,475,-22],[u,557,-22],[39+s*67,557,-22]],9,ice,6)
      Y(u,514,-22,18,15,brass,7)
   }
   for(let i=0;i<2;i++){
      const x=-337+i*28
      L([[x,72,2],[x,271,2],[x+37,312,2],[-222,312,2]],8,brass,6)
      Y(x,119,2,35,12,gold,6)
   }
   for(const s of [-1,1]){
      for(const u of [-1,1])Y(265*s,0,114*u,24,27,brass)
      for(let j=0;j<3;j++)B(177*s,461-20*j,106,100,8,11,gold)
   }
   for(let i=-10;i<=10;i++)B(29*i,82,98,12,8,148,ice)
   // Boiler and feed hopper. A cutaway lets a few beans show.
   Y(-212,73,31,284,85,wine)
   Y(-212,328,31,28,91,gold)
   Y(-170,514,-20,38,43,brass)
   Y(-170,551,-20,69,49,ink,10,93)
   Y(-170,612,-20,13,92,gold)
   for(let i=0;i<7;i++){
      const x=[-34,-12,22,41,-16,12,0][i],y=i<4?603:578
      O(x-170,y,57+cos(i)*8,14,10,9,wood,7,3)
   }
   for(let j=-1;j<=1;j++)rim(-212,270+18*j,31,89,89,5,brass,12,true)
   cog(-212,198,119,41,11);D(-212,198,128,27,cream)
   for(const a of [-.72,0,.72])B(-212+sin(a)*9,198,129,8,26,3,wine,-a)
   D(0,441,116,63,black,18);D(0,441,119,55,cream,18)
   rim(0,441,120,56,56,6,gold,18)
   for(let i=-5;i<=5;i++){
      const a=.402*i
      R([36*sin(a),441+36*cos(a),124],[49*sin(a),441+49*cos(a),124],3,i>2?red:spruce,4)
   }
   for(let j=0;j<2;j++){
     Y(39,319-31*j,65,31,86-j*23,j?black:ice)
     Y(39,303-29*j,65,16,78-j*21,gold)
     Y(17+44*j,246,83,28,13,brass,7)
   }
   R([96,300,75],[216,275,74],19,brass,7)
   R([196,280,75],[351,246,74],24,dark,9,29)
   O(351,246,74,12,29,29,gold)
   L([[-151,334,97],[-102,300,100],[-132,221,126],[-101,153,128]],7,ice,6)
   Y(39,88,83,11,98,cream,16)
   Y(39,99,83,89,49,milk,15,73)
   Y(39,161,83,11,71,red,15)
   D(39,189,83,66,wood,16,true)
   rim(39,190,83,72,72,5,milk,15,true)
   rim(124,147,83,35,30,9,milk)
   for(const s of [-1,1])O(39+14*s,192,78,22,3,18,cream)
   F([[8,192,81],[70,192,81],[39,193,130]],cream)
   Y(215,86,98,87,43,ice,12,37)
   rim(215,174,98,38,38,5,gold,12,true)
   D(215,175,98,33,cream,12,true)
   rim(257,131,98,25,31,8,brass,8)
   R([215,175,98],[230,221,104],5,gold)
   O(230,221,104,8,12,7,red)
   B(215,135,138,27,24,7,red)
   rim(39,176,83,71,71,3,brass,15,true)
   rim(39,310,65,79,79,5,brass,16,true)
   for(const s of [-1,1])O(274*s,82,158,16,11,16,brass)
   const needle=part(0,441,127)
   B(0,12,1,7,61,3,red)
   D(0,0,5,8,black)
   const lever=part(233,429,25)
   R([0,0,0],[143,0,0],13,brass,7)
   O(0,0,0,24,24,26,gold)
   O(172,0,0,24,31,33,red)
   R([125,0,0],[172,0,0],17,wine,7,23)
   const pour=part(0,246,83)
   for(const x of [17,61])R([x,0,0],[x,-61,0],7,wood,7,4)
   const steam=part(0,192,0)
   for(let i=0;i<3;i++){
     const x=78+i*17,z=142+i*23
     L([[x,0,z],[x-8,22,z],[x+8,49,z],[x,71-i*6,z]],4,[ice,1.4])
   }
   tick=(t,e,a)=>{
      const arm=.5+.5*sin(a*4.81)
      needle.rotation.z=1.34-.16*cos(t*3)-e*(1.67+arm)
      lever.rotation.z=.71-e*(.28+arm*.964)
      pour.scale.y=.01+.99*clamp((arm-.17)*3)*e
      pour.visible=e>.12
      steam.scale.y=(.73+.32*cos(t*4.3))*(.47+.93*e)
      steam.position.x=.014*sin(t*4)
   }
 }
 finish()
 // A new click catches the ratchet even during the last flourish.
 let zero=0,last=0
 return {root,update(t,heat=0){
   if(heat>0&&last===0||heat+.32<last)zero=t
   last=heat
   tick(t,heat,heat?t-zero:0)
 }}
}
