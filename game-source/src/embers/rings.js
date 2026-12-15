// The old picnic circles are always there. Look for the one with
// the striped hamper and the four enamel cups set out for tonight.
import * as T from '../vendor/three.module.js'
import {model as shaped,group,cos,sin,tau,PI,maple} from '../fieldwork/art.js'
import {random} from '../actors/sculpt.js'

// Static pieces use colour and surface normals only. Drop the skin
// palette and texture coordinates made by the common sculpting tool.
export function trim(geo){
 for(const a of ['skinIndex','skinWeight','uv'])geo.deleteAttribute(a)
 return geo
}
export function model(parent,build,mat){
 const item=shaped(parent,build,mat)
 trim(item.geometry)
 return item
}

export const seasons={
 autumn:{name:'Pine Common fire',x:-75,z:-7,yaw:1.576,guest:[-70.3,-.53],open:18.47,close:24.81,
    clock:'6:30',flavour:'Apple crisp',berry:0xba3222,board:0x9e402e,pop:0xf6ad25,sweet:0xf1a03d,seed:81},
 winter:{name:'MacLeod fire',x:-299,z:-289,yaw:.537,guest:[-299,-280.75],open:17.21,close:23.71,
    clock:'5:15',flavour:'Peppermint',berry:0x53ac88,board:0x285462,pop:0x97dce5,sweet:0xf6e9df,seed:188},
 spring:{name:'Orchard fire',x:-219,z:198,yaw:1.97,guest:[-224,204.88],open:19.22,close:25.24,
    clock:'7:15',flavour:'Maple butter',berry:0xa24918,board:0x325e39,pop:0xfaa8a1,sweet:0xffbb53,seed:308},
 summer:{name:'Gull Club fire',x:248,z:445,yaw:3.719,guest:[244.47,440.15],open:20.21,close:26.02,
    clock:'8:15',flavour:'Wild blueberry',berry:0x495794,board:0x335e8b,pop:0xff8d5c,sweet:0x9b519b,seed:45}
}

export const coal=0x25181b,bark=0x653627,copper=0xc17238,cream=0xffebbb,paper=0xfff8e9,
 brass=0xffb64c,iron=0x2e3540,fir=0x183f3d,cedar=0x9c5636,wood=0xe9a560

// Right-handed ring space. +Z is always the log saved for the visitor.
export function picnic(g,mat){
 const w=g.world
 const shade=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 return Object.fromEntries(Object.entries(seasons).map(([key,s])=>{
   const {x,z,yaw}=s,y=w.height(x,z),c=cos(yaw),d=sin(yaw)
   function height(u,v){return w.height(x+c*u-d*v,z+d*u+c*v)-y}
   function point(u,h,v,out={}){
     out.x=x+c*u-d*v;out.y=y+h;out.z=z+d*u+c*v
     return out
   }
   const logs=[
    [0,1.72,1.234],[-.866,1.81,1.24],
    ...{
      autumn:[[2.875,1.773,1.884],[1.348,1.962,1.872],[-1.94,1.935,1.514]],
      winter:[[2.997,1.811,1.942],[1.537,2.114,2.042],[-1.947,1.843,1.408]],
      spring:[[2.852,1.803,1.842],[1.139,1.927,1.812],[-2.012,1.972,1.678]],
      summer:[[2.836,1.842,1.942],[1.39,1.925,1.819],[-2.002,1.918,1.702]]
    }[key]
   ].map(([a,r,len])=>{
     const u=-sin(a)*r,v=cos(a)*r,h=height(u,v),q=point(u,h,v)
     return {a,r,u,v,h,len,yaw:a+yaw,...q}
   })
   const id='embers-'+key
   const site={...s,id,y,key,c,d,logs,height,point}
   const base=site.base=group(g.scene,x,y,z)
   base.rotation.y=-yaw;base.visible=false;base.name=s.name
   // Logs remain low enough to hop. Protect the ember bed itself.
   w.disc(x,z,.57,y-.164,y+.55,'campfire')
   for(const l of logs)w.box(l.x,l.z,l.len*.912,.317,-l.yaw,l.y-.119,l.y+.391,'fire-log')
   function place(show,awake){
     base.visible=show
     if(!show)return
     if(!site.ring){
       site.ring=model(base,m=>circle(m,site),mat)
       shadow(site,shade)
     }
     const fresh=g.profile.notes.embers?.recipes?.[key]||0
     if(fresh!==site.kept)inlay(site,fresh)
     if(awake)site.food??=model(base,m=>kitchen(m,site),mat)
     if(site.food)site.food.visible=awake
   }
   site.place=place
   return [key,site]
 }))
}

