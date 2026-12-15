// A sign is part of the building. The maker's stamp reappears beside the
// lettering, on the frame and in the object jutting over the pavement.
import {SIGN,FLAT,WOOD} from './fabric.js'
import {ECHO} from './peal.js'
const paper=0xffedc4,white=0xffffff,brick=0x9b332b,gold=0xe6b159,
 red=0xa63631,brass=0xb27e3b,maroon=0x752337,caramel=0x98572e,
 pine=0x145048,mint=0x80ba96,green=0x216751,navy=0x1d374f,blue=0x265f74,
 black=0x1c262e,coal=0x1d2527,ochre=0xd49741,aqua=0x69bac1,peach=0xf99578,
 amber=0xffd252,cream=0xfff5d2,nickel=0x96a9b2,teal=0x398b83
const {sin,cos,PI}=Math
// W,H,Z,Y,join,edge,secondary,face
const boards={
 mugs:[4.72,.742,.782,3.251,'bowl',gold,red,cream],
 prints:[6.16,.608,.601,3.227,'type',gold,navy,paper],
 bike:[6.76,.61,.713,3.221,'race',coal,red,paper],
 sleeves:[5.013,.716,.842,3.253,'thread',pine,paper,peach],
 discs:[4.099,.748,1.087,3.248,'radio',black,amber,aqua],
 bagel:[5.176,.639,.814,3.198,'round',maroon,paper,brick],
 fix:[4.621,.619,2.051,3.103,'type',navy,paper,aqua],
 butter:[4.648,.697,1.12,3.228,'loaf',pine,amber,cream],
 kite:[5.043,.616,.854,3.21,'kite',maroon,red,paper],
 pub:[4.476,.724,1.618,3.147,'tavern',black,brass,paper],
 flock:[5.48,.646,.961,3.163,'bowl',navy,peach,paper],
 spoon:[4.83,.688,.836,3.213,'round',blue,amber,brick],
 maple:[4.822,.719,.766,3.217,'loaf',brick,cream,red],
 lifeguard:[4.117,.682,.761,3.205,'radio',navy,paper,amber],
 ferry:[6.225,.623,.761,3.121,'radio',navy,brass,cream],
 chippy:[4.861,.645,.756,3.225,'race',pine,paper,brick],
 dive:[5.095,.682,1.962,3.124,'bowl',pine,brass,paper],
 laundry:[5.333,.637,.759,3.113,'round',blue,paper,amber],
 nook:[4.912,.677,.727,3.226,'type',pine,cream,brass],
 wool:[4.956,.714,.827,3.225,'tavern',black,paper,ochre],
 covert:[4.06,.721,.721,3.248,'tavern',black,brass,pine],
 owl:[5.292,.697,.818,3.247,'thread',navy,brass,paper],
 dugout:[5.316,.617,.794,3.163,'baseball',maroon,cream,amber],
 apples:[4.496,.688,.771,3.171,'kite',brick,cream,amber],
 summit:[4.833,.638,.853,3.164,'race',navy,aqua,cream],
 union:[5.766,.714,2.226,3.953,'loaf',green,paper,brick],
 fm:[5.383,.684,2.213,3.873,'radio',maroon,cream,black],
 tuck:[6.055,.713,2.193,4.267,'thread',blue,paper,gold],
 reef:[6.257,.683,2.219,4.381,'loaf',pine,paper,amber],
 finch:[5.112,.676,.671,5.021,'loaf',pine,brass,paper],
 eden:[5.445,.647,.653,5.039,'bowl',maroon,brass,cream],
 lark:[5.027,.717,2.635,3.968,'baseball',maroon,cream,brass],
 harvey:[5.844,.587,2.241,3.877,'type',navy,mint,cream],
 common:[5.894,.648,2.323,3.921,'tavern',pine,paper,gold],
 gannet:[5.947,.611,2.219,3.846,'kite',maroon,paper,amber],
 till:[6.735,.71,2.36,3.918,'race',pine,paper,amber],
 botany:[5.286,.748,2.388,3.914,'thread',pine,brass,mint],
 geology:[5.094,.676,2.204,3.941,'kite',black,caramel,paper],
 aquatic:[5.47,.69,2.258,3.907,'round',navy,aqua,cream],
 astro:[4.571,.703,2.376,3.898,'radio',navy,aqua,paper],
 stars:[6.396,.702,2.416,3.928,'loaf',black,brass,amber],
 gallery:[5.524,.719,2.373,3.943,'type',black,cream,red],
 field:[5.192,.688,2.388,3.843,'radio',navy,cream,brass],
 chapel:[4.125,.637,1.143,5.067,'loaf',pine,brass,paper],
 arena:[5.493,.684,2.47,3.889,'baseball',0x092b25,0xdfbd86,paper],
 press:[5.358,.703,2.215,3.971,'type',navy,paper,brick],
 pavilion:[5.19,.716,2.278,3.917,'bowl',pine,cream,gold],
 rescue:[4.92,.614,.881,3.168,'round',red,cream,navy],
 boathouse:[4.987,.529,.911,3.179,'type',caramel,cream,amber],
 market:[6.557,.711,.983,3.262,'thread',maroon,gold,paper],
 mill:[5.297,.676,.994,3.202,'type',caramel,paper,green],
 bush:[4.861,.622,.859,3.183,'tavern',maroon,cream,amber],
 corral:[4.71,.645,.977,3.167,'type',caramel,cream,ochre],
 apiary:[5.11,.613,.832,3.158,'kite',black,amber,paper],
 rope:[4.01,.662,.968,3.184,'round',maroon,cream,black],
 hut:[4.867,.683,.952,3.158,'loaf',blue,paper,amber],
 granite:[5.118,.589,.818,3.172,'race',black,paper,mint],
 ropes:[4.746,.646,.92,3.162,'baseball',green,brass,cream],
 pier:[4.662,.632,.941,3.184,'kite',navy,paper,aqua],
 glass:[4.234,.592,.51,3.174,'thread',pine,mint,cream],
 orchid:[4.658,.633,.612,3.154,'round',pine,cream,peach]
}
export function mounted(s){
 const spec=boards[s.b.id]
 if(!spec)return false
 const [w,h,z,y,kind,body,detail,light]=spec
 const {b,core:c,fine:f}=s,l=w*.5,r=h*.5
 const left=z+.132,clear=z+.014
 // Two brackets tie the front of the sign to the wall, even seen from
 // the sides of deep overhanging verges and from the path underneath.
 const anchor=s.ribbon?1.881:.138
 const reach=z-anchor
 if(reach>.094)for(let i of [-1,1]){
   c.box(i*l*.799,y-.037,z-reach*.5,.178,h*.663,reach,body)
 }
 c.box(0,y,z,w+.23,h+.124,.239,body)
 if(kind==='round'||kind==='radio'||kind==='bowl'){
   for(let i of [-1,1]){
     const x=i*l
     if(i===1)c.round(x,y,clear,r+.092,0,body,10,FLAT,0,-PI*.5,PI*.5)
     else c.round(x,y,clear,r+.092,0,body,10,FLAT,0,PI*.5,PI*1.5)
     f.round(i*(l+.074),y,z+.121,r+.047,0,body,12)
     f.round(i*(l+.074),y,z+.135,r+.009,r-.03,detail,12,FLAT,.273)
     f.round(i*(l+.153),y,z+.15,.066,0,light,8,ECHO,.452)
     if(kind==='radio'){
       for(let k=-1;k<=1;k++){
         const len=(k?.303:.516)+r
         c.box(i*(l+.211+len*.5),y+k*.162,z,len,.109,.178,k?detail:light,ECHO)
       }
     }else if(kind==='bowl'){
       f.bar(0,y-r-.169,i*l*.762,y-r-.071,z-.041,.173,.147,body)
       f.bar(0,y+r+.138,i*l*.712,y+r+.064,z+.014,.132,.082,detail)
     }
   }
 }else if(kind==='race'||kind==='kite'||kind==='baseball'){
   for(let i of [-1,1]){
     const k=i*(l+.66)
     if(kind==='race'){
       const x=i*l
       for(let j=0;j<3;j++){
        const a=x+i*.211*j,b=y-r-.049,w=(h+.106)*.37
        f.bar(a,b,a+w,y+r+.09,z+.021,.134,.237,j===1?detail:light)
       }
     }else{
       const a=i*(l-.046),b=i*(l+.718)
       if(i===1)c.cut([a,y-r],[b,y],[a,y+r],null,z,.229,detail)
       else c.cut([a,y-r],[a,y+r],[b,y],null,z,.229,detail)
       f.round(i*(l+.273),y,left,.113,0,light,9,ECHO,.321)
       f.round(i*(l+.273),y,left+.014,.052,0,body,8)
     }
     if(kind==='baseball')for(let q of [-1,1]){
       f.bar(0,y+q*(r+.148),i*l,y+q*(r+.049),z-.079,.106,.122,light)
     }
   }
 }else if(kind==='thread'){
   for(let i of [-1,1]){
     const x=i*(l+.111)
     c.turn(x,y-r-.105,z,.131,.13,h+.21,8,detail)
     f.turn(x,y+r+.093,z,.17,.15,.091,8,light)
     f.turn(x,y-r-.166,z,.151,.178,.092,8,light)
   }
   for(let k=0;k<16;k++){
     const a=(k-7.5)*w/16
     f.box(a,y-r-.069,z,.003+w/16,.079,.096,k%2?light:detail)
   }
 }else if(kind==='type'){
   for(let i of [-1,1]){
    c.box(i*(l+.116),y,z,.216,h+.284,.334,detail)
    c.box(i*(l+.312),y,z,.127,h+.078,.254,light)
    f.box(0,y+i*(r+.071),z+.087,w-.097,.062,.116,detail)
   }
 }else{
   for(let i of [-1,1]){
     c.box(0,y+i*(r+.073),z-.024,w+.349,.09,.262,detail)
     if(kind==='tavern'){
       for(let j of [-1,1]){
        const x=(l+.092)*i
        c.box(x,y+(r-.046)*j,z,.273,.214,.263,detail)
        f.round(x,y+(r-.046)*j,z+.149,.066,0,body,8)
       }
       c.bar(i*(l-.528),y+.087,i*(l+.032),y+.511,z-.24,.123,.178,body,WOOD)
     }else{
       const u=i*(l+.104)
       f.turn(u,y-r-.113,z,.089,.09,h+.217,7,detail)
       f.turn(u,y+r+.043,z,.121,.071,.19,7,light)
     }
   }
 }
 c.panel(0,y,left+.024,w,h,white,SIGN,.86,b.letterUV)
 return true
}
