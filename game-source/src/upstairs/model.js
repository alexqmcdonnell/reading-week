// Wren's illustrator carved courses of linoleum around the survey of
// the real shore. Every little copper peak is registered to the campus,
// including the seven timber piers. The brass chart flag uses the live map.
import {oak,pine,walnut,ink,port,spruce,cream,paper,copper,brass,honey,WOOD,FLATINK,tau} from '../rooms/studio.js'
import {rng,polar} from '../shore.js'
const {sin,round,ceil,max,min,hypot,atan2,floor}=Math
export const ratio=.00310
const pins=['climber','lighthouse','shelter','field','pier','corral','reef']
export function points(w){
 return pins.map(id=>w.byId.get(id)).sort((p,q)=>atan2(p.z,p.x)-atan2(q.z,q.x)).map(b=>({x:b.x*ratio,z:b.z*ratio,name:b.name}))
}
const height=h=>1.066+max(0,h)*.00183
const shades=[0xe3bd79,0xf7dc99,0xacc06e,0xa2b868,0x87aa64,0x8aa569,0x7f995c,0x70975e,0x6b9162,0x8e9f76,0xabb189]
// Trim each little slab at the actual shoreline. A fan drawn from
// the campus clock would bridge the hooked points and swallow bays.
function cast(s,w){
 const d=25,N=57,mid=28,relief=[]
 const colour=h=>shades[max(0,min(shades.length-1,floor(h*.162)+2))]
 function node(x,z){
   const r=w.shore(x,z),h=r<0?0:w.height(x,z)
   return [x*ratio,height(h),z*ratio,r]
 }
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)relief.push(node((j-mid)*d,(i-mid)*d))
 function clip(a,b,c){
   const order=[a,b,c],face=[]
   for(let k=0;k<3;k++){
     const v=order[k],u=order[(k+1)%3]
     if(v[3]>0)face.push(v)
     if((v[3]>0)===(u[3]>0))continue
     const t=v[3]/(v[3]-u[3])
     face.push([v[0]+(u[0]-v[0])*t,1.06,v[2]+(u[2]-v[2])*t,0])
   }
   if(face.length<3)return
   s.q(face[0],face[1],face[2],face[3],0xf2cd87,FLATINK,null,.136)
   for(let k=0;k<face.length;k++){
     const u=face[k],v=face[(k+1)%face.length]
     if(!u[3]&&!v[3])s.q(u,[u[0],1.035,u[2]],[v[0],1.035,v[2]],v,0xaa8447,WOOD)
   }
 }
 for(let i=0;i<N-1;i++)for(let j=0;j<N-1;j++){
   const t=i*N+j,a=relief[t],b=relief[t+N],c=relief[t+N+1],r=relief[t+1]
   const edge=min(a[3],b[3],c[3],r[3])
   if(edge<=0){
     if(max(a[3],b[3],c[3],r[3])>0){clip(a,b,c);clip(a,c,r)}
   }else s.q(a,b,c,r,edge<8?0xced17e:colour(((a[1]+b[1]+c[1]+r[1])*.25-1.066)/.00183),FLATINK,null,.136)
 }
 s.room.relief=(x,z)=>{
   const u=x/d+mid,v=z/d+mid,j=floor(u),i=floor(v),t=i*N+j,p=u-j,q=v-i
   if(j<0||i<0||j>=N-1||i>=N-1)return 1.06
   const a=relief[t][1],b=relief[t+N][1],c=relief[t+N+1][1],r=relief[t+1][1]
   return q>p?a+(b-a)*q+(c-b)*p:a+(r-a)*p+(c-r)*q
 }
}
function islandModel(s){
 const w=s.room.plan.g.world,R=2.486
 s.spot(0,0,3.791,3.791,.477)
 s.turn(0,.035,0,2.003,2.122,.116,32,walnut,WOOD)
 s.turn(0,.148,0,1.761,1.297,.606,18,spruce,WOOD)
 s.turn(0,.746,0,2.161,R,.151,32,oak,WOOD)
 s.turn(0,.891,0,R,R,.132,48,brass)
 s.turn(0,.998,0,R-.039,R-.039,.042,48,0x397e94,FLATINK,0,true,.196)
 for(let i=0;i<64;i++){
   const a=i*tau/64
   s.at(0,0,a,()=>{
     s.box(0,1.058,2.416,.011,.022,i%4?.047:.087,i%4?cream:honey,FLATINK,'t')
   })
 }
 cast(s,w)
 // Traces of waves on the water. An extra yellow plank in the shipyard.
 for(let j=0;j<71;j++){
   const [x,z]=polar(.492*j,-34-j%5*32)
   if(hypot(x,z)*ratio>2.363||w.shore(x,z)>-9)continue
   const width=.048+(j%4)*.023
   s.box(x*ratio,1.054,z*ratio,width,.012,.009,j%2?cream:0x73beba,FLATINK,'t')
 }
 for(const d of w.decks){
   s.box(d.x*ratio,1.068,d.z*ratio,d.w*ratio,.028,d.d*ratio,pine,WOOD,'frblt')
   s.box(d.x*ratio,1.083,(d.z+d.d/2-4)*ratio,d.w*ratio+.018,.016,.021,honey,FLATINK,'t')
 }
 s.dust(0,1.712,0,4.816,.949,4.802,28)
}
function routes(s){
 const w=s.room.plan.g.world,top=s.room.relief
 // Project the actual network onto the simplified little contours.
 for(const p of w.segments){
   if(p.entry)continue
   const d=hypot(p.u,p.v)
   if(d<.2)continue
   const k=ratio*max(1.62,p.half)*1.27/d,dx=p.v*k,dz=-p.u*k
   const c=p.type==='asphalt'?0xe5a071:p.type==='dirt'?0xc99e68:0xffdb98
   const n=ceil(d/13)
   let A,B
   for(let i=0;i<=n;i++){
     const x=p.x+p.u*i/n,z=p.z+p.v*i/n,h=top(x,z)+.0097
     const C=[x*ratio+dx,h,z*ratio+dz],D=[x*ratio-dx,h,z*ratio-dz]
     if(i)s.q(A,B,D,C,c,FLATINK,null,.198)
     A=C;B=D
   }
 }
 const R=rng('Light table')
 for(let j=0;j<156;j++){
   const [x,z]=polar(R()*tau,15+R()*235)
   if(w.shore(x,z)<6||w.path(x,z)<11||w.indoor(x,z))continue
   const r=.016+.017*R(),H=.049+R()*.091,y=top(x,z)
   s.turn(x*ratio,y-.006,z*ratio,r,.0001,H,5,j%3?0x245543:0x9b5533,FLATINK,0,false,.18)
 }
 s.room.relief=null
}
function blocks(s){
 const g=s.room.plan.g,w=g.world,baseX=s.x,baseZ=s.z,cs=s.c,sn=s.s
 for(const b of w.buildings){
   const {x,z,y,id}=b,wide=max(.037,b.w*ratio),deep=max(.036,b.d*ratio)
   const foot=height(y),h=.018+b.levels*.01
   s.at(x*ratio,z*ratio,b.rot,()=>{
     const high=foot+h
     if(id==='lighthouse'){
       s.turn(0,foot-.036,0,.034,.027,.217,7,cream,FLATINK,0,true,.219)
       s.turn(0,foot+.086,0,.033,.033,.038,7,port)
       s.turn(0,foot+.185,0,.043,.041,.041,8,honey,FLATINK,0,true,1)
       s.turn(0,foot+.227,0,.051,0,.041,8,port)
       return
     }
     // The houses are tiny pieces of stained wood. Roof pitches, dormers
     // and skylights still read when the plane banks past the model quad.
     s.box(0,high-.056,0,wide,.115,deep,cream,FLATINK,'frbl',.167)
     const A=wide*.509,D=deep*.552,H=high+.028
     const shade=id==='bell'?0x475e6c:id==='archives'?0x3b8876:b.colour||port
     for(const k of [-1,1]){
       const l=[-k*A,high,k*D],r=[k*A,high,k*D]
       s.q(l,r,[k*A,H,0],[-k*A,H,0],shade,FLATINK,null,.204)
       s.q(r,[k*A,high,-k*D],[k*A,H,0],null,pine,FLATINK,null,.153)
     }
     if(id==='bell'){
       s.box(0,high+.063,.021,.047,.127,.046,cream,FLATINK,'fbrl',.26)
       s.turn(0,high+.125,.021,.038,.006,.073,4,shade,FLATINK,Math.PI*.25)
       s.round(0,high+.085,.046,.016,0,ink,8)
     }
     if(['archives','stage','arena','till','fm'].includes(id))s.box(0,high-.007,D,.061,.025,.022,brass)
     if(id==='stars')s.oval(0,H,0,.046,.051,.042,steel,7)
   })
 }
 for(const p of points(w)){
   s.turn(p.x,1.045,p.z,.016,.012,.346,7,walnut)
   s.oval(p.x,1.396,p.z,.057,.049,.057,port,7,.42)
 }
 // A map pin is also a tiny flag on the real model.
 s.moving(0,1.307,0,(m,t,a)=>{
   const q=g.nav
   m.visible=!!q&&hypot(q.x,q.z)<750&&g.activity?.station?.kind!=='atlas'
   if(!m.visible)return
   m.position.x=baseX+ratio*(cs*q.x+sn*q.z)
   m.position.z=baseZ+ratio*(cs*q.z-sn*q.x)
   m.position.y=height(w.height(q.x,q.z))
   m.rotation.y=a+.157*sin(t*3.48)
 },m=>{
   m.turn(0,0,0,.012,.011,.452,7,copper)
   m.box(.114,.368,0,.217,.134,.008,port,FLATINK,'fb')
   m.round(.107,.367,.011,.044,0,paper,8)
   m.oval(0,.453,0,.023,.023,.023,brass,7)
 })
}
const steel=0x83a4ac
export const modelArt={islandModel,routes,blocks}
