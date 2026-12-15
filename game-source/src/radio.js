// Radio Loon • All voices start from microphone recordings, including
// rewards and sparse musical gestures. Attribution in audio/CREDITS.txt.
const {abs,cos,sin,sqrt,hypot,min,max,exp,floor,PI}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const mix=(a,b,t)=>a+(b-a)*t
const ramp=(a,b,x)=>clamp((x-a)/(b-a))
const targetValue=new WeakMap()
function aim(p,v,t,r=.065){
  // The AudioParam curves continue independently between changes. Avoid
  // queuing identical ramps on every frame when the player is still.
  if(targetValue.get(p)===v)return
  targetValue.set(p,v)
  p.setTargetAtTime(v,t,r)
}
const near=(x,z,b)=>hypot(x-b.x,z-b.z)
const keyset=['sunset','travel']
const records={sunset:{title:'Autumn Sunset',duration:96.37},travel:{title:'Travel Light',duration:113.15}}
const onAir=new Set(['request','sunset','travel'])
const deepCue=new Set(['postmark','passingSchool','diveIn','diveOut','diveEcho','diveReturn','diveFind','diveFoam','diveStroke','wreckBell','wreckCreak'])
const inHand=new Set(['level','reward','select','photo','camera','success','discover','coin'])
const movingEar=new Set(['postmark','passingSchool','wreckBell','wreckCreak','diveReturn','geese','bell','rack','bark','honk','whistle','loon','owl','bird','tower','guitar','nell','amir','meow','purr','gull','ship','brew','hello','piano','cutBeat','murmur','roofBell','tinBird','tinBell','bentBell'])
const comesFromActor=new Set(['five','bell','honk','hello','laugh','guitar','purr','bark','meow','wings'])
const lanternSounds=new Set(['skyScore','loonStart','loonLift','loonWing','loonNote','loonDive','loonSpark','loonLand'])
const doppler=new Set(['bell','ship','whistle','honk','tower','geese','loon','owl','gull'])
const lengths={stone:6,grass:6,gravel:4,road:3,tile:6,wood:6,plank:4,leaves:6,wade:4,stride:3,swim:3,dribble:3,racket:3,chuckle:3}
const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767]
const shifts=[-1,-1,-1,-1,2,4,6,8]
// IMA has just 89 predictor states and 16 codes. One small table shared
// by every instrument keeps the first strike out of the frame budget.
const delta=new Int32Array(89*16),nextState=new Uint16Array(89*16)
for(let i=0;i<delta.length;i++){
  const step=steps[i>>4],k=i&15
  const d=(step>>3)+(k&4?step:0)+(k&2?step>>1:0)+(k&1?step>>2:0)
  delta[i]=k&8?-d:d
  nextState[i]=clamp((i>>4)+shifts[k&7],0,88)<<4
}
const muLaw=new Float32Array(256)
for(let i=0;i<256;i++){
  const u=i^255,v=(((u&15)*8+132)<<((u>>4)&7))-132
  muLaw[i]=(u&128?-v:v)/32768
}

// Store short cuts at 24 kHz and unpack only when heard. This keeps
// shoe strikes and shutter clicks in sync across MP3 decoder priming.
function unpack(data,library){
  const view=new DataView(data),utf=new TextDecoder()
  if(view.getUint32(0)!==0x42415931)throw Error('Missing sound index')
  const n=view.getUint32(4,true)
  const rows=JSON.parse(utf.decode(new Uint8Array(data,8,n)))
  let at=8+n
  const parts=[]
  for(const [name,bytes,mu] of rows){
    if(!/^[a-z0-9]{1,32}$/.test(name)||bytes<1||bytes>240000)throw Error('Invalid sound')
    parts.push([name,{mu,data:new Uint8Array(data,at,bytes)}])
    at+=bytes
  }
  if(at!==data.byteLength)throw Error('Incomplete sound data')
  for(const [name,item] of parts)library.set(name,item)
}
function voice(c,item,budget=Infinity){
  if(item.clip)return item.clip
  const {mu,data}=item
  const partial=item.partial
  const clip=partial?.clip||c.createBuffer(1,data.length*(mu?1:2),24000)
  const out=clip.getChannelData(0)
  const start=partial?.end||0,end=min(data.length,start+budget)
  let state=partial?.state||0,value=partial?.value||0
  if(mu){
    for(let i=start;i<end;i++)out[i]=muLaw[data[i]]
  }else{
    for(let i=start,j=2*start;i<end;i++){
      const b=data[i],first=state|(b>>4),second=nextState[first]|(b&15)
      value=min(32767,max(-32768,value+delta[first]))
      out[j++]=value/32768
      value=min(32767,max(-32768,value+delta[second]))
      out[j++]=value/32768
      state=nextState[second]
    }
  }
  if(end<data.length){
    item.partial={clip,state,value,end}
    return
  }
  item.partial=null
  item.clip=clip
  return clip
}

// The cast keep their own grain, pace and inflection from one meeting to
// the next. These edits in milliseconds all come from the greetings in
// town.bin. Keep the natural breaths and changes in pitch within a vowel.
const words=[
  ['agree0',19,205,1.08],['agree0',244,447,.69],['agree1',21,156,.93],
  ['agree1',285,476,.98],['agree1',392,588,.99],['chuckle0',346,477,.84],
  ['chuckle0',497,627,1.14],['ask1',72,268,.93],['ask1',254,419,1.01],
  ['ask1',395,549,1.04],['ask1',472,664,.84],['notice0',28,174,.73],
  ['notice0',152,302,.78],['notice0',255,434,1.07],['notice0',38,306,.76],
  ['chuckle1',0,148,1.05],['chuckle1',195,374,.97],['giggle',25,184,.74],
  ['giggle',399,521,.75],['chuckle2',383,535,.84],['chuckle2',184,309,.68],
  ['chuckle0',187,468,.63],['giggle',23,351,.77],['chuckle1',0,375,.81]
]
// Neighbours in each row have a similar timbre. Last three columns
// are cadences for a question, a statement and a shared joke.
const accents=[
  [[0,2,3,0,6,5,1], [1,4], [0,5,6],21],
  [[2,3,1,7,4,0,8], [4,9], [8,0,5],21],
  [[7,11,8,13,7,9,12], [9,10], [12,13,8],23],
  [[12,11,18,9,11,17,12], [10,14], [12,18,19],22],
  [[15,19,16,17,11,18,20], [16,20], [19,18,12],22]
]
function signature(id){
  let h=2166136261
  for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619)
  return (h^h>>>16)>>>0
}
function syllable(out,cut){
  const {at,data,from,length,rate,level}=cut
  for(let i=0,read=from;i<length;i++,read+=rate){
    const n=read|0
    const u=min(1,i/411,(length-1-i)/650)
    out[at+i]+=(data[n]+(data[n+1]-data[n])*(read-n))*level*u*u*(3-2*u)
  }
}
function jawline(out){
  const jaw=new Float32Array(Math.ceil(out.length/240)+1)
  for(let i=0;i<out.length;i+=240){
    let energy=0
    const end=min(out.length,i+240)
    for(let j=i;j<end;j++)energy+=out[j]*out[j]
    jaw[i/240]=clamp(sqrt(energy/240)*7.2)
  }
  return jaw
}
function phrase(c,names,who,text,duration,manual,turn){
  const hz=24000
  const id=signature(String(who.id??who.name??who.seed??who.index??0))
  let seed=(id^signature(text)^Math.imul(turn,2654435761))>>>0
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const choose=a=>a[floor(rnd()*a.length)]
  const [row,up,down,giggle]=accents[id%accents.length]
  const register=.89+.268*((id>>>4)%127)/127
  const pace=.81+.37*((id>>>17)%127)/127
  const tokens=text.trim().split(/\s+/).filter(w=>/[\dA-Za-zÀ-ž]/.test(w))
  const limit=min(duration-.15,.81+text.length*.041,manual?2.74:1.43)
  if(!tokens.length||!(limit>.12))return
  // A thought has a contour of its own. Leave esperar’s complete
  // questioning hum or "hmm-oh" intact here, including the breath.
  if(/^hmm+[…?!]$/i.test(text)){
    const item=names.get(text.endsWith('!')?'notice0':'ask1')
    if(item){
      const data=voice(c,item).getChannelData(0)
      const rate=register*(.952+.067*rnd())
      const length=min(floor((data.length-2)/rate),floor(limit*hz))
      const clip=c.createBuffer(1,length,hz),out=clip.getChannelData(0)
      syllable(out,{data,rate,length,from:0,at:0,level:1.06})
      const jaw=jawline(out)
      for(let i=0;i<jaw.length;i++)jaw[i]*=text.endsWith('!')?.58:.18
      return {clip,jaw}
    }
  }
  const count=min(manual?11:6,tokens.length)
  const cuts=[]
  let prior=-1,head=.009
  for(let i=0;i<count;i++){
    const word=tokens[i],punct=/[?!.…,;:]/.test(word)
    const end=i===count-1||head+.435>=limit
    const cadence=end?tokens.at(-1):word
    const ask=cadence.includes('?')
    const smile=cadence.includes('!')&&!ask&&rnd()<.23
    const short=word.length<=3&&!punct&&!end
    const pool=ask?up:end||punct?down:row
    let edit=choose(pool)
    for(let n=0;n<4&&edit===prior;n++)edit=choose(pool)
    if(smile&&limit-head>.33)edit=giggle
    prior=edit
    const [key,inMs,outMs,trim]=words[edit]
    const item=names.get(key)
    if(!item)return
    const tone=register*(short?1.08:1)*(end&&!ask?.95:1)*(.934+.129*rnd())
    const length=min(limit-head,(outMs-inMs)*.001*(short?.7:1)/tone)
    if(length<.068)break
    const stress=short?.72:i===0||ask?1.075:1
    cuts.push({at:floor(hz*head),data:voice(c,item).getChannelData(0),from:24*inMs,
      length:floor(hz*length),rate:tone,level:stress*trim*(.86+.13*rnd())})
    head+=length
    if(end)break
    // Some words run together. A comma or an ellipsis buys time to look
    // up before the next thought. Leave the reply a little quiet space.
    head+=pace*(punct?word.includes('…')?.235:.162:short?-.016:.014+.046*rnd())
  }
  if(!cuts.length)return
  const tail=cuts.at(-1)
  const frames=tail.at+tail.length+240
  const clip=c.createBuffer(1,frames,hz),out=clip.getChannelData(0)
  // One source for the whole line. Feather both edges before joining
  // the words and keep a 100 Hz envelope for the character animator.
  for(const q of cuts)syllable(out,q)
  return {clip,jaw:jawline(out)}
}

// The black-capped chickadee in the grove recording has three different
// calls. Take each in turn, rolling off the rumble from the branches
// beneath it. Short fades keep the edits out of the mechanical bird's beak.
function birdCalls(c,item){
  const field=voice(c,item).getChannelData(0)
  return [[.574,1.135],[1.329,1.787],[1.902,2.221]].map(([a,b])=>{
    const n=floor((b-a)*24000),clip=c.createBuffer(1,n,24000)
    const data=clip.getChannelData(0),start=floor(a*24000)
    let air=0,bough=0
    for(let i=0;i<n;i++){
      const v=field[start+i]
      bough+=.37*(v-bough)
      air+=.33*(v-bough-air)
      const f=min(1,i/910,(n-i)/1280)
      data[i]=(v-bough-air)*f*f
    }
    return {clip}
  })
}

// Steam from the café reaches the Works by way of a little copper
// organ pipe. Recirculate the recorded jet through a lossy air column
// then let the back of a distant gym whistle catch in the top octave.
function steamPipe(c,jet,ref){
  const clip=c.createBuffer(1,12960,24000),out=clip.getChannelData(0)
  const delay=new Float32Array(48)
  let air=0,high=0,lo=0,n=0
  function press(frames=out.length){
    if(n===clip.length)return true
    // The same jet may have played at the café since the last slice.
    // Reacquire the view after an AudioBuffer has changed hands.
    const source=voice(c,jet).getChannelData(0)
    const whistle=voice(c,ref).getChannelData(0)
    const stop=min(out.length,n+frames)
    for(;n<stop;n++){
      const age=n/24000
      const rise=ramp(0,.079,age),release=ramp(.409,.217,age)
      // A falling pressure at the end gives a small dip in pitch.
      const span=36.51-1.023*rise+.713*(1-release)
      const back=n+48-span,k=floor(back)
      const returnJet=mix(delay[k%48],delay[(k+1)%48],back-k)
      const v=source[n+3337]
      high+=.11*(v-high)
      lo+=.377*(v-high-lo)
      air+=.527*(returnJet-air)
      delay[n%48]=lo*rise*release+.994*air
      const refPitch=n*.463
      const rasp=mix(whistle[floor(refPitch)],whistle[floor(refPitch)+1],refPitch%1)
      const wind=source[n+112]*.192*ramp(.0,.019,age)*ramp(.476,.253,age)
      out[n]=(air*.572+wind+rasp*.15*rise*release)*ramp(.54,.432,age)
    }
    return stop===out.length
  }
  return {clip,press}
}

// A short equal-power overlap blends independent sections of a sustained
// field recording. The final sample continues into the first unaltered one.
// Mix in the existing PCM storage. The sound node loops over the live
// part only. No second stereo allocation when a long lake bed arrives.
const regions=new WeakMap()
function overlap(a,pad,blend,live){
  const delta=PI*.5/(blend-1),cx=cos(delta),cy=sin(delta)
  let u=1,v=0
  for(let j=pad;j<pad+blend;j++){
    a[live+j]=u*a[live+j]+v*a[j]
    const n=u*cx-v*cy
    v=v*cx+u*cy
    u=n
  }
}
function wrap(input,seconds,mp3=false){
  const rate=input.sampleRate,pad=mp3?Math.round(rate*.066):0
  const n=input.length-2*pad,blend=min(floor(n*.24),floor(seconds*rate))
  if(blend<2||regions.has(input))return input
  for(let i=0;i<input.numberOfChannels;i++)overlap(input.getChannelData(i),pad,blend,n-blend)
  regions.set(input,{first:(pad+blend)/rate,last:(pad+n)/rate})
  return input
}
// Six individual droplets sit above the soft bed, especially when the
// player stands under a tree or walks on wet stones. Pick each attack
// near its source time to accommodate different MP3 decoder padding.
function drops(c,recording){
  const hz=recording.sampleRate,data=recording.getChannelData(0)
  return [.44,1.25,2.06,3.8,5.36,7].map((when,i)=>{
    const early=floor(hz*.018),n=floor(hz*(.138+.015*i))
    const end=min(floor(hz*(when+.047)),data.length-n)
    let hit=max(early,floor(hz*(when-.087)))
    let best=0
    for(let j=hit;j<end;j++){
      const v=abs(data[j])+2.33*abs(data[j]-data[j-1])
      if(v>best){best=v;hit=j}
    }
    const clip=c.createBuffer(1,n,hz),out=clip.getChannelData(0)
    for(let j=0;j<n;j++){
      const u=min(1,j/early)
      out[j]=(data[hit-early+j]||0)*u*u*exp(-4.7*max(0,(j-early)/n))*ramp(n,n-early,j)
    }
    return {clip}
  })
}
// Twelve individual underwater recordings fit in one short mono file.
// Silence around each pocket absorbs variations in MP3 pre-roll, even
// on devices that decode into their own sample rate. No breathing loop.
function pockets(c,recording){
  const hz=recording.sampleRate,data=recording.getChannelData(0)
  if(data.length<hz*14.9)throw Error('Short hydrophone bank')
  const sounds={}
  for(let i=0;i<12;i++){
    const start=floor((1.25*i+.047)*hz),n=floor(hz*1.207)
    const clip=c.createBuffer(1,n,hz),out=clip.getChannelData(0)
    out.set(data.subarray(start,start+n))
    const fade=floor(hz*.038)
    for(let j=0;j<fade;j++){
      const u=j/fade
      out[j]*=u;out[n-j-1]*=u
    }
    sounds[(i<6?'helmet':'pocket')+i%6]={clip}
  }
  return sounds
}
function mp3(c,data){
  // Callback form also works in WebKit with the older decoding API.
  return new Promise((resolve,reject)=>{
    const pending=c.decodeAudioData(data.slice(0),resolve,reject)
    // Some engines accept callbacks *and* return a separate promise.
    // Observe both so a failed preview cannot reject in the page.
    pending?.then?.(resolve,reject)
  })
}
function gain(c,value,to){
  const n=c.createGain()
  n.gain.value=value
  if(to)n.connect(to)
  return n
}
function filter(c,frequency,to){
  const n=c.createBiquadFilter()
  n.type='lowpass';n.frequency.value=frequency;n.Q.value=-1
  n.connect(to)
  return n
}
function stereo(c,pan,to){
  if(!c.createStereoPanner)return null
  const n=c.createStereoPanner()
  n.pan.value=clamp(pan,-1,1);n.connect(to)
  return n
}
function mixer(c){
  const limit=c.createDynamicsCompressor()
  limit.threshold.value=-13
  limit.knee.value=9
  limit.ratio.value=5
  limit.attack.value=.003
  limit.release.value=.18
  limit.connect(gain(c,.91,c.destination))
  const master=gain(c,0,limit)
  const scene=gain(c,1,master)
  const dry=gain(c,1,scene),air=gain(c,1,dry)
  const pavement=gain(c,1,air)
  const street=filter(c,14400,pavement),rain=filter(c,8200,street)
  const vent=c.createBiquadFilter()
  vent.type='bandpass';vent.frequency.value=688;vent.Q.value=10.7
  vent.connect(street)
  const hifi=stereo(c,0,air),home=gain(c,0,air)
  const music=gain(c,0,hifi||air),answer=gain(c,0,air),parade=gain(c,0,air),pair=gain(c,0,air)
  const branta=gain(c,0,air)
  const musicTone=filter(c,14400,music)
  // The room is excited by actual nearby sounds. A few short, differently
  // panned reflections let a stone hall, the stacks and open air read apart.
  const room=gain(c,0,air),wall=filter(c,4200,room)
  const reflect=gain(c,1)
  if(c.createDelay)for(const [s,db,pan] of [[.024,.34,-.52],[.041,.31,.42],[.069,.21,.26],[.106,.15,-.34]]){
    const d=c.createDelay(.14);d.delayTime.value=s
    reflect.connect(d);d.connect(gain(c,db,stereo(c,pan,wall)||wall))
  }
  return {master,scene,air,dry,hifi,home,street,music,musicTone,room,wall,reflect,rain,answer,vent,parade,pair,pavement,branta}
}

const firstCues=['nylon0','nylon2','nylon4','nylon1','nylon3','nylon5','bikebell','fronttyre','pawl','rollers','pad','headwind','freehub','foodhall',
  'agree0','agree1','ask1','notice0','chuckle0','chuckle1','chuckle2','giggle']
const diveCues=['plop','swim0','swim1','swim2','paddle','shipbell','hille','hillb','hillhour','pizz1','pianop3','pianop4','pianop6']
const loopBlend={headwind:.37,fronttyre:.16,rollers:.11,pawl:.13,pad:.14,foodhall:.55,embers:.39}
const piano=[53,61,65,73],keyTuning=[174.2,277.5,349.6,555.8],scale=[60,62,64,65,67,69,71,72],pianoKeys=['pianop1','pianop3','pianop4','pianop6']
const nylon=[146.55,184.84,220.13,294.17,330.54,442.1]
// Two little originals, played at the quad and the bandstand. One
// numbered shape per downstroke. The upper note carries the tune.
const shapes=[
 [50,57,62,66,69],[47,54,59,62,66],[43,55,59,62,67],[45,52,57,61,64],
 [50,57,62,64,69],[43,50,59,62,69],[45,52,55,62,64],[45,52,55,61,64],
 [48,55,60,64,67],[48,55,60,64,69],[52,55,59,64,67],[50,57,60,66,69],
 [43,50,59,62,71],[45,52,57,60,64],[52,59,62,67,71],[50,57,62,66,71]
]
const quadTune=[0,4,2,3,1,5,0,3,2,5,0,1,2,6,7,0]
const lawnTune=[2,12,8,9,2,10,11,11,2,8,2,14,13,11,12,2]
// Short B sections answer the regular buskers' themes. Chords are
// fingerings above. The high line is separate from the alternating thumb.
const bridgeQuad=[1,5,0,7,1,2,6,3,2,11,14,7,4,2,7,0]
const bridgeLawn=[10,8,2,11,9,14,13,11,2,12,9,10,8,13,11,2]
const topQuad=[[66,69,71],[69,67],[66,64,62],[64],[66,69,71],[74,71,67],[69,67,62],[64,61],
 [62,67,71],[69,66,62],[64,67],[64,61],[62,64,69],[71,69,67],[64,61],[62]]
const topLawn=[[67,71],[72,69,67],[67,62],[66,69],[69,72,74],[71,67],[69,67,64],[66,62],
 [67,69,71],[74,71,67],[69,67,64],[62,64],[67,64,60],[64,60],[62,66,69],[67]]
