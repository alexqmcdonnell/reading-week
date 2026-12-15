// Bellwether diving society. The milk churn is from the dairy, the face
// plate is an old ferry porthole, and the lamp came off a snowplough.
// There is still a little brass knob to set the time of day.
import * as T from '../vendor/three.module.js'
import {Sculpt,tint,cos,sin,PI,tau,vec} from './sculpt.js'
const gilt=0xf4b24d,edge=0xffde86,aged=0x965221,copper=0xd66e33,burnished=0xaf4427,
 wine=0x752f21,rust=0x512923,seal=0x163438,deep=0x0c262b,black=0x11202c,
 spruce=0x15615f,kelp=0x259688,cream=0xffedbe,pale=0xc6e1cf,honey=0xffa52b,
 crimson=0xe54627,white=0xfff7e9,leather=0x572a1e
export const lensY=.428,lensZ=-.307,visorY=.147
const half=PI*.5
function solid(a){
 const g=a.finish()
 for(const id of ['skinWeight','skinIndex','uv'])g.deleteAttribute(id)
 return g
}
function turned(a,x,y,z,r,q,w,c,n=14){
 a.rod([x,y,z],[x,y,z+w],r,c,n,q,true)
}
function ring(a,x,y,z,r,d,c,n=28,t=0,span=tau,m=6){
 a.at(x,y,z,[0,half,0],()=>a.ring(0,0,0,r,d,c,n,m,t,span))
}
function coin(a,x,y,z,r,c,n=16){turned(a,x,y,z,r,r,.008,c,n)}
function badge(a,x,y,z){
 // Loon on a gold disc, as on the student's varsity jacket.
 coin(a,x,y,z,.068,black,22)
 coin(a,x,y,z+.006,.059,edge,22)
 coin(a,x,y,z+.013,.053,spruce,22)
 coin(a,x-.011,y+.014,z+.02,.024,honey,16)
 a.oval(x-.004,y-.009,z+.03,.037,.012,.004,black,15,6)
 a.oval(x+.016,y+.012,z+.031,.012,.012,.005,black,9,5)
 a.rod([x+.016,y-.011,z+.03],[x+.016,y+.016,z+.03],.009,black,7)
 a.rod([x+.023,y+.012,z+.033],[x+.044,y+.009,z+.033],.005,cream,4,.0002)
 coin(a,x+.018,y+.016,z+.033,.0028,crimson,7)
 for(let j=0;j<4;j++)coin(a,x-.024+j*.008,y-.007,z+.033,.0021,cream,6)
 for(let j=0;j<2;j++){
   const off=.029-.007*j
   a.rod([x-off,y-.024-.008*j,z+.028],[x+off,y-.024-.008*j,z+.028],.0017,cream,4)
 }
}
function handle(a,s){
 // Two little brackets grip each side of the hatch.
 const x=s*.235,y=visorY
 a.block(x,y,-.247,.052,.091,.058,rust,.012,8)
 a.block(x,y,-.263,.044,.079,.058,copper,.012,8)
 if(s>0){
   a.rod([x,y-.069,-.274],[x,y+.069,-.274],.013,deep,10)
   for(let i=-1;i<=1;i++)a.rod([x,y-.019+.043*i,-.274],[x,y+.019+.043*i,-.274],.023,i?aged:gilt,10,.022,true)
 }else{
   for(const k of [-1,1])a.block(x-.014,y+.032*k,-.254,.093,.023,.033,gilt,.006,8)
   a.pipe([[x-.041,y-.036,-.245],[x-.055,y-.034,-.275],[x-.059,y,-.284],[x-.055,y+.034,-.275],[x-.041,y+.036,-.245]],.009,edge,8)
 }
}
function ear(a,s){
 a.at(.241*s,visorY+.013,.052,[0,half*s,0],()=>{
   turned(a,0,0,0,.135,.129,.037,aged,24)
   ring(a,0,0,.036,.121,.014,gilt,22)
   turned(a,0,0,.037,.115,.105,.025,copper,22)
   ring(a,0,0,.066,.096,.007,rust,22)
   coin(a,0,0,.064,.092,deep,22)
   ring(a,0,0,.072,.089,.005,edge,22)
   for(let j=-2;j<3;j++){
     const y=.029*j,w=Math.sqrt(.087*.087-y*y)
     a.rod([-w,y,.074],[w,y,.074],.006,brassTint(j),6)
   }
   for(const j of [-1,1])a.rod([j*.037,-.079,.081],[j*.037,.079,.081],.005,gilt,7)
   for(let i=0;i<8;i++){
     const t=i*tau/8
     coin(a,.109*sin(t),.109*cos(t),.056,.006,gilt,6)
   }
   a.block(0,-.144,.026,.066,.103,.069,kelp,.019,10)
   a.block(0,-.173,.026,.081,.014,.084,edge,.009,10)
   coin(a,0,-.144,.056,.013,black,10)
 })
}
function brassTint(j){return j===0?edge:j>0?gilt:aged}
function headlamp(a){
 a.block(0,.393,-.181,.116,.108,.099,seal,.021)
 a.block(0,.387,-.188,.156,.041,.117,aged,.011)
 a.rod([-.095,.401,-.181],[.095,.401,-.181],.018,gilt,9,.018,true)
 for(const s of [-1,1]){
   a.block(s*.077,.407,-.186,.017,.084,.096,gilt,.008)
   a.rod([s*.065,.423,-.181],[s*.09,.423,-.181],.021,black,6,.021,true)
 }
 const y=lensY
 turned(a,0,y,-.28,.071,.061,.139,seal,22)
 turned(a,0,y,-.174,.067,.064,.036,copper,22)
 for(let i=0;i<5;i++)ring(a,0,y,-.229+.012*i,.065,.004,i===2?gilt:kelp,20)
 ring(a,0,y,-.275,.07,.009,deep)
 turned(a,0,y,-.3,.072,.074,.025,gilt,24)
 ring(a,0,y,-.301,.065,.007,edge)
 coin(a,0,y,-.302,.063,seal,22)
}
function gauge(a){
 const x=0,y=.22,z=.303
 turned(a,x,y,z-.039,.115,.115,.036,rust,22)
 turned(a,x,y,z-.017,.113,.101,.034,gilt,25)
 ring(a,x,y,z+.018,.099,.011,aged)
 ring(a,x,y,z+.023,.094,.006,edge)
 coin(a,x,y,z+.015,.094,seal,26)
 coin(a,x,y,z+.019,.084,cream,26)
 for(let i=-10;i<=10;i++){
   const t=i*.226,u=sin(t),v=cos(t),r=i%5?.068:.057
   a.rod([u*r,y+v*r,z+.028],[u*.079,y+v*.079,z+.028],.0026,i>6?burnished:deep,4,.002)
 }
 for(const s of [-1,1])coin(a,s*.052,y-.028,z+.027,.004,aged,8)
 // Three waves at this end of the scale, no oxygen or survival meter.
 for(let j=1;j<=3;j++){
   const v=y-.021-j*.008
   a.pipe([[-.029,v,z+.027],[-.015,v+.004,z+.027],[0,v,z+.027],[.014,v+.004,z+.027],[.027,v,z+.027]],.002,kelp,5)
 }
}
export const dialCentre=[0,.22,.337]
export function pointer(){
 const a=new Sculpt()
 a.rod([0,-.027,0],[0,.06,0],.006,crimson,6,.001)
 coin(a,0,0,.003,.011,seal,9)
 return solid(a)
}
function casing(a){
 const rows=[[-.251,.207,.204,0,0,.69],[-.243,.224,.23,0,0,.74],
    [-.201,.251,.257,0,0,.9],[-.124,.278,.291],[-.073,.289,.305],
    [.012,.292,.317],[.084,.281,.309],[.146,.264,.287],[.197,.24,.259],
    [.247,.193,.222],[.276,.143,.176],[.299,.091,.114],[.309,.046,.058],[.311,0,0]]
 a.at(0,visorY,0,[half,0,0],()=>{
   a.section(0,0,0,copper,rows,32)
   const interior=rows.map(([v,w,h])=>[v,w*.981,h*.981]).reverse()
   a.section(0,0,0,seal,interior,24)
   a.section(0,0,0,aged,[[-.096,.292,.306],[-.084,.295,.313],[-.061,.297,.317],[-.049,.294,.314]],32)
   a.section(0,0,0,gilt,[[-.086,.298,.317],[-.077,.299,.318]],32)
 })
 // Spun ribs, a seam and the fasteners where the two halves meet.
 for(let i=0;i<18;i++){
   const t=tau*i/18
   a.oval(.299*sin(t),visorY+.318*cos(t),-.069,.007,.007,.007,edge,5,4)
 }
 for(const j of [-2,-1,1,2]){
   const a0=.498*j
   const points=rows.slice(2,-2).map(([v,w,h])=>[(w+.002)*sin(a0),visorY+(h+.002)*cos(a0),v])
   a.pipe(points,.008,aged,6)
 }
 // Lamp, helmet hatch and the dark rubber gasket under the brass.
 const y=visorY
 ring(a,0,y,-.245,.22,.026,rust,40)
 ring(a,0,y,-.257,.22,.019,gilt,38)
 ring(a,0,y,-.276,.201,.009,deep,36)
 ring(a,0,y,-.28,.197,.005,edge,36)
 ring(a,0,y,-.276,.235,.006,aged,36)
 for(let i=0;i<18;i++){
   const t=i*tau/18
   if(Math.abs(cos(t))<.27)continue
   const x=.218*sin(t),v=y+.218*cos(t)
   turned(a,x,v,-.283,.01,.011,.013,6===i?seal:aged,6)
   turned(a,x,v,-.285,.006,.006,.004,edge,6)
 }
 for(const s of [-1,1]){
   ear(a,s);handle(a,s)
   a.pipe([[.119*s,.369,.147],[.117*s,.414,.123],[.082*s,.445,.111],[.055*s,.449,.111]],.013,gilt,8)
 }
 a.rod([-.067,.449,.111],[.067,.449,.111],.017,seal,9,.017,true)
 headlamp(a);gauge(a)
 // Rear intake valve and grille.
 a.block(.002,.059,.268,.164,.133,.086,aged,.029)
 a.block(.003,.061,.284,.148,.098,.081,deep,.022)
 for(let j=-2;j<=2;j++)a.block(.003,.061+.019*j,.325,.141,.008,.017,gilt,.004,8)
 for(const s of [-1,1]){
   a.rod([.164*s,.257,.192],[.171*s,.271,.231],.038,aged,8,.034,true)
   a.rod([.171*s,.271,.225],[.178*s,.29,.249],.028,gilt,8,.023,true)
   coin(a,.178*s,.29,.246,.016,seal,7)
 }
}
export const exhaust=[.179,.291,.247]
export function helmet(){
 const a=new Sculpt()
 casing(a)
 return solid(a)
}
export function luminous(){
 const a=new Sculpt()
 a.oval(0,lensY,lensZ,.059,.059,.024,0xffedb4,19,9)
 a.oval(0,lensY+.004,lensZ-.014,.039,.041,.017,white,14,7)
 // A tiny protected running light facing backwards.
 for(const s of [-1,1])a.oval(.079*s,.102,.317,.009,.008,.008,s===1?0xffb058:0xff7741,7,5)
 return solid(a)
}
export function glazing(){
 const a=new Sculpt()
 const rows=[[-.358,0],[-.354,.048],[-.346,.087],[-.328,.139],[-.306,.176],[-.279,.201]]
 a.at(0,visorY,0,[half,0,0],()=>a.section(0,0,0,0xb7ebeb,rows,30))
 return solid(a)
}
export function glints(){
 const a=new Sculpt()
 ring(a,0,visorY,-.317,.163,.005,cream,11,.69,.716,5)
 ring(a,0,visorY,-.331,.139,.002,white,9,.73,.302,5)
 ring(a,0,visorY,-.348,.092,.003,pale,7,3.31,.328,5)
 a.oval(.094,visorY+.083,-.343,.012,.006,.002,white,8,4)
 return solid(a)
}
function valve(a,x){
 a.rod([x,.427,.188],[x,.487,.188],.017,gilt,8,.016,true)
 a.rod([x,.474,.175],[x,.474,.254],.021,aged,8,.021,true)
 ring(a,x,.474,.254,.04,.007,crimson,17)
 for(let i=0;i<3;i++){
   const t=i*tau/3
   a.rod([x,.474,.255],[x+.037*sin(t),.474+.037*cos(t),.255],.004,crimson,6)
 }
}
export function jacket(){
 const a=new Sculpt()
 // Two little enamel flasks, brass feet and a clasp with the school seal.
 for(const s of [-1,1]){
   const x=.085*s,z=.208
   a.section(x,0,z,spruce,[[.008,0],[.01,.06],[.032,.074],[.07,.078],
     [.344,.079],[.381,.076],[.416,.054],[.423,.041],[.425,.027]],16)
   a.section(x,.412,z,gilt,[[0,.046],[.017,.042],[.031,.028],[.035,.022]],12)
   for(const h of [.04,.319]){
     a.section(x,h,z,seal,[[0,.08],[.046,.08]],14)
     a.section(x,h+.011,z,gilt,[[0,.081],[.013,.081]],14)
   }
   for(const h of [.283,.297])a.section(x,h,z,cream,[[0,.08],[.007,.08]],15)
   valve(a,x)
   a.pipe([[x,.047,z],[.194*s,.091,.117],[.191*s,.248,.069],[.182*s,.416,.105],[x,.363,z]],.019,leather,7)
   a.rod([x,.06,z+.073],[x,.307,z+.073],.012,seal,7)
 }
 a.block(0,.18,.294,.302,.069,.052,leather,.017)
 for(const x of [-.113,.113])a.block(x,.178,.312,.036,.081,.029,gilt,.007)
 badge(a,0,.176,.316)
 return solid(a)
}
export function bootee(){
 const a=new Sculpt()
 a.at(0,-.028,.001,[-half,0,0],()=>{
   a.section(0,0,0,seal,[[-.08,.034,.042],[-.072,.061,.056],[.006,.078,.066],[.102,.079,.069],[.174,.075,.058],[.209,.052,.037],[.22,.033,.01]],13,3.23)
   for(const t of [.034,.118])a.section(0,t,0,honey,[[0,.084,.071],[.026,.084,.071]],13,3.23)
 })
 for(const s of [-1,1]){
   a.block(.073*s,-.026,-.124,.012,.058,.061,edge,.004)
   a.block(.077*s,-.026,-.124,.012,.033,.033,black,.004)
 }
 a.section(0,0,0,spruce,[[-.021,.079,.087],[.033,.076,.086],[.058,.069,.079]],13)
 a.section(0,0,0,gilt,[[.028,.078,.09],[.043,.077,.086]],13)
 return solid(a)
}
export function blade(){
 const a=new Sculpt()
 a.at(0,0,0,[-half,0,0],()=>{
   a.section(0,0,0,honey,[[-.036,.061,.027],[.069,.081,.018],[.198,.111,.014],[.302,.124,.013],[.34,.117,.011],[.344,.11,.007],[.344,0,0]],15,5)
   a.section(0,0,0,spruce,[[.26,.124,.016],[.287,.127,.016]],15,5)
   a.section(0,0,0,cream,[[.236,.121,.016],[.248,.124,.016]],15,5)
 })
 for(const s of [-1,1]){
   a.pipe([[s*.056,.002,.025,.012],[s*.077,.001,-.064,.012],[s*.109,0,-.2,.011],[s*.121,0,-.3,.011],[s*.112,0,-.339,.008]],.011,seal,6)
   for(let i=-1;i<=1;i++){
     const k=.029*i
     a.rod([k*.52,s*.021,-.014],[k,s*.011,-.341],.004,gilt,6,.001)
   }
 }
 return solid(a)
}
export function mail(){
 const a=new Sculpt()
 const linen=0xffebb6,stroke=0xb96b33,navy=0x233956
 // A folded envelope, oilcloth around the edges, twine and sealing wax.
 a.block(0,0,0,.321,.193,.022,stroke,.008,14)
 a.block(0,0,0,.31,.179,.029,linen,.009,14)
 for(const s of [-1,1]){
   a.rod([s*.153,.083,.017],[0,-.009,.017],.0044,stroke,5)
   a.rod([s*.141,-.079,.017],[s*.034,.009,.017],.0026,stroke,5)
   a.block(s*.133,0,0,.01,.19,.039,gilt,.003,7)
   for(let i=0;i<9;i++)a.block(.029*(i-4),s*.089,-.014,.019,.009,.009,i%2?crimson:navy,.002,6)
 }
 for(let j=0;j<3;j++)a.block(-.039,-.008+j*.021,-.014,.151-j*.031,.007,.01,navy,.002,7)
 a.block(-.085,.044,-.015,.049,.048,.01,spruce,.002,7)
 coin(a,0,-.006,.017,.037,0x8b2431,17)
 coin(a,0,-.006,.021,.032,0xe23623,16)
 ring(a,0,-.006,.03,.024,.0027,0xfa5841,15,0,tau,4)
 a.oval(-.006,-.01,.032,.015,.005,.003,edge,9,4)
 a.rod([.003,-.008,.032],[.005,.005,.032],.0036,edge,6)
 a.rod([.005,.004,.032],[.015,.004,.032],.0036,edge,6,.001)
 return solid(a)
}

