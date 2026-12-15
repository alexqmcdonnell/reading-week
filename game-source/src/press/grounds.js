// Recreation plates. These are cut from the original plots and the same
// survey points the clubs use. They also work before the actors or their
// equipment have been unpacked.
import {courts,paper,fir,straw,ochre,red,jade,shadow,box,edge,stroke,dot,line,leaf,pennant} from './courts.js'
import {trail,watch} from '../fieldwork/knot-plan.js'
import {fairways} from '../sport/flight.js'
import {angle} from '../runup.js'
import {pad} from '../skating/edge.js'
import {pad as picnic} from '../orbit/course.js'
export {pigment} from './courts.js'

const {PI,sin,cos,atan2,max,min,abs}=Math,tau=2*PI
const chamois='#dfaa61',bark='#704732',sunset='#cb5f39',blue='#245669'
const clubs=new WeakMap()
// Near the painted stands, on the open side of each path.
const bikes={
 first:[6.7,1.11,1],alumni:[5.85,-1.72,-2],gardenRack:[-5.42,2.73,-3],
 artists:[5.91,-3.24,4],cedarShare:[-1.27,-5.06,1],pitchShare:[.11,-5.81,-4],
 baselineBike:[5.215,-5.19,2],arrival:[.41,-5.287,-1],lightShare:[-6.272,-2.725,-4],
 eastRack:[-4.171,-4.38,1],rackApple:[-7.08,-2.56,3],harbourRack:[4.78,4.582,2]
}
// First leg of each paired race, following derby/course.js.
const starts=[['highStreet',0,1],['scienceDrive',5,6],['downhill',0,1],
 ['wharf',5,4],['club',4,3],['lakeshorePath',14,15],['north',5,6],
 ['orchard',8,7],['lakeshorePath',9,8]]
