// One board salvaged from the high water and a little paint went a very
// long way. Tuck Harbour's repairs and the summer cabins round the point.
import {BOARD,WOOD,SLATE,WINDOW,FLAT,SEAM} from './fabric.js'
import {hip,needle} from './roof.js'
import {pin,ECHO,TAIL,NEEDLE} from './peal.js'
const {sin,cos,PI,abs}=Math,both=[-1,1]
const ink=0x203244,night=0x1c2e36,pitch=0x26343a,brown=0x73422b,cedar=0xbe8344,
 teal=0x337c76,mint=0x83bb9f,foam=0xfff4d8,sand=0xffde98,coral=0xdd5944,berry=0x9e312c,
 gold=0xfeba25,brass=0x9d622f,rose=0xc93c48,lake=0x407c99,blue=0x90cacf,
 vanilla=0xffdda4,aqua=0x6fa6a6,paper=0xfff3d9
function buoy(c,x,y,z,r){
 c.round(x,y,z,r,.582*r,foam,20)
 c.round(x,y,z+.018,r*.976,.616*r,coral,20)
 for(let j=0;j<4;j++){
   const a=j*PI/2-.276
   c.round(x,y,z+.032,r,.581*r,foam,4,ECHO,.163,a,a+.552)
 }
 c.round(x,y,z+.026,1.177*r,1.119*r,cedar,19)
}
function pennant(f,x,y,z,w,h,col,edge){
 f.bar(x-w*.623,y,x+w*.611,y,z,.04,.07,pitch)
 // Slight asymmetry leaves a wavering point even in still weather.
 const p=[x-w*.5,y,z],a=[x-w*.51,y-h,z+.073],u=[x,y-h*.863,z-.157],e=[x+w*.56,y-1.072*h,z+.161],v=[x+w*.5,y,z]
 f.q(a,u,[x,y,z],p,col,TAIL,[0,0,.5,0,.5,1,0,1])
 f.q(u,e,v,[x,y,z],edge,TAIL,[.5,0,1,0,1,1,.5,1])
}
function rescue(s){
 const {core:c,fine:f}=s
 // The radio desk sits under the peach and milk-coloured wheelhouse of
 // the volunteers' oldest launch. Her port and starboard lamps still work.
 const x=-.739,y=6.334,z=-2.711
 c.box(x,y+.334,z,7.064,2.277,3.998,berry,BOARD)
 c.box(x,y+.453,z,7.567,1.147,4.326,foam)
 c.box(x,y+1.078,z+.219,8.217,.242,4.721,ink)
 c.box(x,y+1.246,z+.187,7.953,.161,4.627,coral)
 for(let j=-2;j<=2;j++){
   const X=x+j*1.363
   c.panel(X,y+.481,z+2.188,1.182,.87,blue,WINDOW,.366)
   f.bar(X-.541,y+.109,X+.381,y+.826,z+2.203,.054,.029,night)
 }
 for(let i of both){
   c.turn(x+i*3.467,y+1.247,z+2,.231,.213,.419,8,i>0?teal:coral,ECHO,0,true,.736)
   f.turn(x+i*3.464,y+1.662,z+2,.319,.235,.133,8,brass)
 }
 c.turn(x,y+1.199,z,.187,.071,3.439,8,pitch)
 for(let i=0;i<4;i++)f.box(x,y+3.138+i*.301,z,1.726-.343*i,.104,.111,sand)
 f.bar(x,y+3.383,x-1.43,y+2.246,z,.084,.082,ink)
 c.box(x,y+.032,-.147,8.786,.253,.263,foam)
 // Enamel orange is unmissable even on a cold fogbound day.
 for(let i of both){
   let u=i*4.84
   c.bar(i*2.914,4.939,i*6.563,3.737,.798,.219,.204,coral)
   f.bar(i*2.811,4.653,i*5.926,3.653,.772,.091,.097,berry)
   f.bar(u,3.453,u,2.766,.808,.071,.057,night)
 }
 c.round(0,4.823,.736,1.297,0,ink,19)
 buoy(f,0,4.823,.811,1.081)
}
function ferry(s){
 const {core:c,fine:f}=s
 const Y=3.912
 // Signal lockers above the yellow departure canopy. The far end of
 // one was broken away by a storm and rebuilt one slat higher.
 c.box(0,Y+.039,3.711,17.712,.197,.218,gold)
 for(let i of both){
   const X=i*7.841
   c.box(X,Y+.611,3.584,.147,1.264,.187,ink)
   c.turn(X,Y+1.169,3.584,.196,.207,.333,8,i>0?coral:teal,ECHO,0,true,.843)
   c.turn(X,Y+1.486,3.584,.283,.124,.144,8,brass)
   for(let j=0;j<5;j++){
     const x=(3.177+j*1.127)*i
     c.box(x,4.381,.542,.949,.902,.173,j%2?lake:ink,BOARD)
     c.box(x,4.868,.567,1.082,.069,.419,foam)
     if(j===1||j===3){
       f.round(x,4.374,.657,.337,0,j%2?gold:coral,11)
       f.round(x,4.374,.676,.239,0,i>0?coral:teal,11)
     }else{
       f.bar(x-.327,4.042,x+.327,4.744,.692,.146,.098,cream)
       f.bar(x+.327,4.042,x-.327,4.744,.692,.156,.048,coral)
     }
   }
   c.bar(i*2.379,5.267,i*8.678,4.994,.828,.133,.161,ink)
   c.bar(i*3.04,5.752,i*8.48,5.752,3.623,.128,.102,ink)
   for(let j=0;j<4;j++){
     const x=(3.77+j*1.26)*i
     f.box(x,4.88,3.556,.073,1.789,.129,cedar)
     pennant(f,x,5.773,3.623,1.149,1.198,j%2?lake:berry,i>0?foam:j%2?gold:coral)
   }
 }
 c.box(0,3.961,3.845,4.714,.078,.174,ink)
}
function lifeguard(s){
 const {core:c,fine:f}=s
 // Rising horizontal blades hold a painted wave, hand-cut and repaired.
 const z=1.214
 for(let k=0;k<3;k++){
   const h=4.199+.418*k
   const p=j=>{
     const x=j*(.491-.071*k)
     return [x,h+.159*sin(j*.991+.12*k)]
   }
   for(let j=-10;j<10;j++)c.bar(...p(j),...p(j+1),z+.147*k,.192,.177,[teal,blue,foam][k])
   for(let i of both)c.box(i*(3.748-k*.872),h,.846,.184,.211,1.217,ink)
 }
 const y=5.328
 c.round(0,y,1.826,1.269,0,teal,22)
 c.round(0,y,1.872,1.153,0,foam,22)
 c.round(.409,y+.332,1.899,.391,0,gold,11,ECHO,.257)
 f.round(-.538,y-.271,1.921,.259,0,deep,11)
 f.bar(-.222,y-.237,.226,y+.033,1.935,.157,.069,deep)
 f.bar(.226,y+.033,.526,y-.179,1.951,.131,.061,deep)
 f.bar(-.903,y-.449,.923,y-.397,1.971,.147,.069,sea)
 // The hut's neighbours never borrowed a volleyball for this.
 for(let i of both){
   c.box(i*2.756,3.859,1.022,.129,1.287,.136,red)
   c.box(i*2.756,3.698,.618,.122,.155,.94,red)
 }
}
function paddles(s){
 const {core:c,fine:f}=s
 for(let i of both){
   const X=4.126*i
   c.box(X,4.311,.452,1.366,1.459,.177,pitch,BOARD)
   for(let q of both){
     const a=X-.997*q,b=X+.932*q,z=.618+.092*q
     c.bar(a,3.41,b,5.587,z,.143,.166,q>0?gold:foam)
     c.bar(a,3.414,a+.649*q,4.092,z,.412,.183,q>0?gold:coral)
     f.bar(a-.067*q,3.348,a+.22*q,3.652,z+.124,.197,.109,sand)
     f.box(b,5.578,z,.254,.131,.127,q>0?teal:gold)
   }
 }
 // In section a canoe is almost a moon. One side is unfinished
 // and the brass rivets never did agree on their spacing.
 const x=6.323,z=.566
 for(let q of both){
   const y=3.311
   const p=j=>[(x+j*.319)*q,y+.0096*j*j]
   for(let j=0;j<8;j++){
     const [u,v]=p(j),[a,b]=p(j+1)
     f.bar(u,v,a,b,z,.146,.093,j===4?gold:cedar)
   }
 }
}
function bath(s){
 const {core:c,fine:f}=s
 // The municipal board pool was dismantled in 1956. The old metre
 // divisions survive under the newer swimming club's painted waves.
 const z=1.214
 for(let i of both){
   const X=i*5.488
   c.box(X,3.036,1.269,5.29,.263,2.071,ink)
   c.box(X,3.156,2.279,5.467,.178,.214,foam)
   c.box(X,3.236,1.348,4.952,.113,2.074,teal)
   for(let j=0;j<5;j++){
     const x=X+(j-2)*1.073
     c.box(x,3.207,2.409,.347,.239,.092,j===3?gold:berry)
     f.box(x,3.327,1.465,.21,.072,1.601,j===3?gold:berry)
     if(j%2===1)pennant(f,x,3.014,2.37,.653,.518,blue,sand)
   }
 }
 const wave=(t,h=0)=>[t,4.629+h+.311*sin(t*2.371)-.092*t*t]
 for(let k=0;k<3;k++){
   for(let j=-9;j<9;j++){
     const A=wave(j*.407,k*.373),B=wave((j+1)*.407,k*.373)
     c.bar(...A,...B,z+.105*k,.282,.259,k? k===1?lake:foam :teal)
   }
 }
 for(let i of both)c.box(2.019*i,4.209,.803,.348,.366,.914,cedar)
 c.round(0,5.643,1.301,1.104,0,red,18)
 c.round(0,5.643,1.333,.873,0,gold,17,ECHO,.31)
 for(let i of both)f.round(0,5.643,1.361,.558,.49,foam,7,FLAT,0,i<0?0:PI, i<0?PI:PI*2)
}
function apiary(s){
 const {core:c,fine:f}=s
 // A honeycomb pressed out of metal trimmings from the Glasshouse.
 // Each cap is pressed separately. One wing always gets more light.
 const R=.882
 for(let u=-3;u<=3;u++)for(let v=0;v<3;v++){
   if(abs(u)>1&&v===2)continue
   const x=1.518*u,y=4.373+1.362*v-(u%2?.683:0)
   if(y<3.421)continue
   const k=(u+12)*5+v,z=.617+.084*sin(k*2.422)
   const col=[cedar,gold,sand,ochre][k%4]
   c.round(x,y,z,R,0,brass,6,FLAT,0,PI/6,PI*2+PI/6)
   c.round(x,y,z+.052,R-.119,0,col,6,ECHO,k%4?.197:.698,PI/6,PI*2+PI/6)
   for(let i=0;i<6;i++){
     const p=(j,d)=>[x+R*cos(j*PI/3+PI/6),y+R*sin(j*PI/3+PI/6),d]
     c.q(p(i,z-2.254),p(i+1,z-2.254),p(i+1,z),p(i,z),k%3?cedar:ochre,SEAM)
   }
 }
 // A faculty member added two spare spoons. Crinkly brass foil
 // painted with vitreous enamel likes to reflect the afternoon sun.
 const x=0,y=5.566,z=1.827
 c.box(x,y,.842,.362,.536,1.617,brown)
 pin(f,x,y,()=>{
   for(let i of both){
     f.round(x+i*.881,y+.613,z,.783,0,ink,16)
     f.round(x+i*.921,y+.657,z+.023,.684,0,blue,16)
     f.bar(x+i*.384,y+.163,x+i*1.131,y+1.073,z+.044,.074,0,foam)
   }
   for(let i=-2;i<=2;i++)f.round(x,y+i*.367,z+.132+i*.014,.756-.171*abs(i),0,i%2?pitch:gold,15)
   f.round(x,y+.641,z+.236,.588,0,pitch,14)
   for(let i of both){
     f.round(x+i*.226,y+.649,z+.289,.09,0,foam,9)
     f.bar(x+i*.154,y+.981,x+i*.457,y+1.478,z+.11,.073,.072,ink)
     f.round(x+i*.457,y+1.478,z+.182,.113,0,pitch,10)
   }
 },NEEDLE)
 for(let i of both){
   const X=i*5.337
   c.box(X,3.036,.946,3.971,.184,1.374,brass)
   for(let j=-2;j<=2;j++)c.turn(X+j*.724,3.073,1.251,.519,.702,.365,6,j%2?cedar:gold,SEAM)
 }
}
function knit(s){
 const {core:c,fine:f}=s
 // A fisherman’s glass float and two bights preserved above the door.
 const y=5.242,z=1.38
 c.box(0,y-.097,.777,4.182,1.473,.516,brown,BOARD)
 c.round(0,y,z,1.169,0,ink,18)
 c.box(0,y-.172,.133,5.024,1.138,1.597,brown,BOARD)
 c.round(0,y,z+.036,.989,0,teal,18)
 c.round(-.391,y+.391,z+.057,.278,0,blue,10)
 for(let d of both){
   const p=j=>[d*(1.71+1.51*cos(j*PI/12)),y+.784*sin(j*PI/12)]
   for(let j=0;j<24;j++){
     const k=d<0?j:j+9
     f.bar(...p(k),...p(k+1),z+.176+.286*sin((k+d)*PI/12),.157,.119,k%3?sand:cedar)
     f.bar(...p(k),...p(k+1),z+.287+.286*sin((k+d)*PI/12),.037,.021,foam)
   }
   for(let k=0;k<3;k++){
     const x=d*(4.299+1.422*k)
     c.box(x,3.394,1.366,1.286,.18,2.287,k%2?teal:brown)
     c.box(x,3.573,2.304,1.307,.221,.302,k%2?foam:gold)
     if(k%2)continue
     for(let j=0;j<4;j++)f.round(x+.198*j-.316,3.081,2.41,.381,.329,cedar,12)
   }
 }
}
function pier(s){
 const {core:c,fine:f}=s,y=4.913
 // An old reel on the gable turns with the breeze. The line runs up
 // to what fishers once swore was the largest trout in the lake.
 c.box(0,4.341,-.498,4.19,2.239,2.79,teal,BOARD)
 c.box(0,5.323,-.284,4.541,.288,3.662,foam)
 const x=-5.873,z=1.432
 c.box(x,4.071,.777,.316,1.991,1.197,brown,WOOD)
 c.round(x,y,1.021,1.73,0,night,19)
 c.round(x,y,1.067,1.576,0,brass,20)
 c.round(x,y,1.089,1.378,0,pitch,20)
 pin(f,x,y,()=>{
   for(let j=0;j<6;j++){
     const a=j*PI/3
     f.bar(x,y,x+1.084*cos(a),y+1.084*sin(a),z,.243,.173,sand)
     f.round(x+1.137*cos(a),y+1.137*sin(a),z,.197,0,foam,8)
   }
   f.round(x,y,z+.067,.446,0,teal,11)
   f.round(x+.794,y+.337,z+.136,.216,0,coral,9)
 })
 const p=t=>[x+13.477*t,y+4.962*sin(t*1.753)-1.171*t*t]
 for(let j=0;j<11;j++){
   const A=p(j/11),B=p((j+1)/11)
   c.bar(...A,...B,.686,.224-.106*j/11,.171,j>2?teak:ink)
   if(j%2)f.round(B[0],B[1]+.132,.786,.154,.096,pitch,9)
 }
 c.box(0,6.668,.598,.216,3.102,.286,berry)
 c.box(0,8.067,.599,.771,.157,.412,ink)
 const [X,Y]=p(1)
 f.bar(X,Y,X,4.986,.63,.071,.132,pitch)
 f.turn(X,4.613,.633,.381,.198,.603,9,berry)
 f.turn(X,4.342,.634,.273,.39,.373,9,foam)
 // The fish the whole business is named for is still a little small.
 c.round(0,y-.18,1.082,.391,0,gold,11,ECHO,.324)
 f.cut([-.47,y-.357],[.251,y-.531],[1.551,y-.124],[-.384,y+.172],1.208,.186,blue)
 f.cut([1.087,y-.152],[1.827,y-.501],[1.584,y-.081],[1.847,y+.213],1.22,.147,teal)
 f.round(-.279,y-.063,1.351,.091,0,ink,9)
}
const cream=foam,red=berry,deep=ink,sea=teal,teak=cedar,ochre=0xf49826
const trade={rescue,ferry,lifeguard,boathouse:paddles,hut,apiary,rope:knit,pier}
function hut(s){bath(s)}
export function headland(s){
 const make=trade[s.b.id]
 if(!make)return
 const {core:c,fine:f,b}=s
 c.face(0,b.d/2);f.face(0,b.d/2)
 make(s)
 c.face();f.face()
}
