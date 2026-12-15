import {chart} from './forelands.js'
const {ceil,cos,sin,min,max,abs,sqrt,floor,hypot,atan2,PI}=Math
const turn=2*PI,N=4096,mask=N-1,rad=turn/N
const ratio=1/rad
const A=708,U=2,L=2*A/U+1

function roundCoves(ring){
 const out=[]
 for(let i=0;i<ring.length;i++){
   const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length]
   out.push([.77*x+.23*u,.77*y+.23*v],[.23*x+.77*u,.23*y+.77*v])
 }
 return out
}
function outline(){
 const path=roundCoves(roundCoves(chart))
 let length=0
 const edges=[],corners=[]
 for(let i=0;i<path.length;i++){
   const [x,z]=path[i],[u,v]=path[(i+1)%path.length]
   const d=hypot(u-x,v-z)
   if(d<.0001)continue
   edges.push([x,z,u-x,v-z,length,d])
   length+=d
 }
 // A grain in the bedrock. Exposed headlands have crinkled granite
 // faces and blocks along the fault line, the sheltered side is sand.
 for(let j=0,k=0;j<N;j++){
   const y=j*length/N
   while(edges[k][4]+edges[k][5]<y)k++
   const [a,b,u,v,at,d]=edges[k],t=(y-at)/d
   let x=a+u*t,z=b+v*t
   const rough=max(0,min(1,1.06-z*.0024))*(x>-449&&x<427&&z>169?.12:1)
   const r=x+z*1.36,s=x*.86-z*.79
   const curl=rough*(.68*sin(r*.073)+.32*sin(s*.288)+.25*cos(r*.534+s*.14)+.103*sin(s*.49+r*1.19))
   corners.push([x+curl*.87,z-curl*.76])
 }
 // Keep the area of the main island at exactly a square kilometre.
 // The long north bank has room for the last few metres of adjustment.
 let lo=-31,hi=31
 for(let pass=0;pass<29;pass++){
   let area=0
   const delta=(hi+lo)*.5
   for(let j=0;j<N;j++){
     const p=corners[j],[x,z]=p
     const weight=max(0,min(1,(x-191)/92,(460-x)/94,(-508-z)/68))
     p[2]=z-weight*delta
   }
   for(let j=0;j<N;j++){
     const a=corners[j],b=corners[(j+1)&mask]
     area+=a[0]*b[2]-a[2]*b[0]
   }
   if(area<2e6)lo=delta;else hi=delta
 }
 const samples=new Float32Array(N*4)
 for(let i=0;i<N;i++){
   const [x,,z]=corners[i]
   const a=corners[(i+3)&mask],b=corners[(i-3)&mask]
   const d=hypot(a[0]-b[0],a[2]-b[2])||1
   samples[i*4]=x;samples[i*4+1]=z
   samples[i*4+2]=(b[2]-a[2])/d;samples[i*4+3]=(a[0]-b[0])/d
 }
 return samples
}
const ring=outline()
// Seed a signed two-metre distance grid with exact projections onto the
// beach, then sweep its long axis and cross axis in both directions.
// This also handles bays that fold back on themselves.
const outer=new Float32Array(N)
function distanceGrid(){
 const d=new Float32Array(L*L).fill(2048)
 const rows=Array.from({length:L},()=>[])
 for(let j=0;j<N;j++){
    const p=4*j,q=((j+1)&mask)*4
    const x=ring[p],z=ring[p+1],a=ring[q],b=ring[q+1],u=a-x,v=b-z
    const len=u*u+v*v,inv=len>0?1/len:0
    for(let k=ceil((min(z,b)+A)/U);k*U-A<max(z,b);k++)rows[k].push(x+(k*U-A-z)/v*u)
    for(let k=ceil((min(z,b)+A)/U)-2;k*U-A<=max(z,b)+U*2;k++)
    for(let m=ceil((min(x,a)+A)/U)-2;m*U-A<=max(x,a)+U*2;m++){
      const h=m*U-A-x,l=k*U-A-z,t=max(0,min(1,(h*u+l*v)*inv))
      const i=k*L+m
      d[i]=min(d[i],sqrt((h-t*u)**2+(l-t*v)**2))
    }
    const first=atan2(z,x)*ratio,last=first+atan2(x*b-z*a,x*a+z*b)*ratio
    for(let k=ceil(min(first,last));k<=max(first,last);k++){
       const h=k*rad,r=(x*v-z*u)/(cos(h)*v-sin(h)*u)
       if(r>0&&Number.isFinite(r))outer[k&mask]=max(outer[k&mask],r)
    }
 }
 for(const r of [1,-1]){
   for(let k=0;k<L;k++){
     let i=r===1?k*L:d.length-1-k*L
     for(let m=0;m<L;m++,i+=r){
       let v=d[i]
       if(m)v=min(v,d[i-r]+U)
       if(k){
         v=min(v,d[i-r*L]+U)
         if(m)v=min(v,d[i-r*L-r]+U*1.414214)
         if(m+1<L)v=min(v,d[i-r*L+r]+U*1.414214)
         if(k>1&&m>0&&m+1<L)v=min(v,min(d[i-r*L*2-r],d[i-r*L*2+r])+U*2.236068)
         if(m>1&&m+2<L)v=min(v,min(d[i-r*L-r*2],d[i-r*L+r*2])+U*2.236068)
       }
       d[i]=v
     }
   }
 }
 for(let k=0;k<L;k++){
   const row=rows[k].sort((a,b)=>a-b)
   for(let m=0,i=0;m<L;m++){
     while(i<row.length&&row[i]<m*U-A)i++
     if(!(i&1))d[k*L+m]*=-1
   }
 }
 return d
}
const data=distanceGrid()
export function shore(x,z){
 const u=(x+A)/U,v=(z+A)/U
 let a=floor(u),b=floor(v),outside=0
 if(a<0||b<0||a>=L-1||b>=L-1){
   a=max(0,min(L-2,a));b=max(0,min(L-2,b))
   outside=U*hypot(u-a,v-b)
 }
 const i=a+b*L,h=data[i],j=data[i+L],dx=outside?0:u-a,dz=outside?0:v-b
 return (h+dx*(data[i+1]-h))*(1-dz)+dz*(j+dx*(data[i+L+1]-j))-outside
}
export function polar(a,inset=0){
 const t=a*ratio,i=floor(t),u=(i&mask)*4,v=((i+1)&mask)*4,k=t-i
 const x=ring[u]+(ring[v]-ring[u])*k,z=ring[u+1]+(ring[v+1]-ring[u+1])*k
 if(!inset)return [x,z]
 const local=Math.min(1,12/abs(inset)),s=(1-local)*inset/hypot(x,z)
 return [x*(1-s)+ring[u+2]*local*inset,z*(1-s)+ring[u+3]*local*inset]
}
export function radius(a){
 const t=a*ratio,b=floor(t)
 return outer[b&mask]+(outer[(b+1)&mask]-outer[b&mask])*(t-b)
}

