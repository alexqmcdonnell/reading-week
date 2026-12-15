// Make a pocket-size silent movie entirely on the player's device.
// A frame at the top of the jump already contains the paper, the whole
// cast and all but a few of the inks. Keep one palette across the cut.
import {drawing} from './rotoscope.js'
const {floor,round,min,max,sqrt}=Math
const key=(p,i)=>((p[i]>>3)<<10)|((p[i+1]>>3)<<5)|(p[i+2]>>3)
function paint(data){
 const colors=new Uint8Array(768)
 const ids=new Int16Array(32768).fill(-1)
 const bins=new Array(32768),used=[]
 for(let i=0;i<data.length;i+=4){
    const k=key(data,i)
    let e=bins[k]
    if(!e){
      e=bins[k]={k,r:0,g:0,b:0,n:0,d:Infinity}
      used.push(e)
    }
    e.r+=data[i];e.g+=data[i+1];e.b+=data[i+2];e.n++
 }
 let first=used[0]
 for(const q of used){
   q.r=round(q.r/q.n);q.g=round(q.g/q.n);q.b=round(q.b/q.n)
   q.weight=sqrt(q.n)
   if(first.n<q.n)first=q
 }
 let n=min(256,used.length)
 for(let j=0;j<n;j++){
    const {r,g,b,k}=first
    ids[k]=j
    colors[3*j]=r;colors[3*j+1]=g;colors[3*j+2]=b
    let top=-1
    for(let i=0;i<used.length;i++){
      const q=used[i]
      q.d=min(q.d,2*(q.r-r)**2+3*(q.g-g)**2+(q.b-b)**2)
      const d=q.d*q.weight
      if(d>top){first=q;top=d}
    }
 }
 function nearest(r,g,b){
   let d=Infinity,match=0
   for(let i=0;i<3*n;i+=3){
     const shift=2*(r-colors[i])**2+3*(g-colors[i+1])**2+(b-colors[i+2])**2
     if(shift<d){d=shift;match=i}
   }
   return match/3
 }
 return {colors,put(frame,dest){
   for(let i=0,j=0;i<frame.length;i+=4){
      const k=key(frame,i)
      if(ids[k]<0)ids[k]=nearest(frame[i],frame[i+1],frame[i+2])
      dest[j++]=ids[k]
   }
 }}
}
function coder(){
 const dict=new Int16Array(1<<20)
 const keys=new Int32Array(4096)
 // 8-bit singletons. Two control codes precede the phrase table.
 return function compress(bytes){
   const data=new Uint8Array(bytes.length*2+40)
   let offset=0,nb=0,bits=0,count=258,size=9
   function emit(code){
     bits|=code<<nb;nb+=size
     while(nb>=8){data[offset++]=bits&255;nb-=8;bits>>>=8}
   }
   function flush(){
     for(let k=258;k<count;k++)dict[keys[k]]=0
     count=258;size=9
   }
   emit(256)
   let p=bytes[0]
   for(let i=1;i<bytes.length;i++){
      const k=p<<8|bytes[i]
      if(dict[k]){p=dict[k];continue}
      emit(p)
      if(count===(1<<size)&&size<12)size++
      if(count===4096){emit(256);flush()}
      else{keys[count]=k;dict[k]=count++}
      p=bytes[i]
   }
   emit(p)
   if(count===(1<<size)&&size<12)size++
   emit(257)
   if(nb)data[offset++]=bits&255
   flush()
   const buffer=new Uint8Array(offset+Math.ceil(offset/255)+1)
   for(let j=0,i=0;i<offset;i+=255){
     const length=min(255,offset-i)
     buffer[j++]=length
     buffer.set(data.subarray(i,i+length),j)
     j+=length
   }
   return buffer
 }
}
const pair=n=>[n&255,n>>>8]
const word=(...ns)=>new Uint8Array(ns)
export function pocket(canvas,film){
 const w=480,h=291
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
 const n=film.frames.length
 function pose(i){
    drawing(c,(i+.5)/n,w,h,film)
    return c.getImageData(0,0,w,h).data
 }
 const top=film.frames.findIndex(q=>q.h===film.high)
 const palette=paint(pose(max(0,top)))
 const compress=coder()
 const out=['GIF89a',word(...pair(w),...pair(h),247,0,0),palette.colors,word(33,255,11),'NETSCAPE2.0',word(3,1,0,0,0)]
 const frame=new Uint8Array(w*h)
 for(let i=0;i<n;i++){
    palette.put(pose(i),frame)
    // Freeze the heel of the flipbook briefly before looking again.
    const hold=i+1===n?61:i===0?21:i===top?15:8
    out.push(word(33,249,4,4,hold,0,0,0,44,0,0,0,0,...pair(w),...pair(h),0,8),compress(frame))
 }
 out.push(word(59))
 return new Blob(out,{type:'image/gif'})
}

