// Bellwether's gardeners pass out flowering asters, strawflowers and
// yellow marigolds each autumn. Their galvanized cans travel with them.
import {colours as C,offset} from './workshop.js'
import {outFront} from './patio.js'
const {sin,cos,PI,abs,max,min,floor}=Math
const herbs=[0x5f8739,0x466729,0x818d3a,0x2f543b,0x94a447,0x377348,0x6e8928]
const blooms=[
 [0xf6991b,0xe8ac24,0xea5b28,0xf6cd54],
 [0xeb6e95,0xd6717d,0xb64a6b,0xf5dbcb],
 [0xf2d353,0xffefd1,0xe5d9e8,0xe2a540],
 [0xd587bd,0x885cae,0xc89abb,0xeb94a3]
]
function can(b,x,z,yaw,y){
 const dull=0x7aa5a0,deep=0x386568,fair=0xc8d2be
 // The animation uses a finish in [-12,-8] as the can's local frame.
 const x0=.529,z0=-.453
 b.at(x,y,z,yaw,38,1.62,'Watering can')
 const k=-9.5-yaw/PI
 b.post(x0,.021,z0,.252,.133,.126,dull,9,true,k)
 b.post(x0,.262,z0,.024,.138,.139,fair,10,true,k)
 b.post(x0,.286,z0,.003,.123,.124,deep,10,true,k)
 b.post(x0,.037,z0,.017,.139,.137,deep,10,true,k)
 b.post(x0,.187,z0,.029,.134,.134,fair,10,true,k)
 // Handle curls back over a brass cuff.
 const pts=[[.11,.078],[.198,.094],[.219,.171],[.188,.324],[.093,.391],[-.063,.391],[-.111,.266]]
 for(let i=1;i<pts.length;i++){
  const [a,c]=pts[i-1],[d,e]=pts[i]
  b.rod([x0+a,c,z0],[x0+d,e,z0],.014,.014,deep,5,false,k)
 }
 b.rod([x0-.05,.103,z0],[x0-.319,.307,z0],.061,.021,dull,7,true,k)
 b.rod([x0-.313,.301,z0],[x0-.389,.334,z0],.023,.063,C.brass,7,true,k)
}
function plant(ctx,x,z,yaw,n){
 const {m,f,v,w,R,station,block,shade}=ctx,y=w.height(x,z)
 const finish=-4-.01*n
 const pink=n%4,trim=[C.spruce,C.spruce,C.port,C.walnut][n%4]
 const name=['Marigolds','Strawflowers','Butter daisies','October asters'][pink]
 m.at(x,y,z,yaw,69,1.75,'Oak flower tub')
 m.box(0,.249,0,1.349,.418,.536,trim,0,0,0,-1)
 m.box(0,.458,0,1.436,.051,.602,C.oak,0,0,0,-1)
 m.box(0,.478,0,1.304,.036,.478,0x503421)
 for(const a of [-1,1]){
  m.box(.559*a,.211,0,.051,.628,.557,C.iron)
  m.box(.559*a,.403,-.291,.063,.061,.026,C.brass)
  m.box(.559*a,.102,-.291,.063,.061,.026,C.brass)
 }
 f.at(x,y,z,yaw,29,1.66,'Planter plate')
 f.box(0,.272,-.279,.312,.191,.027,C.brass)
 f.plate(0,.274,-.301,.287,.163,11)
 f.box(0,.111,-.27,1.362,.034,.021,C.oak)
 f.box(0,.379,-.269,1.362,.036,.021,C.oak)
 // The dense green heart reads even at a distance.
 const tint=blooms[pink]
 v.at(x,y,z,yaw,57,1.74,name)
 for(let i=0;i<4;i++)v.ball((i-1.5)*.327,.54,.02,.239,.155,herbs[(i+n)%7],5,finish)
 // Vary the bend and bloom of each flower, with low sprays over the lip.
 for(let k=0;k<18;k++){
  const a=.61*(R()*2-1),b=.209*(R()*2-1),h=.663+.255*R()-.141*abs(a)
  const hue=tint[floor(R()*4)],leaf=herbs[floor(R()*7)],lean=R()*.16-.08
  const r=.054+.038*R()
  const u=a+lean
  const c=R()*PI,p=h-.157
  v.beam([a,.493,b],[u,h,b],.016,.016,leaf,finish)
  v.q([a,p,b],[a-.056,p+.009,b+.054],[a-.148,p+.089,b+.084],[a-.061,p+.082,b+.003],leaf,finish)
  v.q([a,p,b],[a+.042,p+.029,b-.055],[a+.121,p+.098,b-.117],[a+.095,p+.089,b-.044],herbs[(k+1)%7],finish)
  const petal=t=>[u+r*cos(t),h+.022+.029*sin(t+.51),b+r*sin(t)]
  for(let i=0;i<5;i++){
   const angle=i*PI*.4+c
   const r0=petal(angle),r1=petal(angle+.4*PI)
   v.q([u,h,b],r0,r1,null,hue,finish)
   const q=angle+.2*PI
   f.q(r0,[u+r*cos(q)*1.14,h+.036+.035*sin(q),b+r*sin(q)*1.14],r1,null,hue,finish)
  }
  f.post(u,h+.012,b,.027,.025,.018,pink===0?C.mahogany:C.honey,5,true,finish)
  if(k<12){
   const s=k%2===1?1:-1
   const ax=(k%6)*.22-.524
   for(let j=0;j<3;j++){
    const ang=k*1.711+j*1.618,spray=.184+.088*cos(ang*3)
    const dx=cos(ang)*spray,dz=sin(ang)*spray
    const by=.629+.031*cos(ang)
    f.q([ax,.539,s*.172],[ax+dx*.5-dz*.261,by,s*.172+dz*.5+dx*.261],[ax+dx,by+.081*sin(ang),s*.172+dz],[ax+dx*.5+dz*.21,by,s*.172+dz*.5-dx*.21],herbs[(k+j)%7],finish)
   }
  }
 }
 can(f,x,z,yaw,y)
 shade(x,z,.973)
 block(x,z,.261,y,.62)
 station('garden-'+n,'garden',name,x,z,yaw,{bed:n})
}
function evergreen(ctx,x,z,yaw,long){
 const {w,v,R,claim,shade}=ctx
 const y=w.height(x,z)
 v.at(x,y,z,yaw,74,long*.5+1,'Yew')
 v.box(0,.318,0,long,.514,.599,0x47693b,0,0,0,-1)
 const count=Math.ceil(long/.37)
 for(let i=0;i<count;i++){
  const u=long*((i+.5)/count-.5)
  v.ball(u,.438,.024,.346,.269+.079*R(),herbs[floor(2+R()*5)],5)
 }
 v.limit(31)
 for(let i=0;i<count*7;i++){
  const u=long*(R()-.5),d=.33*(R()>.5?1:-1),h=.147+R()*.453
  const k=R()*.2
  v.q([u,h,d],[u+.019,h+.073,d+.121],[u+.213,h+.137+k,d+.06],[u+.094,h+.06,d-.08],herbs[i%7])
  if(i%8===0)v.post(u,h+.023,d+.061,.039,.025,.02,C.red,5)
 }
 claim(x,z,long*.5,'yew');shade(x,z,1.087)
}
function bins(ctx,x,z,yaw,blue){
 const {m,f,w,claim,block,shade}=ctx,y=w.height(x,z)
 const colour=blue?0x255978:C.spruce
 m.at(x,y,z,yaw,71,1.77,'Returnables')
 m.turn(0,-.069,0,[[0,.224],[.119,.277],[.167,.251],[.843,.244],[.873,.288],[.915,.286],[1.024,.225]],colour,8)
 m.post(0,.957,0,.019,.228,.226,C.ink,8)
 m.post(0,.974,0,.017,.124,.124,C.shade,8)
 m.box(0,.611,-.241,.262,.259,.049,colour)
 m.plate(0,.611,-.275,.228,.223,14)
 f.at(x,y,z,yaw,32,1.65,'Bin ribs')
 for(let i=0;i<8;i++){
   const a=i*PI*.25
   f.box(.245*cos(a),.412,.245*sin(a),.024,.638,.027,C.iron,a)
 }
 f.post(0,.218,0,.031,.26,.26,C.brass,8,false)
 claim(x,z,.39,'bin');block(x,z,.204,y,.889);shade(x,z,.524)
}
function marker(ctx,x,z,yaw,tile){
 const {w,m,f,claim,block,shade}=ctx,y=w.height(x,z)
 m.at(x,y,z,yaw,85,3.09,'Lane sign')
 m.post(0,-.16,0,2.931,.051,.039,C.spruce,6)
 m.post(0,2.713,0,.131,.061,.024,C.brass,6)
 m.box(0,2.416,0,1.269,.324,.073,C.spruce)
 m.plate(0,2.415,-.041,1.21,.289,tile)
 m.plate(0,2.415,.041,1.21,.289,tile,PI)
 f.at(x,y,z,yaw,41,2.93,'Lane sign details')
 f.post(0,2.171,0,.052,.071,.069,C.brass,7)
 f.post(0,.001,0,.211,.127,.081,C.iron,7)
 claim(x,z,.419,'marker');block(x,z,.087,y,2.1);shade(x,z,.478)
}
export function grounds(ctx){
 const {w,find}=ctx
 let n=0
 for(const [x,z,yaw] of [
   [-5.6,11.49,PI*.86],[5.6,11.461,PI*1.14],[-6.82,24.21,.875],[6.595,23.91,-1.11],
   [-19.16,-14.6,PI],[20.51,-13.4,PI],[18.21,2.44,-1.56],[-21.45,1.26,1.52],
   [-22.31,20,1.24],[42,32.58,PI],[13.53,38.19,PI],[-13.17,38.48,PI],
   [-4.45,-106,1.65],[4.45,-106,-1.65],[2.4,169,-1.84],[18.9,288,1.83],
   [107.7,246,1.25],[-158.41,45.5,-1.242],[-84.35,4.162,.892]
 ]){
   const site=find(x,z,.956,'',3.5)
   if(site){ctx.claim(site[0],site[1],.959,'garden');plant(ctx,...site,yaw,n++)}
 }
 for(const b of w.buildings){
   if(!['brock','low','jubilee','shore'].includes(b.district)||b.kind==='dorm')continue
   if(['hall','house','pub','boathouse','barn','library'].includes(b.kind))continue
   let pt
   for(const d of [1,-1]){
    pt=outFront(ctx,b,d,b.w*.5-.945,1.314,.836,.413,'garden',2.28)
    if(pt)break
   }
   if(pt)plant(ctx,...pt,n++)
 }
 let j=0
 for(const [x,z,yaw] of [
   [8.21,14.68,PI],[-8.4,18.1,PI],[-32.77,17.97,1.461],[33.98,-14,-1.56],[23,36,PI],
   [-25,-17,PI],[16.38,-57,PI],[-5.74,42.41,0],[12.1,88.24,1.51],[-1.36,90.14,-1.56],
   [84.26,254.1,PI],[42.88,265.41,.073],[116,253,.49],[22.15,224,0],[-79,61,-1.36],
   [-134.64,96.8,1.34],[-240.11,234,1.03],[51.76,76.26,-1.395],[-32.53,75.71,PI*.65]
 ]){
  const pt=find(x,z,.423,'',2.25)
  if(pt)bins(ctx,...pt,yaw,j++%2)
 }
 for(const [x,z,yaw,tile] of [
  [-6.81,36.23,PI,40],[5.93,44.31,0,41],[20.12,134,0,41],[70.15,256,0,42],
  [-296,452,0,43],[-4.23,-89,PI,44],[-170,-176,PI,45],[-190,195,0,46],[-198.4,34,PI,47]
 ]){
   const pt=find(x,z,.457,'',3.5)
   if(pt)marker(ctx,...pt,yaw,tile)
 }
 for(const b of w.buildings){
  if(!['dorm','hall','science','house'].includes(b.kind)||b.district==='cliff')continue
  for(const d of [-1,1]){
   const point=outFront(ctx,b,d,b.w*.5-2.6,1.781,2.062,.48,'petiole')
   if(point)evergreen(ctx,...point,3.7)
  }
 }
}
