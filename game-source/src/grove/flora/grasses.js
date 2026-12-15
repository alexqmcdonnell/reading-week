// Grasses, sedges and reeds. One entry per atlas tile k.
const {PI}=Math
export default {
  // Meadow grass: a low, open tuft. The card's blades reached about
  // half its height, a few to .6, and spread nearly its full width.
  0:{name:'meadow grass',build(K,lod){
    const greens=['#5e7b37','#8ca64a','#9aaa4f','#718343','#92a254','#99a153','#778739']
    if(lod){
      // Five broad strokes keep the tuft's outline and its two tones.
      K.scatter(5,.2,(x,z,i,a)=>K.blade({x,z,yaw:a+K.range(-.4,.4),len:K.range(.46,.66),w:.2,
        lean:.34,bend:.7,seg:2,c0:'#5e7b37',c1:greens[1+i%5]}),.4)
      return
    }
    // Outer blades lie out and arch over; the middle stands. Seen from
    // above the tuft is a rosette, from the path a soft fan.
    K.scatter(15,.24,(x,z,i,a,t)=>{
      const tall=i%4===0
      K.blade({x,z,yaw:a+K.range(-.7,.7),len:(tall?.66:.5)*K.range(.74,1.08)*(1.08-.3*t),
        w:K.range(.07,.105),lean:.1+.42*t+K.range(0,.2),bend:K.range(.5,1.25)*(.5+t),
        twist:K.range(-.9,.9),seg:tall?4:3,c0:K.blend('#4f6a30',K.pick(greens),.35),c1:K.pick(greens)})
    },.8)
  }}
}
