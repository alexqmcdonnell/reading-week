// Two cuts per species. Each print sits on the trunk of the very same
// tree the player can ride round. The book is printed in autumn, but on
// the street map a second ink follows the changing colours of the canopy.
import {rng} from '../shore.js'
const {cos,sin,PI,min,max,round,floor,abs}=Math
const impressions=new WeakMap()
const dark='#415532',trunk='#724c36',pine='#3d7457',spruce='#226456',lime='#bfcb70'
const inks={
 autumn:[['#cb6937','#e7903a','#ffcb62'],['#bd4f34','#dd6943','#f3ab5b'],['#cb9e3c','#e7be43','#ffe87c'],['#b8893e','#d18332','#ffd662']],
 spring:[['#c68e77','#f2b2a3','#ffdec6'],['#65a664','#89b966','#d7d685'],['#73a464','#a9c66c','#dae383'],['#6c9557','#b4bb52','#e6d467']],
 summer:[['#538459','#73a660','#adca68'],['#5d914c','#86ae60','#d3d26d'],['#5a8b52','#a4be63','#dfd879'],['#8e9a59','#a1bd64','#e0db82']],
 winter:[['#749494','#ceddd1','#f0efdd'],['#89a7a4','#d3e1cc','#fff3db'],['#a7b4a1','#d5e1cb','#fffdee'],['#84a3a4','#d9e5d7','#fff5dd']]
}
function print(season){
 const im=document.createElement('canvas')
 const s=64;im.width=s*8;im.height=s
 const c=im.getContext('2d'),pal=inks[season]||inks.autumn
 c.lineJoin='round';c.lineCap='round'
 function draw(ink,width=0,edge=dark){
    if(ink){c.fillStyle=ink;c.fill()}
    if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
 }
 function mark(ink,x,y,u,v,a=0){c.beginPath();c.ellipse(x,y,u,v,a,0,2*PI);draw(ink)}
 function branch(ink,size,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);draw(null,size,ink)}
 let j=0
 for(;j<8;j++){
   const R=rng(7345+j),snow=season==='winter'
   c.save()
   c.translate(s*j+30,54)
   mark('#314f3c48',7,1,16,5,.119)
   branch(trunk,3.2,0,0,-.8,-37)
   if(j<=3){
     const [a,b,d]=pal[j]
     const maple=j<2
     function leaflets(x,y,rx,ry,col,edge=0){
       c.beginPath()
       for(let i=0;i<24;i++){
         const phi=(i-.5)*2*PI/24
         const amp=R()*.22+(i%2?.85:.73)
         c.lineTo(x+rx*cos(phi)*amp,y+ry*sin(phi)*amp)
       }
       c.closePath();draw(col,edge,'#4a643e')
     }
     const sz=maple?22:15,h=maple?22:24
     leaflets(-3,-26,sz,h,a,2.2)
     leaflets(-6,-31,sz*.86,h*.81,b)
     leaflets(-11,-36,sz*.53,10,d)
     branch(maple?trunk:'#f4e3b4',2.6,-.45,-.4,-2,-18,-4,-31)
     branch(trunk,1.45,-1,-9,6,-19,8,-24)
     branch(trunk,1.59,-2,-13,-10,-22)
     for(let t=0;t<6;t++)mark(d,R()*sz-sz*.7,-R()*17-21,2.7,1.29,.24*R())
   }else{
     const size=j>5?.74:1,leaf=j%2===0?pine:spruce
     const stamp=(x,y,w,h,fill,slant=0)=>{
       c.beginPath();c.moveTo(x-2+slant,y-h)
       for(const [u,v] of [[1,0],[.55,-.13],[.73,0],[.06,.09],[-.66,.05],[-.51,-.12],[-1,0]])c.lineTo(x+u*w,y+v*h)
       c.closePath();draw(fill,1.23,dark)
     }
     for(let i=0;i<3;i++){
       const bottom=-8-i*10,top=28-i*3,w=(16-i*3.27)*size
       stamp(-3,bottom,w,top,leaf)
       if(snow)stamp(-3,bottom-6,.86*w,top-6,'#dfecdb')
       else branch('#96ad66',1.8,-4,bottom-top+6,-w,bottom-4)
     }
   }
   c.restore()
 }
 return im
}
function forest(grove){
 let a=impressions.get(grove)
 if(a)return a
 const stand=grove.trees.map(({x,z,k,seed,radius,site})=>{
   const scale=min(1.3,max(.6,radius/[6.15,4.4,5.8,3.27][k]))
   const size=[9.9,8.3,11.2,7.9][k]*scale
   const no=2*k+Number(abs(seed|0)%2)
   return {x:x-size*.46875,z:z-size*.84375,size,no,site:!!site}
 }).sort((a,b)=>a.z-b.z)
 a={stand,palette:{}};impressions.set(grove,a)
 return a
}
export function pines(c,grove,season,x=0,z=0,span=1100,across=span){
 if(!grove?.trees?.length)return false
 const f=forest(grove),map=f.palette[season]??=print(season)
 for(const t of f.stand){
   if(t.z-z>span+13)break
   if(t.z-z< -span-13||abs(t.x-x)>across+17)continue
   c.drawImage(map,64*t.no,0,64,64,t.x,t.z,t.size,t.size)
 }
 return true
}