// The seven rays of a flying-fish fin. Each ray is a different length;
// the pearl inlays recall the seven underwater photographs.
export function wing(){
 const a=new Sculpt()
 const fins=[[.289,-.118],[.298,-.202],[.264,-.248],[.231,-.296],
   [.194,-.312],[.151,-.345],[.088,-.351]]
 const iris=[0x18598f,0x249fe2,0x6bf5f5,0x29c6c8,0x247baa,0x174582,0x12264a,0x83fff0]
 function point(i,f,along=0){
   const k=Math.floor(i),l=Math.ceil(i),t=i-k
   const [x,z]=fins[k],[x2,z2]=fins[l]
   const scallop=1-.057*sin(t*PI)*along
   return [(.024+(x*(1-t)+x2*t-.024)*f)*scallop,
     .019*sin(PI*f)+f*(.047-i*.008-.018*sin(t*PI)),
     (.018-i*.008)*(1-f)+f*(z*(1-t)+z2*t)*scallop]
 }
 const layers=[.11,.29,.43,.59,.74,.80,.935,1]
 for(let i=0;i<=24;i++){
   for(const [j,f] of layers.entries()){
     const xyz=point(i*.25,f,f)
     const n=a.v.length/3
     a.pt(...xyz,0,1,0,iris[j],.783+.19*cos(i*PI*.5))
     if(i&&j)a.index.push(n-9,n-1,n,n-9,n,n-8)
   }
 }
 for(let i=0;i<7;i++){
    a.pipe(layers.map(f=>[...point(i,f),(.0024+.0046*(1-f))*(i===0?1.24:1)]),.0036,i===0?gilt:0x12465c,6)
    const [x,y,z]=point(i,.871)
    a.oval(x,y,z,.01,.007,.01,i%2?0xffd362:0xf0ffeb,8,4)
    const [u,v,w]=point(i,1)
    a.oval(u,v,w,.005,.005,.009,0x7fffea,6,4)
 }
 a.oval(.042,.007,.002,.028,.021,.032,gilt,9,5)
 a.oval(.042,.007,.002,.016,.024,.018,0xa6421d,9,5)
 return solid(a)
}
