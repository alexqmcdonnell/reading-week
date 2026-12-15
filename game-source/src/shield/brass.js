// Yellow dock boards and cast-off weather brass. A repaired warning bell,
// a tern that follows the wind, a pair of speaking tubes and a cup vane.
import * as T from '../vendor/three.module.js'
import {Sheet,FLAT,WOOD} from '../college/fabric.js'
const {PI,cos,sin}=Math
const brass=0xe9b958,bright=0xffdc7c,patina=0x22736c,copper=0xbe5d33,red=0xac3021,
 ink=0x233135,base=0x796257,ivory=0xfff5ce,ash=0x7d4732,yellow=0xe6ad39

function cup(q,y,k){
 q.turn(0,y,0,.17*k,.142*k,.16*k,10,patina)
 for(let j=0;j<3;j++){
   q.face(0,0,j*2*PI/3)
   q.box(.36*k,y+.089*k,0,.79*k,.041*k,.051*k,brass)
   q.cut([.678*k,y+.21*k],[.813*k,y+.21*k],[.851*k,y+.023*k],[.669*k,y+.017*k],0,.21*k,patina)
   q.round(.76*k,y+.111*k,.135*k,.201*k,0,copper,12)
   q.round(.76*k,y+.111*k,.144*k,.176*k,0,ink,12)
   q.round(.76*k,y+.111*k,.145*k,.199*k,.175*k,bright,12)
   q.round(.76*k,y+.111*k,.155*k,.132*k,0,patina,9)
   q.bar(.76*k,y+.111*k,.76*k,y+.106*k,.161*k,.035*k,.019*k,ivory)
 }
 q.face()
}

function vane(q,y){
 q.turn(0,y-.1,0,.142,.073,.41,8,brass)
 q.turn(0,y+.31,0,.117,.005,.184,8,copper)
 // The tiny stern is a spare yellow plank. Tern on one face, arrow
 // feather on the other, with one star-shaped chip at the tip.
 q.box(0,y+.051,0,2.82,.072,.078,ink)
 q.cut([1.237,y-.22],[1.863,y+.081],[1.261,y+.353],null,0,.082,bright)
 q.cut([-.721,y+.052],[-1.067,y-.33],[-1.553,y-.29],[-1.311,y+.043],0,.076,red)
 q.cut([-1.341,y+.061],[-1.567,y+.378],[-1.048,y+.317],[-.711,y+.057],0,.076,yellow,WOOD)
 for(let j=0;j<2;j++){
   q.face(0,0,j*PI)
   q.round(0,y+.061,.161,.111,0,bright,12,FLAT,.25)
 }
 q.face()
 q.bar(-.331,y+.17,-.312,y+.52,0,.039,.041,copper)
 q.cut([-.912,y+.61],[.126,y+.384],[.387,y+.673],[-.13,y+.702],0,.08,patina)
 q.cut([-.162,y+.601],[.196,y+.612],[-.464,y+1.262],[-.921,y+1.372],0,.077,patina)
 q.cut([-.131,y+.716],[-.926,y+1.372],[-.67,y+.953],null,.032,.061,bright)
 q.cut([-.501,y+.554],[-1.014,y+.824],[-.77,y+.57],[-1.167,y+.442],0,.064,copper)
 q.cut([.213,y+.623],[.896,y+.633],[.347,y+.771],null,0,.062,bright)
 q.round(.241,y+.686,.069,.187,0,patina,14)
 q.round(.319,y+.717,.079,.047,0,bright,7)
}

// A flared tube with concentric seams. The back is hollow too.
function horn(q,x,y,z,k){
 const n=16
 let last
 for(const [d,r,c] of [[0,.126,patina],[.41,.172,patina],[.607,.211,copper],[.691,.329,brass],[.819,.594,copper],[.854,.617,bright]]){
   const ring=[]
   for(let j=0;j<n;j++){
     const a=j*2*PI/n
     ring.push([x+k*r*cos(a),y+k*r*sin(a),z+d*k])
   }
   if(last)for(let j=0;j<n;j++){
      const a=(j+1)%n
      q.q(last[j],last[a],ring[a],ring[j],c)
      q.q(ring[j],ring[a],last[a],last[j],c===bright?brass:c===copper?0x903c22:0x5e4233)
   }
   last=ring
 }
 q.round(x,y,z+.845*k,.642*k,.589*k,bright,n,FLAT,.29)
 q.round(x,y,z+.392*k,.156*k,0,ink,n)
 q.round(x,y,z+.402*k,.143*k,.129*k,brass,n)
}

