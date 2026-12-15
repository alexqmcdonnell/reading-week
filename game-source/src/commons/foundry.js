// Lost-wax bronze, verdigris in the hollows and the brass beak kept
// polished by the graduating class. The scarf wraps the actual neck.
import * as T from '../vendor/three.module.js'
import {colours as C} from './workshop.js'
const {sin,cos,PI,sqrt,max,min,abs,hypot}=Math,tau=2*PI
const water=0x34605a,jet=0x133c3d,green=0x498476,bronze=0x936e37,gold=0xd5963d,pale=0xf6cd75
const bronzeFinish=-.182,brassFinish=-.307
const v=(x,y,z)=>new T.Vector3(x,y,z)
const linear=color=>new T.Color(color).toArray()
const cross=v(0,0,0),a0=v(0,0,0),a1=v(0,0,0)
// Loft between elliptical rings. Tangents from the adjacent sections
// give the wing, breast and folded neck a single flowing surface.
function cast(m,bands,axis,tones,sides=12,glaze=bronzeFinish){
 const n=bands.length
 const [u,vv]=axis
 const hue=typeof tones==='number'?linear(tones):null
 const first=m.vertexCount
 const p=bands.map(([x,y,z,w,h])=>{
   const ring=[]
   for(let j=0;j<sides;j++){
     const a=tau*j/sides
     ring.push(v(x,y,z).addScaledVector(u,w*cos(a)).addScaledVector(vv,h*sin(a)))
   }
   return ring
 })
 for(let i=0;i<n;i++)for(let j=0;j<sides;j++){
   m.reserve()
   const k=(j+1)%sides
   const a=p[i][j]
   a0.subVectors(p[i][k],p[i][(j+sides-1)%sides])
   a1.subVectors(p[min(n-1,i+1)][j],p[max(0,i-1)][j])
   cross.crossVectors(a0,a1).normalize()
   const paint=hue||tones(i,j,a,cross,n,sides)
   m.vertex(a.toArray(),cross.toArray(),paint,null,glaze)
   if(i===0)continue
   const h=first+(i-1)*sides
   const index=m.faces
   index[m.length++]=h+j;index[m.length++]=h+k;index[m.length++]=h+k+sides
   index[m.length++]=h+j;index[m.length++]=h+k+sides;index[m.length++]=h+j+sides
 }
}
const vertical=[v(1,0,0),v(0,0,-1)],along=[v(1,0,0),v(0,1,0)]
const blend=(a,b,t)=>[
 a[0]+(b[0]-a[0])*t,
 a[1]+(b[1]-a[1])*t,
 a[2]+(b[2]-a[2])*t
]
const clip=q=>max(0,min(q,1))

