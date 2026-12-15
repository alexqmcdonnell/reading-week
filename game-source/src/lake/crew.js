// The name written under each 1967 mainsail belongs to this year's
// teaching partner. Keep the same sitter on every return to a boat.
const crew=[
 ['Bryn Bell','Fran still wants that minute back.','Ring out here. Even the trout answer.'],
 ['Lina Houle','One spoon each. The third is the rudder.','The wind likes you sideways.'],
 ['Jo Singh','It’s a dry cold. Mostly.','There’s a kettle under that seat.'],
 ['Marko Allan','That seam’s an old diner curtain.','The tiller smells like toast in July.'],
 ['Ren Mori','The chestnut floated. I checked.','Excellent steering for a land mammal.'],
 ['Val Prince','You take the wheel. I’ll take the breeze.','Turn through the wind. Feel that?'],
 ['Des Clarke','I drew the map on my sleeve.','The old survey bells still work.'],
 ['Anouk Roy','That whistle? Tea’s up.','Watch the pennant before you turn.'],
 ['Kit Bains','Take a biscuit. It’s a long lake.','First mate gets the crumbs.'],
 ['Dev Ford','They were green when we left.','We got lost with a cartography prof.'],
 ['Rose Tran','We’re filed under W for water.','That little sail was a dust jacket.'],
 ['Rufus Hill','We study waves. Give us a wave.','You’ve got a good hand for it.'],
 ['Sachi James','The first fern unfurled in my boot.','That’s one way to turn over a leaf.'],
 ['Dan Wu','Two knocks. Then the whole lake rings.','Ring near a boat. Listen.'],
 ['Laura Khan','Milk in first. I’ll defend my thesis.','There’s a spare mug in the locker.'],
 ['Ben Parker','The bell runs five waves fast.','We set our watches by the kettle.'],
 ['Gus Gagnon','I borrowed those colours from a moth.','A tight turn puts wind in the seams.']
]
export function cadet(b){
 const [name,line,second]=crew[b.j]
 const seed=(2+b.j*13)%48
 return {id:'sailor-'+b.j,name,seed,index:seed,line,second,visiting:true,role:b.name,
   interestUntil:-1,speaking:-1,gestureUntil:-1,response:''}
}
export function exchange(g,n,asked=false){
 if(!n||n.speaking>g.time-.23)return
 const known=g.profile.life?.encounters?.[n.id]
 if(!asked&&known)return
 const turn=known?(n.chats||0)+1:0
 n.chats=turn
 let line=turn%2&&n.second?n.second:n.line
 if(turn%4===2){
    if(g.weather?.rain>.37)line='Nice day to be a duck.'
    else if(g.season?.winter>.51)line='If you find my left mitten, holler.'
    else if(g.hour>19.71||g.hour<5.9)line='The stars are twice as good with reflections.'
    else if(g.player.mode==='swim')line='Come aboard! Save a little lake for later.'
    else if(n.role==='Borrowed Time')line='Fran taught me. Now I get to teach you.'
 }
 if(g.life?.say){
   g.life.say(n,line,2.81,true)
   g.life.signed?.(n,line)
 }else g.bark?.(line,n.x,n.y+1.89,n.z,2.76)
}
export function greeting(g,b){
 const member=b.student
 if(!member)return
 return {icon:'talk',label:member.name.split(' ')[0],run:()=>exchange(g,member,true)}
}