function circle(m,s){
 const r=random(s.seed)
 // A patina of ash within glacial cobbles in different local stone.
 const stone={autumn:[0x806560,0x82777a,0x585960],summer:[0x9c8178,0xb49580,0x767984],
    spring:[0x887d70,0x66565b,0x89897c],winter:[0x636877,0x707680,0x4d5364]}[s.key]
 m.section(0,0,0,coal,[[.014,.721],[.06,.593],[.064,.382],[.06,0]],19)
 for(let i=0;i<14;i++){
   const a=tau*i/14,d=.591+r()*.041
   const x=cos(a)*d,z=sin(a)*d,y=s.height(x,z),k=.7+r()*.55
   m.at(x,y,z,[.16*(r()-.5),-a,.31*(r()-.5)],()=>{
     m.section(0,0,0,stone[i%3],[
       [-.052,.127,.141,0,0,.63],[.044,.153,.169],[.147*k,.108,.139,.018,.016],[.208*k,.058,.091,.029,.019],[.222*k,0,0,.02,.019]],6,2.84)
     if(!(i%4))m.rod([-.021,.223*k,-.031],[.045,.215*k,.094],.009,0xd4c5aa,3)
   })
 }
 for(let i=0;i<7;i++){
   const a=i*2.396,b=.286+r()*.113,h=sin(i*2)*.08
   m.rod([cos(a)*b,.127,sin(a)*b],[cos(a+2.83)*.282,.275+h,sin(a+2.83)*.282],.069,
        [0x492520,0x442b28,0x312224][i%3],7,.052,true)
 }
 for(const [j,l] of s.logs.entries())m.at(l.u,l.h,l.v,[0,-l.a,0],()=>{
   // A split trunk. Saw rings, support chocks, a lightning scar and a
   // striped wool blanket make even a cold circle a place to come back to.
   const h=l.len*.5,k=j===1||j===2
   const timber=s.key==='winter'?0xaa9989:s.key==='summer'?0x95745d:s.key==='spring'?0x833c32:[bark,cedar,0x6f402a,bark,0x8f452c][j]
   for(const side of [-1,1]){
     const a=side*(h-.232)
     m.rod([a,-.067,0],[a,.271,0],.145,bark,6,.137)
     m.rod([h*side,.28,0],[(h+.009)*side,.28,0],.164,wood,10,.163,true)
     m.rod([(h+.008)*side,.28,0],[(h+.015)*side,.28,0],.079,copper,8,.075,true)
   }
   m.rod([-h,.258,0],[h,.258,0],.195,timber,9,.194)
   m.block(0,.427,0,l.len+.018,.043,.302,wood,.012,8)
   for(let i=0;i<5;i++){
     const x=(h*1.3)*(r()-.73),z=i%2?.185:-.183
     m.rod([x,.28+i*.012,z],[x+.122+r()*.157,.28+i*.009,z],.012,i%3?copper:coal,4)
   }
   if(s.key==='winter'){
     for(let i=0;i<4;i++){
       const x=(r()-.536)*l.len
       m.rod([x,.247,.195],[x+.066,.239,.195],.014,coal,4,.006)
     }
   }
   if(k||j===0){
     const x=(j===2?.56:1)*-.29*l.len
     m.block(x,.453,0,.376,.019,.361,s.board,.008,8)
     m.block(x,.338,.184,.378,.234,.027,s.board,.009,8)
     for(const [i,col] of [cream,s.pop].entries()){
       m.rod([x-.18,.263+.05*i,.202],[x+.18,.263+.05*i,.202],.0125,col,4)
       m.rod([x-.14+i*.061,.465,-.16],[x-.14+i*.061,.465,.154],.011,col,4)
     }
   }
 })
 // An empty wing recess on the visitor's seat. The Warm Seats crew
 // inlay it with local enamel after the first biscuit you share here.
 const l0=s.logs[0]
 m.at(.244,l0.h+.272,l0.v+.194,[0,0,0],()=>{
   s.wingStart=m.v.length/3
   for(const side of [-1,1])m.at(side*.044,0,0,[0,0,.481*side],()=>{
     m.oval(0,.033,0,.054,.032,.008,bark,7,3)
     m.oval(0,-.026,.002,.037,.028,.007,bark,6,3)
   })
   s.bodyStart=m.v.length/3
   m.rod([0,-.048,.011],[0,.044,.011],.012,copper,6)
   for(const side of [-1,1]){
     m.rod([0,.018,.012],[side*.023,.052,.012],.005,copper,5)
     m.oval(.032*side,.037,.008,.011,.011,.006,wood,6,3)
   }
   s.bodyEnd=m.v.length/3
 })
 // A few pieces of kindling behind the cooler.
 const l=s.logs[4]
 m.at(l.u,l.h,l.v,[0,-l.a,0],()=>{
   for(let i=0;i<6;i++){
     const z=.35+.184*(i%3)+.035*r(),h=.061+.151*(i/3|0)
     const x=.219+.067*r()
     m.rod([-.44,h,z],[x,h,z],.089,cedar,6)
     m.rod([x,h,z],[x+.003,h,z],.082,wood,6,.082,true)
   }
 })
}

