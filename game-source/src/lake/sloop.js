import * as T from '../vendor/three.module.js'
import {Yard,Boards,colours as C,painted,plain,PI,TAU,sin,cos,mix,clamp,blend,abs} from './kit.js'
import {runningLights,footfall} from './afterglow.js'
import {stand} from './wheel.js'
import {flag,islands} from './silks.js'

// A fleet of Thunder Bay day-sailers. Different students mend each
// mainsail, often with an old cabin curtain or a worn curling jersey.
const paint=[
 ['Borrowed Time',0x9f302d,0xf2ad25,0x19584f,0],
 ['Third Spoon',0xf1c357,0x8d3543,0x264451,2],
 ['Shorts in March',0xd96d4a,0xfed764,0x294761,1],
 ['Heavy Cream',0x335065,0x91bbc8,0xe69237,3],
 ['Chestnut',0x672f30,0xe17039,0x244348,4],
 ['Tailwind',0x476e54,0xe7bc5c,0x844839,2],
 ['Fair Copy',0xc98261,0x427794,0x4f3145,3],
 ['Kettle',0x688cac,0x822d45,0xc89f44,0],
 ['Gingersnap',0xd1783a,0x6b3735,0x2a6654,2],
 ['Ripe Bananas',0xedba39,0x2b5e4d,0xce4d37,1],
 ['Card Catalogue',0x785579,0xcc523a,0x31435a,4],
 ['Breakwater',0x175962,0x884549,0xeea341,3],
 ['Fiddlehead',0x285c48,0xb58143,0xd35b50,1],
 ['Knock Twice',0x2d597c,0xd7af4d,0x9f392b,0],
 ['Morning Tea',0xac3d43,0x556d4c,0xe3b761,3],
 ['Half Past',0xbf5a3f,0xba9646,0x2d5650,4],
 ['Swallowtail',0x365762,0xbdb844,0xbc4734,2]
]
export const crest=j=>{
 const [name,ink,trim,dark,mark]=paint[j]
 return {name,ink,trim,dark,mark,j}
}
const hex=k=>'#'+k.toString(16).padStart(6,'0')
export const bridge={u:.71,v:3.518,y:1.14}
const seams=[[-5.726,.034,1.42],[-4.558,.852,1.336],[-3.187,1.421,1.19],[-.73,1.782,1.14],
 [1.628,1.731,1.14],[3.42,1.449,1.14],[4.691,1.12,1.14]]
