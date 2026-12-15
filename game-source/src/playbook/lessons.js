import {whip,ladder} from './loans.js'
import {feet,slide,wheels,roof,air,rope} from './scenes.js'

// Printed on the back of the original: pass it along. None of these
// drawings is marked as a goal or depends on somebody else's score.
export const lessons={
 bike:{
   title:'Free period',cue:'Hold jump. Coast.',phrases:[.184,.335,.79],sec:3.68,poster:.65,draw:wheels,
   description:'Ride up to speed. Hold Jump. Stop pedalling before the rear tyre lands and keep holding Jump to ride on one wheel.',
   beats:{up:[0,.335,.79,1],jump:[.184,.83]}
 },
 feet:{
   title:'Late for class',cue:'Hop on each landing',sec:4.72,poster:.747,draw:feet,
   description:'Keep running outdoors. Press Jump on each landing for a bigger leap. The third leap goes highest.',
   beats:{up:[0,1],jump:[.091,.223,.33,.478,.603,.79]}
 },
 roof:{
   title:'Upper year',cue:'Catch. Jump again.',phrases:[.159,.573,.813],sec:3.8,poster:.497,draw:roof,
   description:'Face a low green gutter. Jump towards it to catch the lip. Release Jump and press again to climb onto the roof.',
   beats:{up:[0,.38,.572,1],jump:[.159,.377,.573,.699]}
 },
 air:{
   title:'Paper route',cue:'3 pins. Hold jump.',phrases:[0,.095,1],sec:3.85,poster:.655,draw:air,
   description:'With three pins, run off a high, clear roof edge holding Jump. Keep it held as you start to fall and the paper wing will unfold.',
   beats:{up:[0,1],jump:[.095,1]}
 },
 bell:{
   title:'Roll call',cue:'Ring in midair',sec:2.95,poster:.5,draw:(c,t)=>wheels(c,t,true),
   description:'Pedal up to speed. Tap Jump, then ring your bell while airborne for a one-footed salute.',
   beats:{up:[0,1],jump:[.16,.269],bell:[.391,.522]}
 },
 slide:{
   title:'Late slip',cue:'Hold. Slide. Hop.',phrases:[.119,.41,.644,.88],sec:3.71,poster:.524,draw:slide,
   description:'Run downhill on a steep bank to slide. On level ground, hold Jump through a landing. Jump again to bound out.',
   beats:{up:[0,1],jump:[.119,.596,.644,.827]}
 },
 rope:{
   title:'Spring break',cue:'Swing. Hold jump.',phrases:[.089,.282,.814],sec:4.21,poster:.733,draw:rope,
   description:'On Big Knots, steer right at the first tower. Jump off the swing early and hold Jump through the net for a flip.',
   beats:{up:[0,1],right:[0,.097],jump:[.282,.814]}
 },
 whip:{
   title:'Side project',cue:'Hold jump. Steer.',phrases:[.196,.283,.58],sec:3.14,poster:.49,draw:whip,
   description:'On a bike going fast outdoors, hold Jump. Steer hard in midair to swing the frame out, then straighten before the landing.',
   beats:{up:[0,1],right:[.283,.527],jump:[.196,.783]}
 },
 ladder:{
   title:'Class change',cue:'Slow. Hold both.',phrases:[.11,.323,.878],sec:4.38,poster:.622,draw:ladder,
   description:'Roll almost to a stop facing a brass ladder on a bike. Hold forward and Jump together to park and keep climbing.',
   beats:{up:[0,.117,.323,.878],jump:[.323,.915]}
 },
 best:{
   title:'Your best jump',cue:'Your best jump',sec:3.1,poster:.53,
   description:'A drawing of your own best jump on the bike.'
 }
}
// A tiny pencil stroke runs under the current verb. On a stopped
// drawing this still says which of the two or three things to do.
export function emphasis(lesson,t){
 if(!lesson.beats)return null
 const {cue,phrases}=lesson
 if(!phrases)return pressed(lesson,lesson.beats.bell?'bell':'jump',t)<0?null:[0,cue.indexOf(' ')-1]
 let start=0
 for(let i=1;i<phrases.length;i++){
   const stop=cue.indexOf('.',start)
   if(t>=phrases[i-1]&&t<phrases[i])return [start,stop-1]
   start=stop+2
 }
 return null
}
export function pressed(lesson,input,t){
 const turns=lesson.beats?.[input]||[]
 for(let i=0;i<turns.length;i+=2){
   if(t>=turns[i]&&t<turns[i+1])return (t-turns[i])*lesson.sec
 }
 return -1
}