function base(m,f){
 const lime=0xaca595,edge=0xcac0a4
 m.turn(0,-.16,0,[
  [0,1.063,0x807b72],[.315,1.063,0xb8ae97],[.354,1.048,edge],[.41,.968,lime],
  [.454,.966,0x80796d],[.489,.912,0xe0c79c],[.518,.912,lime],[.601,.777],
  [1.14,.747,0x7b7969],[1.168,.747,0xdbc198],[1.197,.816,0xa19683],
  [1.256,.816,0xd4b574],[1.282,.866,0x847e70],[1.346,.866]
 ],lime,16)
 m.post(0,1.17,0,.069,.851,.853,edge,16)
 m.post(0,1.236,0,.047,.626,.62,jet,16,false,bronzeFinish)
 m.post(0,1.277,0,.028,.653,.659,gold,16,true,brassFinish)
 m.box(0,.688,-.735,.635,.525,.081,bronze,0,0,0,brassFinish)
 m.plate(0,.692,-.779,.558,.45,22)
 for(const d of [-1,1]){
   for(const k of [-1,1])f.ball(d*.277,.697+k*.212,-.781,.017,.017,pale,6,brassFinish)
   for(let j=0;j<7;j++){
     const a=d*(.62+j*.33),x=sin(a)*.8,z=-cos(a)*.8
     f.box(x,.734,z,.063,.454,.042,0xb7ad99,a)
   }
   // Bronze book with polished deckle edges and a turned-down corner.
   const side=d*.37,y=1.329
   m.box(side,y,0,.777,.082,.973,jet,0,0,d*.168,bronzeFinish)
   m.box(side,1.383,0,.72,.065,.90,pale,0,0,d*.167,brassFinish)
   m.box(side,1.423,0,.719,.024,.895,0xdfbd77,0,0,d*.167,brassFinish)
   for(let j=0;j<2;j++){
     const h=1.373+j*.021
     f.rod([d*.04,h-.054,-.451],[d*.724,h+.06,-.451],.0036,.0036,bronze,4,false)
   }
   for(let j=0;j<7;j++){
     const v=-.314+.097*j
     f.rod([d*.347,1.435,v],[d*(j===6?.547:.611),1.48,v],.005,.005,bronze,4,false)
   }
 }
 f.box(0,1.373,-.032,.047,.013,.945,C.port)
 f.beam([0,1.386,-.499],[-.013,1.232,-.56],.039,.024,C.port)
}
function step(m,f,d){
 const footYaw=d*.196
 const c=cos(footYaw),s=sin(footYaw)
 const p=(u,v,h=0)=>[.188*d+c*u-s*v,1.434+h+d*.163*u,.086+s*u+c*v]
 const heel=p(0,.062),center=p(0,-.061,.023)
 m.rod([d*.242,1.803,.113],[d*.181,1.565,.195],.112,.06,jet,8,true,bronzeFinish)
 m.rod([d*.181,1.59,.195],heel,.059,.043,bronze,8,true,brassFinish)
 m.ball(...heel,.073,.042,bronze,7,brassFinish)
 for(const l of [-1,0,1]){
   const x=l*.142,v=l?-.198:-.311
   const end=p(x,v,.014)
   f.rod(heel,end,.025,.017,bronze,6,true,brassFinish)
   f.ball(...end,.021,.019,pale,6,brassFinish)
   if(l===0)continue
   const notch=p(x*.57,-.153,.016)
   f.q(heel,end,notch,center,0xa57a38,brassFinish)
   f.q(heel,center,notch,p(0,-.312,.014),0xb1823a,brassFinish)
 }
}
function goose(m,f){
 const low=linear(0x795638),paleBreast=linear(0xa3ab79)
 const back=linear(water),shoulder=linear(green)
 cast(m,[
  [0,2.066,-.621,.004,.004],[0,2.082,-.606,.163,.179],[0,2.068,-.55,.265,.254],
  [0,2.023,-.417,.372,.344],[0,1.993,-.224,.441,.393],[0,1.978,-.031,.464,.406],
  [0,1.966,.164,.444,.377],[0,1.968,.356,.399,.341],[0,1.99,.531,.316,.269],
  [0,2.042,.744,.235,.167],[0,2.11,.924,.195,.102],[0,2.144,1.004,.004,.004]
 ],along,(i,j,p,n)=>{
   const breast=clip((-p.z+.251)*1.647+(1.-p.y*.438))
   const copper=blend(low,paleBreast,clip(.558+.72*n.y))
   return blend(blend(back,shoulder,.64*n.y+.32),copper,breast)
 },16)
 const midnight=linear(jet),blue=linear(0x205253)
 cast(m,[
  [0,2.05,-.291,.343,.287],[0,2.184,-.361,.293,.267],[0,2.275,-.425,.258,.238],
  [0,2.372,-.492,.213,.191],[0,2.453,-.527,.179,.169],[0,2.535,-.531,.163,.158],
  [.003,2.637,-.514,.147,.141],[.008,2.726,-.485,.137,.134],
  [.015,2.824,-.451,.13,.129],[.014,2.897,-.446,.141,.142],
  [.005,2.946,-.47,.161,.171],[-.013,2.994,-.532,.192,.218]
 ],vertical,(i,j,p,n)=>blend(paleBreast,blend(midnight,blue,.29+.51*n.y+.136*sin(1.77*j)),clip((p.y-2.167)*6.9)),16)
 const dark=linear(0x183a3e),cheek=linear(0xe0b568)
 // Canada goose chin strap. Cast into the cheeks, the two gold bands
 // meet under the bill rather than forming a collar around the neck.
 cast(m,[
  [.004,2.915,-.501,.131,.151],[-.008,2.956,-.524,.171,.208],
  [-.021,2.998,-.545,.207,.24],[-.036,3.059,-.564,.221,.265],
  [-.039,3.114,-.563,.213,.242],[-.037,3.187,-.547,.174,.191],
  [-.029,3.234,-.533,.102,.121],[-.021,3.247,-.531,.006,.006]
 ],vertical,(i,j,p,n)=>{
   const a=clip((.93-abs(i-2.05)*.59)*1.62)
   const ring=clip(1.61+(.42*n.z-.96*n.z*n.z)-1.7*max(0,n.z))
   return blend(dark,cheek,a*ring)
 },18)
 // Parted mandibles. The coin-sized nostrils, rubbed gold nail, and
 // small polished glints in a dark eye are visible from the lawn.
 const jaw=[v(.955,0,-.296),v(0,1,0)]
 cast(m,[
  [-.20,3.184,-1.109,.004,.004],[-.195,3.173,-1.088,.071,.026],
  [-.183,3.151,-1.031,.092,.039],[-.137,3.116,-.886,.103,.051],
  [-.107,3.109,-.802,.112,.078],[-.085,3.093,-.706,.124,.058]
 ],jaw,gold,12,brassFinish)
 cast(m,[
  [-.195,3.065,-1.091,.004,.003],[-.186,3.057,-1.064,.068,.018],
  [-.127,3.027,-.862,.088,.027],[-.103,3.013,-.785,.105,.041],
  [-.073,3.015,-.731,.096,.04]
 ],jaw,0xbb7b31,10,brassFinish)
 m.rod([-.129,3.063,-.784],[-.18,3.116,-1.042],.079,.023,0x45251f,8,true,bronzeFinish)
 for(const d of [-1,1]){
   const eye=[-.079+d*.178,3.112,-.672-d*.044]
   f.ball(...eye,.055,.053,bronze,9,brassFinish)
   f.ball(eye[0]+d*.011,eye[1]+.001,eye[2]-.01,.042,.043,0x0c1b1e,9,bronzeFinish)
   f.ball(eye[0]+d*.028,eye[1]+.021,eye[2]-.04,.011,.011,0xffe5ae,6,.31)
   f.rod([-.148+.084*d,3.153,-.886-.024*d],[-.17+.080*d,3.16,-.934-.024*d],.011,.008,jet,5)
   step(m,f,d)
 }
 // A few dark, separate flight feathers at the tail.
 for(let k=-3;k<=3;k++){
   const a=k/3
   cast(f,[
    [a*.129,2.068,.727,.072,.067],[a*.15,2.13,.92,.065,.047],
    [a*.203,2.194,1.184-abs(a)*.093,.049,.018],[a*.214,2.202,1.213-abs(a)*.093,.004,.003]
   ],along,k%2?jet:water,6)
 }
}
// Shape the vane about a curved quill. The outer flights are offset
// from each other in depth. Their overlapping tips catch rim light.
function plume(m,d,A,B,w,tone,curve,tip=false){
 const dx=d*(B[0]-A[0]),dy=B[1]-A[1],len=max(.041,hypot(dx,dy))
 const basis=[v(dy/len,-dx/len,0),v(0,0,-1)]
 const points=[]
 for(const [t,r,z] of [[0,.441,.49],[.264,.875,.62],[.672,1,.473],[.894,.744,.32],[.975,.432,.206],[1,.027,.027]]){
   const bend=4*t*(1-t)*curve
   points.push([
    d*(A[0]+(B[0]-A[0])*t)+bend*dy/len,
    A[1]+dy*t-bend*dx/len,
    A[2]+(B[2]-A[2])*t+.029*sin(t*PI),
    w*r,w*z
   ])
 }
 const base=linear(tone),deep=linear(0x173f42),tipColour=linear(tip?0xc59144:0x56877a)
 cast(m,points,basis,(i,j,p,n,count,nj)=>{
   const ink=blend(deep,base,.33+.61*abs(n.z))
   const k=clip((i-2.87)*.423)
   return blend(ink,tipColour,k)
 },6)
}
function wing(m,f,d){
 const a=linear(water),b=linear(0x5b9278)
 const axes=[v(0,0,1),v(.599,-.8*d,0)]
 // Leading edge starts tucked into the breast then rises into the
 // outer wing. A thumb feather breaks the silhouette at each wrist.
 cast(m,[
  [.222*d,2.014,-.007,.243,.178],[.382*d,2.141,-.068,.325,.197],
  [.51*d,2.235,-.119,.327,.187],[.701*d,2.287,-.16,.297,.143],
  [.886*d,2.363,-.218,.213,.125],[1.065*d,2.505,-.231,.162,.096],
  [1.232*d,2.631,-.198,.096,.068],[1.351*d,2.724,-.122,.023,.015]
 ],axes,(i,j,p,n)=>blend(a,b,.57+.39*n.y),11)
 for(let i=0;i<8;i++){
   const t=i/7
   const start=[.392+.64*t,2.109+.303*t,-.077-.162*t]
   const end=[.441+.856*t,1.853+.366*t,.81-.21*t]
   plume(m,d,start,end,.123-.019*t,i%2?0x689078:0x447f6c,.066*d)
 }
 for(let i=0;i<9;i++){
   const t=i/8,reach=.89+.24*sin(PI*t)
   const start=[.855+.251*t,2.289+.235*t,-.068-.206*t]
   const x=1.297+reach*.544*sin(2.036*t)
   const end=[x,2.193+1.082*t,.571-.85*t]
   plume(m,d,start,end,.124-.044*t,i%2?0x356459:0x274f4d,.031*d*(.58+t),i>2)
 }
 // Primary coverts and the white band along the secondary feathers.
 for(let i=0;i<9;i++){
   const t=i/8
   const start=[.28+t*.723,2.113+.31*t,-.218-.138*t]
   const end=[.496+t*.889,2.016+.35*t,.052+.026*t]
   plume(f,d,start,end,.093,i%2?0x67927c:0x507e72,.036*d)
 }
 for(let i=0;i<5;i++){
   const t=i/4
   const start=[.938+.168*t,2.344+.134*t,-.261-.051*t]
   const end=[1.418+.11*sin(t*PI),2.451+.431*t,.094-.254*t]
   plume(f,d,start,end,.084,0x457663,.058*d,t>.74)
 }
}
function seal(f){
 // A tiny student-union seal on a brass chain peeks below the scarf.
 for(const d of [-1,1]){
   const pts=[[.193,2.359,-.435],[.194,2.316,-.54],[.154,2.269,-.629],[.061,2.218,-.688],[0,2.192,-.694]]
   for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i]
     f.rod([d*a[0],a[1],a[2]],[d*b[0],b[1],b[2]],.009,.009,pale,5,false,brassFinish)
   }
 }
 const y=2.138
 f.rod([0,y,-.599],[0,y,-.692],.078,.095,gold,16,true,brassFinish)
 f.rod([0,y,-.692],[0,y,-.697],.081,.081,C.spruce,16,true,bronzeFinish)
 const maple=[[0,39],[9,26],[18,28],[13,7],[26,18],[27,11],[39,12],[34,-2],[40,-6],[20,-22],[23,-27],[3,-25],[3,-39]]
 for(let i=1;i<maple.length;i++)for(const d of [-1,1]){
   const pt=p=>[d*p[0]*.00161,y+p[1]*.00161,-.701]
   f.q([0,y,-.71],pt(maple[i-1]),pt(maple[i]),null,pale,brassFinish)
 }
 f.q([.004,y,-.701],[-.004,y,-.701],[-.004,y-.067,-.701],[.004,y-.067,-.701],gold,brassFinish)
}
function cap(m,f){
 // Mortarboard and its brass cord. Tip it slightly, in perpetuity.
 const c=0x18343a
 m.post(-.034,3.171,-.526,.142,.186,.203,c,13,true,bronzeFinish)
 m.post(-.034,3.216,-.526,.019,.201,.203,gold,13,false,brassFinish)
 m.box(-.034,3.306,-.524,.587,.055,.598,c,.317,0,.089,bronzeFinish)
 m.box(-.034,3.282,-.524,.552,.02,.551,gold,.317,0,.089,brassFinish)
 f.ball(-.034,3.342,-.524,.033,.018,pale,7,brassFinish)
 f.rod([-.035,3.341,-.521],[.304,3.375,-.592],.011,.011,pale,6,true,brassFinish)
 f.rod([.304,3.375,-.592],[.316,3.151,-.623],.012,.013,gold,6,true,brassFinish)
 f.ball(.316,3.142,-.623,.029,.034,pale,7,brassFinish)
 for(let i=0;i<7;i++){
   const a=tau*i/7
   f.rod([.316+.013*cos(a),3.13,-.623+.013*sin(a)],
    [.335+.041*cos(a),2.984+.009*cos(a*2),-.645+.041*sin(a)],
    .011,.015,i%2===1?pale:gold,5,true,brassFinish)
 }
}
export function dean(ctx){
 const {w,m,f,find,claim,shade,station,block}=ctx
 const [x,z]=find(-11,4,1.12,'clover',6)||[-12,5]
 const yaw=2.348,y=w.height(x,z)
 m.at(x,y,z,yaw,146,4.22,'The Dean')
 f.at(x,y,z,yaw,44,4.22,'The Dean · casting')
 base(m,f)
 goose(m,f);seal(f)
 wing(m,f,-1);wing(m,f,1)
 cap(m,f)
 claim(x,z,1.29,'dean');shade(x,z,1.52);block(x,z,.918,y,2.05)
 station('dean','art','The Dean',x,z,yaw)
}
