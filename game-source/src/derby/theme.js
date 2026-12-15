// The Loose Leaf Cycling Club race song. A galloping A major hook over
// driving bass and drums, synthesised live so it can lift on the final
// stretch and land a fanfare on the line. Only plays while a race is on;
// the island score ducks out of the way.
const BPM=148,STEP=60/BPM/4
// A, E, F#m, D: one chord a bar.
const roots=[45,40,42,38]
const triads=[[57,61,64],[56,59,64],[57,61,66],[57,62,66]]
// The hook, a bar per chord: [sixteenth, MIDI note, length in sixteenths].
const hook=[
  [[0,69,2],[2,73,2],[4,76,3],[7,73,1],[8,74,2],[10,76,2],[12,78,4]],
  [[0,76,2],[2,73,2],[4,71,4],[8,68,2],[10,71,2],[12,76,4]],
  [[0,73,2],[2,76,2],[4,78,3],[7,76,1],[8,73,2],[10,71,2],[12,69,4]],
  [[0,74,2],[2,73,2],[4,71,2],[6,69,2],[8,71,4],[12,64,2],[14,68,2]]
]
const mtof=m=>440*2**((m-69)/12)
export function raceTheme(g){
  let c=null,out=null,lead=null,noise=null,running=false,asleep=true,next=0,step=0,stopAt=0,was=false
  function setup(){
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!AC)return false
    try{c=new AC()}catch{return false}
    out=c.createGain();out.gain.value=0
    lead=c.createBiquadFilter();lead.type='lowpass';lead.frequency.value=2200;lead.Q.value=2
    const echo=c.createDelay(1);echo.delayTime.value=STEP*3
    const fb=c.createGain();fb.gain.value=.24
    const wet=c.createGain();wet.gain.value=.2
    lead.connect(out);lead.connect(echo);echo.connect(fb);fb.connect(echo);echo.connect(wet);wet.connect(out)
    out.connect(c.destination)
    noise=c.createBuffer(1,Math.ceil(c.sampleRate*.2),c.sampleRate)
    const d=noise.getChannelData(0)
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
    return true
  }
  function voice(type,freq,at,len,gain,dest=lead,attack=.006){
    const o=c.createOscillator(),v=c.createGain()
    o.type=type;o.frequency.setValueAtTime(freq,at)
    v.gain.setValueAtTime(0,at)
    v.gain.linearRampToValueAtTime(gain,at+attack)
    v.gain.setTargetAtTime(gain*.55,at+attack,len*.4)
    v.gain.setTargetAtTime(0,at+len,.03)
    o.connect(v);v.connect(dest)
    o.start(at);o.stop(at+len+.2)
  }
  function hiss(at,len,gain,type,freq){
    const n=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain()
    f.type=type;f.frequency.value=freq
    v.gain.setValueAtTime(gain,at);v.gain.exponentialRampToValueAtTime(.0008,at+len)
    n.buffer=noise;n.connect(f);f.connect(v);v.connect(out);n.start(at);n.stop(at+len+.02)
  }
  function kick(at,gain){
    const o=c.createOscillator(),v=c.createGain()
    o.frequency.setValueAtTime(140,at);o.frequency.exponentialRampToValueAtTime(45,at+.12)
    v.gain.setValueAtTime(gain,at);v.gain.exponentialRampToValueAtTime(.001,at+.2)
    o.connect(v);v.connect(out);o.start(at);o.stop(at+.22)
  }
  function snare(at,gain){
    hiss(at,.16,gain,'bandpass',1900)
    voice('triangle',190,at,.05,gain*.5,out,.002)
  }
  function schedule(push){
    const until=c.currentTime+.2
    while(next<until){
      const bar=Math.floor(step/16)%4,s=step%16,cycle=Math.floor(step/64)
      // Bass: galloping root-root-fifth eighths.
      if(s%2===0)voice('sawtooth',mtof(roots[bar]+(s%8===6?7:0)),next,STEP*1.6,.09,out)
      // Off-beat chord stabs keep it moving.
      if(s%4===2)for(const m of triads[bar])voice('square',mtof(m),next,STEP*.9,.016,out)
      // The hook rests on the very first bar so the start line gets a drum lead-in.
      if(step>=16||cycle>0)for(const [at,m,len] of hook[bar])if(at===s){
        voice('square',mtof(m),next,STEP*len*.92,.05)
        voice('triangle',mtof(m+12),next,STEP*len*.9,.03*push)
      }
      if(s%4===0)kick(next,.34)
      if(s===4||s===12)snare(next,.16)
      if(s%2===1)hiss(next,.03,.035+.03*push,'highpass',7500)
      // A drum fill into each new pass of the hook.
      if(bar===3&&s>=12)snare(next,.09+.03*(s-12))
      next+=STEP;step++
    }
  }
  function fanfare(){
    const t=c.currentTime+.04
    ;[69,73,76,81].forEach((m,i)=>voice('square',mtof(m),t+i*STEP*1.5,STEP*1.4,.06))
    const hold=t+STEP*6
    for(const m of [57,61,64,69,73])voice('sawtooth',mtof(m),hold,1.2,.035,lead,.02)
    voice('sawtooth',mtof(45),hold,1.3,.1,out)
    kick(hold,.4);hiss(hold,1.1,.09,'highpass',5000)
  }
  function update(){
    const race=g.race?.active,going=race?.go===true
    const want=going&&g.radio?.musicEnabled!==false&&!g.menu
    if(want&&!running){
      if(!c&&!setup())return
      if(asleep){c.resume?.();asleep=false}
      running=true;next=c.currentTime+.05;step=0
      out.gain.cancelScheduledValues(c.currentTime)
      out.gain.setTargetAtTime(.5,c.currentTime,.08)
    }else if(!want&&running){
      running=false;stopAt=c.currentTime+2.4
      out.gain.cancelScheduledValues(c.currentTime)
      // Crossing the line gets a fanfare; giving up just fades.
      if(was&&!race&&g.race?.photo){out.gain.setTargetAtTime(.5,c.currentTime,.02);fanfare();out.gain.setTargetAtTime(0,c.currentTime+1.8,.3)}
      else out.gain.setTargetAtTime(0,c.currentTime,.25)
    }
    was=going
    if(!c)return
    if(running){
      // The last stretch opens the filter and doubles the hook an octave up.
      const left=race.left??Infinity,push=left<140?1:left<260?.5:0
      lead.frequency.setTargetAtTime(2200+2400*push,c.currentTime,.5)
      schedule(push)
    }else if(!asleep&&c.currentTime>stopAt+1){
      asleep=true;c.suspend?.()
    }
  }
  return {update}
}
