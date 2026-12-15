// Bellwether from the inside. All of this is cut from the same masonry
// and timber plate as the street. A surface specifies how many metres of
// the real wall the printer's block spans and which way the grain runs.
import {STONE,BRICK,SEAM,WOOD,BOARD,ASHLAR,PARQUET,FLAT} from './fabric.js'
const {cos,sin,PI,max,min,round,abs}=Math
const ink=0x233136,brass=0xe2ab5c,honey=0xffca73,ivory=0xffedce,
 espresso=0x432a28,copper=0xbb6637,oak=0xad6d43,walnut=0x653329,ash=0xffd9a3,spruce=0x1d523f,
 claret=0x812d32,vermilion=0xb6402a,navy=0x253d57
function surface(mat,paint,w=4,d=w,angle=0){
 const a=angle*PI/180,c=cos(a),t=sin(a)
 return {mat,paint,u:c/w,v:t/w,r:-t/d,s:c/d}
}
const milk=surface(FLAT,ivory)
const strip=(ink,angle=0,pitch=4)=>surface(PARQUET,ink,4.61,pitch,angle)
const plank=(ink,angle=0)=>surface(WOOD,ink,4.19,4.5,angle)
const quarry=(ink,angle=0,span=4.8)=>surface(ASHLAR,ink,span,span*1.34,angle)
const rubble=(ink,angle=0)=>surface(STONE,ink,4.12,4.8,angle)
const brick=(ink,angle=0,span=3.75)=>surface(BRICK,ink,span,span,angle)
const enamel=(ink,span=2.21)=>surface(ASHLAR,ink,span,span*1.5)
const bead=(ink,angle=90)=>surface(BOARD,ink,3.55,2.42,angle)
const tin=(ink,angle=0)=>surface(SEAM,ink,2.49,4.5,angle)
const chalk=ink=>surface(FLAT,ink)

// Matching sets of varnish, jambs, edge paint, narrow inlay and cornice.
const redware=[claret,0xe9af6f,espresso,honey,ivory]
const cobbler=[0x263e54,0xb57249,navy,0xe6b75b,ivory]
const billiards=[0x24503f,walnut,espresso,brass,0x5f3428]
const civil=[0x255251,0xdbc7a4,0x413535,brass,0xeccda0]
const folio=[0x70402c,0x9c583a,espresso,brass,0x296055]
const cherry=[claret,ivory,0x462539,brass,claret]
const dye=[0x317668,0xf2c78a,0x213738,0xf0bc69,0xc0d3ba]
const forge=[0x354450,0x967253,ink,copper,0x6f7972]
const slide=[0x405b67,0xe0dabd,ink,0xf9bd61,ivory]
const ice=[navy,0x7bb3bc,ink,0xfdebb2,0xd3ede4]
const cedar=[0x995a31,0xe2a86b,0x482f27,0xffdc8e,oak]
const buckskin=[spruce,ash,0x3f3b30,0xd68d3c,ash]
const bluebell=[navy,0xe8c89c,0x342b3d,honey,navy]
const paint=[vermilion,0xffdc92,walnut,ivory,ivory]
const sepia=[walnut,0xa96745,espresso,honey,oak]
const honeycomb=[0xac6226,0xffcd72,0x683a23,ivory,0xffce7c]
const kiln=[0x5b4e46,0xcfa572,espresso,copper,0xb77646]
const elm=[0x576f4c,ash,0x263934,brass,0xb5c699]
const signal=[0x275770,ivory,ink,0xeec453,0xc6e0d5]

