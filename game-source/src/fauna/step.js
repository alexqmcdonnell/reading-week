// Shared by the legs and the snow. Local −Z faces forwards. The length
// of a stance is a distance along the ground, even on the smaller foxes.
const {sin,cos,max,PI}=Math
export function paw(n,i,out){
 const large=n.kind==='moose',side=(i&1)?1:-1,rear=i>=2
 const reach=large?.973:.368,travel=large?1.81:.63
 const support=reach/travel
 const a=(n.stride/travel+(side<0?.5:0)+(rear?(large?.193:.471):0))%1
 const flight=max(0,(a-support)/(1-support))
 const sweep=flight>0?.5-flight*flight*(3-2*flight):a/support-.5
 out.x=side*(large?.213:.076)
 out.z=large?rear?.684:-.572:rear?.184:-.189
 let p=out.z+sweep*reach*n.step/n.scale
 if(large&&!rear){
   // One forehoof eases forward for low browse.
   p+=side*n.graze*n.graze*.32
 }else if(!large&&n.leap){
   // Uncoil from the hindquarters and tuck both front paws.
   p+=n.leap*(rear?.149*cos(n.pounce*PI):-.076*cos(n.pounce*PI*2))
 }
 out.p=p
 out.up=sin(PI*flight)*n.step
}

