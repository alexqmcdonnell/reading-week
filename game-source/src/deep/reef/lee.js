// A tile-locked relief trace under the garden. Repainting on a new patch
// preserves exact alignment of every texel, even at swimming speed.
import * as T from '../../vendor/three.module.js'
const {max,min,floor,abs}=Math
export function relief(U){
 if(!U.rwLee||!U.rwPatch)return ()=>{}
 const n=384,px=4,bytes=new Uint8Array(n*n)
 const map=new T.DataTexture(bytes,n,n,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 U.rwLee.value=map
 function shade(x,z,c,s,r,w,t){
   // Cut a soft elliptical crescent, with the dark toe on the lee side.
   const d=max(r,w)
   if(x<0-d||x>n+d||z<0-d||z>n+d)return
   const a=max(1,floor(x-d)),b=min(n-2,floor(x+d))
   const v=max(1,floor(z-d)),u=min(n-2,floor(z+d))
   const x1=c/r,x2=s/r,x3=s/w,x4=c/w
   for(let j=v;j<=u;j++){
     const Z=j+.5-z,row=j*n
     for(let i=a;i<=b;i++){
        const X=i+.5-x,p=X*x1-Z*x2,q=X*x3+Z*x4,f=p*p+q*q
        if(f>=1)continue
        const luminance=t*(1-f)*(1-f)
        if(bytes[row+i]<luminance)bytes[row+i]=luminance
     }
   }
 }
 // Moving a tile carries the central relief over exactly. Only the strips
 // uncovered at the edges need to sample the new stones.
 let lastX=Infinity,lastZ=Infinity
 return (X,Z,chunks)=>{
   const dx=(lastX-X)*px,dz=(lastZ-Z)*px
   lastX=X;lastZ=Z
   let left=n,right=0,top=n,bottom=0
   if(abs(dx)<n-46&&abs(dz)<n-46){
     left=max(0,dx)+19;right=n+min(0,dx)-19
     top=max(0,dz)+19;bottom=n+min(0,dz)-19
     for(let j=top;j<bottom;j++){
       const row=(dz>0?bottom+top-j-1:j)*n
       const src=row-dz*n-dx
       bytes.copyWithin(row+left,src+left,src+right)
       bytes.fill(0,row,row+left)
       bytes.fill(0,row+right,row+n)
     }
     bytes.fill(0,0,n*top);bytes.fill(0,n*bottom,n*n)
   }else bytes.fill(0)
   const A=X+(left-n*.5)/px+3,B=X+(right-n*.5)/px-3
   const C=Z+(top-n*.5)/px+3,D=Z+(bottom-n*.5)/px-3
   U.rwPatch.value.set(X,Z,px/n)
   for(let j=0;j<chunks.length;j++){
     const items=chunks[j],b=items.bounds
     if(b&&b.min.x>A&&b.max.x<B&&b.min.z>C&&b.max.z<D)continue
     for(let k=0;k<items.length;k++){
       const o=items[k],sx=o.sx,sz=o.sz,sy=o.sy
       const x=(o.x-X+.18*sy)*px+n*.5,z=(o.z-Z+.157*sy)*px+n*.5
       const guard=o.pad?o.pad*px*1.73+1:64
       if(x-guard>left&&x+guard<right&&z-guard>top&&z+guard<bottom)continue
       if(o.id<=3){
        if(sy<.106)continue
        shade(x,z,o.c,o.s,(sx*1.665+.177)*px,(sz*1.692+.119)*px,254)
       }else if(o.id===4){
        shade(x,z,o.c,o.s,sx*1.21*px,sz*1.21*px,54)
       }else{
        const span=min(1.41,.19+o.rad*.81+.163*sy)
        shade(x,z,o.c,o.s,span*1.16*px,span*px,min(164,69+sy*44))
       }
     }
   }
   map.needsUpdate=true
 }
}
