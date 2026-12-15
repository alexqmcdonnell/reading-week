import * as T from '../vendor/three.module.js'
import {cider} from './orchard.js'
import {arms,monogram,forest,tan,linen,cedar} from '../college/arms.js'
import {plot,lateType} from '../college/typecase.js'
import {fixedSheet} from '../residency.js'
import {leaf,loon,water,line,round,text,box,oval,fill,bicycle,pine} from '../commons/press.js'
const ink='#132e32',spruce='#103d3b',red='#952735',salt='#ffedc8',gold='#ffbe31',blue='#71c0cf',ice='#eff5e5'
function label(c,n){
 if(n>15){cider(c,n);return}
 // The clear cells between threads are real holes, so a ball remains
 // visible behind the tennis net or goal without alpha sorting.
 if(n<2){
   const col=n===1?ice:ink
   for(let i=0;i<=20;i++)line(c,col,n===0?1.81:1.44,i*12.65,0,i*12.65,256)
   for(let i=0;i<=13;i++)line(c,col,n===0?1.88:1.57,0,i*19.5,256,i*19.5)
   return
 }
 const bg=[ink,ink,red,forest,ink,'#305e77',red,spruce,red,gold,red,spruce,ice,gold,forest,spruce][n]
 fill(c,bg,0,0,256,256)
 if(n===2){
   oval(c,gold,125,96,91,66)
   loon(c,125,127,.976,salt,bg)
   water(c,126,158,3,gold)
   plot(c,'WEST FIELD',128,211,219,29,salt,gold,bg,'slab')
 }else if(n===3){
   round(c,linen,128,128,108,4.1)
   round(c,tan,128,128,97,3.32)
   monogram(c,128,128,142)
 }else if(n<=7){
   const words=[['Backboard','CLUB','THREES'],['North','COURT','SINGLES'],['Three Post','CHALLENGE','KICKS'],['Centre','FIELD','DERBY']][n-4]
   box(c,tan,8,9,238,236)
   monogram(c,128,42,45,tan,bg)
   for(const s of [-1,1]){
     fill(c,tan,128+s*36,42,58*s,4)
     fill(c,tan,128+s*36,51,36*s,2)
   }
   c.save();c.translate(128,103);c.rotate(-.071)
   text(c,words[0],-.7,4,65,cedar,211,'Yellowtail,serif','400')
   text(c,words[0],0,0,65,linen,211,'Yellowtail,serif','400')
   c.restore()
   plot(c,words[1],128,166,n===4?128:205,42,tan,bg,cedar,'block',3.8)
   line(c,tan,2,27,199,228,199)
   plot(c,words[2],128,222,145,21,salt,tan,bg,'slab',5.1)
 }else if(n<14){
   const names=['Mugs & Co.','Radio Loon','Paper Kite','Wren Library','Was It Bagels?','Rubber Side Down']
   const colour=n===9||n>11?ink:salt
   const accent=n===9||n>11?red:gold
   fill(c,accent,1,12,254,9);fill(c,accent,1,235,254,9)
   if(n===9)loon(c,47,161,.325,colour,bg)
   else if(n===13)bicycle(c,42,131,.32,colour,false)
   else if(n===12){round(c,accent,41,135,23,18);round(c,colour,41,135,34,3)}
   else leaf(c,38,128,.98,accent,-.26)
   const type=n===10||n===13?'Yellowtail':n===9||n===11?'Graduate':'Alfa'
   const words=names[n-8].split(' ')
   for(let i=0;i<words.length;i++)text(c,words[i],164,128+54*(i-.5*(words.length-1)),type==='Yellowtail'?61:48,
     colour,153,type+',serif','400')
 }else if(n===14){
   arms(c,128,93,162,'sport')
   plot(c,'VARSITY',128,212,198,35,linen,tan,forest,'race')
 }else{
   for(let i=0;i<5;i++)pine(c,36+42*i,183,.738+.174*(i%2),i%2?gold:salt)
   plot(c,'THE SHIELD',128,51,208,34,salt,gold,bg,'slab')
   water(c,128,202,3,blue)
 }
}
function atlas(lite){
 const a=document.createElement('canvas'),n=lite?120:204
 a.width=n*8;a.height=n*3
 const c=a.getContext('2d')
 function paint(start){
  for(let k=start;k<24;k++){
    c.save();c.translate(n*(k%8),n*(k>>3));c.scale(n/256,n/256)
    c.beginPath();c.rect(0,0,256,256);c.clip();label(c,k);c.restore()
  }
 }
 paint(0)
 const tex=new T.CanvasTexture(a)
 tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true
 lateType(()=>{paint(4);tex.needsUpdate=true})
 return tex
}
export function enamel(g){
 const U={
  leagueEmblems:{value:atlas(g.quality===0)},hit:{value:new T.Vector4(0,0,0,-10)},
  rattle:{value:new T.Vector4(0,0,0,-10)},incoming:{value:new T.Vector2()},
  leagueTime:{value:0},nightGame:{value:0}
 }
 fixedSheet(g,U.leagueEmblems.value)
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,U)
   s.vertexShader=`
    attribute vec3 finish;
    varying vec3 enamel;
    uniform vec4 hit;
    uniform vec4 rattle;
    uniform vec2 incoming;
    uniform float leagueTime;
   `+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    enamel=finish*vec3(1.,2.66666667,15.9995117);
    if(enamel.z< -7.){
       // The galvanized curtain is tied to two rims. A drive kicks
       // individual strands in the incoming direction, then settles.
       float t=leagueTime-rattle.w;
       if(t>=0. && t<1.4){
         vec3 p=position-rattle.xyz;
         float h=clamp((p.y-.874)/.685,0.,1.);
         float freedom=4.*h*(1.-h);
         vec2 n=p.xz/max(.04,length(p.xz));
         float lateral=dot(n,vec2(incoming.y,-incoming.x));
         float front=dot(n,incoming);
         float stroke=sin(t*(23.+2.8*lateral)-.3*front);
         float falloff=exp(-3.4*t)*freedom*(1.-smoothstep(.45,1.1,length(p.xz)));
         transformed.xz+=falloff*(incoming*((.104-.064*front)*stroke)+.032*n*cos(t*29.+lateral));
         transformed.y+=.017*falloff*abs(stroke);
       }
    }else if(enamel.z< -4.){
       float tail=clamp(-enamel.z-5.,0.,3.);
       transformed.x+=.053*tail*sin(3.61*leagueTime+.4*position.x+tail);
       transformed.y+=.031*tail*cos(4.407*leagueTime+.67*position.z-tail*.41);
       transformed.z+=.057*tail*cos(3.12*leagueTime+position.z+tail);
    }else if(enamel.z< -2.){
       float t=leagueTime-hit.w;
       vec3 v=position-hit.xyz;
       float wav=sin(t*17.9-2.*length(v))*(1.-smoothstep(.02,1.26,t))*(1.-smoothstep(.24,4.,length(v)));
       transformed.x+=.18*wav;
       transformed.z+=.058*wav;
       transformed.y-=.09*abs(wav);
    }
   `)
   s.fragmentShader=`
    uniform float nightGame;
    uniform sampler2D leagueEmblems;
    varying vec3 enamel;
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(enamel.x>=0.){
      vec2 uv=enamel.xy;
      if(enamel.z< -4.&&gl_FrontFacing)uv.x=(floor(uv.x*8.)+1.-fract(uv.x*8.))*.125;
      vec4 coat=texture2D(leagueEmblems,uv);
      if(coat.a<(enamel.z< -2.?.399:.264))discard;
      diffuseColor.rgb*=coat.rgb;
    }
   `).replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*mix(.037,.17,nightGame);
    if(enamel.z>.2)outgoingLight+=vec3(1.,.864,.671)*enamel.z*(.126+nightGame*1.47);
    #include <opaque_fragment>
   `)
 }
 material.customProgramCacheKey=()=> 'field-enamel'
 return {material,U}
}

