// The sidewalk is a second room. Everything here sits behind the edge of
// the riding surface, within reach of a person walking up to a storefront.
import {colours as C,offset} from './workshop.js'
const {sin,cos,PI,min,max,abs}=Math
const tea=0x8d4c21,toasted=0xa5562f,cocoa=0x452d1c
export function cup(b,x,y,z,body,kind='coffee',turned=1){
 if(kind==='coffee'){
  b.post(x,y,z,.018,.081,.099,C.cream,10)
  b.post(x,y+.013,z,.016,.052,.055,C.brass,9)
  b.post(x,y+.025,z,.091,.041,.057,body,10)
  b.post(x,y+.114,z,.008,.058,.057,C.cream,10)
  b.post(x,y+.122,z,.002,.048,.05,cocoa,10)
  // A floating heart, two mirrored rounds in the crema.
  b.post(x-.007,y+.124,z,.002,.013,.012,C.cream,6)
  b.post(x+.008,y+.124,z,.002,.013,.012,C.cream,6)
  b.rod([x+.052*turned,y+.093,z],[x+.081*turned,y+.086,z],.009,.009,body,5)
  b.rod([x+.081*turned,y+.086,z],[x+.082*turned,y+.062,z],.009,.009,body,5)
  b.rod([x+.082*turned,y+.062,z],[x+.048*turned,y+.047,z],.009,.009,body,5)
 }else{
  b.post(x,y,z,.017,.062,.066,body,8)
  b.turn(x,y,z,[[.018,.044],[.058,.038],[.16,.049],[.184,.047]],0xd98624,8)
  b.post(x,y+.152,z,.032,.049,.052,0xfef2d6,9)
 }
}
export function pastry(b,x,y,z,kind){
 if(kind==='bagel'){
  const n=11
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,q=2*PI*(i+1)/n
   b.rod([x+.039*cos(a),y+.025,z+.039*sin(a)],[x+.039*cos(q),y+.025,z+.039*sin(q)],.023,.024,i%3?0xce7f36:0xe9a550,5,false)
  }
 }else if(kind==='tart'){
  b.post(x,y,z,.036,.032,.053,0xd49341,9)
  b.post(x,y+.033,z,.009,.043,.043,0x954523,9)
  for(let k=0;k<3;k++)b.post(x+.022*cos(k*2.1),y+.041,z+.024*sin(k*2.1),.007,.008,.011,0x602f1a,5)
 }else{
  b.ball(x,y+.037,z,.048,.046,kind==='red'?0xc53024:0xe39d24,7)
  b.rod([x,y+.069,z],[x+.006,y+.102,z],.006,.005,C.oak,4,false)
 }
}
// Clear local place in front of a facade. Width and depth are footprint
// radii. Reserve the counter and both corners but leave the approaches free.
export function outFront(ctx,b,side,u0,v0,width,depth,kind,range=2.33){
 const {w,clear,claim}=ctx
 for(const dv of [0,-.27,.34,-.58,.66,1.09,-.89]){
  const v=v0+dv
  if(v<depth+.73||v>4.8)continue
  for(const du of [0,.52,-.55,1,-.91,1.5,-1.44,2.12,-1.99]){
   const u=u0+du
   if(abs(du)+abs(dv)>range||u<width+1.93||u>b.w*.5+.24)continue
   const [x,z]=w.offset(b,u*side,b.d*.5+v),yaw=PI-b.rot,h=w.height(x,z)
   const r=min(width,depth),a=width-r
   let ok=true
   for(const i of [-a,0,a]){
     const [tx,tz]=offset(x,z,yaw,i,0)
     if(!clear(tx,tz,r,'',.53)||abs(w.height(tx,tz)-h)>.29){ok=false;break}
   }
   if(!ok)continue
   claim(x,z,width,kind)
   return [x,z,yaw]
  }
 }
}
export function offerFood(ctx,id,kind,x,z,yaw,item='coffee',extra={}){
 const label=item==='coffee'?'Coffee':item==='bagel'?'Fresh bagel':'Butter tart'
 ctx.station(id,kind,label,x,z,yaw,{item,...extra})
}
export function board(ctx,point,tile){
 if(!point)return
 const [x,z,yaw]=point
 const {m,f,w,shade}=ctx
 const y=w.height(x,z)
 m.at(x,y,z,yaw-.122,68,1.53,'Pavement chalkboard')
 f.at(x,y,z,yaw-.122,26,1.53,'Chalkboard frame')
 for(const d of [-1,1]){
   m.box(0,.614,.11*d,.642,.812,.035,C.ink,0,-.214*d)
   f.box(0,1.018,0,.754,.079,.092,C.walnut,0,0,0,-1)
   const u=d*.302
   for(const t of [-1,1])m.beam([u,-.061,t*.252],[u,1.053,t*.011],.048,.068,C.mahogany,-1)
   f.beam([u,.412,-.143],[u,.401,.144],.036,.026,C.brass)
 }
 m.q([.289,1.017,-.049],[-.289,1.017,-.049],[-.289,.217,-.228],[.289,.217,-.228],0xffffff,0,tile)
 m.q([-.289,1.017,.049],[.289,1.017,.049],[.289,.217,.228],[-.289,.217,.228],0xffffff,0,tile)
 f.box(0,.224,-.24,.682,.059,.089,C.cedar)
 f.box(-.06,.273,-.24,.12,.023,.021,C.cream,.091)
 shade(x,z,.63)
}
function chair(ctx,x,z,yaw,trim){
 const {w,m,f,shade}=ctx,y=w.height(x,z)
 m.at(x,y,z,yaw,58,1.56,'Bistro chair')
 m.box(0,.434,.012,.421,.044,.427,trim,0,0,0,-1)
 for(const d of [-1,1]){
   m.beam([.185*d,-.069,.221],[d*.172,.864,.243],.032,.031,C.spruce)
   m.beam([d*.186,-.069,-.196],[d*.172,.451,-.173],.032,.033,C.spruce)
 }
 m.box(0,.783,.235,.422,.164,.041,trim)
 f.at(x,y,z,yaw,29,1.51,'Bistro chair details')
 f.box(0,.624,.231,.386,.067,.031,trim)
 for(let k=-2;k<=2;k++)f.box(0,.463,k*.079,.396,.017,.076,k%2?C.oak:C.cedar)
 shade(x,z,.513)
}
function parasol(ctx,x,z,yaw,colour){
 const {m,f,w}=ctx,y=w.height(x,z)
 m.at(x,y,z,yaw,99,3.79,'Canvas parasol')
 m.post(0,.71,0,1.917,.026,.025,C.oak,7)
 m.ball(0,2.643,0,.06,.086,C.brass,6)
 f.at(x,y,z,yaw,42,3.74,'Valance')
 const point=(a,d,h)=>[d*cos(a),h,d*sin(a)]
 for(let i=0;i<12;i++){
  const a=i*PI/6,b=a+PI/6,paint=i%2?C.cream:colour
  const p=point(a,.48,2.575),q=point(b,.48,2.575),r=point(b,1.35,2.296),s=point(a,1.35,2.296)
  m.q([0,2.637,0],p,q,null,paint)
  m.q(p,q,r,s,paint)
  m.q(s,r,point(b,1.356,2.129),point(a,1.356,2.129),paint)
  f.rod([0,2.216,0],point(a,1.32,2.28),.014,.012,C.linen,4,false)
 }
}
function patio(ctx,b,point,i){
 const {m,f,w,seat,shade,block,bystander}=ctx
 const [x,z,yaw]=point,y=w.height(x,z),ale=b.kind==='pub'
 const tone=b.id==='mugs'||b.id==='apples'?C.red:ale?C.spruce:i%2?C.teal:C.blue
 const h=.798
 m.at(x,y,z,yaw,67,1.83,b.name+' patio')
 f.at(x,y,z,yaw,39,1.82,'Tea for two')
 if(ale){
  m.turn(0,.02,0,[[0,.239],[.103,.266],[.358,.292],[.599,.278],[.71,.234]],C.oak,10,-1)
  for(const j of [.063,.223,.542,.694])f.post(0,j,0,.039,j>.6||j<.08?.268:.296,j>.6||j<.08?.266:.296,C.iron,10)
 }else{
  m.post(0,-.036,0,.127,.24,.172,C.iron,8)
  m.post(0,.081,0,.629,.058,.047,C.spruce,8)
  m.post(0,.641,0,.114,.068,.218,C.iron,7)
  f.post(0,.153,0,.039,.063,.063,C.brass,9)
 }
 m.post(0,.73,0,.068,.449,.439,ale?C.walnut:tone,12)
 f.post(0,.767,0,.019,.454,.453,C.brass,12)
 f.post(0,.798,0,.014,.403,.404,ale?C.mahogany:C.linen,12)
 const table=.813
 cup(f,.211,table,-.039,C.cream,ale?'ginger':'coffee')
 if(!ale){
  const [a,b]=f.world(.211,-.039)
  ctx.steam??=[];ctx.steam.push([a,y+table+.14,b])
 }
 cup(f,-.227,table,.133,tone,ale?'ginger':'coffee',-1)
 f.post(-.123,table,-.164,.019,.123,.113,C.cream,9)
 pastry(f,-.123,table+.022,-.164,ale?'bagel':'tart')
 f.stencil(.111,table+.001,.234,.161,.186,58,.264)
 const umbrella=ale||['summit','apples','mugs'].includes(b.id)
 if(umbrella&&w.outline(b,x,z)>2.76)parasol(ctx,x,z,yaw,tone)
 else{
  f.turn(0,table,0,[[0,.031],[.072,.048],[.136,.023],[.163,.026]],C.sky,8)
  for(let k=-1;k<=1;k++){
   f.rod([0,table+.093,0],[k*.057,table+.27-.055*abs(k),0],.006,.004,C.teal,4,false)
   f.ball(k*.057,table+.27-.055*abs(k),0,.036,.041,k?C.honey:tone,6)
  }
 }
 shade(x,z,.794);block(x,z,.3,y,.812)
 const sku=b.id==='maple'||b.id==='apples'?'tart':ale?'bagel':'coffee'
 offerFood(ctx,'patio-'+b.id+'-'+i,'cafe',x,z,yaw,sku,{home:b.id})
 for(const t of [-1,1]){
   const [u,v]=offset(x,z,yaw,t*.766,-.022)
   const heading=yaw-t*PI*.433
   chair(ctx,u,v,heading,tone)
   if(t===-1||i%3===2)seat('patio-'+b.id+'-'+i+'-'+t,u,v,heading,b.name+' patio')
   else bystander('guest-'+b.id+'-'+i,u,v,heading,'sip','regular',lines[i%lines.length],{seat:true,home:b.id})
 }
}
const lines=[
 'I ordered a little cream. This is most of a cow.',
 'Bring a second scarf for the ferry. One goes with the breeze.',
 'Warm mug. Cold hands. Seems like a fair trade.',
 'I got the window seat. They put me outside.',
 'Trying to read. The gulls keep turning my pages.',
 'The leaves on the picnic table have better attendance than I do.',
 'We get one last day of patio weather every two weeks.',
 'My bike’s over by the pub. Or somebody else’s.',
 'I liked the cider before it was a course.',
 'I can hear a kettle from across the harbour. Years of training.',
 'I came for the view. I stayed for the bottomless pot.',
 'I asked for a quiet table. The loons declined.',
 'I left a tip. The chipmunk was very grateful.',
 'The starter’s older than my degree. It’s close though.'
]
export function patioTables(ctx){
 let i=0
 for(const b of ctx.w.buildings){
   if(b.kind!=='pub'&&b.kind!=='cafe')continue
   for(const side of [-1,1]){
    const skinny=b.district==='brock'
    let pt
    if(b.id==='mugs'&&side===-1){
      const x=13.702,z=31.96
      if(ctx.clear(x,z,1.297)){
       ctx.claim(x,z,1.298,'table');pt=[x,z,PI-b.rot-.188]
      }
    }else pt=outFront(ctx,b,side,skinny?3.9:4.49,skinny?1.643:3.136,1.121,.562,'table')
    if(pt)patio(ctx,b,pt,i++)
   }
 }
}