function organ(q,H,high){
 const top=H-.82
 const direction=high?1:-1
 const m=high?.751:.927
 q.box(0,top-.268,-.074,2.16,.117,.173,yellow,WOOD)
 for(let j=-1;j<=1;j++){
    const x=j*.826,h=top-.343*Math.abs(j)-j*direction*.179
    const k=j===0?m:m*.673
    q.turn(x,.76,-.01,.133*k,.136*k,h-.76,10,patina)
    for(const y of [1.112,1.378,h-.133]){
      q.turn(x,y,-.01,.158*k,.158*k,.089,10,copper)
      q.turn(x,y+.018,-.01,.161*k,.161*k,.017,10,bright)
    }
    q.round(x,h,.077,.192*k,0,copper,12)
    horn(q,x,h,.046,k)
    q.bar(x,.743,x*.19,.371,.026,.135,.173,patina)
 }
 q.box(0,.858,-.114,1.97,.178,.188,ash,WOOD)
 q.box(.286,.894,.078,.411,.121,.114,yellow,WOOD)
 q.round(-.271,.87,.169,.078,0,brass,10)
}

function bell(q,H){
 const top=H-.76
 q.box(0,top+.75,0,2.063,.187,.218,yellow,WOOD)
 for(const side of [-1,1]){
   const x=.687*side
   q.box(x,top,.014,.148,1.66,.18,ash,WOOD)
   q.bar(x,top+.166,x*.47,top+.691,.119,.144,.062,yellow,WOOD)
   q.bar(x,top-.447,0,top-.997,-.024,.137,.14,ash,WOOD)
   for(const h of [top+.63,top+.198,top-.376])q.round(x,h,.17,.042,0,brass,7)
 }
 q.turn(0,top-.457,0,.527,.399,.166,18,brass)
 q.turn(0,top-.306,0,.412,.321,.59,18,patina)
 q.turn(0,top+.277,0,.329,.177,.104,18,brass)
 q.turn(0,top+.376,0,.173,.122,.129,12,patina)
 q.turn(0,top+.498,0,.073,.069,.212,9,copper)
 q.turn(0,top-.631,0,.116,.103,.145,9,copper)
 q.turn(0,top-.486,0,.498,.531,.048,18,bright)
 q.turn(0,top+.228,0,.333,.334,.037,18,bright)
 q.round(0,top-.043,.403,.172,0,brass,12)
 q.round(0,top-.043,.415,.132,0,red,12)
 for(let i=0;i<4;i++){
   const a=i*PI/2
   q.bar(0,top-.043,.102*sin(a),top-.043+.102*cos(a),.428,.039,.014,ivory)
 }
}

function kit(q){
 // Two old carabiners, coiled ropes, a mended chalk bag.
 q.box(0,1.482,0,1.691,.12,.16,yellow,WOOD)
 for(const s of [-1,1]){
   q.bar(0,1.09,.58*s,1.46,0,.076,.075,ash,WOOD)
   q.round(.583*s,1.47,.155,.044,0,patina,7)
   q.round(.58*s,1.363,.172,.096,.074,copper,11)
   for(let j=0;j<3;j++){
      const x=.534*s+j*.066-.066
      q.round(x,1.072,.219+j*.03,.303,.272,j===1?bright:red,21)
   }
   q.bar(.52*s,.793,.52*s,.638,.241,.041,.043,red)
 }
 q.turn(0,.465,.181,.162,.171,.242,10,patina)
 q.turn(0,.673,.181,.191,.19,.061,10,ivory)
 q.round(0,.585,.353,.051,0,bright,7)
 q.turn(0,1.672,0,.221,.077,.341,10,copper)
 q.turn(0,1.671,0,.222,.221,.039,10,bright)
}
export function hardware(g,t){
 const {x,y,z,f,H}=t
 const {key}=f
 const q=new Sheet()
 q.turn(0,-.473,0,.323,.287,.597,9,base)
 q.turn(0,.078,0,.264,.178,.113,9,brass)
 q.turn(0,.159,0,.137,.109,(key==='pencil'?1.79:H)-.159,8,ash,WOOD)
 for(const h of [.193,.431,.61,H-.079])q.turn(0,h,0,.15,.148,.084,10,patina)
 q.box(0,.496,0,.232,.117,.247,yellow,WOOD)
 q.round(0,.488,.136,.034,0,brass,8)
 if(key==='redwing')bell(q,H)
 if(key==='pencil')kit(q)
 if(key==='east'||key==='west')organ(q,H,key==='east')
 if(key==='mantle'||key==='cirrus')for(let i=-1;i<=1;i+=2){
   q.bar(.625*i,-.155,0,1.447,0,.103,.117,i===1?yellow:ash,WOOD)
   q.bar(0,1.936,.739*i,2.31,0,.08,.075,patina)
   q.box(.719*i,2.286,0,.134,.132,.142,copper)
 }
 const prop=(sheet,suffix)=>{
   const mesh=new T.Mesh(sheet.geometry(),g.college.art.mat)
   mesh.name='Weather Club • '+key+suffix
   mesh.position.set(x,y,z)
   mesh.rotation.y=-f.yaw
   mesh.castShadow=mesh.receiveShadow=true
   g.scene.add(mesh)
   return mesh
 }
 const body=prop(q,'')
 let spin
 if(key==='mantle'||key==='cirrus'||key==='redwing'){
    const fin=new Sheet()
    if(key==='mantle')vane(fin,H+.092)
    else cup(fin,H+(.184),key==='cirrus'?1.393:.762)
    spin=prop(fin,' • vane')
 }
 return {body,spin}
}
