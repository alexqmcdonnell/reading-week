// Fixed ship fittings have no bones or UV skin. In a dive their detail
// must be ready within a few strokes. Write just the two lit attributes
// and positions, sharing the same stock section shapes as the other boats.
import * as T from '../../vendor/three.module.js'
import {Yard,Boards} from '../../lake/kit.js'

const swatches=new Map()
function paint(number){
 if(typeof number==='object')return number
 let c=swatches.get(number)
 if(!c){c=new T.Color(number);swatches.set(number,c)}
 return c
}
const {sqrt,round,min,max}=Math
function vertex(geo,v,n,col,index){
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('color',new T.Uint16BufferAttribute(col,3,true))
 geo.setAttribute('normal',new T.Int16BufferAttribute(n,3,true))
 geo.setIndex(new T.Uint16BufferAttribute(index,1))
 return geo
}
export class Cast extends Yard {
 pt(x,y,z,nx,ny,nz,colour,light=1){
   const m=this.matrix.elements,c=paint(colour),s=light*65535
   const len=nx*nx+ny*ny+nz*nz
   const k=len>0?32767/sqrt(len):0
   this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14])
   this.n.push(round(k*(m[0]*nx+m[4]*ny+m[8]*nz)),round(k*(m[1]*nx+m[5]*ny+m[9]*nz)),round(k*(m[2]*nx+m[6]*ny+m[10]*nz)))
   this.col.push(min(65535,c.r*s+.5),min(65535,c.g*s+.5),min(65535,c.b*s+.5))
 }
 stud(x,y,z,r,c,n=6){
   if(r>=.041)return super.stud(x,y,z,r,c,n)
   const j=this.v.length/3
   this.pt(x,y+r,z,0,1,0,c);this.pt(x,y-r,z,0,-1,0,c)
   this.pt(x-r,y,z,-1,0,0,c);this.pt(x,y,z+r,0,0,1,c)
   this.pt(x+r,y,z,1,0,0,c);this.pt(x,y,z-r,0,0,-1,c)
   for(let i=0;i<4;i++){
     const a=j+2+i,b=j+2+((i+1)&3)
     this.index.push(j,a,b,j+1,b,a)
   }
 }
 post(x,y,z,r,h,c,n=9,r2=r){
   if(r>.104)return super.post(x,y,z,r,h,c,n,r2)
   this.section(x,y,z,c,[[0,r],[h,r2],[h,0]],min(n,7))
 }
 finish(){return vertex(new T.BufferGeometry(),this.v,this.n,this.col,this.index)}
}
export class Timber extends Boards{
 constructor(){super();this.normal=[]}
 quad(a,b,c,d,colour){
   const e=b[0]-a[0],f=b[1]-a[1],g=b[2]-a[2],h=d[0]-a[0],i=d[1]-a[1],j=d[2]-a[2]
   const x=f*j-g*i,y=g*h-e*j,z=e*i-f*h
   const k=32767/sqrt(max(1e-18,x*x+y*y+z*z)),t=paint(colour)
   const nx=round(x*k),ny=round(y*k),nz=round(z*k)
   const r=t.r*65535+.5,s=t.g*65535+.5,q=t.b*65535+.5
   const o=this.P.length/3
   this.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2])
   this.C.push(r,s,q,r,s,q,r,s,q,r,s,q)
   this.normal.push(nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz)
   this.I.push(o,o+1,o+2,o,o+2,o+3)
 }
 mesh(name,mat){
   const o=new T.Mesh(vertex(new T.BufferGeometry(),this.P,this.normal,this.C,this.I),mat)
   o.name=name;return o
 }
}
