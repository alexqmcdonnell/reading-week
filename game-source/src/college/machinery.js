// Jubilee's 1902 clock. Keep the works independent of the four faces:
// the fast brass wheel turns once per six seconds, the slower countershaft
// once per minute. Meshed wheels always have equal rim velocity.
import * as T from '../vendor/three.module.js'
import {Sheet,BOARD,WOOD,STONE,ASHLAR,FLAT,PARQUET,DIAL,ORNAMENT,releaseBench} from './fabric.js'
import {casting} from '../jubilee/foundry.js'
import {print,plaque,numbers} from './paint.js'
import {CABX,CABZ,LOBBY,CENTRE as Z,DECK as H} from './clockspace.js'
const {sin,cos,PI,abs,hypot,max,min}=Math
const iron=0x24353e,steel=0x344b53,slate=0x536674,midnight=0x15232b,shadow=0x0e1c23,
 coal=0x10171b,rust=0x80543e,red=0x9d4734,pewter=0xb1aba1,green=0x144c42,oak=0x976644,
 brass=0xd9a752,bronze=0xa17439,honey=0xffc870,polished=0xffdf8b,paper=0xf8e3c2,tan=0xd8b481,
 walnut=0x673e2c,stone=0x927f70,orange=0xbf671d,glow=0xffd680