// The level of the bottom rail and its facing, above the kickboard.
const tile=(ink,h=1.07)=>[enamel(ink),h]
const wainscot=(ink,h=.95)=>[bead(ink),h]
const block=(ink,h=.88)=>[quarry(ink),h]
const fire=(ink,h=.98)=>[brick(ink),h]
// Plank soffits, tin ceilings, concrete bents and coffered ceilings.
const roof=(cloth,timber,lip,craft='')=>({cloth,timber,lip,craft})
const dairy=roof(tin(0xbadbd3),0xffe9c5,0x38776f,'grid')
const flour=roof(strip(0xffdda3,90,2.8),0x91452e,0x582923,'tooth')
const club=roof(plank(0xc28b52,90),walnut,0x452925,'coffer')
const recital=roof(bead(0x995c3d,0),0x4c302b,brass,'coffer')
const golden=roof(plank(0xffdb91),0x935526,0x552e1c)
const bone=roof(enamel(0xffeacf,4.95),0xc8bcaa,0x566464,'grid')
const canvas=roof(milk,ivory,0x8f5a34)
const tall=roof(tin(0xc59f67),espresso,brass,'coffer')
const oath=roof(quarry(0xffe4bd,0,5.9),0x6c4233,0x3b3030,'inset')
const ropes=roof(strip(0xecbb89,90),oak,espresso,'tooth')
const birch=roof(bead(0xffe2ae,90),0xd89049,walnut,'grid')
const dock=roof(tin(0x8aa7aa),ink,0x974325)
const loft=roof(brick(0xd78461,90),0x3a3939,espresso,'rivet')
const mill=roof(plank(0xe6a361),0x8d4a32,0x56352a,'rivet')
const pine=roof(plank(0xd69e62,90),spruce,0x283633)
const clinic=roof(tin(0xfffdf1),0x8ca29e,ink)
const slats=roof(bead(0xededcc,90),0x789178,0x354c4b)
const ferry=roof(bead(0xfff6dc,90),0xe1ae6d,0x355b68,'tooth')
const speaker=roof(tin(0x364757),0x2e353f,0xa26f46,'rivet')
const velvet=roof(bead(0xab5045),0x522732,brass,'inset')
const constellations=roof(chalk(0x293956),0x284866,0x78b3ad,'stars')
const swatches={}
// base, picture field, lining, ceiling, joinery and the cut of the entrance.
function fit(name,floor,wall,dado,ceiling,lacquer,mark=''){
 swatches[name]={floor,wall,dado,ceiling,lacquer,mark}
}
const checked=(main,accent,side)=>({...quarry(main),pattern:'check',accent,side})
const parquet=(main,accent,width=1.36,angle=40)=>({...strip(main,angle,3.1),pattern:'parquet',accent,width,angle})
const relay=(main,repair,angle=0)=>({...plank(main,angle),pattern:'repair',repair})
const vein=(main,accent,step,mat=ASHLAR)=>({...surface(mat,main,4.1,5.2),pattern:'vein',accent,step})
const halves=(main,side,limit=2.63)=>({...main,side,limit,pattern:'aisle'})
const coast=0xf6bc48
// The counter street. Mika kept the old dairy tile. Ruth's oven is built
// into the old brickwork. The Late Fee wears the dark oak of a billiard room.
fit('mugs',checked(0xfff5d4,0x4c796d,strip(0xd49868,90)),enamel(0xfffcde),tile(0x448a7a,1.28),dairy,redware,'sun')
fit('bagel',brick(0xffac71,42,4.71),brick(0xd9774d),tile(0xfff1c5,1.11),flour,cobbler,'wheat')
fit('pub',parquet(0xc98c55,0xa6603d,1.27),bead(0x408268),wainscot(0x753c27,1.37),club,billiards,'league')
fit('butter',halves(strip(0xebb871,90),enamel(0xedd5ba)),chalk(0xffdaa1),tile(0x558795),tall,cobbler,'wheat')
fit('spoon',quarry(0xe39862,45,3.59),bead(0xffdfb9),tile(0x428f88),canvas,dye,'sun')
fit('owl',parquet(0xe6b07d,0xca9055),chalk(0x678681),wainscot(0xd3ac75),birch,sepia,'panels')
fit('covert',strip(0x985534,42,6.07),rubble(0xccb897),wainscot(0x7f4e37,1.22),pine,elm,'peak')
fit('nook',strip(0xe2b272,90),brick(0xbd704a),wainscot(0x683c32),club,folio,'panels')
fit('wool',relay(0xcc9259,0x957665),plank(0xffdb92,90),wainscot(0x635943),mill,buckskin,'peak')
fit('laundry',checked(0xede6cc,0x75a5b4,quarry(0xbedbd6)),enamel(0xd8eaea),tile(0x406487),clinic,signal,'porthole')
fit('bike',halves(strip(0xc98242,90),quarry(0x928d84),1.64),brick(0xb45d3a),wainscot(0x555354),loft,paint,'rim')
fit('sleeves',parquet(0xe4b278,0xffd399,.93,30),chalk(0x9ac6b9),wainscot(0x387962),canvas,dye,'stitch')
fit('discs',strip(0xcc8f4b,27),brick(0x9e5c45,0,4.05),wainscot(0x364455),speaker,honeycomb,'vinyl')
fit('fix',quarry(0xc9d6c6,0,3.48),enamel(0xfff7ef),tile(0x428688),clinic,slide,'stack')
fit('kite',parquet(0xffc681,0xe89660,1.51,53),bead(0x9dcfc6),wainscot(0xffda93),birch,paint,'kite')
fit('flock',strip(0xc88751,48),chalk(0xe7b878),wainscot(0x823e31,1.13),recital,cherry,'panels')

