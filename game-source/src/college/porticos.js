// Cantilevers of different schools. Each section is a closed skin from
// a common spring line inside the wall to an individually set verge.
// Along a curved front, both roof pitch and projection change in plan.
import {WOOD,SEAM,FLAT} from './fabric.js'
import {ECHO,BASKET} from './peal.js'
const {PI,sin,cos,abs,max,min}=Math
const iron=0x25353c,ink=0x1a3031,cream=0xffefd3,stone=0xe3d5bb,copper=0x438d79,
 brass=0xb38140,tan=0xbe8b5c,caramel=0xa15d2e,russet=0xb54232,gold=0xf5b449,amber=0xffbf66,
 fir=0x375045,leaf=0x789744,red=0x892e32,blue=0x234968,deep=0x143849,aqua=0x449095,
 lake=0x32626b,petal=0xdd7261,warm=0xffdaac
// [width, #bays, thick, top, lining, edge, projection and elevation]
const designs={
 till:[15.54,14,.281,stone,ink,[cream,copper],(a,i)=>[2.16+.822*a,3.81+1.436*max(0,a-.44)]],
 botany:[14.08,24,.104,fir,leaf,[copper,leaf],(a,i)=>[2.2+.638*(1-a),3.77+.358*(i%2)+.58*a*a]],
 geology:[12.77,14,.356,iron,tan,[caramel,stone,iron],(a,i)=>[1.407+.707*abs(sin(a*3.76)),3.874+a*.42+.116*cos(i*1.779)]],
 aquatic:[15.93,26,.175,lake,aqua,[aqua,blue],(a,i,t)=>[2.215+.374*cos(t*7.13),3.962+.347*sin(t*5.416)]],
 gallery:[14.044,12,.184,cream,iron,[0x3e7b75,red,gold,cream,aqua],(a,i,t)=>[1.984+.457*(t+.58)+.189*(i%2),3.726+.389*(i%2)+.376*a]],
 arena:[14.457,14,.231,0x113f2f,0x092b25,[0xdfbd86,0x113f2f],(a,i)=>[3.128-.961*a*a,3.841+.414*a*a]],
 common:[14.94,8,.337,fir,tan,[caramel,brass],(a,i)=>[2.297+.54*(1-a),3.892+1.174*max(0,a-.311)]],
 gannet:[15.746,10,.211,blue,cream,[stone,russet],(a,i)=>[1.946+.688*a,3.751+.735*abs(sin(a*PI))]],
 harvey:[14.753,9,.197,iron,stone,[warm,blue],(a,i,t)=>[2.467-.556*t,3.836+.364*(1-t)]],
 field:[12.388,10,.194,deep,tan,[lake,cream],(a,i)=>[2.367+.192*(i%2),3.843+.267*abs(sin(a*6.28))]],
 pavilion:[18.937,24,.201,fir,caramel,[tan,gold],(a,i)=>[2.823-.617*a,3.79+.725*(1-a)*cos(i*PI/8)]],
 stars:[10.174,16,.253,ink,red,[copper,brass],(a,i)=>[2.519-.407*a*a,3.994-.157*a*a]]
}
function shell(s,[W,n,h,roof,lining,edge,turn]){
 const {core:c,fine:f,b}=s
 const id=b.id,chiseled=id==='geology',flower=id==='botany',studio=id==='gallery'
 const rise=chiseled?4.15:flower?4.361:3.987
 const step=W/n
 const nose=i=>{
   const t=2*i/n-1,[z,y]=turn(abs(t),i,t)
   return [t*W*.5,y,abs(t)*W<6.9?min(z,2.078):z]
 }
 const drop=([x,y,z],d=h)=>[x,y-d,z]
 const at=i=>[-W*.5+step*i,rise,.172]
 for(let i=0;i<n;i++){
   const A=nose(i),B=nose(i+1),P=at(i),Q=at(i+1)
   const col=edge[i%edge.length]
   c.q(A,B,Q,P,chiseled||studio?col:roof,SEAM)
   c.q(drop(A),drop(P),drop(Q),drop(B),i%2?lining:roof,id==='common'?WOOD:FLAT)
   c.q(drop(A),drop(B),B,A,col)
   if(!i)c.q(A,P,drop(P),drop(A),col)
   if(i===n-1)c.q(Q,B,drop(B),drop(Q),col)
   const strip=([x,y,z],w)=>[x,y-h+w,z+.021]
   f.q(strip(A,.037),strip(B,.037),strip(B,.101),strip(A,.101),flower?warm:cream,FLAT,null,.286)
   if(flower||studio||i%3===1){
     const r=flower?.068:.099
     f.q([A[0]-r,A[1]+.019,A[2]],[A[0]+r,A[1]+.019,A[2]],
       [P[0]+r,rise+.019,P[2]],[P[0]-r,rise+.019,P[2]],flower?tan:iron)
     f.q([P[0]-r,rise-h-.018,P[2]],[P[0]+r,rise-h-.018,P[2]],
       [A[0]+r,A[1]-h-.018,A[2]],[A[0]-r,A[1]-h-.018,A[2]],flower?tan:iron)
   }
   if(flower&&i%2===0){
     f.turn(A[0],A[1]-.283,A[2]-.087,.117,.131,.219,6,petal,BASKET)
     f.turn(A[0],A[1]-.396,A[2]-.087,.074,.109,.118,6,warm,ECHO,0,true,.623)
   }
 }
 // Side returns and slender central stay. It must still be possible
 // to see well into the lecture room from either side of the door.
 c.box(0,3.643,1.02,min(W-.27,7.168),.139,1.884,lining)
 for(let side of [-1,1]){
   const x=side*min(3.777,W*.283)
   c.box(x,3.718,.964,.203,.445,1.876,edge[0])
   f.box(x,3.478,1.563,.179,.099,.353,amber,ECHO,'ufrl',.631)
 }
}
export function portico(s){
 const plan=designs[s.b.id]
 if(plan)shell(s,plan)
 return !!plan
}
