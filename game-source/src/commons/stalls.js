import {outfits,buckskin,fir} from '../actors/outfits.js'
import {colours as C,offset} from './workshop.js'
import {cup,pastry,outFront,offerFood,board,patioTables} from './patio.js'
const {sin,cos,PI,abs}=Math
const paper=[C.red,C.spruce,C.honey,C.teal,C.blue,C.cream,C.port]
function cart(ctx,b,point,sku,counter=0){
 const {m,f,w,shade,block,bystander}=ctx
 const [x,z,yaw]=point,y=w.height(x,z)
 const trim=b.id==='bagel'?C.red:sku==='tart'?C.teal:C.spruce,market=b.id==='market'
 m.at(x,y,z,yaw,85,2.69,'Breakfast trolley')
 f.at(x,y,z,yaw,44,2.69,'Fresh from the oven')
 m.box(0,.546,0,1.351,.376,.594,trim)
 m.box(0,.743,0,1.475,.076,.714,C.oak,0,0,0,-1)
 m.box(0,.401,0,1.461,.064,.68,C.cedar,0,0,0,-1)
 for(const d of [-1,1]){
  m.box(.623*d,.309,.209,.061,.764,.063,C.mahogany)
  f.box(.656*d,.581,-.312,.051,.377,.051,C.brass)
  // Brass-hub spoked wheels at each end of the pushcart.
  const cx=.695*d
  for(let k=0;k<12;k++){
   const a=PI*k/6,q=a+PI/6
   const p=t=>[cx,.234+.228*sin(t),-.088+.228*cos(t)]
   m.rod(p(a),p(q),.026,.026,C.iron,5,false)
   if(k<6)f.rod(p(a),p(a+PI),.009,.009,C.brass,4,false)
  }
  f.rod([.59*d,.234,-.088],[.736*d,.234,-.088],.055,.053,C.brass,7)
 }
 m.plate(0,.558,-.311,.284,.264,sku==='coffee'?28:31)
 f.box(0,.731,-.359,1.382,.026,.017,C.brass)
 f.stencil(0,.784,0,1.399,.672,58)
 for(const side of [-1,1]){
  const pos=side*.335
  const snack=side<0&&market?(counter?'red':'gold'):sku
  m.box(pos,.822,0,.627,.073,.491,C.cream)
  for(const t of [-1,1]){
   f.box(pos,.875,t*.243,.636,.064,.026,C.cedar)
   f.box(pos+t*.305,.882,0,.023,.079,.491,C.mahogany)
  }
  if(snack==='coffee'){
    cup(f,pos-.106,.859,-.082,C.spruce)
    cup(f,pos+.122,.859,.027,C.red)
    ctx.steam??=[]
    const [u,v]=f.world(pos-.106,-.082)
    ctx.steam.push([u,y+.982,v])
  }else{
   for(let k=0;k<3;k++)for(let j=0;j<2;j++){
    const X=pos+(k-1)*.159+(j%2)*.026,Z=j*.187-.078
    pastry(f,X,.86,Z,snack)
    if(market&&side<0)pastry(f,X+.018,.925,Z-.061,snack==='red'?'gold':'red')
   }
  }
 }
 if(market){
   for(const d of [-1,1])m.box(d*.674,1.398,.207,.064,1.928,.064,C.oak,0,0,0,-1)
   m.box(0,1.972,0,1.765,.391,.065,C.cream)
   m.plate(0,1.972,-.041,.639,.354,31)
   for(let i=-4;i<=4;i++){
    m.box(i*.218,2.279,0,.217,.042,1.44,i%2?C.cream:trim,0,.179)
    m.box(i*.218,2.054,-.712,.217,.217,.035,i%2?C.cream:trim)
   }
   const [u,v]=offset(x,z,yaw,0,.827)
   bystander('seller-'+counter,u,v,yaw,'hands','baker',counter?
    'Try a sample of the samples. We made too many.':
    'The secret’s butter. It’s right there on the sign.',{home:b.id})
 }
 const [u,v]=offset(x,z,yaw,.529,-.32)
 f.position(u,y,v,yaw-.16)
 f.beam([0,.75,0],[0,1.06,0],.022,.027,C.mahogany)
 f.box(0,1.121,0,.274,.334,.039,C.mahogany)
 f.plate(0,1.121,-.025,.244,.309,sku==='coffee'?32:sku==='tart'?33:34)
 shade(x,z,1.035);block(x,z,.298,y,.889)
 offerFood(ctx,'bake-'+b.id+'-'+counter,'market',x,z,yaw,sku,{home:b.id})
}
function shirtRail(ctx,b,point){
 const {m,f,w,shade}=ctx
 const [x,z,yaw]=point,y=w.height(x,z),colour=b.id==='laundry'?C.blue:C.brass
 m.at(x,y,z,yaw,61,2.03,'Co-op clothes rail')
 for(const side of [-1,1]){
   m.post(.637*side,-.076,0,1.746,.023,.024,colour,7,false)
   m.box(side*.641,.058,0,.061,.076,.681,C.iron)
 }
 m.box(0,1.638,0,1.365,.041,.042,C.iron)
 f.at(x,y,z,yaw,31,2.07,'Jumpers')
 for(let i=0;i<6;i++){
  const t=(i-2.5)*.211,angle=.973+sin(i*18)*.145
  const [a,d]=m.world(t,0)
  m.position(a,y,d,yaw+angle);f.position(a,y,d,yaw+angle)
  const loan=b.id!=='laundry'&&outfits[(i+(b.id==='wool'?2:b.id==='sleeves'?1:0))%6]
  const col=loan?loan.coat:paper[i],inset=loan?loan.trim:paper[(i+2)%7]
  // Tiny sweaters made up by the student union blanket project.
  m.box(0,1.084,0,.356,.631,.089,col)
  f.box(0,1.369,0,.164,.146,.098,inset)
  f.beam([0,1.623,0],[0,1.366,0],.023,.033,C.brass)
  f.box(0,.799,0,.356,.054,.104,C.linen)
  for(const k of [-1,1]){
   m.beam([k*.171,1.366,0],[k*.311,1.041,0],.096,.083,loan?loan.sleeve:col)
   if(loan){
     f.beam([k*.272,1.138,0],[k*.287,1.103,0],.102,.09,col)
     f.beam([k*.304,1.057,0],[k*.322,1.017,0],.102,.09,inset)
     f.beam([k*.038,.967,-.049],[k*.111,.91,-.049],.016,.012,buckskin)
   }
   f.box(0,1.013+k*.045,-.046,.354,.033,.007,inset)
   f.beam([0,1.487,0],[k*.236,1.357,0],.025,.041,C.cedar)
  }
  if(loan?.uniform){
    // The Block B in chenille, seen edge-on walking along High Street.
    const patch=loan.coat===0xf1e6cc?fir:buckskin
    f.box(.041,1.208,-.056,.036,.151,.016,patch)
    for(let j=-1;j<=1;j++){
      f.box(-.004,1.208+j*.063,-.056,.115,.024,.016,patch)
      if(j)f.box(-.055,1.208+j*.033,-.056,.024,.043,.016,patch)
    }
  }else f.plate(0,1.245,-.057,.162,.151,60+i%4)
  m.position(x,y,z,yaw)
 }
 shade(x,z,.884)
}
function records(ctx,b,point,book=false){
 const {m,f,w,shade}=ctx
 const [x,z,yaw]=point,y=w.height(x,z)
 m.at(x,y,z,yaw,65,1.96,'Milk crate displays')
 f.at(x,y,z,yaw,28,1.97,'Album sleeves')
 for(const d of [-1,1]){
  m.box(.516*d,.279,0,.093,.703,.453,C.spruce)
  f.box(.516*d,.223,-.238,.072,.176,.033,C.brass)
 }
 m.box(0,.613,0,1.286,.089,.616,C.cedar)
 for(let i=-1;i<=1;i++){
  const cx=i*.412,tone=i%2?C.spruce:C.port
  m.box(cx,.775,0,.394,.229,.572,tone)
  for(const s of [-1,1])m.box(cx+s*.183,.886,0,.022,.071,.583,C.oak)
  m.box(cx,.89,-.288,.368,.058,.026,C.cedar)
  m.box(cx,.86,-.31,.137,.068,.009,C.cream)
  for(let k=0;k<7;k++){
   const tilt=.137*sin(k*1.87),h=.991+.019*k
   const z=-.191+k*.052
   f.box(cx,h,z,.339,.326,.027,paper[(k+i+1)%7],0,tilt*.19)
   if(!k||k===6)f.plate(cx,h,z-.023,.321,.303,book?25+(i+1)*2:24+(i+1))
  }
  m.plate(cx,1.032,-.22,.318,.294,book?25+(i+1)*2:24+(i+1))
 }
 shade(x,z,.938)
}
function wheels(ctx,b,point){
 const {m,f,w,shade}=ctx
 const [x,z,yaw]=point,y=w.height(x,z)
 m.at(x,y,z,yaw,76,1.98,'Free air')
 f.at(x,y,z,yaw,34,1.95,'Fresh rims')
 const cx=-.15,cy=.819
 m.box(cx,.433,.14,.091,1.027,.124,C.spruce)
 m.box(cx,.118,.064,.852,.068,.427,C.spruce)
 for(let i=0;i<21;i++){
  const a=i*2*PI/21,c=a+2*PI/21
  const pt=(t,r)=>[cx+r*cos(t),cy+r*sin(t),0]
  m.rod(pt(a,.437),pt(c,.437),.037,.037,C.iron,5,false)
  f.rod(pt(a,.397),pt(c,.397),.017,.017,C.brass,5,false)
  f.rod([cx,cy,0],pt(a,.391),.006,.006,C.cream,4,false)
 }
 m.rod([cx,cy,-.078],[cx,cy,.096],.053,.05,C.brass,8)
 m.post(.435,.08,0,.512,.049,.052,C.red,7)
 m.box(.443,.153,0,.157,.041,.271,C.iron)
 m.post(.435,.531,0,.256,.019,.019,C.bright)
 f.box(.435,.789,0,.253,.048,.043,C.ink)
 f.box(.439,.429,-.052,.11,.189,.017,C.cream)
 f.plate(.439,.429,-.069,.107,.177,27)
 f.rod([.452,.129,-.048],[.611,.576,-.041],.016,.016,C.ink,5,false)
 f.rod([.611,.576,-.041],[.381,.839,.039],.016,.016,C.ink,5,false)
 shade(x,z,.886)
}
function kites(ctx,b,point){
 const {m,f,w,shade}=ctx
 const [x,z,yaw]=point,y=w.height(x,z)
 m.at(x,y,z,yaw,71,2.223,'Paper kites')
 f.at(x,y,z,yaw,36,2.22,'Bent willow')
 m.box(0,.274,0,1.198,.476,.446,C.oak)
 m.box(0,.293,-.211,1.136,.347,.055,C.port)
 for(let i=-1;i<=1;i++){
  const cx=i*.366,cy=1.17+(i===0?.37:0),col=i===1?C.red:i===0?C.honey:0x51a9ab
  const top=[cx,cy+.461,.016],base=[cx-.072,cy-.612,.016],middle=[cx-.081,cy+.12,-.151]
  m.rod([cx-.072,.276,.023],top,.013,.014,C.cedar,5,false)
  for(const d of [-1,1]){
    const side=[cx+.258*d,cy+.12,.027]
    m.q(top,middle,side,null,d<0?col:C.cream)
    m.q(base,side,middle,null,d<0?C.cream:col)
    f.rod(middle,side,.008,.008,C.cedar,4,false)
  }
  let old=base
  for(let j=0;j<7;j++){
   const p=[base[0]+.094*sin(j*.936+i*3),base[1]-.117*j,base[2]-.044*j]
   f.rod(old,p,.012,.012,C.honey,4,false)
   if(j%2)f.box(p[0],p[1],p[2],.131,.05,.031,col,0,0,sin(j*3)*.3,-2.41)
   old=p
  }
 }
 shade(x,z,.927)
}
function rack(ctx,b,point){
 if(!point)return
 if(b.id==='bike')wheels(ctx,b,point)
 else if(['sleeves','laundry','union','wool'].includes(b.id))shirtRail(ctx,b,point)
 else if(b.id==='kite')kites(ctx,b,point)
 else records(ctx,b,point,b.id!=='discs'&&b.id!=='fm')
}
export function commerce(ctx){
 const {w}=ctx
 const signs={bagel:34,butter:33,sleeves:37,discs:36,mugs:32,pub:35,market:39,nook:38,apples:39,spoon:32,maple:33}
 const merchandise=['bike','sleeves','union','fix','kite','discs','flock','prints','fm','nook','laundry','wool']
 patioTables(ctx)
 for(const b of w.buildings){
  if(b.id==='bagel'||b.id==='butter'){
   const sku=b.id==='bagel'?'bagel':'tart'
   const point=outFront(ctx,b,-1,3.441,1.45,.799,.423,'trolley')
   if(point)cart(ctx,b,point,sku)
  }else if(b.id==='market'){
   for(const d of [-1,1]){
    const point=outFront(ctx,b,d,5.186,2.921,1.061,.698,'market')
    if(point)cart(ctx,b,point,d===1?'bagel':'tart',d===1?1:0)
    const hot=outFront(ctx,b,d,8.141,2.736,1.061,.698,'market')
    if(hot)cart(ctx,b,hot,d===1?'coffee':'bagel',d===1?2:3)
   }
  }else if(merchandise.includes(b.id)){
    const point=outFront(ctx,b,-1,3.807,1.347,.71,.404,'stall')
    rack(ctx,b,point||outFront(ctx,b,1,4.462,1.305,.71,.407,'stall'))
  }
  if(signs[b.id]){
    const preferred=outFront(ctx,b,1,3.21,1.296,.474,.351,'board')
    board(ctx,preferred||outFront(ctx,b,-1,5.164,1.489,.464,.351,'board'),signs[b.id])
  }
 }
}

