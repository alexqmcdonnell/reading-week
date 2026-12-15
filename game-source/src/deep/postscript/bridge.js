// The upper works are built independently from the hull. The little ship
// carried the crossing mail, a few passengers and everything Tuck needed
// to see out the winter. Things fall apart at the loading end first.
import {PI,TAU,cos,sin,mix,rng,ink as C} from './foundry.js'
import {deck} from './lines.js'
function bridge(a,b,L){
 const x=5.35
 // A varnished coaming under a green belt, glazed upper salon,
 // shallow copper roof and the remains of the compass bridge.
 b.rect(x,1.216,0,4.99,2.353,3.792,C.cream)
 b.rect(x,1.734,0,5.052,.883,3.850,C.carbon)
 b.rect(x,.341,0,5.102,.554,3.919,C.patina)
 for(const [h,t,w,d,c] of [
  [.18,.145,5.165,3.981,C.coal],[.62,.069,5.123,3.96,C.gold],
  [1.275,.082,5.194,4,C.pine],[2.167,.083,5.158,3.975,C.pine],
  [2.31,.084,5.239,4.061,C.post],[2.383,.097,5.566,4.348,C.lake],
  [2.443,.064,5.475,4.278,C.cream],[2.501,.098,5.277,4.111,C.glaze]]){
   b.rect(x,h,0,w,t,d,c)
 }
 // Tenon joints and distinct front, side and stern doors.
 for(const s of [-1,1]){
   const dz=s*1.936,dx=x+s*2.529,angle=s>0?0:PI
   for(let j=0;j<6;j++){
     const u=x+(j-2.5)*.819
     if(j===1){
       b.rect(u,1.196,s*1.97,.831,2.162,.1,C.soil)
       b.rect(u,1.174,s*2.032,.713,2.009,.058,C.pine)
       b.rect(u,.73,s*2.066,.509,.777,.026,C.edge)
       b.rect(u,.73,s*2.082,.472,.744,.017,C.pine)
       L.pane(u,1.733,2.067*s,angle,.49,.68,s<0)
       a.stud(u-.264,1.106,2.126*s,.055,C.gold)
       b.rect(u,.186,2.076*s,.94,.133,.313,C.rose)
       b.rect(u,.275,2.074*s,.874,.044,.286,C.pine)
     }else{
       L.pane(u,1.72,dz,angle,.764,.817,s<0&&j===4)
       b.rect(u,1.726,1.968*s,.038,.802,.028,C.pine)
       b.rect(u,1.937,1.961*s,.773,.026,.027,C.pine)
     }
     for(const h of [.696,.863,1.019,1.174])if(j!==1)b.rect(u,h,1.907*s,.798,.15,.039,j%3?C.cream:C.pearl)
     b.rect(u+.406,1.51,1.94*s,.069,1.596,.067,C.rose)
   }
   b.rect(x-2.456,1.622,dz,.089,1.373,.081,C.rose)
   for(let j=0;j<5;j++){
     const z=(j-2)*.742
     L.pane(dx,1.726,z,s*PI/2,.704,.816,s<0&&j<2)
     b.rect(dx+.031*s,1.72,z+.37,.073,.818,.061,C.pine)
     b.rect(dx+.032*s,s>0&&j===3?2.039:1.968,z,.059,.029,.718,C.rose)
   }
   b.rect(dx+.032*s,1.746,-1.85,.073,.818,.058,C.pine)
   for(const u of [-2.48,2.48])b.rect(x+u,1.186,1.914*s,.134,2.25,.141,C.pine)
   // A hand bent navigation lamp at either eave.
   a.post(7.142,2.48,s*1.747,.178,.166,C.iron,10,.149)
   a.post(7.142,2.628,s*1.747,.133,.184,s<0?C.post:C.cyan,12)
   a.post(7.142,2.812,s*1.747,.161,.066,C.gold,10,.132)
   a.stud(7.142,2.921,s*1.747,.057,C.gold)
   if(s<0)a.lifeRing(5.842,.857,-2.036,.301)
 }
 // A square skylight with a slightly lifted cover.
 b.rect(4.37,2.598,0,1.766,.173,1.596,C.iron)
 b.rect(4.37,2.701,0,1.789,.059,1.62,C.pine)
 b.rect(4.37,2.74,0,1.612,.04,1.414,C.lake)
 for(let i=0;i<5;i++)b.rect(4.37+(i-2)*.316,2.786,0,.051,.07,1.453,C.copper)
 b.rect(4.37,2.784,0,1.579,.061,.068,C.gold)
 // A helm, with its handles tipped with old brass. Burnished binnacle.
 a.section(6.53,2.507,0,C.patina,[[0,.231],[.109,.24],[.178,.117],[.673,.089],[.754,.129],[.819,0]],9)
 a.rail([6.24,3.24,0],[6.931,3.24,0],.054,C.brass,10)
 a.ring(6.363,3.24,0,.369,.041,C.rose,27,6)
 a.ring(6.363,3.24,0,.398,.012,C.honey,21,5)
 for(let j=0;j<8;j++){
   const k=TAU*j/8+.18
   a.rail([6.363,3.24,0],[6.363,3.24+.467*cos(k),.467*sin(k)],.021,C.pine,6)
   a.stud(6.363,3.24+.459*cos(k),.459*sin(k),.032,C.brass,6)
 }
 a.stud(6.325,3.24,0,.069,C.honey)
 a.section(6.992,2.547,0,C.brass,[[0,.182],[.132,.182],[.224,.109],[.54,.149],[.655,.211],[.833,.173],[.939,.092],[.961,0]],12)
 a.oval(6.849,3.364,0,.076,.129,.141,C.sky)
 // Lift an old gangway from the aft end.
 for(const s of [-1,1]){
    const z=1.098+s*.336
    a.pipe([[2.19,.16,z],[2.598,2.396,z],[2.653,2.805,z],[2.857,2.863,z],[2.981,2.561,z]],.038,C.gold,7)
 }
 for(let i=0;i<8;i++)b.rect(2.203+.051*i,.271+.299*i,1.104,.169,.066,.683,C.pine)
}