// The original rooms and the modern additions around Jubilee Quad.
fit('bell',halves(quarry(0xffedc9,45,5.61),quarry(0xe9d6b5),6.42),quarry(0xffeccd),block(0x447165),oath,civil,'spire')
fit('archives',parquet(0xc58958,0xb86f3d,1.68,34),brick(0xffe3b9),wainscot(0x6c3721,1.12),recital,folio,'panels')
fit('stage',halves(bead(0xb23f41,90),quarry(0xeab077,45),4.76),tin(0xc54d55),wainscot(0x592239,1.21),velvet,cherry,'fan')
fit('union',vein(0xebddbe,0x408475,3.1),bead(0xffc783),tile(0x19746b,.93),bone,dye,'post')
fit('prints',relay(0xce9165,navy),brick(0xde9260),wainscot(0x4a6071,1.31),tall,bluebell,'stack')
fit('fm',strip(0xb87544,90),bead(0xc48550),wainscot(0x793d32,1.38),speaker,forge,'vinyl')
fit('finch',strip(0xd99c6e,90,4.73),chalk(0x98aca1),wainscot(0x774532,1.02),club,civil,'panels')
fit('eden',parquet(0xe5a468,0xc88553,1.48),brick(0xd88b61),wainscot(0xe5b874),canvas,cherry,'sun')
fit('harvey',quarry(0xc2d6cb,20),bead(0xffd5ae),block(0x587377),bone,slide,'stack')
fit('lark',strip(0xd1a366,42),chalk(0xadcbba),block(0xd2a04e),slats,honeycomb,'sun')
fit('common',halves(strip(0xe3a569,90),quarry(0xb7c6b7),3.18),plank(0xe6b678,90),block(0x36584a),pine,buckskin,'peak')
fit('gannet',strip(0xc89871,30,5.45),rubble(0xe1c8a8),wainscot(0xad6147),birch,kiln,'stamp')
fit('till',vein(0xd9e5e0,0x528e8c,4.32),enamel(0xfffcf3,3.44),tile(0x487b7b),clinic,slide,'stack')
fit('works',relay(0xb57d4e,0xcba36d),brick(0xec8658),block(0x534f50),loft,forge,'rim')
fit('glass',brick(0xf39764,0,5.36),tin(ivory),tile(0x668d80),clinic,elm)
fit('orchid',quarry(0xffe3b8,45,3.61),bead(ivory),tile(0x90b698,1.16),birch,dye)
fit('botany',strip(0xffd188,90),bead(0xe6d397),tile(0x789769),slats,elm,'wheat')
fit('geology',vein(0xd9c5b4,0x645856,2.62,STONE),rubble(0xe7dbc7),block(0x8b786d),bone,kiln,'peak')
fit('astro',strip(0xa56a46,45),chalk(0x3e607c),wainscot(0xc7894b),constellations,bluebell,'orbit')
fit('stars',quarry(0x7a9eac,45),tin(0x6e959e),block(0x34495f),constellations,ice,'orbit')
fit('aquatic',vein(0xc4e0e0,0x467da2,2.68),enamel(0xefefdf),tile(0x49798a),bone,ice,'tide')
fit('gallery',strip(0xf8c98e,36),chalk(0xffefdb),wainscot(0xc48b70),slats,paint,'kite')
fit('chapel',parquet(0xd6a376,0xb96a43,1.22),rubble(0xf2ddba),wainscot(0x553326,1.34),tall,folio,'spire')
fit('arena',quarry(0x9aa4aa),tin(0xd7e4dd,90),tile(0x235248),dock,civil,'stack')
fit('rec',enamel(0xabbab1,3.4),bead(0xc57d44),tile(0x5a8481),clinic,civil)
fit('dugout',strip(0xe4ab61,90),brick(0xe29267),wainscot(0x226450),dock,buckskin,'stamp')
fit('press',vein(0xcbc4b2,0x5a6770,3.4),bead(0xe2b67f),wainscot(0x384853),speaker,slide,'rim')

