// A delivery box says where its owner is headed. Shared geometry for
// dozens of walkers, the actor's two hand anchors provide the handles.
import {port,honey,cream,spruce,brass,navy,leather} from './outfits.js'
const jackets=[port,spruce,navy,honey]
const {sin,cos}=Math
export function shipment(role){
 if(!role)return 'carry'
 if(/baker|cake|pastry|bagel|bread|cook/i.test(role))return 'crate-loaf'
 if(/cider|orchard|apple|harvest/i.test(role))return 'crate-cider'
 if(/garden|botan|plant|hortic|flower|greenhouse|naturalist/i.test(role))return 'crate-seed'
 if(/ferry|deckhand|fish trader|tuck harbour/i.test(role))return 'crate-post'
 if(/courier|mail|post/i.test(role))return 'crate-letter'
 if(/libra|history|writ|archiv|book|publish|poet/i.test(role))return 'crate-pages'
 return 'carry'
}
export function cargo(a,type,B,R,O){
 if(type==='crate-pages'){
   for(let i=0;i<5;i++)a.at(.019*sin(i*7),i*.057-.115,0,[0,-.118*cos(i*1.91),0],()=>{
     const c=jackets[(i+1)%4],w=.35-.013*i,d=.243-i*.006
     B(0,0,0,w,.051,d,cream)
     for(const h of [-1,1]){
       B(0,.026*h,0,w+.008,.007,d+.009,c)
       B(h*w*.364,0,-d*.5-.019,.011,.052,.004,brass,.002)
     }
     B(0,0,-d*.5-.006,w+.009,.054,.021,c,.007)
     B(-.016,.001,-d*.5-.019,.139-i*.013,.013,.004,cream,.001)
     B(w*.2,.001,-d*.5-.019,.009,.031,.004,brass,.001)
   })
   B(.073,-.16,-.046,.026,.086,.021,port,.002)
   return
 }
 if(type==='crate-letter'||type==='crate-post'){
   const c=type==='crate-post'?0x284f78:0xab3935
   B(0,-.026,0,.368,.162,.261,c,.014)
   B(0,.063,0,.384,.042,.277,c,.011)
   B(0,.038,0,.373,.013,.268,cream)
   for(const x of [-.115,.115]){
     B(x,.085,0,.023,.006,.272,brass)
     B(x,-.019,-.138,.023,.207,.009,brass)
     B(x,-.03,-.143,.037,.034,.007,leather)
   }
   B(0,-.03,-.133,.139,.085,.006,cream)
   for(const x of [-1,1])R([x*.067,.007,-.138],[0,-.046,-.138],.003,c)
   for(let j=0;j<3;j++)a.at(.027-.061*j,.092+j*.017,.019,[0,.173*j-.103,0],()=>{
     B(0,0,0,.178,.016,.096,cream)
     B(.064,.009,.026,.035,.003,.027,c,.001)
     B(-.043,.009,-.009,.057,.003,.007,leather,.001)
   })
   return
 }
 const bread=type==='crate-loaf',plants=type==='crate-seed'
 const wood=bread?0xa96836:plants?0x874f35:0xb16f41
 B(0,-.074,0,.372,.024,.264,wood)
 for(const n of [-1,1]){
   B(n*.184,0,0,.016,.164,.261,wood)
   for(let k=0;k<2;k++)B(0,-.046+.079*k,.129*n,.36,.061,.018,k?wood:0xba8558)
   for(const d of [-1,1])B(d*.152,-.005,.132*n,.023,.165,.024,cream)
 }
 B(0,.003,-.139,.163,.085,.008,bread?cream:plants?spruce:port)
 if(bread){
   B(0,.023,-.002,.351,.006,.245,cream)
   for(let k=0;k<3;k++)a.at((k-1)*.103,.117+.021*k,.014,[.363,0,(1-k)*.16],()=>{
     O(0,0,0,.049,.153,.052,0xd98534,13)
     for(let i=0;i<4;i++){
       const y=-.045+i*.047
       R([-.029,y,-.038],[.022,y+.026,-.042],.009,0xfac37d,.006,6)
     }
   })
   R([-.046,-.017,-.147],[.049,.027,-.147],.011,wood)
   for(let j=0;j<3;j++)O(-.023+.019*j,.009+.008*j,-.15,.011,.015,.006,wood,8)
 }else if(plants){
   for(let i=0;i<3;i++){
     const x=(i-1)*.107,h=.239-.084*Math.abs(i-1)
     a.section(x,0,0,0xbb5236,[[.014,.031],[.091,.047],[.093,.053],[.108,.054],[.109,.016]],9)
     R([x,.064,0],[x,h+.011,.004],.005,spruce,.003,5)
     for(let k=0;k<4;k++){
       const d=k*1.947+i,u=sin(d)*.048,v=cos(d)*.039
       a.at(x+u*.81,h-.077+k*.023,v*.81,[0,d,0],()=>{
         R([0,0,-.042],[0,.016,.021],.011,k%2?0x3f804f:0x7f963b,.019,5)
         R([0,.016,.021],[0,.029,.053],.019,k%2?0x3f804f:0x7f963b,.002,5)
       })
     }
     O(x,h+.019,0,.024,.025,.023,i===1?honey:0xca4e3a,7)
   }
   R([0,-.019,-.146],[0,.025,-.146],.005,cream)
   for(const d of [-1,1])R([0,.003,-.146],[.034*d,.021,-.146],.009,cream)
 }else{
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     const x=(i-1.5)*.081,z=(j-1)*.081,y=.069+.017*cos(i*7+j*5)
     O(x,y,z,.042,.041,.042,[0xc44129,0xd59a28,0xa52c21,0x92a13a][(i*5+j*3)%4],9)
     R([x,y+.029,z],[x+.011,y+.059,z],.004,leather,.003,4)
     O(x+.017,y+.043,z,.019,.007,.011,0x57862a,6)
   }
   O(0,0,-.145,.024,.023,.006,cream,7)
   R([0,.019,-.151],[.013,.032,-.151],.005,cream)
 }
}
