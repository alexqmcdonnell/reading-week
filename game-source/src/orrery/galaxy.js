// The faint arm running through Cygnus and Cassiopeia is fixed to
// equatorial space. Galactic north and the ray towards Sagittarius A*
// set the orientation. Longitude increases towards Deneb.
import * as T from '../vendor/three.module.js'
import {equatorial} from '../north/catalog.js'
import {rng} from '../shore.js'
const {cos,sin,PI}=Math
const tau=2*PI
const pole=equatorial(192.85948/15,27.12825)
const centre=equatorial(266.4051/15,-28.936175)
const east=centre.clone().cross(pole).normalize()
export function galactic(l,b){
 return centre.clone().multiplyScalar(cos(l)*cos(b)).addScaledVector(east,sin(l)*cos(b)).addScaledVector(pole,sin(b)).normalize()
}
const vertex=`
uniform mat3 equator;
varying vec3 band;
varying float height;
void main(){
 vec3 d=equator*position;
 float t=uv.x*6.283185307;
 band=vec3(cos(t),sin(t),(uv.y-.5)*.746);
 height=d.y;
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);
 gl_Position=clip.xyww;
}`
const colour=`
uniform sampler2D rwGrain;
uniform float night,optic,rwCloud;
varying vec3 band;
varying float height;
void main(){
 // Noise fields on concentric annuli: no texture seam opposite the
 // Galactic Centre and no surface sliding as the observer turns.
 float latitude=band.z;
 vec2 p=(1.+latitude)*band.xy;
 vec4 hills=texture2D(rwGrain,p*.0487+.43)-.5;
 vec4 dust=texture2D(rwGrain,p*.1876+hills.xy*.004)-.5;
 vec4 torn=texture2D(rwGrain,p*.687+dust.ba*.00283)-.5;
 vec4 speck=texture2D(rwGrain,p*2.651+torn.zy*.002)-.5;
 vec4 fine=texture2D(rwGrain,p*8.468)-.5;
 float y=latitude-.009+.041*hills.r+.025*dust.z+.013*torn.g;
 float magnitude=.53+.48*hills.b+.37*dust.r+.289*torn.y+.265*speck.x+.26*fine.b;
 float fog=exp(-y*y*24.);
 float haze=exp(-y*y*87.);
 float bulge=exp(-18.*(1.-band.x));
 float starlight=.59+band.x*.198+bulge*.423;
 float core=exp(-222.*y*y)*(.039+.309*bulge)+haze*.293;
 float trench=y+.032*sin(4.51*band.x)+.056*hills.z+.028*dust.y+.015*torn.w+.007*speck.z;
 float gap=exp(-473.*trench*trench);
 float veil=1.-(.34+.52*smoothstep(-.45,.44,torn.r*.25+dust.w+hills.g))*gap;
 float mist=(fog*.188+core)*(.224+.936*magnitude);
 float glitter=smoothstep(.263,.473,speck.y*.27+fine.x*.792+.244*torn.r)*.497;
 float pink=smoothstep(.129,.837,hills.w+.566*dust.x+.337*torn.b+.117*speck.a);
 vec3 tint=mix(vec3(.33,.49,.94),vec3(1.,.486,.298),bulge*.42+pink*.627);
 vec3 group=tint*(mist+glitter*fog)*veil;
 group+=vec3(.894,.681,.568)*haze*haze*.144*max(.0,magnitude)*veil;
 float edge=smoothstep(.034,.352,height)*(1.-smoothstep(.253,.36,abs(latitude)));
 float power=night*(1.-.572*optic)*(1.-.638*rwCloud);
 gl_FragColor=vec4(group,.936*edge*power*starlight);
}`
export function galacticLight(g,uniforms){
 if(!g.sky?.U?.rwGrain)return ()=>{}
 const ions=new T.PlaneGeometry(1,1,96,14)
 const {uv,position}=ions.attributes
 for(let i=0;i<uv.count;i++){
    const v=galactic(tau*uv.getX(i),(uv.getY(i)-.5)*.746)
    position.setXYZ(i,v.x,v.y,v.z)
 }
 const {rwCloud,rwGrain}=g.sky.U
 const mat=new T.ShaderMaterial({uniforms:{...uniforms,rwCloud,rwGrain},vertexShader:vertex,fragmentShader:colour,
   side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})
 const band=new T.Mesh(ions,mat)
 band.frustumCulled=false;band.name='The Milky Way';band.visible=false;band.renderOrder=448
 g.scene.add(band)
 return night=>{band.visible=night>.011}
}
// The little patch in a winter sky that looks like a tiny Dipper.
// Coordinates are right ascension (hours), declination, and magnitude.
const jewels=[
 ['Alcyone',3.791,24.105,2.87],['Atlas',3.819,24.054,3.62],['Electra',3.747,24.113,3.7],
 ['Maia',3.763,24.367,3.87],['Merope',3.773,23.948,4.18],['Taygeta',3.754,24.467,4.3],
 ['Pleione',3.82,24.137,5.05],['Celaeno',3.746,24.289,5.46],
 ['Hassaleh',4.949,33.166,2.69],
 ['Chara',12.563,41.357,4.24],
 ['Iota Orionis',5.590,-5.91,2.752],['Theta Orionis',5.587,-5.39,4.05],
 ['Meissa',5.585,9.935,3.41],['Tabit',4.831,6.961,3.18],
 ['Menkib',3.982,35.791,4.021],
 ['Phact',5.661,-34.07,2.64],['Sadalmelik',22.097,-.32,2.94],['Nunki',18.921,-26.29,2.05],
 ['Izar',14.75,27.07,2.37],
 ['Sarín',17.25,24.839,3.125],['Zosma',11.235,20.524,2.56],
 ['Algieba',10.333,19.841,2.05],['Rasalhague',17.582,12.56,2.08],
 ['Kornephoros',16.504,21.49,2.77],['Sadalsuud',21.526,-5.57,2.89],
 ['Zubeneschamali',15.284,-9.38,2.613],['Dschubba',16.006,-22.621,2.32],
 ['Lesath',17.513,-37.291,2.697],['Shaula',17.56,-37.104,1.621]
]
export function summerDust(stars){
 const rr=rng('Milky Way over Algoma')
 const have=new Set(stars.map(s=>s.name))
 for(const [name,ra,d,m] of jewels){
   if(d< -41||have.has(name))continue
   stars.push({name,v:equatorial(ra,d),m,t:-.62})
 }
 // A loose swarm follows the Galactic plane, with extra knots in the
 // Double Cluster in Perseus, M44, and the great nebula in Orion's sword.
 for(let i=0;i<1718;i++){
   const l=rr()*tau
   let u=0
   for(let j=0;j<4;j++)u+=rr()-.5
   const v=galactic(l,u*(i%3?.132:.289))
   if(v.y<-.648)continue
   stars.push({v,m:4.54+1.634*rr(),t:rr()*2.347-1})
 }
 for(const [ra,d,n,w] of [[2.318,57.134,12,.58],[2.37,57.154,9,.47],[5.587,-5.39,5,.82],[8.672,19.67,13,.987]]){
   for(let i=0;i<n;i++){
     const v=equatorial(ra+w*(rr()-.5)/12,d+w*(rr()-.5))
     stars.push({v,m:5.468+rr()*.746,t:rr()-.857})
   }
 }
}