function coach(a,b,L){
 const x=-8.1,rand=rng('1912 mail sorter')
 b.rect(x,.42,0,5.53,.707,2.891,C.lake)
 b.rect(x,1.125,0,5.462,.926,2.743,C.cream)
 b.rect(x,1.372,0,5.478,.572,2.762,C.iron)
 b.rect(x,1.82,0,5.471,.364,2.796,C.cream)
 for(const [h,t,w,d,c] of [
  [.246,.093,5.634,2.946,C.iron],[.759,.077,5.58,2.961,C.gold],
  [1.076,.078,5.566,2.89,C.pine],[1.703,.077,5.542,2.88,C.pine],
  [1.924,.116,5.714,3.031,C.patina],[2.025,.119,5.944,3.267,C.rose]
 ])b.rect(x,h,0,w,t,d,c)
 // Only the postal side has bars. Moisture entering from the stern
 // has prised up some of the cap, leaving the hand sawn edges exposed.
 for(const s of [-1,1]){
   for(let i=0;i<7;i++){
     const u=x+(i-3)*.761
     if(i===5){
       b.rect(u,1.059,s*1.428,.717,1.731,.14,C.copper)
       for(let j=-1;j<=1;j++)b.rect(u+j*.217,1.067,1.513*s,.199,1.615,.078,j===0?C.soil:C.pine)
       for(const h of [.597,1.579])b.rect(u,h,1.569*s,.684,.085,.061,C.iron)
       a.ring(u-.218,1.058,1.586*s,.079,.012,C.brass,9,4)
     }else{
       L.pane(u,1.379,1.394*s,s>0?0:PI,.684,.549,i===0||i===1)
       if(s<0){
         for(const k of [-1,0,1])b.rect(u+k*.17,1.379,s*1.428,.029,.559,.03,C.gold)
       }
     }
     b.rect(u+.38,1.344,1.413*s,.075,1.149,.081,C.pine)
   }
   for(const u of [-2.69,2.69])b.rect(x+u,.998,s*1.409,.144,1.795,.124,C.rose)
   for(let i=0;i<3;i++){
     L.pane(x+s*2.756,1.385,(i-1)*.836,s*PI/2,.739,.525,i===0&&s>0)
   }
 }
 for(let i=0;i<15;i++){
   const z=(i-7)*.204,broken=i%4===2||i===1||i===8
   const X=broken?1+.631*rand():0
   const c=i%3===1?C.pine:C.copper
   b.rect(x+.5*X,2.105,z,5.869-X,.051,.194,c)
   if(broken)a.rail([x-2.95+X,2.091,z],[x-2.879,2.22+rand()*.28,z+rand()*.109],.077,c,4,.089,true)
 }
 // Drains and forward luggage rack.
 for(const s of [-1,1]){
   a.pipe([[-10.755,1.953,1.514*s],[-9.49,1.93,1.526*s],[-9.424,1.891,1.526*s],[-9.363,.28,1.554*s],[-9.421,.181,1.641*s]],.042,C.patina,7)
   a.rail([-8.016,2.279,.93*s],[-5.836,2.279,.93*s],.036,C.patina,6)
   for(const u of [-8.026,-5.847])a.post(u,2.126,.931*s,.042,.213,C.gold,6)
 }
 for(let i=0;i<9;i++)b.rect(-7.975+i*.269,2.16,0,.184,.072,1.858,C.edge)
 a.lifeRing(-5.247,.803,0,.279,PI/2)
}

