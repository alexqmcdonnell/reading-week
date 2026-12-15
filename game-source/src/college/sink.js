// During a roof and wall survey, mouldings can be postponed but must not
// change the order of random calls. This lightweight workbench keeps
// the silhouette's upper bound without tessellating any secondary trim.
const {max,hypot,abs}=Math
export class Height {
 constructor(){this.v=0;this.crest=0}
 face(){return this}
 q(a,b,c,d){this.crest=max(this.crest,a[1],b[1],c[1],d?d[1]:0)}
 panel(x,y,z,w,h){this.crest=max(this.crest,y+h*.5)}
 box(x,y,z,w,h){this.crest=max(this.crest,y+h*.5)}
 cut(a,b,c,d){this.crest=max(this.crest,a[1],b[1],c[1],d?d[1]:0)}
 round(x,y,z,r){this.crest=max(this.crest,y+r)}
 bar(x,y,u,v,z,w){this.crest=max(this.crest,max(y,v)+abs(u-x)*w*.5/(hypot(u-x,v-y)||1))}
 turn(x,y,z,r,t,h){this.crest=max(this.crest,y+h)}
}
export const muted={
 v:0,face(){return this},q(){},panel(){},box(){},cut(){},round(){},bar(){},turn(){}
}
