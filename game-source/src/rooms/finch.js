// The northeast room at Finch House. The gramophone, the keepsakes and
// the changing things on the desk share the local coordinates below.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,tile,honey,navy,clay,moss,WOOD,LINEN,FLATINK,tau} from './studio.js'
import {legs,book,cup,leaves} from './home.js'
import {drape} from './drape.js'
const {sin,cos,PI}=Math
const sides=[-1,1],elm=0x8e4b2b,teal=0x215858,linen=0xffddad,currant=0xac2f34
function wall(s,o){
 const {w,h=3.45}=o
 s.box(0,h*.5,0,w,h,.212,0xb8cebe,LINEN)
 for(const k of sides){
   s.box(0,.57,k*.105,w,1.121,.086,teal,WOOD)
   s.box(0,.121,k*.141,w,.169,.09,walnut,WOOD)
   s.box(0,1.098,k*.132,w,.081,.122,elm,WOOD)
   s.box(0,1.041,k*.155,w,.023,.046,brass)
   s.box(0,2.455,k*.104,w,.123,.078,oak,WOOD)
   const n=Math.round(w/.633)
   for(let i=0;i<n;i++)s.box(((i+.5)/n-.5)*w,.619,k*.154,.043,.828,.017,spruce,WOOD)
 }
 s.box(0,h-.108,0,w,.186,.245,teal,WOOD)
 s.box(0,h-.201,0,w,.04,.27,brass)
 s.box(0,h-.028,0,w,.101,.319,walnut,WOOD)
 for(const a of sides)s.box(a*(w*.5-.068),h*.5,0,.162,h,.276,walnut,WOOD)
 s.spot(0,0,w*.614,.346,.536)
}
function frame(s){
 // Front is -Z. Leave the middle unobstructed even at the corners.
 s.box(0,1.649,-.046,4.376,3.027,.092,0x245953,WOOD)
 s.box(0,.099,.231,4.621,.142,.684,oak,WOOD)
 s.box(0,.145,.562,4.634,.029,.046,brass)
 s.box(0,3.229,.239,4.586,.194,.678,elm,WOOD)
 s.box(0,3.26,.566,4.64,.073,.058,ash,WOOD)
 s.box(0,3.199,.578,4.652,.031,.032,brass)
 s.box(0,3.142,.381,4.141,.021,.183,cream,FLATINK,'u',.971)
 for(const k of sides){
   s.box(k*2.211,1.676,.204,.161,3.126,.581,elm,WOOD)
   s.box(k*2.181,1.668,.493,.098,3.117,.097,ash,WOOD)
   s.box(k*2.185,1.627,.546,.027,2.626,.024,brass)
   for(const v of [.241,3.043]){
     s.box(k*2.232,v,.488,.186,.149,.134,oak,WOOD)
     s.round(k*2.205,v,.559,.043,0,brass,9)
   }
   s.halo(k*.928,3.116,.476,.801,.083)
 }
 s.dust(0,1.6,.736,4.438,2.825,.641,16)
 s.spot(0,.448,3.323,.579,.58)
}
function entry(s){
 const span=3.08
 for(const k of sides){
   const x=k*(span*.5-.013)
   s.box(x,1.529,0,.154,3.01,.387,elm,WOOD)
   s.box(x-k*.072,1.514,0,.042,3.029,.318,pine,WOOD)
   s.box(x,1.518,.19,.039,2.663,.028,brass)
   s.box(x,2.798,0,.261,.357,.459,walnut,WOOD)
   s.box(x,.24,0,.239,.452,.428,walnut,WOOD)
   s.round(x,2.83,.235,.066,0,honey,8)
 }
 s.box(0,3.13,0,3.226,.615,.323,walnut,WOOD)
 s.box(0,2.875,0,3.409,.103,.419,ash,WOOD)
 s.box(0,3.383,0,3.424,.117,.466,elm,WOOD)
 s.box(0,2.94,0,3.261,.031,.403,brass)
 s.box(0,3.152,.175,3,.347,.043,teal,WOOD)
 // A gilt key with a little felt tassel above the open door.
 s.round(-.36,3.151,.213,.139,.088,honey,17)
 s.box(.093,3.155,.218,.69,.057,.035,honey)
 for(const i of [0,1])s.box(.394-i*.123,3.101,.211,.053,.124,.03,honey)
 s.pole([-.453,3.133,.247],[-.624,3.04,.26],.013,linen)
 s.turn(-.632,2.786,.257,.073,.021,.251,8,currant,LINEN)
 for(const k of sides)for(let j=0;j<4;j++){
   const x=(.812+.175*j)*k
   s.round(x,3.152,.201,.056,0,cream,7,FLATINK,.951)
   s.halo(x,3.152,.206,.121,.147)
 }
 s.box(0,2.811,0,.644,.034,.159,cream,FLATINK,'u',.916)
}
function desk(s){
 s.spot(0,.051,1.877,.821,.515)
 legs(s,0,.023,0,2.681,.677,.966,.098,walnut)
 s.box(0,.657,0,2.531,.125,.801,elm,WOOD)
 s.cushion(0,.751,0,2.7,.08,.984,ash,WOOD,.033)
 for(const k of sides){
   const x=.942*k
   s.box(x,.422,0,.673,.558,.806,oak,WOOD)
   for(let i=0;i<3;i++){
     s.box(x,.23+i*.184,.414,.592,.162,.059,teal,WOOD)
     s.box(x,.239+i*.184,.449,.212,.043,.067,brass)
   }
   s.box(x,.689,.421,.472,.016,.023,brass)
 }
 cup(s,-1.021,.791,.131,port,true)
 s.at(1.039,-.11,-.44,()=>{
   s.turn(0,.791,0,.089,.121,.168,10,teal,LINEN)
   s.turn(0,.923,0,.129,.128,.034,10,sea)
   leaves(s,0,.952,0,.311,16,true)
 })
 s.halo(-.521,1.162,.092,.477,.234)
 s.spot(-.521,.052,.523,.414,.216,.792,true)
 s.dust(-.566,1.506,.021,.66,.971,.716,8)
}
function bed(s){
 blanket(s)
 s.spot(0,.033,1.581,1.074,.629)
 legs(s,0,.029,0,2.487,.31,1.398,.116,walnut)
 s.box(0,.301,0,2.494,.201,1.388,elm,WOOD)
 s.box(0,.334,0,2.507,.031,1.394,brass)
 s.cushion(0,.454,0,2.332,.189,1.321,paper,LINEN,.086)
 for(const k of sides){
   const y=k<0?.933:.508
   s.box(k*1.192,.324,0,.109,.427,1.394,walnut,WOOD)
   s.box(k*1.19,y+.023,0,.106,.1,1.417,elm,WOOD)
   if(k<0)for(let j=-5;j<=5;j++)s.turn(-1.19,.431,j*.119,.022,.022,.459,6,ash,WOOD)
   for(const v of sides){
     s.turn(k*1.19,.026,v*.667,.063,.061,y+.087,9,oak,WOOD)
     s.oval(k*1.19,y+.127,v*.667,.079,.078,.079,brass,8)
   }
 }
 s.cushion(-.802,.619,-.052,.543,.178,.908,paper,LINEN,.086)
 s.cushion(-.802,.608,-.052,.56,.025,.934,linen,LINEN,.024)
 s.cushion(-.891,.741,-.477,.332,.427,.237,sea,LINEN,.069)
 s.box(-.891,.776,-.352,.262,.058,.022,cream,LINEN)
 s.cushion(.296,.594,0,1.603,.088,1.359,teal,LINEN)
 s.box(.296,.517,.68,1.571,.217,.051,spruce,LINEN)
 for(let i=0;i<16;i++){
   const x=-.429+.097*i
   s.box(x,.512,.713,.044,.207,.021,i%4===0?honey:i%3?sea:teal,LINEN)
 }
}
export function decorate(l){
 const {put,block,lamp,glow,rug,plant}=l
 function wallAt(x,z,r,w){
   put('finchWall',x,z,r,{w});block(x,z,w,.224,r,3.45)
 }
 wallAt(11.047,.373,0,8.42)
 wallAt(6.867,-6.468,W,4.556)
 wallAt(6.867,-.34,W,1.54)
 put('finchEntry',6.867,-2.65,W)
 put('finchPlaque',2.014,-2.653)
 glow(2.09,-2.774,2.97,3.257,.847)
 put('finchScraps',6.867,-6.457,W)
 put('finchScraps',10.917,.374,0,{back:true})
 block(6.867,-2.65,3.079,.265,W,3.444,'furniture',2.78)
 glow(6.241,-2.61,2.729,4.012,.81)
 put('finchDisplay',11,.11,N)
 block(11,-.171,4.503,.576,0,3.174)
 glow(11,-.846,2.57,3.964,1.127)
 put('finchGuest',13.483,-6.741,-.9896)
 block(13.483,-6.741,.806,.704,-.9896,.721)
 put('finchNight',8.986,-7.576)
 block(8.986,-7.576,.719,.689,0,.697)
 put('finchLight',10.333,-8.537)
 put('finchShelf',7.745,.373,N,{id:'shore'})
 put('finchShelf',14.221,.373,N,{id:'night'})
 put('finchBed',10.83,-7.574)
 block(10.83,-7.574,2.482,1.365,0,.554)
 put('finchDesk',14.237,-3.354,W)
 block(14.237,-3.354,2.601,.903,W,.795)
 glow(13.734,-2.33,1.316,3.781,1.16)
 block(7.406,-5.984,2.19,.704,E,.99)
 rug(11.046,-3.536,4.604,4.776,0,'woven',{c:port,edge:cream})
 rug(6.866,-2.652,2.571,1.4,W,'field',{c:teal,edge:honey})
 rug(3.872,-2.996,3.725,1.512,0,'field',{c:port,edge:honey})
 plant(14.044,-7.783,0,2.283,clay)
 plant(14.462,-.573,0,1.419,cream)
 lamp(8.767,-7.259,2.496,3.681,'dome',{c:copper})
}
export const finchArt={finchPlaque:plaque,finchScraps:scraps,finchLight:garland,finchNight:radioClock,finchShelf:details,finchGuest:guest,finchWall:wall,finchDisplay:frame,finchEntry:entry,finchBed:bed,finchDesk:desk}