function survey(w){
 const signs=[],wheels=[],spots=Object.create(null)
 for(const s of w.spots){
   spots[s.id]=s
   const offset=bikes[s.id]
   if(s.kind==='rack'&&offset)wheels.push({x:s.x+offset[0],z:s.z+offset[1],kind:offset[2]})
 }
 for(const [key,i,j] of starts){
   const r=w.paths?.find(p=>p.id===key),at=r?.points?.[i],to=r?.points?.[j]
   if(!at||!to)continue
   const yaw=atan2(to[0]-at[0],at[1]-to[1])
   const gap=r.width*.5+(key==='downhill'?3.561:1.49)
   // At MacLeod the gate shares a five-way crossing. Both pennants
   // stand on the observatory side of the east-west footway.
   signs.push({x:at[0],z:at[1],dx:gap*cos(yaw),dz:gap*sin(yaw),summit:key==='downhill'})
 }
 const route=spots.eastern?trail(spots.eastern,w):null
 const details={spots,signs,wheels,holes:fairways({world:w}),route,watch:route&&watch(route[1])}
 clubs.set(w,details)
 return details
}
function oval(c,x,z,w,h,col){
 c.beginPath();c.ellipse(x,z,w,h,0,0,tau);c.fillStyle=col;c.fill()
}
function fill(c,col,out,n){
 c.fillStyle=col;c.fill()
 if(out)line(c,out,n)
}
// A palm-sized share bike. The lamps and wicker creels are picked out
// only on the close proof. The spokes use a single pass through the ink.
function bike(c,x,z,kind,k,sky=false){
 const id=abs(kind),body=id===1?red:id===2?blue:id===3?jade:sunset
 c.save();c.translate(x,z)
 if(kind<0)c.scale(-1,1)
 const h=max(.213,1.03/k)
 if(!sky)oval(c,.24,1.353,3.406,.306,shadow)
 for(let i=-1;i<=1;i+=2){
   const u=1.86*i
   dot(c,u,0,1.236,paper,fir,h)
   dot(c,u,0,.914,'#9daf70',bark,h*.57)
   if(k>5.64){
     c.beginPath()
     for(let j=0;j<5;j++){
       const a=j*PI/5,dx=.929*sin(a),dy=.929*cos(a)
       edge(c,u-dx,-dy,u+dx,dy)
     }
     line(c,'#fff4cdd5',.084)
   }
 }
 c.beginPath();c.moveTo(-1.86,0);c.lineTo(-.557,-1.374)
 c.lineTo(-.129,.157);c.lineTo(-1.86,0)
 edge(c,-.124,.161,1.15,-1.16);edge(c,1.274,-1.049,1.882,0)
 if(id%2)edge(c,-.583,-1.09,1.162,-1.139)
 else c.quadraticCurveTo(1.24,-.943,.912,-2.049)
 line(c,paper,h*2.56);line(c,body,h*1.173)
 c.beginPath();edge(c,-1.03,-1.45,-.271,-1.45)
 edge(c,.906,-1.986,1.289,-1.097);edge(c,.756,-1.96,1.467,-1.969)
 line(c,fir,h*1.41)
 dot(c,-.113,.159,.298,straw,fir,h*.734)
 dot(c,1.406,-1.992,.194,straw,fir,h*.53)
 if(id===3){
   box(c,1.409,-2.078,1.143,.721,chamois,bark,h*.91)
   dot(c,1.716,-2.136,.34,red);dot(c,2.207,-2.241,.325,paper)
   dot(c,1.982,-2.509,.341,straw,jade,.119)
 }else if(id===4){
   box(c,-2.509,-1.958,1.291,.665,chamois,bark,h)
   stroke(c,-1.83,-2.042,-1.83,-1.224,fir,h)
 }else if(k>4.7){
   c.beginPath();edge(c,-2.95,-.42,-3.871,-.42);edge(c,-3,.027,-3.488,.027)
   line(c,fir,.148)
 }
 c.restore()
}
// The tee and the little brass cage are placed independently. The
// paper shows the two objects, never a suggested line through the trees.
const fruits=[red,blue,ochre]
function basket(c,b,k,i){
 c.save();c.translate(b.x,b.z)
 const tint=fruits[i]
 c.beginPath();c.moveTo(-4.78,1.55)
 c.bezierCurveTo(-6.14,-.24,-3.788,-3.4,-.22,-3.248)
 c.bezierCurveTo(3.079,-3.156,6.052,-1.58,5.132,.328)
 c.bezierCurveTo(4.551,1.872,.224,3.171,-2.812,2.49)
 c.closePath();fill(c,'#95af66','#557b4c',.237)
 oval(c,.503,.32,2.291,.617,shadow)
 const h=max(.165,.735/k)
 stroke(c,0,.242,0,-5.441,fir,h*2.892)
 stroke(c,-.034,.081,-.034,-5.446,paper,h*1.306)
 pennant(c,0,-1.61,4.678,tint)
 c.beginPath();c.moveTo(-1.138,-3.856);c.lineTo(-.42,-1.82)
 c.lineTo(.42,-1.82);c.lineTo(1.138,-3.856);c.closePath()
 fill(c,paper,fir,h)
 c.beginPath();edge(c,-.62,-3.789,-.22,-1.762);edge(c,.62,-3.789,.22,-1.762)
 line(c,jade,h)
 box(c,-1.491,-2.279,2.982,.933,tint,fir,h)
 box(c,-1.301,-4.553,2.602,.862,straw,fir,h)
 if(k>4.62){
   for(let j=-2;j<=2;j++)stroke(c,j*.513,-2.177,j*.442,-1.483,paper,.127)
 }
 c.restore()
}
function disc(c,hole,k,i){
 const {tee,yaw}=hole
 c.save();c.translate(tee.x,tee.z);c.rotate(yaw)
 box(c,-1.826,-3.366,3.672,5.692,'#719459')
 box(c,-1.09,-2.852,2.18,4.687,fir,paper,.244)
 box(c,-1.09,-2.827,2.18,.467,straw)
 c.restore()
 basket(c,hole.basket,k,i)
}
function tower(c,x,z,k,col,pennon){
 c.save();c.translate(x,z)
 const wide=max(.21,.79/k)
 oval(c,.554,.565,2.479,1.953,shadow)
 c.beginPath()
 for(let j=0;j<8;j++){
   const a=(j+.5)*PI/4
   c.lineTo(cos(a)*2.094,sin(a)*2.094)
 }
 c.closePath();fill(c,chamois,fir,wide*1.322)
 if(k>2.74){
   c.beginPath()
   for(let i=-2;i<3;i++)edge(c,-1.818+.119*abs(i),i*.65,1.818-.119*abs(i),i*.65)
   line(c,bark,.108)
 }
 dot(c,0,0,.754,bark,paper,.226)
 if(pennon)pennant(c,0,-.28,4.463,col)
 c.restore()
}
function ropeBridge(c,a,b,i,k){
 const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
 c.save();c.translate(a.x,a.z);c.rotate(atan2(dz,dx))
 const h=max(.159,.714/k)
 if(i===4||i===5){
    const w=i===5?straw:paper
    stroke(c,0,0,L,0,fir,h*3.17)
    stroke(c,0,0,L,0,w,h*1.338)
    if(k>2.44){
      box(c,L*.49,-.333,1.356,.792,red,bark,h)
      stroke(c,L*.49,.112,L*.534,1.481,fir,h)
      stroke(c,L*.49,1.481,L*.559,1.481,fir,h*1.221)
    }
 }else if(i===6){
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L/2,2.863,L,0)
    line(c,fir,h*3);line(c,paper,h)
    box(c,L/2-.69,1.023,1.38,.779,red,fir,h)
 }else{
    const half=i===2?1.187:.88
    stroke(c,.3,.56,L+.3,.56,shadow,2.1)
    if(i!==2)box(c,0,-half,L,half*2,chamois)
    const count=i===2?6:max(4,Math.floor(L/(k>5?.78:1.49)))
    c.beginPath()
    for(let j=0;j<count;j++){
       const q=(j+.5)*L/count
       if(i===2)dot(c,q,0,.96,chamois,bark,h)
       else edge(c,q,-half,q,half)
    }
    if(i!==2)line(c,bark,h)
    for(let v=-half;v<=half;v+=half*2){
       stroke(c,0,v,L,v,fir,h*1.883)
       if(k>2.66)stroke(c,0,v-.08,L,v-.08,paper,h*.751)
    }
 }
 c.restore()
}
function woods(c,d,k){
 const r=d.route,q=d.watch
 for(let i=0;i<r.length;i++)ropeBridge(c,r[i],r[i].end,i,k)
 ropeBridge(c,r[1],q[0],6,k);ropeBridge(c,q[0],q[1],6,k)
 ropeBridge(c,q[1],r[3],5,k)
 for(let j=1;j<5;j++)tower(c,r[j].x,r[j].z,k,j%2?red:blue,j!==1)
 tower(c,q[0].x,q[0].z,k,straw,false);tower(c,q[1].x,q[1].z,k,straw,true)
 // The far end of the zip runs down to a mat between two stanchions.
 const p=r[4].end
 c.save();c.translate(p.x,p.z);c.rotate(atan2(p.z-r[4].z,p.x-r[4].x))
 box(c,-1.153,-1.318,2.306,2.636,paper,fir,max(.212,.746/k))
 box(c,-.41,-1.21,.882,2.42,red)
 dot(c,0,-1.481,.431,ochre,fir,.173)
 dot(c,0,1.481,.431,ochre,fir,.173)
 c.restore()
 if(k>2.64){
   // The tower's counterweight bucket.
   const b=q[1]
   stroke(c,b.x-1.28,b.z,b.x-1.28,b.z-5.11,bark,.312)
   stroke(c,b.x-1.28,b.z-4.862,b.x-4,b.z-4.862,bark,.324)
   stroke(c,b.x-3.79,b.z-4.848,b.x-3.79,b.z-2.195,fir,.171)
   box(c,b.x-4.643,b.z-2.26,1.671,1.311,ochre,fir,.18)
   box(c,b.x-4.692,b.z-2.29,1.783,.285,paper)
 }
}
// Student Commons. The board carries the same six chalk colours and
// stroke breaks as the work outside the Huntsman, cut into a slate off
// the corner of the walk so its print clears the club's pin.
const chalk=['#ff886f','#ffda75','#fff9df','#80e2e1','#faa6bf','#bddb76']
function chalkLines(c,q,k){
 let last=-1,u=0,v=0
 c.save();c.scale(.01191,.01191);c.translate(-384,-296)
 const width=max(18,82/k)
 for(let j=0;j<q.length&&j<=1202;j++){
   const a=q[j]
   if(!a||!Number.isFinite(a[0])||!Number.isFinite(a[1]))continue
   const col=a[2]|0
   if(last!==col){
     if(last!==-1)line(c,chalk[last]||paper,width)
     c.beginPath();last=col
   }
   if(a[3]||!j){u=a[0];v=a[1]}
   c.moveTo(u,v);u=a[0];v=a[1];c.lineTo(u+.002,v)
 }
 if(last!==-1)line(c,chalk[last]||paper,width)
 c.restore()
}
function slate(c,s,k,q){
 c.save();c.translate(s.x+2.473,s.z-5.041);c.rotate(-.108)
 c.beginPath()
 c.moveTo(-4.91,-3.193);c.lineTo(-4.206,-3.76);c.lineTo(3.92,-3.763)
 c.lineTo(4.924,-2.984);c.lineTo(4.953,.461);c.lineTo(4.626,.971)
 c.lineTo(4.952,1.35);c.lineTo(4.917,3.668);c.lineTo(-2.97,3.713)
 c.lineTo(-3.677,3.349);c.lineTo(-4.892,3.516);c.closePath()
 fill(c,'#375b54',fir,max(.291,.81/k))
 c.save();c.clip()
 c.beginPath()
 for(let j=-8;j<8;j++)edge(c,-6,j*.73,6,j*.73-2.323)
 line(c,'#ecdeb51a',.186)
 if(q?.length)chalkLines(c,q,k)
 else{
   // The club's chalk-a-leaf exercise before anyone has signed it.
   leaf(c,-.312,.008,2.602,paper)
   leaf(c,-.3,.05,2.101,jade)
   stroke(c,-.316,.716,-.316,-1.214,paper,.149)
   stroke(c,-1.423,-.132,-.316,.716,paper,.17)
   stroke(c,.74,-.132,-.316,.716,paper,.17)
 }
 c.restore()
 stroke(c,3.291,3.383,4.351,2.684,chalk[0],.384)
 stroke(c,2.321,3.086,3.663,2.36,straw,.351)
 stroke(c,3.666,3.411,4.472,2.996,paper,.39)
 c.restore()
}
// Nell's parlour guitar, laid out at the Quad and the Big Lawn.
function guitar(c,x,y,k,col){
 c.save();c.translate(x,y);c.rotate(-.383)
 oval(c,-1.47,.389,2.68,1.732,shadow)
 c.beginPath();c.moveTo(-1.462,-1.653)
 c.bezierCurveTo(-4.911,-3.693,-5.923,3.32,-1.64,1.783)
 c.bezierCurveTo(-.354,.996,-.051,1.854,.919,1.466)
 c.bezierCurveTo(2.432,.777,1.872,-2.343,.265,-1.711)
 c.quadraticCurveTo(-.772,-1.279,-1.462,-1.653)
 c.closePath();fill(c,straw,bark,max(.326,1.102/k))
 dot(c,-.67,-.096,.706,col,bark,.224);dot(c,-.67,-.096,.477,fir)
 stroke(c,-2.703,-.665,-2.703,.498,bark,.311)
 box(c,.558,-.499,4.017,.783,bark,fir,.141)
 box(c,4.204,-.648,1.16,.973,ochre,bark,.18)
 stroke(c,-2.706,-.133,5.045,-.133,paper,.17)
 if(k>5.2){
   c.beginPath()
   for(let j=0;j<6;j++)edge(c,1.176+j*.494,-.509,1.176+j*.494,.296)
   line(c,paper,.081)
 }
 c.restore()
}
function race(c,r,k){
 const h=max(.218,.74/k)
 // The little checkerboard flags are cut at the club gates,
 // outside the path's cream overprint.
 for(let j=-1;j<2;j+=2){
   const d=r.dx*j>0?1:-1
   const x=r.x+j*r.dx-(r.summit&&d>0?.31:0)
   const z=r.z+(r.summit&&d>0?-4.127:j*r.dz)
   c.save();c.translate(x,z);c.scale(d,1)
   stroke(c,0,.366,0,-3.858,fir,h*1.6)
   box(c,0,-3.734,2.711,1.745,paper,fir,h)
   if(k<3.11){box(c,.03,-3.523,2.63,1.411,red)}
   else{
     c.beginPath()
     for(let n=0;n<4;n++)for(let i=n%2;i<3;i+=2)c.rect(n*.678,i*.581-3.727,.689,.591)
     fill(c,fir)
   }
   dot(c,0,-3.997,.313,red,fir,.135)
   c.restore()
 }
}
function swoop(c,s,k,flight){
 c.save();c.translate(s.x,s.z);c.rotate(angle)
 const h=max(.161,.586/k)
 box(c,-2.352,.282,4.704,5.153,ochre,fir,h*1.821)
 c.beginPath()
 for(let j=1;j<13;j++)edge(c,-2.261,.252+j*.393,2.261,.252+j*.393)
 line(c,bark,h)
 for(let j=-1;j<2;j+=2){
   stroke(c,2.17*j,.079,2.17*j,5.54,straw,h*2.071)
   for(let i=1;i<=4;i++){
     const u=j*(2.14+.36*i),v=-5*i
     box(c,u-.254,v-.46,.508,.914,paper,fir,h)
     box(c,u-.254,v-.46,.508,.42,i%2?red:straw)
   }
 }
 c.restore()
 // Raise the lip above the overprinted footpath, in the same profile
 // as the bleachers. When the jump has been landed the club adds its
 // little bicycle to the air above the timber.
 c.save();c.translate(s.x,s.z)
 if(k>2.161){
   c.beginPath();c.moveTo(-3.856,-4.258)
   c.bezierCurveTo(-.164,-4.091,1.212,-4.552,2.214,-6.188)
   c.lineTo(2.249,-2.132);c.closePath();fill(c,chamois,bark,h*1.253)
   stroke(c,1.921,-5.543,1.921,-2.422,bark,h*1.21)
   stroke(c,-.254,-4.218,1.921,-2.422,bark,h*1.33)
   c.beginPath();c.moveTo(-4.336,-4.388)
   c.bezierCurveTo(-.164,-4.091,1.212,-4.552,2.214,-6.188)
   line(c,bark,h*3.641);line(c,paper,h*1.366)
 }
 pennant(c,2.31,-2.361,4.702,straw,red)
 c.save();c.scale(-1,1);pennant(c,5.871,2.652,3.705,straw,red);c.restore()
 if(flight&&k>2.631){
   c.translate(9.792,-6.156);c.rotate(.249);c.scale(1.136,1.136)
   bike(c,0,0,1,k,true)
   c.beginPath();edge(c,-3.43,-.508,-4.507,-.562);edge(c,-3.85,.064,-5.234,.111)
   line(c,jade,h)
 }
 c.restore()
}
// The cardinal spline from the skating club's own figure book.
// Knots are written in centimetres. Chain one cubic per knot pair.
function goodLine(q){
 if(!Array.isArray(q)||q.length<4||q.length>48)return false
 for(let j=0;j<q.length;j++){
   const t=q[j]
   if(!t||!Number.isFinite(t[0])||!Number.isFinite(t[1])||abs(t[0])>998||abs(t[1])>998)return false
 }
 return true
}
function gap(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function skating(c,k,etch){
 c.save();c.translate(pad.x,pad.z);c.rotate(-pad.yaw)
 const e=pad.r,l=pad.l
 oval(c,.693,.912,e+1.14,l+1.02,shadow)
 oval(c,0,0,e+.859,l+.88,paper);line(c,fir,.213)
 oval(c,0,0,e,l,'#89bab7');line(c,blue,max(.22,.868/k))
 c.clip()
 c.beginPath()
 for(let i=-4;i<5;i++)edge(c,-e,i*2.063,e,i*2.063-.873)
 line(c,'#cbe4cd91',.257)
 if(goodLine(etch)){
    const n=etch.length
    c.beginPath();c.moveTo(etch[0][0]*.01,etch[0][1]*.01)
    for(let i=0;i<n;i++){
       const a=etch[(n+i-1)%n],b=etch[i],d=etch[(i+1)%n],e=etch[(i+2)%n]
       const len=gap(b,d)
       const u=.79*min(len,gap(a,b))/max(.1,gap(a,d))/3
       const v=.79*min(len,gap(d,e))/max(.1,gap(b,e))/3
       c.bezierCurveTo((b[0]+(d[0]-a[0])*u)*.01,(b[1]+(d[1]-a[1])*u)*.01,
          (d[0]-(e[0]-b[0])*v)*.01,(d[1]-(e[1]-b[1])*v)*.01,d[0]*.01,d[1]*.01)
    }
    c.closePath()
    line(c,blue,max(.584,1.531/k));line(c,paper,max(.241,.649/k))
 }else{
    c.beginPath();c.moveTo(-2.118,-6.243)
    c.bezierCurveTo(-8.147,-6.14,5.733,4.534,2.873,6.430)
    c.bezierCurveTo(-1.872,9.561,-4.858,3.131,-.932,-.344)
    c.bezierCurveTo(3.754,-4.484,4.13,-7.543,-2.118,-6.243)
    line(c,paper,max(.284,.738/k))
 }
 c.restore()
}
function near(p,x,z,w,h,d){return p&&abs(p.x-x)<w+d&&abs(p.z-z)<h+d}
// Logical half-extents arrive in survey metres. The print surface can
// be supersampled or reduced, especially during pans on a Retina screen.
export function grounds(c,w,k,x,z,span,g,width=span,height=span){
 c.save();c.lineCap='round';c.lineJoin='round'
 if(w.patches)courts(c,w,k,x,z,width,height,1-(g?.light??1))
 if(w.spots&&w.height){
   const d=clubs.get(w)||survey(w),s=d.spots
   if(near(s.eastern,x,z,width,height,41))woods(c,d,k)
   for(let j=0;j<d.holes.length;j++){
     const hole=d.holes[j]
     if(near(hole.tee,x,z,width,height,8)||near(hole.basket,x,z,width,height,8))disc(c,hole,k,j)
   }
   if(near(s.slope,x,z,width,height,24))swoop(c,s.slope,k,g?.profile?.stamps?.swoop)
   if((g?.season?.key==='winter'||g?.skating?.active)&&near(pad,x,z,width,height,10))
      skating(c,k,g?.profile?.notes?.skating?.line)
   if(k>2.41){
     for(let j=0;j<d.signs.length;j++)if(near(d.signs[j],x,z,width,height,11))race(c,d.signs[j],k)
     if(near(s.chalk,x,z,width,height,12))slate(c,s.chalk,k,g?.profile?.notes?.['art-0'])
     if(near(s.clover,x,z,width,height,11))guitar(c,s.clover.x-5.924,s.clover.z-3.699,k,red)
     if(near(s.gig,x,z,width,height,15))guitar(c,s.gig.x+8.888,s.gig.z-1.196,k,jade)
     if(near(picnic,x,z,width,height,15))lunch(c,k)
     const systems=g?.fieldwork?.systems,loan=g?.profile?.notes?.fieldwork?.kite
     let locations,trees
     if(systems)for(let j=0;j<systems.length;j++){
       const t=systems[j]
       if(t.launches)locations=t.launches
       if(t.trees&&t.pile)trees=t.trees
     }
     if(locations){
       for(let i=0;i<locations.length;i++){
         const t=locations[i]
         if(near(t,x,z,width,height,17))kite(c,t,k,loan??t.edition)
       }
     }else if(near(s.bowl,x,z,width,height,17))kite(c,s.bowl,k,loan)
     if(near(s.apple,x,z,width,height,20))windfall(c,s.apple,k,trees,g?.season?.key,g?.profile?.notes?.fieldwork?.entries)
   }
   if(k>3.164)for(let j=0;j<d.wheels.length;j++){
     const q=d.wheels[j]
     if(near(q,x,z,width,height,5))bike(c,q.x,q.z,q.kind,k)
   }
 }
 c.restore()
}


// Gale Club silk. Follow the player's loan (or the basket on this lawn),
// right down to the two colours in the loon seal.
const cloth=[
  [red,paper,fir,straw],
  [blue,'#98d2b3',paper,sunset],
  [jade,straw,'#623647',paper]
]
function bow(c,x,y,a,col){
 c.save();c.translate(x,y);c.rotate(a)
 c.beginPath();c.moveTo(-1.017,-.583);c.lineTo(1.013,.49)
 c.lineTo(1.152,-.618);c.lineTo(-.921,.457);c.closePath()
 fill(c,col,fir,.173);c.restore()
}
function kite(c,t,k,loan){
 const p=cloth[loan|0]||cloth[0],h=max(.222,.931/k)
 c.save();c.translate(t.x,t.z)
 if(t.edition===2)c.scale(-1,1)
 c.beginPath();c.moveTo(4.462,-4.884)
 c.bezierCurveTo(2.39,-1.477,10.911,-4.116,9.107,.422)
 c.bezierCurveTo(8.32,2.397,5.412,1.518,5.514,3.137)
 line(c,paper,h*2.42);line(c,fir,h)
 bow(c,4.74,-3.403,-.7,p[0]);bow(c,8.278,-2.091,-.48,p[3])
 bow(c,8.552,.987,.835,p[0])
 c.translate(6.931,-11.013);c.rotate(.374)
 c.beginPath();c.moveTo(0,-3.937);c.lineTo(4.392,0)
 c.lineTo(0,7.085);c.lineTo(-4.392,0);c.closePath()
 fill(c,p[0],paper,h*3.387);line(c,fir,h*1.891)
 c.save();c.clip()
 box(c,-5,-4,5,4,p[1]);box(c,0,0,5,7.3,p[1])
 const count=k>4.61?3:1
 for(let i=0;i<count;i++){
   const y=.32+i*.894
   c.beginPath();c.moveTo(-4.512,y);c.lineTo(0,y+2.72);c.lineTo(4.476,y)
   line(c,i===1?p[3]:p[2],.477)
 }
 c.restore()
 // The third lawn is on the other shore. Keep the bird facing east.
 if(t.edition===2)c.scale(-1,1)
 dot(c,0,-.063,2.204,p[2]);dot(c,.008,-.126,1.862,p[3])
 oval(c,-.074,.362,1.478,.434,fir)
 c.beginPath();c.moveTo(.241,.209);c.lineTo(.371,-.782)
 c.quadraticCurveTo(.533,-1.342,1.092,-.892)
 c.lineTo(1.663,-1.098);c.lineTo(1.022,-.511);c.lineTo(1.173,.37)
 c.closePath();fill(c,fir)
 if(k>5.236){
   stroke(c,.381,-.261,1.024,-.259,paper,.104)
   dot(c,.873,-.783,.095,paper)
   for(let i=0;i<4;i++)dot(c,-.774+.187*i,.367-.094*(i%2),.079,paper)
 }
 c.restore()
}

// Pommes Point. These little trees belong to the Windfall club, not
// the pine survey. The same open spaces are left between the trunks.
const apples=['#bf3326','#8e2839','#f8bb2e']
function pippin(c,tree,k,id,season){
 c.save();c.translate(tree.x,tree.z)
 oval(c,.477,.143,1.846,.528,shadow)
 const h=max(.213,.77/k)
 stroke(c,.022,.187,.022,-2.113,bark,h*2.282)
 c.beginPath();edge(c,0,-.749,-.814,-1.365);edge(c,0,-.941,.897,-1.648)
 line(c,bark,h*1.522)
 if(id%2)c.scale(-1,1)
 c.translate(0,-2.944);c.rotate((id%3-1)*.24)
 c.beginPath();c.moveTo(-1.582,-.501)
 c.bezierCurveTo(-1.917,-1.339,-1.053,-1.783,-.528,-1.713)
 c.bezierCurveTo(-.201,-2.495,1.061,-2.311,1.152,-1.264)
 c.bezierCurveTo(2.137,-1.329,2.568,-.454,2.091,.36)
 c.bezierCurveTo(2.025,1.19,1.571,1.78,.715,1.458)
 c.bezierCurveTo(.165,2.15,-.684,1.896,-.972,1.283)
 c.bezierCurveTo(-2.106,1.658,-2.74,-.439,-1.582,-.501);c.closePath()
 fill(c,id%2?'#758c43':'#739359',fir,h)
 c.beginPath();c.moveTo(-1.38,-.544)
 c.bezierCurveTo(-1.029,-1.2,-.316,-2.1,.806,-1.448)
 c.quadraticCurveTo(.177,-1.007,-.352,-1.109)
 c.quadraticCurveTo(-.713,-.452,-1.38,-.544)
 fill(c,season==='winter'?paper:season==='spring'?'#ffd5bb':'#b1bd65')
 if(tree.empty){c.restore();return}
 const hue=apples[tree.type??id%3]
 dot(c,-1.162,.458,.469,hue,bark,.138)
 dot(c,.684,-.694,.459,hue,bark,.127)
 dot(c,.09,.719,.37,hue,bark,.107)
 if(k>5.54){
   dot(c,-1.241,.327,.111,paper)
   dot(c,.62,-.821,.098,paper)
   dot(c,1.512,.443,.29,hue,bark,.113)
 }
 c.restore()
}
function hamper(c,x,z,k,kind){
 c.save();c.translate(x,z)
 const h=max(.198,.781/k)
 oval(c,.355,.05,3.241,.562,shadow)
 box(c,-2.701,-3.327,5.402,2.73,bark,fir,h)
 for(let i=-2;i<3;i++){
   const height=-3.282-.579*(1-abs(i)*.466)
   dot(c,i*1.014,height,.674,apples[(kind+i+3)%3],bark,h*.813)
   if(k>4.1)dot(c,i*1.014-.175,height-.193,.155,paper)
 }
 stroke(c,.074,-4.211,.452,-4.903,bark,h*1.28)
 oval(c,.889,-4.79,.572,.242,fir)
 box(c,-2.657,-2.681,5.314,2.681,chamois,bark,h)
 box(c,-2.777,-2.884,5.554,.412,paper)
 box(c,-2.572,-1.984,5.144,.534,red)
 box(c,-2.562,-1.011,5.124,.385,paper)
 for(let m=-1;m<2;m+=2)box(c,m*2.104-.224,-2.685,.448,2.573,ochre,bark,h*.662)
 if(k>4.361){
   dot(c,0,-1.432,1.126,paper,bark,.168)
   leaf(c,0,-1.443,.865,red)
 }
 c.restore()
}
const gathered=['apple-0','apple-1','apple-2']
function windfall(c,t,k,trees,season,entries){
 if(trees)for(let i=0;i<trees.length;i++)pippin(c,trees[i],k,i,season)
 hamper(c,t.x-15.869,t.z+1.806,k,0)
 hamper(c,t.x-11.161,t.z+4.282,k,1)
 // A windfall under the crates for each variety in the field book.
 if(entries)for(let i=0;i<3;i++)if(entries[gathered[i]]){
   const x=t.x-17.48+i*2.156,z=t.z+3.747+i*.95
   oval(c,x+.311,z+.779,1.077,.316,shadow)
   dot(c,x,z,.844,apples[i],bark,.186)
   stroke(c,x,z-.612,x+.117,z-1.148,bark,.194)
   oval(c,x+.525,z-1.106,.516,.205,jade)
   dot(c,x-.264,z-.281,.174,paper)
 }
}
// The upturned lunch table and its star fliers. The navigator on
// the actual sandwich is a wind-up goose in a red scarf and toque.
const navy='#303c61'
function canopy(c,k){
 const h=max(.206,.817/k)
 c.save();c.translate(-9.017,.467)
 oval(c,.477,.441,3.192,.749,shadow)
 box(c,-2.513,-1.378,5.026,1.877,ochre,bark,h)
 box(c,-2.62,-1.549,5.24,.55,paper,bark,h)
 for(let s=-1;s<2;s+=2)stroke(c,2.244*s,-3.702,2.244*s,.403,fir,h*1.66)
 c.beginPath()
 c.moveTo(-2.993,-3.486);c.lineTo(-2.105,-5.471)
 c.lineTo(2.19,-5.471);c.lineTo(3.084,-3.486);c.lineTo(3.035,-2.763)
 c.lineTo(-2.977,-2.763);c.closePath();fill(c,paper,navy,h)
 for(let i=-1;i<2;i++){
   const t=i*2.055,u=i*1.454
   c.beginPath();c.moveTo(t-.481,-2.823);c.lineTo(t-.481,-3.522)
   c.lineTo(u-.404,-5.376);c.lineTo(u+.404,-5.376)
   c.lineTo(t+.481,-3.522);c.lineTo(t+.481,-2.839);c.closePath();fill(c,red)
 }
 stroke(c,-2.909,-3.458,2.907,-3.458,bark,h*.795)
 c.restore()
}
function goose(c,h){
 // A bobble toque, one brass eye and the two trailing scarf ends.
 c.beginPath();c.moveTo(.484,-1.141)
 c.bezierCurveTo(2.738,-1.527,1.193,-3.431,1.857,-3.839)
 line(c,navy,1.042)
 oval(c,.501,-1.53,1.446,.834,paper);line(c,navy,h)
 dot(c,1.873,-3.856,1.012,navy)
 oval(c,1.51,-3.598,.471,.268,paper)
 oval(c,2.873,-3.667,.719,.234,straw);line(c,bark,.151)
 dot(c,2.206,-3.972,.179,paper)
 c.beginPath();c.moveTo(.634,-4.212)
 c.quadraticCurveTo(1.404,-6.443,2.981,-4.483)
 c.lineTo(.634,-4.212);fill(c,red,navy,h*.87)
 dot(c,1.589,-5.421,.319,straw,navy,h*.733)
 stroke(c,.674,-4.254,2.942,-4.443,sunset,h*1.786)
 c.beginPath();c.moveTo(2.119,-2.742)
 c.bezierCurveTo(.597,-2.579,-.198,-3.954,-1.473,-3.064)
 c.quadraticCurveTo(-2.236,-2.416,-3.045,-3.065)
 line(c,paper,h*3.563);line(c,red,h*2.122)
}
function lunch(c,k){
 c.save();c.translate(picnic.x,picnic.z-.481)
 const h=max(.212,.895/k)
 oval(c,0,0,4.03,2.019,navy);line(c,navy,h*3.496);line(c,sunset,h*2.072)
 oval(c,0,0,3.62,1.803,navy);line(c,paper,h)
 oval(c,0,0,1.67,.791,blue);line(c,paper,h*.813)
 canopy(c,k)
 c.translate(-2.314,-6.158);c.rotate(-.291)
 c.beginPath();c.moveTo(-5.463,2.584)
 c.bezierCurveTo(-3.714,4.013,6.917,4.384,8.234,-.162)
 c.bezierCurveTo(9.857,-5.192,-4.927,-6.126,-6.726,-3.228)
 line(c,navy,h*2.181);line(c,paper,h)
 dot(c,7.92,.467,.648,straw,bark,h)
 goose(c,h)
 // Two buttered slices, the tomato and lettuce, a melted corner.
 c.beginPath();c.moveTo(-3.277,-1.441);c.lineTo(3.234,-1.441)
 c.bezierCurveTo(4.914,-.863,4.427,2.259,3.351,2.259)
 c.lineTo(-3.336,2.259)
 c.bezierCurveTo(-4.753,1.887,-4.453,-1.503,-3.277,-1.441);c.closePath()
 fill(c,chamois,bark,h*1.298)
 stroke(c,-3.443,1.53,3.47,1.53,paper,h*1.276)
 stroke(c,-3.919,.934,4.16,.934,jade,h*2.844)
 stroke(c,-4.208,.394,4.368,.394,red,h*2.391)
 c.beginPath();c.moveTo(-3.827,-.563);c.lineTo(.926,-.485)
 c.lineTo(2.698,.985);c.lineTo(3.644,-.453)
 line(c,straw,h*1.842)
 stroke(c,-3.028,-.834,3.452,-.834,paper,h*1.676)
 // Wax-paper ribbons and the dark cereal-box wing.
 c.beginPath();edge(c,-5.118,-1.659,-7.098,-1.799)
 edge(c,-4.714,-.845,-6.109,-.862)
 line(c,navy,h*1.246)
 c.beginPath();c.moveTo(.233,.193);c.lineTo(-4.987,-1.982)
 c.lineTo(-3.164,1.345);c.lineTo(-.495,1.337);c.closePath()
 fill(c,navy,fir,h)
 stroke(c,-3.648,-1.308,-2.144,1.144,sunset,h*2.728)
 stroke(c,-2.812,-.881,-1.714,1.126,paper,h*1.236)
 c.restore()
}