const at=(k,s,y,v)=>[s*seams[k][1]*v,y*seams[k][2],seams[k][0]]
function hull(a,deck,b){
 const rows=[[-.132,.671],[.076,.867],[.169,.902],[.395,.953],[.492,.989],[.833,1],[.896,1],[.931,1],[1,1]]
 const pigment=[C.coal,C.red,C.ivory,b.dark,b.ink,C.ivory,b.trim,C.light]
 for(let k=1;k<seams.length;k++){
   for(let j=1;j<rows.length;j++){
     const m=rows[j-1],n=rows[j]
     for(const s of [-1,1]){
       const pts=[at(k-1,s,...m),at(k,s,...m),at(k,s,...n),at(k-1,s,...n)]
       a.quad(...(s>0?pts.reverse():pts),pigment[j-1])
     }
     if(k===seams.length-1)a.quad(at(k,-1,...m),at(k,1,...m),at(k,1,...n),at(k,-1,...n),pigment[j-1])
   }
   deck.quad(at(k,-1,1,1),at(k,1,1,1),at(k-1,1,1,1),at(k-1,-1,1,1),C.light)
 }
}
function regalia(b){
 const map=painted(256,512,(c,w,h)=>{
    const tone=hex(b.ink),accent=hex(b.trim),deep=hex(b.dark),linen='#fff3d7'
    c.fillStyle=linen;c.fillRect(0,0,w,h)
    const polygon=(colour,...q)=>{
      c.fillStyle=colour;c.beginPath()
      for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
      c.fill()
    }
    const dot=(x,y,r,k)=>{
       c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
    }
    const band=(y,d,k,slant)=>{
       polygon(k,0,y,w,y+slant,w,y+d+slant,0,y+d)
    }
    const lean=(b.j%2?1:-1)*(b.j%3)*47
    band(h-47-lean*.61,127,tone,lean)
    band(h-57-lean*.61,5,deep,lean)
    band(h-83-lean*.61,24,accent,lean)
    band(h-95-lean*.61,9,tone,lean)
    band(-36,147+b.j%3*27,deep,-98)
    band(117+b.j%3*27,18,accent,-98)
    c.save();c.translate(67,284)
    if(b.mark===0){
       // A loon on the mast, over its reflection.
       dot(0,0,56,deep);dot(0,0,53,accent);dot(0,0,48,deep)
       dot(-14,-13,10,linen)
       polygon(linen,-42,-12,-18,-17,-7,-17,-2,2,39,2,27,17,-21,17,-21,-9)
       dot(-17,-15,2.81,tone)
       bandMark()
       function bandMark(){
         polygon(accent,-34,22,9,22,24,26,-31,26)
         polygon(accent,-21,31,29,31,21,34,-9,34)
       }
    }else if(b.mark===1){
       dot(8,-4,46,accent)
       for(let j=0;j<3;j++){
          c.save();c.translate((j-1)*29,43);if(j!==1)c.scale(.7,.7)
          const colour=j===1?deep:tone
          polygon(colour,-5,0,-2,-74,4,-76,5,0)
          for(let k=0;k<3;k++)polygon(colour,-31+k*6,-17-k*22,0,-59-k*21,36-k*6,-10-k*24)
          c.restore()
       }
    }else if(b.mark===2){
       for(let i=0;i<8;i++){
          c.rotate(TAU/8);dot(0,-33,20,tone);dot(0,-31,15,i%2?accent:tone)
       }
       dot(0,0,21,deep);dot(0,0,14,accent)
    }else if(b.mark===3){
       dot(0,0,42,deep);dot(0,0,39,linen)
       for(let j=0;j<8;j++){
          c.rotate(TAU/8)
          polygon(j%2?deep:tone,-9,0,0,-(j%2?33:55),0,0)
          polygon(accent,9,0,0,-(j%2?33:55),0,0)
       }
       dot(0,0,8,deep)
    }else{
       dot(10,-11,36,accent)
       polygon(tone,-59,23,-23,-39,17,28)
       polygon(deep,-26,28,12,-23,55,28)
       polygon(linen,-36,-17,-23,-39,-9,-17,-17,-19,-22,-14,-26,-20)
       for(let k=0;k<2;k++)polygon(tone,-48+k*7,34+k*8,41+k*5,34+k*8,47-k*11,38+k*8,-37-k*2,38+k*8)
    }
    c.restore()
    c.strokeStyle='#4d342d4c';c.lineWidth=.917
    for(let j=0;j<14;j++){
       const y=j*42.4
       c.beginPath();c.moveTo(0,y);c.lineTo(w,y-18);c.stroke()
    }
    c.setLineDash([3,4]);c.strokeStyle='#57312388'
    c.beginPath();c.moveTo(6,29);c.lineTo(6,h);c.stroke()
    c.beginPath();c.moveTo(0,17);c.lineTo(w,h+14);c.stroke()
 })
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,emissive:0x180d0b,emissiveMap:map})
}
function cloth(b,main){
 const f=new Boards(),top=main?13.69:11.741,low=main?3.533:1.849,width=main?3.96:-4.624
 function square(x,j){
   const u=x/11,t=j/11
   const bell=.553*sin(u*PI)*(1-t)
   return [(main?1:-1)*bell,mix(low,top,t)+.239*u*(1-t),width*u*(1-t)]
 }
 for(let j=0;j<11;j++)for(let k=0;k<11;k++){
   const q=[[k,j],[k+1,j],[k+1,j+1],[k,j+1]]
   const uv=q.flatMap(([x,u])=>[(x/11)*(1-u/11),u/11])
   const tint=main?0xffffff:j===0||j===2?b.dark:j===1?b.trim:k===0||k===10?C.ivory:C.milk
   f.quad(...q.map(([x,u])=>square(x,u)),tint,uv)
 }
 const fabric=f.mesh(main?'Clubs under canvas':'Jib',main?regalia(b):
   new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true)
 fabric.position.z=-.727
 const hem=new Yard()
 hem.rail(square(0,0),square(11,0),main?.042:.014,main?C.light:C.rope)
 hem.rail(square(11,0),square(11,11),.016,C.rope,5)
 fabric.add(hem.mesh('Weather rope',plain(),false))
 return fabric
}
function companionway(a,boards,b){
 const ivory=C.ivory,wood=C.pine
 for(const s of [-1,1]){
    const posts=seams.map(([z,r,h])=>[s*r,h+.552,z])
    for(const [z,r,h] of seams)a.rail([r*s,h,z],[r*s,h+.553,z],.017,C.silver)
    a.pipe(posts,.023,C.rope,5)
    a.pipe(posts.map(([x,y,z])=>[x,y-.238,z]),.015,C.rope,5)
    a.pipe(seams.map(([z,r,h])=>[r*s,h+.025,z]),.044,wood,7)
    a.pipe(seams.map(([z,r,h])=>[r*s,h+.086,z]),.013,ivory,5)
    a.rail([1.591*s,1.146,.496],[0,11.75,-.727],.017,C.silver,5)
    a.rail([1.49*s,1.16,-2.71],[0,9.731,-.727],.014,C.rope,5)
    a.bollard(1.468*s,1.136,1.722,.072)
    for(const z of [-2.11,1.18]){
       const x=s*(z>0?1.727:1.59)
       a.rail([x,1.531,z],[x+s*.129,.744,z],.018,C.rope,5)
       a.post(x+s*.17,.399,z,.132,.56,ivory,11,.134)
       a.post(x+s*.17,.818,z,.137,.092,b.dark)
    }
 }
 for(let k=-5;k<=5;k++){
   const x=.224*k,z=-1.665+.213*abs(k)
   a.box(x,1.151,1.614+z/2,.216,.026,5.861-z,k%3?0xd9925c:0xc88456,.004)
 }
 a.box(0,1.212,-.371,2.169,.204,3.778,ivory,.051)
 a.box(0,1.485,-.371,2.066,.506,3.53,b.ink,.063)
 a.box(0,1.736,-.371,2.159,.069,3.62,wood,.019)
 a.box(0,1.795,-.371,2.184,.097,3.626,ivory,.026)
 for(const s of [-1,1])for(let j=0;j<3;j++){
   const z=(j-1)*.868-.341
   a.box(1.032*s,1.527,z,.024,.293,.727,b.trim,.008)
   a.box(1.043*s,1.529,z,.024,.222,.647,C.night,.01)
 }
 for(const s of [-1,1])for(let j=0;j<3;j++)
   a.box(s*.734,1.478,.938*j-1.213,.08,.424,.848,C.ivory)
 for(let k=0;k<5;k++)a.box(0,1.339+k*.081,1.394,.705,.074,.052,k===2?b.trim:wood)
 a.box(0,1.84,1.049,.84,.063,.661,C.light)
 a.lifeRing(-.692,1.496,1.474,.221)
 a.coil(1.319,1.186,.768,.101,4)
 a.coil(-.582,1.203,3.647,.151,5)
 for(const s of [-1,1]){
    a.rail([.267*s,.25,4.747],[.267*s,1.347,4.747],.029,C.silver)
    a.rail([.267*s,1.347,4.747],[.267*s,1.183,4.338],.027,C.silver)
    a.box(s*.797,1.324,4.632,.424,.364,.064,C.light)
 }
 for(let j=0;j<4;j++)a.rail([-.271,.29+j*.243,4.746],[.271,.29+j*.243,4.746],.04,C.silver)
 a.post(0,1.57,-.727,.083,12.374,ivory,9,.054)
 a.stud(0,13.949,-.727,.12,b.trim,9)
 a.rail([-.979,8.376,-.727],[.979,8.376,-.727],.037,b.dark)
 for(const s of [-1,1])a.rail([s*.972,8.377,-.727],[0,13.569,-.727],.017,C.silver,5)
}
function transom(root,b){
 const name=painted(384,80,(c,w,h)=>{
   c.fillStyle=hex(b.ink);c.fillRect(0,0,w,h)
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffeec5'
   c.font='bold italic 47px Georgia, serif';c.fillText(b.name,w*.5,31,w-21)
   c.font='bold 18px serif';c.fillText('B E L L W E T H E R   '+(b.j+1),w*.5,65)
 })
 const title=new T.Mesh(new T.PlaneGeometry(1.915,.399),new T.MeshLambertMaterial({map:name}))
 title.position.set(0,.757,4.698)
 root.add(title)
}
export function makeSloop(g,b){
 const root=new T.Group(),panels=new Boards(),f=new Yard()
 root.name=b.name
 hull(panels,panels,b)
 companionway(f,panels,b)
 root.add(panels.mesh('Clinker hull',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true),f.mesh('Deck house and rig'))
 const reach=stand(root,bridge.u,bridge.y+.03,bridge.v,b.dark)
 const main=cloth(b,true),jib=cloth(b,false),pennants=[]
 root.add(main,jib)
 transom(root,b)
 const lights=runningLights(g,root)
 const shadow=footfall(root,bridge)
 g.scene.add(root)
 function update(dt,h){
   root.visible=true
   root.position.set(b.x,b.y,b.z)
   root.rotation.set(b.pitch,-b.yaw,b.roll,'YXZ')
   const k=clamp((b.speed||0)/11)
   const port=h?.wind??(cos(b.yaw)*(g.wind?.x??.76)+sin(b.yaw)*(g.wind?.z??.34))
   const boom=mix(.377,.654,k)*clamp(port*1.66,-1,1)
   main.rotation.y=blend(main.rotation.y,boom,4.7,dt)
   jib.rotation.y=-main.rotation.y*.284
   reach(b.yaw,h?.turn||0)
   lights()
   shadow(b.student,b)
   for(let i=0;i<islands.length;i++){
     if(!g.profile.stamps?.[islands[i].stamp])continue
     if(!pennants[i]){
        const p=pennants[i]=flag(i)
        main.add(p.mesh)
        p.mesh.position.set(.019,13.829-i*.518,.054)
        p.mesh.scale.setScalar(.819)
        p.mesh.rotation.y=-PI/2
     }
     pennants[i].flutter(g.time,.78+.2*k)
   }
 }
 return {root,update}
}