// The 1913 storm boards. A run of yellow paint survives where the old
// wharf planks were sawn up to patch warped floors along the waterfront.
fit('boathouse',relay(0xd6a66c,coast,90),plank(0xd28d54),wainscot(0x2e706c),mill,cedar,'tide')
fit('chippy',brick(0xd28859,24,4.71),bead(0xffefc7),tile(0x26796e,1.37),ferry,signal,'porthole')
fit('rescue',relay(0xb28266,vermilion),bead(ivory,0),wainscot(0xa1422b),dock,paint,'tide')
fit('tuck',relay(0xebbb80,coast),bead(0xffe9c3),wainscot(0x267364,1.23),ropes,signal,'tide')
fit('market',relay(0xc18551,coast,90),plank(0xffdea9),wainscot(0xb56549),mill,cedar,'post')
fit('ferry',relay(0xcca078,coast,90),bead(0xbacdc0),wainscot(0x2c526e,1.04),ferry,signal,'tide')
fit('dive',relay(0xa96641,coast),bead(0x48817e,0),wainscot(0x633429,1.31),ropes,sepia,'porthole')
fit('lifeguard',strip(0xffd090,90,6.32),bead(0xfffbdf),wainscot(0x4e7a99),ferry,paint,'porthole')
fit('lighthouse',rubble(0xe9d5b6,45),brick(0xfff2d4),tile(0x26546f),dock,signal,'sun')
fit('lightkeeper',strip(0xcb8949,90),bead(0xfbd298),wainscot(0x386b63),ropes,signal,'tide')
fit('pier',strip(0xf0be8f,32),tin(0xcad5d3),wainscot(0x3f626b),ferry,ice,'porthole')
fit('hut',strip(0xe9b58b,90),bead(0x9cc1ba),tile(0x4b7591),canvas,signal,'tide')
fit('reef',parquet(0xedb475,0xd29b64,1.84),rubble(0xf3d9ab),wainscot(0x614132),pine,cedar,'peak')
fit('field',strip(0xb8875d,90,5.52),tin(0xa6b09c),wainscot(0x414d53),mill,slide,'stack')
fit('pond',plank(0xb87140,90),bead(0xd7c874),wainscot(0x627658),pine,elm,'tide')

