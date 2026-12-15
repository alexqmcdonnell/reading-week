// Pocket dress forms, cut to match the jackets on the rails. Keep these
// tiny enough to draw six in the bag without a second 3D preview pass.
const ink=n=>'#'+n.toString(16).padStart(6,'0')
export function coat(v){
 const trim=ink(v.trim),rib=ink(v.sleeve)
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
 const seam=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
 const side=[
   path('M22 10 Q10 10 7 24 L1 46 Q5 52 12 50 L23 25Z',rib),
   v.uniform?seam('M7 25L17 29 M8 22L19 26',trim,2):'',
   path('M2 46 L13 49 L11 54 L1 51Z',trim),
   v.uniform?seam('M2 49L12 52','#dfbd86',1.6):'',
   path('M18 16Q22 36 12 49L15 31Z','#0917274f')
 ].join('')
 const jacket=[
   v.hood?path('M16 13 Q12 0 32 1Q52 0 48 13Z',trim):'',
   side,'<g transform="translate(64 0) scale(-1 1)">'+side+'</g>',
   path('M15 12L26 8H38L49 12L46 23L48 50Q48 58 32 58Q16 58 16 50L18 23Z',v.swatch),
   v.striped?seam('M18 23H46M17 33H47 M17 38H47','#fff1cf',2)+seam('M18 28H46',trim,2):'',
   path('M16 12 Q27 38 46 23 L48 50Q48 58 32 58Q16 58 16 50L18 23Z','#2613181c'),
   seam('M32 12V56 M27 39L19 46 M37 39L45 46',trim,2.4),
   v.uniform?'<path d="M32 18V49" stroke="#edc888" stroke-width="2.55" stroke-dasharray=".4 5.6" fill="none"/>':'',
   path('M16 50Q32 55 48 50V56Q32 61 16 56Z',trim),
   v.uniform?seam('M17 54Q32 58 47 54','#dfbd86',1.7):'',
   v.striped?'':path('M37 21H44V25Q43 29 40.5 29Q37 28 37 25Z','#dfbd86'),
   seam('M24 10Q32 16 40 10',trim,7),
   seam('M24 8Q32 12 40 8',ink(v.wool),6),
   v.hood?seam('M27 14V24 M37 14V24','#ffeccd',1.5):''
 ].join('')
 return '<svg class="sewn" aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round">'+jacket+'</svg>'
}
