// Great Lakes showers. Local time is the weather clock, so the same
// sunshower can be found again by returning to an old save. The swath
// travels west to east. The radio, trees, cloth and sky share the wind.
import {clamp,smooth,mix} from './shore.js'
const {sin,cos,max,min}=Math
function front(t){
 const rise=smooth(-.34,-.024,t),fade=smooth(.63,.17,t)
 return rise*fade
}
const seasons=['autumn','winter','spring','summer']
// A day on campus is fifteen minutes. The first landing is in October.
// Keep colour, bird traffic, light and human routines on one clock, even
// when it's wound backwards. No independent seasonal save to desynchronise.
export function seasonAt(day,hour,s={}){
 const t=(((day-1+(hour-15.78)/24)/2)%4+4)%4
 const lo=Math.floor(t),a=seasons[lo],b=seasons[(lo+1)%4]
 const mix=smooth(.134,.884,t-lo)
 for(const key of seasons)s[key]=key===a?1-mix:key===b?mix:0
 s.key=mix>.5?b:a
 s.phase=t
 s.warmth=s.summer+.51*s.autumn+.66*s.spring
 return s
}
export function forecast(g){
 const saved=g.menu&&g.profile?.position&&g.profile
 g.season=seasonAt(saved?.days||g.day||1,saved?.hour??g.hour??15.78,g.season)

 const a=g.weather,p=g.player,t=g.time,d=g.day,h=g.hour
 const m=h-8.34-1.37*sin(d*5.73)-p.x*.00041
 const f=h-17.49-1.18*sin(d*2.61-2.61)-p.x*.00064
 const spring=d%4!==1?front(m):0
 const fall=d%3?front(f):0
 a.rain=clamp(max(spring*.85,fall*.77)*(.94+.06*sin(t*.632)))
 a.damp=max(a.rain,spring*.73,fall*.78,
   d%4!==1?smooth(.143,.66,m)*smooth(2.85,.66,m)*.73:0,
   d%3?smooth(.143,.70,f)*smooth(2.65,.7,f)*.78:0)
 a.rainbow=max(d%3?smooth(.08,.61,f)*smooth(1.25,.67,f):0,
   d%4!==1?smooth(.13,.54,m)*smooth(1.43,.67,m):0)
 // The first flakes arrive before a white ground. Later, even on
 // a clear winter day a breeze brings a few flurries off the lake.
 const frost=smooth(.28,.73,g.season.winter)
 const shower=a.rain
 a.snow=frost*max(a.rain,(.087+.095*smooth(-.25,.8,sin(h*1.96+d)))*(.6+.4*sin(t*.214)))
 a.rain*=1-frost
 a.rainbow*=1-frost
 a.damp*=1-.88*frost
 a.gust=smooth(.58,.985,.46*sin(t*.51+d)+.54*sin(t*.191+1))*(.63+a.rain*.45)
 a.wind=clamp(.19+.088*sin(t*.25)+.055*cos(t*.14)+.33*shower+.54*a.gust)
 g.cloud=clamp(.034+.53*smooth(.23,.69,sin(h*1.02+d*.91))*(.6+.36*cos(h*.54))+.68*shower)
}
