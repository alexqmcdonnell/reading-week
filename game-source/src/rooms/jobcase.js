// Four generations of the Caribou print shop, found behind the counter,
// in common rooms and out at the field stations. Screen inks, engraved
// borders, old transit lettering. A builder's date belongs to the room.
import {bell,arms,school,legacy,forest,tan,linen,cedar} from '../college/arms.js'
import {constructionYear} from '../college/years.js'
import {plot} from '../college/typecase.js'
const {sin,cos,PI}=Math
const navy='#172f42',red='#a02622',ink='#222128',deep='#56233c',straw='#ffbe45',turq='#91d8c2',blue='#295683',peach='#ffa46f',ice='#e7f0cb',buff='#f5dfb4'
const steel='Graduate,serif',slab='Alfa,serif',brush='Yellowtail,cursive',foundry='Georgia,serif'
const block={
 // A pair of asterisks, a dash of gilt, a promise to a regular.
 bagel:[red,linen,straw,'Hand rolled','There was a hole here.'],
 butter:[linen,forest,red,'Pie by the slice','Save room for the crust.'],
 spoon:[blue,linen,straw,'Hot lunch','There’s always another bowl.'],
 owl:[navy,linen,peach,'Night shift','One more chapter.'],
 chippy:[forest,linen,straw,'Lake fish','Mind the gull.'],
 apples:[straw,red,forest,'Pommes Point','Seconds grow on trees.'],
 maple:[red,linen,buff,'No. 1 amber','On snow, if we have any.'],
 bush:[deep,linen,straw,'Spring run','Forty pails for one.'],
 mill:[buff,red,forest,'Orchard press','By the jug.'],
 coops:[linen,red,forest,'Farm eggs','Laid on the premises.'],
 apiary:[straw,ink,red,'Island honey','A group project.'],
 summit:[navy,linen,turq,'High tea','It boils a little sooner.'],
 dugout:[red,linen,straw,'Loons','Extra innings. Extra mustard.']
}
const dinner={
 pub:[ink,straw,linen,'One more end?'],
 dive:[cedar,straw,linen,'Last call travels for miles.'],
 covert:[forest,tan,linen,'Keep it under your hat.'],
 wool:[ink,peach,linen,'Dry socks since breakfast.'],
 nook:[cedar,tan,linen,'Used books. New endings.'],
 retreat:[deep,buff,linen,'No sweater left behind.'],
 cottage11:[navy,turq,buff,'Paddles by the door.'],
 runes:[deep,tan,linen,'If the rocks could talk.']
}
const harbour={
 reef:[forest,straw,'Rooms by the lake'],tuck:[navy,straw,'On higher ground'],
 boathouse:[navy,straw,'Evening school'],rescue:[red,linen,'Volunteer crew'],
 lifeguard:[blue,peach,'Swim together'],pier:[navy,straw,'Potatoes welcome'],
 hut:[navy,linen,'Last one in'],lighthouse:[ink,peach,'First watch'],lightkeeper:[blue,linen,'Listen for home']
}
const prints={
 prints:[navy,linen,red,'Mind the wet ink.'],sleeves:[forest,peach,linen,'Turn over a new sleeve.'],
 fix:[blue,turq,linen,'Once more for the back.'],flock:[navy,peach,linen,'Good together.'],
 kite:[deep,buff,red,'Some assembly inspires.'],laundry:[blue,straw,linen,'Missing a left?'],
 corral:[forest,straw,buff,'Measure twice.'],market:[red,linen,straw,'Local • Give & take'],
 granite:[ink,peach,linen,'A fault, technically.']
}
const rooms={finch:'A good place to land',eden:'Cuttings welcome',harvey:'Quiet after midnight',lark:'First light club',gannet:'Better in a headwind',common:'Bring a chair'}
const lab={
 glass:'Under glass',botany:'Pressed • Filed',till:'Take good notes',orchid:'Please mist us',
 field:'Mud welcome',geology:'One gneiss day',aquatic:'Catch • Record',stars:'Clear nights',
 astro:'Lights out',rope:'Leave a little slack',climber:'Look up',ranger:'Sign out • Sign in',
 ropes:'Above the pines',gallery:'Wet paint',press:'Extra time',works:'Heat • Power • Sound',
 bike:'Due back Wednesday'
}
export function shopCard(c,b,draw){
 const {O,P,B,line:L,pine,loon}=draw
 const id=b.id,name=b.name,dept=school(id)||'bell',year=constructionYear(b)
 c.textAlign='center';c.textBaseline='middle'
 function set(s,x,y,max,h,f,face=steel){
   c.font=(face==='italic'?'italic bold ':'')+h+'px '+(face==='italic'?foundry:face)
   c.fillStyle=f;c.fillText(s,x,y,max)
 }
 function wink(x,y,k,f){
   P(f,x-k,y,x-k*.24,y-k*.24,x,y-k*1.34,x+k*.24,y-k*.24,x+k,y,x+k*.24,y+k*.24,x,y+k*1.34,x-k*.24,y+k*.24)
 }
 function stud(x,y,f){O(x,y,3,f);L('#00000060',1.24,x-1.1,y+1.2,x+1.3,y-1.1)}
 function frame(bg,fg,inset=9){
   B(0,0,256,128,bg)
   c.lineWidth=1.57;c.strokeStyle=fg
   c.strokeRect(inset,inset,256-2*inset,128-2*inset)
 }
 function emboss(s,x,y,w,h,face,fg,shade){
   if(shade)set(s,x+1.1,y+2.6,w,h,shade,face)
   set(s,x,y,w,h,fg,face)
 }
 function flourish(y,f,a=1){
   for(const j of [-1,1]){
     c.save();c.translate(128+j*69,y);c.scale(j*a,1)
     L(f,1.2,-8,0,32,0)
     P(f,18,-3,23,-6,28,-3,25,-2)
     P(f,2,2,17,3,13,5,8,6)
     c.restore()
   }
 }
 if(block[id]){
   const [bg,fg,high,headline,line]=block[id],light=bg===linen||bg===straw||bg===buff
   const colour=light?fg:high
   frame(bg,high,7)
   if(['bagel','mill','spoon','apples','dugout','coops'].includes(id)){
     for(const y of [9,112])for(let i=0;i<24;i++)B(21+i*9,y+(i%2?3:0),5,4,high)
     for(const x of [21,235])wink(x,28,5,high)
   }else{
     for(const x of [16,240])for(const y of [15,113]){
       O(x,y,12,bg);O(x,y,6,high);O(x,y,3,bg)
     }
     flourish(28,high,.79)
   }
   set(headline,128,27,104,18,colour,steel)
   const brushwork=['owl','butter','bush','summit','spoon','chippy','mill'].includes(id)
   if(brushwork){c.save();c.translate(128,62);c.rotate(-.04);emboss(name,0,0,216,52,brush,fg,'#00000033');c.restore()}
   else emboss(name,128,62,221,38,slab,fg,'#0000003b')
   set(line,128,98,208,15,fg,'italic')
   return
 }
 if(dinner[id]){
   const [bg,high,fg,line]=dinner[id]
   frame(bg,high)
   c.lineWidth=.87;c.strokeRect(13,13,230,102)
   for(const x of [13,243])for(const y of [13,115]){O(x,y,13,high);O(x,y,11,bg);stud(x,y,high)}
   if(id==='dive'||id==='cottage11')loon(129,36,.41,high)
   else{flourish(29,high);wink(128,29,7,high);wink(116,29,2,fg);wink(140,29,2,fg)}
   const ornamental=id==='retreat'||id==='wool'||id==='covert'
   emboss(name,128,63,211,ornamental?41:35,ornamental?brush:slab,fg,'#00000088')
   set(line,128,97,196,15,high,'italic')
   return
 }
 if(harbour[id]){
   const [dark,light,line]=harbour[id]
   B(0,0,256,128,dark)
   O(47,49,29,light)
   B(0,78,256,50,'#35697a')
   for(let i=0;i<23;i++)B(i*39%232,84+(i*51)%42,25-i%6*3,1.7,light)
   P(dark,0,61,28,65,52,79,92,80,72,86,46,85,0,96)
   if(id==='lighthouse'||id==='lightkeeper'){
     P(linen,30,77,38,36,46,36,53,77)
     P(red,32,68,34,59,50,55,51,63)
     P(dark,31,30,42,21,53,30);B(34,30,16,9,dark);B(38,31,8,5,straw)
     P('#fff5bf9a',41,33,4,25,3,36)
   }else if(id==='reef'||id==='tuck'||id==='hut'){
     for(const [x,y,k] of [[19,72,64],[34,75,39],[49,81,54]])pine(x,y,k,dark)
   }else{
     P(dark,18,62,76,60,60,70,29,70);P(dark,45,56,45,24,25,56)
     P(id==='rescue'?dark:red,49,55,51,33,69,55)
   }
   B(91,82,149,29,dark)
   set(line,165,96,139,16,linen,brush)
   if(id==='boathouse'||id==='lightkeeper'||id==='rescue'){
     set('T U C K    •    '+year,165,22,132,12,light)
     emboss(name,164,51,148,37,slab,linen,ink)
   }else{
     set('L A K E   S U P E R I O R',164,23,137,11,light)
     set(name,165,52,147,32,linen,steel)
   }
   return
 }
 if(prints[id]){
   const [dark,accent,paper,line]=prints[id],light=paper===red?navy:paper
   frame(accent,dark)
   const bars=['prints','market','fix','granite','corral'].includes(id)
   if(bars){
     B(0,38,256,51,dark)
     for(let i=0;i<11;i++)B(25+i*20,34,12,2.3,dark)
     set('B E L L W E T H E R',128,22,135,12,dark)
     if(!plot(c,name,128,64,206,34,accent,paper,dark,id==='fix'?'wire':id==='granite'?'block':'slab',4.8))set(name,128,64,216,33,accent)
     set(line,128,103,208,17,dark,slab)
   }else{
     for(const x of [18,238])for(const y of [18,110])wink(x,y,3.8,dark)
     for(let i=0;i<30;i++)B(26+i*7,18,4,2.2,dark)
     c.save();c.translate(128,57);c.rotate(id==='kite'?.03:-.052)
     emboss(name,0,0,206,52,brush,dark,light)
     c.restore()
     set(line,128,99,205,14,dark,steel)
   }
   return
 }
 if(rooms[id]){
   B(0,0,256,128,id==='common'?tan:forest)
   const reverse=id==='common',fibre=reverse?forest:tan
   c.setLineDash([5,2]);c.lineWidth=1.1;c.strokeStyle=fibre
   c.strokeRect(10,10,236,108);c.setLineDash([])
   if(id==='harvey'||id==='lark'){
     for(const j of [-1,1])for(let i=0;i<2;i++){
       const y=63+j*(37+i*5)
       L(fibre,1.41,95,y,108,y-j*6)
       L(fibre,1.41,213,y-j*6,226,y)
     }
   }else if(id==='finch'||id==='gannet'){
     // Swallow tail and an old bit of school braid.
     P(fibre,28,25,65,25,65,112,46,102,28,112)
     B(31,25,31,71,forest)
   }else{
     for(const k of [-1,1])for(let n=0;n<5;n++){
       c.save();c.translate(49+k*(32+sin(n*PI/4)*9),97-n*15);c.rotate(k*.57);O(0,0,2.2,fibre,2.2);c.restore()
     }
   }
   arms(c,49,64,77,dept)
   set('BELLWETHER U.',160,30,128,14,fibre)
   set(name,160,63,146,35,reverse?cedar:linen,slab)
   set(rooms[id],161,95,141,15,fibre,brush)
   return
 }
 const note=lab[id]
 const stars=id==='astro'||id==='stars',bio=['field','glass','botany','orchid','aquatic','till'].includes(id)
 const sport=['ropes','rope','climber','bike','ranger','press'].includes(id)
 const dark=stars?'#122033':bio?buff:sport?forest:navy
 const fg=dark===buff?cedar:linen
 const accent=dark===buff?red:tan
 B(0,0,256,128,dark)
 if(sport){
   for(let i=0;i<7;i++)L('#00000022',5,-48+14*i,128,12+14*i,0)
   for(const x of [11,245])for(const y of [11,117])stud(x,y,tan)
   bell(c,47,64,68,dept)
 }else if(stars){
   for(let n=0;n<57;n++){
     const x=n*173%254,y=n*n*389%125
     if(x>70&&y>14&&y<114)continue
     O(x,y,.5+n%4*.291,linen)
   }
   for(let i=0;i<2;i++){
     c.save();c.translate(47,64);c.rotate(.3-i*1.95)
     c.strokeStyle='#acd7d7aa';c.lineWidth=1
     c.beginPath();c.ellipse(0,0,44,14,0,0,PI*2);c.stroke()
     O(i===1?-39:41,6,3,accent);c.restore()
   }
   arms(c,47,64,56,dept)
 }else if(id==='aquatic'){
   for(let j=0;j<4;j++){
     const k=j%2?1:-1
     c.save();c.translate(j%2?62:23,24+25*j);c.scale(k,1)
     P(blue,10,0,26,-9,26,9)
     O(0,0,16,blue,.45);O(-10,-1,2.8,buff);O(-10,-1,1.4,navy)
     L(turq,1,-3,-4,3,-4,14,0);c.restore()
   }
   arms(c,47,65,45,dept)
 }else if(id==='geology'){
   for(let j=0;j<8;j++)P([cedar,'#a45d44','#c09061',ink][j%4],0,19+11*j,41,32+11*j,86,15+11*j,86,29+11*j,40,44+11*j,0,32+11*j)
   arms(c,46,64,75,dept)
 }else if(bio){
   // Pressed specimens tucked into the corner of a buff case card.
   const n=id.length
   for(let j=0;j<3;j++){
     const x=16+j*12,y=23+j%2*27
     L(forest,2,60,134,29+j*18,75,x,y)
     if(id==='glass'||id==='field'){
       for(let i=0;i<8;i++){
         c.save();c.translate(x+i*1.2,y+i*6);c.rotate(i%2?.92:-.97);O(0,0,3,forest,2.8);c.restore()
       }
     }else{
       const count=id==='orchid'?3:id==='botany'?5:7
       for(let i=0;i<count;i++)O(x+sin(i*PI*2/count)*8,y+cos(i*PI*2/count)*8,6.6,j===0||n%3?red:forest)
       O(x,y,5,straw)
     }
   }
   arms(c,57,78,55,dept)
 }else{
   for(let i=0;i<16;i++){
     L('#c9e6db23',.7,i*16,0,i*16,128); L('#c9e6db23',.7,0,i*16,256,i*16)
   }
   arms(c,47,64,80,dept)
 }
 set(legacy[dept][0],162,25,131,14,accent)
 if(sport||id==='works'){
   plot(c,name,162,60,145,33,linen,tan,forest,sport?'race':'block',4.8)
 }else if(id==='stars'){
   set('MacLeod',162,47,138,21,fg,slab);set('Observatory',162,71,139,20,fg)
 }else set(name,162,58,148,30,fg,bio?slab:steel)
 set(note||'Per lacum',162,99,144,20,accent,brush)
}

