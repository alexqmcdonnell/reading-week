// Fold the outer edge first so each inside panel carries the parts already
// folded onto it. Reset to the uncreased shape before every operation.
import * as T from '../vendor/three.module.js'
import {Boards,V,PI,cos,sin,smooth,mix,colours as C} from '../lake/kit.js'

const hinges=[
   [1.96,.048,1.063,.728,.928],
   [1.35,.118,-2.483,.529,.852],
   [.46,.12,1.384,.414,.756]
]
function pleats(panel,side){
   const g=panel.geometry,p=g.attributes.position
   const neutral=p.array.slice()
   p.setUsage(T.DynamicDrawUsage)
   g.computeBoundingSphere()
   g.boundingSphere.center.set(0,0,0);g.boundingSphere.radius=3.27
   let previous=1
   function move(t){
     if(previous>=.928&&t>=.928||previous===t)return
     p.array.set(neutral)
     for(const [x,y,angle,start,end] of hinges){
       const k=1-smooth(start,end,t)
       if(k<=0)continue
       const c=cos(k*angle),s=sin(k*angle)
       for(let i=0;i<p.count;i++){
          if(neutral[3*i]*side<=x+.0001)continue
          const a=p.getX(i)*side-x,b=p.getY(i)-y
          p.setXY(i,side*(x+a*c-b*s),y+a*s+b*c)
       }
     }
     p.needsUpdate=true
     g.computeVertexNormals()
     previous=t
   }
   return move
}

// A little folded handbill. Its silver inner ridge slips into the pocket
// at the nose of the newsprint sheet as the outer pleats are released.
function dart(){
 const a=new Boards()
 const paper=0xf6efcf,ink=0x184343,fire=0xc93619,glaze=0xe0ebef
 const nose=[0,.081,-1.37],bottom=[0,-.401,.91],heel=[0,.066,.756]
 for(const s of [-1,1]){
    const corner=[.229*s,.153,.963]
    const tip=[1.28*s,.291,1.1]
    const slope=(u,v,w)=>u.map((x,i)=>mix(x,v[i],w))
    const upper=slope(nose,tip,.864),inner=slope(corner,tip,.703)
    a.quad(nose,heel,bottom,nose,fire)
    a.quad(nose,bottom,corner,nose,glaze)
    a.quad(nose,corner,inner,nose,s<0?C.honey:0xffdd65)
    a.quad(nose,inner,tip,nose,paper)
    const fin=[1.257*s,.51,1.148]
    a.quad(upper,tip,fin,upper,fire)
    a.quad(slope(nose,tip,.68),upper,fin,fin,ink)
    const tail=slope(corner,inner,.54)
    const streak=slope(nose,tail,.241),jot=slope(corner,tail,.81)
    const raise=v=>[v[0],v[1]+.008,v[2]]
    a.quad(raise(streak),raise(jot),raise(tail),raise(streak),ink)
    for(let j=0;j<3;j++){
       const u=.69+.11*j
       a.quad(raise(slope(nose,corner,u)),raise(slope(nose,corner,u+.033)),
         raise(slope(nose,tail,u+.033)),raise(slope(nose,tail,u)),paper)
    }
 }
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x543309})
 const mesh=a.mesh('Newsboy • folded guide',mat)
 const p=mesh.geometry.attributes.position,source=p.array.slice()
 p.setUsage(T.DynamicDrawUsage)
 // Hinge the wings along the two fold lines running from the tip to the
 // trailing corners. Each triangular face keeps all three edge lengths.
 const axis=V(),d=V()
 function pose(t){
    const opening=smooth(.023,.237,t),closed=smooth(.383,.656,t)
    mesh.visible=closed<.997
    if(!mesh.visible)return
    mesh.scale.setScalar(.052+.948*(1-closed))
    mesh.position.set(0,.084+.26*closed,-1.234*closed)
    mesh.rotation.set(.19*sin(PI*opening),0,.14*sin(t*17)*(1-closed))
    const angle=.185+1.201*(1-opening)+1.225*closed
    for(let i=0;i<p.count;i++){
       const x=source[3*i],y=source[3*i+1],z=source[3*i+2]
       const s=x<0?-1:1
       if(s*x<=.229*(z-nose[2])/(.963-nose[2])+.0007)continue
       axis.set(.229*s,.153-nose[1],.963-nose[2]).normalize()
       d.set(x,y-nose[1],z-nose[2]).applyAxisAngle(axis,s*angle)
       p.setXYZ(i,d.x,d.y+nose[1],d.z+nose[2])
    }
    p.needsUpdate=true
    mesh.geometry.computeVertexNormals()
 }
 return {mesh,pose}
}

export function folding(root,joint,bar,leaves,tails){
 const guide=dart(),creasing=leaves.map((sheet,i)=>pleats(sheet,i?1:-1))
 const pinPos=V(),pivot=V(0,1.9,-.18)
 joint.add(guide.mesh)
 function pose(u,p,pin){
    const go=smooth(.018,.519,u)
    const turn=sin(PI*go)
    const finish=smooth(.431,.845,u)
    const paper=smooth(.243,.585,u)
    if(go<1){
       if(pin){
          pin.getWorldPosition(pinPos)
          root.worldToLocal(pinPos)
       }else pinPos.set(-.07,1.147,.248)
       joint.position.lerpVectors(pinPos,pivot,go)
       joint.position.x-=turn*.619
       joint.position.y+=turn*.338+.247*go*(1-finish)
       joint.position.z+=turn*.531
    }else{
       joint.position.copy(pivot)
       joint.position.y+=.247*(1-finish)
    }
    joint.rotation.set(p.glidePitch*go+turn*.811,(-PI/2+.01)*(1-go),-p.glideRoll*go-.306*turn,'YXZ')
    joint.scale.setScalar(.036+.233*smooth(.002,.178,u)+.731*smooth(.338,.889,u))
    guide.pose(u)
    bar.visible=paper>.073
    bar.scale.setScalar(.041+.959*paper)
    tails.mesh.visible=u>.74
    for(let i=0;i<leaves.length;i++){
       const panel=leaves[i]
       panel.visible=paper>.004
       panel.scale.setScalar(.019+.981*paper)
       const r=panel.children[0]
       if(r)r.visible=u>.832
       creasing[i](u)
    }
 }
 return pose
}
