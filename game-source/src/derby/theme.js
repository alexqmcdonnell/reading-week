// The Loose Leaf Cycling Club race song: "Open Road" by Jason Shaw
// (audionautix.com, CC BY 4.0; see audio/CREDITS.txt). It starts on the
// bell, plays only while a race is on and fades over the finish; the
// island score ducks out of the way.
const LEVEL=.62
export function raceTheme(g){
  let c=null,out=null,song=null,loading=null,source=null,asleep=false,stopAt=0
  function setup(){
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!AC)return false
    try{c=new AC()}catch{return false}
    out=c.createGain();out.gain.value=0
    out.connect(c.destination)
    globalThis.document?.addEventListener('visibilitychange',()=>{
      if(!c||asleep)return
      if(document.hidden)c.suspend?.()?.catch?.(()=>{})
      else c.resume?.()?.catch?.(()=>{})
    })
    return true
  }
  // Called from the start-line gesture, so a phone lets the song play
  // when the countdown ends, and the file is decoded by then.
  function prime(){
    if(g.radio?.musicEnabled===false)return
    if(!c&&!setup())return
    asleep=false;c.resume?.()?.catch?.(()=>{})
    if(song||loading)return
    loading=fetch('audio/race.mp3').then(r=>{
      if(!r.ok)throw Error('race song')
      return r.arrayBuffer()
    }).then(data=>new Promise((yes,no)=>c.decodeAudioData(data,yes,no)))
      .then(buffer=>{song=buffer}).catch(()=>{}).finally(()=>{loading=null})
  }
  function stop(fade){
    if(!source)return
    const old=source,t=c.currentTime
    source=null;stopAt=t+fade*4
    out.gain.cancelScheduledValues(t)
    out.gain.setTargetAtTime(0,t,fade)
    try{old.stop(t+fade*4)}catch{}
  }
  function update(){
    const race=g.race?.active,going=race?.go===true
    const want=going&&g.radio?.musicEnabled!==false
    if(race&&!going&&!song&&!loading)prime()
    if(!c)return
    if(want&&!source&&song){
      if(asleep){asleep=false;c.resume?.()?.catch?.(()=>{})}
      const t=c.currentTime
      source=c.createBufferSource()
      source.buffer=song;source.loop=true
      source.connect(out);source.start(t+.02)
      out.gain.cancelScheduledValues(t)
      out.gain.setValueAtTime(0,t)
      out.gain.setTargetAtTime(LEVEL,t,.05)
    }else if(!want&&source){
      // Let it ring over the line; a cancelled race drops out faster.
      stop(!race&&g.race?.photo?.9:.2)
    }
    if(source){
      const level=LEVEL*(g.radio?.music?.()??1)*(g.menu?.25:1)
      out.gain.setTargetAtTime(level,c.currentTime,.12)
    }else if(!asleep&&c.currentTime>stopAt+.5){
      asleep=true;c.suspend?.()?.catch?.(()=>{})
    }
  }
  return {update,prime}
}