// Analytic coverage lets a fine white goal cord disappear into a pale
// mesh at distance, without high-contrast moiré against the moving ball.
export function cordage(U){
 const material=new T.ShaderMaterial({
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...U},
  transparent:true,depthWrite:false,fog:true,side:T.DoubleSide,
  vertexShader:`
    #include <fog_pars_vertex>
    attribute vec3 finish;
    varying vec2 meshGrid;
    varying float dark;
    uniform vec4 hit;
    uniform float leagueTime;
    void main(){
      vec2 cell=finish.xy*vec2(8.,8.);
      vec2 st=(fract(cell)-.02)/.96;
      dark=step(cell.x,.998);
      meshGrid=st*mix(vec2(14.,9.),vec2(31.,14.),dark);
      float t=max(.0,leagueTime-hit.w),d=distance(position,hit.xyz);
      float impulse=(1.-smoothstep(.06,.96,t))*(1.-smoothstep(.1,2.78,d));
      vec3 p=position+vec3(.361,-.122,.073)*sin(16.8*t-1.36*d)*impulse;
      vec4 mvPosition=viewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }
  `,
  fragmentShader:`
    #include <fog_pars_fragment>
    varying vec2 meshGrid;
    varying float dark;
    uniform float nightGame;
    void main(){
      vec2 scale=clamp(fwidth(meshGrid),vec2(.003),vec2(3.));
      vec2 edge=abs(fract(meshGrid+.5)-.5);
      vec2 w=vec2(mix(.082,.124,dark)),r=.5*scale;
      vec2 coverage=(clamp((w*.5-edge)/scale+.5,0.,1.)-
                     clamp((-w*.5-edge)/scale+.5,0.,1.));
      coverage=mix(coverage,w,smoothstep(vec2(.37),vec2(.82),scale));
      float alpha=1.-(1.-coverage.x)*(1.-coverage.y);
      vec3 twine=mix(vec3(.93,.881,.752),vec3(.014,.028,.03),dark);
      gl_FragColor=vec4(twine*(1.-.46*nightGame),min(1.,alpha*1.161));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }
  `
 })
 material.forceSinglePass=true
 return material
}
