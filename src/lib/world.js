import * as T from "three";
import { buildCountryMarket } from "./market-designs";
import {buildItemModel,disposeModel} from "./item-models";
import {hasScenicRide,createScenicRide} from "./scenic-rides";

const rand=(a,b)=>a+Math.random()*(b-a);
const color=(v)=>new T.Color(v);
const makeMat=(c,e=0,roughness=.86)=>new T.MeshStandardMaterial({color:c,roughness,emissive:e,emissiveIntensity:e?1.1:0});
export function createWorld(host,options,callbacks){
 const {kind,destination:d,places=[],quality="high"}=options;
 const mobile=quality==="low"||matchMedia("(max-width: 700px)").matches;
 const scene=new T.Scene();
 const fogColor=kind==="cabin"?0x2a2833:d?.id==="switzerland"?0x273b55:d?.id==="austria"?0x493a42:d?.id==="sweden"?0x294469:0x152b45;
 scene.fog=new T.FogExp2(fogColor,kind==="cabin"?.018:kind==="market"?(d?.id==="switzerland"?.010:d?.id==="sweden"?.027:.014):.019);
 const renderer=new T.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.35:1.75));
 renderer.setSize(host.clientWidth,host.clientHeight);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=kind==="market"?1.34:1.26;
 host.appendChild(renderer.domElement);renderer.domElement.style.touchAction="none";
 const cam=new T.PerspectiveCamera(66,host.clientWidth/Math.max(1,host.clientHeight),.08,160);
 const initialYaw=kind==="market"?({france:0,germany:.10,switzerland:.27,austria:-.08,sweden:-.43,finland:-.17}[d?.id]||0):0;const initialPitch=kind==="market"?({france:.085,germany:.025,switzerland:.14,austria:.075,sweden:0,finland:.20}[d?.id]||0):0;
 let yaw=initialYaw,pitch=initialPitch,disposed=false,paused=false,active=true,nav=null,time=0,experience=null;const displays=[],activityProps=new Map();
 const start=kind==="train"?[0,1.55,4.6]:kind==="cabin"?[0,1.65,5]:kind==="proposal"||kind==="ending"?[0,2.2,9.4]:kind==="market"?({france:[0,1.75,13],germany:[1.4,1.75,12],switzerland:[-1.0,1.75,13],austria:[-1.1,1.75,14],sweden:[-1.6,1.75,13],finland:[-1.0,1.75,13]}[d?.id]||[0,1.75,13]):[0,1.75,13];
 cam.position.set(...start);
 const colliders=[],targets=[],animated=[],travelScenery=[];
 const mats={snow:makeMat(0xe8f0fc),roof:makeMat(0x5b282a),wood:makeMat(0x61412c),lightWood:makeMat(0x976e47),dark:makeMat(0x27232a),green:makeMat(0x164b3f),green2:makeMat(0x326a55),gold:makeMat(0xcda464,0x4b2807,.4),glass:makeMat(0xffd397,0xc8842e,.27),white:makeMat(0xc6d6e8),stone:makeMat(0x70798a),red:makeMat(0xb43f44),blue:makeMat(0x234d6c),track:makeMat(0x51545b),ring: new T.MeshStandardMaterial({color:0xffcc76,metalness:.85,roughness:.19,emissive:0x663600,emissiveIntensity:.35})};
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,mobile?8:12,8),coneGeo=new T.ConeGeometry(1,1,mobile?9:14),cylGeo=new T.CylinderGeometry(1,1,1,mobile?10:16);
 function mesh(geo,mat,x,y,z,sx=1,sy=1,sz=1,parent=scene){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
 const box=(x,y,z,a,b,c,m,p=scene)=>mesh(boxGeo,m,x,y,z,a,b,c,p);
 const sphere=(x,y,z,a,b,c,m,p=scene)=>mesh(sphereGeo,m,x,y,z,a,b,c,p);
 const cone=(x,y,z,a,b,c,m,p=scene)=>mesh(coneGeo,m,x,y,z,a,b,c,p);
 const cylinder=(x,y,z,a,b,c,m,p=scene)=>mesh(cylGeo,m,x,y,z,a,b,c,p);
 const group=(x=0,y=0,z=0,p=scene)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 function collide(x,z,w,depth){colliders.push({x,z,w:w/2+.30,d:depth/2+.30})}
 function beam(a,b,width,mat,parent=scene){const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av);const obj=mesh(cylGeo,mat,0,0,0,width,v.length(),width,parent);obj.position.copy(av.add(bv).multiplyScalar(.5));obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return obj}
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;const ctx=canvas.getContext("2d");const grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,"rgba(255,255,255,1)");grad.addColorStop(.15,"rgba(255,255,255,.8)");grad.addColorStop(.40,"rgba(255,255,255,.24)");grad.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);const glowTex=new T.CanvasTexture(canvas);
 const glowMaterials=new Map(),bulbMaterials=new Map();
 function bulb(x,y,z,p=scene,scale=.1,tone=0xffcb77){
   if(!glowMaterials.has(tone))glowMaterials.set(tone,new T.SpriteMaterial({map:glowTex,color:tone,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.90,fog:false,toneMapped:false}));
   if(!bulbMaterials.has(tone))bulbMaterials.set(tone,new T.MeshBasicMaterial({color:tone,fog:false,toneMapped:false}));
   sphere(x,y,z,scale,scale,scale,bulbMaterials.get(tone),p);const spr=new T.Sprite(glowMaterials.get(tone));spr.position.set(x,y,z);spr.scale.setScalar(scale*5.4);spr.userData.bulbGlow=true;p.add(spr)
 }
 function point(x,y,z,power=28,range=10,c=0xffbd78){const l=new T.PointLight(c,power,range,2);l.position.set(x,y,z);scene.add(l);return l}
 const hemi=new T.HemisphereLight(0xb5cfff,0x4a3b3d,kind==="cabin"?1.35:2.2);scene.add(hemi);
 const moonlight=new T.DirectionalLight(0xb5d9ff,kind==="cabin"?1.15:2.25);moonlight.position.set(-20,30,8);scene.add(moonlight);
 const fill=new T.DirectionalLight(0xffbc83,.75);fill.position.set(12,8,-15);scene.add(fill);
 function texture(label,sub="",bg="#152e34",fg="#f5dfa6"){
  const c=document.createElement("canvas");c.width=768;c.height=192;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,768,192);x.strokeStyle="#d4b778";x.lineWidth=5;x.strokeRect(10,10,748,172);x.fillStyle=fg;x.textAlign="center";x.textBaseline="middle";x.font="bold 55px Georgia";x.fillText(label,384,sub?72:96,720);if(sub){x.fillStyle="#dfd9c6";x.font="25px Arial";x.fillText(sub,384,132,710)}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 function sign(label,sub,x,y,z,w=3,h=.75,parent=scene){const mat=new T.MeshBasicMaterial({map:texture(label,sub),side:T.DoubleSide});return mesh(new T.PlaneGeometry(1,1),mat,x,y,z,w,h,1,parent)}
 function roof(x,y,z,w,d,h,p,mat=mats.roof){const left=box(x-w*.25,y+h*.5,z,w*.59,.18,d,mat,p);left.rotation.z=Math.atan2(h,w*.5);const right=box(x+w*.25,y+h*.5,z,w*.59,.18,d,mat,p);right.rotation.z=-Math.atan2(h,w*.5);const sl=box(x-w*.25,y+h*.5+.15,z,w*.60,.14,d+.16,mats.snow,p);sl.rotation.z=left.rotation.z;const sr=box(x+w*.25,y+h*.5+.15,z,w*.60,.14,d+.16,mats.snow,p);sr.rotation.z=right.rotation.z}
 function snowyPine(x,z,s=1,p=scene){const g=group(x,0,z,p);g.scale.setScalar(s);cylinder(0,.7,0,.15,1.4,.15,mats.wood,g);for(let i=0;i<4;i++){let r=1.12-i*.22;let y=.8+i*.8;cone(0,y,0,r,1.65,r,i%2?mats.green2:mats.green,g);cone(0,y+.18,0,r*.87,1.45,r*.87,mats.snow,g)}return g}
 function tree(x,z,s=1,p=scene){const g=group(x,0,z,p);g.scale.setScalar(s);cylinder(0,.35,0,.22,.7,.22,mats.wood,g);for(let i=0;i<4;i++)cone(0,1+i*.77,0,1.48-i*.28,1.72,1.48-i*.28,i%2?mats.green2:mats.green,g);for(let i=0;i<(mobile?22:40);i++){let y=.7+(i%8)*.37,r=Math.max(.2,1.43-y*.31),a=i*2.4;let x=Math.cos(a)*r,z=Math.sin(a)*r;sphere(x,y,z,.102,.102,.102,i%2?mats.red:mats.gold,g);if(i%2===0)bulb(x,y+.18,z,g,.055)}const star=mesh(new T.OctahedronGeometry(.28),mats.glass,0,4.47,0,1,1.55,1,g);star.userData.dynamic=true;animated.push(t=>star.rotation.y=t*.55);return g}
 function lamp(x,z,p=scene){const g=group(x,0,z,p);cylinder(0,1.2,0,.07,2.4,.07,mats.dark,g);box(0,2.45,0,.38,.55,.38,mats.glass,g);box(0,2.76,0,.5,.12,.5,mats.dark,g);cone(0,2.9,0,.34,.28,.34,mats.dark,g);bulb(0,2.5,0,g,.15);return g}
 function gift(x,y,z,s,p=scene,i=0){let m=[mats.red,mats.blue,mats.green,mats.gold][i%4];box(x,y+s*.5,z,s,s,s,m,p);box(x,y+s*.51,z,s*.18,s*1.03,s*1.03,mats.gold,p);box(x,y+s*.51,z,s*1.03,s*1.03,s*.16,mats.gold,p);sphere(x-.12*s,y+s*1.08,z,.17*s,.07*s,.09*s,mats.gold,p);sphere(x+.12*s,y+s*1.08,z,.17*s,.07*s,.09*s,mats.gold,p)}
 function windowFrame(x,y,z,w,h,p=scene){box(x,y,z,w+.13,h+.13,.12,mats.dark,p);box(x,y,z+.075,w,h,.08,mats.glass,p);box(x,y,z+.14,.055,h,.06,mats.dark,p);box(x,y,z+.14,w,.055,.06,mats.dark,p)}
 function facade(x,z,w,h,dep,p=scene,wall=mats.wood){const g=group(x,0,z,p);box(0,h/2,0,w,h,dep,wall,g);for(let y=1.4;y<h-.25;y+=1.7)for(let xx=-w/2+.8;xx<w/2-.2;xx+=1.3)windowFrame(xx,y,dep/2+.02,.66,.93,g);roof(0,h,0,w+.35,dep+.35,1.15,g);return g}
 function stall(x,z,label,sub,category,rotation=0,accent=mats.red){const g=group(x,0,z);g.rotation.y=rotation;box(0,.13,0,4,.24,3.3,mats.wood,g);box(0,1.12,-1.53,4,2.1,.19,mats.wood,g);for(let xx of [-1.95,1.95]){box(xx,1.37,0,.17,2.75,3.1,mats.wood,g);for(let zz of [-1.45,1.45])box(xx,1.48,zz,.17,2.96,.17,mats.lightWood,g)}box(0,.61,1.3,4,1.03,.46,mats.lightWood,g);box(0,1.18,1.22,4.16,.17,.76,mats.dark,g);
  box(0,2.67,0,4.4,.18,3.65,accent,g);roof(0,2.79,0,4.55,3.77,.85,g);sign(label,sub,0,2.42,1.73,3.7,.63,g);
  for(let j=0;j<10;j++)bulb(-1.92+j*.425,2.83,1.83,g,.065);
  for(let j=0;j<6;j++){let xx=-1.55+j*.60;if(category==="food"){box(xx,1.32,1.18,.48,.07,.43,mats.white,g);sphere(xx,1.45,1.18,.18,.09,.16,j%2?mats.gold:mats.lightWood,g)}else gift(xx,1.28,1.18,.32,g,j)}
  return g
 }
 function ground(){box(0,-.28,-9,100,.45,108,mats.snow);const pathMat=makeMat(0x8f9da9);box(0,-.052,-7,7,.035,65,pathMat);for(let j=0;j<45;j++){const z=15-j*1.1;box(0,-.025,z,6.9,.014,.035,mats.white)}}
 function sky(aurora=false){
   scene.background=new T.Color(fogColor);
   const skyTone=d?.id==="france"?new T.Color(0x5e4a68):d?.id==="germany"?new T.Color(0x39475c):d?.id==="finland"?new T.Color(0x18395c):d?.id==="austria"?new T.Color(0x70514f):d?.id==="switzerland"?new T.Color(0x405e91):d?.id==="sweden"?new T.Color(0x42577b):new T.Color(0x344f75);
   const geo=new T.SphereGeometry(140,40,24);
   const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uTime:{value:0},uAurora:{value:aurora?1.42:0.},uHorizon:{value:skyTone}},
   vertexShader:`varying vec3 vPos;void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 vPos;uniform float uTime;uniform float uAurora;uniform vec3 uHorizon;
    float curtain(vec3 p,float a,float seed,float base){
     float h=base+.085*sin(a*3.1+seed+uTime*.10)+.035*sin(a*11.+seed*3.+uTime*.18);
     float delta=p.y-h;
     float edge=exp(-pow(delta*23.,2.))*.95;
     float rays=.56+.44*sin(a*90.+3.*sin(a*7.+seed)+uTime*.15);
     float drape=smoothstep(-.025,.045,delta)*exp(-max(delta,0.)*7.5)*rays;
     return (edge*.48+drape*.95)*(.77+.23*sin(a*5.+seed));
    }
    void main(){vec3 p=normalize(vPos);float h=max(p.y,0.);float a=atan(p.z,p.x);vec3 c=mix(uHorizon*.67+vec3(.055,.07,.115),vec3(.012,.020,.063),pow(h,.6));
     float c1=curtain(p,a,1.4,.29),c2=curtain(p,a,3.9,.55),c3=curtain(p,a,6.7,.79);
     vec3 mint=mix(vec3(.055,1.0,.50),vec3(.36,.31,1.),smoothstep(.45,.84,p.y));
     c+=uAurora*(c1*mint*1.1+c2*vec3(.065,.83,.68)*.83+c3*vec3(.50,.24,.88)*.77);
     gl_FragColor=vec4(c,1.);
    }`});
   mesh(geo,mat,0,0,0);animated.push(t=>mat.uniforms.uTime.value=t);
   const stars=new Float32Array(360*3);for(let j=0;j<360;j++){let a=rand(0,Math.PI*2),b=rand(.10,1.55);stars[j*3]=Math.cos(a)*Math.cos(b)*108;stars[j*3+1]=Math.sin(b)*108;stars[j*3+2]=Math.sin(a)*Math.cos(b)*108}const sg=new T.BufferGeometry();sg.setAttribute("position",new T.BufferAttribute(stars,3));scene.add(new T.Points(sg,new T.PointsMaterial({color:0xe1efff,size:.18,map:glowTex,transparent:true,opacity:.9,sizeAttenuation:true,depthWrite:false})));
   sphere(-27,30,-69,2.4,2.4,2.4,new T.MeshBasicMaterial({color:0xffedd4,fog:false,toneMapped:false}));
 }
 function snow(density=1,speedMult=1,wind=.15){
   const count=Math.floor((mobile?570:1150)*density),pos=new Float32Array(count*3),speed=new Float32Array(count);
   for(let i=0;i<count;i++){pos.set([rand(-25,25),rand(0,20),rand(-35,24)],i*3);speed[i]=rand(.65,1.8)*speedMult}
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(pos,3));
   const m=new T.PointsMaterial({color:0xf1f8ff,size:density>2?.17:density>1.5?.13:.10,map:glowTex,transparent:true,opacity:1.0,depthWrite:false,alphaTest:.035,fog:false,toneMapped:false});
   scene.add(new T.Points(geo,m));animated.push((t,dt)=>{for(let i=0;i<count;i++){pos[i*3]+=wind*dt*(1.2+.45*Math.sin(t*.9+i));pos[i*3+1]-=speed[i]*dt;pos[i*3+2]+=.20*Math.sin(t*.7+i)*dt;if(pos[i*3+1]<0||pos[i*3]>26){pos[i*3+1]=rand(19,21);pos[i*3]=rand(-25,25);pos[i*3+2]=rand(-35,24)}}geo.attributes.position.needsUpdate=true})
 }
 function forest(){for(let i=0;i<(mobile?26:42);i++){let x=(i%2===0?-1:1)*rand(14,36),z=rand(-42,17);snowyPine(x,z,rand(.8,2.2))}for(let i=0;i<10;i++){const x=-30+i*6.2;cone(x,6,-48,8,18,8,mats.stone);cone(x,12,-48,4.4,7,4.4,mats.snow)}}
 function railTrain(x,z,p=scene){const g=group(x,0,z,p);for(let xx of [-1.05,1.05])box(xx,.11,0,.12,.16,24,mats.track,g);for(let j=-11;j<=11;j++)box(0,.045,j,.0+2.6,.13,.24,mats.wood,g);for(let c=0;c<2;c++){let cz=-3+c*8.3;box(0,1.8,cz,2.7,2.5,7.8,mats.green,g);box(0,3.1,cz,2.9,.22,8,mats.gold,g);box(0,.65,cz,2.84,.23,8,mats.dark,g);for(let side of [-1,1])for(let i=0;i<5;i++){let zz=cz-2.8+i*1.4;box(side*1.38,1.98,zz,.07,.78,.88,mats.gold,g);box(side*1.43,1.98,zz,.05,.65,.74,mats.glass,g)}for(let side of [-1,1])for(let zz of [cz-2.5,cz+2.5]){let wh=cylinder(side*1.18,.57,zz,.53,.16,.53,mats.dark,g);wh.rotation.z=Math.PI/2}}
  box(0,1.15,-10,2.7,1.1,4,mats.dark,g);let engine=cylinder(0,2.05,-10,.95,3.8,.95,mats.green,g);engine.rotation.x=Math.PI/2;cylinder(0,3.1,-11,.26,1.03,.26,mats.dark,g);box(0,2.1,-12,2,.8,.22,mats.gold,g);bulb(0,2.4,-12.15,g,.23);return g
 }
 function station(){ground();forest();const stationWall=makeMat(0x66594e);facade(-4.2,-6,5.4,5.7,5,scene,stationWall);facade(4.2,-6,5.4,5.7,5,scene,stationWall);box(0,4.55,-6,3.02,2.3,5,stationWall);roof(0,5.7,-6,3.2,5.4,1.0,scene);sign("THE AURORA EXPRESS","CHAHAT & RITIKA  •  WINTER 2027",0,4.9,-3.45,9,1.2);for(let x of [-5.6,5.6]){box(x,1.5,-3.2,.45,3,.45,mats.stone);bulb(x,3.1,-3.2,scene,.16)}stall(-5,1,"TICKETS","Your journey begins", "shop",Math.PI/2);stall(5,1,"DREAM BANK","Unlimited dreams","shop",-Math.PI/2,mats.green);collide(-5,1,2.8,4.3);collide(5,1,2.8,4.3);
  // central path passes under a station arch and alongside the train
  sign("PLATFORM  01","",0,3.42,-3.25,2.6,.5);collide(-4.2,-6,5.4,5.2);collide(4.2,-6,5.4,5.2);
  const platform=railTrain(5,-17);collide(5,-17,3,22);sign("BOARDING","PARIS • FIRST STOP",0,3.15,-18,4.3,1);tree(-7,-9,.85);tree(7,9,1);for(let z of [7,-9,-17]){lamp(-3.5,z);lamp(3.5,z)}point(0,4,4,55,15);point(0,4,-15,55,15);snow();}
 function market(){buildCountryMarket({d,mobile,scene,mats,makeMat,box,sphere,cone,cylinder,beam,mesh,group,bulb,point,sign,roof,tree,lamp,gift,windowFrame,facade,stall,snowyPine,railTrain,collide,snow,animated});}
 function train(){
  sky(d?.id==="finland");const velvet=makeMat(0x244e43),walnut=makeMat(0x50301e),brass=makeMat(0xc7a25b,0x382306,.36),ivory=makeMat(0xe7c99a),carpet=makeMat(0x6b2438);
  box(0,-.12,0,6,.24,17,walnut);box(0,3.85,0,6.2,.25,17,ivory);box(0,.015,0,2.0,.04,16.4,carpet);
  for(let z=-7.9;z<8;z+=.43){box(-.84,.044,z,.045,.018,.38,brass);box(.84,.044,z,.045,.018,.38,brass)}
  for(let z of [-8.45,8.45]){box(0,1.8,z,6,3.6,.24,walnut);box(0,1.38,z>0?z-.14:z+.14,1.5,2.7,.08,velvet)}
  sign("AURORA EXPRESS","FIRST CLASS • "+d.city.toUpperCase(),0,3.18,-8.30,4.6,.65);
  const glass=new T.MeshPhysicalMaterial({color:0x92b5d8,opacity:.10,transparent:true,roughness:.09,depthWrite:false});
  for(let side of [-1,1]){
   box(side*3,.45,0,.22,.90,17,walnut);box(side*3,3.48,0,.24,.73,17,walnut);
   for(let z of [-7.8,-4.6,-1.4,1.8,5,8.2]){box(side*3,1.9,z,.25,3.78,.34,walnut);box(side*2.86,1.9,z,.08,3.6,.10,brass)}
   for(let z of [-6.2,-3,-.0,3.4,6.6]){box(side*3,2.1,z,.035,2.22,2.8,glass);box(side*2.82,3.05,z,.08,.16,2.82,brass);for(let dz of [-1.2,1.2])box(side*2.72,2.17,z+dz,.16,2.21,.34,carpet)}
   for(let z of [1,4.2,6.6]){box(side*2.26,.42,z,1.18,.56,1.76,velvet);box(side*2.77,.98,z,.27,1.18,1.76,velvet);box(side*2.22,.99,z-.86,1.03,.19,.22,velvet);box(side*2.22,.99,z+.86,1.03,.19,.22,velvet);for(let dz of [-.55,.55])box(side*2.66,.70,z+dz,.13,.61,.58,ivory);box(side*1.67,1.05,z,.74,.11,1.10,walnut);cylinder(side*1.67,.53,z,.065,1.02,.065,brass);cylinder(side*1.67,1.12,z,.13,.028,.13,mats.white);bulb(side*1.67,1.28,z,scene,.068);collide(side*2.3,z,1.30,1.78)}
  }
  // Seating and sleeping suite at the rear of the coach, accessible by the central aisle.
  box(-2.18,.48,-5.5,1.46,.79,3.6,walnut);box(-2.18,.91,-5.5,1.38,.18,3.48,mats.white);box(-2.18,1.06,-6.72,1.23,.28,.68,ivory);box(-2.18,1.07,-4.8,1.37,.20,1.70,carpet);collide(-2.18,-5.5,1.5,3.5);
  box(2.2,.52,-5.5,1.36,.75,3.3,velvet);box(2.81,1.09,-5.5,.24,1.12,3.3,velvet);for(let z of [-6.5,-5.5,-4.5])box(2.54,1.05,z,.22,.52,.68,ivory);collide(2.2,-5.5,1.45,3.4);
  for(let z of [-6,-2,2,6]){box(0,3.65,z,.40,.16,1.25,mats.glass);for(let x of [-.65,.65])bulb(x,3.49,z,scene,.115)}
  sign("PRIVATE SUITE","Chahat & Ritika",0,2.86,-3.5,2.9,.51);point(0,2.9,1,72,12);point(0,2.8,-5,58,10);
  box(0,-.66,0,115,.5,200,mats.snow);
  // Separate travelling scenery for every destination.
  for(let side of [-1,1])for(let i=0;i<14;i++){const x=side*(9+rand(1,13)),z=-62+i*9.5;const g=group(x,0,z);g.userData.dynamic=true;
    if(["france","germany","austria"].includes(d?.id)){
      const wall=makeMat([0xb49178,0x927058,0xbbac98][i%3]);facade(0,0,3.7+rand(0,2.0),3.4+rand(0,3.8),3.6,g,wall);if(i%2===0)lamp(side*2,1,g);
    }else{snowyPine(0,0,rand(.8,2.3),g);if(i%3===0)snowyPine(side*4,3,rand(.9,1.7),g)}
    travelScenery.push(g);
  }
  if(d?.id==="switzerland")for(let i=0;i<9;i++){const x=(i%2?1:-1)*(26+rand(0,12)),z=-60+i*15;const mountain=group(x,0,z);cone(0,9,0,14,21,18,mats.stone,mountain);cone(0,15.8,0,7.8,10,10,mats.snow,mountain);mountain.userData.dynamic=true;travelScenery.push(mountain)}
  if(d?.id==="sweden"){box(17,-.36,0,20,.12,145,makeMat(0x6d9fb9,0,.20));for(let i=0;i<12;i++)lamp(6,-55+i*10)}
  animated.push((t,dt)=>{for(const g of travelScenery){g.position.z+=dt*10;if(g.position.z>71)g.position.z-=143}});
 }
 function cabin(){sky(true);box(0,-.15,-2,10,.3,16,mats.lightWood);for(let j=0;j<20;j++)box(-4.5+j*.47,.01,-2,.018,.014,16,mats.wood);for(let side of [-1,1]){box(side*5,1.65,-2,.25,3.4,16,mats.wood);for(let y=.35;y<3.5;y+=.38)box(side*4.83,y,-2,.10,.065,16,mats.lightWood)}box(0,1.7,6.1,10,3.4,.22,mats.wood);for(let xx of [-3.85,3.85])box(xx,3.5,-2,2.3,.24,16,mats.wood);box(0,3.48,-2,5.35,.08,16,new T.MeshPhysicalMaterial({color:0x94bedb,transparent:true,opacity:.08,roughness:.1,depthWrite:false}));for(let z of [-8,-5,-2,1,4])box(0,3.46,z,5.6,.14,.14,mats.wood);box(-3.55,1.68,-9.9,2.8,3.4,.25,mats.wood);box(3.55,1.68,-9.9,2.8,3.4,.25,mats.wood);box(0,3.3,-9.9,4.3,.3,.25,mats.wood);box(0,1.5,-10.05,4.15,3,.05,new T.MeshPhysicalMaterial({color:0x94bedb,transparent:true,opacity:.13,roughness:.1,depthWrite:false}));sign("OUR WINTER HOME","CHAHAT  ♥  RITIKA",0,3.18,-9.75,4.2,.78);box(0,-.3,-20,90,.26,40,mats.snow);forest();
  let g=group(0,0,-2);box(-4.65,1.6,0,.6,3.3,2.6,mats.stone,g);box(-4.24,.68,0,.25,1.25,1.65,mats.dark,g);for(let z=-.5;z<=.5;z+=.32){let log=cylinder(-4.02,.23,z,.12,.8,.12,mats.wood,g);log.rotation.z=Math.PI/2}const flameMat=makeMat(0xffaa43,0xff5e08);for(let i=0;i<7;i++){const f=cone(-3.97+rand(-.1,.15),.5,rand(-.55,.55),.14,.6,.18,flameMat,g);f.userData.dynamic=true;animated.push(t=>{f.scale.y=.4+.32*Math.sin(t*5+i);f.position.y=.45+.08*Math.sin(t*6+i)})}point(-3.3,1.2,-2,56,8,0xff8c42);
  tree(3.6,-5,1,scene);for(let i=0;i<7;i++)gift(2.6+rand(-.6,1),0,-4.4+rand(-.7,1),rand(.25,.52),scene,i);collide(3.5,-5,2,2);
  box(-2,.72,0,2.15,.16,1.4,mats.dark);for(let x of [-2.85,-1.15])for(let z of [-.5,.5])box(x,.35,z,.1,.7,.1,mats.wood);for(let x of [-2.65,-1.35]){cylinder(x,.83,0,.25,.04,.25,mats.white);sphere(x,.92,0,.19,.09,.18,mats.gold)}cylinder(-2,.95,0,.055,.35,.055,mats.white);bulb(-2,1.15,0,scene,.075);collide(-2,0,2.2,1.4);
  for(let x of [-3.5,3.5]){box(x,.36,3.3,2,.7,1.6,mats.red);box(x,.95,4,.2+1.9,.65,.22,mats.red);collide(x,3.3,2,1.6)}box(0,.03,2.4,4,.04,3,mats.red);
  // Extra reading nook, souvenir shelving and a soft gold-lit glass ceiling.
  box(3.90,.83,-1.0,1.65,.14,.72,mats.lightWood);box(3.90,1.50,-1.0,1.65,.14,.72,mats.lightWood);box(3.90,2.16,-1.0,1.65,.14,.72,mats.lightWood);
  for(let z=-8;z<5;z+=.55)for(let x of [-2.75,2.75])bulb(x,3.37,z,scene,.058,0xffc978);
  box(0,.04,-5.6,3.7,.05,2.6,mats.green);for(let i=0;i<6;i++)bulb(-1.6+i*.64,.12,-6.72,scene,.055,0x9ae8dd);
  point(0,2.8,2,61,12);point(2,2.8,-6,44,8);lamp(0,-13);for(let i=0;i<8;i++)bulb(-3.5+i,-.0+3.16,-9.6,scene,.065);
 }
 function fireworks(){
  const palette=[0xff465d,0xffd65c,0x54d6ff,0xbd78ff,0x57f4a1,0xff8fc9,0xf5f9ff];
  const colors=new Float32Array((mobile?96:160)*3);
  for(let n=0;n<7;n++){
   const count=mobile?115:185,arr=new Float32Array(count*3),geo=new T.BufferGeometry(),vertexColors=new Float32Array(count*3);geo.setAttribute("position",new T.BufferAttribute(arr,3));
   for(let i=0;i<count;i++){const co=new T.Color(i%5===0?0xfff5cd:palette[n]);vertexColors.set([co.r,co.g,co.b],i*3)}
   geo.setAttribute("color",new T.BufferAttribute(vertexColors,3));
   const mat=new T.PointsMaterial({vertexColors:true,map:glowTex,size:mobile?.46:.54,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false});const pts=new T.Points(geo,mat);pts.frustumCulled=false;scene.add(pts);
   const dirs=Array.from({length:count},(_,i)=>{const a=2*Math.PI*i/count;if(n===3)return new T.Vector3(16*Math.pow(Math.sin(a),3)/17,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17,rand(-.075,.075)).multiplyScalar(5.8);const u=rand(-.82,.82);return new T.Vector3(Math.cos(a)*Math.sqrt(1-u*u),Math.sin(a)*Math.sqrt(1-u*u),u).multiplyScalar(rand(3.0,5.8))});
   const center=new T.Vector3(-19+n*6.35,14+(n%3)*4.6,-32-(n%2)*6);
   const rocketGeo=new T.BufferGeometry();const launch=new Float32Array(18*3);rocketGeo.setAttribute("position",new T.BufferAttribute(launch,3));
   const rocketMat=new T.PointsMaterial({color:palette[n],map:glowTex,size:.44,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false});const rocket=new T.Points(rocketGeo,rocketMat);rocket.frustumCulled=false;scene.add(rocket);
   animated.push(t=>{let age=(t+n*.78)%6.9;const up=1.25,burst=Math.max(0,age-up);const glow=age<up?0:Math.max(0,Math.pow(1-Math.min(1,burst/4.2),.55));mat.opacity=glow;mat.size=.40+.40*glow;rocketMat.opacity=age<up?1:0;
    if(age<up)for(let i=0;i<18;i++)launch.set([center.x+.05*Math.sin(i),Math.max(0,center.y*age/up-i*.27),center.z],i*3);rocketGeo.attributes.position.needsUpdate=true;
    for(let i=0;i<count;i++){const v=dirs[i];const expand=1.6*(1-Math.exp(-burst*.85));arr.set([center.x+v.x*expand,center.y+v.y*expand-.36*burst*burst,center.z+v.z*expand],i*3)}geo.attributes.position.needsUpdate=true;
   });
  }
  const celebratory=new T.PointLight(0xffe3bc,35,26);celebratory.position.set(0,8,-16);scene.add(celebratory);
  animated.push(t=>{celebratory.color.set(palette[Math.floor(t*.7)%palette.length]);celebratory.intensity=36+70*Math.pow(Math.max(0,Math.sin(t*3.2)),8)});
 }
 function outdoor(){
  sky(true);ground();forest();const g=facade(-7,-11,6.2,3.7,5.5,scene,mats.lightWood);g.rotation.y=.13;
  sign("OUR SNOW HOUSE","HAPPY NEW YEAR 2027",-7,3.2,-8.12,4,.8);
  for(let j=0;j<19;j++){const x=-2.9+j*.32;bulb(x,3.85,2.9,g,.075,[0xffcf79,0xffe1af,0x91efdf][j%3])}
  for(let i=0;i<12;i++)bulb(-3+Math.sin(i)*.4,.34,6-i*1.75,scene,.105,i%2?0x8bf4e5:0xffc572);
  tree(-4,-5,1.15);tree(5.4,-6,1.46);
  for(let i=0;i<8;i++){lamp(i%2?3:-3,5-i*2.3)}
  for(let j=0;j<17;j++){const x=-5.4+j*.67;bulb(x,4.6-.72*Math.sin(j/16*Math.PI),-4,scene,.055,[0x8ef5df,0xffcf78,0xc7a5ff][j%3])}
  // A private candlelit proposal terrace, rose heart, and heart-lit arch.
  const rose=makeMat(0xac2549,0x4a081d),velvet=makeMat(0x631f35),warm=makeMat(0xffb85d,0xff7a24);
  box(0,.015,-.5,5.8,.13,8.8,mats.lightWood);box(0,.095,-.5,3.0,.06,8.3,velvet);
  const heartPts=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,x=2.8*16*Math.pow(Math.sin(a),3)/17,y=2.7*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17;heartPts.push([x,3.05+y,-4.9]);const px=x,pz=.5-y;const petal=sphere(px,.13,pz,.15,.052,.13,rose);petal.rotation.y=i*2.4;if(i%4===0){cylinder(px,.28,pz,.075,.28,.075,mats.white);bulb(px,.46,pz,scene,.075,0xffba64)}}
  for(let i=1;i<heartPts.length;i++){beam(heartPts[i-1],heartPts[i],.065,mats.gold);if(i%2===0)bulb(...heartPts[i],scene,.11,i%4===0?0xff86ad:0xffd490);}
  for(let s of [-1,1])for(let z=-3.6;z<4.2;z+=1.24){cylinder(s*2.35,.23,z,.084,.29,.084,mats.white);bulb(s*2.35,.43,z,scene,.095,0xffaa54)}
  for(let s of [-1,1]){box(s*3.25,.27,-.1,1.25,.45,.65,mats.wood);box(s*3.25,.56,-.1,1.23,.14,.64,velvet);lamp(s*3.2,-4.2);for(let i=0;i<6;i++){sphere(s*2.65+.22*Math.sin(i*2.4),.20,-3.5+i*.22,.12,.08,.11,rose)}}
  sign("CHAHAT ♥ RITIKA","ONE SKY · ONE FOREVER",0,3.03,-5.08,3.3,.72);
  const ringGroup=group(0,1.65,2.2);ringGroup.userData.dynamic=true;
  if(kind==="proposal"){box(0,.46,2.2,.85,.90,.85,mats.wood);box(0,.94,2.2,1.05,.13,1.05,mats.gold);ringGroup.scale.setScalar(1.25);const ring=mesh(new T.TorusGeometry(.3,.062,12,48),mats.ring,0,0,0,1,1,1,ringGroup);const gem=mesh(new T.OctahedronGeometry(.16),new T.MeshStandardMaterial({color:0xc5ecff,metalness:.18,roughness:.08,emissive:0x22496e}),0,.35,0,1,1,1,ringGroup);box(0,-.86,0,.85,.25,.85,mats.dark,ringGroup);bulb(0,.35,0,ringGroup,.10,0xd6f9ff);animated.push(t=>{ringGroup.rotation.y=Math.sin(t*.45)*.7;ring.position.y=.06*Math.sin(t*1.8);gem.position.y=.35+ring.position.y})}
  point(-5,3,-3,110,15,0xffbe7b);point(4,4,-8,100,17,0x9eeed4);point(0,4,1,92,13,0xffb975);point(0,3,-4,105,11,0xff96c1);snow(1.65,1.02,.24);
  if(kind==="ending"){for(let j=0;j<16;j++){let x=-9+j*1.2;bulb(x,.28,-9+Math.sin(j*.5),scene,.12,[0xffbf6f,0x78f9ce,0xcfa3ff,0x83caff][j%4])}fireworks();}
 }
 if(kind==="station"){sky();station()}else if(kind==="market"){sky(d.id==="finland");market()}else if(kind==="train")train();else if(kind==="cabin")cabin();else outdoor();
 // Location indicators: visible in-world signposts and direct click targets.
 for(const place of places){const g=group(place.x,0,place.z);g.userData.dynamic=true;const label=sign(place.label.toUpperCase(),place.hint,0,1.88,0,1.95,.48,g);label.material.depthTest=true;label.renderOrder=5;if(kind==="train"){label.scale.multiplyScalar(.65);label.position.y=2.12}const dot=mesh(new T.TorusGeometry(.35,.04,8,30),mats.gold,0,.05,0,1,1,1,g);dot.rotation.x=Math.PI/2;const beacon=mesh(new T.OctahedronGeometry(.14),mats.glass,0,1.34,0,1,1,1,g);targets.push({place,g,label,beacon,dot});animated.push(t=>{beacon.position.y=1.30+Math.sin(t*2.7)*.12;beacon.rotation.y=t;label.quaternion.copy(cam.quaternion)})}
 // Batch repeated static geometry. Hundreds of snow-covered roofs, tree layers,
 // windows and beams share just a few GPU draw calls. Animated props stay independent.
 scene.updateMatrixWorld(true);
 const batches=new Map();
 scene.traverse(obj=>{
   if(!obj.isMesh||!([boxGeo,sphereGeo,coneGeo,cylGeo].includes(obj.geometry))||Array.isArray(obj.material)||obj.material.transparent)return;
   for(let a=obj;a;a=a.parent)if(a.userData.dynamic)return;
   const key=obj.geometry.uuid+":"+obj.material.uuid;
   if(!batches.has(key))batches.set(key,[]);
   batches.get(key).push(obj);
 });
 for(const list of batches.values()){
   if(list.length<4)continue;
   const instance=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
   list.forEach((obj,i)=>{instance.setMatrixAt(i,obj.matrixWorld);obj.removeFromParent()});
   instance.instanceMatrix.needsUpdate=true;instance.computeBoundingSphere();scene.add(instance);
 }
 // Static glows use one GPU point cloud per size/color, not hundreds of sprite draw calls.
 scene.updateMatrixWorld(true);
 const glowBatches=new Map();
 scene.traverse(obj=>{
   if(!obj.isSprite||!obj.userData.bulbGlow)return;
   for(let a=obj;a;a=a.parent)if(a.userData.dynamic)return;
   const scale=obj.getWorldScale(new T.Vector3());const size=Math.round(scale.x*10)/10;
   const key=obj.material.color.getHexString()+":"+size;
   if(!glowBatches.has(key))glowBatches.set(key,{size,color:obj.material.color.clone(),objects:[]});
   glowBatches.get(key).objects.push(obj);
 });
 for(const batch of glowBatches.values()){
   if(batch.objects.length<3)continue;
   const data=new Float32Array(batch.objects.length*3);
   batch.objects.forEach((o,i)=>{data.set(o.getWorldPosition(new T.Vector3()).toArray(),i*3);o.removeFromParent()});
   const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.BufferAttribute(data,3));
   scene.add(new T.Points(geometry,new T.PointsMaterial({map:glowTex,color:batch.color,size:batch.size*1.75,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false})));
 }
 const keys=new Set(),joystick={x:0,y:0},ray=new T.Raycaster(),pointer=new T.Vector2();let drag=null,closest=null,frame=0,last=0;
 const limits=kind==="cabin"?{x:4.45,zmin:-8.9,zmax:5.85}:kind==="train"?{x:2.3,zmin:-7.6,zmax:7.6}:{x:kind==="market"?12.35:10,zmin:-25,zmax:18};
 function allowed(x,z){return Math.abs(x)<limits.x&&z>limits.zmin&&z<limits.zmax&&!colliders.some(c=>Math.abs(x-c.x)<c.w&&Math.abs(z-c.z)<c.d)}
 function move(dx,dz){let x=cam.position.x+dx,z=cam.position.z+dz;if(allowed(x,cam.position.z))cam.position.x=x;if(allowed(cam.position.x,z))cam.position.z=z}
 const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 function clearSegment(a,b){const steps=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.24);for(let i=1;i<=steps;i++){const p=i/steps;if(!allowed(T.MathUtils.lerp(a.x,b.x,p),T.MathUtils.lerp(a.z,b.z,p)))return false}return true}
 function routeTo(start,goal){
  if(clearSegment(start,goal))return [goal];
  const step=.64,nx=Math.floor(limits.x*2/step)+1,nz=Math.floor((limits.zmax-limits.zmin)/step)+1,ox=-limits.x,oz=limits.zmin;
  const pos=k=>({x:ox+(k%nx)*step,z:oz+Math.floor(k/nx)*step});
  const cell=p=>Math.max(0,Math.min(nz-1,Math.round((p.z-oz)/step)))*nx+Math.max(0,Math.min(nx-1,Math.round((p.x-ox)/step)));
  function closestCell(p){let best=-1,dist=Infinity;const k=cell(p),cx=k%nx,cz=Math.floor(k/nx);for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){const x=cx+dx,z=cz+dz;if(x<0||z<0||x>=nx||z>=nz)continue;let id=z*nx+x,v=pos(id),dd=Math.hypot(v.x-p.x,v.z-p.z);if(dd<dist&&allowed(v.x,v.z)&&clearSegment(p,v)){best=id;dist=dd}}return best}
  const src=closestCell(start),dst=closestCell(goal);if(src<0||dst<0)return [goal];
  const to=pos(dst),heur=k=>{const p=pos(k);return Math.hypot(p.x-to.x,p.z-to.z)};
  const open=[src],inOpen=new Set(open),prev=new Map(),cost=new Map([[src,0]]),closed=new Set();let found=false;
  while(open.length){let index=0,best=Infinity;for(let i=0;i<open.length;i++){const v=(cost.get(open[i])||0)+heur(open[i]);if(v<best){best=v;index=i}}const k=open.splice(index,1)[0];inOpen.delete(k);if(k===dst){found=true;break}closed.add(k);const x=k%nx,z=Math.floor(k/nx),p=pos(k);
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if((!dx&&!dz)||x+dx<0||x+dx>=nx||z+dz<0||z+dz>=nz)continue;let id=(z+dz)*nx+x+dx,v=pos(id);if(closed.has(id)||!allowed(v.x,v.z)||!clearSegment(p,v))continue;let c=cost.get(k)+Math.hypot(dx,dz)*step;if(c<(cost.get(id)??Infinity)){cost.set(id,c);prev.set(id,k);if(!inOpen.has(id)){open.push(id);inOpen.add(id)}}}
  }
  if(!found)return [goal];let nodes=[goal,pos(dst)],k=dst;while(k!==src){k=prev.get(k);nodes.push(pos(k))}nodes.reverse();
  const smooth=[];let from=start,i=0;while(i<nodes.length){let j=nodes.length-1;while(j>i&&!clearSegment(from,nodes[j]))j--;smooth.push(nodes[j]);from=nodes[j];i=j+1}return smooth;
 }
 function go(id){const target=places.find(p=>p.id===id);if(!target)return;const p=cam.position;let final={x:target.x,z:target.z+(kind==="cabin"?1.1:1.45)};
  if(!allowed(final.x,final.z)){let found;for(let r of [1.6,2.0,2.5,3]){for(let i=0;i<16;i++){let a=i*Math.PI/8,q={x:target.x+Math.sin(a)*r,z:target.z+Math.cos(a)*r};if(allowed(q.x,q.z)){found=q;break}}if(found)break}if(found)final=found;}
  nav={id,points:routeTo(p,final),stuck:0,final};
 }
 function showItem(item,food=false){
  const name=typeof item==="string"?item:item.name;
  const group=buildItemModel(name);group.userData.dynamic=true;group.scale.setScalar(food ? .38 : .40);
  // Put served items on tables/counters, not on an overlay; show latest in front of camera in markets.
  if(kind==="cabin")group.position.set(food?-1.65:3.9,food ? .84 : 1.58,food ? .15 : -1);
  else if(kind==="train")group.position.set(-1.67,1.13,4.2);
  else {
   const f=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const pos=cam.position.clone().addScaledVector(f,1.30);group.position.set(pos.x,.92,pos.z);// group itself is a standalone physical model
   const base=box(pos.x,.83,pos.z,1.05,.13,.73,mats.lightWood);base.userData.dynamic=true;displays.push(base);
  }
  scene.add(group);displays.push(group);
  while(displays.length>7){const old=displays.shift();if(old.isGroup)disposeModel(old);else old.removeFromParent()}
 }
 function showSouvenirs(items){
  if(kind!=="cabin")return;
  const list=items.slice(0,9);list.forEach((item,i)=>{const obj=buildItemModel(item.name);obj.scale.setScalar(.24);obj.position.set(3.36+(i%3)*.52, .91+Math.floor(i/3)*.67,-.92);obj.rotation.y=-Math.PI/2;scene.add(obj);displays.push(obj)})
 }
 function playActivity(activity){
  if(experience)finishRide(false);
  nav=null;keys.clear();joystick.x=joystick.y=0;
  const id=activity.id;let stage=null;
  if(hasScenicRide(id)){try{stage=createScenicRide(id,mobile)}catch(e){console.error("Scenic ride could not initialize",e);return false}}
  experience={activity,startAt:performance.now(),elapsed:0,original:cam.position.clone(),yaw,pitch,prop:null,stage,lookX:0,lookY:0,held:false};
  if(stage){cam.fov=73;cam.far=270;cam.updateProjectionMatrix();experience.stage.update(0,0,0,cam);return true;}

  if(id==="sled"){const g=group();g.userData.dynamic=true;
   box(0,.43,0,1.38,.25,1.86,mats.red,g);box(0,.92,.60,1.34,.88,.22,mats.red,g);for(let side of [-1,1]){beam([side*.57,.15,-1.07],[side*.57,.15,.95],.065,mats.gold,g);beam([side*.57,.15,.95],[side*.57,.42,1.29],.06,mats.gold,g)}
   for(let side of [-1,1]){const animal=buildItemModel("Reindeer plush");animal.position.set(side*.68,0,-2.0);animal.rotation.y=Math.PI;animal.scale.setScalar(.85);g.add(animal);beam([side*.48,.5,-.96],[side*.68,.5,-1.8],.02,mats.wood,g)}
   experience.prop=g;}
  if(id==="snowman"||id==="santa"||id==="workshop"){
   const p=places.find(p=>p.id===id);activityProps.get(id)?.removeFromParent();const g=group(p.x+.55,0,p.z-.65);activityProps.set(id,g);g.userData.dynamic=true;
   if(id==="snowman"){sphere(0,.32,0,.46,.35,.46,mats.snow,g);sphere(0,.86,0,.35,.31,.35,mats.snow,g);sphere(0,1.35,0,.24,.25,.24,mats.snow,g);sphere(-.09,1.4,.21,.037,.037,.037,mats.dark,g);sphere(.09,1.4,.21,.037,.037,.037,mats.dark,g);const nose=cone(0,1.33,.31,.07,.23,.07,makeMat(0xf38a30),g);nose.rotation.x=Math.PI/2;box(0,1.12,0,.54,.15,.51,mats.red,g);box(.17,.92,.24,.15,.34,.07,mats.red,g);cylinder(0,1.66,0,.22,.15,.22,mats.dark,g)}
   else if(id==="santa"){gift(0,.0,0,.65,g,0);gift(.40,0,.35,.27,g,3)}
   else {box(0,.55,0,1.3,.12,.8,mats.wood,g);box(0,.27,0,.12,.5,.12,mats.wood,g);const toy=buildItemModel("Wooden nutcracker");toy.scale.setScalar(.63);toy.position.y=.66;g.add(toy)}
   g.scale.setScalar(.04);experience.prop=g;
  }
  return true;
 }
 function finishRide(completed=true){if(!experience)return;const e=experience;experience=null;if(e.activity.id==="sled"&&e.prop)e.prop.removeFromParent();e.stage?.dispose();cam.position.copy(e.original);yaw=e.yaw;pitch=e.pitch;cam.fov=66;cam.far=160;cam.updateProjectionMatrix();cam.rotation.order="YXZ";cam.rotation.set(pitch,yaw,0);if(completed)callbacks.onActivityDone?.(e.activity.id);}
 function updateActivity(dt){
  if(!experience)return;const e=experience,a=e.activity,id=a.id;
  const now=performance.now(),delta=Math.max(0,(now-e.startAt)/1000);e.startAt=now;if(!e.held)e.elapsed+=delta;
  const p=Math.min(1,e.elapsed/a.seconds),ease=Math.sin(Math.PI*p),angle=p*Math.PI*2;
  callbacks.onActivityProgress?.(p*100);
  if(e.stage){e.stage.update(p,e.elapsed,e.held?0:dt,cam);cam.rotateY(e.lookX);cam.rotateX(e.lookY);if(p>=1)finishRide(true);return;}

  const set=(x,y,z,tx,ty,tz)=>{cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);};
  if(id==="wheel")set(8.8+Math.cos(angle)*3.65,4.8+Math.sin(angle)*3.55,11.3,0,12,-29);
  else if(id==="tower")set(2+2*Math.sin(angle),1.75+10*ease,-17+4*ease,0,14,-29);
  else if(id==="river")set(-5.2-5.8*ease,1.75,-7-16*p,-16,1,-17);
  else if(id==="carousel")set(-7.5+Math.cos(angle)*1.9,1.7,11+Math.sin(angle)*1.9,-7.5+Math.cos(angle+.7)*5,2,11+Math.sin(angle+.7)*5);
  else if(id==="cable")set(-4-23*p,2.6+18*p,-8-32*p,8,12,-41);
  else if(id==="alps")set(2+5*Math.sin(angle),3+12*ease,-12-9*p,-18,22,-53);
  else if(id==="skate")set(.5+3.25*Math.sin(angle),1.65,11+3.25*Math.cos(angle),.5+4.5*Math.sin(angle+.45),1.5,11+4.5*Math.cos(angle+.45));
  else if(id==="bells")set(0,1.9,5.5-1.4*ease,0,4.8,2);
  else if(id==="waltz")set(7*Math.sin(angle),3+2*ease,-14+3*Math.cos(angle),1.8,11,-30);
  else if(id==="husky")set(2.1,1.08+.2*Math.sin(angle),6.6,3,.7,4.6);
  else if(id==="sled"){const x=4.3+1.6*Math.sin(angle),z=8-24*p;set(x,1.5+Math.sin(angle*4)*.07,z,x,1.05,z-4);if(e.prop)e.prop.position.set(x,0,z-2.6)}
  else if(id==="quay")set(9,1.75,12-31*p,18,2,-9);
  else if(id==="arctic")set(0,1.8,5-12*p,0,3,-28);
  else if(id==="igloo")set(8.3,1.18,11,8.3+.7*Math.sin(angle),5,11-.9*Math.cos(angle));
  else if(id==="snowwalk")set(1.4*Math.sin(angle),1.8,-9-13*p,0,8,-30);
  else if(id==="train-view")set(.7,1.55,1.45,-10,1.8,1.45);
  else if(id==="train-suite")set(.05,1.55,-6.0,-2.4,1.15,-5.6);
  else if(id==="cabin-aurora")set(0,1.7,-4.8,.2*Math.sin(angle),9,-9);
  else if(id==="cabin-fire")set(-2.0,1.3,-1.3,-4.1,.75,-2);
  else {set(a.x+Math.sin(angle)*.5,1.6,a.z+2.7,a.x+.55,.95,a.z-.65);if(e.prop)e.prop.scale.setScalar(Math.min(1,.05+p*3))}
  cam.rotateY(e.lookX);cam.rotateX(e.lookY);if(p>=1)finishRide(true);
 }
 function focusPhoto(id="photo"){
  if(kind!=="market")return;
  if(id==="romantic-photo"){cam.position.set(0,1.78,10.3);const aim=new T.Vector3(0,2.6,2.4);cam.lookAt(aim);yaw=cam.rotation.y;pitch=cam.rotation.x;cam.updateMatrixWorld();return}

  const focus=({france:[0,14,-29],germany:[0,7.5,-30],switzerland:[-15,18,-52],austria:[1.8,13,-29],sweden:[0,5.8,-26],finland:[0,12,-31]})[d.id];
  if(!focus)return;const dx=focus[0]-cam.position.x,dz=focus[2]-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(focus[1]-cam.position.y,Math.hypot(dx,dz));cam.rotation.order="YXZ";cam.rotation.set(pitch,yaw,0);cam.updateMatrixWorld();
 }
 function trigger(id){if(id==="photo")focusPhoto();callbacks.onInteract?.(id)}
 function interact(){if(closest)trigger(closest.id)}
 const keydown=e=>{if(!active||paused)return;let k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","e","escape"].includes(k)){if(k!=="escape"&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLTextAreaElement))e.preventDefault();keys.add(k);if(k==="e"&&!e.repeat)interact();if(k!=="e")nav=null}};
 const keyup=e=>keys.delete(e.key.toLowerCase());
 function blur(){keys.clear();joystick.x=joystick.y=0;drag=null}
 function down(e){if(!active||(paused&&!experience))return;drag={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,moved:false};renderer.domElement.setPointerCapture(e.pointerId)}
 function pointerMove(e){if(!drag||(paused&&!experience))return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.hypot(e.clientX-drag.ox,e.clientY-drag.oy)>4)drag.moved=true;if(experience){experience.lookX=T.MathUtils.clamp(experience.lookX-dx*.004,-Math.PI,Math.PI);experience.lookY=T.MathUtils.clamp(experience.lookY-dy*.003,-.75,.95);return;}yaw-=dx*.004;pitch=T.MathUtils.clamp(pitch-dy*.003,-.62,1.35);if(drag.moved)nav=null}
 function up(e){if(drag&&!drag.moved&&!paused){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,cam);const hit=ray.intersectObjects(targets.map(t=>t.label),false)[0];if(hit){const target=targets.find(t=>t.label===hit.object);if(target){if(Math.hypot(cam.position.x-target.place.x,cam.position.z-target.place.z)<3.4)trigger(target.place.id);else go(target.place.id)}}}drag=null}
 window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);window.addEventListener("blur",blur);renderer.domElement.addEventListener("pointerdown",down);renderer.domElement.addEventListener("pointermove",pointerMove);renderer.domElement.addEventListener("pointerup",up);renderer.domElement.addEventListener("pointercancel",blur);
 const ro=new ResizeObserver(()=>{if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h)});ro.observe(host);
 function tick(now){if(disposed)return;frame=requestAnimationFrame(tick);const dt=Math.min(.12,(now-(last||now))/1000);last=now;time+=dt;
  let movement=0;
  if(!paused&&active&&!experience){const forward=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0)+joystick.y;const side=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0)+joystick.x;
   if(Math.abs(forward)+Math.abs(side)>.01){nav=null;let len=Math.max(1,Math.hypot(forward,side));move((Math.cos(yaw)*side-Math.sin(yaw)*forward)*3.9*dt/len,(-Math.sin(yaw)*side-Math.cos(yaw)*forward)*3.9*dt/len);movement=1}
   else if(nav){let wp=nav.points[0];if(wp){let dx=wp.x-cam.position.x,dz=wp.z-cam.position.z,dist=Math.hypot(dx,dz);if(dist<.20){nav.points.shift();nav.stuck=0}else{yaw+=shortest(yaw,Math.atan2(-dx,-dz))*Math.min(1,dt*6);pitch*=1-dt*4;const old=cam.position.clone();move(dx/dist*Math.min(dist,dt*7.2),dz/dist*Math.min(dist,dt*7.2));movement=1;if(old.distanceTo(cam.position)<.008)nav.stuck+=dt;else nav.stuck=0;if(nav.stuck>1.25){const safe=nav.final;if(allowed(safe.x,safe.z)){cam.position.x=safe.x;cam.position.z=safe.z}nav.points=[]}}}
    else{const p=places.find(p=>p.id===nav.id);const id=nav.id;nav=null;if(p){yaw=Math.atan2(cam.position.x-p.x,cam.position.z-p.z);trigger(id)}}}
  }
  if(kind==="proposal"||kind==="ending"){yaw=Math.sin(time*.13)*.045;pitch=kind==="ending"?.33:.10;}
  cam.position.y=start[1]+(movement?.038*Math.sin(time*10):.008*Math.sin(time*1.6));cam.rotation.order="YXZ";cam.rotation.set(pitch,yaw,0);
  if(experience)updateActivity(dt);
  if(!experience?.stage)for(const a of animated)a(time,dt);
  let nearest=null,dist=3.4;for(const target of targets){const dist=Math.hypot(cam.position.x-target.place.x,cam.position.z-target.place.z);target.g.visible=!experience&&dist<(kind==="train"?9:16);target.label.visible=dist>(kind==="train"?2.8:1.9)}for(const p of places){let dd=Math.hypot(cam.position.x-p.x,cam.position.z-p.z);if(dd<dist){nearest=p;dist=dd}}
  if(nearest?.id!==closest?.id){closest=nearest;callbacks.onNear?.(nearest?.id||null)}
  if(Math.floor(time*8)!==Math.floor((time-dt)*8))callbacks.onPosition?.({x:cam.position.x,z:cam.position.z,yaw});
  renderer.render(experience?.stage?.scene||scene,cam);
 }
 frame=requestAnimationFrame(tick);
 return {go,interact,playActivity,stopActivity(){finishRide(false)},holdActivity(value){if(experience)experience.held=value},showItem,showSouvenirs,setPaused(b){paused=b;keys.clear();joystick.x=joystick.y=0;drag=null},setJoystick(x,y){joystick.x=x;joystick.y=y;if(x||y)nav=null},resetView(){cam.position.set(...start);yaw=initialYaw;pitch=initialPitch;nav=null},capture(photoId){const old=cam.position.clone(),q=cam.quaternion.clone(),yp=[yaw,pitch];if(photoId==="romantic-photo"||photoId==="photo")focusPhoto(photoId);const drawn=targets.map(t=>t.g.visible);targets.forEach(t=>t.g.visible=false);renderer.render(experience?.stage?.scene||scene,cam);const shot=document.createElement("canvas");shot.width=Math.min(960,renderer.domElement.width);shot.height=Math.round(shot.width*renderer.domElement.height/renderer.domElement.width);shot.getContext("2d").drawImage(renderer.domElement,0,0,shot.width,shot.height);const data=shot.toDataURL("image/jpeg",.72);targets.forEach((t,i)=>t.g.visible=drawn[i]);cam.position.copy(old);cam.quaternion.copy(q);yaw=yp[0];pitch=yp[1];return data},dispose(){disposed=true;experience?.stage?.dispose();experience=null;cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);window.removeEventListener("blur",blur);renderer.domElement.removeEventListener("pointerdown",down);renderer.domElement.removeEventListener("pointermove",pointerMove);renderer.domElement.removeEventListener("pointerup",up);renderer.domElement.removeEventListener("pointercancel",blur);const set=new Set();scene.traverse(o=>{if(o.geometry)set.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){set.add(m);for(const prop in m)if(m[prop]?.isTexture)set.add(m[prop])}}});set.add(glowTex);for(const obj of set)obj.dispose();renderer.dispose();renderer.domElement.remove();}};
}