function funnel(a,b){
 const x=-1.6
 b.rect(x,.289,0,2.01,.517,2.172,C.lake)
 b.rect(x,.538,0,2.09,.11,2.227,C.copper)
 // Gold against the lake, dark cap, banded brick red and cream. A stripe
 // has come loose near the rim. Inside stays dark even when the bell rings.
 const rows=[
  [.479,.939,C.coal],[.694,.901,C.iron],[.803,.809,C.patina],[1.178,.781,C.patina],
  [1.227,.777,C.gold],[1.373,.777,C.cream],[1.453,.777,C.ochre],[2.386,.765,C.ochre],
  [3.58,.765,C.ochre],[3.951,.766,C.ochre],[3.99,.766,C.cream],[4.166,.766,C.cream],
  [4.209,.766,C.post],[4.586,.766,C.post],[4.626,.766,C.lake],[4.848,.766,C.coal],
  [4.95,.796,C.carbon],[5.192,.796,C.coal],[5.239,.801,C.iron],
  [5.239,.708,C.iron],[5.204,.695,C.pitch],[4.103,.695,C.pitch],[1.14,.694,C.pitch],[1.109,0,C.pitch]]
 a.section(x,0,0,C.iron,rows.map(([h,r,c])=>[h,r,r,0,0,1,c]),24)
 for(const [h,r,w,c] of [[.689,.919,.038,C.pine],[1.178,.799,.029,C.brass],[2.032,.786,.017,C.honey],
   [3.822,.791,.018,C.honey],[4.769,.777,.026,C.brass],[5.22,.798,.035,C.copper]]){
    a.collar(x,h,0,r,w,c,23)
 }
 for(const s of [-1,1]){
    a.rail([x,4.738,s*.757],[-4.466,.11,s*2.608],.019,C.iron,5)
    a.rail([x+.421,4.724,s*.645],[2.096,.13,s*2.595],.017,C.patina,5)
    a.rail([x+.297,1.342,s*.703],[x+.294,4.857,s*.706],.016,C.iron,5)
 }
 // A ladder with offset rungs against the uptake.
 for(const s of [-1,1])a.rail([-2.456,.48,.212*s],[-2.456,5.176,.212*s],.026,C.patina,6)
 for(let j=0;j<14;j++)a.rail([-2.436,.819+j*.319,-.213],[-2.436,.819+j*.319,.213],.019,j%3?C.patina:C.brass,6)
 for(const h of [.624,1.818,3.73,4.943])for(const s of [-1,1])a.rail([-2.317,h,.207*s],[-2.479,h,.207*s],.026,C.iron,5)
 // Twin trumpet vents. One has wrenched around towards the stern.
 for(const s of [-1,1]){
    const x=.416,z=s*1.316,y=s<0?2.542:2.119
    a.post(x,.054,z,.314,.19,C.iron,12,.268)
    a.post(x,.201,z,.231,y-.172,C.cream,14)
    for(const h of [.309,.758,y-.147])a.collar(x,h,z,.228,.028,C.gold,13)
    a.at(x,y,z,[0,s<0?.177:2.51,0],()=>{
       a.pipe([[0,-.094,0],[.019,.107,0],[.075,.227,0],[.158,.303,0,.263],[.303,.366,0,.347],[.466,.391,0,.466]],.23,C.cream,14)
       a.ring(.481,.394,0,.46,.037,C.post,17,6)
       a.rail([.385,.394,0],[.456,.394,0],.334,C.post,16,.443)
       a.rail([.352,.394,0],[.386,.394,0],.303,C.rose,16,.347,true)
    })
 }
 // The little group of tuned voices behind the funnel.
 for(let k=0;k<3;k++){
   const z=(k-1)*.278,h=3.533+k*.28
   a.pipe([[-2.24,.307,z],[-2.716,.358,z],[-2.882,.678,z],[-2.882,h,z]],.056,C.copper,8)
   a.post(-2.882,h-.48,z,.122,.369,C.gold,10,.11)
   a.post(-2.882,h-.11,z,.092,.089,C.patina,9)
   a.post(-2.882,h-.007,z,.137,.072,C.brass,11,.106)
   a.stud(-2.882,h+.091,z,.059,C.cream)
 }
 a.rail([-2.868,1.832,-.461],[-2.868,1.832,.461],.054,C.iron,6)
 a.rail([-2.337,1.832,0],[-2.866,1.832,0],.047,C.iron,6)
}
export function upperDeck(yard,L){
 const {a,b,finish}=yard.batch('Bellwether Packet Co.')
 bridge(a,b,L);coach(a,b,L);funnel(a,b)
 finish()
}
