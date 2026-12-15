// Bone groups in a single small mesh per species. There is no draw
// call for an individual stripe, feather, limb, wing or eye.
import * as T from '../vendor/three.module.js'
import {Batch,vertexIO,fragmentIO,finish} from './light.js'
import {random} from './leafprint.js'
import {chipmunk,songbird,butterfly,monarch,beaver,lodge} from './naturalist.js'
const vert=vertexIO+`
 mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
   vec3 p=position,N=normal;
   float bone=traits.x;
   float kind=traits.y;
   float beat=branch.x,look=branch.y,nod=branch.z;
   float busy=branch.w;
   float rise=tint.w;
   float side=sign(p.x);
   // The striped ground squirrel can stand on its haunches, bound
   // through the grass, or settle back to shell an acorn.
   if(kind<.5){
     if(bone==1.){
       vec3 pivot=vec3(0.,.128,-.099);
       p-=pivot;
       mat2 a=spin(look),b=spin(nod-.43*rise);
       p.yz=b*p.yz;N.yz=b*N.yz;
       p.xz=a*p.xz;N.xz=a*N.xz;
       p+=pivot;
     }
     if(bone==2.){
       float d=clamp((p.y-.083)*6.52,0.,1.);
       vec3 pivot=vec3(0.,.084,.108);
       p-=pivot;
       mat2 a=spin((.221*sin(beat)+.524*rise)*d+.735*busy);
       p.yz=a*p.yz;N.yz=a*N.yz;
       float swish=sin(beat*.73+3.22*d)*.031;
       p.x+=swish*d;
       p+=pivot;
     }
     if(bone==3.)p.z+=side*sin(beat)*busy*.056;
     if(bone==4.){
       p-=vec3(0.,.097,-.049);
       mat2 reach=spin(.92*rise+.92*side*sin(beat)*busy);
       p.yz=reach*p.yz;N.yz=reach*N.yz;
       p+=vec3(0.,.097,-.049);
       p.x*=1.-rise*.43;
     }
     if(bone==5.){
       vec3 acorn=vec3(0.,.056,-.128);
       p=(p-vec3(0.,.141,-.169))*smoothstep(.71,.98,rise)+acorn;
     }
     if(bone==0.||bone==1.||bone==4.||bone==5.){
       vec3 pivot=vec3(0.,.068,.076);
       p-=pivot;
       mat2 sit=spin(.713*rise+.094*sin(beat)*busy);
       p.yz=sit*p.yz;N.yz=sit*N.yz;
       p+=pivot;
     }
   }else if(kind<1.5){
     // A sharp peck is separate from the tilt of the whole body.
     if(bone==1.){
       vec3 pivot=vec3(0.,.149,-.061);
       p-=pivot;
       mat2 a=spin(look),b=spin(nod+.163*rise);
       p.yz=b*p.yz;N.yz=b*N.yz;
       p.xz=a*p.xz;N.xz=a*N.xz;
       p+=pivot;
     }
     if(bone==2.){
       vec3 hinge=vec3(side*.057,.134,-.009);
       p-=hinge;
       float stroke=sin(beat-1.61*abs(p.x));
       mat2 a=spin(side*(.142+stroke*1.026*busy));
       p.xy=a*p.xy;N.xy=a*N.xy;
       p=hinge+p*rise;
     }
     if(bone==3.){
       vec3 hip=vec3(side*.021,.073,.004);
       p-=hip;
       mat2 feet=spin(-1.33*rise);
       p.yz=feet*p.yz;N.yz=feet*N.yz;
       p=hip+p;
     }
   }else if(kind<2.5){
     if(bone==2.){
       vec3 hinge=vec3(side*.004,.017,.001);
       p-=hinge;
       float stroke=sin(beat+.392*p.z);
       mat2 a=spin(side*(.632+stroke*mix(.33,1.069,busy)));
       p.xy=a*p.xy;N.xy=a*N.xy;
       p+=hinge;
     }
   }
   if(kind>2.5&&kind<3.5){
     if(bone==1.||bone==4.){
       vec3 center=vec3(0.,.142,-.184);
       p-=center;
       mat2 a=spin(look),b=spin(nod);
       p.yz=b*p.yz;N.yz=b*N.yz;
       p.xz=a*p.xz;N.xz=a*N.xz;
       p+=center;
       if(bone==4.&&busy<0.)p=vec3(0.);
     }
     if(bone==2.){
       vec3 hinge=vec3(0.,.048,.338);
       p-=hinge;
       mat2 flick=spin(.071*sin(beat)-1.27*rise);
       p.yz=flick*p.yz;N.yz=flick*N.yz;
       p.x+=p.z*sin(.57*beat)*.084;
       p+=hinge;
     }
     if(bone==3.)p.z+=side*sin(beat)*.063;
   }
   float pivot=kind<.5?.078:kind<1.5?.13:kind<2.5?.019:.066;
   p.y-=pivot;
   mat2 pitch=spin(tint.y),roll=spin(tint.z),yaw=spin(tint.x);
   p.yz=pitch*p.yz;N.yz=pitch*N.yz;
   p.xy=roll*p.xy;N.xy=roll*N.xy;
   p.y+=pivot;
   p.xz=yaw*p.xz;N.xz=yaw*N.xz;
   worldPt=sprout.xyz+p*sprout.w;
   float sunny=daylight*(1.-.832*cloud);
   float direct=kind>1.5&&kind<2.5?abs(dot(N,sun)):max(0.,dot(N,sun));
   float sky=clamp(.63+.49*N.y,0.,1.);
   vec3 eye=normalize(cameraPosition-worldPt);
   float edge=1.-abs(dot(eye,N));
   float glaze=pow(clamp(dot(reflect(-eye,N),sun),0.,1.),22.);
   vec3 sunward=glow*(.17+.832*direct)*sunny;
   vec3 hemisphere=mix(vec3(.084,.139,.263),vec3(.571,.62,.77),daylight)*(.49+.52*sky);
   float foot=smoothstep(0.,.112,p.y);
   lightRGB=(hemisphere+sunward)*(.747+.253*foot);
   paint=vec4(color,1.);
   float wet=kind>2.5&&kind<3.5?.126:0.;
   signal=vec4(sunny*((.026+wet)*glaze+(.019+.08*wet)*edge*edge),kind,0.,0.);
   vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
 }
`
const frag=fragmentIO+`
 void main(){
   gl_FragColor=vec4(paint.rgb*lightRGB+vec3(1.,.79,.46)*signal.x,1.);
   `+finish+`
 }
`
export function zoology(g,U){
 const material=new T.ShaderMaterial({
   uniforms:U,vertexShader:vert,fragmentShader:frag,
   vertexColors:true,fog:true,side:T.DoubleSide
 })
 const create=(geo,name)=>new Batch(g,geo,material,18,null,name)
 const groups={
   beaver:create(beaver(),'North American beaver'),
   lodge:create(lodge(random),'The lodge'),
   chipmunk:create(chipmunk(),'Eastern chipmunk'),
   mourning:create(butterfly(),'Mourning cloak'),
   monarch:create(monarch(),'Monarch'),
   chickadee:create(songbird('chickadee'),'Black-capped chickadee'),
   jay:create(songbird('jay'),'Blue jay'),
   blackbird:create(songbird('blackbird'),'Red-winged blackbird')
 }
 const list=Object.values(groups)
 function enter(t,fade){
   groups[t.kind].write(t.x,t.base,t.z,t.scale*fade,
     t.yaw,t.pitch,t.bank,t.rise,t.beat,t.look,t.nod,t.busy)
 }
 function apply(){for(const b of list)b.apply()}
 return {groups,enter,apply}
}
