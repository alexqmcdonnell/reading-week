// The Sandwich Orbit Society has its own song: a bright retro-space
// arpeggio over a pulsing bass, synthesised live so it can lift with the
// launch. Plays only while the lunch tin is flying; the island score
// ducks out of the way.
const BPM=116,STEP=60/BPM/4
// D lydian-ish loop: Dmaj7, E6/9, Bm9, Gmaj7#11 (MIDI notes)
const chords=[[50,54,57,61,64],[52,56,59,61,66],[47,50,54,57,61],[43,47,50,54,61]]
const bassRoots=[38,40,35,43]
const mtof=m=>440*2**((m-69)/12)
export function orbitTheme(g){
  let c=null,out=null,filter=null,noise=null,running=false,asleep=false,next=0,step=0,stopAt=0
  function setup(){
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!AC)return false
    try{c=new AC()}catch{return false}
    out=c.createGain();out.gain.value=0
    filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1400;filter.Q.value=6
    const echo=c.createDelay(1);echo.delayTime.value=STEP*3
    const fb=c.createGain();fb.gain.value=.32
    const wet=c.createGain();wet.gain.value=.28
    filter.connect(out);filter.connect(echo);echo.connect(fb);fb.connect(echo);echo.connect(wet);wet.connect(out)
    out.connect(c.destination)
    return true
  }
  function voice(type,freq,at,len,gain,dest=filter,glide=0){
    const o=c.createOscillator(),v=c.createGain()
    o.type=type;o.frequency.setValueAtTime(freq*(glide?1.03:1),at)
    if(glide)o.frequency.exponentialRampToValueAtTime(freq,at+glide)
    v.gain.setValueAtTime(0,at)
    v.gain.linearRampToValueAtTime(gain,at+.008)
    v.gain.exponentialRampToValueAtTime(.0008,at+len)
    o.connect(v);v.connect(dest)
    o.start(at);o.stop(at+len+.05)
  }
  function hat(at,gain){
    // One decaying noise burst serves every hat.
    if(!noise){
      noise=c.createBuffer(1,Math.ceil(c.sampleRate*.05),c.sampleRate)
      const d=noise.getChannelData(0)
      for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)
    }
    const n=c.createBufferSource(),b=noise
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7000
    const v=c.createGain();v.gain.value=gain
    n.buffer=b;n.connect(hp);hp.connect(v);v.connect(out);n.start(at)
  }
  function kick(at,gain){
    const o=c.createOscillator(),v=c.createGain()
    o.frequency.setValueAtTime(120,at);o.frequency.exponentialRampToValueAtTime(42,at+.14)
    v.gain.setValueAtTime(gain,at);v.gain.exponentialRampToValueAtTime(.001,at+.22)
    o.connect(v);v.connect(out);o.start(at);o.stop(at+.25)
  }
  function schedule(level){
    const until=c.currentTime+.18
    while(next<until){
      const bar=Math.floor(step/16)%4,s=step%16,ch=chords[bar]
      // Arpeggio: up-and-over sixteenths, octave jump every other beat.
      const idx=[0,1,2,3,4,3,2,1][s%8]
      voice('sawtooth',mtof(ch[idx]+12*(s%8>=4?1:0)+12),next,.16,.05)
      voice('square',mtof(ch[idx]+24),next,.08,.012)
      if(s%2===0)voice('triangle',mtof(bassRoots[bar]+(s%8===6?7:0)),next,.2,.16,out)
      if(s===0||s===8)for(const m of ch.slice(1,4))voice('sine',mtof(m+12),next,STEP*7,.035,out)
      if(level>.5){
        if(s%4===0)kick(next,.25)
        if(s%4===2)hat(next,.06)
      }
      if(s===14&&bar===3)voice('sine',mtof(85),next,.6,.05,out,.08)
      next+=STEP;step++
    }
  }
  function update(){
    const flying=!!g.orbit?.riding
    const want=flying&&g.radio?.musicEnabled!==false&&!g.menu
    if(want&&!running){
      if(!c&&!setup())return
      c.resume?.();asleep=false
      running=true;next=c.currentTime+.05;step=0
      out.gain.cancelScheduledValues(c.currentTime)
      out.gain.setTargetAtTime(.55,c.currentTime,.6)
    }else if(!want&&running){
      running=false;stopAt=c.currentTime+1.2
      out.gain.setTargetAtTime(0,c.currentTime,.35)
    }
    if(!c)return
    if(running||c.currentTime<stopAt){
      const phase=g.orbit?.phase
      const level=phase==='vault'?.2:phase==='rise'?.7:1
      filter.frequency.setTargetAtTime(phase==='vault'?700:phase==='rise'?1800:2600+600*Math.sin(c.currentTime*.5),c.currentTime,.4)
      schedule(level)
    }else if(!asleep&&c.currentTime>stopAt+1.5){
      // Once the echo has died away, stop the audio thread until the next launch.
      asleep=true;c.suspend?.()
    }
  }
  return {update}
}
