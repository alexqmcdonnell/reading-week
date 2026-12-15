// A pour advects the cream already in the cup. Small drops hold their
// area. Move slowly for a broad bloom, flick the tip to feather a stem
// through it. All distances are in radii, +z towards the barista.
import {clamp,rng,mix} from '../../shore.js'
const {sin,cos,min,max,sqrt,floor,ceil,round,PI}=Math
const N=240,H=N/2
const letters='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ:-'
export function crema(){
 const field=new Float32Array(N*N),temp=new Float32Array(N*N)
 let phase=0,rev=0
 // Radial flow with a little wake. Trace from each cell in a square
 // around the incoming stream back to its origin on the previous surface.
 function drop(x,z,driftX,driftZ,quantity){
   const h=H*(1+x)-.5,k=H*(1+z)-.5
   const r2=quantity*H*H,reach=min(H,32+sqrt(r2)*5),falloff=1/(reach*reach)
   const l=max(0,floor(h-reach)),r=min(N-1,ceil(h+reach))
   const t=max(0,floor(k-reach)),b=min(N-1,ceil(k+reach))
   const a=.47+.349*cos(phase),turn=.134*sin(phase*.46)
   for(let j=t;j<=b;j++){
     const dy=j-k,row=j*N
     for(let i=l;i<=r;i++){
       const dx=i-h,q=dx*dx+dy*dy,u=row+i,d=1-q*falloff
       if(d<0){temp[u]=field[u];continue}
       if(q<r2){
         temp[u]=a+(.985-a)*(1-q/r2)
         continue
       }
       const ratio=r2/q
       const push=(1-sqrt(max(0,1-ratio)))*d
       const swirl=(dy*driftX-dx*driftZ)*-.56*H*d*d/(q+38)
       const curl=turn*ratio+swirl
       const drag=d*d*H*(-.048+.835*ratio)
       const px=clamp(i-dx*push-dy*curl-driftX*drag,0,N-1.01)
       const py=clamp(j-dy*push+dx*curl-driftZ*drag,0,N-1.01)
       const ix=px|0,iy=py|0,index=iy*N+ix,fx=px-ix
       const m=mix(field[index],field[index+1],fx)
       const n=mix(field[index+N],field[index+N+1],fx)
       temp[u]=mix(m,n,py-iy)
     }
   }
   for(let j=t;j<=b;j++)for(let i=j*N+l,end=j*N+r;i<=end;i++)field[i]=temp[i]
   rev++
 }
 function deposit(x,z){
   // A confident dot still gives a mouthful of lovely marbling on tap.
   drop(x,z,0,0,.025)
   phase+=2.57
 }
 function pour(x,z,u,v,seconds){
   const dx=u-x,dz=v-z,r=sqrt(dx*dx+dz*dz)
   // Split large gestures but stay bounded if the pointer jumps.
   const steps=clamp(ceil(max(seconds*32,r*22)),1,28)
   const flow=.379/(1+(r/max(.002,seconds))**2*.167)
   const quantity=(seconds*flow+.014*r)/steps
   if(quantity<.00004)return
   for(let i=1;i<=steps;i++){
     phase+=11*(seconds+.5*r)/steps
     drop(x+dx*i/steps,z+dz*i/steps,dx/steps,dz/steps,quantity)
   }
 }
 function milk(x,z){
   const i=clamp(floor((1+x)*H),0,N-1),j=clamp(floor((1+z)*H),0,N-1)
   return field[i+j*N]
 }
 // Freeze a small two-bit photo negative. 2,134 characters regardless of
 // session length. Keep an exact history of faces separately from the foam.
 function keep(){
   let out='',q=0,bits=0
   for(let j=1;j<N;j+=3)for(let i=1;i<N;i+=3){
     q|=round(field[j*N+i]*3)<<bits
     bits+=2
     if(bits===6){
       out+=letters[q]
       bits=0;q=0
     }
   }
   return out+letters[q]
 }
 function load(data){
   if(typeof data!=='string'||data.length!==2134)return false
   const cells=new Float32Array(6400)
   let p=0
   for(let i=0;i<data.length;i++){
     let q=letters.indexOf(data[i])
     if(q<0)return false
     for(let j=0;j<3&&p<6400;j++,p++,q>>=2)cells[p]=(q&3)/3
   }
   // Develop the small print with a soft interpolation. Edges stay
   // clean at poster size even when the player tilts the chart.
   for(let j=0;j<N;j++){
     const y=clamp((j-1)/3,0,78.999),iy=floor(y)
     for(let i=0;i<N;i++){
       const x=clamp((i-1)/3,0,78.999),ix=floor(x),u=iy*80+ix
       const m=mix(cells[u],cells[u+1],x-ix)
       const n=mix(cells[u+80],cells[u+81],x-ix)
       field[j*N+i]=mix(m,n,y-iy)
     }
   }
   return true
 }
 return {field,milk,keep,load,deposit,pour,get rev(){return rev}}
}
const blend=[
 [97,37,16],[117,43,21],[140,58,23],[157,69,27],[182,89,32],[198,111,49],
 [216,135,63],[224,158,86],[230,170,98],[237,188,118],[240,202,142],[250,218,169],
 [253,233,193],[254,242,210],[255,245,225],[255,250,231]
]
function daub(c,x,z,r,col){
 c.beginPath();c.arc(x,z,r,0,2*PI);c.fillStyle=col;c.fill()
}
// Bake the hazel whorls, tiny bubbles and shaded edge once for a cup.
let roast=null
function roastBase(){
 if(roast)return roast
 const base=new Float32Array(N*N),R=rng('campus coffee')
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const x=(i-H+.5)/H,z=(j-H+.5)/H
   const d=sqrt(x*x+z*z),a=Math.atan2(z,x)
   const ripple=.015*sin(7*a+16*d)+.027*sin(3*a)
   const haze=.43*cos(31*d+5*a)+.22*sin(69*d+3*a)+.35*cos(51*(d+ripple))
   base[i+j*N]=clamp(.086+.161*d+.092*haze+.049*(R()-.5)+.223*clamp((d-.68+ripple)*3)
      +.14*sin(161*(d+ripple*.22))*clamp((d-.847)*6)-.24*clamp((d-.946)*20),0,.59)
 }
 const bubbles=[]
 for(let i=0;i<190;i++){
   const a=2*PI*R(),r=H*(.96-R()**5*.25)
   const d=.48+1.62*R()**2
   bubbles.push([H+r*cos(a),H+r*sin(a),d])
 }
 return roast={base,bubbles}
}
export function liquid(ctx){
 const {base,bubbles}=roastBase()
 const photo=ctx.createImageData(N,N),pixels=photo.data
 const ramp=new Uint8Array(768)
 for(let i=0;i<256;i++){
   const v=i*.0588,h=floor(v)
   for(let c=0;c<3;c++)ramp[i*3+c]=round(mix(blend[h][c],blend[h+1][c],v-h))
 }
 return function show(cup){
   const f=cup.field
   for(let i=0;i<f.length;i++){
     const m=f[i],frost=m>.32&&m<.88&&i>=N&&i<f.length-N?m*.52+.12*(f[i-1]+f[i+1]+f[i-N]+f[i+N]):m
     const tone=mix(base[i],.983,frost)
     const j=i*4,k=3*round(tone*255)
     pixels[j]=ramp[k];pixels[j+1]=ramp[k+1];pixels[j+2]=ramp[k+2];pixels[j+3]=255
   }
   ctx.putImageData(photo,0,0)
   for(const [x,z,r] of bubbles){
     daub(ctx,x,z,r,'#59240fc4');daub(ctx,x-.37*r,z-.41*r,r*.56,'#ffc96b')
   }
   ctx.strokeStyle='#fffadd9f';ctx.lineCap='round'
   for(const [a,b,r,w] of [[3.6,4.14,.95,1.5],[3.69,3.91,.913,.73],[4.34,4.77,.96,1.27],[.34,.64,.94,.91],[2.56,2.69,.95,.8]]){
     ctx.lineWidth=w;ctx.beginPath();ctx.arc(H,H,r*H,a,b);ctx.stroke()
   }
 }
}
export const size=N
