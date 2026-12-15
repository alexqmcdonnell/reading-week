// The shops paid the evening class to make reliefs for their fascia.
// Follow the copper line up the hill, from the coffee cup to the last
// spoon in the soup kitchen. Every cut edge faces the lake light.
import {FLAT,SEAM,WOOD} from './fabric.js'
import {pin,NEEDLE,ECHO,TAIL} from './peal.js'
const {sin,cos,PI,abs}=Math,pair=[-1,1],tau=2*PI
const ink=0x192532,smoke=0x50626a,coal=0x242327,
 gold=0xe7a945,light=0xffcb5c,silver=0xceb994,copper=0xab6b34,red=0xad2e2b,
 wine=0x712631,plum=0x74354c,teal=0x37827a,jade=0x124b43,navy=0x20394b,
 milk=0xfff4e0,cream=0xffdc9b,rose=0xe97861,pink=0xfaaa90,blue=0x328aa1,
 chartreuse=0xb0c55b,mint=0x6fb4aa,hazel=0x92482a,cinnamon=0xce7641,oak=0x764124
function coffee(s){
 const {core:c,fine:f}=s
 const z=1.004,y=4.327
 c.box(0,y-.241,.641,.716,.753,.733,wine,WOOD)
 c.box(0,y-.503,.879,1.915,.109,.497,copper)
 f.round(.637,y+.034,z+.03,.369,.228,copper,15)
 f.round(.637,y+.034,z+.064,.341,.257,milk,15)
 c.cut([-.454,y-.407],[.383,y-.407],[.662,y+.327],[-.756,y+.327],z,.235,milk)
 c.box(-.037,y+.336,z,1.512,.096,.284,light)
 f.bar(-.471,y-.374,-.629,y+.264,z+.139,.171,0,cream)
 f.bar(.35,y-.368,.593,y+.266,z+.148,.043,0,copper)
 f.round(-.071,y+.016,z+.168,.252,0,red,14)
 f.round(-.071,y+.016,z+.175,.216,.197,light,14)
 f.round(-.071,y+.016,z+.191,.107,0,gold,10,ECHO,.41)
 // Three enamel strips rise off the rim on short spring stems.
 for(let i=-1;i<=1;i++){
   const x=i*.286,h=i?.467:.804
   pin(f,x,y+.359,()=>{
     for(let j=0;j<5;j++){
       const point=n=>[x+.059*sin(n*1.132),y+.379+h*n/5]
       f.bar(...point(j),...point(j+1),z+.076,.086,.047,i?light:milk)
     }
   },NEEDLE)
 }
}
function coOp(s){
 const {core:c,fine:f}=s
 // Reconstructed from the 1973 catalogue. Only the wheels are original.
 const y=4.514,z=1.048
 for(let i of pair){
   const x=i*1.064,R=.679
   f.box(x,y-.747,z-.146,.127,.278,.297,copper)
   c.round(x,y,z,R,R-.146,ink,24)
   f.round(x,y,z+.017,R-.09,R-.151,silver,24)
   pin(f,x,y,()=>{
     for(let j=0;j<7;j++){
       const a=j*PI/7,u=(R-.097)*cos(a),v=(R-.097)*sin(a)
       f.bar(x-u,y-v,x+u,y+v,z+.043,.037,0,paper)
     }
     f.round(x+.171,y-.552,z+.061,.097,0,light,8,ECHO,.442)
   })
   f.round(x,y,z+.077,.117,0,copper,10)
   f.box(x,y,.562,.109,.118,.998,ink)
 }
 const A=[-1.064,y],B=[-.067,y],C=[.822,y+.763],D=[-.401,y+.663],
   K=[1.064,y],S=[-.533,y+.969]
 for(let [a,b]of [[A,B],[B,C],[C,D],[D,A],[B,S],[K,C],[C,[.731,y+1.031]]])
   c.bar(...a,...b,z+.112,.108,.113,0xdf4932)
 f.round(B[0],y,z+.193,.252,.192,gold,14)
 f.box(-.481,S[1],z+.103,.603,.152,.173,ink)
 f.bar(.667,y+1.028,1.052,y+1.103,z+.167,.091,.086,silver)
 f.bar(1.036,y+1.099,1.183,y+.937,z+.154,.112,.074,copper)
 f.round(.807,y+1.121,z+.207,.113,0,light,8,ECHO,.77)
}
const paper=0xf7edd9
function dress(s){
 const {core:c,fine:f}=s
 for(let i of pair){
   const x=i*2.806,y=3.588,z=1.041
   c.box(x,y-.028,.658,.414,.571,.706,jade,WOOD)
   c.round(x,y,z,.512,0,i>0?plum:jade,18)
   f.round(x,y,z+.022,.461,0,i>0?rose:mint,18)
   f.round(x,y,z+.044,.383,.361,paper,16)
   for(let j of pair)for(let k of pair)f.round(x+.121*j,y+.121*k,z+.053,.069,0,ink,8)
   for(let k of pair)f.bar(x-.113,y-.113*k,x+.113,y+.113*k,z+.073,.041,.021,cream)
   // Loose thread through one eye and into the trim.
   for(let n=0;n<5;n++){
     const q=p=>[x+i*.373+i*.367*p,y-.298*sin(p*.631)-.367]
     f.bar(...q(n),...q(n+1),z+.039,.047,0,i>0?cream:rose)
   }
 }
}
function turntable(s){
 const {core:c,fine:f}=s
 const z=.934,y=4.734
 c.box(0,y,.652,1.734,1.59,.504,copper,SEAM)
 c.round(0,y,z,1.314,0,ink,32)
 c.round(0,y,z+.018,1.303,1.231,light,32)
 for(let j=0;j<5;j++)f.round(0,y,z+.034,.538+j*.141,.518+j*.141,j%2?navy:smoke,28)
 pin(f,0,y,()=>{
   for(let k of pair){
     for(let j=0;j<4;j++){
       const a=k*1.571+.151*j
       const P=r=>[cos(a)*r,y+sin(a)*r]
       f.bar(...P(.511),...P(1.114),z+.05,.119-j*.021,0,j===0?blue:smoke)
     }
   }
   f.round(0,y,z+.077,.459,0,rose,21)
   f.round(0,y,z+.094,.387,.361,milk,21)
   f.bar(-.267,y-.123,.267,y-.123,z+.109,.072,0,cream)
   f.round(0,y+.233,z+.125,.086,0,light,7,ECHO,.483)
 })
 c.round(0,y,z+.141,.083,0,ink,8)
 // A needle from the electronics workshop. Never drops on the label.
 f.round(1.44,y+.433,.843,.244,0,ink,14)
 f.round(1.44,y+.433,1.102,.141,0,light,14)
 f.bar(1.44,y+.433,1.058,y-.317,1.139,.101,.092,cream)
 f.bar(1.052,y-.304,.754,y-.421,1.139,.117,.146,light)
 for(let i of pair){
   for(let j=0;j<3;j++){
     const L=2.124-j*.364
     f.box(i*(2.985-.139*j),3.696+j*.15,.637,L,.062,.119,j===1?cream:light,ECHO,'frlt',.552)
   }
 }
}
function sesame(s){
 const {core:c,fine:f}=s
 for(let i of pair){
   const x=i*3.161,y=3.372,z=1.138
   f.box(x,3.536,.819,.117,.706,.632,ink)
   c.round(x,y,z,.669,.159,hazel,21)
   c.round(x,y+.059,z+.019,.612,.217,0xd58030,21)
   f.round(x,y+.041,z+.041,.579,.312,gold,17,FLAT,.073,.113,2.911)
   for(let j=0;j<13;j++){
     const a=j*2.416+i,r=.366+.132*sin(j*4.52)**2
     const u=x+r*cos(a),v=y+.046+r*sin(a)
     f.bar(u,v,u+.091*sin(j),v+.091*cos(j),z+.067,.042,0,j%4?milk:cream)
   }
 }
}
function copies(s){
 const {core:c,fine:f}=s
 // Reams in the school colours, with the top sheet already folded.
 for(let i of pair){
   for(let n=0;n<3;n++){
     const x=i*(3.934-.133*n),y=3.052+.161*n,z=1.897+.029*n
     const tone=[navy,blue,mint][n]
     c.box(x,y,z-.671,1.281,.131,1.393,tone)
     f.box(x,y,z+.033,1.118,.092,.094,n===2?milk:cream)
   }
 }
 const p=[.9,4.516,2.224],a=[-.819,3.667,1.899],b=[-.066,3.629,2.193],
   h=[-.011,3.15,1.857],q=[.053,3.672,2.134],r=[.82,3.382,1.854]
 c.q(a,b,p,null,milk)
 c.q(b,h,p,null,blue)
 c.q(h,q,p,null,navy)
 c.q(q,r,p,null,paper)
 f.q(p,b,a,null,cream)
 f.q(p,r,q,null,blue)
}
function loaf(s){
 const {fine:f,core:c}=s,y=3.646,z=1.017
 // Stained glass from the bakery's 1930s oven surround.
 c.round(0,y,z,1.435,0,jade,24,FLAT,0,0,PI)
 c.round(0,y,z+.013,1.346,1.257,light,24,FLAT,.142,0,PI)
 c.round(0,y,z+.022,.625,0,cream,16,ECHO,.589,0,PI)
 for(let j=0;j<13;j++){
   const a=PI*(j+.5)/13
   f.bar(.739*cos(a),y+.739*sin(a),1.132*cos(a),y+1.132*sin(a),z+.07,.094,0,j%2?gold:cream)
 }
 for(let i of pair){
   const x=i*2.716
   c.bar(x-i*.311,y-.492,x+i*.342,y+.82,.759,.109,.113,gold)
   for(let j=0;j<5;j++){
     const u=x+.119*i*j,v=y+.202*j-.136
     f.bar(u-i*.117,v-.073,u+i*(j%2?-.299:.213),v+.179,.863,.142,0,j%2?light:cream)
   }
 }
}
function kite(s){
 const {core:c,fine:f}=s
 for(let i of pair){
   const x=i*2.995,y=i>0?5.543:4.391,z=i>0?1.17:.988
   c.box(x,y-.177,z*.5,.084,.092,z,ink)
   const N=[x+.116*i,y+.854,z],E=[x+.751,y+.232,z],S=[x-.153*i,y-1.169,z],W=[x-.727,y+.211,z],
     O=[x,y+.17,z+.391]
   c.q(S,E,O,null,i>0?gold:blue);c.q(E,N,O,null,i>0?blue:cream)
   c.q(N,W,O,null,i>0?rose:gold);c.q(W,S,O,null,i>0?cream:rose)
   f.bar(N[0],N[1],S[0],S[1],z-.036,.045,.073,ink)
   for(let j=0;j<5;j++){
     const a=t=>[S[0]+i*.182*t+.291*sin(i*.643*t),S[1]-.922*t/5]
     const [u,v]=a(j)
     f.bar(u,v,...a(j+1),z+.071,.039,0,paper)
     if(j%2){
       f.q([u-.227,v+.097,z+.044],[u-.179,v-.143,z+.052],[u,v,z+.034],null,cream,TAIL,[0,0,.5,0,1,1])
       f.q([u,v,z+.034],[u+.239,v-.147,z+.081],[u+.178,v+.076,z+.056],null,mint,TAIL,[0,1,.5,0,1,0])
     }
   }
 }
}
function late(s){
 const {core:c,fine:f}=s
 for(let i of pair){
   let X=i*3.172
   const chips=[wine,navy,copper,jade,plum]
   for(let j=0;j<5;j++){
     const col=chips[(i>0?j:4-j)]
     const h=.707+.317*sin(j*2.961+i)**2
     const x=X+.251*j*i,y=2.872+.5*h
     c.box(x,y,.669,.239,h,.571,col,WOOD)
     for(let k of pair)f.box(x,y+k*(h*.5-.094),.946,.231,.037,.073,light,FLAT,'f')
     if(j%2===1)f.round(x,y,.983,.072,0,light,7,ECHO,.43)
   }
   f.bar(X+i*1.206,2.917,X+i*1.621,3.576,.811,.228,.323,copper,WOOD)
   c.box(X+i*.766,2.855,.739,2.084,.139,.993,oak,WOOD)
 }
}
function feather(s){
 const {core:c,fine:f}=s,x=0,y=4.547,z=1.238
 c.box(0,y,.774,.193,1.273,.907,copper)
 for(let i of pair){
   for(let j=0;j<5;j++){
     const p=t=>[i*(.303+.334*t),y+.18+.153*t]
     const q=t=>[i*(.313+.256*t),y-.452+.183*t]
     const col=j===2?light:j%2?cream:milk
     let quad=[q(j),q(j+1),p(j+1),p(j)]
     if(i<0)quad.reverse()
     c.cut(...quad,z-.062*j,.151,col)
   }
 }
 c.cut([-.463,y+.226],[0,y-.861],[.431,y+.421],[.013,y+.627],z+.113,.164,navy)
 c.round(.113,y+.462,z+.238,.321,0,milk,14)
 c.round(.202,y+.51,z+.256,.071,0,ink,8)
 f.cut([.362,y+.394],[.702,y+.361],[.394,y+.533],null,z+.259,.083,light)
 for(let j of pair){
   const x=j*2.691
   c.box(x,4.596,.621,.816,1.216,.429,wine,WOOD)
   f.round(x,4.712,.868,.271,0,ink,16)
   f.box(x,4.321,.957,.419,.093,.417,cream)
   for(let i of pair)f.bar(x+i*.586,5.141,x,5.642,.631,.137,.798,navy)
 }
}
function soup(s){
 const {core:c,fine:f}=s,y=4.256,z=1.063
 c.box(0,y-.392,.693,.542,.542,.588,navy)
 c.bar(.552,y-.076,1.629,y+.791,z-.032,.132,.141,ink)
 c.round(1.612,y+.751,z,.121,0,gold,9)
 c.cut([-.667,y-.472],[.662,y-.472],[1.052,y+.143],[-1.013,y+.143],z,.119,light)
 f.bar(-.977,y+.094,1.048,y+.094,z+.107,.139,.091,cream)
 f.bar(-.569,y-.312,.569,y-.312,z+.111,.089,0,copper)
 for(let j=-3;j<=3;j++)f.round(j*.211,y-.116,z+.081,.059,0,j%2?jade:red,8)
 for(let i of pair)f.round(i*.211,y+.218,z,.116,0,chartreuse,8)
}
const editions={mugs:coffee,bike:coOp,sleeves:dress,discs:turntable,bagel:sesame,fix:copies,
 butter:loaf,kite,pub:late,flock:feather,spoon:soup}
export function pencil(s){
 const draw=editions[s.b.id]
 if(draw)draw(s)
}
