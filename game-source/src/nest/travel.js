// Four crank toys. Dimensions in millimetres on the pattern maker's bench.
// Each tray, including all its small moving pieces, is a single draw.
import * as T from '../vendor/three.module.js'
import {Paper,PI,tau,sin,cos,abs,sqrt,min,max,atan2,cream,ink,wood,teal,spruce,wine,brass,gold,flame,lemon,soot} from '../festival/cane.js'
import {pad,circle} from '../nest/skin.js'
const sides=[-1,1],red=0xd92924,navy=0x203450,mint=0x60d7b4,tan=0xf39857,fern=0x307858
const sat=x=>min(1,max(0,x))
const ease=x=>sat(x)**2*(3-2*sat(x))

export function travel(g,club,skin){
 const a=new Paper(skin),tree=new T.Group(),parts=[]
 function part(make=null,on=tree){
   const b=new T.Object3D(),j=a.pos.length
   on.add(b)
   if(make){make();parts.push([j,a.pos.length,b])}
   return b
 }
 const box=(...v)=>pad(a,...v)
 const bar=(u,v,r,c,n=5,end=r)=>a.rod(u,v,r,c,-.51,n,end)
 const bulb=(x,y,z,r,h,d,c,n=6,l=4)=>a.sphere(x,y,z,r,h,d,c,-.39,n,l)
 const nut=(x,y,z,r,c=gold)=>bar([x,y,z],[x,y,z+9],r,c,8,.2)
 const spin=(x,y,z,r,c=gold)=>circle(a,x,y,z,r,r*.095,c,-.64,13)
 function pine(x,y,z,h){
   bar([x,y,z],[x,y+.64*h,z],h*.055,wood)
   for(let j=0;j<3;j++){
      const u=y+h*(.14+.208*j)
      bar([x,u,z],[x,u+h*.436,z],h*(.237-.043*j),[spruce,fern,0x47a37a][j],7,1)
   }
 }
 function cog(x,y,z,r){
   const w=part(()=>{
     spin(0,0,0,r,brass);nut(0,0,3,r*.34)
     for(let j=0;j<8;j++){
       const t=tau*j/8,u=r*cos(t),v=r*sin(t)
       if(j%2===0)bar([0,0,0],[u,v,0],r*.092,gold,4)
       bar([u,v,0],[1.17*u,1.17*v,0],r*.151,brass,4)
     }
   })
   w.position.set(x,y,z);return w
 }
 function head(x,y,z,r,c=red){
   bulb(x,y,z,r,r,.946*r,tan,9,5)
   bulb(x+r*.949,y-.061*r,z,.254*r,.188*r,.239*r,tan)
   for(const s of sides)bulb(x+.66*r,y+.02*r,z+s*.718*r,.086*r,.105*r,.085*r,ink,5,3)
   bulb(x-r*.089,y+r*.532,z,1.04*r,.864*r,1.037*r,c,9,5)
   bar([x,y+.252*r,z],[x,y+.509*r,z],r*1.078,wine,11)
   bulb(x-r*.348,y+1.38*r,z,.271*r,.29*r,.278*r,cream)
 }
 function link(j,x,y,X,Y){
   j.position.set(x,y,0);j.rotation.z=atan2(Y-y,X-x)
   j.scale.x=sqrt((X-x)**2+(Y-y)**2)*.01
 }
 // The red touring bicycle. Solve knees against both rotating cranks,
 // either in its own rolling road or as a little stunt double.
 function cycle(small){
   const p=part(),set=f=>part(f,p),nodes=[]
   const n=small?11:15
   set(()=>{
     const rear=[-161,101,0],fork=[113,217,0],seat=[-66,267,0],hub=[-6,105,0]
     a.bend([rear,seat,hub,rear],9,small?teal:red,-.56,6)
     a.bend([[-48,201,0],[101,191,0],fork,hub],12,small?teal:red,-.49,6)
     a.bend([[161,101,0],fork,[108,271,0],[130,294,0]],8,cream,-.47,6)
     bar([130,294,-76],[130,294,76],7,brass)
     bulb(-67,273,0,45,12,25,wood)
     box(-174,222,0,113,11,74,brass)
     for(const s of sides)bar([-214,223,s*19],[-161,101,s*19],4,brass,4)
     nut(-6,105,23,32,brass)
     bar([-61,282,0],[23,378,0],37,small?flame:teal,7,46)
     bulb(-55,347,0,37,52,39,small?teal:gold)
     box(-69,363,0,34,13,89,wood)
     head(54,403,0,44)
     for(const s of sides){
       a.bend([[18,375,31*s],[54,311,47*s],[126,293,61*s]],14,small?flame:teal,-.14,5)
       bulb(126,295,61*s,16,15,15,cream,5,3)
     }
   })
   for(const s of sides){
     const wheel=set(()=>{
       circle(a,0,0,0,91,11,soot,-.39,n)
       circle(a,0,0,3,78,4,cream,-.31,n)
       for(let j=0;j<8;j++)bar([0,0,0],[79*cos(j*PI/4),79*sin(j*PI/4),0],2,brass,3)
       nut(0,0,11,14);nut(63,0,0,6,lemon)
     })
     wheel.position.set(s*161,101,0)
     const z=s*46
     const thigh=set(()=>bar([0,0,z],[100,0,z],23,navy,5,19))
     const shin=set(()=>bar([0,0,z],[100,0,z],19,navy,5,12))
     const shoe=set(()=>bulb(7,3,z,31,12,16,cream))
     const arm=set(()=>bar([0,0,s*29],[100,0,z],7,gold))
     nodes.push(t=>{
       wheel.rotation.z=-t
       const u=.554*t,x=-6+49*s*cos(u),y=105-49*s*sin(u)
       const dx=x+60,dy=y-276,L=sqrt(dx*dx+dy*dy),d=sqrt(max(0,124**2-.25*L*L))/L
       const X=-60+.5*dx-d*dy,Y=276+.5*dy+d*dx
       link(thigh,-60,276,X,Y);link(shin,X,Y,x,y);link(arm,-6,105,x,y)
       shoe.position.set(x,y,0)
     })
   }
   return [p,t=>nodes.forEach(step=>step(t))]
 }

 function pedal(){
   const [bike,pedalling]=cycle(false)
   const w=302,r=42,h=58,L=4*w+tau*r,N=35
   part(()=>{
     box(211,253,0,108,56,83,wood)
     for(let y=0;y<4;y++)box(211,231+y*16,0,117,9,92,tan)
     for(const i of sides){
       bar([212,224,i*34],[162,99,i*21],4,brass)
       bar([-161,101+i*11,19],[-6,105+i*28,26],3,brass)
     }
   },bike)
   // A little duck toller looks out of the wicker.
   const pup=part(()=>{
     bulb(0,7,0,39,41,37,tan)
     bulb(31,3,0,23,15,27,cream)
     bulb(49,12,0,8,7,11,ink)
     for(const i of sides){
       bulb(-12,2,i*35,19,27,8,wood)
       bulb(21,21,i*24,6,6,6,soot)
     }
   },bike)
   const gear=sides.map(s=>cog(s*w,h,99,40))
   const belt=Array.from({length:N},(_,i)=>part(()=>box(0,0,0,L/N*.91,12,174,i%7===0?lemon:i%2?teal:spruce)))
   for(const s of sides){
     box(0,h,s*94,559,61,12,ink)
     box(0,77,s*102,535,7,6,brass)
     for(let j=-3;j<=3;j++)nut(j*79,45,s*104,6)
   }
   for(const s of sides){
     pine(s*352,6,-129,s>0?272:311)
     box(315*s,7,0,147,14,306,wood)
   }
   return (q,e)=>{
     const travel=249*q
     pedalling(travel/102)
     pup.position.set(214,292+13*e+4*sin(q*5),0)
     pup.rotation.z=.14*sin(4*q)
     const lift=e*.162*(.49+.49*sin(4*q))
     bike.rotation.z=lift;bike.position.y=106+161*sin(lift)
     for(const a of gear)a.rotation.z=travel/r
     for(let i=0;i<N;i++){
       let v=(travel+i*L/N)%L
       const b=belt[i],s=v<L/2?1:-1
       v%=L/2
       const k=max(0,v-2*w)/r
       b.position.set((w-min(v,2*w)-r*sin(k))*s,h+s*r*cos(k),0)
       b.rotation.z=k
     }
   }
 }
 function jump(){
   const [bike,pedal]=cycle(true)
   bike.scale.setScalar(.303)
   function ramp(x){return 49+129*max(0,(352-abs(x))/192)**2}
   for(const s of sides){
     for(let j=0;j<14;j++){
       const x=160+j*18,X=x+18,y=ramp(x),Y=ramp(X)
       for(const side of [-1,1]){
          const v=side*122
          const z=side*94
          a.quad([x*s,0,z],[X*s,0,z],[X*s,Y,z],[x*s,y,z],j%2?teal:spruce,-.2)
          a.quad([x*s,y,z],[X*s,Y,z],[X*s,Y,v],[x*s,y,v],j%3?gold:spruce,-.41)
       }
       a.quad([x*s,y,-94],[X*s,Y,-94],[X*s,Y,94],[x*s,y,94],j%2?tan:wood,-.35)
     }
     bar([s*218,8,-113],[s*218,374,-113],6,teal)
     for(let j=0;j<5;j++)box(s*(227+j*16),345-j*3,-113,15,62-j*8,6,j%2?gold:lemon)
     nut(s*218,378,-112,9)
   }
   // A loop, angled toward the shelf so the hoop and the landing read.
   const ring=part(()=>{
     for(let j=0;j<22;j++){
       const node=k=>[167*cos(k*tau/22),192*sin(k*tau/22),0]
       bar(node(j),node(j+1),12,j%2?flame:gold,6)
     }
   })
   ring.position.y=339;ring.rotation.y=.911
   bar([0,2,0],[0,153,0],12,brass)
   for(const s of sides){
     pine(323*s,0,-152,221)
     bar([0,46,102],[202*s,46,102],11,ink)
     bar([0,101,0],[144*s,9,96],6,brass)
   }
   bar([0,524,0],[0,579,0],5,brass)
   const star=part(()=>{
     nut(0,0,8,10,cream)
     for(let j=0;j<5;j++){
       const pt=(i,r)=>[r*sin(tau*i/5),r*cos(tau*i/5),0]
       a.quad(pt(j,46),pt(j+.5,20),[0,0,11],pt(j-.5,20),lemon,.72)
     }
   })
   star.position.y=579
   const gear=cog(0,62,116,48),pair=sides.map(s=>cog(s*88,48,116,37))
   let loop=false
   return (q,e)=>{
     const t=.91*q,x=328*sin(t),v=abs(x),z=44*cos(t),s=cos(t)<0?-1:1
     const air=v<160
     if(!air)loop=e>.36
     const arc=1-(v/160)**2
     const y=air?178+119*arc+46*e*arc**2:ramp(x)
     const slope=air?1.487*v/160:1.344*sat((352-v)/192)
     const yaw=atan2(44*sin(t),328*cos(t)),f=abs(cos(yaw))
     const pitch=-Math.sign(x)*s*atan2(slope*f,1)
     // Each tyre supports the toy on its own tangent to the curved ramp.
     const offset=48.79*cos(pitch)*f,up=48.79*abs(sin(pitch))
     const support=max(0,v+offset>160?ramp(v+offset)-y+up:0,v-offset>160?ramp(v-offset)-y-up:0)
     const spin=air&&loop?tau*ease(.5+x*s/320):0
     const roll=pitch+spin
     bike.rotation.set(0,yaw,roll,'YXZ')
     const d=56*(sin(roll)-sin(pitch))
     bike.position.set(x+s*d,y+2.15+support+56*(cos(pitch)-cos(roll)),z)
     pedal(13.4*t)
     gear.rotation.z=t*3
     for(const k of pair)k.rotation.z=-t*3.89
     star.rotation.z=t
   }
 }
 function paddle(){
   const boat=part(()=>{
     // Clinched cedar hull, hollow to the keel. The ends curl up and
     // pinch together around varnished stem bands.
     for(const s of sides){
       const rail=[]
       const line=i=>{
         const u=i/8,x=306*u,h=93+54*u**4,z=72*s*(1-u*u)
         return [[x,4,0],[x,41+22*u**4,z*.89],[x,h-13,z],[x,h,z],[x,h-1,z*.87],[x,31,0]]
       }
       for(let i=-8;i<=8;i++){
         const v=line(i)
         rail.push(v[3])
         if(i===-8)continue
         const u=line(i-1)
         for(let j=0;j<5;j++)
           a.quad(u[j],u[j+1],v[j+1],v[j],[wine,red,cream,wood,tan][j],-.35)
       }
       a.bend(rail,5,wood,-.25,4)
       for(let i=0;i<3;i++)a.bend([[s*(193+23*i),85,43],[s*(206+23*i),66,40],[s*(193+23*i),48,38]],4,lemon,-.25,3)
     }
     bar([-116,37,0],[-116,458,0],6,brass)
     bulb(-116,462,0,11,11,11,lemon)
     for(const s of sides)bar([-116,408,0],[s*286,138,0],2,ink,4)
     for(const x of [-161,-48,94])box(x,86,0,28,9,116,wood)
     // One tiny orange life jacket and the double cuff of a wool hat.
     bar([88,89,0],[81,143,0],25,flame,7,33)
     box(80,114,33,39,8,6,cream)
     head(81,158,0,24,teal)
   })
   const sail=part(()=>{
     bar([0,211,0],[279,226,0],5,wood)
     const node=(u,v)=>[264*u*(1-v),220+189*v+15*u*(1-v),20*sin(u*PI)*(1-v)]
     for(let j=0;j<8;j++)for(let k=0;k<5;k++){
        const u=j/8,v=k/5
        a.quad(node(u,v),node(u+.125,v),node(u+.125,v+.2),node(u,v+.2),k===0?red:j===0?lemon:cream,-.28)
     }
     // A red maple cut from two halves.
     for(const s of sides){
       const line=[[0,38],[9,25],[14,29],[12,9],[20,14],[22,7],[34,9],[31,0],[36,-5],[21,-15],[24,-22],[4,-20],[2,-36],[0,-36]]
       for(let j=1;j<line.length;j++){
          const pt=k=>[79+s*line[k][0],296+line[k][1],23]
          a.quad([79,296,23],pt(j-1),pt(j),null,red,-.71)
       }
     }
     a.quad([0,453,0],[87,438,10],[0,422,0],null,flame,-.4)
   },boat)
   sail.position.x=-116
   const blade=part(()=>{
     bar([0,-146,0],[0,47,0],5,wood,6)
     bulb(0,-118,0,15,36,6,tan)
     bulb(0,44,0,12,5,5,brass)
     for(const y of [32,-19])bulb(0,y,0,8,9,8,cream)
   },boat)
   const arms=sides.map(s=>part(()=>bar([0,0,0],[100,0,0],8,teal),boat))
   const waves=[-115,105,181].map((z,k)=>{
     const p=part(()=>{
       let prev
       for(let j=0;j<=54;j++){
         const u=j*tau/9,x=(j-27)*14,y=44+13*(2-k)+17*sin(u)+10*cos(u*2)
         const top=[x,y,0]
         if(prev){
            a.quad([x-14,0,0],[x,0,0],top,prev,[teal,0x20648b,0x37afaf][k],-.3)
            if(y>53)bar(prev,top,5,cream,3)
         }
         prev=top
       }
     })
     p.position.z=z
     return p
   })
   const trout=part(()=>{
     bulb(0,0,0,51,19,12,0xed684c,9,5)
     bulb(0,-8,0,47,13,13,lemon)
     a.quad([38,0,0],[66,24,0],[58,1,0],[68,-22,0],wine,-.34)
     a.quad([2,14,0],[19,32,0],[19,12,0],null,red)
     nut(-33,4,10,5,ink)
   })
   const c=cog(-319,54,22,43)
   const x=-353,z=-79
   for(let i=0;i<4;i++)bar([x,41+49*i,z],[x,90+49*i,z],42-i*4,i%2?cream:red,12,38-i*4)
   bar([x,229,z],[x,242,z],41,ink,11)
   bulb(x,261,z,21,30,21,lemon,9,6)
   for(const s of sides)bar([x+s*24,239,z],[x+s*24,284,z],4,wood)
   bar([x,278,z],[x,312,z],43,red,11,1)
   bulb(x,315,z,8,8,8,gold)
   return (q,e)=>{
     const t=1.51*q,h=sin(t)
     boat.position.y=86+12*h+4*e
     boat.rotation.set(.066*h,0,(.067+e*.081)*cos(t))
     sail.rotation.y=.072+.225*sin(t*.61)
     c.rotation.z=t
     for(let j=0;j<3;j++)waves[j].position.x=27*sin(t+j*2)
     const w=2.23*q
     blade.position.set(131+18*cos(w),122+14*sin(w),52)
     blade.rotation.z=.538*cos(w)
     blade.rotation.x=-.37+.123*sin(w)
     for(let j=0;j<2;j++){
       const h=j?32:-19
       link(arms[j],89,130,blade.position.x-h*sin(blade.rotation.z),blade.position.y+h*cos(blade.rotation.z))
       arms[j].position.z=43
     }
     const u=(q*.372)%1,b=4*u*(1-u)
     trout.position.set((.5-u)*674,27+b*(36+235*e),145)
     trout.rotation.z=(u-.5)*2.2
     trout.scale.setScalar(sat((trout.position.y-5)/72))
   }
 }
 function hike(){
   const from=-294,dx=49,dy=22
   // Layers of cut birch standing for the granite of North Light.
   for(const [x,y,z,r,c] of [[-208,421,-152,207,teal],[131,589,-121,274,spruce],[-83,383,-64,192,0x337583]]){
     for(const s of sides){
       const u=[x,y,z],v=[x+s*r,4,z],h=[x,4,z+58]
       a.quad(u,h,v,null,s<0?c:0x16445b,-.24)
       const pt=(f,k)=>[x+s*r*f*k,y*(1-f)+4*f,z+58*f*(1-k)]
       const ice=k=>{
         const q=pt(k%2?.191:.289,k/4);q[2]+=2;return q
       }
       for(let j=0;j<4;j++)a.quad([x,y,z+2],ice(j),ice(j+1),null,s>0?0x92c2ba:cream,-.24)
     }
   }
   for(let k=0;k<=12;k++){
     const x=from+k*dx,y=39+k*dy
     box(x,y*.5,32,48,y,117,k%2?0x337268:0x245451)
     box(x,y,32,50,12,136,k%3?tan:wood)
     nut(x,y-17,94,6)
   }
   pine(-344,0,-63,333);pine(-238,0,-34,214);pine(336,0,-66,414)
   pine(374,0,96,246);pine(271,0,149,196);pine(-376,0,98,153)
   bar([243,226,-41],[243,538,-41],5,brass)
   a.quad([243,532,-39],[311,497,-25],[243,468,-39],null,flame,-.38)
   bulb(243,539,-41,8,8,8,gold)
   const sun=part(()=>{
     nut(0,0,0,78,lemon)
     for(let j=0;j<12;j++){
       const u=tau*j/12,X=cos(u),Y=sin(u)
       bar([87*X,87*Y,0],[101*X,101*Y,0],4,gold,4)
     }
   })
   sun.position.set(-155,506,-184)
   const pack=part(()=>{
     bar([0,0,0],[3,63,0],27,lemon,8,34)
     box(-36,43,0,33,61,64,teal)
     bar([-36,66,-38],[-36,66,38],11,red,6)
     nut(-36,66,36,9,cream)
     head(12,87,0,27)
   })
   const legs=sides.map(s=>({
     a:part(()=>bar([0,0,0],[100,0,0],13,navy)),
     b:part(()=>bar([0,0,0],[100,0,0],10,navy)),
     boot:part(()=>bulb(3,0,0,16,8,13,wood)),
     hand:part(()=>a.bend([[0,0,0],[33,-19,0],[55,-4,0]],9,red,-.18)),
     pole:part(()=>bar([0,-127,0],[0,13,0],3,brass))
   }))
   const plane=part(()=>{
      for(const s of sides){
         a.quad([-51,0,0],[41,5,32*s],[21,-3,0],null,s>0?cream:lemon,-.38)
         a.quad([-51,0,0],[21,-3,0],[37,-19,0],null,flame,-.45)
      }
   })
   const gears=[cog(127,85,110,64),cog(28,51,110,38),cog(216,51,110,28)]
   const goose=part(()=>{
     bulb(0,24,0,47,26,23,cream,10,6)
     bulb(-9,29,9,41,17,16,wood,9)
     a.bend([[26,19,0],[41,39,0],[38,67,0]],9,ink)
     bulb(41,68,0,15,14,14,ink)
     bulb(55,65,0,14,6,9,ink)
     bulb(38,65,11,11,6,4,cream)
   })
   for(const i of sides)bar([-176+i*14,1,146],[-176+i*10,33,146],4,brass)
   pine(-87,0,157,162)
   for(const [x,y,r] of [[-352,9,14],[-316,6,12],[-54,9,16],[361,7,12],[329,4,9]]){
     bar([x,1,162],[x,y+16,162],5,cream)
     bulb(x,y+13,162,r,10,r,flame)
     for(const i of sides)bulb(x+i*.43*r,y+20,162+5,3,2,3,lemon,5,3)
   }
   return (q,e)=>{
     const t=.505*q,p=6-6*cos(t),up=sin(t)>0?1:-1
     const x=from+dx*p,y=112+dy*p+5*sin(tau*p)
     pack.position.set(x,y,42)
     pack.rotation.y=atan2(.153*cos(t),sin(t))
     pack.rotation.z=-.074+.034*cos(PI*p)
     sun.rotation.z=q*.278
     gears.forEach((gear,j)=>gear.rotation.z=q*[1,-1.67,-2.29][j])
     goose.position.set(-176,23,146)
     goose.rotation.z=.09*sin(q*5)+.32*sin(q*3)*e
     legs.forEach((o,j)=>{
        const n=2*Math.floor((p+j)/2)-j,g=ease(p-n-.5),v=12*sat((n+2*g)/12)
        const X=from+dx*v,Y=53+dy*v+18*sin(PI*g),z=19+45*j
        const A=(x+X)*.5+up*16,B=(y+Y)*.5+6
        link(o.a,x,y,A,B);link(o.b,A,B,X,Y)
        o.a.position.z=o.b.position.z=z;o.boot.position.set(X,Y,z)
        o.hand.position.set(x,y+54,z)
        o.hand.rotation.y=pack.rotation.y
        const k=.46*cos(PI*(p+j))+(j?0:.81*e)
        o.hand.rotation.z=k
        const reach=55*cos(k)+4*sin(k),yaw=pack.rotation.y
        o.pole.position.set(x+cos(yaw)*reach,y+54+55*sin(k)-4*cos(k),z-sin(yaw)*reach)
        o.pole.rotation.z=.24*sin(PI*(p+j))
     })
     const u=sin(.716*q)
     plane.position.set(322*u,498+76*e-28*u,146)
     plane.rotation.set(.35*sin(2*q),atan2(.15*u,-cos(.716*q)),.17)
   }
 }

 const move=({pedal,paddle,jump,hike})[club]()
 const root=new T.Group(),mesh=a.finish('Finch · '+club,root),geom=mesh.geometry
 root.name=mesh.name
 const P=geom.attributes.position,N=geom.attributes.normal,r=P.array,n=N.array
 const source=r.slice(),norm=n.slice(),normal=new T.Matrix3()
 for(let j=0;j<r.length;j++)r[j]*=.001
 P.setUsage(T.DynamicDrawUsage);N.setUsage(T.DynamicDrawUsage)
 // Static scenery stays on the GPU. Send one span per moving assembly.
 const spans=[]
 for(const [first,end] of parts){
   const tail=spans.at(-1)
   if(tail&&first-tail[1]<1392)tail[1]=end
   else spans.push([first,end])
 }
 geom.boundingSphere=new T.Sphere(new T.Vector3(0,.31,0),.592)
 let phase=0,last,heat
 function update(t,e=0){
   if(last===t&&heat===e)return
   if(last!==undefined)phase+=max(0,min(.12,t-last))*(1+1.38*e)
   last=t;heat=e
   move(phase,e)
   tree.updateMatrixWorld(true)
   for(const [first,end,joint] of parts){
     const v=joint.matrixWorld.elements,m=normal.getNormalMatrix(joint.matrixWorld).elements
     for(let j=first;j<end;j+=3){
       const x=source[j],y=source[j+1],z=source[j+2]
       r[j]=(v[0]*x+v[4]*y+v[8]*z+v[12])*.001
       r[j+1]=(v[1]*x+v[5]*y+v[9]*z+v[13])*.001
       r[j+2]=(v[2]*x+v[6]*y+v[10]*z+v[14])*.001
       const a=norm[j],b=norm[j+1],c=norm[j+2]
       n[j]=m[0]*a+m[3]*b+m[6]*c
       n[j+1]=m[1]*a+m[4]*b+m[7]*c
       n[j+2]=m[2]*a+m[5]*b+m[8]*c
     }
   }
   P.clearUpdateRanges();N.clearUpdateRanges()
   for(const [start,end] of spans){
     P.addUpdateRange(start,end-start)
     N.addUpdateRange(start,end-start)
   }
   P.needsUpdate=N.needsUpdate=true
 }
 update(0)
 return {root,update}
}