export function cup(m,x,y,z,col,hot=false){
 m.section(x,y,z,col,[[0,0],[0,.063],[.12,.067],[.123,.057],[.116,0]],10)
 m.section(x,y,z,cream,[[.11,.067],[.122,.07],[.129,.062],[.122,.059]],11)
 m.section(x,y,z,hot?0x45201f:iron,[[.124,.058],[.123,0]],10)
 m.at(x+.07,y+.069,z,[0,PI*.5,0],()=>m.ring(0,0,0,.039,.01,col,9,5))
}
function kitchen(m,s){
 const l=s.logs[4],x=.25
 trimmings(m,s)
 m.at(l.u,l.h+.45,l.v,[0,-l.a,0],()=>{
   m.block(x,.182,0,.628,.357,.383,s.board,.044,10)
   m.block(x,.346,0,.657,.098,.404,cream,.031,10)
   m.block(x,.313,-.206,.11,.076,.021,iron,.007,6)
   for(const f of [-1,1]){
     m.rod([x+.33*f,.212,0],[x+.33*f,.519,0],.02,iron)
     m.rod([x+.333*f,.157,-.061],[x+.342*f,.157,.063],.021,brass)
   }
   m.rod([x-.337,.524,0],[x+.337,.524,0],.025,iron)
   m.rod([x-.106,.524,0],[x+.106,.524,0],.036,cedar,6)
   m.block(-.399,.031,.01,.562,.048,.294,cream,.019,10)
   // Tomorrow's hand-me-down. A little enamelled moth on the cooler.
   for(const side of [-1,1])m.at(x+.059*side,.164,-.198,[0,0,.59*side],()=>{
     m.oval(0,0,0,.077,.041,.012,s.pop,6,3)
     m.oval(.016*side,.012,-.014,.023,.022,.006,cream,6,3)
   })
   m.rod([x,.098,-.213],[x,.202,-.213],.013,cream)
   cup(m,-.557,.053,-.03,fir,true);cup(m,-.338,.053,-.03,s.pop,true)
   // Every seat gets a skewer. The far one has someone's lucky red grip.
   for(let i=0;i<3;i++){
     const u=.218-.026*i
     m.rod([x-.43,.405,u-.05],[x+.296,.422,u-.14+i*.011],.007,cream,5)
     m.rod([x-.411,.405,u-.052],[x-.252,.413,u-.069],.019,i!==2?s.pop:0xb4352f)
   }
 })
 const q=s.logs[2]
 m.at(q.u,q.h+.45,q.v,[0,-q.a,0],()=>{
   cup(m,.63,.01,.028,0xcc3c28,true)
   m.section(-.712,0,-.037,fir,[[0,.086],[.283,.08],[.32,.051],[.36,.05],[.36,0]],9)
   m.section(-.712,0,-.037,brass,[[.32,.054],[.373,.055],[.373,0]],9)
   m.section(-.712,0,-.037,cream,[[.081,.086],[.131,.085]],9)
 })
 const a=s.logs[3]
 m.at(a.u,a.h+.45,a.v,[0,-a.a,0],()=>{
   cup(m,-.752,.017,.019,s.pop,true)
   m.block(.64,.032,0,.46,.039,.246,cream,.014,8)
   for(let i=0;i<6;i++){
     const x=.507+i%3*.118,y=.078+(i/3|0)*.071
     m.section(x,y,0,paper,[[-.045,.033],[-.036,.051],[.033,.052],[.051,.044],[.051,0]],7)
   }
 })
 // A harvest basket, an insulated kettle, a maple spile bucket or
 // a tiny blue punnet. Read the evening's biscuit in the picnic itself.
 const u=l.u+.516,v=l.v+.547
 m.at(u,s.height(u,v),v,[0,-l.a-.36,0],()=>{
   if(s.key==='winter'){
     m.section(0,0,0,s.board,[[0,.174],[.071,.226],[.201,.202],[.286,.151],[.297,0]],9)
     m.rod([0,.279,0],[0,.338,0],.049,brass,7,.057,true)
     m.ring(0,.226,0,.208,.016,iron,12,4,PI*1.5,PI)
     m.rod([.115,.125,0],[.31,.317,0],.067,s.board,7,.048)
     m.rod([.309,.316,0],[.317,.323,0],.053,cream,7,.051,true)
   }else if(s.key==='spring'){
     m.section(0,0,0,0x6f8584,[[0,.155],[.313,.211],[.334,.22],[.321,.195],[.315,0]],9)
     m.section(0,0,0,s.berry,[[.319,.195],[.317,0]],9)
     m.ring(0,.322,0,.214,.012,iron,12,4,PI*1.5,PI)
     m.rod([.043,.193,0],[.169,.537,0],.026,wood)
     m.oval(.179,.557,0,.052,.087,.02,wood,6,4)
   }else{
     m.block(0,.115,0,.48,.22,.321,s.key==='autumn'?cedar:s.board,.021,9)
     m.block(0,.213,0,.503,.052,.343,s.pop,.012,9)
     for(let i=0;i<10;i++){
       const d=s.key==='autumn'?.089:.053
       const x=(i%4-1.5)*.101,y=.248+.052*(i/8|0),z=sin(i*1.5)*.093
       m.oval(x,y,z,d,d*.915,d,s.berry,6,3)
       if(s.key==='autumn')m.rod([x,y+.045,z],[x+.013,y+.109,z],.009,bark,4)
     }
   }
 })
}