// Each pin carries a little piece of the place where it was earned.
// Play that physical sound ahead of the last two notes of its phrase.
const badges={
 pedal:['freehub',1.36,19,24],paddle:['wade0',1.13,16,19],
 hike:['leaves3',.92,12,19],art:['graphite',.96,16,24],
 social:['palm0',.91,19,21],kitchen:['crockery',1.18,14,19],
 photo:['focusring',.953,16,19],sport:['palm1',.973,19,24],
 wild:['wings1',1.15,12,16],jump:['swish0',1.07,19,24],
 sky:['handlink0',1.51,21,24],music:['stylus',1.16,16,24]
}
// A glimpse of green, and the footsteps home. These tiny scores use
// the same actual guitar and piano notes as the playable instruments.
// Each row is an uneven bar, a bass and a deliberately small melody.
const greenCurtain=[
 [1.71,50,62,69],[1.58,43,71,74,69],[1.36,52,67,69,71],
 [1.68,47,74,78],[1.53,43,81,79,74],[1.41,45,76,69],
 [1.78,50,74,69,66],[1.79,50,62]
]
const walkHome=[
 [1.68,43,59,62],[1.57,50,66,69,66],[1.65,52,67,64,62],
 [1.53,48,64,67],[1.63,43,71,67,62],[1.58,48,64,60],
 [1.73,50,62,66,69],[1.84,43,67,62]
]
// Two more pieces for the long spaces between sides. A piano above a
// bus shelter and a guitar keeping time with a canoe out on the lake.
const yellowSlicker=[
 [1.54,45,69,72],[1.76,41,72,76,72],[1.42,48,67,64],
 [1.67,43,62],[1.78,45,64,67,72],[1.51,50,69,65],
 [1.59,43,62,67],[1.94,48,64,60]
]
const featherWake=[
 [1.78,50,66,64],[1.74,45,61,57,64],[1.92,47,62,69],
 [1.83,43,71],[1.64,52,67,64,59],[1.81,45,61,64],
 [1.72,50,66,69],[2.21,38,62]
]
// Timings for the paper sleeves in Finch House. Both the physical
// stylus and the local players read from these same bars.
// Each of the twelve cabinet cranks drives a short pinned brass cylinder.
// A zero is a space in its comb. The last pins slow as the spring unwinds.
const cylinders={
 sky:'8040a07860405080',social:'6204500530062080',pedal:'1030506800605030',
 art:'6040708100403090',paddle:'2050810604502100',kitchen:'3050406020401060',
 wild:'8100471063041080',music:'3587562035847658',jump:'303507a908050310',
 photo:'8020608100604300',sport:'1580610500180460',hike:'5031020604030100'
}
const jewels=[0,60,62,64,65,67,69,71,72,74,76]
const scenes={
 sky:[[.396,'handlink0',.098,1.641],[1.491,'hillg',.087,1.318],[3.71,'hillf',.069,1.308]],
 social:[[.56,'honk0',.118,1.783],[.79,'wings1',.091,1.821],[1.91,'honk1',.062,1.98],[3.264,'wings0',.085,1.816]],
 pedal:[[.43,'bark1',.075,1.73],[1.614,'bikebell',.078,1.535],[3.506,'freehub',.084,1.674]],
 art:[[.392,'sweep0',.139,1.487],[.68,'paper',.095,1.51],[3.07,'handclap',.047,1.486]],
 paddle:[[.594,'plop',.15,1.77],[1.724,'wade2',.091,1.812],[2.854,'plop',.149,1.638],[3.984,'wade1',.062,1.961]],
 kitchen:[[.43,'pour0',.114,1.539],[1.74,'pour1',.106,1.761],[3.05,'pour0',.105,1.608],[3.772,'crockery',.091,1.572]],
 wild:[[.701,'leaves3',.177,1.42],[1.806,'swish0',.097,1.771],[2.53,'leaves1',.093,1.58],[3.172,'palm1',.068,1.749]],
 music:[[.473,'tinsel',.073,1.373],[1.317,'loon',.073,1.661],[3.964,'stylus',.064,1.139]],
 jump:[[.46,'swish1',.105,1.517],[1.917,'swish0',.118,1.277],[3.37,'swish1',.089,1.616]],
 photo:[[.35,'shutter',.159,1.495],[.67,'paper',.094,1.647],[3.1,'shutter',.152,1.493],[3.42,'paper',.092,1.657]],
 sport:[[.39,'kick1',.144,1.59],[1.95,'goalnet',.111,1.483],[2.30,'switch',.113,1.724],[3.917,'dribble2',.104,1.861],[4.277,'desk',.077,1.879]],
 hike:[[.43,'paper',.108,1.435],[.889,'honk0',.078,1.779],[2.682,'honk1',.066,1.661],[3.571,'wings0',.071,1.528]]
}
const library={aurora:greenCurtain,window:yellowSlicker,lake:featherWake,steps:walkHome}
export function sideTimes(id){
  const bars=library[id]||walkHome
  return bars.map(a=>a[0])
}
// Loonlight • Twenty bars in common time, 80 bpm. The first four
// echo the melody in the little paper theatre. The fifth note of each
// grip belongs to the high guitar. Dots give the bell and wind room.
const skyGrips=[
 [48,55,60,64,67],[43,50,59,62,67],[45,52,57,60,64],
 [41,48,57,60,65],[52,55,59,64,67],[50,57,62,65,69],
 [43,50,60,62,67],[48,55,59,62,64],[45,52,55,60,64]
]
const skyNotes=[0,60,62,64,65,67,69,71,72,74,76,77,79]
const flightScore=[
 // From the water to the first dive
 [0,'1.5.3.2.'],[2,'1.5.6..5'],[3,'3..58.65'],[6,'5.3.2..1'],
 // Down over Main, up the green
 [2,'6.3.51..'],[5,'2.4.6.89'],[1,'7.59..7.'],
 // Jubilee. There is space for the player's record here.
 [0,'8.5.3.2.'],[3,'1.3.6..5'],[1,'2..5.7..'],
 // A bar and a half with the Great Lake
 [7,'........'],[8,'.....3.2'],
 // Reunion over North Point
 [3,'1.36.8.6'],[0,'5.38..9.'],[5,'a.96..4.'],[1,'5.7.9..5'],
 // A ribbon of gold, then fold the wings
 [2,'a.8.6.59'],[3,'8.6.a..c'],[6,'9.5.3..2'],[0,'1..5.8..']
]
const cooldown={five:.72,iceCarve:.092,iceNote:.041,organWhistle:.46,windup:.218,windNote:.041,windGear:.023,diveStroke:.28,diveIn:.22,diveOut:.22,diveEcho:.38,diveFind:.35,wreckBell:1.21,wreckCreak:2.4,hoist:.317,reef:.317,loonStart:.271,loonWing:.657,loonDive:.397,loonSpark:1.77,unfold:.18,fold:.18,thermal:1.16,step:.086,npcstep:.084,stroke:.28,paddle:.27,land:.069,bump:.19,skid:.32,bell:.14,guitar:.38,meow:1.43,purr:1.99,nell:2.9,amir:2.9,pearl:.102,hello:.31,laugh:.42,honk:.12,geese:3,wings:.14,level:.7,discover:.48,success:.28,tower:3,photo:.16}
// 1976. The switchboard foxtrot is played in two channels. A different
// direction picks a note on the same four strings, in each version.
const boardPitch={L:60,U:69,R:67,D:64}
const boardRoot=[48,45,41,43]
const boardLeft=[55,52,53,50]
const boardRight=[64,60,57,59]
const boardLine=[67,69,0,64,67,72,0,69,0,67,69,72,71,69,67,0]
const menuSounds=new Set(['open','close','select','page','phones'])
const fauna=new Set(['honk','duck','geese','loon','gull','bark','wings','bird'])
const retryCue=new Set(['open','unfold','fold','bell','mount','level','unlock','borrow','discover','step','success','photo','tower'])
const eatery=new Set(['cafe','pub','bakery'])
const resonant=new Set(['hall','arts','sports'])
const quietRooms=new Set(['archive','library','dorm','house'])
// The most recognisable sound from each room hangs in its own doorway.
// The first item in a family is deliberately audible from the pavement.
const foley={
 bell:['gear','book'],archives:['book','page'],stage:['gallery','handclap'],
 mugs:['brew','chink','pour'],prints:['printing','page','sketch'],fm:['onair','studio'],
 bike:['spokes','chain'],sleeves:['cloth'],discs:['onair','studio'],bagel:['cook','chink'],
 fix:['printing','page'],butter:['chink','sweep'],kite:['cloth'],pub:['table','chink'],
 flock:['book','page'],spoon:['pour','cook'],till:['chink','gear'],works:['printing','sketch'],
 glass:['watering','rustle'],botany:['watering','page'],astro:['gear','page'],maple:['pour','cook'],
 market:['chink','pour','cook'],ferry:['basket','stamp'],boathouse:['rope','pier'],chippy:['cook','chink'],
 dive:['table','chink','pour'],orchid:['watering','rustle'],apiary:['bee','rustle'],
 chapel:['organ','page'],aquatic:['watering'],gallery:['sketch','page'],field:['rope'],
 nook:['book','page'],wool:['cloth'],owl:['brew','pour'],cottage1:['organ','page'],
 arena:['boards','puck'],dugout:['cook','chink'],press:['printing','book'],mill:['gear','pour'],
 apples:['chink','cook'],bush:['cook','pour','fire'],hut:['rope','pier'],stars:['gear','book'],
 summit:['pour','chink','fire'],granite:['chain','gear'],lighthouse:['gear','chain'],
 lightkeeper:['onair','studio'],pavilion:['practice','drum'],retreat:['sketch','page'],
 pier:['rope','pier']
}
const sporting={foul:'court',serve:'rally',home:'fieldball',net:'kick',bee:'bee',boats:'rope',catch:'reel',garden:'watering'}
const doorCues=new Set(['brew','printing','gear','onair','spokes','table','chink','cook','cloth','boards','gallery','practice','organ','court','rally','fieldball'])
function closest(value,table){
  let i=0
  while(i<table.length-1&&abs(value-table[i])>abs(value-table[i+1]))i++
  return i
}

