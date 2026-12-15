// Everybody knows somebody who knows somebody. A folded address doubles
// as a note of introduction, kept through a reload. Never display a list
// of plans. Another evening someone else can tell you where the fire is.
export function introductions(g){
 const cheer={
   autumn:['Apple crisp by the fire. My spoon’s already there.','Room on the log tonight. Hungry?','We’re toasting the end of midterms. Literally.'],
   winter:['Peppermint by the fire. They saved you a mug.','There’s a fire near the ice. You thaw from the toes up.','Come warm up. Bring both mitts.'],
   spring:['Maple butter by the fire tonight. Wear short sleeves.','Know how to get sap off a sweater? Bring that skill.','We’ve got kindling and someone’s brought a tune.'],
   summer:['Blueberries by the fire. Everything I own is purple.','Meet you by the lake at sundown?','They’ve got a guitar on the beach. No requests. Yet.']
 }
 const thanks={
   campfire:['I heard you got the good seat.','Was I right about the snacks?'],
   skate:['You left quite a signature on the ice.','How’s the ice? I only turn left.'],
   monarch:['That club grows on you, eh?','The meadow crowd asked me to say hi.']
 }
 const roster=()=>g.profile?.life
 const date=()=>Math.max(1,g.day-(g.hour<6?1:0))
 const near=(n,s)=>Math.hypot(n.x-s.x,n.z-s.z)
 function bulletin(n,count){
   if(n.mode==='bike'||n.onBoard||!n.name||n.outing||n.errand||n.gift||n.slot?.home||n.building||n.room||n.index==null)return
   const i=(n.index+3*g.day+Math.floor(count/4))>>>0
   const q=roster()?.callingCard
   if(q?.back&&q.id===n.id){
     q.back=false
     return {tip:null,text:thanks[q.mark][i%2]}
   }
   if(count%3!==1&&count%5!==3||n.slot?.dialogue&&count===1)return
   const h=g.hour,season=g.season?.key
   function send(s,mark,when,lines){
     if(!s||near(n,s)<14)return
     return {tip:{name:s.name,id:s.id,x:s.x,z:s.z,ringNote:{mark,when}},text:lines[i%lines.length]}
   }
   const fire=g.embers?.site
   if(fire&&h>=fire.open-3.54&&h<Math.min(23.87,fire.close-1.19)&&(i%11===1||near(n,fire)<103&&i%5===2)){
     return send(fire,'campfire',fire.clock+' pm',cheer[fire.key])
   }
   if(h<7.22||h>20.17)return
   const ice=g.skating?.site
   if(ice&&season==='winter'&&(i%13===2||near(n,ice)<121&&i%6===1)){
     const msg=g.north?.ink?.latest?'You know your star chart? Try it with skates.':'Want to skate a constellation?'
     return send(ice,'skate','On the ice',[msg,'The pond’s set. We’re borrowing skates.','Lace up at MacLeod. We’ll do the wobbly bit together.'])
   }
   const plot=g.migration?.site
   if(plot&&(season==='spring'||season==='summer')&&(i%13===2||near(n,plot)<119&&i%7===3)){
     return season==='spring'?send(plot,'monarch','East Meadow',[
        'The Milkweed Club needs a hand sowing. Dirt included.','Fancy growing a landing pad for butterflies?','We left a basket at the meadow. Plant what you like.']):
        send(plot,'monarch','East Meadow',[
         'Hold the other end of a kite for us?','We’re testing wings in the meadow. Come try.','Breezy enough for a kite, eh?'])
   }
 }
 function receive(dest,n){
   const mark=dest?.ringNote?.mark,people=roster()
   if(!people||!mark||!thanks[mark]||!n?.name)return
   people.callingCard={first:n.name.split(' ')[0].slice(0,23),id:n.id,place:dest.id,day:date(),mark}
   g.save?.()
 }
 function from(id){
   const q=roster()?.callingCard
   if(!q||q.place!==id||q.day!==date()||!thanks[q.mark])return
   q.place='';q.back=true
   // The ordinary journal tick records this. Don't save while the player
   // might be mid-jump or halfway through a workshop.
   return q.first
 }
 return {receive,from,bulletin}
}