// A lived-in curb. Keep still poses on the sidewalk and off both the
// long bicycle line and the approach to a door. Emptier out of town.
const street=[
 ['bike','hands','mechanic','Ring your bell under those copper birds. The shop class rigged them up.'],
 ['sleeves','think','tailor','That sweater came in with an entire sandwich in the pocket.'],
 ['discs','read','collector','The flip side is eight minutes of a loon asking for an encore.'],
 ['bagel','sip','regular','Do half bagels count? I’m on my sixth half.'],
 ['butter','talk','baker','Raisins divide a room. We put them in precisely half the trays.'],
 ['kite','hands','maker','A reading week calendar makes an excellent kite. Hardly any ink.'],
 ['flock','photo','student','The red ones over there? Those are starlings dressed for homecoming.'],
 ['spoon','read','student','Good soup. I’m waiting on the rest of the alphabet.'],
 ['nook','read','bookseller','Two bookmarks in this one. Must’ve been a close race.'],
 ['laundry','phone','student','I got an extra sock. Someone out there is going to be thrilled.'],
 ['union','think','tailor','The sign said sustainable. I’ve had this jacket since kindergarten.'],
 ['gallery','photo','student','I draw this corner every day. It keeps changing on me.']
]
export function neighbours(ctx){
 for(const [id,pose,role,words] of street){
   const b=ctx.w.buildings.find(t=>t.id===id)
   if(!b)continue
   let point
   for(const side of [-1,1]){
    const local=[3.04,4.04,2.732,4.891,5.096]
    for(const u of local){
     for(const v of [1.796,1.119,2.065,2.631]){
       const [x,z]=ctx.w.offset(b,u*side,b.d*.5+v)
       if(!ctx.clear(x,z,.306,'',.746))continue
       point=[x,z,PI-b.rot+.278*side]
       break
     }
     if(point)break
    }
    if(point)break
   }
   if(!point)continue
   const [x,z,yaw]=point
   const n=ctx.bystander('shopper-'+id,x,z,yaw,pose,role,words,{home:id})
   if(n)ctx.claim(x,z,.452,'shopper')
 }
}
