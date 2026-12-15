// Samplers on Anya's workbench follow places the wearer has visited.
// The brass fasteners on a card open the first time you walk inside.
export const threads=[0x142b38,0xffefc5,0xffaa22,0xe83332,0x39b18c,0x5499e0,0xbd74dd]
export const colours=threads.map(c=>'#'+c.toString(16).padStart(6,'0'))
export const samples=[
 ['October','sleeves',3,[
  '0003000','0303030','0333330','3033303','3333333','0033300','0003000']],
 ['Tall order','mugs',1,[
  '0010100','0101000','0000000','0333330','0111111','0111101','0011110']],
 ['One more page','archives',1,[
  '0000000','0110110','1211121','1211121','1211121','0221220','0002000']],
 ['New leaf','glass',4,[
  '0002000','0044400','0404040','0004000','4444444','0404040','0004000']],
 ['North Light','lighthouse',1,[
  '0002000','0022200','2201022','0033300','0011100','0033300','0555550']],
 ['Golden hour','pond',2,[
  '0222000','2222010','2222112','0220100','0111100','5555555','0555550']],
 ['Star Fisher','stage',2,[
  '0002000','0002000','2222222','0222220','0022200','0220220','0200020']]
].map(([name,place,colour,rows],i)=>({name,place,colour,word:rows.join(''),stamp:'mended-'+i}))
export const bobbinX=i=>413+(i-3)*82
// If the design diverges, leave the customer room to improvise. Removing
// an accidental extra stitch immediately reveals the missing knots again.
export function mending(q){
 const motif=samples[q.sample]
 if(!motif)return false
 for(let i=0;i<49;i++)if(q.cells[i]&&q.cells[i]!==+motif.word[i])return false
 return true
}
export function pattern(q,i,complete=false){
 const motif=samples[i]
 q.sample=i;q.paint=motif.colour
 q.cells=motif.word.split('').map(Number)
 if(complete){q.x=3;q.y=3;return}
 const knots=[]
 for(let j=0;j<49;j++)if(q.cells[j]===motif.colour)knots.push(j)
 const fix=Math.min(5,Math.ceil(knots.length*.42))
 for(let n=fix-1;n>=0;n--){
   const j=knots[Math.floor((n+.61)*knots.length/fix)]
   q.cells[j]=0;q.x=j%7;q.y=j/7|0
 }
}
