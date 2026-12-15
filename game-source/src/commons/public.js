// The bike co-op started with three hand-bent boiler tubes in 1973.
// No two surviving stands wear quite the same paint.
import {colours as C,offset} from './workshop.js'
import {dean} from './foundry.js'
const {sin,cos,PI,hypot,atan2,abs,max,min,floor}=Math
function bikes(ctx,s,n){
 if(s.id==='arrival')return
 const {m,f,find,w,shade,block,claim}=ctx
 const first=s.id==='first'
 const [tx,tz]=first?[4.15,18.62]:offset(s.x,s.z,s.yaw,2.03,.16)
 const pt=find(tx,tz,.391,first?'first':'',4)
 if(!pt)return
 const [x,z]=pt
 const yaw=first?PI:atan2(s.x-x,z-s.z)
 const y=w.height(x,z),p=first?C.honey:n%2?C.honey:C.teal
 const title=first?'Loan No. 1':'Bellwether Bike Co-op'
 m.at(x,y,z,yaw,89,2.64,title)
 m.post(0,-.19,0,2.32,.046,.046,C.spruce,8)
 m.post(0,.02,0,.18,.111,.076,C.iron,7)
 const h=first?1.465:1.584
 const width=first?.849:.713
 m.box(0,h,0,width,.942,.078,C.spruce)
 m.plate(0,h,-.049,width-.025,.91,8,0,.155)
 m.plate(0,h,.049,width-.025,.91,9,PI,.16)
 m.box(0,h+.49,0,width+.096,.043,.128,C.brass)
 f.at(x,y,z,yaw,35,2.4,title)
 f.post(0,.89,0,.087,.073,.073,C.brass,7)
 f.ball(0,2.156,0,.078,.075,C.brass,8)
 for(const a of [-1,1])for(const d of [-1,1])f.post(a*(width*.5-.045),h+d*.435-.014,-.04,.029,.019,.019,C.bright,5)
 claim(x,z,.419,'rack');block(x,z,.109,y,2.07);shade(x,z,.7)
 // Upright hoop rails run alongside the loaner's wheels, away from the lane.
 const anchor=first?[3.91,19.81]:[x,z]
 const tubes=first?1:6
 let mounted=0
 for(let i=0;i<tubes&&mounted<2;i++){
   const [u,v]=first?anchor:offset(x,z,yaw,[.92,-.92,0,.92,-.92,0][i],[0,0,.98,1,-1,-.98][i])
   const angle=first?PI:yaw+PI*.5
   if(!ctx.clear(u,v,.435,s.id,.3)||hypot(u-s.x,v-s.z)<1.19)continue
   mounted++
   const ground=w.height(u,v)
   m.at(u,ground,v,angle,49,1.83,'Hoop rail')
   f.at(u,ground,v,angle,27,1.83,'Enamel sleeves')
   for(const a of [-1,1]){
     m.post(a*.353,-.119,0,.765,.035,.035,p,6,false)
     m.rod([a*.354,.632,0],[a*.293,.737,0],.035,.035,p,6,false)
     f.post(a*.353,.003,0,.052,.084,.078,C.iron,7)
     f.post(a*.353,.372,0,.097,.036,.036,C.cream,7)
     f.post(a*.353,.388,0,.038,.037,.037,C.red,7)
   }
   m.rod([-.307,.724,0],[.308,.724,0],.037,.037,p,6)
   m.rod([-.353,.346,0],[.353,.346,0],.028,.028,p,6,false)
   f.box(0,.412,.001,.143,.16,.066,C.spruce)
   f.plate(0,.412,-.04,.129,.133,11)
   claim(u,v,.397,'hoop');shade(u,v,.58)
 }
 return {x,z,yaw}
}
function news(ctx,s){
 const {m,f,w,find,claim,shade,block,lights,station}=ctx
 const [x,z]=find(s.x,s.z,1.13,s.id,3)||[s.x,s.z]
 const y=w.height(x,z),yaw=PI-.13
 m.at(x,y,z,yaw,112,3,'Daily Loon kiosk')
 m.box(0,1.285,0,2.284,1.563,.138,C.spruce)
 m.plate(0,1.147,-.076,2.191,1.134,17)
 m.q([1.096,2.023,-.079],[-1.096,2.023,-.079],[-1.096,1.747,-.079],[1.096,1.747,-.079],0xffffff,.212,18,
   [[0,.364],[1,.364],[1,.636],[0,.636]])
 m.plate(0,1.234,.075,2.196,1.312,17,PI)
 for(const a of [-1,1]){
  m.box(1.147*a,1.072,0,.116,2.29,.148,C.mahogany,0,0,0,-1)
  m.post(a*1.147,-.16,0,.59,.14,.122,C.spruce,8)
  m.box(0,2.201,.169*a,2.67,.084,.454,C.copper,0,-a*.447)
  const [u,v]=m.world(1.146*a,0)
  shade(u,v,.62);block(u,v,.126,y,2.07)
 }
 m.box(0,.494,-.039,2.489,.106,.253,C.mahogany,0,0,0,-1)
 m.box(0,2.319,0,2.75,.058,.074,C.spruce)
 f.at(x,y,z,yaw,40,3,'Community notices')
 f.box(0,2.081,-.153,1.764,.036,.041,C.cream,0,0,0,.97)
 f.box(0,1.747,-.082,2.315,.045,.054,C.brass)
 for(const d of [-1,1]){
  const u=d*.827
  f.plate(u,1.289,-.091,.388,.526,d===1?30:26)
  f.post(u,1.508,-.102,.04,.021,.02,d===-1?C.honey:C.red,5)
  f.box(d*.55,.573,-.112,.421,.063,.175,C.cream,0,.06,0)
 }
 f.plate(.366,.93,-.088,.288,.416,29)
 f.plate(-.241,1.263,-.091,.448,.559,24)
 lights.dot(x,y+2.092,z+.22,1.12)
 claim(x,z,1.24,'news');shade(x,z,1.09);block(x,z,.536,y,1.94)
 station(s.id,'notice',s.name,x,z,yaw,{spot:s})
}
function chalk(ctx,s){
 const {m,f,w,shade,claim,station}=ctx
 const x=s.x,z=s.z,y=w.height(x,z),yaw=PI*.85
 f.at(x,y,z,yaw,44,2.66,'Student chalk')
 f.stencil(0,.018,0,2.871,2.756,20,.198)
 f.stencil(-1.21,.021,-2.347,1.245,2.191,57,.151)
 f.stencil(1.319,.023,-.917,.701,.701,56,-.27)
 m.at(x,y,z,yaw,53,2.44,'Big chalk bucket')
 m.post(-1.296,.025,.926,.314,.124,.16,C.honey,8)
 f.post(-1.296,.291,.926,.047,.171,.174,C.teal,8)
 f.plate(-1.296,.184,.757,.219,.264,19)
 for(let i=0;i<7;i++){
   const a=i*PI/3.5,p=[C.linen,C.red,C.sky,C.honey,0xd677a1,0x65cbba,C.cream][i]
   f.rod([-1.29+.033*cos(a),.18,.926+.034*sin(a)],[-1.29+.162*cos(a),.398+.071*sin(a*2),.926+.165*sin(a)],.024,.024,p,6)
   f.rod([1.206-.273*cos(a),.039,.406+.5*sin(a)],[1.206-.258*cos(a),.039,.576+.486*sin(a)],.018,.018,p,6)
 }
 claim(x,z,1.732,'chalk')
 station(s.id,'chalk',s.name,x,z,yaw,{spot:s})
}
function post(ctx,x,z,yaw,id){
 const {m,f,claim,block,shade,station,w,lights}=ctx
 const y=w.height(x,z),phone=id[0]==='t',col=phone?0x205fa2:C.red
 m.at(x,y,z,yaw,85,2.8,phone?'1958 free line':'Letter box')
 m.box(0,.17,0,.455,.454,.379,C.iron)
 m.box(0,.728,0,.526,.859,.451,col)
 m.box(0,1.091,-.033,.564,.222,.513,col)
 m.box(0,1.197,-.034,.589,.068,.483,C.spruce)
 m.box(0,1.091,-.299,.447,.077,.037,C.ink)
 m.plate(0,.742,-.234,.458,.432,phone?13:12)
 f.at(x,y,z,yaw,37,2.6,'Campus hardware')
 f.box(0,.436,-.236,.384,.115,.02,C.linen)
 f.box(-.082,.44,-.249,.172,.028,.012,col)
 if(phone){
  m.box(0,1.45,.13,.539,.679,.235,col)
  m.box(0,1.397,-.059,.43,.346,.166,C.iron)
  m.box(0,1.749,-.055,.615,.118,.631,col)
  m.post(0,1.78,-.05,.159,.097,.096,0x90e8ff,7,true,1.31)
  lights.dot(x,y+1.917,z,.761,0x82d5ff)
  f.box(.091,1.427,-.176,.132,.229,.086,C.ink)
  for(const d of [-1,1])f.box(.086,1.431+.118*d,-.207,.138,.082,.136,C.ink)
  for(let i=0;i<12;i++)f.box(-.138+(i%3)*.041,1.475-.04*floor(i/3),-.156,.034,.029,.024,C.bright)
  f.rod([.109,1.373,-.173],[.212,.816,-.25],.011,.011,C.black,5)
  f.rod([.212,.816,-.25],[.277,1.321,-.102],.011,.011,C.black,5)
 }
 block(x,z,.236,y,phone?1.72:1.21);shade(x,z,.623);claim(x,z,.479,id)
 station(id,phone?'phone':'post',phone?'The free line':'Letter box',x,z,yaw)
}
export function publicWorks(ctx){
 let n=0
 for(const s of ctx.w.spots){
  if(s.kind==='rack')bikes(ctx,s,n++)
  if(s.id==='bellboard')news(ctx,s)
  if(s.id==='chalk')chalk(ctx,s)
 }
 dean(ctx)
 for(const [x,z,yaw,id] of [[43.1,36.73,PI,'telephone'],[-5.11,17.63,PI*.94,'post'],[-85.15,53.54,PI*.5,'post2'],[38.8,282.6,PI,'post3']]){
  const point=ctx.find(x,z,.407,'',3)
  if(point)post(ctx,...point,yaw,id)
 }
}

export function freeLines(ctx){
 // Reserve these after the shopfronts. A new line must not move an
 // established flower bed, buy-back table or player seat.
 for(const [x,z,yaw,id,name] of [
   [60.04,280.94,2.634,'tuck-line','Tuck exchange'],
   [-296.2,-279.9,2.104,'tel-shield','Summit exchange'],
   [297.8,224.33,-2.802,'tel-east','Bandstand exchange']
 ]){
  const p=ctx.find(x,z,.483,'',5.5)
  if(!p)continue
  post(ctx,...p,yaw,id);ctx.stations.at(-1).name=name
 }
}