// A fall of maple syrup on well-scrubbed boards, then the high ground.
fit('maple',strip(0xda8b40,0,5.54),plank(0xf8c87c,90),wainscot(0xac5232),golden,paint,'wheat')
fit('mill',brick(0xffb773,0,5.61),rubble(0xd7c4a2),wainscot(0x84582f),mill,kiln,'rim')
fit('apples',checked(0xffdfaf,0xb84a34,strip(0xc78042)),bead(0xffe0ad),tile(0xcf8254),canvas,paint,'sun')
fit('coops',strip(0xf6c485,28),bead(0xdba170),wainscot(0xeec171),slats,honeycomb)
fit('bush',plank(0xc97a39,90),plank(0xe09a55),fire(0xb36935),mill,cedar,'peak')
fit('apiary',parquet(0xffdb92,0xe5a34b,1.32,31),bead(0xf1d499),tile(0xe99a45),birch,honeycomb,'comb')
fit('rope',relay(0x9b7250,0xcd9055),plank(0xd9ac76,90),wainscot(0x865e42),ropes,buckskin,'rim')
fit('ropes',plank(0xbd7f45,24),bead(0xffd087),wainscot(0x8c6946),mill,cedar)
fit('corral',relay(0xc68c4a,0xdeaf73,90),plank(0xffce81),fire(0xcc7a4a),golden,sepia,'rim')
fit('granite',rubble(0xbbbbb5),rubble(0xcec2ae),block(0x675861),mill,forge,'peak')
fit('summit',parquet(0xffdc98,0xe9b170,1.13,41),rubble(0xd0bcb2),wainscot(0x418476),birch,buckskin,'peak')
fit('ranger',plank(0xcc8f4d),bead(0xffe6cb),wainscot(0x658258),pine,elm)
fit('climber',strip(0xd4a161,23),plank(0xecac6c,90),block(0x816659),mill,paint)
fit('shelter',strip(0xb3845d,72),bead(0x758866),wainscot(0xd3bf89),birch,buckskin)
fit('runes',plank(0x9f6b53,90),rubble(0xa4988c),wainscot(0x69372a),speaker,sepia,'orbit')
fit('pavilion',strip(0xf5bf7a,45,3.89),bead(0xffc676),block(0xb5633f),birch,paint,'fan')
fit('retreat',strip(0xffdbaf,90),bead(0xfadcb1),wainscot(0xa6755e),slats,elm,'stitch')

// The homes are in address order. Keep the owner’s hand on the room
// even though later houses borrowed the footprint of the early ones.
fit('cottage0',strip(0xdbac78,90),bead(0xcdd3bc),wainscot(0x617877),ferry,signal)
fit('cottage1',rubble(0xe0cdb4),brick(0xd88660),wainscot(0xa87549),mill,kiln)
fit('cottage2',strip(0xeab272,30),chalk(0xe5cf9e),wainscot(0x84a074),birch,elm)
fit('cottage3',plank(0xb67a4f),plank(0xe7ae74,90),wainscot(0x715345),pine,cedar)
fit('cottage4',parquet(0xdb9164,0xc27a50,1.74),chalk(0x7fa198),wainscot(0x764536),club,folio)
fit('cottage5',strip(0xa35d39,90),rubble(0xd3b083),wainscot(0x7b5d4d),golden,buckskin)
fit('cottage6',brick(0xedb979,31,4.84),enamel(0xffd697),tile(0x63775b),canvas,elm)
fit('cottage7',strip(0xd6a367),bead(0x82a894),wainscot(0xe3b270),ropes,signal)
fit('cottage8',quarry(0xb4c8c4,45),plank(0xe6e3c3,90),block(0x806255),slats,forge)
fit('cottage9',strip(0xe8b989,25),bead(0x8ba5b1),wainscot(0x435f75),pine,bluebell)
fit('cottage10',strip(0xffcf92,90),chalk(0xd6885a),tile(0xb75546),canvas,cherry)
fit('cottage11',strip(0xcc8453,34),bead(0xead8ae),wainscot(0x956044),slats,sepia)

export function finishes(b){
 return swatches[b.id]||swatches.cottage0
}

