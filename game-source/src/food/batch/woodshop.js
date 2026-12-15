const {PI,sin,cos,hypot,atan2}=Math
const gold=0xe99a2e,amber=0xffc34d,cream=0xfff1cd,birch=0xeece91,red=0xb72127,
    wine=0x7a2524,green=0x18554a,dark=0x412b27,oak=0x7c3c21
const tau=2*PI

export function inlay(m,x,y,z,r,wire,col,n=28){
 m.at(x,y,z,[0,0,PI/2],()=>m.ring(0,0,0,r,wire,col,n))
}
function evergreen(m){
 m.rod([0,0,0],[0,.258,0],.026,oak,7)
 for(let j=0;j<3;j++){
   const y=.07+j*.072,r=.112-j*.022
   m.section(0,y,0,j?0x196259:0x123942,[[0,0],[0,r],[.135,0]],8)
   m.section(0,y+.04,0,0xe0edf9,[[0,0],[0,r*.778],[.101,0]],8)
 }
}
function appleTree(m){
 m.rod([0,.003,0],[0,.214,0],.027,oak,8,.015)
 m.oval(0,.18,0,.121,.129,.103,0x184033,10,7)
 for(let i=0;i<6;i++){
   const a=i*tau/6
   const x=.072*sin(a),z=.072*cos(a)
   m.oval(x,.208+.034*sin(2*a),z,.068,.068,.068,i%2?0x417838:0x568e37,9)
   m.oval(x*1.56,.241+.034*sin(a*2),z*1.56,.025,.026,.022,i%2?0xfa6e19:0xb9111d,8)
 }
 m.oval(0,.27,0,.095,.068,.08,0x64a23b,9)
}
function mill(m){
 m.section(0,.003,0,0xf7deb0,[[0,0],[0,.106],[.197,.07],[.197,0]],12)
 m.section(0,.19,0,wine,[[0,0],[0,.097],[.098,.013]],12)
 m.block(0,.057,.091,.053,.103,.014,oak,.012,8)
 m.block(.004,.053,.104,.021,.009,.013,amber)
 for(let i=0;i<8;i++)m.at(0,.139,0,[0,i*PI/4,0],()=>m.block(0,0,.081,.026,.039,.01,green))
 m.rod([0,.174,0],[0,.212,.148],.014,dark,8)
}
function cabin(m){
 m.block(0,.062,0,.177,.124,.156,red,.008,12)
 m.block(0,.05,.083,.046,.09,.017,oak,.01)
 for(const s of [-1,1]){
   m.block(.053*s,.058,.08,.034,.046,.012,green)
   m.block(.053*s,.06,.085,.024,.033,.01,amber)
   m.at(s*.053,.152,0,[0,0,-s*.663],()=>{
     m.block(0,0,0,.149,.028,.205,green)
     m.block(0,.021,0,.149,.025,.2,0xf1f9ef)
   })
 }
 m.block(.036,.194,-.047,.043,.093,.04,dark)
 m.block(.036,.234,-.047,.055,.023,.051,oak)
}
function spring(m){
 m.section(0,.002,0,green,[[0,0],[0,.094],[.065,.094],[.085,.068],[.085,0]],16)
 inlay(m,0,.046,0,.091,.013,cream)
 m.oval(0,.081,0,.069,.032,.069,red,14,6)
 for(let i=0;i<4;i++)m.at(0,.118,0,[0,i*PI/2,0],()=>m.oval(0,0,.034,.013,.006,.026,cream,6))
 m.oval(0,.112,0,.023,.017,.023,amber,8)
}
function mushroom(m){
 m.section(0,0,0,cream,[[0,.049],[.052,.045],[.079,.07]],12)
 m.oval(0,.072,0,.11,.037,.108,0xe8a660,12,6)
 m.oval(0,.082,0,.106,.065,.105,0x7f3c18,12,6)
 for(let i=0;i<4;i++)m.at(0,.137,0,[0,i*PI/2,0],()=>{
   m.rod([-0.056,0,0],[0,.011,0],.008,0xf4d096,5,.021)
 })
}
function pea(m){
 m.oval(0,.034,0,.071,.07,.072,0x4c8634,11)
 m.oval(-.018,.095,-.018,.023,.007,.02,0xbfd34f,8)
}
function bank(m,o,k){
 const {dx,dz}=o,d=hypot(dx,dz),ice=k==='syrup',carrot=k==='soup'
 m.at(dx*.5,0,dz*.5,[0,-atan2(dz,dx),0],()=>{
   if(carrot){
      m.rod([-d*.5,.039,0],[d*.5,.039,0],.058,0xde360e,12,.028,true)
      for(let i=-3;i<4;i++)m.rod([d*i/8,.087-i*.005,-.024],[d*i/8-.012,.087-i*.005,.024],.004,0xf89c29,6)
      for(const i of [-1,0,1])m.rod([-d*.5,.04,0],[-d*.5-.072,.062,.043*i],.013,i?0x6e9818:0x406019,6,.024,true)
      return
   }
   m.block(0,.035,0,d,.074,.068,ice?wine:oak,.011,20)
   m.block(0,.071,0,d,.025,.059,ice?0xf2f9ff:birch,.009,20)
   for(let i=-1;i<2;i++){
     const x=d*.495*i
     m.rod([x,.001,0],[x,.094,0],.038,ice?red:green,8,.037,true)
     m.oval(x,.092,0,.036,.012,.037,ice?cream:amber,8)
   }
 })
}
function plinth(m){
 const col=0x146156
 m.section(0,0,0,col,[[0,0],[0,.123],[.03,.123],[.06,.112],[.09,.126],[.11,.119],[.11,0]],24)
 for(const y of [.028,.099])inlay(m,0,y,0,.121,.008,gold,21)
 for(let j=0;j<12;j++){
    const a=j*tau/12
    m.oval(.105*sin(a),.111,.105*cos(a),.007,.007,.007,amber,6,4)
 }
}
export function venue(m,b){
 const {wood,trim,floor}=b.spec
 m.block(0,-.054,0,2,.101,1.374,wood,.018,36,22)
 m.block(0,-.017,0,2.013,.031,1.385,trim,.009,40,22)
 m.block(0,-.004,0,1.96,.007,1.331,floor,.002,32,22)
 for(const axis of [0,1])for(const s of [-1,1]){
   const vertical=!!axis
   m.at(vertical?.967*s:0,0,vertical?0:.658*s,[0,vertical?PI/2:0,0],()=>{
     const w=vertical?1.38:1.939
     m.block(0,.03,0,w,.082,.062,trim,.009,32,16)
     m.block(0,.068,0,w,.017,.054,gold,.004,32,16)
     m.block(0,.077,0,w,.006,.029,wood,.003,32,16)
     for(let j=-4;j<5;j++){
       const x=j*w/9
       m.oval(x,.079,0,.012,.004,.012,cream,6,4)
     }
   })
 }
 for(const s of [-1,1])for(const v of [-1,1]){
   const x=.47*s,z=.767*v
   for(const dx of [-1,1])m.rod([x+dx*.108,.042,v*.65],[x+dx*.108,.073,z],.019,gold,9)
   m.rod([x-.124,.073,z],[x+.124,.073,z],.029,0x7e431f,11,.029,true)
   m.rod([x-.081,.073,z],[x+.081,.073,z],.03,birch,11)
 }
 for(const o of b.route.obstacles){
   m.at(o.x,.002,o.z,null,()=>{
     if(o.kind==='bank')bank(m,o,b.recipe)
     else if(o.kind==='star')plinth(m)
     else if(o.kind==='pine')evergreen(m)
     else if(o.kind==='mill')mill(m)
     else if(o.kind==='tree')appleTree(m)
     else if(o.kind==='shack')cabin(m)
     else if(o.kind==='pea')pea(m)
     else if(o.kind==='cap')mushroom(m)
     else if(o.kind==='spring')spring(m)
   })
 }
}
export function produce(m,k){
 if(k==='syrup'){
   m.oval(0,0,0,.072,.071,.071,0x983c15,15,10)
   const pts=[]
   for(let j=0;j<=100;j++){
     const t=j/100*PI,a=10*t,d=.063*sin(t)
     pts.push([d*cos(a),.063*cos(t),d*sin(a)])
   }
   m.pipe(pts,.0145,0xd7620c,8)
   m.pipe(pts.map(([x,y,z])=>[x*1.191,y*1.191,z*1.191]),.0046,amber,6)
 }else if(k==='soup'){
   m.oval(0,0,0,.078,.068,.077,0xf8df99,16,9)
   for(let i=0;i<=8;i++){
     const a=i*PI/4
     m.rod([.055*cos(a),.038,.054*sin(a)],[0,.076,0],.009,cream,8,.005)
   }
   m.oval(0,.067,0,.022,.012,.023,0xad5213,8)
   m.oval(0,.077,0,.011,.007,.012,green)
 }else{
   m.section(0,0,0,0xb11d23,[[-.062,0],[-.071,.032],[-.055,.054],[-.016,.073],[.018,.078],[.053,.072],[.072,.045],[.073,.028],[.057,0]],17)
   m.rod([0,.051,0],[.008,.093,0],.006,oak,8,.004,true)
   m.at(.027,.078,.006,[0,.26,.231],()=>m.oval(0,0,0,.031,.009,.016,0x4a8727,9,5))
   m.oval(-.036,.051,-.043,.02,.019,.017,0xf77640,10)
 }
}
