// Three camp signals, copied at canoe scale from the hand-sewn flags
// on the outer rocks. They appear on every boat borrowed afterwards.
import * as T from '../vendor/three.module.js'
import {cos,sin,PI,TAU,painted} from './kit.js'
export const islands=[
 {name:'Split Rock',stamp:'islet.pine',ink:0x1c625c,icon:'leaf',title:'Windblown pine',x:-1.72,z:-1.49,yaw:1.32},
 {name:'The Sounding',stamp:'islet.north',ink:0x224f80,icon:'stars',title:'North Star',x:1.17,z:-.64,yaw:2.95},
 {name:'Strawberry Islet',stamp:'islet.berry',ink:0xa5363e,icon:'food',title:'Wild strawberry',x:-.91,z:.41,yaw:.56}
]
let fabric
function print(){
 const map=painted(448,768,(c,w,H)=>{
   const h=H/3
   const red='#bc3527',blue='#18416c',cream='#fff2c9',gold='#ffbf38',green='#0a5247'
   const fill=(colour,x,y,u,v)=>{c.fillStyle=colour;c.fillRect(x,y,u,v)}
   function shape(colour,...points){
      c.beginPath()
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
      c.closePath();c.fillStyle=colour;c.fill()
   }
   const dot=(colour,x,y,r)=>{
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=colour;c.fill()
   }
   for(let row=0;row<3;row++){
      c.save();c.translate(0,row*h)
      const col=[green,blue,red][row]
      fill(col,0,0,w,h)
      if(row===0){
        shape(gold,0,202,133,143,326,229,w,204,w,h,0,h)
        shape(cream,129,232,129,173,46,190,123,137,68,141,132,90,87,102,170,31,201,61,169,56,225,119,183,109,256,172,163,154,157,232)
        dot(red,278,61,37)
      }else if(row===1){
        const star=[green]
        for(let i=0;i<16;i++){
           const a=i*PI/8,r=i%2?25:i%4===0?113:66
           star.push(189+sin(a)*r,128+cos(a)*r)
        }
        star[0]=gold;shape(...star)
        dot(cream,189,128,33)
        for(const [x,y] of [[78,79],[299,42],[305,180],[360,73],[68,217]])dot(cream,x,y,8)
        fill(cream,0,8,w,13);fill(cream,0,h-20,w,13)
      }else{
        fill(cream,116,0,156,h)
        for(const x0 of [0,284])for(let y=0;y<4;y++)for(let x=0;x<3;x++)if((x+y)%2===0)
           fill(cream,x0+58*x,64*y,58,64)
        dot(cream,187,128,124)
        c.beginPath();c.moveTo(108,117);c.bezierCurveTo(96,38,273,51,268,121)
        c.bezierCurveTo(268,174,210,221,187,227);c.bezierCurveTo(158,216,110,171,108,117)
        c.fillStyle=red;c.fill()
        shape(green,182,65,141,34,159,64,100,66,157,83,140,111,184,95,212,124,214,93,260,88,220,66,248,36,197,62,186,24)
        for(let i=0;i<9;i++)dot(gold,141+(i%3)*48+(i%2)*6,129+Math.floor(i/3)*19+(i%2)*9,5)
      }
      fill(cream,0,0,19,h)
      c.setLineDash([6,5]);c.strokeStyle='#653919aa';c.lineWidth=1.7
      c.strokeRect(12,8,w-18,h-16)
      for(let y=0;y<h;y+=3)fill('#41230c26',0,y,w,1)
      c.restore()
   }
 })
 return new T.MeshLambertMaterial({side:T.DoubleSide,map,emissiveMap:map,emissive:0x281d10})
}
export function flag(row){
 const cols=14,rows=5,P=[],U=[],I=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,N=cols+1,k=i+j*N
   const split=row===0?.21*(1-Math.abs(2*v-1)):0
   const taper=row===1?.52:row===0?.26:.13
   const x=u*(1-split*u*u),y=-.621*v*(1-taper*u)
   P.push(x,y,0)
   U.push(x,1-(row+.012+.976*v)/3)
   if(i&&j)I.push(k-N-1,k-N,k-1,k-1,k-N,k)
 }
 const geo=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(P,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos)
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I)
 const mesh=new T.Mesh(geo,fabric??=print());mesh.name=islands[row].title
 mesh.frustumCulled=false
 function flutter(t,power=.7){
   for(let i=0;i<P.length;i+=3){
     const x=P[i],y=P[i+1],angle=t*(5.2+power*5.8)-x*7.47+row*1.26
     pos.setXYZ(i/3,x*(1-.07*(1-power)),y+x*(.031*cos(angle)-.18*(1-power)),
       (.07+.09*power)*x*sin(angle-.41*y))
   }
   pos.needsUpdate=true;geo.computeVertexNormals()
 }
 flutter(0)
 return {mesh,flutter}
}