// Use one local datum per plane. Courses line up across bays and over
// the doors. Adjacent strips of parquet meet on opposing mitres.
function uv(t,x,y,u,v){
 const a=t.u*x,b=t.v*y,c=t.u*u,d=t.v*v,e=t.r*x,f=t.s*y,g=t.r*u,h=t.s*v
 return [a+b,e+f,c+b,g+f,c+d,g+h,a+d,e+h]
}
export function plaster(s,x,y,u,v){
 const t=s.finish.wall,z=-.177
 s.core.q([u,y,z],[x,y,z],[x,v,z],[u,v,z],t.paint,t.mat,uv(t,u,y,x,v),.09)
}
// Wedges over a round fanlight carry the same courses as the wall.
export function archBack(s,x,y,u,v,h){
 const t=s.finish.wall,z=-.17,pts=uv(t,x,y,u,h)
 pts[2]=t.u*u+t.v*v;pts[3]=t.r*u+t.s*v
 s.core.q([x,y,z],[u,v,z],[u,h,z],[x,h,z],t.paint,t.mat,pts,.09)
}
export function soffit(s,x,u,z,v){
 const {cloth:t}=s.finish.ceiling,h=s.b.ceiling-.003
 s.core.q([x,h,z],[u,h,z],[u,h,v],[x,h,v],t.paint,t.mat,uv(t,x,-z,u,-v),.16)
}
function paver(sheet,t,x,u,z,v,paint=t.paint,offset=0){
 const y=.022
 sheet.q([x,y,v],[u,y,v],[u,y,z],[x,y,z],paint,t.mat,uv(t,x-offset,-v,u-offset,-z))
}
function aisle(s,w,d,t){
 const c=s.core,checks=t.pattern==='check'
 const rows=round(2*d/.68)
 const r=checks?5*d/rows:t.limit
 paver(c,t.side,-w,-r,-d,d)
 paver(c,t.side,r,w,-d,d)
 if(checks){
  // Cut individual squares out of the common stone plate, so mortar
  // occurs at the joins instead of laying a grid over the pattern.
  for(let j=0;j<rows;j++){
   const z=d*(1-2*(j+1)/rows),v=d*(1-2*j/rows),y=.022
   for(let i=0;i<5;i++){
    const x=r*(i*.4-1),u=r*((i+1)*.4-1)
    const n=(i+3*j)%5,a=((j+2*i)%4)*.2,b=(10-2*n)*.1
    c.q([x,y,v],[u,y,v],[u,y,z],[x,y,z],(i+j)%2?t.accent:t.paint,ASHLAR,
       [a,b-.1,a+.2,b-.1,a+.2,b,a,b])
   }
  }
 }else paver(c,t,-r,r,-d,d)
 for(const i of [-1,1]){
  s.fine.box(i*r,.026,0,.093,.004,2*d-.96,s.lacquer[2],FLAT,'t')
  s.fine.box(i*(r+.112),.026,0,.037,.004,2*d-.96,s.lacquer[3],FLAT,'t')
 }
}
export function paving(s,w,d){
 const c=s.core,t=s.finish.floor
 if(t.pattern==='check'||t.pattern==='aisle')return aisle(s,w,d,t)
 if(t.pattern==='parquet'){
   const n=2*max(2,round(w/t.width)),half=2*w/n
   const other=strip(t.accent,-t.angle,3.1)
   for(let i=0;i<n;i++){
    const face=i%2?other:t,x=half*(i-n/2)
    // Alternating grain mirrors at the boundary. The pitch is the
    // same across the room, even when a chair hides every other seam.
    paver(c,face,x,x+half,-d,d,face.paint,i%2?x+half:x)
   }
 }else if(t.pattern==='vein'){
   const n=max(2,round(w/t.step))
   for(let i=-n;i<=n;i++){
    const x=(i-.5)*w/n,u=x+w/n
    paver(c,t,max(-w,x),min(w,u),-d,d,abs(i)%3===1?t.accent:t.paint)
   }
 }else if(t.pattern==='repair'){
   // Two floorboards make up one salvaged length. Leave a splice,
   // a set of high-water stains and stretches of the boards they replaced.
   const cross=t.s<.01,r=4.5/16,x=r*5
   const l=cross?d:w,h=cross?w:d
   const run=(a,b,left,right,paint)=>{
     if(cross)paver(c,t,-b,-a,left,right,paint)
     else paver(c,t,left,right,a,b,paint)
   }
   run(-h,x-r,-l,l,t.paint)
   run(x+r,h,-l,l,t.paint)
   const count=max(3,round(l*.634))
   const fade=t.repair===coast?0xd6994e:t.paint
   const boards=[t.paint,t.repair,fade]
   for(let i=0;i<count;i++){
    const u=l*(2*i/count-1),v=l*(2*(i+1)/count-1)
    run(x-r,x+r,u,v,i===count-1?t.paint:boards[i%3])
   }
 }else paver(c,t,-w,w,-d,d)
}