const both=[-1,1]
function node(parent,x=0,y=0,z=0,a=0){
 const object=new T.Group()
 object.position.set(x,y,z);object.rotation.y=a
 parent.add(object)
 return object
}
function mesh(parent,f,material,label){
 const object=new T.Mesh(f.geometry(),material)
 object.name=label
 parent.add(object)
 return object
}
// Cylindrical ring with both lips drawn. The teeth are cut radially in
// the same XY plane; local +Z always points along the rotating spindle.
function hoop(c,x,y,z,r,d,h,col,n,shine=false){
 let C=1,S=0
 const a=z-h*.5,b=z+h*.5
 const back=shine?bronze:steel
 for(let i=1;i<=n;i++){
  const U=cos(i*2*PI/n),V=sin(i*2*PI/n)
  const P=[x+r*C,y+r*S,b],Q=[x+r*U,y+r*V,b],R=[x+d*U,y+d*V,b],T=[x+d*C,y+d*S,b]
  const p=[P[0],P[1],a],q=[Q[0],Q[1],a],s=[R[0],R[1],a],t=[T[0],T[1],a]
  c.q(P,Q,R,T,col,FLAT,null,.132)
  c.q(q,p,t,s,back)
  c.q(p,q,Q,P,shine?brass:slate)
  c.q(s,t,T,R,back)
  C=U;S=V
 }
}
function gear(f,r,n,spokes,bright){
 const dark=bright?rust:midnight,col=bright?brass:steel,edge=bright?honey:pewter
 const rise=PI*r/n*.481,A=r-rise*.838,R=r+rise*.871
 const d=r*.726,h=min(.219,r*.242)
 hoop(f,0,0,0,A,d,h,col,n,bright)
 for(let i=0;i<n;i++){
  const a=2*PI*i/n,spread=PI/n
  const w=(q,R)=>[R*cos(a+q*spread),R*sin(a+q*spread)]
  f.cut(w(-.577,A*.984),w(-.401,R),w(.401,R),w(.577,A*.984),0,h*.889,col)
 }
 f.round(0,0,h*.5+.018,A*.986,A*.939,edge,n,FLAT,.217)
 f.round(0,0,h*.5+.019,d+.039,d+.007,dark,n)
 f.round(0,0,h*.5+.016,A*.916,A*.904,dark,n)
 for(let j=0;j<spokes;j++){
  const a=2*PI*j/spokes,x=cos(a),y=sin(a),len=r*.856
  f.bar(.086*x*r,.086*y*r,len*x,len*y,0,r*.101,h*.784,dark)
  f.bar(.178*x*r,.178*y*r,.717*r*x,.717*r*y,h*.412,r*.069,h*.186,col)
  if(r>.797){
   const u=.828*r*x,v=.828*r*y
   f.round(u,v,h*.5+.029,r*.049,0,dark,8)
   f.round(u,v,h*.5+.032,r*.036,0,edge,6)
  }
 }
 hoop(f,0,0,0,.239*r,.103*r,h*1.823,col,spokes*3,bright)
 f.round(0,0,h*.925,.211*r,.151*r,edge,spokes*3,FLAT,.13)
 f.round(0,0,h*.937,.127*r,0,dark,spokes*3)
 f.round(0,0,h*.959,.089*r,0,bright?paper:bronze,8)
}
function dial(c,x,h,z,r){
 c.round(x,h,z,r,0,iron,40)
 c.round(x,h,z+.021,r*.922,0,brass,40)
 c.round(x,h,z+.041,r*.843,0,paper,40,DIAL,.927)
 c.round(x,h,z+.067,r*.633,r*.573,bronze,40)
 for(let k=0;k<12;k++){
  const a=k*PI/6
  c.bar(x+.512*r*sin(a),h+.512*r*cos(a),x+.889*r*sin(a),h+.889*r*cos(a),z+.092,.077,.079,steel)
 }
 c.round(x,h,z+.172,r*.287,0,iron,28)
 c.round(x,h,z+.191,r*.239,.217*r,bronze,28)
}
function lantern(c,x,h,z,hue=glow){
 c.box(x,h,z,.241,.669,.224,iron)
 c.turn(x,h-.236,z+.211,.13,.13,.478,7,hue,FLAT,0,true,1)
 c.turn(x,h+.233,z+.211,.212,.128,.135,7,brass)
 c.turn(x,h-.348,z+.211,.097,.181,.121,7,bronze)
 for(const k of both)c.box(x+.099*k,h,z+.327,.025,.497,.024,iron)
}
function overlay(c,y,lo,hi){
 // The open reverse face of the clock, held by cast iron stanchions.
 for(const i of both){
  c.box(i*3.361,y,lo,.47,hi,.476,iron)
  c.box(i*3.361,y,lo+.234,.594,hi,.073,pewter)
  for(let t=-2;t<=2;t++)c.box(i*3.367,y+t*hi*.182,lo+.274,.644,.144,.093,bronze)
 }
}
function chamber(c){
 // Four masonry faces stop just inside the surrounding cutout.
 const centre=15.702,height=21.883,r=3.984
 for(let i=0;i<4;i++){
  const a=i*PI/2
  c.face(0,Z,a)
  c.box(0,centre,-r,8.067,height,.144,stone,STONE,'f',.287)
  // Maintain a clear lane around the moving cage at +X / −Z.
  const thin=i===3||i===0
  const rail=thin?-3.855:-3.746
  for(let j=0;j<4;j++){
   const x=(j-1.5)*2.053
   c.box(x,centre,rail,.253,height,thin?.119:.362,steel,FLAT,'frl')
   c.box(x-.028,centre,rail+.068,.071,height,.057,slate,FLAT,'frl')
  }
  for(let j=0;j<=6;j++){
   const y=5.062+j*3.478
   c.box(0,y,rail+.045,7.953,.294,thin?.111:.337,iron)
   c.box(0,y-.171,rail+.043,7.963,.061,thin?.139:.362,brass)
   for(const k of both){
    const x=2.984*k
    if(!thin||i===0&&k<0)lantern(c,x,y+.627,rail+.244)
    if(j===6)continue
    c.bar(3.181*k,y+.279,2.003*k,y+1.542,rail+.014,.212,.122,steel)
    c.bar(3.181*k,y+3.126,2.003*k,y+1.542,rail+.015,.212,.122,steel)
   }
  }
  if(i!==3)dial(c,0,22.801,-3.417,2.773)
 }
 c.face()
 // Boxed collar above the entrance. Leave the entire swept volume open.
 for(const y of [5.673,9.537,14.176,18.761,25.966]){
  const x=-2.036
  c.box(x,y,Z,3.723,.153,7.631,iron)
  for(const k of both)c.box(x,y+.111,Z+k*3.33,3.758,.063,.281,brass)
 }
 c.face(0,Z,PI/2)
 overlay(c,15.715,-1.361,21.43)
 for(let j=0;j<4;j++){
  const y=7.521+j*4.843
  const sign=j%2===0?-1:1
  c.bar(3.186*sign,y-2.344,-3.347*sign,y+2.346,-2.782,.271,.327,green)
  c.box(0,y-2.27,-2.697,6.866,.476,.281,iron)
  for(const k of both){
   const x=2.836*k
   c.round(x,y-2.263,-2.539,.296,0,iron,12)
   c.round(x,y-2.263,-2.498,.223,0,brass,6)
   c.round(x,y-2.263,-2.489,.156,0,orange,6)
  }
 }
 // The student subscription plate was preserved when electric power arrived.
 c.box(.719,16.683,-1.814,4.466,2.017,.32,walnut,WOOD)
 plaque(c,'clock',.719,16.702,-1.585,4.042,1.816,brass)
 for(const x of [-1.225,2.665]){
  c.box(x,15.687,-1.463,.173,2.238,.174,bronze)
  lantern(c,x,17.78,-1.501)
 }
 c.face()
 // A timber floor below the machinery and an upper lining behind the sill.
 const span=(l,r,a,b)=>{
  c.box((l+r)/2,4.763,(a+b)/2,r-l,.123,b-a,oak,BOARD,'t')
  c.box((l+r)/2,H-.237,(a+b)/2,r-l,.122,b-a,walnut,BOARD,'u')
 }
 span(-4.006,4.006,Z-4.017,6.651);span(-4.006,4.006,9.648,Z+4.017)
 span(-4.006,1.15,6.65,9.65)
 // Guides inlaid along both sides and red/black counterweight cables.
 for(const j of both){
  const V=CABZ+j*1.255
  c.box(CABX+.314,15.159,V,.125,22.401,.113,bronze)
  c.box(CABX+.382,15.173,V,.136,22.422,.067,iron)
  c.box(1.244,15.149,V,.128,22.411,.087,steel)
  for(let k=0;k<14;k++){
   const h=5.427+1.556*k
   c.box(CABX-.192,h,V,2.701,.081,.095,steel)
   c.box(1.25,h,V,.25,.236,.192,k%2?red:brass)
   if(k%2===0)c.box(2.678,h+.138,V,.211,.043,.121,brass)
  }
 }
 for(const X of [-1.137,-.756]){
  c.turn(X,4.842,12.191,.052,.056,21.746,7,midnight)
  c.turn(X,4.825,12.311,.032,.031,21.753,7,red)
 }
 for(const X of [.369,.449,.555]){
  c.turn(X,4.804,6.152,.027,.028,21.772,6,X===.369?red:coal)
 }
}
function counterweight(f){
 f.turn(0,-.888,0,.267,.451,.181,12,bronze)
 f.turn(0,-.701,0,.429,.427,1.513,12,iron)
 for(let j=0;j<=5;j++){
  const y=-.681+j*.273
  f.turn(0,y,0,.445,.445,.159,12,j===0||j===5?brass:steel)
 }
 f.turn(0,.818,0,.441,.18,.138,12,bronze)
 f.turn(0,.944,0,.127,.089,.222,8,steel)
}
function pendulum(f){
 f.box(0,-1.822,0,.122,3.961,.11,bronze)
 for(const i of both)f.box(i*.091,-1.827,0,.044,3.621,.107,steel)
 hoop(f,0,-3.708,0,.687,.417,.189,brass,31,true)
 f.round(0,-3.708,.102,.461,0,iron,27)
 f.round(0,-3.708,.11,.373,0,polished,25,ORNAMENT,.283)
 f.round(0,0,.24,.253,0,polished,16)
 f.round(0,0,.245,.111,0,bronze,9)
}
function platform(c){
 // A tiny brass cage. Cross members stop short of the eye line, giving
 // an open field of view as the clock's mechanism passes in front.
 const X=-.138,D=1.054
 c.box(X,-.075,0,2.241,.151,2.208,walnut,PARQUET)
 c.box(X,.003,0,2.15,.012,2.128,oak,PARQUET)
 c.box(X,2.5,0,2.089,.097,2.053,green,WOOD)
 for(const j of both){
  const z=j*D
  c.box(X,.015,j*.935,2.053,.014,.044,brass)
  c.box(X+j*.91,.017,0,.047,.014,1.859,brass)
  c.box(X,.967,z,2.039,.074,.073,brass)
  c.box(X,.104,z,2.052,.171,.084,green)
  c.box(X,2.436,z,2.147,.157,.109,walnut,WOOD)
  c.box(X,2.346,z,2.143,.055,.071,brass)
  const x=X+j*.992
  c.box(x,.097,0,.091,.15,2.139,green)
  c.box(x,2.415,0,.108,.157,2.138,green)
  c.box(x,2.331,0,.061,.056,2.113,brass)
  for(const q of both){
   const z=D*q
   c.box(x,1.256,z,.11,2.492,.111,green)
   c.box(x-.057,1.249,z,.048,2.468,.048,brass)
   c.box(x,.968,z,.178,.119,.176,bronze)
   c.box(x,.143,z,.145,.194,.195,iron)
   c.box(x,2.108,z,.134,.293,.136,glow,FLAT,'frbl',.81)
   c.box(x,2.282,z,.156,.119,.174,brass)
   c.box(x,1.924,z,.154,.084,.173,brass)
  }
  for(let k=-2;k<=2;k++){
   c.box(X+k*.366,.49,z,.031,.879,.049,steel)
  }
 }
 c.box(X+.978,.937,0,.076,.078,2.113,brass)
 c.box(X+.984,.513,0,.061,.812,2.115,green,BOARD)
 c.box(X,2.428,0,1.367,.083,1.194,0xffe6a4,FLAT,'u',1)
 for(const k of both)c.box(X+k*.721,2.401,0,.092,.091,1.254,brass)
 c.face(0,0,-PI/2)
 c.box(0,.074,1.155,1.916,.098,.231,bronze)
 c.box(0,.114,1.175,1.817,.073,.142,brass)
 c.face()
}
function gate(c,d){
 // A folding grille drawn inward only while the platform is moving.
 const x=-1.009
 for(let i of both){
  c.box(x,.523,.435*i,.067,.824,.051,brass)
 }
 c.box(x,.909,0,.087,.075,.91,brass)
 c.box(x,.117,0,.081,.106,.903,green)
 c.face(x,0,-PI/2)
 for(let j=-1;j<3;j++){
  const y=.194,z=.847,u=.217*j
  c.bar(u-.161,y,u+.039,z,0,.041,.039,steel)
  c.bar(u-.161,z,u+.039,y,0,.041,.038,steel)
 }
 c.face()
}
// The crown, waist, sound bow and flared lip are separately cast. A dark
// lining and independent clapper stay visible even from beneath.
export const BELL_X=-1.761,BELL_Z=12.379,ROPE_X=-.769,ROPE_Z=11.909
function peal(f){
 f.box(0,.009,0,2.037,.204,.223,walnut,WOOD)
 f.box(0,-.077,0,1.926,.069,.187,bronze)
 for(const d of both){
  f.box(.276*d,-.132,0,.102,.328,.137,iron)
  f.box(.749*d,.009,0,.081,.256,.283,brass)
  f.box(.915*d,.017,0,.111,.29,.194,iron)
 }
 const n=32,ring=(y,a,b,h,c)=>f.turn(0,y,0,a,b,h,n,c,FLAT,0,false,.185)
 ring(-.353,.367,.231,.158,bronze)
 ring(-.389,.398,.364,.057,polished)
 ring(-.58,.404,.373,.197,brass)
 ring(-.636,.415,.414,.066,bronze)
 ring(-.646,.421,.418,.046,honey)
 ring(-.881,.464,.409,.241,brass)
 ring(-1.116,.572,.451,.243,brass)
 ring(-1.193,.612,.57,.091,bronze)
 ring(-1.263,.709,.61,.07,brass)
 ring(-1.305,.742,.71,.052,polished)
 ring(-1.354,.714,.744,.054,bronze)
 // Inner dark bowl. Negative height faces inward.
 ring(-.581,.317,.547,-.644,rust)
 ring(-1.219,.539,.714,-.135,walnut)
 f.turn(0,-.623,0,.337,.339,.003,24,rust)
 for(let j=0;j<12;j++){
  if(min(j,abs(j-6),12-j)<2)continue
  f.face(0,0,j*PI/6)
  f.cut([-.062,-.758],[0,-.851],[.062,-.758],[0,-.687],.439,.033,j%3?bronze:honey)
 }
 f.face()
 casting(f)
}
function clapper(c){
 c.turn(0,-1.316,0,.054,.048,.821,9,midnight)
 c.turn(0,-1.505,0,.041,.143,.118,12,steel)
 c.turn(0,-1.39,0,.139,.109,.101,12,iron)
 c.turn(0,-1.316,0,.115,.057,.085,11,bronze)
}
function drawcord(f){
 // The rope's gold lender tag makes the bell public property.
 f.turn(0,.618,0,.022,.021,1.448,7,0xdab581)
 f.turn(0,.451,0,.079,.046,.22,9,bronze)
 f.turn(0,.323,0,.087,.078,.133,9,brass)
 for(let j=0;j<5;j++)f.turn(0,.293+.063*j,0,.103,.082,.056,8,0xf4cb7b)
 f.turn(0,.152,0,.053,.083,.186,9,rust)
 f.turn(0,.128,0,.064,.076,.066,9,polished)
 f.turn(0,.018,0,.172,.059,.114,9,brass)
 f.turn(0,-.023,0,.179,.172,.049,9,honey)
 for(const d of both){
  f.face(0,0,d<0?PI:0)
  f.round(0,.756,.021,.126,0,polished,14,FLAT,.31)
  f.round(0,.756,.028,.086,0,green,14)
  f.round(0,.769,.036,.036,0,honey,9,FLAT,.281)
  f.box(0,.716,.036,.029,.071,.017,honey)
 }
}
function rig(c){
 // Open frame to look through as the campus birds veer above the trees.
 const x=BELL_X,v=BELL_Z
 for(const d of both){
  const a=x+d*.942
  c.box(a,H+1.761,v,.17,2.997,.216,walnut,WOOD)
  c.box(a,H+.193,v,.274,.371,.315,iron)
  c.box(a,H+.447,v,.254,.154,.292,brass)
  c.box(a,H+2.562,v,.269,.114,.301,bronze)
  c.box(a,H+2.759,v,.376,.274,.321,iron)
  c.box(a,H+2.847,v,.447,.072,.334,brass)
  c.bar(a,H+2.229,x+d*.346,H+3.186,v,.139,.203,walnut,WOOD)
  c.face(a,v,PI*.5)
  c.bar(-.491,H+.213,.012,H+1.004,0,.136,.18,oak,WOOD)
  c.bar(.491,H+.213,.012,H+1.004,0,.136,.18,oak,WOOD)
  c.face()
 }
 c.box(x,H+3.054,v,2.538,.227,.285,oak,WOOD)
 c.box(x,H+.458,v,2.063,.736,.194,green,WOOD)
 c.box(x,H+.837,v,2.046,.092,.239,brass)
 c.box(x,H+.934,v,.521,.134,.157,green)
 c.face(x,v,PI)
 plaque(c,'clock',0,H+.496,.171,1.212,.521)
 c.round(0,H+.918,.108,.098,0,brass,12,FLAT,.136)
 c.face()
 const R=ROPE_X,V=ROPE_Z
 c.box(R,H+2.921,V,.126,.279,.346,steel)
 c.box(R,H+2.771,V+.162,.072,.097,.611,bronze)
 c.turn(R,H+2.543,V,.137,.159,.119,12,brass)
 // Exposed winding drum opposite the lift.
 c.face(-3.216,7.688,PI/2)
 c.box(0,H+.528,0,2.145,.918,.658,green,WOOD)
 c.box(0,H+.979,0,2.271,.173,.816,walnut,WOOD)
 c.box(0,H+1.06,0,2.292,.097,.854,brass)
 for(const j of both){
  c.box(j*.911,H+1.54,0,.131,2.913,.176,steel)
  c.box(j*.915,H+1.131,0,.229,.215,.243,bronze)
  c.box(j*.919,H+2.713,0,.211,.159,.262,brass)
 }
 c.box(0,H+2.949,0,2.127,.142,.226,oak)
 c.box(0,H+1.945,-.024,1.922,.197,.231,iron)
 c.box(0,H+2.351,-.215,2.019,.944,.126,green)
 c.round(0,H+1.967,.151,.858,0,walnut,22)
 c.round(0,H+1.967,.16,.763,0,paper,24,DIAL,.379)
 c.box(0,H+.477,.362,1.721,.581,.099,iron)
 numbers(c,1897,0,H+.476,.423,.441)
 c.face()
}
export function machinery(g,b){
 const material=g.college?.art?.mat||new T.MeshLambertMaterial({vertexColors:true})
 const root=node(g.scene,b.x,b.y,b.z,b.rot)
 root.name='The students’ clock'
 const works=node(root),car=node(root,CABX,LOBBY,CABZ),terrace=node(root)
 function add(parent,fn,tag){
  const f=new Sheet()
  fn(f)
  return mesh(parent,f,material,tag)
 }
 const spindles=[]
 function wheel(parent,x,y,z,r,n,spokes,bright,speed,rot=PI/2,offset=0){
  const group=node(parent,x,y,z,rot)
  const face=add(group,f=>gear(f,r,n,spokes,bright),'Escapement')
  spindles.push({face,speed,offset,deck:parent===terrace})
 }
 add(works,chamber,'North chamber')
 wheel(works,-1.384,7.649,8.529,1.675,34,6,true,.721)
 wheel(works,-1.387,7.649,6.184,.673,14,5,false,-1.796,PI/2,PI/14)
 wheel(works,-1.112,11.881,9.238,2.193,44,8,true,-.636)
 wheel(works,-1.111,11.881,6.343,.701,14,6,false,1.989,PI/2,PI/14)
 wheel(works,-.657,13.981,7.887,.998,20,6,true,1.142)
 wheel(works,-.991,19.249,8.031,1.243,28,7,false,.812)
 wheel(works,-.992,19.249,10.029,.755,17,5,true,-1.337,PI/2,PI/17)
 wheel(works,-1.661,22.831,Z,1.641,36,8,true,.532)
 wheel(works,-1.665,22.831,7.043,.782,17,6,false,-1.115,PI/2,PI/17)
 wheel(works,-.981,22.83,Z,.884,18,6,false,-.842)
 wheel(terrace,-2.86,H+1.942,7.686,.749,28,6,true,.481)
 wheel(terrace,-2.676,H+1.963,7.688,.313,12,4,false,-1.341)
 const swing=add(node(works,.374,14.949,8.981,PI/2),pendulum,'Pendulum')
 const ballast=add(works,counterweight,'Counterweight')
 ballast.position.set(-.927,17.912,12.229)
 add(car,platform,'Glass car')
 const grille=[]
 for(const d of both){
  const half=add(car,gate,'Brass gate')
  grille.push({d,half})
 }
 add(terrace,rig,'Jubilee')
 const spindle=node(terrace,BELL_X,H+2.768,BELL_Z)
 const crown=add(spindle,peal,'Golden Bell'),hammer=add(spindle,clapper,'Clapper')
 const cord=add(terrace,drawcord,'Lending cord')
 cord.position.set(ROPE_X,H+.853,ROPE_Z)
 releaseBench()
 let lastRing=-10
 function ring(){lastRing=g.time}
 function update(elevation=LOBBY,closed=0,active=false){
  const t=g.time,a=max(0,t-lastRing-.33)
  const camera=g.camera.position
  const near=hypot(camera.x-b.x,camera.z-b.z)
  root.visible=active||near<91
  if(!root.visible)return
  works.visible=active&&elevation<H-.022
  car.visible=active||near<28
  car.position.y=elevation
  for(const {half,d}of grille){
   half.visible=closed>.001
   if(half.visible){
    half.scale.z=closed;half.position.z=d*(.918-.446*closed)
   }
  }
  terrace.visible=active||near<88
  for(const {face,speed,offset,deck} of spindles){
   if(!deck&&!works.visible)continue
   face.rotation.z=offset+speed*t
  }
  if(works.visible){
   swing.rotation.z=.221*sin(PI*t)
   ballast.position.y=22.814-(elevation-LOBBY)*.462
  }
  const impulse=1.404*min(1,max(0,13*a))*Math.exp(-1.06*a)
  crown.rotation.x=impulse*sin(a*7.67)
  hammer.rotation.x=impulse*sin(a*8.11-.856)*.74
  const pull=max(0,min(1,(t-lastRing)/.72))
  const bent=pull<.63?pull/.63:(1-pull)/.37
  cord.position.y=H+.853-.387*bent*bent*(3-2*bent)
 }
 update()
 return {update,ring,root,works,car,terrace,get lastStrike(){return lastRing}}
}
