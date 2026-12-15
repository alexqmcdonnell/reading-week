// Cut a private copy from the very same recorded notes as the turntable.
// The audio device can stay asleep. All scratch space belongs to this press.
const {abs,cos,sin,PI,min,max,ceil,floor,round,sqrt}=Math
const rate=24000,taps=16,phases=256

// Windowed sinc interpolation. Narrow the passband on faster notes so the
// high strings don't fold back down into the tune. Reuse the coefficients
// across notes, never a pitch-shifted copy of the recording.
function filter(bank,step){
 const key=min(phases,max(1,floor(.94*phases/step)))
 if(bank.has(key))return bank.get(key)
 const table=new Float32Array(taps*phases),cut=key/phases
 for(let p=0;p<phases;p++){
   const start=p*taps
   let area=0
   for(let i=0;i<taps;i++){
     const d=PI*(i+1-taps*.5-p/phases)
     const weight=(d?sin(d*cut)/d:cut)*(.5+.5*cos(d*2/taps))
     table[start+i]=weight
     area+=weight
   }
   for(let i=start;i<start+taps;i++)table[i]/=area
 }
 bank.set(key,table)
 return table
}
function cue(notes,clip,beat,v){
 const step=clip.rate*(v.pitch??1)/rate
 const start=round(rate*(beat.time+(v.delta??0)))
 const gain=(beat.level??1)*v.gain,pan=max(-1,min(1,v.pan??0))
 if(!Number.isFinite(step+start+gain+pan)||step<=0||start<0)return false
 const id=v.sample+':'+step
 if(!notes.has(id))notes.set(id,{clip,step,strikes:[]})
 const {b}=clip
 // Equal power for a single microphone. With a stereo pair only move
 // the far channel across, preserving both microphones at centre.
 const angle=b?pan*PI*.5:(pan+1)*PI*.25
 const ll=b&&pan<0?1:cos(angle),lr=b&&pan<0?0:sin(angle)
 const rl=b&&pan<0?-sin(angle):0,rr=b&&pan<0?cos(angle):1
 notes.get(id).strikes.push({start,ll:gain*ll,lr:gain*lr,rl:gain*rl,rr:gain*rr})
 return true
}
// A recurring note is retuned just once, a few milliseconds at a time.
// Lay each strike of the phrase onto the two mix lanes at its own level.
function play(left,right,strip,bank,{clip,step,strikes}){
 const coeff=filter(bank,step),stride=step*phases
 const count=min(left.length,ceil(clip.a.length/step))
 for(let channel=0;channel<(clip.b?2:1);channel++){
   const a=channel?clip.b:clip.a
   for(let first=0;first<count;first+=strip.length){
     const n=min(strip.length,count-first)
     for(let j=0;j<n;j++){
       const i=first+j,at=round(i*stride)
       const base=floor(at/phases)+1-taps/2,offset=(at%phases)*taps
       const end=min(taps,a.length-base)
       let value=0
       for(let m=max(0,-base);m<end;m++)value+=a[base+m]*coeff[offset+m]
       // Ease only the edges of the take. Keep the hammer transient intact.
       const t=min(1,i/24,(count-1-i)/168)
       strip[j]=value*t*t*(3-2*t)
     }
     for(const hit of strikes){
       const l=channel?hit.rl:hit.ll,r=channel?hit.rr:hit.lr
       const at=hit.start+first,end=min(n,left.length-at)
       for(let j=0;j<end;j++){
         left[at+j]+=strip[j]*l
         right[at+j]+=strip[j]*r
       }
     }
   }
 }
}
function wave(left,right){
 const frames=left.length,size=frames*4
 // Take out microphone bias below the bass line. Use one gain for both
 // channels and every bar, so the quiet answer keeps its distance.
 const pole=1-Math.exp(-2*PI*13/rate)
 let energy=0,peak=0
 for(const track of [left,right]){
   let bias=0
   for(let i=0;i<frames;i++){
     const dry=track[i]-bias
     bias+=pole*dry
     const t=min(1,(frames-1-i)/1440)
     const value=dry*t*t*(3-2*t)
     track[i]=value
     energy+=value*value
     peak=max(peak,abs(value))
   }
 }
 if(!Number.isFinite(peak))return null
 const gain=peak?32767*min(.84/peak,.112/sqrt(energy/(2*frames))):0
 const out=new ArrayBuffer(44+size),d=new DataView(out)
 const tag=(n,s)=>{for(let j=0;j<s.length;j++)d.setUint8(n+j,s.charCodeAt(j))}
 tag(0,'RIFF');d.setUint32(4,36+size,true);tag(8,'WAVEfmt ')
 d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true)
 d.setUint32(24,rate,true);d.setUint32(28,rate*4,true)
 d.setUint16(32,4,true);d.setUint16(34,16,true)
 tag(36,'data');d.setUint32(40,size,true)
 for(let i=0;i<frames;i++){
   d.setInt16(44+i*4,round(left[i]*gain),true)
   d.setInt16(46+i*4,round(right[i]*gain),true)
 }
 return new Blob([out],{type:'audio/wav'})
}
export function master(side,vinyl){
 const n=round(side?.duration*rate)
 if(!Number.isSafeInteger(n)||n<=0||n*4+36>0xffffffff||!side?.events?.length||
    typeof vinyl!=='function'||typeof Blob!=='function')return null
 // Resolve every key before mixing. A missing bank can finish loading
 // and the student can try again without receiving a half-empty record.
 const clips=new Map(),bank=new Map(),notes=new Map()
 try{
   for(const e of side.events)for(const v of e.arg.voices){
     if(!clips.has(v.sample)){
       const buf=vinyl(v.sample)
       if(!buf||!(buf.sampleRate>0)||buf.numberOfChannels>2)return null
       const a=buf.getChannelData(0),b=buf.numberOfChannels===2?buf.getChannelData(1):null
       if(!a?.length||buf.numberOfChannels===2&&a.length!==b?.length)return null
       clips.set(v.sample,{a,b,rate:buf.sampleRate})
     }
     if(!cue(notes,clips.get(v.sample),e,v))return null
   }
 }catch{return null}
 const l=new Float32Array(n),r=new Float32Array(n),strip=new Float32Array(2048)
 for(const note of notes.values())play(l,r,strip,bank,note)
 return wave(l,r)
}