// The wainscot wraps the piers rather than continuing over the door.
export function liningPlane(s,x,w,h){
 const t=s.finish.dado[0],l=x-w*.5,r=x+w*.5
 s.lining.panel(x,h*.5,.2195,w,h,t.paint,t.mat,0,uv(t,l,0,r,h))
}

// The flush shop fixtures use the original ceiling positions and drop.
// Milk glass set in enamel, the bakery grilles and an opal triplet in
// brass. Keep the glowing glass in its own cells below each rail.
export function fitting(s,x,h,z){
 const f=s.fine,style=s.finish.ceiling
 const [base,,edge,inlay]=s.lacquer
 const panes=style===dairy?1:style===club?3:style===flour?4:0
 if(!panes){
  f.box(x,h-.302,z,.83,.18,.28,edge,FLAT,'frbl')
  f.box(x,h-.389,z,.735,.032,.226,0xffe3a9,FLAT,'ufrbl',1)
  return
 }
 const casework=style===dairy?0x31756c:style===club?base:edge
 f.box(x,h-.282,z,.83,.14,.28,casework,FLAT,'frbl')
 f.box(x,h-.37,z,.83,.036,.28,style===dairy?ivory:inlay,FLAT,'ufrbl')
 const pitch=.787/panes
 for(let i=0;i<panes;i++){
  const u=x+(i+.5-panes*.5)*pitch
  f.box(u,h-.3965,z,pitch-.049,.017,.207,style===dairy?0xffefdc:0xffd696,FLAT,'ufrbl',1)
 }
}

// Secondary members never cross a gallery well. Copper brads and
// decorative slots stop above the plane of the original fixtures.
export function fretwork(s,spacing,W){
 const {lining:f,b}=s,{craft,timber,lip}=s.finish.ceiling
 if(!craft||!f.v)return
 const [,,edge,inlay]=s.lacquer
 const h=b.ceiling,m=(b.d-.25)/spacing,d=b.d*.5-.186
 const old=craft==='coffer',modern=craft==='grid'
 const n=max(2,round(b.w/(s.big?4.286:3.41)))
 f.face()
 if((old||modern)&&!b.loft){
  for(let j=1;j<n;j++){
    const x=W*(j*2/n-1),l=old?.178:.106
    f.box(x,h-l*.5,0,old?.186:.096,l,2*d,timber,WOOD,'rlu')
    f.box(x,h-l-.012,0,old?.256:.126,.031,2*d,old?edge:lip,FLAT,'rlu')
  }
 }
 for(let i=0;i<spacing;i++){
   const z=(i+.5-spacing/2)*m
   if(craft==='inset'||craft==='rivet'||craft==='tooth'||old){
     for(const sign of [-1,1]){
       f.box(sign*(W-.213),h-.304,z,.428,.147,s.big?.408:.292,old?edge:timber,WOOD,'fbu')
       f.box(sign*(W-.137),h-.444,z,.269,.157,s.big?.348:.204,lip,FLAT,'fbru')
       f.panel(sign*(W-.2),h-.307,z+(s.big?.213:.159),.156,.052,inlay)
     }
   }else if(craft==='stars'){
     // A different punch of little brass nail-heads in each acoustic panel.
     for(let j=0;j<n;j++){
       const x=(j+.427-n/2)*2*W/n
       const w=sin(i*13+j*9.428+W)*.129+.186
       const y=h-.028,r=z+.856
       f.q([x-w,y,r],[x,y,r-w],[x+w,y,r],[x,y,r+w],inlay,FLAT,null,.32)
       f.box(x+.524,y,r-.276,.116,.01,.116,honey,FLAT,'u',.37)
       f.box(x-.392,y,r+.461,.088,.01,.088,ivory,FLAT,'u',.48)
     }
   }
 }
}