function blanket(s){
 // The moving quilt is sewn over the linen underside. A short bellows
 // under the shoulders lets the whole top rise with a sleeping breath.
 const p=s.room.plan.g.player
 s.moving(1.103,.637,0,(m,t)=>{
   const rest=p.nap||0
   m.scale.x=.862+.039*rest
   m.scale.y=.057+rest*(.369+.014*cos(t*3.71))
 },q=>{
   const nx=22,nz=16
   const side=[.008,.169,.413,.612,.764,.873,.946,.969,.994,.971,.927,.878,.739,.561,.387,.159,.009]
   function spot(i,j){
     const u=i/nx,v=j/nz
     const h=side[j]*(i<2?.387*i:.817+.167*u)+.017*(1-cos(i*3.88))*side[j]
     return [-1.626*u,h,-.679+1.358*v]
   }
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const x=i%7,z=(j+1)%7
     const colour=i===21?cream:i===20?currant:i===19?honey:i<2?pine:
       (x===1||z===1)?(x===z?honey:0xc6e1c8):(x<3||z<3)?sea:(x+z)%2?teal:spruce
     q.q(spot(i,j),spot(i+1,j),spot(i+1,j+1),spot(i,j+1),colour,LINEN,null,.191)
   }
   for(let i=0;i<nz;i++){
     const x=spot(nx,i),z=spot(nx,i+1)
     q.q(x,[x[0],-.031,x[2]],[z[0],-.031,z[2]],z,port,LINEN)
   }
   for(let i=1;i<16;i++){
     const a=spot(19,i)
     q.box(a[0],a[1]+.002,a[2],.058,.046,.031,cream,LINEN)
   }
 })
}
function guest(s){
 s.spot(0,0,.69,.581,.632)
 legs(s,0,.021,0,.78,.241,.728,.071,walnut)
 s.box(0,.228,0,.696,.109,.668,walnut,WOOD)
 s.cushion(0,.362,.061,.699,.211,.661,currant,LINEN,.089)
 s.cushion(0,.688,-.286,.714,.877,.202,currant,LINEN,.081)
 s.cushion(0,.738,-.166,.562,.646,.151,port,LINEN,.084)
 for(const k of sides){
   const x=k*.362
   s.cushion(x,.489,0,.138,.467,.759,port,LINEN,.051)
   s.box(x,.702,.039,.124,.031,.641,elm,WOOD)
   for(const j of [-1,0,1])s.round(x,.371+.069*j,.378,.014,0,brass,6)
   for(const u of sides)s.round(.122*k,.743+.114*u,-.084,.027,.008,honey,8)
 }
}
function radioClock(s){
 s.spot(0,0,.561,.601,.53)
 legs(s,0,.026,0,.674,.611,.721,.057,walnut)
 s.box(0,.487,0,.668,.28,.661,oak,WOOD)
 s.box(0,.505,.326,.547,.167,.079,teal,WOOD)
 s.round(0,.506,.378,.04,0,brass,8)
 s.box(0,.659,0,.748,.071,.722,ash,WOOD)
 s.box(0,.184,0,.61,.032,.652,elm,WOOD)
 for(let i=0;i<3;i++)book(s,0,.203+i*.047,.14-.04*i,.381,.27,[navy,honey,clay][i])
 cup(s,-.136,.696,.172,cream,true)
 // Twin bells and three independently moving hands.
 s.at(.083,-.094,.501,()=>{
   const y=.933
   for(const k of sides){
     s.pole([.073*k,y-.101,0],[.102*k,.695,0],.021,walnut,5)
     s.oval(.073*k,y+.133,0,.076,.046,.06,honey,8)
   }
   s.oval(0,y,0,.163,.166,.091,currant,14)
   s.round(0,y,.082,.157,0,brass,20)
   s.round(0,y,.09,.141,0,paper,20)
   for(let j=0;j<12;j++){
     const a=tau*j/12
     s.bar(.101*sin(a),y+.101*cos(a),.121*sin(a),y+.121*cos(a),.098,.008,.009,navy)
   }
   for(const k of [1,12]){
     const d=k===1?.082:.116
     s.moving(0,y,.103+d*.053,(m,t,yaw,day,hour)=>{
       m.rotation.z=-(hour??15)*PI/6*k
     },w=>w.box(0,d*.5,0,k===1?.019:.012,d,.009,k===1?navy:port))
   }
   s.round(0,y,.124,.018,0,port,7)
   s.halo(0,y,.149,.151,.097)
 })
}
function garland(s){
 // Small firefly bulbs threaded over the transom. Dust in their light
 // is held in the same transparent pass as all the other Finch lanterns.
 const x0=-3.42,y0=3.899,z=.183
 const arc=t=>[x0+6.84*t,y0-.243*sin(t*PI*3)-.368*sin(PI*t),z+.041*sin(t*PI*4)]
 let a=arc(0)
 for(let i=1;i<=27;i++){
   const p=arc(i/27)
   s.pole(a,p,.013,walnut,4)
   const [x,y,b]=p
   s.turn(x,y-.056,b,.022,.021,.057,5,brass)
   s.oval(x,y-.082,b,.032,.044,.032,i%3?0xffb739:0xffefbd,6,.997)
   s.halo(x,y-.08,b,.192,.311)
   a=p
 }
 const r=1.378
 s.pole([-r,3.872,.042],[r,3.872,.042],.032,oak,7)
 for(const k of sides){
   s.oval(r*k,3.872,.042,.083,.081,.069,brass,8)
   drape(s,k*1.282,.492,.041,.56,3.379,k,0xaa3c35,12)
 }
}
function details(s,o){
 // An alcove of borrowed things.
 s.picture(-.042,1.752,.177,.778,.399,o.id,ash)
 s.box(0,1.394,.29,1.062,.044,.438,ash,WOOD)
 for(let i=0;i<3;i++)book(s,-.196,1.418+i*.047,.361,.303,.174,[currant,cream,navy][i])
 s.turn(.27,1.418,.357,.089,.109,.166,9,clay)
 leaves(s,.27,1.576,.357,.266,9,true)
 for(const x of [-.409,.409])s.pole([x,1.385,.419],[x,1.16,.169],.017,oak)
}

