export async function elevation(){
 if(typeof DecompressionStream==='undefined'||typeof window==='undefined')return
 try{
   const r=await fetch(new URL('./isle.land',import.meta.url))
   if(!r.ok)return
   const raw=await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
   if(raw.byteLength!==2101250)return
   const d=new Int16Array(raw),heights=new Float32Array(d.length)
   for(let i=0;i<d.length;i++){
     const prev=i>0?d[i-1]:0,up=i>1024?d[i-1025]:0,both=i>1025?d[i-1026]:0
     d[i]+=prev+up-both;heights[i]=d[i]/320
   }
   return heights
 }catch{}
}
