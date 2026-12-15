// Hard enamel and brass. One die for each club, at the scale of a real
// 38 mm badge. Keep the motif legible even on the little receipt.
const {PI,sin,cos}=Math
const navy='#132937',milk='#fff6d6',ice='#abe0dc',saffron='#ffb435',trout='#e95034',coin='#ffe28a',black='#20242d',green='#027362',plum='#70254c'
const tints={
  pedal:['#11766e','#06403e'],paddle:['#286ca0','#183958'],hike:['#504975','#232e4f'],art:['#ba4953','#662138'],
  social:['#b24027','#91213b'],kitchen:['#923631','#5a2032'],photo:['#356885','#1f3644'],sport:['#1f707d','#164362'],
  wild:['#458572','#113f3b'],jump:['#2a6295','#173056'],sky:['#394d80','#161f3c'],music:['#8a3c64','#451f40']
}
const symbols=Object.keys(tints)
export const designs=Object.fromEntries(symbols.map((key,i)=>[key,(i%4*100/3).toFixed(3)+'% '+(i>>2)*50+'%']))
export function strike(c,key,size){
 const [colour,dark]=tints[key]||tints.pedal
 const linear=(x,y,u,v,colours)=>{
   const m=c.createLinearGradient(x,y,u,v)
   colours.forEach((c,i)=>m.addColorStop(i/(colours.length-1),c));return m
 }
 const stroke=(path,fill,edge,w=3.3)=>{
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(path)}
 }
 const circ=(x,y,r,fill,edge,w)=>{
    const q=new Path2D();q.arc(x,y,r,0,PI*2);stroke(q,fill,edge,w)
 }
 const art=(d,fill,edge,w)=>stroke(new Path2D(d),fill,edge,w)
 const line=(d,col,w=4)=>art(d,null,col,w)
 const star=(x,y,r,col=coin)=>{
    c.save();c.translate(x,y);c.scale(r*.02,r*.02)
    art('M0-50L9-11L40 0L9 11L0 50L-9 11L-40 0L-9-11Z',col)
    c.restore()
 }
 c.save();c.translate(size/2,size/2);c.scale(size/200,size/200)
 c.lineCap=c.lineJoin='round'
 // Baked sidewall, lathed bevel, two incised circles.
 const brass=linear(-65,-66,73,72,['#fff2b2','#efb353','#b46919','#ffdf7b','#fffed2','#bd731e','#ffcc58'])
 circ(0,1.25,98,'#6f401d',navy,1.5)
 circ(0,-1.7,96.4,brass,'#693517',1.6)
 c.translate(0,-1.7)
 circ(0,0,88,linear(-22,-113,27,66,[colour,colour,dark]),'#603a21',3)
 circ(0,0,82,null,brass,2)
 for(let j=0;j<36;j++){
   const a=PI*j/18
   circ(cos(a)*92,sin(a)*92,1.15,'#935221')
 }
 const pine=(x,y,h,tone=navy)=>{
    c.save();c.translate(x,y);c.scale(h/100,h/100)
    art('M0-100L-21-60L-12-63L-28-34L-17-37L-36-5L-5-12L-5 0L5 0L5-12L36-5L17-37L28-34L12-63L21-60Z',tone)
    c.restore()
 }
 const sun=(x,y,r)=>circ(x,y,r,saffron,coin,2.7)
 const sail=c=>{
   line('M-67 32Q-43 25-15 33T38 33T67 30',ice,3.5)
   line('M-52 45Q-40 42-14 46T48 44M-30 58Q-14 56-4 59T23 59',ice,3.8)
 }
 switch(key){
 case 'pedal':
   sun(6,-25,31)
   line('M-49-23L-23-23M-45-11L5-11M30-27L58-27',milk,3)
   line('M-37 53L37 53M-25 61L24 61',coin,2.5)
   for(const x of [-37,37]){
     circ(x,17,29,navy,coin,3.5)
     circ(x,17,22,dark,ice,3)
     circ(x,17,5.4,saffron)
   }
   for(const [t,s] of [[navy,12],[milk,6.8]]){
     line('M-37 17L-22-13L24-13L2 16L-37 17L-22-13L2 16M37 17L20-28L35-32M-22-13L-26-25M-36-25L-16-25',t,s)
   }
   circ(1,16,7,saffron,navy,3)
   break
 case 'paddle':
   sun(14,-25,28)
   pine(-33,0,56,ice);pine(-14,1,33);pine(-50,3,36,navy);pine(48,3,43,green)
   art('M-63-7Q0 9 63-7Q53 25 34 25H-34Q-53 25-63-7Z',trout,coin,4)
   line('M-54 4Q0 17 54 4',milk,3)
   sail(c)
   art('M-1 21L26-39L21-42L27-52L43-44L38-34L33-36L5 23L10 30L0 51L-21 41L-10 21Z',saffron,navy,3.5)
   line('M-10 34L-13 40M29-35L3 16',milk,3.2)
   break
 case 'hike':
   sun(29,-32,21)
   art('M-69 20L-26-51L1-9L15-30L65 22L44 44L-40 46Z',ice,milk,4)
   art('M-68 21L-37-9L-20-5L-25-30L3 2L14-12L33-3L65 22L44 48H-46Z',navy)
   art('M-64 23Q-43 1 0 14Q38 7 66 21Q0 117-64 23',green)
   art('M-35 56Q-30 43 6 37Q26 34 0 27Q-21 21-1 13Q-6 19 13 23Q47 34 14 44Q-3 51 2 64Z',coin)
   pine(-40,37,58,navy);pine(-55,29,38,navy);pine(47,33,58)
   break
 case 'art':
   art('M29 55C-14 82-70 45-63-6C-56-69 27-81 53-32Q66-4 36 4C7 10 43 44 29 55Z',milk,coin,4)
   circ(7,25,10,dark,navy,3)
   for(const [x,y,t] of [[25,-27,trout],[-6,-39,saffron],[-36,-22,green],[-41,9,'#23568e'],[-24,35,plum]])circ(x,y,10.4,t,navy,2.8)
   art('M-4 3L48-45Q54-50 49-41L10 14Z',saffron,navy,3.5)
   art('M-11 10L2-2L13 11L-2 23Z',ice,navy,3.4)
   art('M-4 15Q-17 6-23 32Q0 32 2 20Z',trout,navy,3.4)
   star(53,12,13)
   break
 case 'social':
   sun(3,-17,43)
   art('M-57 21Q-38-3-9 13Q8 18 2-7Q-4-37 13-43Q30-51 40-32L61-26L54-19L31-22Q22-18 27 5Q36 32 16 44Q-18 58-64 22Z',black,coin,4)
   art('M11-31Q14-23 31-31Q31-19 14-19Z',milk)
   circ(25,-35,2.7,milk)
   art('M-59 20Q-44 1-17 14T29 13Q34 37 4 46Q-31 53-59 20',milk)
   art('M-55 22Q-17 1-9 22Q-10 42-55 22',ice,navy,3)
   art('M4 19C-5 4-21 22 4 36C28 20 12 6 4 19',trout,navy,2.8)
   line('M-32 53Q-15 57 24 54M-11 63H8',ice,3)
   star(-48,-21,14)
   break
 case 'kitchen':
   circ(1,36,6,coin)
   art('M-39 15Q-38 35-14 41H13Q35 29 36 8L42-8H-45Z',milk,coin,4)
   art('M43-5C78-13 71 30 26 28L31 17C60 17 59 1 39 4Z',milk,coin,3)
   art('M-48-6Q-14-21 39-8Q22 7-48-6',navy,coin,3)
   for(let j=-1;j<=1;j++){c.save();c.translate(j*19,-19+Math.abs(j)*7);line('M0-7C10-20-12-19 0-39',milk,5.1);c.restore()}
   art('M-4 12L0 5L3 12L9 9L7 17L17 16L10 25H1V33H-2V25L-14 16L-5 17L-6 9Z',trout)
   line('M-47 43Q-3 58 43 43M-28 56H23',saffron,5)
   break
 case 'photo':
   art('M-61-23H-31L-21-38H20L29-23H61V36H-61Z',milk,coin,4)
   art('M-60-9H60V26H-60Z',trout)
   circ(0,3,34,navy,brass,5)
   circ(0,3,23,'#24708b',milk,4);circ(0,3,13,navy)
   circ(-7,-5,7.6,milk);circ(10,11,3.1,ice)
   line('M40-16H51M-50-30H-37',navy,6)
   star(43,-43,15,milk);star(-42,46,10)
   break
 case 'sport':
   for(const s of [-1,1]){
      c.save();c.scale(s,1)
      art('M18-24L68-40L56-22L68-22L56-5L62-5L31 19Z',milk,coin,4)
      line('M37-13L56-20M40 0L55-6',dark,3.6);c.restore()
   }
   circ(0,5,42,trout,coin,4)
   line('M-41 5H41M0-35V45M-26-25Q-6 6-26 35M26-25Q6 6 26 35',navy,4.8)
   star(0,-55,12)
   break
 case 'wild':
   for(const s of [-1,1]){
    c.save();c.scale(s,1);pine(47,20,42,ice);pine(57,25,28)
    c.restore()
   }
   art('M-36 28C-36 15-14-12 0-12C14-12 36 15 36 28Q35 41 15 38Q0 32-15 38Q-35 42-36 28',saffron,coin,4)
   for(const x of [-33,-12,12,33]){
      c.save();c.translate(x,Math.abs(x)<20?-36:-21);c.rotate(.013*x);c.scale(.74,1)
      circ(0,0,14,saffron,coin,4);c.restore()
   }
   line('M-29 55Q0 41 29 55',ice,3)
   break
 case 'jump':
   for(const dx of [0,1,2,3])line('M'+(-59+dx*13)+' '+(-4+dx*16)+'l26 -21',dx%2?ice:coin,5)
   art('M-51 30L6-26L-14-32L46-50L37 15L24-5L-34 49Z',saffron,navy,6)
   line('M-43 28L13-29L-6-34L41-46',milk,4.6)
   star(-17,-45,13);star(33,39,20,milk);star(56,15,8)
   break
 case 'sky':
   for(const [x,y,r] of [[-49,-21,11],[34,-37,15],[49,10,9],[3,-56,6],[-24,-49,5],[-52,34,6]])star(x,y,r)
   art('M-5-46L5-18L34-16L12 3L20 32L-5 16L-30 32L-22 3L-44-16L-15-18Z',saffron,coin,4)
   line('M-26-10L-9-11L-5-23',milk,3)
   art('M-26 45Q16 50 53-11Q30 60-26 57Z',milk)
   break
 case 'music':
   circ(0,0,58,black,brass,4)
   for(let j=0;j<5;j++)line('M'+(-45+j*4)+' -4Q'+(-42+j*4)+' '+(-33+j*4)+' -17 '+(-45+j*4),colour,2.3)
   circ(0,0,24,trout,coin,3);circ(0,0,5,black)
   art('M-23 20V-24L33-38V22C30 40 0 42 4 25Q8 13 23 15V-17L-13-8V31C-19 51-46 50-44 34Q-42 21-23 20Z',milk,navy,4)
   star(50,-31,9)
 }
 // A shallow lens above the enamel and a thin reflected line on the rim.
 c.save()
 c.beginPath();c.arc(0,0,86,0,2*PI);c.clip()
 c.rotate(-.32)
 const varnish=linear(0,-86,0,86,['#fffffad4','#fffde41b','#fff7c000','#fff6ce0c','#fffcd850'])
 circ(0,0,89,varnish)
 art('M-76-13Q-12-5 74-17L61-78L-66-97Z','#fffdea12')
 c.restore()
 line('M-75-40Q-51-83-8-85','#ffffd3b8',2.4)
 star(-67,-57,9,'#fffef1')
 c.restore()
}