function inlay(s,fresh){
 const layer=s.ring.geometry.attributes.color
 const wing=new T.Color(!fresh?0x482522:fresh===2?0xffaa24:s.pop)
 const eye=new T.Color(!fresh?0x895232:fresh===2?0xfff5b8:cream)
 for(let i=s.wingStart;i<s.bodyEnd;i++){
   const c=i<s.bodyStart?wing:eye
   layer.setXYZ(i,c.r,c.g,c.b)
 }
 layer.needsUpdate=true
 s.kept=fresh
}

function shadow(s,material){
 // Soft contact beneath the stones, split seats and stacked wood.
 // Follow the beach slope rather than flattening a lawn to fit.
 const pos=[],col=[],idx=[]
 for(const l of s.logs.concat({a:0,u:0,v:0,h:0,len:0})){
   const r=l.len?l.len*.5+.19:1.095,d=l.len?.612:1.021
   const n=14,start=pos.length/3
   for(let i=0;i<3;i++){
     for(let j=0;j<n;j++){
       const a=j/n*tau
       const x=r*[.086,.681,1][i]*cos(a)
       const z=d*[.086,.333,1][i]*sin(a)
       const u=l.u+x*cos(l.a)-z*sin(l.a)
       const v=l.v+x*sin(l.a)+z*cos(l.a)
       pos.push(u,s.height(u,v)+.018,v)
       col.push(.014,.005,.018,[.63,.447,0][i])
       const a0=start+i*n+j,b0=start+i*n+(j+1)%n
       if(i)idx.push(a0-n,b0-n,a0,a0,b0-n,b0)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,4))
 geo.setIndex(idx)
 const mat=new T.Mesh(geo,material)
 s.base.add(mat)
 mat.name='Heat on the wood'
}

// The club changes its habits to fit the outing. Everything packs away
// on the same trip as the mugs, except the leaves under the apple crate.
function trimmings(m,s){
 const r=random(s.seed*173)
 const local=(u,v,a,fn)=>m.at(u,s.height(u,v)+.02,v,[0,a,0],fn)
 if(s.key==='autumn'){
   for(let i=0;i<9;i++){
     const a=r()*tau,d=2.13+r()*.527
     local(d*sin(a),d*cos(a),r()*tau,()=>{
       const size=.074+.113*r(),col=[0xdc5d20,0xe2962d,0xb34025][i%3]
       const base=m.v.length/3
       m.pt(0,.017,0,0,1,0,col,.76)
       for(const [x,z] of maple)m.pt(size*x,.006,size*z,0,1,0,col)
       for(let j=0;j<maple.length-1;j++)m.index.push(base,base+1+j,base+2+j)
     })
   }
   local(-1.527,-.967,-.413,()=>{
     // A pile of borrowed books tied in an old belt.
     for(let i=0;i<3;i++)m.at(0,.054+i*.091,0,[0,.071*i,0],()=>{
       const col=[fir,cedar,iron][i]
       m.block(0,0,0,.462,.089,.338,col,.007,6)
       m.block(0,0,.014,.449,.067,.325,cream,.004,6)
     })
     m.block(0,.144,0,.061,.293,.383,bark,.013,6)
     m.block(0,.291,.042,.067,.018,.091,brass,.004,6)
     m.rod([-.153,.298,-.131],[-.107,.293,.167],.011,brass,5)
   })
 }else if(s.key==='winter'){
   local(-1.367,-.83,.364,()=>{
     // Loan skates drying by the coals. One laced. One in a hurry.
     for(const side of [-1,1])m.at(.139*side,0,0,[0,-.517*side,0],()=>{
       for(const z of [-.116,.121])m.rod([0,.008,z],[0,.097,z],.014,cream,5)
       m.pipe([[0,.036,-.193],[0,.014,-.128],[0,.014,.143],[0,.039,.187]],.012,0xadb7c3,5)
       m.block(0,.112,0,.156,.102,.368,iron,.037,8)
       m.block(0,.182,-.076,.158,.218,.194,iron,.037,8)
       m.block(0,.269,-.075,.162,.037,.202,0x9d2438,.013,7)
       for(let i=0;i<(side===1?5:3);i++){
         const x=i%2===0?-.051:.051
         m.rod([x,.136+.021*i,.051],[-x,.157+.021*i,.033],.008,cream,4)
       }
       if(side<0)m.pipe([[-.042,.221,.047],[-.125,.113,.058],[-.184,.022,.082]],.006,cream,4)
     })
   })
 }else if(s.key==='spring'){
   const x=-1.71,z=-.964
   local(x,z,-.323,()=>{
     // Last sap in a maple round. Someone made a vase out of the tin.
     m.section(0,0,0,cedar,[[-.083,.289],[.097,.248],[.416,.226],[.449,.19],[.45,0]],8)
     m.section(0,0,0,wood,[[.445,.201],[.456,.195],[.456,0]],9)
     m.rod([0,.285,.192],[0,.224,.346],.026,iron,6)
     m.section(.04,.459,0,0xa1bcc7,[[0,.072],[.169,.078],[.187,.062],[.181,0]],10)
     for(let j=0;j<6;j++){
       const p=[sin(j*2.42)*.172,.718+.127*r(),cos(j*2.42)*.114]
       m.rod([0,.604,0],p,.007,fir,5)
       m.oval(...p,.052,.038,.042,j%3?s.pop:paper,7,3)
     }
   })
 }else{
   local(-1.511,-1.163,.486,()=>{
     // A rolled beach towel, a pair of yellow fins and a diving mask.
     for(const side of [-1,1])m.at(.124*side,0,0,[0,side*.207,0],()=>{
       m.block(0,.012,0,.221,.035,.438,brass,.014,7)
       m.block(0,.031,-.231,.141,.071,.245,fir,.024,7)
       m.rod([0,.032,-.123],[0,.033,.202],.021,0xdf6924,5,.008)
     })
     m.rod([-.316,.134,-.018],[.281,.134,-.018],.11,s.board,8,.111,true)
     for(const n of [-1,1])m.rod([n*.212,.134,-.018],[n*.237,.134,-.018],.112,paper,8)
     m.block(0,.269,-.017,.236,.098,.112,iron,.028,7)
     for(const n of [-1,1])m.oval(n*.051,.27,.031,.046,.036,.021,0x41b6d2,8,4)
   })
 }
}
