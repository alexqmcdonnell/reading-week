import {sketch,frost} from './shortbread.js'
// Pantry enamel. Keep the dark key line against paper, a warm outer
// rim against spruce and enough open space to read on a phone at 20px.
const ink='#193035',cream='#ffedbc',milk='#fff8df',gold='#ffbf38',butter='#ffe167',
 rose='#bf372e',orange='#ef762a',spruce='#157068',leaf='#89b73e',lake='#4cb5cf',
 bean='#742f25',dough='#f09d3f',honey='#ef8f19'
const path=(d,fill,outline=ink,width=2.15)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+outline+'" stroke-width="'+width+'"/>'
const stroke=(d,c=ink,w=1.8)=>path(d,'none',c,w)
const shape=(d,c)=>path(d,c,'none',0)
const body=(d,c)=>stroke(d,milk,4.45)+path(d,c)
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const oval=(x,y,rx,ry,c,out='none',width=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+out+'" stroke-width="'+width+'"/>'
const disk=(x,y,r,c)=>dot(x,y,r+2.25,milk)+dot(x,y,r+1,ink)+dot(x,y,r,c)
const stalk=stroke('M17 10Q15 6 19 4 M24 10Q21 6 25 4',milk,4.6)+stroke('M17 10Q15 6 19 4 M24 10Q21 6 25 4',ink,1.9)
const mark=shape('M20 12l2 4 2-1-1 4 4-2-1 3 2 1-6 4h-1v3h-2v-3h-1l-6-4 2-1-1-3 4 2-1-4 2 1z',rose)
function cup(c){
 return stalk+stroke('M25 17Q36 12 36 21Q36 27 26 29',milk,8)+stroke('M25 17Q36 12 36 21Q36 27 26 29',ink,5.5)+
 stroke('M25 17Q36 12 36 21Q36 27 26 29',c,2.28)+
 body('M5 15Q16 10 28 15L27 27Q27 34 16 34Q6 34 6 27Z',c)+
 oval(16.5,15.5,11.5,3.2,bean,ink,1.55)+stroke('M8.5 20L9 26',cream,1.85)
}
function leafMark(x,y){
 return '<g transform="translate('+x+' '+y+')">'+path('M0 5Q-7-3 7-6Q8 5 0 5Z',leaf,ink,1.5)+stroke('M-2 6L3 0',spruce,1.4)+'</g>'
}
function glass(c){
 return body('M7 10Q19 6 32 10L29 32Q19 36 10 32Z',milk)+
 shape('M9 15Q16 16 30 14L28 31Q20 35 11 31Z',c)+
 oval(19.5,10.4,12.3,3,milk,ink,1.75)+stroke('M13 18L14.2 28',cream,2.2)
}
function paper(c){
 return body('M9 11H31L28 34Q20 38 12 34Z',c)+
 path('M7 9L10 8L11 5Q20 3 29 5L30 8L33 9L32 13H8Z',milk)+
 path('M9 17L31 16L30 28H10Z',cream,ink,1.24)
}
function scoop(c){
 return body('M4 16Q20 4 36 16C34 29 28 34 20 34Q7 34 4 16Z',c)+
 oval(20,16,15.7,6.2,milk,ink,1.86)
}
const art={
 coffee:()=>cup(spruce)+dot(17.5,25.7,5.54,gold)+shape('M11 27Q14 23 18 25Q18 19 21 22L24 23L21 24L22 27Z',ink),
 birch:()=>paper(cream)+shape('M10 17L31 16L30 28H11Z',spruce)+stroke('M13 21H19 M23 25H28 M20 18H24 M15 26H18',milk,1.95),
 tea:()=>cup(lake)+path('M17 16L24 18L24 25','none',milk,1.75)+path('M20 24L25 22L28 24L27 31H21Z',gold,ink,1.48),
 cider:()=>glass(honey)+stroke('M21 13L28 4',milk,6.53)+stroke('M21 13L28 4',bean,3.85)+dot(25,23,5,rose)+leafMark(25,16),
 fizz:()=>glass(orange)+stroke('M22 20L25 7L33 4',milk,6.12)+stroke('M22 20L25 7L33 4',rose,3)+dot(19,28,1.4,cream)+dot(24,24,2,cream)+dot(18,21,1.5,cream),
 flatWhite:()=>stroke('M29 16Q38 14 36 22Q35 27 28 26',milk,9)+stroke('M29 16Q38 14 36 22Q35 27 28 26',ink,6)+stroke('M29 16Q38 14 36 22Q35 27 28 26',rose,2.5)+
 disk(17,20,14,rose)+dot(17,20,12,milk)+dot(17,20,10,'#b85e29')+shape('M17 29Q4 18 12 15Q15 13 17 16Q21 11 24 17Q25 21 17 29Z',milk),
 mapleCoffee:()=>paper(rose)+'<g transform="translate(5 6) scale(.77)">'+mark+'</g>',
 honeyTea:()=>cup(gold)+path('M12.5 24L16 21L21 22L22.5 27L19 30L14 29Z',honey,bean,1.4)+stroke('M18 16L22 14L32 9',bean,2.3),
 tart:()=>body('M4 15L7 11L14 9L20 7L26 9L33 11L36 15L31 29Q20 35 9 29Z',dough)+oval(20,15,13,5.4,bean)+
 stroke('M7 18L10 20L15 19L20 21L25 19L30 20L33 18',butter,2.62)+stroke('M13 23L14 28 M20 24V30 M27 23L26 28','#b45620',2.3)+stroke('M14 14Q19 12 23 13',honey,2.25),
 bagel:()=>body('M4 22C0 8 21 1 32 11Q36 14 36 20C36 33 13 41 4 26ZM15 20Q21 23 25 16Q19 12 15 20Z',dough)+
 stroke('M5 22C11 32 30 28 35 19','#ab5324',2.8)+stroke('M9 16L11 14 M14 10L16 11 M24 10L25 12 M29 14L31 15 M27 21L29 20 M12 22L14 24',cream,2),
 pretzel:()=>{
   const d='M10 30C19 26 22 9 29 10C39 12 38 33 20 31C2 34 1 11 11 10C18 9 19 25 30 30'
   return stroke(d,milk,11)+stroke(d,ink,8.5)+stroke(d,dough,5.2)+stroke('M8 15L7 17 M28 13L30 13 M17 30L19 29 M18 16L19 18',milk,1.52)
 },
 pie:()=>body('M4 22L24 7Q34 9 36 16L33 29L5 32Z',dough)+shape('M5 24L33 19L32 27L6 30Z',rose)+
 stroke('M5 22L35 17 M7 31L33 28',butter,2.72)+stroke('M12 17L24 20 M18 12L30 18 M16 20L26 10',bean,1.76)+stroke('M10 26L14 25',milk,1.59),
 soup:()=>stroke('M24 17L33 4',milk,6.52)+stroke('M24 17L33 4',ink,3.26)+scoop(rose)+oval(20,16.6,13,4.22,honey)+
 dot(12,16,2.1,leaf)+dot(23,15,2.7,cream)+dot(17,18,1.43,spruce)+stroke('M10 23L12 27L15 29',cream,1.6),
 fish:()=>body('M4 18Q16 5 29 16L36 12L34 21L36 29L28 24Q15 34 4 21Z',lake)+
 shape('M6 21Q18 25 28 19L28 23Q16 31 6 21Z',cream)+dot(11,18,2,ink)+stroke('M15 15Q20 20 15 25 M20 17L24 19L21 21',ink,1.84),
 honey:()=>body('M11 7H29L29 12Q36 16 33 29Q32 35 20 35Q7 35 7 29Q4 16 11 12Z',honey)+
 path('M9 6Q20 4 31 6L31 11H9Z',rose)+shape('M8 19H32V30H8Z',cream)+oval(20,24,8,4.6,darkHoney())+
 stroke('M17 22V26 M21 21V27',butter,2.9)+oval(18,19.5,3,3,milk,ink,1),
 taffy:()=>stroke('M14 35L24 10',milk,8)+stroke('M14 35L24 10',ink,5.9)+stroke('M14 35L24 10',cream,3)+
 body('M14 23Q10 20 15 16L16 12L19 7Q24 1 32 9L32 14L30 20L27 25Q20 29 14 23Z',honey)+
 stroke('M18 9Q25 8 31 15 M15 15Q22 14 28 21 M14 21Q23 19 26 25',bean,1.9)+stroke('M20 12L25 13 M19 18L23 19',butter,2.52),
 shortbread:motif=>{
    const dots=sketch(motif)
    let letters=''
    const coords=q=>Math.round(20+q.x*21)+' '+Math.round(20+q.z*21)
    if(dots){
      let path='',tone=-1
      for(let j=1;j<dots.length;j++){
        const q=dots[j]
        if(tone!==q.i){
          if(path)letters+=stroke(path,'#'+frost[tone][1].toString(16).padStart(6,'0'),1.94)
          path='M'+coords(dots[j-1]);tone=q.i
        }
        path+='L'+coords(q)
      }
      letters+=stroke(path,'#'+frost[tone][1].toString(16).padStart(6,'0'),1.94)
    }else letters=stroke('M20 7L23 15L32 16L25 22L28 31L20 25L12 31L15 22L8 16L17 15Z',milk,2.86)
    return disk(20,20,15.7,bean)+dot(20,20,14.4,dough)+letters
 },
 cookie:()=>disk(20,20,15,dough)+stroke('M8 24Q13 36 28 30',maple(),2.3)+[[13,12,3],[23,10,2],[29,19,3],[24,27,3],[17,21,3.4],[10,23,1.96]].map(([x,y,r])=>dot(x,y,r,bean)).join(''),
 apple:()=>body('M20 11C6 4-1 21 11 33Q15 37 20 34Q28 38 33 27C40 11 30 6 20 11Z',rose)+stroke('M20 13L17 5',milk,4.21)+stroke('M20 13L17 5',ink,2.7)+leafMark(23,7)+stroke('M11 16L9 20',cream,2.78),
 sandwich:()=>body('M5 23H35L32 30Q29 35 9 32Z',dough)+path('M3 23L10 19L32 18L36 24L30 27L19 25L12 28Z',leaf)+
 path('M5 19L31 13L36 19L28 26L16 22L7 25Z',butter)+path('M4 19Q7 6 21 7Q32 7 36 18Q21 23 4 19Z',dough)+
 stroke('M11 15L14 13 M17 10L20 11 M23 14L26 13 M29 16L31 16',milk,2),
 toast:()=>body('M8 32L8 20Q0 15 6 10C14 2 33 6 36 14Q37 19 31 21L30 34Z',dough)+
 shape('M11 29L12 18Q1 8 22 9Q35 10 28 19L27 30Z',cream)+stroke('M12 19L18 17L26 19 M12 25Q19 23 27 26',maple(),2.57)+path('M16 15L23 13L26 19L19 21Z',butter,bean,1.6),
 picnic:()=>body('M4 10Q20 20 35 10C37 35 5 37 4 10Z',rose)+shape('M6 12Q20 20 33 12C32 30 8 31 6 12Z',cream)+stroke('M10 16Q12 25 16 20Q18 14 20 19Q24 27 27 17Q30 14 31 17',honey,3.32)+leafMark(19,8),
 sap:()=>stroke('M7 21C4 1 33 0 33 21',milk,5)+stroke('M7 21C4 1 33 0 33 21',ink,2.4)+
 body('M6 16L10 33Q20 37 30 33L34 16Z',lake)+oval(20,16,14,4,milk,ink,1.8)+'<g transform="translate(7 13) scale(.65)">'+mark+'</g>',
 egg:()=>body('M20 4C27 4 34 18 33 25C32 39 7 39 7 23C7 15 14 4 20 4Z','#eab07a')+stroke('M17 10Q13 14 13 19',milk,2.5)+dot(23,24,1.7,bean)+dot(19,27,1.45,bean)+dot(24,29,1.2,bean),
 fishToken:()=>body('M4 9L36 9V16Q29 20 36 24V31H4L4 24Q11 20 4 16Z',butter)+shape('M10 20Q16 12 23 19L27 16V24L23 21Q16 28 10 20Z',spruce)+dot(14,20,1,cream)+stroke('M27 11V13 M27 27V29',rose,2)
}
function maple(){return '#b04d24'}
function darkHoney(){return '#673318'}
const cache=new Map()
let last
export function icon(key,motif){
 if(key==='shortbread'&&motif!==last){cache.delete(key);last=motif}
 if(typeof key!=='string'||!Object.hasOwn(art,key))return ''
 if(!cache.has(key))cache.set(key,'<svg class="glyph food-glyph" aria-hidden="true" viewBox="0 0 40 40" stroke-linecap="round" stroke-linejoin="round">'+art[key](motif)+'</svg>')
 return cache.get(key)
}