export function radio(g){
  let c,bus,ready=false,enabled=true,paused=false,dead=false,unlocked=false
  let lastClock=-1,watchStart=0,lastRetry=0,hidden=false
  let decoder,preparing=false,unlockPin=null
  const upcoming=new Set()
  let seq=0x3c0a961d
  const random=()=>((seq=Math.imul(1664525,seq)+1013904223>>>0)/4294967296)
  const vary=(v=.065)=>1+v*(2*random()-1)
  const between=(a,b)=>mix(a,b,random())
  const names=new Map(),buffers=new Map(),bins=new Map(),wait=new Map()
  const pending=new Map(),delayed=new Map(),live=new Set(),loops=new Map()
  const fingers=new Map(),helloTurns=new WeakMap(),conversations=new WeakMap()
  let line=null,tweets=null,pipe=null
  let replay=null
  const takeIndex=new Map(),last=new Map(),listeners=[],personalities=new Map()
  const vol={music:1}
  const m={deck:null,show:null,name:'sunset',start:0,cue:0,playing:null,nextAt:0,load:false,duckUntil:0,drift:0,idle:0,manual:false,racing:false,records:0}
  const chase={id:-1,k:0,at:0,end:-1,active:false}
  let inside=null,shore=260,shorePan=0,clock,roomAge=0
  let lastHour,period=.01,zoneWait=0,bankAge=0,birdAt=3.1,workAt=7.2,loonAt=18
  const bedside={active:false,tick:0,beats:0,boards:0,page:0,alarm:false}
  const sky={film:[],rain:0,gust:0,wind:.2,shelter:0,above:0,damp:0,dropAt:1.27,breeze:.12,
    winter:0,spring:0,summer:0,autumn:1,flakes:0}
  turnYear(0)
  const entry={started:false,fresh:false,at:-5,pending:false,landed:-1,hinted:false}
  const airPlayer={x:0,y:0,z:0,mode:'sky',yaw:0,speed:0,rise:0}
  const flight={age:0,bar:-1,ink:-1,offset:0,playing:false,phase:'asleep',beside:0,riding:false,glitter:0}
  const piece={line:null,prior:null,bar:0,at:0,night:-1,landscape:-1,looking:0,playedAt:-1e3}
  const dive={letter:null,answered:false,wet:0,depth:0,bubble:0,stroke:0,port:-1,quiet:0,since:0,fish:null,warm:false}
  const sailboat={trailing:false,snap:.922,spray:1.37}
  const glider={sail:0,rise:0,side:0,lift:0,flutterAt:1.1}
  let visitorPan=0,visitorHeat=0,chatterRate=1,lastStreet=0,foyerTurn=0
  const doorHistory=new Map()
  let beat=0,woodRun=0,wasPlank=false,brakeState=0,pedalling=false,lastThumb=-9

  function take(type,count=lengths[type]||2){
    let i=floor(random()*count)
    if(takeIndex.get(type)===i)i=(i+1+floor(random()*(count-1)))%count
    takeIndex.set(type,i)
    return type+i
  }
  function listen(el,type,fn){
    if(!el?.addEventListener)return
    el.addEventListener(type,fn,{passive:true,capture:true})
    listeners.push(()=>el.removeEventListener(type,fn,true))
  }
  // Don't front-load the sample library. A handful of likely first
  // encounters can decode in small idle slices. A player getting there
  // sooner completes that same buffer immediately, with no retrigger.
  function schedule(){
    if(dead||preparing||!c||!audible()||!upcoming.size)return
    const w=globalThis.window
    if(!w?.requestIdleCallback&&!w?.setTimeout)return
    preparing=true
    if(w.requestIdleCallback)w.requestIdleCallback(prepare,{timeout:270})
    else w.setTimeout(prepare,43)
  }
  function prepare(idle){
    preparing=false
    if(dead||!c||!audible())return
    if(idle&&!idle.didTimeout&&idle.timeRemaining()<1.55)return schedule()
    for(const key of upcoming){
      if(key==='organWhistle'){
        pipe??=steamPipe(c,names.get('steamjet'),names.get('referee'))
        if(pipe.press(1024))upcoming.delete(key)
        break
      }
      const item=names.get(key)
      if(buffers.has(key)||!item){upcoming.delete(key);continue}
      if(!item.clip){
        if(voice(c,item,6144)&&!loopBlend[key])upcoming.delete(key)
        break
      }
      upcoming.delete(key)
      if(loopBlend[key]){steady(key,item);break}
    }
    schedule()
  }
  function warm(list){
    for(const key of list){
      const item=names.get(key)
      if(item&&!item.clip&&!buffers.has(key))upcoming.add(key)
    }
    schedule()
  }
  function steady(key,item){
    const result=wrap(voice(c,item),loopBlend[key]||.1)
    buffers.set(key,result)
    // These sources play only as loops. Keep a single PCM copy.
    if(loopBlend[key])item.clip=null
    return result
  }
  function bytes(file){
    if(bins.has(file))return bins.get(file)
    if(dead||typeof fetch!=='function'||Date.now()<(wait.get(file)||0))return
    const p=Promise.resolve().then(()=>fetch('audio/'+file)).then(r=>{
      if(!r.ok)throw Error('Sound load '+file)
      return r.arrayBuffer()
    }).then(data=>{
      if(file.endsWith('.bin')&&!dead){
        unpack(data,names)
        if(c){warm(firstCues);if(g.deep?.active)warm(diveCues);if(file==='edges.bin')warm(['iceshoe0','edgecut0'])}
        return true
      }
      return data
    }).catch(()=>{
      bins.delete(file)
      wait.set(file,Date.now()+15000)
    })
    bins.set(file,p)
    return p
  }
  function requestLayer(name){
    const file=name+'.mp3'
    if(!c||buffers.has(name)||pending.has(name)||Date.now()<(wait.get(file)||0))return
    const ctx=c
    const task=Promise.resolve(bytes(file)).then(data=>{
      if(!data||ctx!==c||dead)return
      // All field recordings were encoded at 24 kHz. Keep that rate in
      // memory even on 48 kHz phones. Playback resampling is native.
      const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
      if(Offline&&ctx.sampleRate>24000){
        try{
          decoder??=new Offline(1,1,24000)
          return mp3(decoder,data).catch(()=>ctx===c&&!dead?mp3(ctx,data):null)
        }catch{}
      }
      return mp3(ctx,data)
    }).then(raw=>{
      if(raw&&ctx===c&&!dead){
        if(name==='showers')sky.film=drops(ctx,raw)
        buffers.set(name,name==='current'?pockets(ctx,raw):wrap(raw,.92,true))
      }
    }).catch(()=>{
      bins.delete(file)
      wait.set(file,Date.now()+20000)
    }).finally(()=>{if(pending.get(name)===task)pending.delete(name)})
    pending.set(name,task)
  }
  function firstSounds(){
    warm(firstCues)
    bytes('first.bin')
    bytes('town.bin')
    requestLayer('maples')
    requestLayer(g.light<.23?'night':'grove')
    if(vol.music>0)bytes(m.name+'.mp3')
  }
  function audible(){return enabled&&!dead&&!hidden}
  function setLevel(){
    if(!c||!bus)return
    if(paused||!audible()){
      letGo()
      aim(bus.branta.gain,0,c.currentTime,.039)
    }
    aim(bus.master.gain,audible()?.94:0,c.currentTime,.026)
    aim(bus.scene.gain,paused?.065:1,c.currentTime,.087)
  }
  function teardown(){
    const old=c
    letGo()
    tweets=pipe=unlockPin=null
    c=null;bus=null;ready=false;unlocked=false;watchStart=0;lastClock=-1
    decoder=null;upcoming.clear();dive.warm=false
    delayed.clear();pending.clear();loops.clear();live.clear();last.clear();personalities.clear();fingers.clear()
    lastHour=undefined
    piece.line=null;piece.looking=0;piece.playedAt=-1e3
    replay=null
    dive.letter=null;dive.answered=false
    dive.wet=0;dive.since=0;dive.quiet=0;dive.fish=null
    flight.playing=false;flight.beside=0;flight.bar=-1;lastThumb=-9
    m.show=null;m.playing=null;m.load=false;m.start=0;m.cue=0;m.nextAt=0;m.duckUntil=0;m.racing=false;m.idle=0;m.drift=0
    chase.id=chase.end=-1;chase.active=false
    if(old&&old.state!=='closed'){
      try{old.close?.()?.catch?.(()=>{})}catch{}
    }
  }
  function resume(gesture=false){
    if(!c||!audible())return
    if(c.state==='closed'){if(gesture)unlock();return}
    try{
      if(c.state!=='running')c.resume()?.catch?.(()=>{})
      // A phone call can hold the device clock still for minutes. Let
      // the next tap retry resume, but leave just one silent pin queued.
      if(gesture&&!unlocked&&!unlockPin){
        const pin=c.createBufferSource()
        pin.buffer=c.createBuffer(1,1,c.sampleRate)
        pin.connect(c.destination)
        pin.onended=()=>{
          pin.disconnect()
          if(unlockPin===pin){unlockPin=null;unlocked=c?.state==='running'}
        }
        pin.start()
        unlockPin=pin
        unlocked=c.state==='running'
      }
    }catch{}
    setLevel()
  }
  function wake(e){
    if(e?.repeat||!ready||!audible())return
    const n=Date.now()
    // A frozen output sometimes reports "running" after iOS interruption.
    // A real gesture may replace it if the device clock has actually stalled.
    if(!c||c.state==='closed'||(watchStart&&n-watchStart>1800&&n-lastRetry>2600)){
      lastRetry=n
      teardown()
      unlock()
    }else if(c.state!=='running'||!unlocked)resume(true)
  }
  // Leaving the tab freezes the whole mix in place rather than letting
  // it run on unheard: every loop, song and scheduled note is still
  // exactly where it was on return, so sound is back at once.
  let nap=0
  const retries=[]
  function visible(){
    hidden=!!globalThis.document?.hidden
    watchStart=0;lastClock=-1
    clearTimeout(nap)
    for(const id of retries.splice(0))clearTimeout(id)
    setLevel()
    if(hidden){
      const ctx=c
      if(ctx?.state==='running')nap=setTimeout(()=>{
        if(hidden&&ctx===c&&ctx.state==='running')try{ctx.suspend?.()?.catch?.(()=>{})}catch{}
      },120)
      return
    }
    resume();schedule()
    // A phone can take a beat to hand the output back. Keep asking
    // rather than waiting for the next tap.
    for(const ms of [60,180,400,800,1400,2200])retries.push(setTimeout(()=>{
      if(hidden||!c||c.state==='running'||c.state==='closed')return
      resume();setLevel()
    },ms))
  }
  function unlock(){
    if(dead)return
    ready=true
    if(!enabled)return
    if(!c||c.state==='closed'){
      if(c)teardown()
      const C=globalThis.AudioContext||globalThis.webkitAudioContext
      if(!C)return
      try{
        // Legacy iOS constructors took no options dictionary.
        try{c=new C({latencyHint:'interactive'})}catch{c=new C()}
        bus=mixer(c)
        ready=true
        if(c.addEventListener)c.addEventListener('statechange',()=>{
          if(c?.state==='running')watchStart=0
          else if(c?.state==='interrupted')unlocked=false
        })
      }catch{teardown();return}
    }
    resume(true)
    firstSounds()
  }
  function enable(on){
    if(on===undefined)return enabled
    enabled=!!on
    if(enabled&&ready)unlock()
    if(!enabled)delayed.clear()
    setLevel()
    return enabled
  }
  function pause(on){paused=!!on;setLevel()}
  function music(level){
    if(Number.isFinite(level))vol.music=clamp(level)
    if(c&&bus&&!vol.music){
      // The map can change the mix while the simulation is paused.
      // Silence the score buses without waiting for a game tick.
      aim(bus.music.gain,0,c.currentTime,.037)
      aim(bus.answer.gain,0,c.currentTime,.037)
      aim(bus.pair.gain,0,c.currentTime,.037)
      replay=null
      aim(bus.parade.gain,0,c.currentTime,.037)
      aim(bus.branta.gain,0,c.currentTime,.037)
      aim(bus.home.gain,0,c.currentTime,.037)
      if(bus.water)aim(bus.water.song.gain,0,c.currentTime,.037)
      dive.letter=null
      piece.line=null
    }
    return vol.music
  }
  function destroy(){
    dead=true
    for(const clear of listeners)clear()
    teardown()
    names.clear();buffers.clear();bins.clear();wait.clear();sky.film.length=0
  }
  for(const type of ['pointerdown','touchend','keydown'])listen(globalThis.window,type,wake)
  for(const type of ['pageshow','focus'])listen(globalThis.window,type,visible)
  listen(globalThis.document,'visibilitychange',visible)
  hidden=!!globalThis.document?.hidden
  // Prefetch the first cues for the opening click. The sound preference is
  // applied right after construction, so skip the download when muted.
  if(globalThis.AudioContext||globalThis.webkitAudioContext)queueMicrotask(()=>{if(enabled)bytes('first.bin')})

  function facing(camera,fallback){
    const q=camera?.quaternion
    if(!q)return fallback
    const x=-2*(q.x*q.z+q.y*q.w)
    const z=1-2*(q.x*q.x+q.y*q.y)
    return x*x+z*z>.016?Math.atan2(x,z):fallback
  }
  function hearing(p){
    if(p===airPlayer)return p.yaw
    const normal=g.view?.yaw||0
    // Some close-ups keep an old chase heading in reserve for returning
    // to the player. Follow the photographed room until the shot ends.
    return g.lockCamera?facing(g.camera,normal):normal
  }
  // A source near the listener remains stable under a rapid turn. Far
  // sources move in the stereo image and travel at the speed of sound.
  function listener(p){
    // During the descent the camera, not the eventual spawn point,
    // determines what is nearby. Hand back to the walker at head height.
    const camera=g.menu&&g.fly&&g.camera
    if(!camera?.position||!p||p===airPlayer)return p
    const v=camera.position,height=max(0,v.y-p.y-1.68)
    const k=ramp(.32,9.5,height)
    if(!(k>0))return p
    airPlayer.x=mix(p.x,v.x,k)
    airPlayer.z=mix(p.z,v.z,k)
    airPlayer.y=mix(p.y,v.y,k)
    airPlayer.rise=height*k
    airPlayer.yaw=facing(camera,-(camera.rotation?.y||0))
    return airPlayer
  }
  function actorAt(id,x,z){
    if(comesFromActor.has(id))for(const n of g.life?.nearby||[]){
      // A passing rider can ring behind us, or while the draw queue is
      // being rebuilt. The exact issuing rider stays audible off camera.
      if((id==='bell'||id==='five')&&n.mode==='bike'&&x===n.x&&z===n.z)return n
      if(abs(x-n.x)+abs(z-n.z)<.096&&n.visible!==false)return n
    }
    return null
  }
  function location(id,x,z,p,refresh=false,speaker=null){
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(p?.x)||!Number.isFinite(p?.z))return {pan:0,level:1,delay:0,d:0}
    p=listener(p)
    const dx=x-p.x,dz=z-p.z
    const close=abs(dx)+abs(dz)<.34
    const craft=lanternSounds.has(id)&&g.loonlight
    const wet=deepCue.has(id)
    const talk=id==='murmur'
    const above=talk&&Number.isFinite(speaker?.y)&&Number.isFinite(p.y)
    const rise=above?abs(p.y-speaker.y):craft?abs((craft.y||0)-(p.y||0)-1.47):p===airPlayer?p.rise:close?0:glider.rise
    const d=hypot(dx,dz,rise)
    if(d<.4&&!talk)return {pan:0,level:1,delay:0,d:0}
    const tower=id==='tower'
    const radius=id==='postmark'?16:id==='wreckBell'?38:id==='wreckCreak'?25:id==='diveReturn'?68:id==='diveFind'?29:craft?53:tower?137:id==='ship'?83:id==='cutBeat'?12:id==='pawHoop'||id==='pawReveal'||id==='pawCheer'?23:id==='basketSink'?26:id==='basketRim'?19:id==='basketChains'?14:id==='geese'||id==='loon'?56:fauna.has(id)?17:id==='guitar'?12:id==='campfire'?14:id==='npcstep'?3.5:id==='purr'?3.21:8.7
    if(d>radius*5)return
    const yaw=hearing(p)
    const pan=(cos(yaw)*dx+sin(yaw)*dz)/max(3,d)
    const back=clamp((cos(yaw)*dz-sin(yaw)*dx)/max(4,d))
    let level=(1-ramp(radius*3.25,radius*5,d))/(1+(d/radius)**1.79)
    if(id==='guitar')level*=ramp(23,13,d)
    if(talk)level*=ramp(12,3.62,d)*ramp(4,1.36,rise)
    level*=1-.112*back
    let muffled=false
    if(craft&&inside){level*=.254;muffled=true}
    if(!wet&&!craft&&d>1.7&&p!==airPlayer&&(!tower||inside)){
      const b=g.world?.indoor?.(x,z)
      const door=(b||null)!==inside
      let blocked=door
      const hall=m.deck&&inside?.id==='finch'&&!g.homeRecords?.inRoom
      if(!tower&&d<43&&(door||hall||movingEar.has(id))&&g.world?.boom&&g.world.height&&Number.isFinite(p.y)){
        const a=(p.mode==='swim'?.24:p.y+1.53)
        const b=above?speaker.y+1.42:g.world.height(x,z)+1.38
        blocked=g.world.boom(p.x,a,p.z,x,b,z,.047)<(above?hypot(dx,dz,a-b):hypot(d,a-b))-.37
      }
      if(blocked){level*=tower?.64:.38;muffled=true}
      else if(door)level*=.88
    }
    const anchor=!refresh&&(craft||movingEar.has(id)||comesFromActor.has(id)||doorCues.has(id)&&d>1.23)?
      {id,x,z,actor:speaker||craft||actorAt(id,x,z),stamp:-1}:null
    const direction=id==='diveReturn'?clamp(pan*1.32,-.91,.91):pan*.79
    return {pan:direction,level,delay:min(1.42,d/(wet?1470:343)),d,muffled,anchor,back,talk}
  }

  function cutoff(pos){
    return pos.muffled?1380:max(1850,(pos.talk?6720:13400)/((1+pos.d*.032)*(1+1.28*(pos.back||0))))
  }
  // A bell ring or a musical phrase can outlast several metres of riding.
  // Update its image in the headphones when passing or turning. All notes
  // from the same instrument share a ray through the surrounding masonry.
  function moveEar(p,t){
    for(const [source,node] of personalities){
      const a=node.speaker
      if(t!==a.stamp){
        if(a.actor){a.x=a.actor.x;a.z=a.actor.z}
        const old=a.current
        a.current=location(a.id,a.x,a.z,p,true,a.actor)
        // Light Doppler shift on passing bells and birds. A moving cyclist
        // takes their ringing bell with them all the way past the camera.
        const dt=t-a.stamp
        if(doppler.has(a.id)&&old&&a.current&&dt>.004&&dt<.36){
          const change=clamp((a.current.d-old.d)/dt,-19,19)
          a.ratio=343/(343+change)
        }
        a.stamp=t
      }
      if(a.ratio&&abs(a.ratio-node.ratio)>.0016){
        node.ratio=a.ratio
        aim(source.playbackRate,node.rate*node.ratio,t,.071)
      }
      const v=a.current
      const level=v?.level||0
      if(abs(node.level-level)>.008){
        node.level=level
        aim(node.fader.gain,node.vol*level,t,.069)
      }
      if(!v||!level)continue
      if(node.pan&&abs(node.last-v.pan)>.018){
        node.last=v.pan
        aim(node.pan.pan,v.pan,t,.052)
      }
      const f=cutoff(v)
      if(abs(f-node.cut)>178){
        node.cut=f
        aim(node.filter.frequency,f,t,.122)
      }
    }
  }
  function shot(key,vol,rate,position,delay=0,offset=0,ui=false,finger){
    const sample=typeof key==='string'?names.get(key):key
    if(!sample||!c||!position||live.size>=40||!Number.isFinite(rate)||!Number.isFinite(vol))return false
    const strength=vol*position.level
    if(strength<.0005)return true
    const clip=voice(c,sample)
    const start=c.currentTime+delay+position.delay
    const source=c.createBufferSource()
    source.buffer=clip;source.playbackRate.value=clamp(rate,.45,2.45)
    const distant=position.d>21||position.back>.56||position.muffled||position.receiver||!!position.anchor
    let out=ui?bus.master:position.score==='house'?bus.home:position.score==='post'?underwater().song:position.wet?underwater().helmet:position.score==='parade'?bus.parade:position.score==='air76'?bus.pair:position.score==='branta'?bus.branta:position.score?bus.answer:bus.air
    if(distant)out=filter(c,position.receiver?min(4320,cutoff(position)):cutoff(position),out)
    const pan=abs(position.pan)>.03||position.anchor?stereo(c,position.pan,out):null
    const fader=gain(c,strength,pan||out)
    if(position.anchor&&(clip.duration>.42||position.anchor.id==='murmur')){
      personalities.set(source,{speaker:position.anchor,fader,pan,filter:out,vol,ratio:1,rate:source.playbackRate.value,level:position.level,last:position.pan,cut:cutoff(position)})
    }
    if(!ui&&!position.wet&&!position.score&&!position.muffled&&position.d<10)fader.connect(bus.reflect)
    source.connect(fader)
    if(finger!==undefined){
      // The felt damper catches the previous vibration of this key.
      // Fast touch swipes leave the other seven strings ringing.
      const previous=fingers.get(finger)
      if(previous){
        aim(previous.fader.gain,0,start,.013)
        previous.source.stop(start+.071)
      }
      fingers.set(finger,{source,fader})
    }
    source.onended=()=>{
      if(finger!==undefined&&source===fingers.get(finger)?.source)fingers.delete(finger)
      live.delete(source)
      personalities.delete(source)
      source.disconnect();fader.disconnect();pan?.disconnect()
      if(distant)out.disconnect()
    }
    live.add(source)
    source.start(start,min(max(0,offset),clip.duration*.75))
    return source
  }

  // When walking away from a conversation or opening the map, let the
  // last sound release softly. No backlog of chatter on returning.
  function letGo(){
    if(!line)return
    const {actor,source,until}=line
    actor.voicing=null
    line=null
    if(c&&bus&&c.state!=='closed')aim(bus.pavement.gain,1,c.currentTime,.237)
    if(c&&c.state!=='closed'&&until>c.currentTime){
      const node=personalities.get(source)
      if(!node)return
      personalities.delete(source)
      aim(node.fader.gain,0,c.currentTime,.012)
      source.stop(c.currentTime+.067)
    }
  }
  function lipSync(t){
    if(!line)return
    const {actor,at,jaw,until}=line
    if(t>=until||actor.visible===false)return letGo()
    const q=clamp((t-at)*100,0,jaw.length-1),i=floor(q)
    // Keep very short stops between syllables visible even on a phone.
    const open=mix(jaw[i],jaw[i+1]||0,q-i)
    actor.voicing=mix(actor.voicing||0,open,open>(actor.voicing||0)?.913:.68)
  }
  function murmur(actor,text,duration=3.5,manual=false){
    if(!actor||actor.visible===false||!text||typeof text!=='string'||!Number.isFinite(duration))return false
    if(!c||!audible()||paused||g.menu||c.state!=='running'||live.size>=37||g.deep?.active)return false
    const p=g.player,t=c.currentTime
    if(!Number.isFinite(actor.x)||!Number.isFinite(actor.z)||!Number.isFinite(p?.x)||!Number.isFinite(p?.z))return false
    if(!manual&&(g.activity?.exclusive||m.racing||p.mode==='bike'&&p.speed>7.6))return false
    const pos=location('murmur',actor.x,actor.z,p,false,actor)
    if(!pos||pos.level<(manual?.091:.189)||pos.muffled&&!manual)return false
    if(!manual&&t<(last.get('conversation')??-1))return false
    const prev=conversations.get(actor)
    const words=text.slice(0,240)
    if(prev&&t-prev.at<(prev.words===words?2.44:.16))return false
    const turn=prev?.turn||0
    const phraseCut=phrase(c,names,actor,words,duration,manual,turn)
    if(!phraseCut)return false
    const hushed=inside?.kind==='library'||inside?.kind==='archive'
    const level=(manual?.184:.113)*(hushed?.521:1)
    letGo()
    const source=shot(phraseCut,level,1,pos)
    if(!source)return false
    const at=t+pos.delay,until=at+phraseCut.clip.duration
    line={actor,at,until,manual,source,jaw:phraseCut.jaw}
    if(!hushed)aim(bus.pavement.gain,manual?.694:.818,t,.092)
    actor.voicing=0
    conversations.set(actor,{turn:turn+1,at,words})
    last.set('conversation',max(t+.565,until+.076))
    return until-t
  }
  function station(){
    const entry=records[m.name],audio=m.playing
    const duration=audio?.buffer?.duration||entry.duration
    const elapsed=audio&&c?clamp(c.currentTime-m.start+m.cue,0,duration):0
    return {id:m.name,title:entry.title,artist:'Jason Shaw',elapsed,duration,playing:!!audio&&enabled&&vol.music>0}
  }
  // A local receiver uses the same decoder as the island soundtrack.
  // Taking the stylus off leaves only the window and the room.
  // The student pressing reads the very same cuts without starting a
  // sound or a download. Buffers are shared and must be treated as read-only.
  // A student can save a track while playing with audio switched off.
  // Collect the two instrument banks only for an unlocked side.
  function vinylReady(){
    if(dead)return
    bytes('first.bin');bytes('town.bin')
  }
  const silentDesk={
     createBuffer(numberOfChannels,length,sampleRate){
       const samples=new Float32Array(length)
       return {numberOfChannels,length,sampleRate,getChannelData:()=>samples}
     }
  }
  function vinyl(key){
    if(dead||typeof key!=='string')return null
    const buffer=buffers.get(key)
    if(buffer?.getChannelData)return buffer
    const item=names.get(key)
    if(!item)return null
    if(c)return item.clip||voice(c,item)
    // Do not leave non-WebAudio buffers in the live instrument bank.
    return voice(silentDesk,{mu:item.mu,data:item.data})
  }
  function deck(record=null){
    if(m.deck===record)return
    if(m.deck?.kind==='song'&&m.manual&&m.name===m.deck.id){
      const old=m.playing
      m.playing=null;m.load=false;m.manual=false
      if(c&&old){
        aim(bus.music.gain,0,c.currentTime,.045)
        old.stop(c.currentTime+.24)
      }
      m.nextAt=(c?.currentTime||0)+8.96
      m.name=m.name==='sunset'?'travel':'sunset'
    }
    if(bus&&c)aim(bus.home.gain,0,c.currentTime,.041)
    m.deck=record
    if(record?.kind==='song')changeRecord(record.id,true)
  }
  function changeRecord(choice,force=false){
    if(replay){
      replay=null
      if(c&&bus)aim(bus.pair.gain,0,c.currentTime,.078)
    }
    const name=choice==='request'?(m.name==='sunset'?'travel':'sunset'):choice
    if(!force&&m.manual&&m.name===name&&(m.playing||m.load))return
    const old=m.playing
    m.name=name;m.load=false;m.playing=null;m.manual=true
    if(!c||dead)return
    const t=c.currentTime
    if(old){
      aim(bus.music.gain,0,t,.076)
      old.stop(t+.46)
    }
    m.nextAt=t+.53
    if(audible()&&vol.music>0)bytes(name+'.mp3')
  }
  // Match the ploughed paths and snowy verges in ground.js. There is
  // more snow to compress in the meadow than on a tramped dirt path.
  function powder(surface){
    if(surface==='grass')return ramp(.242,.682,sky.winter)
    if(surface==='dirt')return .66*ramp(.409,.935,sky.winter)
    if(surface==='sand')return .52*ramp(.42,.93,sky.winter)
    return 0
  }
  function play(id,x,z,strength=1,detail=null){
    if(dead)return
    if(onAir.has(id))changeRecord(id)
    if(!c||!audible()||!Number.isFinite(strength)||!(strength>0))return
    // Safari may still be unlocking when Play starts the arrival music.
    // Later sounds belong only to the instant in which they happen.
    if(c.state!=='running'&&!(id==='open'&&c.state==='suspended'&&!entry.started))return
    const ui=menuSounds.has(id)
    if(paused&&!ui&&id!=='photo')return
    const time=c.currentTime, p=g.player||{}
    if(line&&(id==='hello'||id==='laugh')&&time<line.until)return
    if(id==='open'&&g.menu&&!entry.started){
      entry.started=entry.pending=true
      entry.fresh=!g.profile?.position;entry.at=time
    }
    if((last.get(id)??-99)+(cooldown[id]??.048)>time&&!detail?.end)return
    if(lanternSounds.has(id)&&(g.loonlight?.riding||id==='loonStart')){x=undefined;z=undefined}
    const pos=location(id,x,z,p)
    if(!pos||pos.level<.005)return
    if(pos.d>3&&live.size>24)return
    if(deepCue.has(id)||dive.wet>.28&&inHand.has(id))pos.wet=true
    if(detail?.atHome)pos.score='house'
    const busker=id==='guitar'&&strength<=.8&&p.mode!=='bike'?1+.189*ramp(13,4,pos.d):1
    const amp=clamp(strength*busker,0,1.9)
    let heard=false
    function cue(key,gain,pitch=1,delay=0,pan=0,offset=0,finger){
      if(pos.receiver)pan*=.154
      const focus=pan?{...pos,pan:clamp(pos.pan+pan,-1,1)}:pos
      if(shot(key,gain*amp,pitch,focus,delay,offset,ui,finger))heard=true
    }
    function bubble(bright,level,rate,delay=0,pan=0){
      const bank=buffers.get('current')
      const clip=bank?.[take(bright?'helmet':'pocket',6)]
      if(clip)cue(clip,level,rate,delay,pan)
      else cue(bright?'plop':'swim0',level*(bright?1.17:.9),rate*(bright?1.23:.68),delay,pan)
    }
    function string(note,level,delay=0,spread=0){
      const target=440*2**((note-69)/12)
      let i=closest(target,nylon)
      if(!names.has('nylon'+i))i=min(4,i-i%2)
      cue('nylon'+i,level,target/nylon[i],delay,spread)
    }
    function key(note,level,delay=0,spread=0){
      const i=closest(note,piano)
      cue(pianoKeys[i],level,2**((note-piano[i])/12),delay,spread)
    }
    function tape(){
      const hook=g.profile?.records?.['music.single']
      return typeof hook==='string'&&/^[1-4]{4,8}$/.test(hook)?hook:''
    }
    function pitch(n){return [55,59,62,67][Number(n)-1]}
    function ownSong(){
      const hook=tape()
      if(hook)return hook.split('').map(pitch)
      const side=g.profile?.notes?.single
      if(Array.isArray(side)&&side.length>=5&&side.length<=12&&side.every(k=>Number.isInteger(k)&&k>=0&&k<8)){
        return side.map(k=>scale[k])
      }
    }
    function hush(howLong){
      if(pos.d<15&&pos.level>.26)m.duckUntil=max(m.duckUntil,time+howLong)
    }
    function step(impact=false){
      const s=p.surface,run=clamp(p.run||0),wet=p.wade>.06
      const foot=(p.stride||0)<PI?-.058:.058
      let type='stone'
      if(wet||s==='water')type='wade'
      else if(s==='wood')type=shore<52?'plank':'wood'
      else if(s==='asphalt')type='road'
      else if(s==='dirt'||s==='sand')type='gravel'
      else if(s==='grass')type='grass'
      else if(s==='indoor')type=inside?.kind==='library'||inside?.kind==='dorm'?'wood':'tile'
      const soft=wet||inside?0:powder(s)
      const speed=(.915+.132*run)*vary(.051)*(s==='sand'?.84:1)*(1-.063*soft)
      if(impact&&(type==='plank'||type==='wood'))cue('landwood',.31,.93*vary())
      else if(impact&&type==='gravel')cue('landgravel',.30*(1-.46*soft),vary())
      else cue(take(type),(impact?.34:.265)*(1-.282*soft),speed*(impact?.88:1),0,foot)
      // Let the heel lead the small dry sound of the crust giving way.
      // The grain is a recording of the same hiking boot on gravel.
      if(soft>.009)cue(take(type==='grass'?'gravel':'grass'),
        (impact?.192:.145)*soft,(.762+.121*run)*vary(.052),.027,-foot*.41)
      if(type==='grass'||type==='gravel'&&s!=='sand'){
        const patch=sin(.67*(p.x||0))+cos(.48*(p.z||0))
        const litter=(sky.autumn+.257*sky.spring+.128*sky.summer)*(1-.78*sky.damp)
        if(litter>.014&&(patch>-.18||impact))
          cue(take('leaves'),(impact?.17:.113)*litter,.89*vary(.14),.012,-foot)
      }
      if(!inside&&!wet&&sky.damp>.13&&sky.film.length&&type!=='grass'&&type!=='gravel'){
        const drop=sky.film[floor(random()*sky.film.length)]
        cue(drop,sky.damp*(impact?.136:.091),.776*vary(.18),.018,foot*2.3)
      }
      if(run>.44||impact)cue(take('stride'),impact?.117:.044*run,vary(.07),impact?.05:.015,-foot)
    }
    switch(id){
      case 'step':step();break
      case 'npcstep':{
        const surface=g.world?.surface?.(x,z),soft=powder(surface)
        cue(take(surface==='grass'?'grass':'stone'),.105*(1-.31*soft),(.98-.124*soft)*vary(.16))
        if(soft>.03&&pos.d<6.5)cue(take('gravel'),.058*soft,.793*vary(.081),.022)
        break
      }
      case 'unfold':
        cue('paper',.264,.735,0,-.217)
        cue(take('stride'),.131,1.126,.087,.186)
        cue(take('wings'),.211,.864,.202,.227)
        cue('handlink0',.143,1.069,.276,-.13)
        break
      case 'fold':
        cue(take('stride'),.136,1.024,0,.27)
        cue(names.has('leaf')?'leaf':'paper',.228,.822,.073,-.19)
        cue('paper',.187,1.286,.155,.17)
        break
      case 'thermal':
        cue(take('leaves'),.087,.74,0,.342)
        cue('tieoff',.114,1.091,.132,-.36)
        cue(take('wings'),.124,.887,.26,.27)
        // A little natural guitar harmonic in the lift, clear of the wind.
        if(vol.music>0){
          string(69,.114*vol.music,.116,-.184)
          string(76,.089*vol.music,.378,.213)
        }
        break
      case 'jump':
        if(p.mode==='bike'){cue('joint0',.23,.97);cue('freehub',.115,1.18,.04)}
        else{cue(take('stride'),.172,.90*vary());cue(take('grass'),.134,1.15)}
        break
      case 'land':
        if(p.mode!=='bike')step(true)
        else{
          cue('joint1',.34,.86*vary(),0,.067);cue('joint0',.257,.8*vary(),.047,-.067)
          cue('derailleur',.13,.86,.093)
        }
        break
      case 'skid':cue('chatter',.209,1.05*vary(.11));break
      case 'thud':
        // A real fall: the usual footfall under a deep, slowed body blow.
        if(p.mode==='bike'){cue('joint1',.42,.7*vary(),0,.067);cue('derailleur',.16,.8,.06)}
        else step(true)
        cue('landgravel',.34+.14*amp,.6*vary(.05),0,-.05)
        cue('landwood',.26+.12*amp,.5*vary(.05),.018,.05)
        break
      case 'bump':cue(p.mode==='bike'?take('joint'):take('stride'),.27,.79*vary());break
      case 'bell':{
        const mine=pos.d<.56
        const bent=mine&&p.mode==='bike'&&g.loan?.rack==='gardenRack'
        if(mine){
          lastThumb=time
          // The thumb moves first. On a passing bike the pawl is
          // masked by the ring, so only the bell itself carries.
          cue('upclick',.076,1.107,0,.118)
        }
        cue('bikebell',mine?.367:.389,bent?.864:mine?vary(.015):1.125*vary(.06),mine?.016:0)
        if(bent)cue('bikebell',.139,.88,.058,-.161)
        break
      }
      case 'bentBell':{
        cue('handlink0',.041,1.172)
        cue('bikebell',.287,.864,.011)
        cue('bikebell',.138,.88,.062)
        cue('bikebell',.168,.853,.286)
        break
      }
      case 'organWhistle':{
        const jet=names.get('steamjet'),ref=names.get('referee')
        if(jet&&ref){
          pipe??=steamPipe(c,jet,ref)
          pipe.press()
          const step=[-4,-2,0,3,5][detail?.key]??0
          cue('handlink0',.098,1.072,.053)
          cue(pipe,.194,2**(step/12),.118)
        }
        break
      }
      case 'roofBell':{
        // The little collar on a hilltop weather bell knocks twice in
        // the crosswind. Leave the second strike slightly off centre.
        if((last.get(id)??-4)+1.72>time)break
        cue('handlink0',.073,1.184,0,-.112)
        cue('hille',.157,1.313*vary(.008),.032,-.064)
        cue('hillf',.067,1.178,.045,.094)
        cue('leaves5',.091,.683,.079,.196)
        cue('deskbell',.081,.633*vary(.019),.338,.136)
        cue('tinsel',.048,.776,.376,.203)
        break
      }
      case 'tinBell':{
        // A thumb bell is almost exactly an E. Four sympathetic brass
        // plates around the quad make a D major pentatonic with it.
        const note=[62,66,69,71][detail?.key]||62
        const hz=440*2**((note-69)/12)
        cue('stick1',.066,1.58*vary(.031))
        cue('hille',.169,hz/500.8,.012)
        cue('deskbell',.083,2*hz/1035,.034)
        if(detail?.chorus){
          key(note+12,.128,.021,.073)
          string(note-12,.095,.059,-.081)
          hush(.88)
        }
        break
      }
      case 'tinBird':{
        const field=names.get('chickadee')
        if(field){
          tweets??=birdCalls(c,field)
          cue(tweets[detail?.call]||tweets[0],.166,.932*vary(.049),.029)
        }
        if(!detail?.natural)cue('handlink0',.057,1.753)
        if(detail?.flight)cue(take('wings'),.19,1.478*vary(.075),.045)
        break
      }
      case 'mount':
        cue('unclip',.31,vary(.025));cue('upclick',.218,1.12,.104);cue('freehub',.145,1.18,.162);break
      case 'dismount':cue('kickstand',.36,.98);cue('joint0',.17,.92,.314);break
      case 'release':cue('derailleur',.125,vary());break
      case 'shift':cue('upclick',.11,vary());break
      case 'plank':cue(take('joint'),.129,.86*vary());break
      case 'iceCarve':{
        if(!names.has('iceshoe0')){
          bytes('edges.bin')
          cue(take('sweep'),.137,vary(.13)*1.237)
          break
        }
        const cut=clamp(((p?.speed||0)-1.57)*.154)
        const bank=detail?.stop?'icescrub':detail?.push||cut>.37?'edgecut':'iceshoe'
        const lev=bank==='icescrub'?.264:bank==='edgecut'?.229:.202
        cue(take(bank,bank==='icescrub'?2:4),lev,vary(.082)*(.919+.167*cut))
        break
      }
      case 'iceNote':{
        const degree=clamp(floor(Number(detail?.note)||0),0,7)
        const pitch=[62,64,66,67,69,71,73,74][degree]
        // The same felt hammers as Star Club, with a harmonic pick
        // against the blade. Every note sits in the lakeside fire's key.
        key(pitch,.223)
        string(pitch+7,.092,.014)
        if(!degree||degree===7)cue('tinsel',.061,1.253,.083)
        hush(1.26)
        break
      }
      case 'brake':cue('padend',.17,.94*vary());break
      case 'splash':
        if(amp<.82)cue(take('wade'),.271,.99*vary(.13))
        else{cue('plop',.30,.92*vary(.095),0,-.094);cue(take('wade'),.164,.86,.064,.128)}
        break
      case 'diveIn':{
        if(amp<.41){
          // Releasing the collar starts an ascent. Air runs along the
          // glass, separate from the actual splash at the surface.
          cue('handlink0',.37,.6,0,.18)
          bubble(true,.59,1.28,.03,.24)
          break
        }
        requestLayer('current')
        dive.bubble=between(.84,1.62);dive.port=-1;dive.quiet=1.21
        hush(1.4)
        cue('handlink0',.139,.56,0,.15)
        cue('crockery',.17,.789,.039,.112)
        cue('plop',.292,.78,.087,-.077)
        cue(take('swim'),.153,.641,.192,.21)
        bubble(false,.166,1.067,.23,-.245)
        break
      }
      case 'diveOut':
        cue('paddle',.209,1.347,0,.199)
        cue(take('wade'),.194,1.127,0,-.288)
        cue('unclip',.138,.887,.174,.133)
        cue('plop',.106,1.77,.463,-.196)
        break
      case 'diveFoam':{
        const side=random()<.5?-.31:.31
        const nearSurface=1-ramp(0,9,dive.depth)
        const speed=.84+.213*nearSurface
        bubble(false,.127,speed*vary(.122),0,side)
        if(random()<.67)bubble(true,.081,speed*between(1.127,1.468),between(.104,.352),-side*.62)
        break
      }
      case 'diveStroke':{
        const side=dive.port*.264
        const speed=.69+.17*clamp(abs(p.speed||0)/6.7)
        cue(take('swim'),.117,speed*vary(.119),0,side)
        if(random()<.212)bubble(false,.069,between(.83,1.356),.07,-side)
        break
      }
      case 'passingSchool':{
        // One wake per close pass. The largest sturgeon moves a little
        // column of water. A shoal scattering has a lighter brush sound.
        const heavy=detail?.kind==='sturgeon'||detail?.length>1.06
        if(pos.anchor&&detail)pos.anchor.actor=detail
        if(heavy){
          cue('swim2',.133,.508*vary(.031))
          bubble(false,.119,.681,.193)
          cue('swim0',.087,.566,.394)
        }else{
          const dart=clamp(.931+.19*(detail?.speed||.74),.85,1.52)
          cue('swish0',.079,.761*dart)
          cue('swim1',.084,dart,.081)
          bubble(true,.062,1.251*dart,.127)
        }
        break
      }
      case 'diveEcho':{
        // Ping the copper helmet with the ship's own harmonic. The
        // answering tap comes from the target out in the dark, tracking
        // head turns. A shorter, brighter answer means you're closing in.
        dive.quiet=max(1.13,dive.quiet)
        cue('hille',.163,1.1746,0,-.06)
        cue('nylon3',.101,1.001,.012,.041)
        const target=g.deep?.target
        if(target&&Number.isFinite(target.x)&&Number.isFinite(target.z)){
          play('diveReturn',target.x,target.z,amp,target)
        }else{
          cue('hille',.034,1.167,.413,.212,.081)
        }
        break
      }
      case 'diveReturn':{
        const dy=(detail?.y||0)-(p.y||0)-1.07
        const r=hypot(pos.d,dy)
        const delay=.196+min(.72,.0085*r)
        const close=ramp(97,4,r)
        cue('hille',.113+.047*close,.7841,delay)
        cue('shipbell',.107+.024*close,.5178,delay+.069)
        // The interval follows the work of the fins. An upward fifth
        // points above, a downward fourth leads below, unison is level.
        if(r<61){
          const border=max(.93,r*.051)
          const ratio=dy>border?1.998:dy< -border?.999:1.336
          cue('nylon3',.083+.016*close,ratio,delay+.152)
        }
        break
      }
      case 'wreckCreak':{
        // A chain at the stern drags against the old mooring post.
        const swing=vary(.058)
        cue('pilings',.174,1.463*swing,0)
        cue('tieoff',.205,.571*swing,.264)
        cue('handlink0',.099,.503*swing,.49)
        cue('handlink0',.094,.524*swing,.724)
        cue('tieoff',.089,.68*swing,1.14)
        break
      }
      case 'wreckBell':{
        dive.quiet=max(3.5,dive.quiet)
        hush(3.7)
        // The campus tower answers the sunken packet in G. This combines
        // a brass ship's bell, low pizzicato and two distant bronze bells.
        cue('shipbell',.283,.5178)
        cue('pizz1',.239,.996,.018)
        cue('hillb',.286,.6285,.046)
        cue('hillhour',.123,.6235,.189)
        cue('shipbell',.077,.515,.424)
        if(g.deep?.active&&vol.music>0&&g.profile?.stamps?.['deep.postscript']&&!dive.answered){
          // On the return visit the packet brings back music the student
          // has actually made. A pressing keeps its six-step rests and
          // syncopations. A handwritten tune keeps its sequence of notes.
          const disc=g.broadcast?.cuts?.current?.()
          const melody=disc?.hook?.map(k=>scale[k])||ownSong()
          if(melody?.length&&Number.isFinite(x)&&Number.isFinite(z)){
            const row=disc?(disc.rows[0]||disc.rows.reduce((a,b)=>a|b,0)):63
            const notes=[]
            for(let i=0;i<(disc?12:melody.length);i++){
              const j=i+(i>5&&melody.length===6&&disc?3:0)
              notes.push(row>>(i%6)&1?melody[j%melody.length]:0)
            }
            dive.letter={at:time+1.038,n:0,x,z,notes}
            dive.answered=true
          }
        }
        break
      }
      case 'postmark':{
        const note=detail?.note
        if(!Number.isFinite(note)||note<=0||!vol.music)break
        const delay=Number.isFinite(detail.delay)?max(0,detail.delay):0
        pos.score='post'
        // The two bronze resonances cut through the low hum of the hull.
        const hz=440*2**((note-69)/12)
        const high=hz<244?hz*2:hz
        cue('hille',.114,high/500.8,delay)
        if(detail.accent||live.size<22)key(note,.09,delay+.036)
        break
      }
      case 'diveFind':{
        const offset=time-(last.get('wreckBell')??-8)<.31?.886:0
        hush(2.6)
        cue('paper',.159,.78,offset,.12)
        bubble(true,.148,1.11,offset+.074,-.174)
        key(62,.137,offset+.217,-.236)
        key(67,.156,offset+.489,.156)
        key(71,.144,offset+.709,.224)
        key(74,.128,offset+.873,.065)
        break
      }
      case 'hoist':
        cue(take('climbrope'),.131,1.063,.0,-.157)
        cue('tieoff',.176,1.132,.086,.076)
        cue(take('stride'),.195,.744,.179,.299)
        cue(take('wings'),.156,1.194,.262,.318)
        break
      case 'reef':
        cue(take('stride'),.171,.879,.0,.294)
        cue(take('wings'),.114,1.261,.052,.202)
        cue('tieoff',.163,.814,.158,-.075)
        cue(take('joint'),.096,.751,.428,-.189)
        break
      case 'cast':
        cue('swish0',.218,1.19)
        cue('upclick',.082,1.37,.074)
        cue('plop',.177,1.34,.43,-.108)
        break
      case 'reel':cue('freehub',.087,vary(.065)*1.63);cue('upclick',.047,1.29,.167);break
      case 'fish':cue(take('wade'),.221,1.05);cue('swim2',.16,1.25,.115);cue('plop',.134,.94,.23);break
      case 'buoy':cue('pilings',.167,.856);cue(take('wade'),.143,1.104,.046);break
      case 'stroke':cue(take('swim'),.193,.93*vary(.14),0,sin(p.stride||0)>.0?.17:-.17);break
      case 'paddle':{
        const side=(p.stroke||1)*cos((p.yaw||0)-(g.view?.yaw||0))
        cue('paddle',.234,.93*vary(.09),0,side*.34)
        cue(take('swim'),.136,.91*vary(.12),.146,side*.29);break
      }
      case 'honk':{
        // Hold only the geese nearest a rider just long enough for
        // their answer to come after the strike instead of on top of it.
        const reply=time-lastThumb<.48&&pos.d<9.7
        cue(take('honk'),reply?.189:.222,vary(.109),reply?.173:0)
        break
      }
      case 'geese':cue('geese',.168,vary(.035));break
      case 'gosling':{
        cue('honk1',.087,2.267*vary(.06),.032,.034)
        cue('honk0',.067,2.041*vary(.04),.221,-.083)
        break
      }
      case 'wings':cue(take('wings'),.167,vary(.14));break
      case 'bird':cue(random()<(detail?.woods??.43)?'village':'chickadee',.098,vary(.054));break
      case 'bee':{
        cue(take('wings'),.069,1.845,.018,-.25)
        cue(take('wings'),.064,1.762,.175,.07)
        cue('reeds',.049,1.33,.082,.123)
        cue('nylon2',.048,.938,.012,-.07,.107)
        break
      }
      case 'duck':cue(take('mallard'),.132,vary(.094));break
      case 'meow':cue('meow',.162,.886*vary(.041));break
      case 'purr':cue('purr',.318,vary(.026));break
      case 'bark':cue(take('bark'),.143,vary(.07));break
      case 'shake':{
        cue('wade3',.119,1.42)
        for(let j=0;j<5;j++)cue(j%2?take('leaves'):take('stride'),.134-j*.014,1.06+j*.09,.095*j,j%2?-.16:.16)
        cue('wade1',.061,1.56,.236)
        break
      }
      case 'heron':cue(take('heron'),.11,vary(.062));break
      case 'rustle':cue('reeds',.163,vary(.13));break
      case 'owl':cue('owl',.138,vary(.049));break
      case 'gull':cue('gulls',.129,vary(.057));break
      case 'loon':cue('loon',.119,vary(.021));break
      case 'hello':case 'five':case 'laugh':{
        // Two greetings per voice. A friend keeps the same voice at the
        // bakery, out in the rain and on their next visit to the quad.
        const actor=pos.anchor?.actor
        const index=actor?abs((actor.seed??actor.index??0)|0):floor(random()*229)
        const turn=actor?helloTurns.get(actor)||0:floor(random()*2)
        const light=index%2
        const rate=.936+(index%23)*.0056
        if(id==='hello'){
          if(actor)helloTurns.set(actor,turn+1)
          const intonation=light?turn%2?'ask1':'notice0':turn%2?'agree1':'agree0'
          cue(intonation,.159,rate*vary(.019));hush(.75)
        }else{
          const chuckle=light?turn%2?'giggle':'chuckle1':index%4?'chuckle2':'chuckle0'
          if(id==='five'){
            // The contact is right beside your ear. By the time they
            // chuckle they've already gone past you. Follow the rider.
            const mitten=g.season?.winter||0
            cue(take('palm'),.314,vary(.047)*(1.061-.23*mitten))
            cue(take('stride'),.059+mitten*.111,1.32,.006)
            if(!line||time>=line.until){
              cue(chuckle,.159,rate*vary(.023),.097)
              hush(.74)
            }
          }else{
            cue(chuckle,.181,rate*vary(.028));hush(1.13)
          }
        }
        break
      }
      case 'ring':cue('deskbell',p.windowSeat?.126:.184,vary(.042));break
      case 'handclap':cue(take('palm'),.226,vary(.056));break
      case 'sketch':cue('graphite',.181,vary(.13));break
      case 'focus':cue('focusring',.206,vary(.059));break
      case 'climb':cue(take('climbrope'),.186,vary(.068));break
      case 'pearl':cue('stick1',.108,1.58*vary(.056));cue('swish',.052,1.4,.036);break
      case 'gear':{
        if(p.windowSeat&&g.activity?.id==='window'){
          // Wire planets touch as the mobile turns, right then left.
          cue('tieoff',.084,1.527,.0,-.091)
          cue('handlink0',.132,1.386,.093,.097)
          cue('tinsel',.101,1.236,.267,.191)
          cue('hille',.061,1.173,.373,-.122)
          cue('hille',.052,1.568,.612,-.265)
          cue('handlink0',.074,1.722,.827,.168)
          break
        }
        cue('pilings',.113,.941);cue('handlink0',.152,.765*vary(.087),.092);cue('upclick',.124,.814,.309);break
      }
      case 'chain':cue('handlink0',.19,vary(.083));break
      case 'studio':cue('switch',.209,vary(.047));break
      case 'phones':{
        const on=!!g.profile?.gear?.headphones
        cue('switch',.16,on?1.06:.87)
        cue('stride1',.078,on?.9:1.14,.066,on?.48:-.48)
        const path=g.profile?.records?.['music.onTape']
        if(on&&vol.music&&typeof path==='string'&&/^[UDLR]{6,14}$/.test(path)){
          replay={path,index:0,at:null}
        }else{
          replay=null
          aim(bus.pair.gain,0,time,.055)
        }
        break
      }
      case 'needle76':
        cue('switch',.186,.95,.0,-.38)
        cue('switch',.149,1.06,.067,.38)
        cue('stylus',.141,.976,.163)
        break
      case 'step76':{
        const back=detail?.back
        cue('stride1',.13,vary(.108),.128,-.464)
        cue('stride0',.104,vary(.088),.156,.464)
        cue(back?'upclick':'switch',.092,back?.838:1.189,.394)
        if(!back&&vol.music){
          pos.score='air76'
          const note=boardPitch[detail?.du?detail.du>0?'R':'L':detail?.dv>0?'D':'U']
          key(note+12,.129,.039,-.408)
          string(note,.081,.178,.436)
        }
        break
      }
      case 'duet76':{
        if(!vol.music)break
        if(detail?.speaker){
          pos.receiver=true
          hush(detail?.end?1.28:.81)
        }
        pos.score='air76'
        aim(bus.pair.gain,vol.music,time,.018)
        const i=(detail?.n||0)%16,b=i>>2
        const delay=detail?.delay||0
        // The echo in the other ear arrives a sixteenth later. Each
        // illuminated cord brings the harmony a little further forward.
        if(detail?.end){
          cue('boxdrum',.129,.862,delay,-.16)
          string(48,.153,delay,-.23)
          string(55,.133,delay+.037,.22)
          key(64,.126,delay+.144,-.156)
          key(69,.114,delay+.304,.136)
          string(72,.133,delay+.573,.26)
          break
        }
        const amount=clamp(detail?.weight||0)
        const kick=i%2===0
        if(kick){
          cue('boxdrum',.133,.874,delay,-.082)
          string(i%4?boardLeft[b]:boardRoot[b],.172,delay+.007,-.179)
        }else{
          cue('slap',.117,.922,delay+.012,.122)
          if(amount>.48)cue(take('palm'),.061,.932,delay+.029,.179)
        }
        string(boardRight[b],.087+.039*amount,delay+.292,.287)
        if(i%4===3)key(boardLeft[b]+12,.074,delay+.323,.218)
        const note=detail?.letter?boardPitch[detail.letter]:boardLine[i]
        if(note&&(amount>.14||i%4===1)){
          key(note,.086+.049*amount,delay+.036,-.337)
          if(detail?.letter||amount>.74)string(note-12,.086,delay+.172,.382)
        }
        break
      }
      case 'travel':case 'sunset':case 'request':
        cue('switch',.184,.95);cue('stylus',.173,.985,.208);break
      case 'dedicate':
        cue('switch',.16,1.068)
        string(55,.131,.119,-.17);string(62,.155,.271,.09)
        key(69,.107,.416);key(71,.116,.516)
        hush(1.16);break
      case 'aircheck':{
        const hook=tape()||'123432'
        cue('switch',.122,.95)
        for(let j=0;j<hook.length;j++){
          const n=pitch(hook[j]),time=.204+j*.271
          string(n,.215,time,.17*sin(j*1.2))
          key(n+12,.081,time+.027)
          if(j===0||j===4)cue('boxdrum',.115,.98,time)
        }
        hush(.57+hook.length*.271)
        break
      }
      case 'printing':
        cue('switch',.143,.873)
        cue('punchcard',.224,.894,.258,-.054)
        cue('paper',.168,.883,.394,.083)
        break
      case 'spokes':
        cue('derailleur',.132,.856)
        cue('freehub',.166,.97,.086)
        cue('upclick',.166,1.09,.524)
        break
      case 'gallery':
        cue('handclap',.186,.97)
        cue('encore',.132,1.027,.217)
        break
      case 'cloth':
        cue('stride1',p.windowSeat?.103:.189,.746)
        cue('stride0',p.windowSeat?.084:.114,.957,.381)
        break
      case 'watering':
        cue(take('pour'),.169,1.203)
        cue('reeds',.126,.968,.286)
        break
      case 'basket':cue('basket',.18,.975);break
      case 'table':
        cue('puck',.146,1.182)
        cue('stick0',.162,1.296,.123,-.054)
        cue('stick1',.118,.894,.315,.046)
        break
      case 'court':
        cue('dribble1',.249,1.043)
        cue('dribble0',.211,.935,.348)
        cue('ironring0',.169,.985,1.144)
        break
      case 'rally':
        cue('racket1',.232,.938,0,-.096)
        cue('tennis0',.159,.973,.382)
        cue('racket0',.173,1.069,.731,.127)
        break
      case 'fieldball':
        cue('stick0',.191,.824)
        cue('swish1',.139,.789,.048)
        cue('handclap',.114,1,.473)
        break
      case 'boards':
        cue('stick0',.217,1.039);cue('boardhit',.169,.924,.427)
        break
      case 'practice':
        if(vol.music>0){
          const phrase=tape()||'132'
          for(let j=0;j<3;j++)string(pitch(phrase[j]),.164*vol.music,j*.316)
        }else cue('boxdrum',.138,.97)
        break
      case 'organ':
        if(vol.music>0){
          key(60,.162*vol.music)
          key(67,.153*vol.music,.182)
          key(72,.118*vol.music,.391)
        }else cue('book',.147,1.024)
        break
      case 'onair':
        cue('switch',.117,.968)
        cue('stylus',.184,.92,.089)
        if(vol.music>0){
          key(65,.136*vol.music,.218)
          key(67,.131*vol.music,.466)
          string(62,.14*vol.music,.673)
        }
        break
      case 'door':{
        const pastry=detail?.kind==='bakery',cafe=detail?.kind==='cafe'
        const pitch=(pastry?1.21:cafe?.914:detail?.tilt||1)*vary(.026)
        cue('shopchime',.143,pitch)
        if(pastry)cue('crockery',.073,1.33,.093,-.076)
        if(cafe)cue('handlink0',.058,1.184,.021,.062)
        break
      }
      case 'clap':cue('handclap',.171,vary(.06));break
      case 'sweep':cue(take('sweep'),.083,vary());break
      case 'fire':cue(take('resin'),.118,vary(.18));break
      case 'rope':cue('tieoff',.17,vary(.16));break
      case 'pier':cue('pilings',.17,vary(.092));break
      case 'ship':cue('shipbell',.175,vary(.055));break
      case 'brew':
        cue('puck',.214,.98);cue('steamjet',.172,.99,.15);cue('crockery',.114,.93,2.182);break
      case 'pour':cue(take('pour'),.186,vary(.084));break
      case 'cook':cue('sizzle',.182,vary());break
      case 'chink':cue('crockery',.166,vary(.088));break
      case 'eat':cue('bread',.22,vary(.066));break
      case 'drink':cue('cupdrink',.235,.98*vary());break
      case 'borrow':case 'stamp':cue('punchcard',.395,vary(.031));cue('paper',.085,.94,.098);break
      case 'return':cue('basket',.215,vary());cue('punchcard',.296,1.099,.144);break
      case 'unlock':cue('unclip',.269,1.13);break
      case 'drop':cue('basket',.194,.83);break
      case 'toss':case 'throw':cue(take('stride'),.22,1.36);break
      case 'catch':cue('trap',.234,vary(.071));break
      case 'flick':cue('puck',.174,1.193);cue('sweep0',.126,1.41,.032);break
      case 'peg':cue('stick0',.132,1.446);break
      case 'knock':cue(take('stick'),.184,1.083);break
      case 'sink':cue('stick1',.175,.861);cue('puck',.184,1.27,.072);cue('change',.087,1.316,.128);break
      case 'kick':cue(take('kick'),.312,vary(.063));break
      case 'trap':cue('trap',.214,vary());break
      case 'dribble':cue(take('dribble'),.221,vary(.079));break
      case 'shoot':cue('hardcourt',.16,1.036*vary(.078));break
      case 'frisbee':
        cue(take('stride'),.166,1.29*vary(.131),.003,-.237)
        cue(take('swish'),.208,.956*vary(.092),.029,.085)
        cue(take('wings'),.069,1.179,.135,.229)
        break
      case 'basketRim':
        cue('ironring0',.246,1.14*vary(.126))
        cue('handlink0',.094,1.34*vary(.101),.061,.061)
        break
      case 'pawHoop':{
        // Gordie's brass nameplate rises through a G6 as he clears each hoop.
        const j=clamp(detail|0,0,7),rate=2**([0,4,7,9,12,16,19,21][j]/12)
        cue('handlink0',.191,rate*.921)
        cue('shipbell',.163,rate*.518,.024)
        if(j>1)cue('tinsel',.073,.883+.071*j,.057,-.097)
        break
      }
      case 'pawReveal':
        cue('handlink0',.213,.853)
        cue('handlink0',.144,1.176,.103,.127)
        cue('tinsel',.136,1.095,.137,-.159)
        string(55,.143,.148);string(62,.126,.256);string(71,.138,.413)
        break
      case 'pawCheer':
        cue('encore',.179,vary(.037),.026,.133)
        cue('handclap',.172,vary(.061),.126,-.332)
        cue('handclap',.141,1.114*vary(.036),.352,.219)
        break
      case 'basketChains':
      case 'basketSink':{
        const goal=id==='basketSink'
        const side=random()<.5?1:-1
        const links=goal?4:2
        if(goal)cue('ironring0',.179,.919,0)
        for(let i=0;i<links;i++)cue('handlink0',(goal?.146:.117)/(1+i*.43),
          [.875,1.137,1.421,1.064][i]*vary(.073),.021+i*.079,side*(i%2?.139:-.117))
        if(goal){
          cue('trap',.149,.882,.233,-.023)
          cue('shipbell',.181,1.067,.173,.073)
          cue('tinsel',.098,1.244,.295,-.173)
        }
        break
      }
      case 'rim':cue('ironring0',.203,vary(.043));break
      case 'board':cue('boardhit',.213,vary(.038));break
      case 'swish':cue(take('swish'),.287,vary());break
      case 'scores':cue('goalnet',.23,vary());cue('encore',.153,vary(.024),.14);break
      case 'racket':cue(take('racket'),.312,.985*vary(.09));break
      case 'bounce':cue(take('tennis'),.217,vary(.052));break
      case 'whistle':cue('referee',.093,vary(.031));break
      case 'puck':cue(take('stick'),.209,vary(.077));break
      case 'rack':cue('bikebell',.191,1.038);break
      case 'open':{
        if(entry.pending){
          // First contact is a turned page and a three-string pickup.
          // Everything here is in the small preload, including the paper.
          if(!names.has('paper'))break
          entry.pending=false
          cue('paper',.197,.931,0,-.064)
          if(vol.music>0){
            const level=.187*vol.music
            // The four little wheels in the bell tower have found their
            // way into the string band. A tune you wrote takes priority.
            const bells=g.jubilee?.theme
            const notes=ownSong()?.slice(0,4)||(bells?.length===4?bells.map(n=>n-12):[50,57,65,62])
            for(let i=0;i<notes.length;i++){
              string(notes[i],level*[.93,.91,.89,.74][i],[.046,.236,.436,.894][i],-.21+i*.147)
            }
          }
        }else cue(names.has('leaf')?'leaf':'paper',.146,.87)
        break
      }
      case 'page':cue('paper',.164,vary(.081));break
      case 'select':cue(names.has('leaf')?'leaf':'paper',.093,1.23);break
      case 'book':cue('book',.183,vary());break
      case 'close':cue(take('stack'),.135,.91);break
      case 'camera':case 'photo':cue('shutter',.295,vary(.025));break
      case 'reward':{
        // A fresh hole punched in a card, followed by the clip on a
        // keepsake. Let the surrounding performance supply the tune.
        cue('punchcard',.248,1.067*vary(.041),.018,-.081)
        cue('paper',.089,.938,.102,.079)
        cue('upclick',.091,.973,.21,.141)
        break
      }
      case 'fail':cue('mute',.238,.781);cue('pizz1',.142,.86,.073);break
      case 'level':{
        if(g.receipt?.skill==='music'&&(g.activity?.id==='duet76'||g.chimes?.playing)){
          cue('punchcard',.153,1.036,.091,-.169)
          if(g.receipt?.pin)cue('tinsel',.085,1.024,.359,.179)
          break
        }
        // Ringing the packet can also earn a badge. Keep the physical pin
        // and an answering arpeggio in the bell's key. Leave the second
        // half of the phrase to the letter in the player's hand.
        if(pos.wet&&time-(last.get('wreckBell')??-9)<.23){
          cue('punchcard',.119,1.06,.198,-.12)
          string(55,.117,.313,-.177)
          string(62,.097,.468,-.088)
          string(67,.081,.631,.113)
          if(g.receipt?.pin)cue('tinsel',.141,.948,.672,.167)
          break
        }
        const q=g.receipt,root=m.name==='sunset'?58:55
        const [noise,speed,lift,finish]=badges[q?.skill]||badges.hike
        const pin=q?.pin
        const phrase=q?.skill==='music'&&pin?ownSong():null
        const notes=phrase?phrase.slice(0,4):[root-12,root-5,root+4,root+2]
        // The page-turn phrase comes back in a major key. Pinning an
        // enamel badge gives it a longer cadence on the old upright.
        hush(pin?2.25:1.64)
        cue('punchcard',.147,1.031)
        for(let j=0;j<4;j++)string(notes[j],.151-j*.009,[.021,.142,.246,.447][j],-.198+j*.117)
        cue(noise,.133,speed,.277,-.17)
        if(pin){
          cue('tinsel',.151,.917,.446,.16)
          if(live.size<32)key(phrase?notes[0]+5:root+7,.082,.483)
        }
        if(phrase){
          // Let the player's last note ring rather than imposing a new chord.
          key(notes[3],.112,.669)
          key(notes[3]+12,.123,.856)
        }else{
          key(root+lift,.121,pin?.643:.524)
          key(root+finish,.137,pin?.864:.664)
        }
        break
      }
      case 'success':case 'discover':{
        if(pos.wet&&time-(last.get('wreckBell')??-9)<.23){
          cue('punchcard',.141,.878,.321)
          break
        }
        hush(1.07)
        const root=m.name==='sunset'?58:55
        const notes=id==='discover'?[7,14,16]:[0,7,12]
        cue('punchcard',.167,1.055)
        for(let j=0;j<notes.length;j++)string(root+notes[j],.151,.026+j*.073,-.08+j*.072)
        break
      }
      case 'cutBeat':case 'cutPreview':{
        const {chart,index,delay,preview,auto,parade}=detail||{}
        if(parade)pos.score='parade'
        if(!chart||!Number.isInteger(index)||index<0||auto&&!vol.music)break
        // Written and performed as a two-beat jig. Accents land on 1
        // and 4, never moved away from the six lamps on the real desk.
        const bar=floor(index/6),col=index%6,down=col%3===0
        const song=chart.hook,bank=chart.bank,rows=chart.rows
        const enabled=i=>preview!=null?preview===i:rows[i]>>col&1
        const roll=preview!=null,offset=delay||0
        const broad=pos.d>1.4?.166:1,a=roll?1.09:down?1:.84
        const accent=a*(auto?.94*vol.music:1)
        const spin=bar%8
        const root=[48,43,45,41,48,40,43,48][spin]
        if(!roll&&!parade&&down&&rows[0]){
           // A quiet alternating thumb follows the student's keys.
           const n=root+(col===3?7:0)
           string(n,.113*accent,offset,-.319*broad)
           if(col===0&&spin>0&&live.size<24)string(root+12,.063*accent,offset+.068,-.091*broad)
        }
        if(enabled(0)){
          const pianoVoice=bank[0]
          const z=(index+(song.length===6&&bar%2?3:0))%song.length
          const pitch=scale[song[z]]
          const freq=440*2**((pitch-69)/12)
          if(pianoVoice===0||pianoVoice===2)
            key(pitch,(pianoVoice===0?.187:.139)*accent,offset,.14*broad)
          if(pianoVoice===1||pianoVoice===2)
            string(pianoVoice===2?pitch-12:pitch,(pianoVoice===1?.199:.126)*accent,offset+.016,-.137*broad)
          if(pianoVoice===3){
            cue('hille',.135*accent,freq*2/500.8,offset,.171*broad)
            key(pitch,.104*accent,offset+.006,-.047*broad)
          }
          if(pianoVoice===4){
            const n=col%2
            cue('pizz'+n,.177*accent,(freq/(pitch>69?4:2))/(n?98.3:96.7),offset,-.112*broad)
            string(pitch,.096*accent,offset+.019,.232*broad)
          }
        }
        if(enabled(1)){
          const speed=down?.936:1.136
          const hand=col%2?1:0
          const kick=['boxdrum','wood'+(2+hand),'puck','landwood','upclick'][bank[1]]
          cue(kick,.186*accent,speed*vary(.036),offset,-.128*broad)
          if(bank[1]!==0&&down)cue('boxdrum',.12*accent,.778,offset+.011,-.029*broad)
          if(bank[1]===4&&down)cue('freehub',.074*accent,1.526,offset+.054,.283*broad,0,'cutPedal')
        }
        if(enabled(2)){
          const brush=['stick'+(col%2),'leaves'+col,'crockery','paddle','shutter'][bank[2]]
          const speed=(down?.958:1.193)*vary(.037)
          cue(brush,.151*accent,speed,offset+.018,.253*broad,0,'cutSnare')
        }
        if(enabled(3)){
          // A real owl or loon needs several beats for a full call.
          // Subsequent hits give the rhythm a wingbeat or an echo.
          const f=bank[3]
          const pan=(bar%2?-.27:.27)*broad
          const first=!(rows[3]&((1<<col)-1))
          if(roll||first&&(f===0?spin%4===0:f===2?spin%3===0:f===1?spin%2===1:true)){
            const hero=['loon','honk'+(spin%4===1?1:0),'owl','handclap','swish0'][f]
            cue(hero,(roll?.163:f===1?.077:.104)*accent,.978*vary(.035),offset+.015,pan,0,'cutLoon')
          }else{
            const effect=f===3?'palm'+col%2:f===4?'swish1':take('wings')
            cue(effect,.097*accent,(down?.941:1.131)*vary(.098),offset+.023,pan)
          }
        }
        if(!roll&&!parade&&pos.d<14)hush(.914)
        break
      }
      case 'loonStart':{
        cue('shipbell',.187,.96,0,-.115)
        cue('handlink0',.129,.881,.04,.096)
        if(vol.music>0){
          const k=.135*vol.music
          string(48,k,.076,-.186);string(55,k,.226,.104)
          key(64,k,.472,.162);key(62,k,.908,-.192)
        }
        hush(1.94)
        break
      }
      case 'loonLift':
        cue('paper',.179,.664,.017,-.23)
        cue('tieoff',.128,.969,.264,.161)
        cue('loon',.076,.982,.091,.239)
        cue('tinsel',.089,.787,.787,.11)
        break
      case 'loonWing':{
        const side=random()>.5?1:-1
        cue(take('wings'),.133,between(.494,.724),0,-.293*side)
        cue(take('stride'),.096,.68*vary(.16),.206,.276*side)
        if(random()>.52)cue('tieoff',.067,between(.71,.98),.37,.18*side)
        break
      }
      case 'loonNote':
        cue('hillg',.134,.994,.037,-.244)
        cue('tinsel',.115,1.077,.18,.26)
        break
      case 'loonDive':
        cue('swish0',.127,.66,.021,-.231)
        cue('swish1',.127,.55,.22,.183)
        cue(take('wings'),.099,.714,.358,.34)
        break
      case 'loonSpark':{
        const f=clamp(g.loonlight?.finale||0)
        cue('tinsel',.127+f*.047,.889,0,-.227)
        cue('tinsel',.089+f*.043,1.173,.474,.322)
        if(vol.music>0&&f>.62){
          for(let i=0;i<4;i++)string([67,72,76,79][i],vol.music*.107,.133*i,-.37+.221*i)
        }
        break
      }
      case 'loonLand':
        cue('tieoff',.163,.833,0,.18);cue('pilings',.093,1.17,.156,-.261)
        cue(take('wade'),.16,.931,.194,.13)
        cue('shipbell',.095,.912,.488,.194)
        break
      case 'skyScore':{
        const count=floor(flight.bar/4),beat=flight.bar%4
        const row=flightScore[count]
        if(!row)break
        pos.score='parade'
        const [shape,melody]=row
        const chord=skyGrips[shape]
        const start=flight.offset
        const soft=count===10||count===11||count===19
        const aboard=flight.riding
        const finale=clamp(g.loonlight?.finale||0),pins=g.loonlight?.count||0
        const touch=(soft?.67:1)+finale*.109
        const share=aboard&&count>=7&&count<=8
        const fromTape=share?ownSong():null
        const press=share?g.broadcast?.cuts?.current?.():null
        const near=aboard?1:.17
        if(beat===0||beat===2&&!soft){
          string(chord[beat===0?0:1],.162*touch,start,-.24*near)
          if(!soft||beat===0)string(chord[2],.089*touch,start+.169,-.151*near)
        }else if(!soft){
          string(chord[beat===1?3:4],.121,start+.027,.186*near)
          if(count>1&&count<18)string(chord[1],.087,start+.362,-.171*near)
        }
        for(let i=0;i<2;i++){
          const pos=2*beat+i
          const v=parseInt(melody[pos],16)
          const pitch=fromTape&&!i?fromTape[(beat+4*(count-7))%fromTape.length]:fromTape||!v?0:skyNotes[v]
          if(!pitch)continue
          const delay=start+(i?.379:.013)
          const level=(i?.137:.174)*touch*(press?.62:1)
          if(count<4||count>15||fromTape)key(pitch,level,delay,.173*near)
          else string(pitch,level,delay,.163*near)
          if(live.size<25&&(finale>.36||pins>=9&&count>=12&&count<16)&&(!i||finale>.81)){
             string(pitch-12,.084*finale+.039,delay+.019,-.319*near)
          }
        }
        if(aboard){
          // The percussion section is borrowed from the island. A map
          // folded, a pedal, a cup and a paddle make up the back beat.
          if(beat===0&&count>1&&!soft)cue('boxdrum',.092*touch,.956,start+.014,-.132)
          if(count===4&&beat===1)cue('freehub',.074,1.176,start+.021,-.306)
          if(count===5&&beat===3)cue('puck',.089,.969,start+.016,.282)
          if(count===6&&beat===3)cue('paper',.084,1.165,start,.263)
          if(count===7&&beat===0)cue('handclap',.076,1.028,start+.21,-.271)
          if(count===8&&beat===1)cue('crockery',.111,1.064,start+.094,.332)
          if(count===10&&beat===0)cue('loon',.079,1.02,start+.013,.313)
          if(count===11&&beat===1)cue('paddle',.088,.933,start+.021,-.32)
          if(count>=12&&count<18&&beat%2===1)cue(take('palm'),.064,.88,start+.013,.257)
        }
        break
      }
      case 'crank0':case 'crank1':case 'crank2':case 'crank3':{
        // Soft alternating thumb under the notes on the player's roll.
        const part=Number(id[5])
        const chord=[[48,55,64],[43,50,62],[45,52,60],[48,55,62]][part]
        cue('palm0',.089,.925,.013,-.221)
        string(chord[0],.174,0,-.181)
        string(chord[1],.121,.158,.161)
        string(chord[2],.139,.353,-.148)
        if(part===3)cue('handlink0',.087,.928,.337,.25)
        hush(1.613)
        break
      }
      case 'crankLight':
        cue('tinsel',.143,1.05,.081,-.194)
        key(72,.159,.264,.235)
        string(67,.144,.416,-.207)
        break
      case 'windup':{
        const club=typeof detail==='string'&&Object.prototype.hasOwnProperty.call(cylinders,detail)?detail:'music'
        const phrase=club==='music'?ownSong():null
        m.show={x,z,club,phrase,at:time,n:0,next:.383,j:0}
        cue('upclick',.194,1.237)
        cue('freehub',.217,1.263,.021)
        cue('handlink0',.104,1.549,.343)
        cue('freehub',.119,1.424,.574)
        cue('switch',.116,1.571,1.165)
        hush(4.67)
        break
      }
      case 'windNote':{
        const {note,delay,stress}=detail
        if(!note)break
        const hz=440*2**((note-69)/12)
        const hit=stress?1:.817
        // Steel comb, a bit of felt at the tips and a tiny wooden box.
        cue('stick1',.038,1.96,delay)
        cue('hille',.088*hit,hz/500.8,delay+.007)
        key(note,.129*hit,delay+.005)
        if(stress&&live.size<24)string(note-24,.074,delay+.026)
        break
      }
      case 'windGear':
        cue(detail.voice,detail.level,detail.pitch,detail.delay)
        break
      case 'alarmSpring':
        cue('stick1',.044,detail?2.016:1.786)
        cue('upclick',.047,detail?1.759:1.572,.013)
        break
      case 'quilting':
        cue('paper',.069,.773,0,-.074)
        cue(take('stride'),.083,.807,.173,.136)
        break
      case 'reading':
        cue('paper',.089,vary(.178),0,-.073)
        cue('book',.049,1.235,.206,.054)
        break
      case 'oldFloors':
        cue('pilings',.056,1.641*vary(.139))
        cue('wood4',.062,.781*vary(.147),.523)
        break
      case 'recordOn':
        cue('stylus',.18,.981)
        cue('upclick',.116,.867,.062)
        break
      case 'recordOff':
        cue('unclip',.143,.767)
        cue('stylus',.109,1.087,.074)
        break
      case 'sleeve':
        cue('paper',.118,1.194*vary(.084))
        cue(take('stack'),.097,1.167*vary(.051),.086)
        break
      case 'roomFM':{
        const night=(g.light??1)<.29
        const damp=sky.rain>.17
        cue('stylus',.119,1.329)
        cue('shipbell',.066,1.039,.023)
        string(55,.153,.047,-.094)
        string(62,.162,.212,.124)
        key(71,.14,.356,.154)
        key(67,.122,.578,-.076)
        if(night)cue('owl',.108,.974,.847,.13)
        else if(damp)cue('paddle',.107,.742,.774,-.106)
        else cue('loon',.112,1.02,.778,.138)
        break
      }
      case 'sitIn':{
        const i=detail.index,k=i%6,bar=floor(i/6)
        const d=detail.delay||0
        if(detail.guest==='nell'){
          const root=[48,43,45,41,48,40,43,48][bar%8]
          if(k===0||k===3)string(root+12,.163,max(0,d-.005))
          if(k===1||k===4)string(root+19,.147,d+.032)
          if(k===2||k===5)string(root+24,.106,d+.054)
        }else if(k===3||bar%2===1&&k===5){
          cue(take('palm'),.16,vary(.064),d+.011)
          cue('stick0',.081,1.68,d+.046)
        }
        break
      }
      case 'roomWaltz':{
        if(!vol.music||!Array.isArray(detail?.voices))break
        // Schedule the entire beat together. Eighth notes and little
        // anticipations belong to the audio clock, even on a slow frame.
        pos.score='house'
        const start=Number.isFinite(detail.delay)?detail.delay:0
        for(const v of detail.voices){
          if(typeof v?.sample!=='string'||!Number.isFinite(v.gain)||!(v.gain>0))continue
          const delta=Number.isFinite(v.delta)?v.delta:0
          const pan=Number.isFinite(v.pan)?v.pan:0
          cue(v.sample,v.gain,v.pitch??1,max(0,start+delta),pan)
        }
        break
      }
      case 'roomTape':{
        const note=detail?.note
        if(!Number.isFinite(note))break
        const offset=detail?.delay||0
        if(detail?.piano)key(note,.196,offset,.143)
        else string(note,.202,offset,-.18)
        if(detail?.accent){
          string(43,.113,offset+.054,-.202)
          key(note+12,.067,offset+.096,.19)
        }
        break
      }
      case 'roomSide':
      case 'interlude':{
        const local=id==='roomSide'
        const line=local?library[detail?.sheet]:piece.line
        const i=local?detail?.bar:piece.bar
        if(!line?.[i])break
        pos.score=local?'house':true
        const [span,bass,...lead]=line[i]
        const up=line===greenCurtain
        const phrase=up?null:ownSong()
        const offset=local?(detail.delay||0):max(0,piece.at-time)
        const side=.19*sin(.92*i)
        string(bass,up?.128:.151,offset,-.22+side*.45)
        if(line===yellowSlicker){
          const tap=offset+.117
          key(lead[0],.119,tap,.201+side)
          if(lead[1])key(lead[1],.086,tap+.326*span,.113)
          if(lead[2])string(lead[2],.113,tap+.616*span,-.166)
          if(i===3||i===6)key(bass+12,.082,tap+.651,-.022)
        }else if(line===featherWake){
          const side=i%2?-.18:.18
          string(lead[0],.148,offset+.093,side)
          string(bass+12,.099,offset+.273*span,-side)
          if(lead[1])string(lead[1],.119,offset+.448*span,.01)
          if(lead[2])key(lead[2],.083,offset+.708*span,side)
          if(i===3||i===6)string(lead[0]-12,.106,offset+.794,-side)
        }else if(up){
          // Piano to the right, unhurried guitar harmonics to the left.
          key(lead[0],.133,offset+.071,.165+side)
          if(lead[1])string(lead[1],.113,offset+.393*span,-.263)
          if(lead[2])key(lead[2],.103,offset+.659*span,.173)
          if(i===3||i===6)string(bass+12,.089,offset+.21,-.119)
          if(i===7)key(74,.081,offset+.364,.28)
        }else{
          string(bass+12,.123,offset+.126,.037)
          const answer=phrase&&i>=2&&i<=5
          if(answer){
            // A second voice picks out the player's melody from memory.
            const beat=phrase.length>8?3:2
            for(let j=0;j<beat;j++)key(phrase[((i-2)*beat+j)%phrase.length],.149,offset+.081+span*j/beat,.149+side)
          }else{
            string(lead[0],.135,offset+.049,.117)
            string(lead[1],.121,offset+span*.483,-.08)
            if(lead[2])string(lead[2],.113,offset+span*.749,.16)
          }
          if(i%2===0)cue('boxdrum',.066,.88,offset+.771*span,-.27)
        }
        break
      }
      case 'nell':case 'amir':{
        // A friend takes an eight-note turn on your last recording. Nell
        // shadows it in open strings. Amir alternates bass and melody.
        const nell=id==='nell'
        const phrase=tape()||(nell?'13242123':'21423132')
        for(let j=0;j<8;j++){
          const note=pitch(phrase[j%phrase.length]),t=j*.357
          string(note,.216,t,.052*cos(j*.87))
          if(nell&&j%2===0)string(j===2?50:43,.141,t-.013*(j>0),-.105)
          if(nell&&j%2===1)string(62,.089,t+.061,.09)
          if(!nell&&j<7)string(j%2===0?43:50,.154,t+.169,-.079)
          if(j===3||j===7)cue(nell?take('palm'):'boxdrum',.091,.93,t+.039)
        }
        hush(3.24)
        break
      }
      case 'guitar':{
        // Both buskers share the public clock. Walking away leaves them
        // playing the next verse when somebody else passes by.
        const bar=floor((g.time||0)/1.5+.0001)
        if(g.activity?.id==='boardwalk'||g.activity?.id==='duet76'||replay||g.chimes?.dance?.onAir)break
        const lawn=g.requestSong?g.requestSong==='gig':x>160,request=amp>.8
        const step=bar%16,verse=floor(bar/16)
        const bridge=!request&&!g.requestSong&&verse%2===1
        const line=lawn?bridge?bridgeLawn:lawnTune:bridge?bridgeQuad:quadTune
        const notes=shapes[line[step]],outro=step===15
        const hook=ownSong()
        if(hook&&!g.requestSong&&!request&&step<(hook.length>8?3:2)){
          // One bar each of a live cover of the player's own B-side.
          string(43,.117,0,-.07)
          for(let i=0;i<4;i++)string(hook[(4*step+i)%hook.length],.207,i*.375,.054)
          cue('palm0',.079,.95,.375);cue('palm1',.091,.97,1.125)
          hush(1.79)
          break
        }
        if(bridge){
          // A waltz on wet pavements. A warmer boom-chuck at the lawn
          // or a lilting fingerpicked answer from Nell on fair days.
          const lead=(lawn?topLawn:topQuad)[step]
          const waltz=sky.rain>.22||g.light<.42||verse%6===5
          const pair=step%2===0
          const push=(lawn?.024:.017)*(pair?-1:1)
          string(notes[0],waltz?.139:.178,.003,-.137)
          if(waltz){
            string(lead[0],.185,.026,.127)
            string(notes[1],.102,.484+push,-.077)
            string(notes[2],.087,.506+push,-.038)
            if(lead.length>1)string(lead[1],.154,.527+push,.09)
            if(!outro){
              string(notes[2],.093,.974-push,.028)
              string(lead[2]??notes[3],lead.length===3?.144:.086,1.013-push,.11)
            }
          }else if(lawn){
            if(pair)cue('plank1',.091,.84,.016,-.26)
            string(lead[0],.162,.173,.079)
            for(let k=1;k<4;k++)string(notes[k],.094*vary(.09),.348+.016*k,k*.031)
            if(lead.length>1)string(lead[1],.169,.542+push,.124)
            string(notes[1],.127,.738,-.056)
            if(!outro){
              string(lead[2]??notes[3],.163,.931+push,.16)
              if(pair)cue('mute',.087,1.036,1.142)
              else string(notes[2],.105,1.277-push,-.065)
            }
          }else{
            string(lead[0],.191,.016,.137)
            string(notes[2],.115,.216+push,-.038)
            string(notes[1],.114,.367,-.083)
            if(lead.length>1)string(lead[1],.168,.547-push,.172)
            string(notes[0],.116,.745,-.141)
            if(!outro){
              string(notes[2],.088,.912+push)
              string(lead[2]??notes[3],.143,1.097+push,.109)
              if(step%4!==3)string(notes[1],.073,1.295,-.079)
            }
          }
          hush(1.93)
          break
        }
        const lift=lawn?.004:.007
        const j=(bar+floor(bar/16))%4
        string(notes[0],.182,0,-.043)
        if(lawn||j===3){
          string(notes[2],.117,.186)
          for(let k=1;k<5;k++)string(notes[k],.096*vary(.13),.376+(.009+lift)*(k-1))
          string(notes[j===1?0:1],.127,.75)
          if(!outro){
            string(notes[4],.126,.936)
            if(j&1)string(notes[3],.12,1.124)
            string(notes[j===1?2:3],.086,1.312)
          }
        }else{
          for(let k=1;k<5;k++)string(notes[k],.111*vary(.16),(.012+lift)*k)
          string(notes[j===1?4:2],.084,.372)
          string(notes[1],.113,.746)
          if(!outro){
            string(notes[4],.112,.941,.038)
            string(notes[3],.088,1.119,-.023)
          }
        }
        if(request){
          // The folk duo stamps a heel on the boards. Nell's crowd
          // answers the request with a short clap on the back beat.
          cue(lawn?'plank1':'boxdrum',.104,.89,0,-.17)
          if(!outro)cue(lawn?'plank3':take('palm'),.095,.944,.746,.24)
        }
        hush(1.86)
        break
      }
      case 'key0':case 'key1':case 'key2':case 'key3':
      case 'key4':case 'key5':case 'key6':case 'key7':{
        // C4–C5. Match the measured fundamentals of four real piano
        // keys and leave a short, very quiet reflection in the room.
        const k=Number(id[3]),n=scale[k]
        const i=closest(n,piano),hz=440*2**((n-69)/12),speed=hz/keyTuning[i]
        const at=(k-3.5)*.048
        const lift=1-.313*ramp(3,8,fingers.size)
        cue(pianoKeys[i],(.271-.0047*k)*lift,speed,0,at,0,k)
        if(live.size<14&&fingers.size<6)cue(pianoKeys[i],.024,speed,.063,-at)
        hush(2.21)
        break
      }
      case 'plank1':case 'plank2':case 'plank3':case 'plank4':
      case 'ivory1':case 'ivory2':case 'ivory3':case 'ivory4':{
        // Melody notes all sit on the open strings and resonances of G.
        // Same motif on two instruments, so the host and dancer trade solos.
        const n=pitch(id[id.length-1])
        if(id[0]==='i'){
          key(n,.259)
          string(n+12,.076,.014)
        }else{
          string(n,.273)
          cue(take('plank',4),.068,vary(.04))
          key(n+12,.077,.036)
        }
        hush(2.44)
        break
      }
      case 'encore':{
        for(let i=0;i<4;i++){
          string([55,59,62,67][i],.193,i*.183,-.22+i*.145)
          key([67,71,74,79][i],.117,.047+i*.183)
        }
        cue('boxdrum',.119,1,.738)
        hush(2.95)
        break
      }
      case 'strum':case 'pluck':{
        // The same progression is available as a cascade or a full strum.
        const chord=shapes[[2,12,8,11,2,10,9,11][beat++%8]]
        if(id==='strum'){
          for(let i=0;i<5;i++)string(chord[i],.132*vary(.08),i*.021,.045*(i-2))
          string(chord[3],.114,.448)
        }else{
          for(let i=0;i<6;i++)string(chord[[0,1,3,2,4,3][i]],.187,i*.183,.045*(i-2))
        }
        hush(1.68)
        break
      }
      case 'bass':cue('pizz1',.173,.99);hush(1.36);break
      case 'piano':key([62,66,69,71,69,66,64,62][beat++%8],.182);hush(2);break
      case 'drum':cue(beat++%2?'slap':'boxdrum',.186,vary(.021));hush(1.29);break
      case 'summons':{
        hush(6.6)
        cue('leaves5',.133,.782)
        cue('handlink0',.124,1.033,.15,-.262)
        cue('hille',.096,1.183,.2,-.22)
        cue('hillb',.084,1.188,.655,.382)
        break
      }
      case 'jubilee':{
        // The old harbour stroke and the four smaller clocks. Each
        // voice here comes from a recording in the island sound library.
        hush(5.1)
        cue('hillhour',.315,.938)
        cue('hillb',.09,.793,.132,-.118)
        cue('hillhour',.087,.944,.322,.33)
        const tune=detail?.notes?.length===4?detail.notes:detail?.out?[71,69,66,62]:[62,66,69,71]
        for(let j=0;j<4;j++){
           const pitch=440*2**((tune[j]-69)/12)/500.8
           const start=.81+[0,.29,.67,1.168][j]
           cue('hille',.15,pitch,start,[-.364,.25,.362,-.213][j])
           cue('deskbell',.076,pitch*1.033,start+.016)
        }
        if(detail?.out)cue('hillhour',.203,1.027,2.66)
        break
      }
      case 'tower':{
        const hour=floor(g.hour||0)
        const notes=g.profile?.records?.['music.birds']
        // The carillon class plays your little round on the way home.
        if(hour===17&&typeof notes==='string'&&/^[0-3]{4}$/.test(notes)&&new Set(notes).size===4){
          const timing=[.018,.348,.822,1.37]
          for(let j=0;j<4;j++){
            const hz=440*2**(([62,66,69,71][notes[j]]-69)/12)
            cue('hille',.146,hz/500.8,timing[j])
          }
          cue('hillhour',.176,.994,2.19)
        }else if(hour%3===0&&hour>=9&&hour<=21){
          cue('hille',.143,1);cue('hillg',.128,1,.381);cue('hillb',.146,1,.806)
          cue('hillhour',.207,.995,1.66)
        }else cue('hillhour',.172,.994)
        break
      }
      default:return
    }
    if(heard)last.set(id,time)
    else if(retryCue.has(id)&&!delayed.has(id)&&delayed.size<8)delayed.set(id,{x,z,strength,time})
  }

  // A source vanishes completely once its release clears. Entering the
  // same part of the island later begins at a new point in its recording.
  function layer(name,amount,rate=1,pan=0,outside=false,timeConstant=.1,bank=name){
    const t=c.currentTime
    let track=loops.get(name)
    const loud=amount>.0012
    if(!track){
      if(!loud)return
      let b=buffers.get(bank)
      if(!b){
        const item=names.get(bank)
        if(!item)return
        b=steady(bank,item)
      }
      const sound=c.createBufferSource()
      sound.loop=true;sound.buffer=b;sound.playbackRate.value=rate
      const out=outside==='below'?underwater().flow:name==='column'?bus.vent:bank==='showers'?bus.rain:outside?bus.street:bank==='foodhall'?bus.pavement:bus.air
      const spread=stereo(c,pan,out)
      const fader=gain(c,0,spread||out)
      sound.connect(fader)
      sound.onended=()=>{
        sound.disconnect();fader.disconnect();spread?.disconnect()
        if(loops.get(name)?.sound===sound)loops.delete(name)
      }
      const region=regions.get(b)
      if(region){
        sound.loopStart=region.first
        sound.loopEnd=region.last
        sound.start(t,between(region.first,region.last))
      }else sound.start(t,b.duration*random())
      track={name,sound,spread,fader,last:t,level:0,rate,pan}
      loops.set(name,track)
    }
    if(loud)track.last=t
    else if(t-track.last>max(1.15,6*timeConstant)){
      track.sound.stop(t)
      loops.delete(name)
      return
    }
    if(abs(track.level-amount)>.0006||!loud&&track.level!==0){
      track.level=loud?amount:0
      aim(track.fader.gain,track.level,t,timeConstant)
    }
    if(abs(track.rate-rate)>.005){
      track.rate=rate;aim(track.sound.playbackRate,rate,t,.078)
    }
    if(track.spread&&abs(track.pan-pan)>.012){
      track.pan=pan;aim(track.spread.pan,pan,t,.14)
    }
  }
  // The diver hears three different spaces. The island above becomes
  // a distant filtered shadow. Water travels past the helmet. A camera,
  // air pockets and anything touched occupy the clear space inside it.
  // Only the first dive needs the second signal path.
  function underwater(){
    if(bus.water)return bus.water
    const helmet=filter(c,4540,bus.scene),flow=filter(c,426,helmet)
    const distant=gain(c,0,bus.scene),hull=filter(c,1120,distant),song=gain(c,0,helmet)
    helmet.Q.value=-2.83
    hull.Q.value=-4.4
    return bus.water={helmet,flow,distant,hull,song,connected:false}
  }
  function submerge(p,dt){
    const deep=p!==airPlayer&&g.deep
    const wet=clamp(deep?.wet||0)
    if(!wet&&!deep?.active&&!dive.since)return
    const now=c.currentTime,down=underwater()
    if(!wet&&!deep?.active&&!dive.wet&&now-dive.since>2.2){
      if(down.connected){
        try{bus.air.disconnect(down.hull);down.connected=false}catch{}
      }
      dive.since=0;dive.depth=0;dive.stroke=0;dive.quiet=0;dive.fish=null
      return
    }
    if(deep?.active||wet){
      if(!down.connected){bus.air.connect(down.hull);down.connected=true}
      dive.since=now+.01
      if(!buffers.has('current'))requestLayer('current')
    }
    if(!deep?.active)dive.answered=false
    const letter=dive.letter
    if(letter){
      if(!deep?.active||wet<.36||!vol.music||near(p.x,p.z,letter)>29||
         letter.n===letter.notes.length&&now>letter.at+1.4){
        aim(down.song.gain,0,now,.14)
        dive.letter=null
      }else{
        aim(down.song.gain,vol.music*wet,now,.084)
        if(letter.n<letter.notes.length&&now+.137>=letter.at){
          const accent=letter.n%3===0,note=letter.notes[letter.n++]
          if(note)play('postmark',letter.x,letter.z,accent?1:.83,
            {note,accent,delay:max(0,letter.at-now)})
          letter.at=max(now+.12,letter.at+.405)
        }
      }
    }
    const depth=max(0,deep?.depth||0)
    const deepBlue=ramp(.25,12,depth)
    const effort=clamp((abs(p.speed||0)-.32)/3.95)
    const climb=clamp((dive.depth-depth)/max(.04,dt)*.26,-1,1)
    const time=g.time||now
    const pressure=.4+.6*deepBlue
    const flow=.818+.096*sin(time*.527)+.064*cos(time*.227)+.053*sin(time*1.04)
    const swell=wet*flow
    const bearing=.317*sin(.297*time)+.12*sin(.884*time)
    aim(bus.dry.gain,(1-wet)**1.53,now,.051)
    aim(down.distant.gain,wet*(.52-.312*deepBlue),now,.076)
    aim(down.hull.frequency,1830-819*wet-594*deepBlue,now,.148)
    aim(down.helmet.frequency,5550-1840*pressure,now,.164)
    aim(down.flow.frequency,494-238*deepBlue+293*effort,now,.19)
    // Two independent stretches of the lake recording. Different starting
    // points, currents and wave periods let them slip past one another.
    layer('throughGlass',swell*(.137+.045*pressure),.571-.14*deepBlue+.027*sin(time*.418),bearing,'below',.17,'superior')
    layer('throughFins',wet*(.043+.143*effort+.048*abs(climb)),.279+.36*effort+.052*climb,-.7*bearing+.12,'below',.145,'superior')
    if(wet>.31&&deep?.active){
      dive.quiet=max(0,dive.quiet-dt)
      const fish=deep.shoal?.nearest
      if(!fish)dive.fish=null
      else if(!dive.quiet&&fish!==dive.fish){
        const gap=hypot(p.x-fish.x,(p.y||0)+1.07-fish.y,p.z-fish.z)
        const reach=fish.kind==='sturgeon'?5.48:fish.length>.75?3.89:2.74
        if(gap<reach){
          play('passingSchool',fish.x,fish.z,.68+.32*ramp(reach,.52,gap),fish)
          dive.quiet=between(2.72,4.16)
          dive.fish=fish
        }
      }
      const cycle=floor((p.stride||0)/PI)
      dive.bubble-=dt*(.356+.82*effort+.41*max(0,climb))
      if(dive.stroke!==cycle&&effort>.16){
        dive.port=cycle%2?-1:1
        play('diveStroke',undefined,undefined,wet*(.31+.68*effort))
      }
      dive.stroke=cycle
      if(dive.bubble<=0){
        play('diveFoam',undefined,undefined,wet*(.52+.31*effort+.15*max(0,climb)))
        dive.bubble=between(1.73,3.94)
      }
    }
    dive.wet=wet;dive.depth=depth
  }
  function wings(p,dt){
    // The noise floor lifts on both speed and thermal strength. The
    // material flicks toward the loaded wing in a bank.
    const q=g.glider
    const active=p!==airPlayer&&!!(q?.active||p.gliding)
    // Falling from a height: a rush of air that swells as you drop.
    // Starts past the speed of any ordinary jump, so only real drops whoosh.
    const falling=p!==airPlayer&&!active&&!g.menu&&p.grounded===false&&p.mode!=='swim'&&!g.loonlight?.riding&&!g.orbit?.riding?
      clamp((-(p.vy||0)-9)/9):0
    layer('fallRush',.34*falling**1.5,.88+.3*falling,0,true,falling>0?.3:.09,'headwind')
    const wing=active?clamp(q?.phase??1):0
    const lift=active?clamp(q?.lift||0):0
    const bend=active?clamp((p.turn||0)*.33+(p.glideRoll||p.lean||0)*.72,-1,1):0
    glider.sail+=(wing-glider.sail)*(1-exp(-dt*8.5))
    glider.side+=(bend-glider.side)*(1-exp(-dt*4.3))
    glider.lift+=(lift-glider.lift)*(1-exp(-dt*4.2))
    glider.rise=active?max(0,q?.height||0):(g.loonlight?.riding||g.orbit?.riding)?
      max(0,(p.y||0)-(g.world?.height?.(p.x,p.z)||0)):0
    // The lift whistles like air moving through a crack in a window.
    // Resonate a narrow band of recorded wind and aim it at the column.
    const site=q?.ventSite
    const close=!active&&!g.loonlight?.riding&&!g.orbit?.riding&&!inside&&p!==airPlayer&&!g.menu&&Number.isFinite(site?.x)&&
      Number.isFinite(site?.z)?clamp(q.vent||0):0
    if(close>.008){
      const dx=site.x-p.x,dz=site.z-p.z,d=hypot(dx,dz)
      const yaw=g.view?.yaw||0
      const pan=.833*(cos(yaw)*dx+sin(yaw)*dz)/max(2.4,d)
      const phase=c.currentTime
      const flutter=.19*sin(.91*phase)+.124*sin(1.716*phase-.32)+.086*cos(.613*phase)
      const centre=574+272*close+103*flutter+61*sky.gust
      const rush=.485*close**.87*(.901+flutter+.142*sky.wind)
      aim(bus.vent.frequency,centre,phase,.247)
      layer('column',rush,.845+.054*close+.044*flutter,pan,true,.28,'headwind')
    }else layer('column',0,1,0,true,.28,'headwind')
    if(active&&wing>.62){
      glider.flutterAt-=dt*(.81+lift+abs(bend)*.61+.53*sky.gust)
      if(glider.flutterAt<=0){
        const side=abs(bend)>.28?Math.sign(bend):random()>.5?-1:1
        const from={level:1,pan:side*between(.33,.69),d:1,delay:0}
        shot(take('wings'),.082+.028*lift,between(.717,1.116),from)
        shot(take('stride'),.061,between(.75,1.23),from,.082)
        glider.flutterAt=between(1.46,4.58)
      }
    }else glider.flutterAt=1.81
  }
  // Separate washes peel around the two sides of the canoe, rather
  // than pitching up the waves on the beach. Both remain behind the
  // paddler if they turn their head to see who is catching up.
  function sailing(p,dt){
    const on=p.mode==='canoe'
    if(!on&&!sailboat.trailing)return
    const v=on?max(0,p.speed||0):0
    const rig=on?clamp(p.sail||0):0
    const load=rig*clamp(p.sheet||0)
    const speed=ramp(2,14.6,v), moving=ramp(1.42,5,v)
    const yaw=(p.yaw||0)-(g.view?.yaw||0)
    const t=c.currentTime
    const rush=(.034*moving+.154*speed**.94)*(.918+.082*sin(2.41*t)+.061*sin(3.73*t))
    const behind=-.373*sin(yaw)
    const side=.563*cos(yaw)
    layer('wakePort',rush*(1-.172*sin(t*1.36)),1.012+speed*.714,behind-side,true,.157,'superior')
    layer('wakeStarboard',rush*(1+.141*sin(t*1.36)),1.092+speed*.763,behind+side,true,.137,'superior')
    if(!on){
      sailboat.snap=.917;sailboat.spray=.68
      sailboat.trailing=loops.has('wakePort')||loops.has('wakeStarboard')
      return
    }
    sailboat.trailing=true
    if(rig>.54){
      sailboat.snap-=dt*(.823+1.12*(1-load)+.638*sky.gust)
      if(sailboat.snap<=0){
        // Real cloth follows the leeward side. It flaps more when
        // the sheet loses tension, so the sail can be steered by ear.
        const pan=clamp(.184*sin(yaw)+.43*cos(yaw+sin(t)*.39),-.88,.88)
        const from={d:1.2,pan,level:rig,delay:0}
        shot(take('stride'),.132-.047*load,between(.706,.99),from)
        shot(take('wings'),.105-.052*load,between(.801,1.387),from,.084)
        if(random()>.73)shot('tieoff',.098,.83*vary(.114),from,.189)
        sailboat.snap=between(1.13,3.37)
      }
    }
    if(v>5){
      sailboat.spray-=dt*(.486+.923*speed)
      if(sailboat.spray<=0){
        const pan=behind+side*(random()>.5?1:-1)
        const from={d:1.6,level:.38+speed*.62,pan,delay:0}
        shot(take('wade'),.125,between(1.11,1.53),from)
        shot(take('swim'),.098,between(.916,1.381),from,.138)
        sailboat.spray=between(.873,2.56)
      }
    }
  }
  function turnYear(dt){
    // The visual year normally changes slowly. A nap or winding the
    // clock can move it several months while one foot is still in the air.
    const change=dt>0?1-exp(-dt/.67):1
    sky.winter=mix(sky.winter,clamp(g.season?.winter||0),change)
    sky.spring=mix(sky.spring,clamp(g.season?.spring||0),change)
    sky.summer=mix(sky.summer,clamp(g.season?.summer||0),change)
    sky.autumn=clamp(1-sky.winter-sky.spring-sky.summer)
  }
  function weather(p,dt){
    const w=g.weather
    const glide=(a,b,s)=>a+(b-a)*(1-exp(-dt/s))
    turnYear(dt)
    sky.flakes=glide(sky.flakes,clamp(w?.snow||0),.637)
    const wet=clamp(w?.rain||0),push=clamp(w?.gust||0)
    const damp=max(wet,clamp(w?.damp||0))
    if(damp>.006)requestLayer('showers')
    sky.rain=glide(sky.rain,wet,.69)
    sky.wind=glide(sky.wind,clamp(w?.wind??.2),1.41)
    sky.gust=glide(sky.gust,push,.293)
    sky.shelter=glide(sky.shelter,sky.above,.264)
    sky.damp=glide(sky.damp,damp,sky.damp<damp?1.6:15.7)
    const t=c.currentTime
    const arch=sky.shelter,open=1-.58*arch
    const yaw=hearing(p)
    const side=cos(yaw-.57+sin(.093*t)*.38)
    sky.breeze=side*(.13+open*sky.gust*.19)
    const level=sky.rain**.73*(inside?.28:1)*open
    const spread=sky.breeze*(.64+.28*sky.wind)
    // The two banks use independently offset stretches of the same
    // rain recording. Each moves at a slightly different speed.
    layer('eastRain',level*.117,1.073+.039*sky.gust,.59+spread,true,.431,'showers')
    layer('westRain',level*.124,.88+.031*sky.wind,-.63+spread,true,.438,'showers')
    if(level>.005)aim(bus.rain.frequency,inside?2710:8750-4200*arch,t,.24)
    sky.dropAt-=dt
    if(sky.dropAt<=0&&sky.film.length&&sky.rain>.063&&p!==airPlayer){
      const sash=inside?.id==='finch'&&g.homeRecords?.inRoom
      // Rain on the tall north window, with a few drops on the sill.
      const lateral=sash?-.62*sin(yaw)+between(-.269,.269):(random()<.5?-1:1)*between(.26,.79)
      const level=sky.rain**.76*(sash?p.windowSeat?.063:.041:inside?.026:.057+.061*arch)
      const drop=sky.film[floor(random()*sky.film.length)]
      shot(drop,level,vary(.171),{d:1.5,pan:lateral,level:1,delay:0})
      sky.dropAt=between(.24,1.49)*(sash?1.36:inside?2.35:1.44-.71*arch)
    }
  }
  function bicycle(p,seconds){
    const v=abs(p.speed||0)
    const riding=p.mode==='bike', wheels=riding&&p.grounded
    const traction=wheels?ramp(.08,3.8,v):0
    const coast=ramp(0,11,v),rush=ramp(2,19,v)
    const legs=ramp(.54,5.76,p.cadence||0)
    const slip=clamp((p.braking||0)+ramp(.13,.53,abs(p.slip||0))*.52)
    const rough=['grass','sand','dirt'].includes(p.surface)
    const soft=rough?powder(p.surface):0
    const bridge=p.surface==='wood'
    const flying=p===airPlayer?ramp(0,31,p.rise):0
    const blast=inside?0:sky.gust*(1-.7*sky.shelter)
    const lift=glider.lift,wing=glider.sail
    const height=ramp(0,37,glider.rise)
    const openSpeed=ramp(1.3,19,v)
    const wind=(riding?.142:.062)*rush**1.28+.048*blast+.076*flying
    const soaring=wing*(.047+.081*openSpeed+.037*height)
    layer('headwind',wind+soaring,.75+.71*rush+.126*blast+.24*flying+.11*lift,
      sky.breeze*.57-.22*glider.side,true,wing>.06?.263:.19)
    layer('updraft',wing*(.032+.058*lift+.031*openSpeed),.639+.225*openSpeed+.147*lift,
      .226*glider.side+.27*sky.breeze,true,.241,'maples')
    layer('spray',inside?0:traction*coast*sky.damp*.049,.822+.93*coast,.153,true,.19,'showers')
    layer('fronttyre',traction*(.041+.083*coast)*(rough?.75-.153*soft:1),.49+.94*coast,.055,false,.048)
    layer('rollers',traction*(.094+.026*coast)*legs,.53+.079*(p.cadence||0),.151,false,.057)
    layer('pawl',(wheels?traction:0)*(1-.93*legs)*(.081+.054*coast),.43+.96*coast,-.181,false,.052)
    layer('pad',traction*slip*.156,.79+.48*coast,-.135,false,.044)
    layer('chatter',traction*(rough?.071-.024*soft:0)*(.52+coast),(.53+.57*coast)*(1-.224*soft),.037,false,.085)
    if(wheels){
      if(legs>.69&&!pedalling&&v>1.24)play('shift',p.x,p.z,.89)
      if(legs<.21&&pedalling&&v>3.4)play('release',p.x,p.z,.61)
      if(legs>.69)pedalling=true
      if(legs<.21)pedalling=false
      if(slip>.67&&v>1.85)brakeState=1
      if(brakeState&&(slip<.1||v<.72)){
        play('brake',p.x,p.z,.56)
        brakeState=0
      }
      if(bridge){
        woodRun+=v*seconds
        if(!wasPlank||woodRun>4.3){
          play('plank',p.x,p.z,wasPlank?.52:.86)
          woodRun=0
        }
      }else woodRun=0
      wasPlank=bridge
    }else{
      wasPlank=false;pedalling=false;brakeState=0
    }
  }

  function neighbourhood(p){
    const t=c.currentTime,h=g.hour??14
    const yaw=hearing(p)
    const right=(x,z)=>(cos(yaw)*(x-p.x)+sin(yaw)*(z-p.z))/max(3.4,hypot(x-p.x,z-p.z))
    visitorHeat=0;visitorPan=0;chatterRate=1
    if(inside){
      const pub=inside.kind==='pub'
      visitorHeat=inside.id==='market'?1.12:eatery.has(inside.kind)?1:inside.kind==='sports'?.54:
        inside.kind==='library'?.047:inside.kind==='dorm'?.28:.133
      chatterRate=pub?.931:inside.id==='market'?1.037:.991
      visitorPan=.176*right(inside.x??p.x,inside.z??p.z)
      return
    }
    if(p===airPlayer||glider.rise>2.5)return
    const active=!g.menu&&!g.activity&&!m.racing&&!line&&t>m.duckUntil+.26&&t>lastStreet+6.8&&
      t>(last.get('hello')??-4)+2.1&&t>(last.get('level')??-6)+3.1
    let closest=15.5,candidate
    for(const b of g.world?.buildings||[]){
      const publicRoom=eatery.has(b.kind)||b.id==='market'
      if(!publicRoom&&!(active&&foley[b.id]))continue
      const dx=b.x-p.x,dz=b.z-p.z
      const horizon=23+max(b.w||0,b.d||0)*.5
      if(abs(dx)>horizon||abs(dz)>horizon)continue
      for(const q of b.portals?.length?b.portals:[b]){
        const d=hypot(p.x-q.x,p.z-q.z)
        if(d>23)continue
        // Aperture seen from its own side of the street. The current
        // hall can be heard around a corner, but softly and without a cue.
        const face=q===b?1:(sin(q.yaw)*(p.x-q.x)-cos(q.yaw)*(p.z-q.z))/max(.18,d)
        if(publicRoom){
          const heat=.758*ramp(21,1,d)*(.233+.767*clamp(face*1.34+.14))
          if(heat>visitorHeat){
            visitorHeat=heat;visitorPan=.65*right(q.x,q.z)
            chatterRate=b.kind==='pub'?.912:1.018
          }
        }
        if(!active||d<2.16||d>=closest||face<.12||!foley[b.id])continue
        const nocturnal=b.kind==='pub'||b.id==='fm'||b.id==='owl'||b.id==='dive'
        if((h<6||h>22.7)&&!nocturnal)continue
        if(t-(doorHistory.get(b.id)??-1e3)<74)continue
        const x=q.x-.477*sin(q.yaw||0),z=q.z+.477*cos(q.yaw||0)
        candidate={id:b.id,noise:foley[b.id][0],x,z}
        closest=d
      }
    }
    const quad=hypot(p.x,p.z)
    if(quad<39){
      const heat=.34*ramp(39,9,quad)
      if(heat>visitorHeat){
        visitorHeat=heat;visitorPan=.39*right(-9,6)
      }
    }
    if(!active)return
    if(h>7&&h<21&&sky.rain<.81)for(const q of g.world?.spots||[]){
      if(!sporting[q.id]||t-(doorHistory.get(q.id)??-1e3)<58)continue
      const d=near(q.x,q.z,p)
      if(d<3||d>closest)continue
      candidate={id:q.id,noise:sporting[q.id],x:q.x,z:q.z}
      closest=d
    }
    if(!candidate)return
    const {id,noise,x,z}=candidate
    const pos=location(noise,x,z,p)
    if(!pos||pos.muffled||pos.level<.17)return
    // The Pollinator House changes to beeswax lanterns as the beds sleep.
    const heat=noise==='bee'||id==='garden'?ramp(.48,.22,sky.winter):1
    if(heat<=.01)return
    play(noise,x,z,.763*heat)
    lastStreet=t;doorHistory.set(id,t)
  }
  function roomNoise(){
    if(!inside||g.homeRecords?.inRoom||g.activity?.exclusive||m.duckUntil>c.currentTime||m.racing)return
    const site=inside.id,k=inside.kind
    const family=foley[site]
    const sound=family?family[foyerTurn++%family.length]:
      k==='library'||k==='dorm'?'page':k==='pub'||k==='house'?'fire':k==='boathouse'?'rope':null
    if(!sound||c.currentTime-(last.get(sound)??-9)<3.85)return
    const places=inside.stations?.filter(s=>s.target&&s.kind!=='seat')
    const spot=places?.[floor(random()*places.length)]?.target||inside
    const volume=k==='library'?.418:.542
    play(sound,spot.x,spot.z,sound==='bee'?volume*ramp(.48,.22,sky.winter):volume)
  }
  function place(p){
    const w=g.world
    if(!pipe&&names.has('steamjet')&&names.has('referee')){
      const works=w?.byId?.get?.('works')
      if(works&&near(works.x,works.z,p)<57){
        warm(['steamjet','referee'])
        upcoming.add('organWhistle')
        schedule()
      }
    }
    const airborne=p===airPlayer||p.airborneRoof||p.gliding||g.loonlight?.riding||g.orbit?.riding||glider.rise>2.5
    const room=airborne?null:(w?.insidePlayer?w.insidePlayer(p):w?.indoor?.(p.x,p.z))||null
    sky.above=airborne?0:clamp(g.grove?.cover?.(p.x,p.z)||0)
    if(room!==inside){
      if(room&&roomAge>.3&&(room.kind==='shop'||room.kind==='cafe'||room.kind==='bakery')){
        g.bellTap={x:p.x,z:p.z,time:g.time}
        const tilt=.921+.149*(.5+.5*sin(.73*(room.x||0)+.93*(room.z||0)))
        play('door',p.x,p.z,.74,{kind:room.kind,tilt})
      }
      roomAge=0;inside=room;workAt=between(1.2,3.4)
    }
    // Soft furnishings and paper take the top off the room reflections.
    // Through the open doorway an approaching breeze arrives first.
    const t=c.currentTime,kind=inside?.kind
    const stone=resonant.has(kind)||inside?.id==='chapel'
    const hushed=quietRooms.has(kind)||inside?.id==='fm'
    let open=0
    if(inside?.portals)for(const q of inside.portals)open=max(open,ramp(5.1,.0,near(q.x,q.z,p))**1.5)
    const reverb=stone?.513:hushed?.206:kind==='pub'?.267:.338
    aim(bus.room.gain,inside?reverb*(1-.22*open):.075,t,.17)
    aim(bus.wall.frequency,stone?5610:hushed?1940:kind==='cafe'?4190:2850,t,.13)
    aim(bus.street.frequency,inside?(hushed?820:1280)+8250*open:13400,t,.13)
    const nextShore=w?.shore?.(p.x,p.z)
    shore=Number.isFinite(nextShore)?nextShore:255
    // The slope of the signed distance field points back toward land.
    // Stand with the dock on your right, and the waves move there too.
    shorePan=0
    if(abs(shore)<93&&w?.shore){
      const yaw=hearing(p)
      const dx=w.shore(p.x-2,p.z)-w.shore(p.x+2,p.z)
      const dz=w.shore(p.x,p.z-2)-w.shore(p.x,p.z+2)
      const k=(cos(yaw)*dx+sin(yaw)*dz)/max(hypot(dx,dz),.1)
      shorePan=Number.isFinite(k)?.43*k*ramp(0,4,shore):0
    }
    if(shore<136||p.mode==='swim'||p.mode==='canoe')requestLayer('superior')
    neighbourhood(p)
    if(!clock)clock=w?.buildings?.find(b=>b.id==='bell')||{x:0,z:-38}
    const hour=floor(g.hour??13)
    if(hour!==lastHour&&names.has('hillhour')){
      if(lastHour===undefined){
        if(!entry.started&&near(p.x,p.z,clock)<91&&hour>=7&&hour<=21)play('tower',clock.x,clock.z,.72)
      }else if(!(p.windowSeat&&g.activity?.winding)&&hour===(lastHour+1)%24&&hour>=7&&hour<=21)play('tower',clock.x,clock.z,.93)
      lastHour=hour
    }
  }
  function arrival(p,t){
    if(!entry.started||entry.hinted||g.menu)return
    if(entry.landed<0)entry.landed=t
    if(t-entry.landed<.272)return
    entry.hinted=true
    if(!entry.fresh||p.mode!=='foot'||g.activity)return
    const rack=g.loan||g.world?.spots?.find(q=>q.id==='first')
    if(rack&&!rack.hidden&&near(rack.x,rack.z,p)<5.4)play('rack',rack.x,rack.z,.842)
  }
  function atHome(p,dt){
    const a=bedside
    if(inside?.id!=='finch'||!g.homeRecords?.inRoom){
      a.active=false
      return
    }
    if(!a.active){
      a.active=true;a.alarm=false
      a.page=between(13,16)
      a.boards=between(8.4,23.2)
    }
    const x=inside.x,z=inside.z
    if(!m.show&&!m.deck&&!g.activity&&abs(p.speed||0)<.27){
      a.boards-=dt
      if(a.boards<=0){
        play('oldFloors',x+14,z-4,.81)
        a.boards=between(27,49)
      }
    }
    const sleeping=p.windowSeat&&g.activity?.winding
    if(!sleeping){
      a.alarm=false
      if(p.windowSeat&&p.gesture==='read'){
        a.page-=dt
        if(a.page<=0){
          play('reading',x+10.79,z-7.15)
          a.page=between(11.37,24.9)
        }
      }else a.page=13.07
      return
    }
    if(!a.alarm){
      a.alarm=true;a.awake=false;a.tick=.418;a.beats=0
    }
    if(a.awake)return
    if(p.stretch>.03){
      a.awake=true
      play('quilting',x+10.824,z-7.437)
      if(g.hour>6.48&&g.hour<8&&sky.rain<.71)play('bird',x+11.736,z-9.07,.737)
    }else if(p.nap>.16){
      // The hands accelerate during a nap. The tiny escapement settles
      // again before the twin bells go off. No ticking loop while awake.
      a.tick-=dt
      if(a.tick<=0){
        play('alarmSpring',x+9.07,z-7.66,.874,a.beats++%2)
        a.tick+=.684-.246*p.nap
      }
    }
  }
  function outsideLife(p,dt){
    if(bedside.active||g.homeRecords?.inRoom)atHome(p,dt)
    const day=Number.isFinite(g.light)?clamp(g.light):1
    const night=1-day
    const h=g.hour??14
    const twilight=ramp(0,.65,day)*ramp(1,.57,day)
    const water=p.mode==='swim'||p.mode==='canoe'
    const ground=1-.85*ramp(1.5,31,glider.rise)
    const shoreWeight=water?1:ramp(83,0,shore)**1.78*ground
    if(p.mode==='swim'&&g.deep){
      if(!buffers.has('current'))requestLayer('current')
      if(!dive.warm){dive.warm=true;warm(diveCues)}
    }
    const inland=1-shoreWeight
    const arbour=p.surface==='grass'||p.surface==='dirt'
    const exposed=ramp(6,46,p.y||0)
    const time=g.time||c.currentTime
    const air=(inside?.27:1)*(.88+.093*cos(time*.337)+.064*sin(time*.779))
    const hospitable=eatery.has(inside?.kind)
    const dinner=h>=16&&h<=22?1.28:1
    const hearth=inside&&(inside.kind==='pub'||inside.kind==='house'||inside.id==='summit'||inside.id==='bush')
    const {winter,spring,summer,autumn}=sky
    const dawn=spring*ramp(4.8,6.18,h)*ramp(10.42,7.29,h)
    const insects=ramp(.91,.12,winter)
    if(day>.1&&insects>.01)requestLayer('grove')
    if(night>.13&&insects>.01)requestLayer('night')
    const tree=sky.shelter,wind=sky.wind,gust=sky.gust
    const canopy=.049+(arbour?.019:0)+tree*.038+.052*wind+.067*gust
    // Snow absorbs the close rustle in the woods. Across an open point
    // there's still a low wash off Superior, strongest on the lake side.
    const bare=1-.481*winter-.132*spring
    layer('maples',air*(canopy+.073*exposed)*(1-.21*sky.rain)*bare,
      .949+.037*sin(time*.23)+.062*wind+.09*gust-.163*winter,sky.breeze,true,.37)
    layer('superior',air*shoreWeight*((p.mode==='swim'?.189:.164)+wind*.053)*(1-.147*winter),
      .966+.036*sin(time*.117)+.051*wind-.071*winter,shorePan,true,.31)
    const reach=inside||water||p===airPlayer?0:ground*ramp(82,3,shore)*(1-.821*tree)
    layer('windward',winter*reach*(.026+.057*wind+.024*gust+.018*sky.flakes),
      .628+.093*wind+.152*gust,shorePan+.47*sky.breeze,true,.53,'headwind')
    const dawnPatch=ramp(.36,.91,.5+.22*sin(time*.103)+.28*cos(time*.227))
    // The field recording contains crickets. Leave room for individual
    // chickadees in bare branches and the first early chorus in spring.
    const field=insects*(1-.391*spring+.327*summer*twilight)
    layer('grove',air*(.033+.079*twilight+.015*tree)*day*inland*(arbour?1:.61)
      *(.16+.84*dawnPatch)*(1-.82*sky.rain)*field,.988,arbour?-.23:.24,true,.46)
    layer('night',air*.062*night*(.87+.19*inland)*(1-.67*sky.rain)
      *insects*(1-.34*spring+.123*summer),.947,.188,true,.47)
    const late=inside?.kind==='pub'&&h>18?.67:hospitable&&h>18?.31:0
    const crowd=.086*ground*visitorHeat*dinner*min(1.22,.31+.69*day+late)
    layer('foodhall',crowd*(.937+.074*sin(time*.36)),chatterRate,visitorPan-.139,false,.239)
    layer('company',crowd*(.51+.098*cos(time*.41)),.876*chatterRate,visitorPan+.263,false,.308,'foodhall')
    layer('embers',hearth?.114:0,.927,-.17,false,.22)
    birdAt-=dt
    workAt-=dt
    if(!inside)loonAt-=dt
    function voiceAt(id,level,d,detail){
      const theta=between(-PI,PI)
      play(id,p.x+sin(theta)*d,p.z-cos(theta)*d,level,detail)
    }
    if(!inside&&birdAt<=0&&glider.rise<22){
      const chance=random()
      const migration=autumn+spring+.24*summer
      if(day<.19){
        if(chance<.28)voiceAt('owl',.83,18)
        else if(chance<.59-.136*winter)voiceAt('rustle',.57-.287*winter,8.2)
      }else if(shoreWeight>.46){
        const open=1-.643*winter
        if(chance<open)voiceAt(chance<.25*insects?'heron':chance<.43*insects?'duck':'gull',.86-.183*winter,between(12,19))
      }else if(chance<.13*migration)voiceAt('geese',.73,49)
      else if(chance<.58+.197*dawn-.197*winter)
        voiceAt('bird',.79+.124*dawn-.09*winter,between(12,19),{woods:(.43+.29*dawn)*insects})
      else if(chance<.75-.213*winter)voiceAt('rustle',.63-.293*winter,8.1)
      else if(chance<.86)voiceAt('wings',.57,8.9)
      birdAt=between(5.7,13.7)*(1+sky.rain+.464*winter-.316*dawn)
    }
    if(shore<96&&loonAt<=0&&!inside){
      // The nesting pairs leave these coves as winter arrives. Only
      // the distant bed follows them. A student calling, a live reply
      // and the great paper bird always get their own voice.
      const pairs=ramp(.92,.39,max(winter,g.season?.winter||0))
      if(pairs>.01&&c.currentTime-(last.get('loon')??-12)>7)
        voiceAt('loon',.93*pairs,between(37,61))
      loonAt=between(54,105)
    }
    if(workAt<=0&&glider.rise<2.8){
      if(inside)roomNoise()
      else if(p.surface==='wood'&&shore<29)voiceAt('pier',.48,7)
      workAt=between(5.1,11.8)
    }
  }

  // Keep one full song in decoded memory. Changes in pace and surroundings
  // ride the mix. The end of a performance leaves room for the island itself.
  // Automatic listening joins the station already on the air. The
  // entrances sit just before phrases in the two actual recordings.
  // A deliberate needle drop in a booth still plays from the top.
  const cuePoints={
    sunset:[0,28.53,13.82,48.87,6.42,36.11,21.27,42.24,10.13],
    travel:[0,18.9,8.95,32.85,13.77,27.94,4.31,23.69,36.56]
  }
  const needle=g.profile?.notes?(g.profile.notes.needles??={}):{}
  function chooseCue(name,length){
    if(m.manual)return 0
    const options=cuePoints[name]
    const previous=Number(needle[name])
    const i=Number.isSafeInteger(previous)&&previous>=0?(previous+1)%options.length:0
    needle[name]=i
    return min(options[i],max(0,length-(m.racing?74:41)))
  }
  async function startSong(name){
    if(m.load||m.playing||!c||!audible())return
    const ctx=c,file=name+'.mp3'
    const token=m.load={}
    try{
      const data=await bytes(file)
      if(!data||ctx!==c||dead||m.load!==token)return
      let track
      const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
      if(Offline&&ctx.sampleRate>32000){
        try{track=await mp3(new Offline(2,1,32000),data)}catch{}
      }
      if(!track&&ctx===c)track=await mp3(ctx,data)
      if(!track||ctx!==c||dead||token!==m.load)return
      const source=c.createBufferSource()
      source.buffer=track
      source.connect(bus.musicTone)
      m.start=ctx.currentTime+.067
      m.cue=chooseCue(name,track.duration)
      m.playing=source
      source.onended=()=>{
        source.disconnect()
        if(source!==m.playing||c!==ctx)return
        // A side can finish while the desk clock is paused in the map or a
        // background tab. Let the cabinet lift the needle on its next ticks.
        if(m.deck?.kind==='song'&&m.deck.id===name)m.deck.age=m.deck.duration
        m.playing=null;m.manual=false
        const riding=g.player?.mode==='bike'
        m.records++;m.finished=ctx.currentTime
        // Let the campus have the space between sides. After each pair
        // there is a longer walk with just water, birds and street music.
        const intermission=m.records%2===0
        const gap=m.records===1?between(27,39):m.records===2?between(77,117):
          intermission?between(158,243):between(87,152)
        m.nextAt=ctx.currentTime+gap*(riding?.759:1)
        m.name=name===keyset[0]?keyset[1]:keyset[0]
      }
      source.start(m.start,m.cue)
    }catch{
      bins.delete(file)
      wait.set(file,Date.now()+22000)
    }finally{
      if(m.load===token){
        m.load=false
        if(!m.playing&&c===ctx){
          // Never let a failed file play the wrong music under this sleeve.
          // The cabinet can tune the campus receiver from local samples.
          if(m.deck?.kind==='song'&&m.deck.id===name){
            m.manual=false
            m.deck.unavailable=true
          }
          m.name=name===keyset[0]?keyset[1]:keyset[0]
          m.nextAt=ctx.currentTime+4
        }
      }
    }
  }
  function lantern(p,dt){
    const q=g.loonlight
    const t=c.currentTime
    const riding=!!q?.riding
    const underway=!!q?.active&&!g.menu
    const free=q?.phase==='free'
    const age=!underway?0:free?(flight.phase==='free'?flight.age+dt:q.age||0):q.age||0
    const d=underway?hypot(q.x-p.x,q.z-p.z,q.y-p.y):1e3
    const allowed=underway&&vol.music>0&&(!g.activity||riding)
    const watch=!inside&&!m.manual&&d<128
    // A recalled lantern is still flying back to its berth at age 0.
    // A passing player shouldn't hear the downbeat until it takes off.
    const returning=!riding&&q?.phase==='approach'&&age<=0
    const sounding=allowed&&!returning&&(riding||watch)&&age<60
    flight.riding=riding
    flight.age=age
    flight.phase=underway?q.phase:'asleep'
    flight.beside=sounding?riding?1:.747*ramp(123,21,d):0
    if(sounding){
      if(!flight.playing)flight.bar=-1
      flight.playing=true
      const amplitude=riding?.924:.718
      aim(bus.parade.gain,amplitude*vol.music,t,.158)
      if(q.phase!=='boarding'){
        // Submit just one quarter at a time, a little ahead of its visual
        // beat. No stale sequence carries on after the rider glides away.
        const i=min(79,floor((age+.182)/.75))
        if(i!==flight.bar){
          flight.bar=i;flight.offset=max(0,i*.75-age)
          play('skyScore',q.x,q.z,1)
        }
      }else flight.bar=-1
      // Two quarters of the lantern score equal a bar on
      // the six-pad desk. Play back four bars of the student's actual
      // pressing as the lantern passes the quad and its gramophone.
      const slot=floor((age+.113-21)*4)
      if(riding&&slot>=0&&slot<24&&slot!==flight.ink){
        flight.ink=slot
        const chart=g.broadcast?.cuts?.current?.()
        if(chart)play('cutBeat',undefined,undefined,.672,{chart,index:slot,
          delay:max(0,21+slot*.25-age),parade:true})
      }else if(!riding||slot<0||slot>=24)flight.ink=-1
    }else if(flight.playing){
      aim(bus.parade.gain,0,t,vol.music>0?.283:.042)
      flight.playing=false;flight.bar=-1
    }
    if(q?.finale>.85&&flight.glitter<.85&&underway&&riding&&free)play('loonSpark')
    flight.glitter=q?.finale||0
  }
  function interludes(p,dt,venue){
    const t=c.currentTime
    const awake=!inside&&!venue&&!g.activity&&!g.menu&&!g.cinema&&!g.race?.active&&
      !g.ocular&&!g.northActive&&!g.belfryActive&&vol.music>0
    const free=awake&&!flight.playing&&t>m.duckUntil&&!m.manual&&live.size<21
    const day=g.day??1
    const gaze=g.north?.sky?.aurora===true&&p.z<-180&&cos(g.view?.yaw||0)>.73&&
      (g.view?.pitch||0)>.031&&abs(p.speed||0)<2
    piece.looking=gaze&&free?piece.looking+dt:0
    const green=piece.looking>1.41&&piece.night!==day
    const rain=sky.rain>.126,water=shore<39||p.mode==='canoe'
    const coast=water||p.y>44||p.mode==='seat'||rain
    const space=!m.playing&&!m.load&&m.records>1&&
      piece.landscape!==m.records&&t>(m.finished??t)+16&&m.nextAt-t>21
    if(!piece.line&&free&&t-piece.playedAt>45&&(green||space&&coast&&abs(p.speed||0)<2.27)){
      if(green){piece.line=greenCurtain;piece.night=day}
      else{
        const wish=rain?yellowSlicker:water?featherWake:walkHome
        piece.line=wish!==piece.prior?wish:wish===walkHome?featherWake:walkHome
        piece.prior=piece.line
        piece.landscape=m.records
      }
      piece.bar=0;piece.at=t+.29;piece.playedAt=t
    }
    if(!piece.line)return
    // Only a single bar is ever queued. A host, a new record, a race,
    // a returning player or a quick mute can all take precedence.
    const finished=piece.bar===piece.line.length&&t>=piece.at+.4
    const stop=!free||t-piece.at>.72||finished||piece.line!==greenCurtain&&m.playing
    if(stop){
      aim(bus.answer.gain,0,t,vol.music>0?.251:.044)
      piece.line=null
      return
    }
    aim(bus.answer.gain,vol.music,t,.107)
    if(t+.196>=piece.at&&piece.bar<piece.line.length){
      play('interlude')
      piece.at+=piece.line[piece.bar++][0]
    }
  }
  function clockwork(p,t){
    const toy=m.show
    if(!toy)return
    const age=t-toy.at
    if(age>4.81||!Number.isFinite(toy.x)||near(toy.x,toy.z,p)>16){m.show=null;return}
    const {x,z,club,phrase}=toy
    const score=cylinders[club],props=scenes[club]
    while(toy.n<score.length&&toy.next<=age+.117){
      const i=toy.n++,dt=toy.next-age
      const base=phrase?phrase[i%phrase.length]:jewels[parseInt(score[i],16)]
      const note=base?(base<59?base+24:base+12):0
      const stress=i%4===0||i===15
      if(note&&dt>-.08)play('windNote',x,z,club==='music'?1:.77,{note,stress,delay:max(0,dt)})
      toy.next+=.164+.009*i+(i>10?.022:0)
    }
    while(toy.j<props.length&&props[toy.j][0]<=age+.117){
      const [at,voice,level,pitch]=props[toy.j++]
      if(at>=age-.08)play('windGear',x,z,1,{voice,level,pitch,delay:max(0,at-age)})
    }
  }
  // The pair from Radio Loon plays the partner's part back to the
  // wearer. Bringing it out of the bag starts one side. Taking it off,
  // entering an event or asking the radio for a song can always stop it.
  function foxtrot(t){
    if(!replay)return
    if(g.activity||g.chimes?.dance?.onAir||g.race?.active||m.deck||g.homeRecords?.inRoom||g.deep?.active||
      !vol.music||!g.profile?.gear?.headphones||t>(replay.at??t)+.66){
      replay=null
      if(g.activity?.id!=='duet76'&&!g.chimes?.dance?.onAir)aim(bus.pair.gain,0,t,.094)
      return
    }
    const {index,path}=replay
    replay.at??=t+.227
    if(t+.134<replay.at)return
    if(index>path.length){replay=null;return}
    const end=index===path.length
    play('duet76',undefined,undefined,.96,{
      n:index,delay:max(0,replay.at-t),weight:.92,letter:path[index],end
    })
    replay.at+=end?1.12:PI/5.82
    replay.index++
  }
  // An extremely serious chamber work for a fairly small patch of grass.
  // The goose supplies its own brass. Recorded upright bass, piano and
  // a cajón work in groups of 3+3+2. Don't queue more than a beat ahead.
  const trip=[0,7,12,13,12,7,6,7],low=[43,43,46,42,43,44,50,42]
  function branta(t){
    const q=g.life?.rookery?.cue
    const running=q?.playing&&!g.menu&&vol.music>0
    if(!running&&!chase.active){
      if(chase.end>=0&&t>chase.end){
        aim(bus.branta.gain,0,t,.134)
        chase.end=-1
      }
      return
    }
    function strike(id,level,rate,delay,pan,finger){
      shot(id,level,rate,{level:1,delay:0,d:0,pan,score:'branta'},delay,0,false,finger)
    }
    function note(n,level,delay,pan,hand){
      const i=closest(n,piano)
      strike(pianoKeys[i],level,2**((n-piano[i])/12),delay,pan,hand)
    }
    if(!running){
      chase.active=false
      if(!vol.music||g.menu||!q||q.end==='quiet'||g.time-q.finished>.64){
        aim(bus.branta.gain,0,t,.073)
        chase.end=-1
        return
      }
      // Three rings turn G minor into a formal little major cadence.
      // Running away leaves the low plucked question hanging.
      if(q.end==='bow'){
         for(const [j,n] of [50,55,59,67].entries())note(n,.153,.043+j*.087,-.211+.124*j)
         strike('deskbell',.108,1.21,.309,.126)
      }else{
         note(50,.133,.071,-.16,'honkLeft')
         strike('pizz0',.236,1.014,.238,.127)
      }
      chase.end=t+.69
      return
    }
    m.duckUntil=max(m.duckUntil,t+.34)
    const tension=clamp(q.weight)
    aim(bus.branta.gain,vol.music*(.579+.49*tension),t,.056)
    if(chase.id!==q.serial||!chase.active){
      chase.id=q.serial;chase.active=true;chase.end=-1;chase.at=t;chase.k=0
    }
    if(t<chase.at-.088||!names.size)return
    if(t>chase.at+.117)chase.at=t
    const k=chase.k++,bar=floor(k/8)%8,i=k%8
    const pace=.227-.053*tension-.014*ramp(0,34,k),at=max(0,chase.at-t)
    chase.at+=pace
    if(live.size>33)return
    const down=i===0||i===3||i===6,root=low[bar]
    if(k===0){
      strike('shipbell',.136,.611,.001,.041)
      note(67,.185,.004,-.264)
      note(68,.158,.013,.318)
    }
    // Alternate the two recorded bass attacks and leave some air in
    // the piano dampers. The bass can bring the next downbeat forward.
    if(down||i===7&&bar%2===1){
      const n=i===7?low[(bar+1)%8]+1:i===6?root-1:i===3?root+7:root
      const side=k&1
      strike('pizz'+side,.274,440*2**((n-69)/12)/(side?98.3:96.7),at,-.147,'honkBass')
      if(i!==7)strike('boxdrum',i?.156:.217,i?.963:.687,at+.007,.04)
    }
    const high=root+trip[i]+(bar===2||bar===4?12:0)
    note(high,.146+(down?.068:0),at+.014,i%2?-.243:.273,'honkLeft')
    if(down&&live.size<27){
      note(high+12,.113,at+.019,-.144,'honkRight')
      if(k>6)strike('stick0',.118,i?1.378:.924,at+.022,.355)
    }
    if(!down&&tension>.62&&k>10&&live.size<24)
      note(high+12,.083,at+.513*pace,.287,'honkRight')
  }
  // Four Coals Left. A thumb-led sway in 6/8. First & fourth notes
  // are the low strings. The two beside them are the tune you hear
  // across the common. Leave a measure open to listen to the fire.
  const coals=[
    [50,57,64,45,62,57,69,66],[47,54,62,54,57,59,66,64],
    [43,55,59,50,62,59,62,67],[45,52,61,52,57,0,64,0],
    [50,57,62,45,66,69,66,0],[54,57,62,50,57,0,71,69],
    [55,59,62,50,57,59,67,64],[45,52,57,0,0,0,64,0],
    [47,54,59,54,62,57,71,69],[52,55,64,47,59,62,67,66],
    [43,59,62,50,59,64,67,71],[50,57,66,45,64,62,69,0],
    [55,59,62,50,59,55,64,62],[45,52,57,52,61,64,62,0],
    [50,57,62,45,57,0,66,64],[50,0,0,0,0,0,62,0]
  ]
  const fire={time:-1,x:0,z:0,fire:0,song:0,spark:0,last:-1}
  function fireside(x,z,fireVolume=1,guitarVolume=0){
    fire.x=x;fire.z=z;fire.time=g.time
    fire.fire=clamp(fireVolume);fire.song=clamp(guitarVolume)
  }
  function aroundTheFire(p){
    const t=g.time||0
    if(fire.time<0)return
    const near=!g.menu&&t-fire.time<.16&&t>=fire.time&&abs(p.x-fire.x)<46&&abs(p.z-fire.z)<46
    const here=near&&location('campfire',fire.x,fire.z,p,true)
    const amp=here?here.level*ramp(44,24,here.d)*(1-dive.wet):0
    const firelight=amp*fire.fire*ramp(30,12,here?.d||0)
    const shimmer=.025*sin(t*.413)+.021*cos(t*1.19)
    layer('hearthside',.164*firelight,.954+shimmer,here?.pan||0,true,.188,'embers')
    if(amp<.002){
      if(!loops.has('hearthside')&&!near)fire.time=-1
      return
    }
    if(t>fire.spark&&firelight>.08){
      shot(take('resin'),between(.053,.112)*fire.fire,vary(.14),here)
      fire.spark=t+between(1.42,5.65)
    }
    if(fire.song<.01||!vol.music||(g.activity?.exclusive&&g.activity.id!=='embers')||m.racing||m.manual||m.deck||
      g.race?.active||g.chimes?.dance?.onAir||g.broadcast?.cuts?.playing||flight.playing||replay)return
    // A small lookahead absorbs uneven render frames. Advancing the
    // clock or coming back from class never queues the missed notes.
    const tick=floor((t+.098)*3.9)
    if(tick===fire.last)return
    fire.last=tick
    if(amp*fire.song>.216)m.duckUntil=max(m.duckUntil,c.currentTime+.49)
    const bar=floor(tick/6)%16,voice=tick%6
    const variation=floor(tick/96)%4
    const shape=coals[bar]
    const beat=voice%3===0
    const part=beat&&shape[6+voice/3]
    const pause=bar===15||(bar===7&&voice>2)
    const capo=g.season?.key==='summer'?5:g.season?.key==='winter'?0:g.season?.key==='spring'?3:-2
    const lift=variation===2&&bar>=8
    const delay=max(0,tick/3.9-t)+(voice%3===1?.013:voice%3===2?.004:0)
    const volHere=vol.music*fire.song*ramp(43,25,here.d)
    function pick(n,v,dt=0){
      if(!n)return
      const hz=440*2**((n+capo-69)/12)
      const f=closest(hz,nylon)
      shot('nylon'+f,v*volHere*vary(.098),hz/nylon[f],here,delay+dt)
    }
    const inside=lift&&voice%3!==0?shape[voice%3===1?voice+1:voice-1]:shape[voice]
    if(!(variation===3&&voice===5))pick(inside,beat?.149:.084)
    if(part)pick(part,.16,between(.012,.027))
    else if(!pause&&variation%2&&voice===5&&shape[5])pick(shape[6],.067,.023)
  }
  function soundtrack(p,dt){
    const t=c.currentTime
    const venue=inside?.id==='fm'||inside?.id==='discs'
    const riding=p.mode==='bike'&&p.speed>4
    if(m.show)clockwork(p,t)
    const home=m.deck,disc=home?.kind==='song',room=g.homeRecords?.inRoom
    const listen=m.show?.234:1
    const hero=disc?location('home',home.x,home.z,p,true):null
    if(bus.hifi)aim(bus.hifi.pan,hero?.pan||0,t,.083)
    aim(bus.home.gain,home&&!disc?vol.music*listen:0,t,.066)
    // A race has its own synthesised song (derby/theme.js); the record
    // ducks under it and nothing new starts until the line.
    const race=g.race?.active,going=race?.go===true&&vol.music>0
    m.racing=going
    branta(t)
    m.drift+=((riding?1:0)-m.drift)*(1-exp(-dt*.81))
    if(abs(p.speed||0)<.67&&!inside&&p!==airPlayer&&!going)m.idle=min(43,m.idle+dt)
    else m.idle=max(0,min(m.idle-4.7*dt,m.idle*(1-1.62*dt)))
    if(!m.playing&&!m.load&&vol.music>0){
      if(!m.manual&&!m.nextAt&&m.drift>.46)m.name='travel'
      // After the first side, let someone sitting by the lake or quietly
      // browsing a library stay there. Motion starts the next track.
      // A DJ, record-shop visitor or racer gets it on demand.
      const wander=!g.activity&&!inside&&!g.menu&&p.mode!=='swim'&&
        abs(p.speed||0)>.86&&t>m.duckUntil&&!flight.playing
      const auto=(!m.records||wander)&&!home&&!room&&!going||m.manual
      if(t>=m.nextAt&&auto||venue&&!m.manual)startSong(m.name)
    }
    lantern(p,dt)
    foxtrot(t)
    interludes(p,dt,venue||replay)
    if(!m.playing)return
    const age=t-m.start
    const edge=min(ramp(0,going?.54:2.86,age),ramp(0,2.36,m.playing.buffer.duration-age-m.cue))
    // Moving makes a space for the record. Stand still beside the
    // lake, at dusk, or under dripping branches and hear those instead.
    const dim=ramp(.91,.16,g.light??1)
    const coast=ramp(74,0,shore)
    const quiet=min(.75,.343*dim+.393*coast+.274*sky.rain+.417*ramp(2.5,13,m.idle))
    const outdoors=max(.206,.748*(1-quiet))
    const travelling=mix(outdoors,1.068,m.drift)
    const soaring=mix(travelling,1.14,glider.sail*ramp(2,28,glider.rise))
    const phones=g.profile?.gear?.headphones&&p!==airPlayer&&p.mode!=='swim'
    const earth=m.manual?max(.79,soaring):soaring
    const open=going||venue?1.41:phones?max(.889,earth):inside?inside.kind==='library'?.123:.46:p.mode==='swim'?.285:
      p.mode==='canoe'?.392:p===airPlayer?.81:earth
    const colour=disc?hero?.muffled?1140:10240:venue?9400:phones?15100:inside?5300:14200
    const composing=g.activity?.id==='soundpress'||g.activity?.id==='duet76'||replay
    const pressing=g.broadcast?.cuts?.playing
    const nearby=pressing&&(pressing.x==null||hypot(pressing.x-p.x,pressing.z-p.z)<12)
    const duck=min(g.orbit?.riding||going?.03:1,1-.98*dive.wet,composing||nearby?.017:1,1-.976*flight.beside,g.activity?.id==='boardwalk'?.047:piece.line?.12:m.duckUntil>t?.159:1)
    const hush=venue||m.manual||going||phones?1:1-.973*ramp(17,41,m.idle)
    const gate=disc?(hero?.level||0)*1.43*listen:home||room?0:open*duck*hush
    const earful=!!line&&!home
    const level=(m.name==='sunset'?.103:.09)*gate*edge*vol.music*(earful?line.manual?.468:.841:1)
    aim(bus.music.gain,level,t,home||room?.143:duck<1||earful?.128:going?.149:.65)
    aim(bus.musicTone.frequency,colour,t,.38)
  }
  function update(dt){
    if(!c||!audible())return
    const n=Date.now(),now=c.currentTime
    if(c.state==='closed'){
      if(n-lastRetry>2400){lastRetry=n;unlock()}
      return
    }
    if(c.state!=='running'){
      letGo()
      if(n-lastRetry>1700){lastRetry=n;resume()}
      return
    }
    if(now===lastClock){
      if(!watchStart)watchStart=n
    }else watchStart=0
    lastClock=now
    if(paused)return
    lipSync(now)
    const p=g.player
    if(!Number.isFinite(p?.x)||!Number.isFinite(p?.z))return
    dt=clamp(Number.isFinite(dt)?dt:.016,0,.125)
    for(const [id,v] of delayed){
      if(now-v.time>(id==='step'?.23:id==='open'?1.35:.67)){delayed.delete(id);if(id==='open')entry.pending=false}
      else if(names.size){
        play(id,v.x,v.z,v.strength)
        if((last.get(id)??-1)>=v.time)delayed.delete(id)
      }
    }
    period-=dt;zoneWait-=dt;bankAge+=dt;roomAge+=dt
    if(period>0)return
    const h=clamp(.048-period,.001,.145)
    period=.048
    const ear=listener(p)
    wings(ear,h)
    if(g.deep?.active||dive.since||g.deep?.wet)submerge(ear,h)
    if(zoneWait<=0||ear===airPlayer){
      place(ear)
      zoneWait=.185
    }
    arrival(p,now)
    if(bankAge>11){
      if(!names.has('bikebell')||!names.has('hillhour'))firstSounds()
      requestLayer('maples')
      bankAge=0
    }
    moveEar(ear,now)
    weather(ear,h)
    bicycle(ear,h)
    sailing(ear,h)
    if(g.season?.winter>.26&&!bins.has('edges.bin'))bytes('edges.bin')
    aroundTheFire(ear)
    outsideLife(ear,h)
    soundtrack(ear,h)
  }
  return {unlock,enabled:enable,play,murmur,fireside,update,pause,music,station,deck,vinyl,vinylReady,destroy,
    get musicEnabled(){return vol.music>0&&audible()}}
}
