// Baked for the lunch rush. At counter distance you can
// count the seeds, see a thin crust and make out every twist of salt.
import {rng} from '../../shore.js'
const {cos,sin,PI,sqrt}=Math,T=2*PI
const flour=0xffedbb,china=0xfff8db,orange=0xf0902b,biscuit=0xeab058,crust=0xa74d1e,coffee=0x682b14
const bark=0x6d3622,red=0xbc3222,slate=0x214347,iron=0x23313a,tin=0xb8c9bf,brass=0xe8a541
const around=(a,y,r,d,col,n=28)=>a.at(0,y,0,[0,0,PI*.5],()=>a.ring(0,0,0,r,d,col,n,6))
function fillets(a,rows,n=32){
 a.section(0,0,0,rows[0][2],rows.map(([y,r,c])=>[y,r,r,0,0,1,c]),n)
}
export function bake(k,j,m){
 const R=rng(k+'.'+j)
 if(k==='bagel'){
   m.paint=(x,y,z,c)=>x<-.016?coffee:x<.006?crust:x<.026?0xcc6422:0xf5aa40
   m.at(0,0,0,[0,0,PI*.5],()=>m.ring(0,0,0,.086,.052,orange,32,13,0,T,.751))
   m.paint=null
   for(let i=0;i<47;i++){
     const t=R()*T,r=.056+R()*.055
     const y=.039*sqrt(1-((r-.086)/.052)**2)+.001
     m.at(r*cos(t),y,r*sin(t),[0,R()*T,0],()=>{
       m.oval(0,0,0,.0048,.0038,.0098,j===1&&i%3?iron:china,6,4)
     })
   }
 }
 if(k==='egg'){
   const colours=[0xffebba,0xc68243,0x9fcdb7]
   const base=colours[j%3]
   m.section(0,0,0,base,[[-.089,0],[-.084,.035],[-.058,.065],[-.024,.079],[.018,.077],[.058,.064],[.093,.037],[.102,0]],21)
   for(let i=0;i<23;i++){
     const r=.056*sqrt(R()),t=R()*T,y=.101-8.6*r*r
     m.oval(r*cos(t),y,r*sin(t),.002+R()*.006,.0035,.0047,j===1?coffee:0xb48660,6,3)
   }
   m.oval(.023,.101,.007,.009,.0036,.007,china,7)
 }
 if(k==='tart'){
   fillets(m,[[-.038,0,crust],[-.038,.081,crust],[-.031,.091,crust],[.034,.116,biscuit],[.037,.102,orange],[.023,.095,bark],[.03,.078,0xa74613],[.031,0,0x904010]],27)
   for(let i=0;i<19;i++){
     const t=i*T/19
     m.oval(.111*cos(t),.034,.111*sin(t),.0155,.013,.0155,i%4===0?0xdf8b2d:biscuit,8,4)
   }
   for(let i=0;i<14;i++){
     const r=.086*sqrt(R()),t=R()*T
     m.oval(r*cos(t),.032,r*sin(t),.006+R()*.011,.004+R()*.005,.011,
      j%2&&i%2?0x481f21:i%3?0xd1711f:0xffab36,7,4)
   }
   for(let i=0;i<8;i++)m.oval(-.052+.009*i,.034,-.06-.021*sin(i*.35),.008,.003,.004,flour,6,3)
 }
 if(k==='pretzel'){
   for(const d of [-1,1]){
     const pts=[[0,-.004,.092],[.064,0,.084],[.117,.001,.048],[.13,.002,-.006],[.105,.002,-.071],[.072,0,-.089],[.034,.003,-.069],[.003,d*.021,-.012],[-.076,.032,.077]]
     m.paint=(x,y,z,c)=>y<-.016?coffee:y<.011?0x924219:y>.026?0xf5a14a:c
     m.pipe(pts.map(([x,y,z])=>[d*x,y,z]),.031,0xc65e1d,12)
     m.paint=null
     for(let i=0;i<8;i++){
       const [x,y,z]=pts[i]
       m.oval(x*d+.012*(R()-.5),y+.029,z,.006,.004,.007,china,6,4)
     }
   }
 }
}
export function pan(m,k){
 const wood=k==='egg',metal=k==='tart',bat=k==='pretzel'
 const handle=wood?biscuit:metal?0x943827:bat?0x1d6170:red
 const w=bat?.116:.079
 m.block(0,.004,.202,w,.036,.361,handle,.016,18)
 m.block(0,.025,.291,.036,.003,.074,iron,.002)
 m.block(0,.027,.291,.029,.003,.057,tin,.001)
 if(metal){
   m.block(0,.013,.177,.042,.025,.132,tin,.006)
   m.block(0,.009,0,.319,.032,.299,tin,.018,20)
   for(let i=-2;i<=2;i++)m.block(i*.046,.026,0,.023,.005,.207,iron,.002)
 }else if(bat){
   m.block(0,.009,0,.363,.038,.32,0xe8b061,.018,21,2.72)
   for(const side of [-1,1])for(let i=0;i<4;i++){
     m.block(side*(.037+.035*i),.029,0,.003,.002,.26-i*i*.008,0xaf6634,.001,6)
   }
   for(let i=0;i<3;i++)m.block(0,.003,.221+i*.023,w+.002,.039,.011,china,.002)
 }else{
   const body=wood?biscuit:0x3e484a
   fillets(m,[[-.016,0,body],[-.016,.146,body],[.028,.176,body],[.042,.176,wood?biscuit:tin],[.045,.164,wood?orange:tin],[.016,.151,wood?crust:iron],[.012,0,wood?crust:iron]])
   if(!wood)for(const d of [-1,1])m.oval(.029*d,.018,.139,.009,.01,.009,tin,9)
 }
}
export function tray(m,k){
 for(const d of [-1,1]){
   m.at(.216*d,.067,-.153,[0,.67*d,0],()=>{
     m.block(0,0,0,.119,.033,.091,bark,.012)
     m.block(.016*d,.012,0,.043,.034,.107,brass,.01)
   })
 }
 if(k==='bagel'){
   fillets(m,[[.003,0,iron],[.003,.162,iron],[.038,.226,slate],[.063,.229,slate],[.074,.221,china],[.071,.206,china],[.046,.168,china],[.045,0,china]],36)
   around(m,.06,.19,.006,red)
   around(m,.047,.135,.004,red)
   m.rod([0,.038,0],[0,.185,0],.018,biscuit,12,.014,true)
   m.oval(0,.185,0,.022,.022,.022,red,12)
 }
 if(k==='egg'){
   fillets(m,[[.008,0,bark],[.008,.161,bark],[.067,.229,crust],[.089,.222,biscuit],[.077,.194,biscuit],[.039,.17,0xeacd74],[.038,0,biscuit]])
   for(let j=0;j<44;j++){
     const t=j*T/44
     m.rod([.17*cos(t),.008,.17*sin(t)],[.225*cos(t+.06),.086,.225*sin(t+.06)],.009,j%2?biscuit:brass,6)
     const r=.13+.032*cos(j*13.8)
     m.at(r*cos(t),.045+.014*sin(4*t),r*sin(t),[.13,-t,0],()=>m.block(0,0,0,.011,.004,.12,j%3?0xffc454:flour,.001,6))
   }
   around(m,.084,.217,.011,bark)
 }
 if(k==='tart'){
   m.block(0,.036,0,.483,.059,.449,0xad6734,.016,26)
   m.block(0,.068,0,.458,.014,.422,china,.007,22)
   for(const d of [-1,1])for(let i=-5;i<=5;i++){
     m.oval(d*.222,.066,i*.034,.023,.009,.023,flour,8)
   }
   for(const [u,v] of [[-.113,-.066],[.113,-.066],[0,.115]]){
     m.at(u,.076,v,null,()=>around(m,0,.091,.006,0xb56352,22))
   }
 }
 if(k==='pretzel'){
   m.oval(0,.035,0,.197,.031,.213,0xb55b2f,18)
   for(let j=0;j<5;j++){
     m.at(0,0,0,[0,(-1.81+.51*j),0],()=>{
       m.oval(0,.062,-.184,.063,.044,.093,j%2?crust:0xc77235,12)
       for(const z of [-.177,-.236])m.rod([-.04,.098,z],[.04,.102,z],.006,flour,7)
     })
   }
   m.oval(.166,.063,.023,.065,.046,.146,crust,11)
   around(m,.063,.139,.006,biscuit)
   for(let i=0;i<17;i++){
     const t=i*T/17
     m.at(.149*cos(t),.084,.149*sin(t),[0,-t,0],()=>m.block(0,0,0,.021,.007,.009,flour,.002,6))
   }
 }
}
export function deskBell(m){
 fillets(m,[[0,0,iron],[0,.129,iron],[.017,.147,iron],[.027,.146,slate],[.043,.137,iron],[.047,0,iron]])
 fillets(m,[[.051,0,crust],[.051,.119,coffee],[.061,.121,brass],[.075,.114,0xf4ae29],[.084,.109,0xba5b13],[.132,.076,0xffb829],[.151,.043,0xffef80],[.151,0,brass]])
 m.rod([0,.142,0],[0,.188,0],.016,iron,10)
 fillets(m,[[.174,0,iron],[.175,.034,iron],[.19,.037,slate],[.195,.031,tin],[.195,0,tin]],17)
 for(let j=0;j<10;j++)m.oval(-.065+.008*j,.133+.011*sin(.28*j),-.046,.009,.008,.007,china,7,4)
 around(m,.059,.119,.006,0xffdf55)
}
