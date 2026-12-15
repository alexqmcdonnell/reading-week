// Arc lamps, stamped crossarms and pennants. Jubilee's colonnade was
// electrified in 1911. Later streets use the shorter maintenance pattern.
import {mobile} from './mobile.js'
import {colours as C} from './workshop.js'
const {sin,cos,PI,hypot,atan2,abs,max,min,floor}=Math
const brass=C.brass,iron=C.iron,moss=0x26463e,ivory=0xffefce
function pennant(b,side,h,tile){
 const x=side*.521,s=side
 const top=h-.143,length=1.398,w=.739
 b.box(x,h-.047,0,1.106,.038,.052,brass)
 b.ball(s*1.077,h-.047,0,.057,.051,brass,6)
 for(const dx of [-.315,.316])b.post(x+dx,h-.169,0,.124,.012,.012,iron,5,false)
 const uv=u=>[.5-u,0]
 function q(u,v){return [x+u*w,top-v*length,.026*sin(11*u)+.051*v*sin(9*u+.16)]}
 // The lower hem hangs loose, with two tails. The fabric shader
 // displaces the hem while the suspension rod remains bolted down.
 for(let i=0;i<6;i++){
   const a=i/6-.5,k=(i+1)/6-.5
   const depth=u=>.811+.189*abs(u)*2
   const da=depth(a),db=depth(k)
   const mid=.596
   b.q(q(k,0),q(a,0),q(a,mid),q(k,mid),0xffffff,-2.54,tile,
     [uv(k),uv(a),[.5-a,mid],[.5-k,mid]])
   b.q(q(k,mid),q(a,mid),q(a,da),q(k,db),0xffffff,-2.54,tile,
     [[.5-k,mid],[.5-a,mid],[.5-a,da],[.5-k,db]])
 }
}
function makeLamp(ctx,x,z,yaw,type,tile,side,hero){
 const {m,f,j,w,lights,claim,shade,block}=ctx
 const y=w.height(x,z),campus=type==='college',festoon=type==='hill',high=campus||festoon
 const h=campus?5.23:festoon?5.026:type==='park'?3.45:4.17
 const colour=campus?0x143936:festoon?0x213534:iron
 const d=campus?.72:.60
 const X=side*d
 m.at(x,y,z,yaw,151,6.8,'Lamp')
 m.post(0,-.14,0,.756,.139,.092,colour,7)
 m.post(0,.538,0,h-.311,.076,.044,colour,6,false)
 m.beam([0,h,0],[X,h,0],.057,.078,colour)
 m.post(X,h-.175,0,.18,.026,.027,colour,5,false)
 m.turn(X,h-.61,0,[[.3,.266],[.41,.103],[.47,.026]],colour,7)
 m.post(X,h-.599,0,.288,.12,.189,ivory,7,true,1.16)
 m.post(X,h-.656,0,.09,.093,.159,colour,7)
 const [a,b]=m.world(X,0)
 const bulb={x:a,y:y+h-.436,z:b}
 lights.dot(a,bulb.y,b,2.23)
 lights.pool(a,w.height(a,b),b,6.79)
 shade(x,z,.63)
 claim(x,z,.29,'lamp')
 block(x,z,.093,y,h)
 if(high&&tile>=0){
   j.at(x,y,z,yaw,124,6.43,'Bellwether pennant')
   pennant(j,side,h-.91,tile)
 }
 if(!hero&&ctx.g.quality===0)return {x,y:y+h-.24,z,side,bulb,type}
 f.at(x,y,z,yaw,hero?76:51,6.4,'Lantern')
 f.turn(0,0,0,[[.018,.172],[.089,.166],[.111,.134],[.144,.142],[.226,.107]],colour,8)
 f.post(0,.594,0,.046,.111,.113,brass,7)
 f.post(0,.648,0,.128,.111,.072,colour,7)
 f.post(0,h+.184,0,.114,.061,.023,brass,7)
 f.ball(0,h+.30,0,.067,.083,brass,6)
 if(!high&&!hero&&ctx.g.quality<2)return {x,y:y+h-.24,z,side,bulb,type}
 for(const t of [h-.088,h-.402,h-.933])f.post(0,t,0,.038,.076,.071,brass,7)
 f.rod([0,h-.45,0],[X*.29,h-.195,0],.021,.018,colour,6,false)
 f.rod([X*.29,h-.195,0],[X*.83,h+.004,0],.02,.019,colour,6,false)
 f.post(X,h-.296,0,.038,.263,.262,brass,8)
 f.post(X,h-.682,0,.039,.071,.099,brass,6)
 for(let i=0;i<6;i++){
  const a=i*PI/3,c=cos(a),s=sin(a)
  f.rod([X+.118*c,h-.587,.118*s],[X+.195*c,h-.31,.195*s],.011,.013,colour,4,false)
 }
 if(hero&&campus){
   // The old charcoal regimental numbers were painted over in ’96.
   f.box(0,1.156,-.077,.128,.173,.032,C.brass)
   f.plate(0,1.156,-.096,.105,.154,11)
 }
 return {x,y:y+h-.24,z,side,bulb,type}
}
function string(ctx,p,q,offset=0,fanciful=false){
 const {m,j,lights}=ctx
 const dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz)
 if(len>29||len<3.2)return
 const n=max(5,floor(len/1.15))
 const centre=[(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2]
 const h=t=>p.y*(1-t)+q.y*t+offset-(fanciful?.41:.664)*sin(PI*t)
 const pt=t=>[p.x+dx*t-centre[0],h(t)-centre[1],p.z+dz*t-centre[2]]
 j.at(...centre,0,91,len*.5+1,'Festival string')
 for(let i=0;i<n;i++){
  const a=pt(i/n),b=pt((i+1)/n)
  j.beam(a,b,.017,.019,0x5b4b35)
  const [x,y,z]=pt((i+.5)/n)
  j.post(x,y-.099,z,.099,.017,.012,iron,4,false)
  const tint=fanciful&&i%3===1?0xff9958:i%5?0xffda91:0xffefca
  j.post(x,y-.198,z,.109,.043,.062,tint,6,true,1.28)
  lights.dot(centre[0]+x,centre[1]+y-.135,centre[2]+z,.873,i%4?0xffb048:0xffdea1)
  if(i%4===2){
    const a=centre[0]+x,b=centre[2]+z
    lights.pool(a,ctx.w.height(a,b)+.053,b,6.06)
  }
 }
}
function hill(ctx,index){
 const list=[]
 for(let n=0;n<=5;n++){
  const k=n-.5,mid=k*k*.65,z=54+k*15
  const row=[]
  for(const side of [-1,1]){
    const target=mid+side*5.37
    let point
    for(const delta of [0,.66,-.66,1.36,-1.49,1.95,-2.3,2.8,-3.4,4.1]){
      const x=target+delta*(1.3*k/15)
      if(ctx.clear(x,z+delta,.29,'',.63)){
        point=makeLamp(ctx,x,z+delta,PI+1.3*k/15,'hill',n%2?2:5,side,true)
        index.push(point)
        break
      }
    }
    row.push(point)
  }
  if(row[0]&&row[1]){
    string(ctx,row[0],row[1],.05,true)
    if(n===1||n===3)mobile(ctx,row[0],row[1],n)
  }
  if(n>0&&n<5){
    const prev=list.at(-1),a=n%2
    if(prev[a]&&row[1-a])string(ctx,prev[a],row[1-a])
  }
  list.push(row)
 }
}
export function lamps(ctx){
 const all=[]
 const {w,clear,R}=ctx
 hill(ctx,all)
 function place(x,z,yaw,type,tile,side=1,spacing=8,hero=false){
  // Preserve the view up the approach to the cycling club slate.
  if(x>32&&x<44&&z>116&&z<129)return
  if(!clear(x,z,.311,'',.65))return
  if(all.some(p=>(p.x-x)**2+(p.z-z)**2<spacing*spacing))return
  const near=w.height(x,z)
  if(abs(near-w.height(x+.61,z-.27))>.73)return
  const r=makeLamp(ctx,x,z,yaw,type,tile,side,hero)
  all.push(r);return r
 }
 for(const d of [-1,1]){
  const line=[]
  for(const [i,z] of [-14.9,-4.25,7.3,18.84,34.76].entries()){
    let p
    for(const dx of [0,.35,.8,1.21,1.73])for(const dz of [0,.57,-.64,1.25,-1.27]){
      if(!p)p=place(((i===3&&d===1?5.907:4.04)+dx)*d,z+dz,PI,'college',[3,1,2,0,4][i],d,5.6,true)
    }
    line.push(p)
  }
  for(const [i,z] of [-54,-36,-13,7,33].entries()){
    place(d*27,z,PI,'college',i%2?1:2,d,7,true)
  }
  const south=place(17*d,20.38,PI*.5,'college',1,d,5,true)
  const north=place(17*d,10.52,-PI*.5,'college',4,-d,5,true)
  if(south&&north)string(ctx,south,north,-.05)
 }
 // Sparse beyond the cloisters. The north woods have no electric
 // lighting. Use the lone lamp at trailheads as a landmark on the way home.
 let id=0
 for(const p of w.paths){
  if(p.entry||p.surface==='dirt'||p.id==='islandLoop'||p.id==='highStreet')continue
  const pts=p.points,asphalt=p.surface==='asphalt'
  let remaining=5+5*R()
  for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],[u,v]=pts[i],dx=u-x,dz=v-z,d=hypot(dx,dz)
    if(d<.1)continue
    for(;remaining<d;){
      const t=remaining/d
      const cx=x+dx*t,cz=z+dz*t
      const quiet=cz< -174||cx< -212&&cz>162||cx>251&&cz<191||cz>336
      const academic=abs(cx)<86&&cz<109
      const gap=quiet?118:academic?18.5:asphalt?36:28
      remaining+=gap*(.87+R()*.26)
      const s=++id%2===0?1:-1
      const yaw=atan2(dx,-dz)
      if(abs(cx)<18&&cz>40&&cz<129)continue
      if(quiet&&cz< -299)continue
      let result=false
      for(const side of [s,-s]){
        for(const a of [0,-1.25,1.25,-2.5,2.5]){
         const margin=(p.width*.5+.89)*side
         const px=cx+(dx*a-dz*margin)/d,pz=cz+(dz*a+dx*margin)/d
         if(!result)result=place(px,pz,yaw,academic?'college':quiet?'park':'street',
            [0,1,2,3,4,5,6,7][id%8],-side,academic?9:17)
        }
      }
    }
    remaining-=d
  }
 }
 return all
}