function badge(s,x,y,z,d){
 // Little portrait in the yellow jacket, cut by the occupant's mum.
 s.round(x,y,z,.412,0,cream,28,FLATINK,.164)
 s.round(x,y,z+.002,.397,.374,brass,26)
 s.round(x,y+.013,z+.006,.231,0,walnut,18)
 for(const k of sides){
   s.round(x+k*.191,y-.036,z+.008,.046,0,0xc87954,9)
   s.round(x+k*.019,y-.208,z+.012,.128,0,honey,10)
   s.bar(x+k*.134,y-.206,x+k*.152,y-.29,z+.02,.063,.012,cream)
   s.box(x+k*.108,y-.243,z+.02,.037,.134,.016,sea)
 }
 s.round(x,y-.011,z+.017,.191,0,0xd58961,17)
 for(const k of sides){
   s.round(x+k*.078,y-.036,z+.023,.022,0,ink,7)
   s.round(x+k*.121,y-.087,z+.022,.028,0,0xc6604a,9)
 }
 s.round(x,y-.054,z+.022,.057,.04,port,9,FLATINK,0,PI*1.16,PI*1.86)
 s.box(x,y-.181,z+.041,.234,.048,.017,port)
 s.bar(x+.108*d,y-.181,x+.19*d,y-.219,z+.05,.044,.008,currant)
 s.round(x,y+.091,z+.026,.212,0,0xc22321,18,FLATINK,.183,0,PI)
 s.box(x,y+.078,z+.038,.473,.098,.024,currant,LINEN)
 for(let i=0;i<13;i++)s.box(x+.036*(i-6),y+.078,z+.056,.011,.087,.014,port,LINEN)
 s.box(x+.096*d,y+.081,z+.069,.101,.075,.019,paper)
 s.round(x+.096*d,y+.081,z+.086,.022,0,honey,9)
}
function plaque(s){
 const y=3.022
 for(const k of sides){
   s.pole([.783*k,y+.092,0],[.783*k,s.b.ceiling,0],.021,walnut,6)
   s.oval(.783*k,y+.43,0,.048,.081,.047,brass,7)
 }
 s.cushion(0,y,0,2.307,.884,.121,walnut,WOOD,.069)
 for(const k of sides)s.at(0,0,k<0?PI:0,()=>{
   s.box(0,y,.069,2.206,.774,.025,brass)
   s.box(0,y,.091,2.16,.738,.032,teal,WOOD)
   const a=-.471*k
   s.round(a,y,.119,.471,0,walnut,32)
   s.round(a,y,.127,.443,0,honey,32)
   badge(s,a,y,.138,k)
   s.box(.463*k,y,.133,.782,.133,.036,0xffcd4d,FLATINK,litSides,.572)
   for(const j of sides)s.bar(.605*k,y+.214*j,.901*k,y,.138,.127,.034,honey)
   for(let n=-1;n<=1;n++)s.round(-1.005*k,y+n*.146,.138,.031,0,cream,8,FLATINK,.916)
 })
}
const litSides='fbrltu'
function scraps(s,o){
 const n=o.back?7:4
 const w=o.back?6.344:3.36
 const artwork=o.back?['glass','shore','bird','stars','fall','flower','lake']:['grand','loon','night','trees']
 let last=[-w*.5,2.131,.164]
 for(let i=0;i<n;i++){
   const x=w*((i+.5)/n-.5)
   const h=2.124-.241*sin((i+.5)/n*PI)
   const next=[x,h,.241]
   s.pole(last,next,.009,walnut,5)
   const w0=.679+.071*sin(i*3.1)
   s.box(x,h-.231,.247,w0,.481,.042,paper)
   s.picture(x,h-.201,.272,w0*.892,.324,artwork[i],null,.188)
   s.box(x-.065,h,.286,.041,.157,.041,oak,WOOD)
   s.box(x-.067,h+.034,.307,.05,.019,.008,brass)
   last=next
 }
 s.pole(last,[w*.5,2.131,.164],.01,walnut)
}
