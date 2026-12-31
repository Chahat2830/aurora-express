// Original observation-car interior, moving landscape and boarding/detrain sequences.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b),lerp=T.MathUtils.lerp;
export const trainViews={
 france:{title:"Snowy Parisian countryside",description:"French villages, frosted gardens and Paris in the distance."},
 germany:{title:"Bavarian Christmas villages",description:"Half-timbered houses, glowing market lights and evergreen forests."},
 switzerland:{title:"The illuminated Swiss Alps",description:"Snow-covered mountain peaks, chalets and glittering Alpine trails."},
 austria:{title:"Austria's winter valleys",description:"Golden palaces, village church spires and snowy mountain slopes."},
 sweden:{title:"Swedish winter wonderland",description:"Red Nordic cottages, frozen lakes and falling snow."},
 finland:{title:"Into the Arctic Circle",description:"Lapland cabins, snow-laden pines, icy lakes and dancing aurora."}
};
function batchTile(root){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),lists=new Map();
 root.traverse(o=>{if(!o.isMesh||o.material.transparent||Array.isArray(o.material))return;for(let q=o;q&&q!==root;q=q.parent)if(q.userData.independent)return;const key=o.geometry.uuid+":"+o.material.uuid;if(!lists.has(key))lists.set(key,[]);lists.get(key).push(o)});
 for(const list of lists.values()){if(list.length<3)continue;const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
 list.forEach((o,i)=>{inst.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();root.add(inst)}
}
function snowTexture(){const c=document.createElement("canvas");c.width=c.height=32;const x=c.getContext("2d"),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,"rgba(255,255,255,.98)");g.addColorStop(.35,"rgba(255,255,255,.83)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,32,32);return new T.CanvasTexture(c)}
function proceduralTexture(kind){
 const cv=document.createElement("canvas");cv.width=cv.height=256;const x=cv.getContext("2d");
 if(kind==="wood"){x.fillStyle="#69432e";x.fillRect(0,0,256,256);for(let i=0;i<95;i++){let y=(i*13.37)%256;x.strokeStyle=i%3?"#81563d44":"#36221a65";x.lineWidth=1+(i%4)*.3;x.beginPath();x.moveTo(0,y);for(let j=0;j<=16;j++)x.lineTo(j*16,y+Math.sin(j*.6+i)*1.8);x.stroke()}}
 else{x.fillStyle="#532332";x.fillRect(0,0,256,256);x.strokeStyle="#a66b4b";x.lineWidth=3;for(let i=0;i<256;i+=64)for(let j=0;j<256;j+=64){x.beginPath();x.moveTo(i+32,j+8);x.lineTo(i+56,j+32);x.lineTo(i+32,j+56);x.lineTo(i+8,j+32);x.closePath();x.stroke();x.fillStyle="#c8986d";x.fillRect(i+30,j+30,4,4)}}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==="wood"?3:2,kind==="wood"?7:13);return t
}
export function buildLuxuryTrain(c){
 const {scene,d,mobile,mats,makeMat,box,sphere,cone,cylinder,beam,mesh,group,bulb,point,sign,roof,collide,animated,snowyPine}=c;
 const country=d?.id||"france",look=trainViews[country],walnut=makeMat(0x573724),rim=makeMat(0xb88b51,0x331907,.32),cream=makeMat(0xd3bf9e),seat=makeMat(0x4a1829,0,.86),seatLight=makeMat(0x7f354b),trim=makeMat(0x173a3a),cushion=makeMat(0xb99a73),white=makeMat(0xe8ddc2),glow=new T.MeshBasicMaterial({color:0xffd6a3,toneMapped:false}),blueGlow=new T.MeshBasicMaterial({color:0x9eeaff,toneMapped:false});
 const wood=new T.MeshStandardMaterial({map:proceduralTexture("wood"),roughness:.69}),carpet=new T.MeshStandardMaterial({map:proceduralTexture("carpet"),roughness:.94});
 const round=new RoundedBoxGeometry(1,1,1,mobile?2:3,.12),rounded=(x,y,z,w,h,depth,m,p=scene)=>mesh(round,m,x,y,z,w,h,depth,p);
 box(0,-.14,0,6.05,.26,18.4,wood);box(0,.016,0,1.76,.035,17.9,carpet);
 for(let s of [-1,1]){box(s*.89,.038,0,.035,.018,17.9,rim);box(s*.97,.038,0,.027,.017,17.9,rim)}
 // Curved ceiling built from longitudinal timber ribs and ivory panels.
 for(let i=0;i<21;i++){const a=-1.23+i/20*2.46,x=3.18*Math.sin(a),y=2.57+1.42*Math.cos(a);const panel=box(x,y,0,.54,.12,18.25,i%5===0?walnut:cream);panel.rotation.z=-a;}
 for(let z of [-8.65,-5.6,-2.8,0,2.8,5.6,8.65]){
  for(let i=0;i<18;i++){const a=-1.20+i/18*2.4,b=-1.20+(i+1)/18*2.4;beam([3.18*Math.sin(a),2.57+1.39*Math.cos(a),z],[3.18*Math.sin(b),2.57+1.39*Math.cos(b),z],.036,rim)}
 }
 for(let s of [-1,1]){
  box(s*2.90,.46,0,.27,.92,18.1,wood);
  box(s*2.86,3.27,0,.22,.40,18.1,walnut);box(s*2.7,.91,0,.16,.075,18.0,rim);
  box(s*2.67,3.1,0,.105,.055,17.9,glow);
  for(let z of [-8.7,-4.4,0,4.4,8.7]){box(s*2.91,1.96,z,.27,3.25,.36,wood);box(s*2.75,1.97,z,.045,2.2,.055,rim)}
  // Panoramic glass only, no opaque wall across the view.
  const clearGlass=new T.MeshPhysicalMaterial({color:0x9fd4f6,transparent:true,opacity:.055,roughness:.11,metalness:.07,depthWrite:false,side:T.DoubleSide});
  for(let z of [-6.55,-2.2,2.2,6.55]){
   box(s*2.93,2.03,z,.025,2.13,4.04,clearGlass);
   box(s*2.76,2.98,z,.12,.10,4.0,rim);box(s*2.76,1.02,z,.12,.10,4.0,rim);
   for(let zz of [-1.95,1.95]){box(s*2.77,2,z+zz,.11,2.02,.10,rim);rounded(s*2.65,2.02,z+zz,.22,2,.38,seat);for(let k=0;k<3;k++)box(s*2.53,1.24+k*.65,z+zz,.025,.035,.37,rim)}
   box(s*2.82,3.13,z,.24,.19,4.03,trim);box(s*2.67,3.06,z,.05,.035,4.03,rim);
   // Two-seat lounge facing each huge window; no dining or food fixtures.
   const g=group(s*1.93,0,z);
   rounded(0,.32,0,1.43,.36,2.54,walnut,g);rounded(0,.64,0,1.45,.33,2.48,seat,g);
   // Seat back on aisle side so the seated passenger looks out the window.
   rounded(-s*.63,1.0,0,.29,1.08,2.44,seat,g);
   for(let k of [-1,1]){rounded(-s*.47,1.01,k*.61,.18,.85,1.12,seatLight,g);rounded(0,.88,k*1.20,1.44,.22,.22,seat,g);rounded(-s*.26,1.12,k*.6,.22,.35,.44,cushion,g)}
   box(s*.80,.37,0,.065,.10,2.43,rim,g);
   collide(s*1.93,z,1.47,2.52);
  }
 }
 // Warm wall sconces with brass fittings and readable first-class details.
 for(let z of [-6.55,-2.2,2.2,6.55]){
  rounded(0,3.77,z,.70,.12,1.52,rim);rounded(0,3.68,z,.57,.08,1.34,glow);
  point(0,3.0,z,28,8,0xffd0a0);
  for(let s of [-1,1]){box(s*2.69,2.24,z-2.13,.12,.56,.15,rim);sphere(s*2.55,2.45,z-2.13,.18,.24,.18,glow)}
 }
 for(let end of [-1,1]){
  const z=end*9.08;
  for(let s of [-1,1]){box(s*2.06,1.83,z,1.86,3.66,.22,wood);box(s*1.05,1.52,z-end*.15,.07,2.8,.07,rim)}
  box(0,3.45,z,2.25,.53,.24,walnut);
  for(let s of [-1,1]){rounded(s*.5,1.55,z,.97,2.8,.16,trim);box(s*.5,2.14,z-end*.10,.67,.78,.035,makeMat(0x7893a5,0x1f3e50));box(s*.11,1.34,z-end*.14,.055,.28,.10,rim);}
 }
 sign("AURORA EXPRESS","CHAHAT  ♥  RITIKA",0,3.42,-8.91,3.10,.48);sign("OBSERVATION CAR",d?.city.toUpperCase()||"FIRST CLASS",0,3.42,8.91,3.05,.48);
 // Landscape: moving tiles with distinct silhouettes, layers and scenery in each country.
 box(0,-.70,0,190,.45,200,mats.snow);
 const treeGreen=makeMat(0x20514a),treeDeep=makeMat(0x183c3c),roofRed=makeMat(0x75353b),forestSnow=makeMat(0xd8e9f7),nightSnow=makeMat(0xb2cce3),stone=makeMat(0x8795ac),light=new T.MeshBasicMaterial({color:0xffd490,toneMapped:false}),lake=makeMat(0x658dab,0x0b273f,.19),dark=makeMat(0x30252b),houseMats=[makeMat(0xb8997e),makeMat(0xc2a99b),makeMat(0x994942),makeMat(0x64798a),makeMat(0xd6c2a5)];
 const mkPine=(x,z,s,p)=>{cylinder(x,.45*s,z,.1*s,.9*s,.1*s,walnut,p);for(let k=0;k<3;k++){let r=(.92-k*.21)*s,y=(.7+k*.6)*s;cone(x,y,z,r,1.45*s,r,k%2?treeDeep:treeGreen,p);cone(x,y+.18*s,z,r*.81,1.27*s,r*.81,forestSnow,p)}};
 function house(x,z,w,h,p,style,rot=0){const g=group(x,0,z,p);g.rotation.y=rot;const wall=style==="nordic"?houseMats[2]:style==="alpine"?walnut:houseMats[(Math.round(z)+30)%houseMats.length<0?0:Math.abs(Math.round(z)+30)%houseMats.length];
  box(0,h*.5,0,w,h,w*.70,wall,g);roof(0,h,0,w+.36,w*.76+.38,w*.27,g,style==="nordic"?dark:roofRed);
  for(let y=1.25;y<h-.15;y+=1.45)for(let xx=-w/2+.60;xx<w/2-.28;xx+=1.05){box(xx,y,w*.36,.52,.78,.05,light,g);box(xx,y,w*.38,.031,.78,.03,walnut,g);box(xx,y,w*.38,.52,.031,.03,walnut,g)}
  if(style==="german"){for(let xx of [-w*.43,0,w*.43])box(xx,h/2,w*.365,.11,h,.09,walnut,g);for(let y=.3;y<h;y+=1.45)box(0,y,w*.37,w,.10,.075,walnut,g);beam([-w*.43,.45,w*.38],[0,h-.22,w*.38],.045,walnut,g);beam([0,h-.22,w*.38],[w*.43,.45,w*.38],.045,walnut,g)}
  if(style==="alpine"||style==="nordic"){for(let xx=-w*.40;xx<w*.45;xx+=.38)sphere(xx,h+.09,w*.39,.059,.059,.059,light,g);box(0,.66,w*.36,.65,1.32,.08,trim,g)}
  if(style==="french"){box(0,h*.66,w*.40,w+.12,.11,.18,cream,g);for(let x of [-w*.43,w*.43])box(x,h*.5,w*.362,.11,h,.055,cream,g);for(let i=0;i<2;i++)box((i-.5)*w*.65,h+.36,w*.24,.65,.51,.37,wall,g)}
  return g
 }
 function tower(x,z,h,p){const g=group(x,0,z,p);for(let j=0;j<6;j++){let a=j/6,b=(j+1)/6,r=3.3*(1-a)+.18,rr=3.3*(1-b)+.18;for(let s of [-1,1])for(let t of [-1,1]){beam([s*r,h*a,t*r],[s*rr,h*b,t*rr],.12,rim,g);beam([s*r,h*a,t*r],[-s*rr,h*b,t*rr],.05,rim,g);sphere(s*r,h*a,t*r,.085,.085,.085,light,g)}}beam([0,h,0],[0,h+2.2,0],.09,rim,g);sphere(0,h+2.2,0,.18,.18,.18,light,g)}
 function church(x,z,p,style){const g=house(x,z,5,4.6,p,style,Math.PI/2);box(0,5.0,-.8,1.8,2.7,1.8,cream,g);cone(0,7,-.8,1.33,3.4,1.33,dark,g);box(0,8.87,-.8,.12,.65,.12,rim,g);sphere(0,8.54,-.8,.15,.15,.15,light,g);}
 function mountain(x,z,r,h,p,seed){
  const g=group(x,0,z,p),rings=[],N=17,levels=[0,.18,.39,.62,.80,1],verts=[],colors=[];
  const snowy=new T.Color(0xe7f2fd),rock=new T.Color(0x677b95);
  for(let l=0;l<levels.length;l++){const f=levels[l],row=[];for(let j=0;j<N;j++){const a=j/N*Math.PI*2,rad=r*Math.pow(1-f,.82)*(.85+.20*Math.sin(j*2.18+seed+l*.7));row.push(new T.Vector3(Math.cos(a)*rad+Math.sin(seed)*f*3.6,h*f+(l>0&&l<5?Math.sin(j*2.96+seed)*h*.045:0),Math.sin(a)*rad*.8+Math.cos(seed)*f*2))}rings.push(row)}
  function tri(a,b,c,k,j){verts.push(...a.toArray(),...b.toArray(),...c.toArray());const col=(k>1||Math.sin(j*4+seed)>.12?snowy:rock).clone().multiplyScalar(.72+.25*Math.abs(Math.sin(j*2.7+k+seed)));for(let n=0;n<3;n++)colors.push(col.r,col.g,col.b)}
  for(let k=0;k<5;k++)for(let j=0;j<N;j++){let n=(j+1)%N;tri(rings[k][j],rings[k][n],rings[k+1][j],k,j);tri(rings[k][n],rings[k+1][n],rings[k+1][j],k,j)}
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide}),0,0,0,1,1,1,g);
  if(country==="switzerland"||country==="austria"){const center=x<0?0:Math.PI;for(let j=0;j<20;j++){let f=.12+j/19*.64,a=center+.14*Math.sin(j*.55),az=((a/(Math.PI*2)*N)%N+N)%N,n=Math.floor(az),q=az-n,level=f*5,l=Math.floor(level),t=level-l;const v=rings[l][n].clone().lerp(rings[l][(n+1)%N],q).lerp(rings[l+1][n].clone().lerp(rings[l+1][(n+1)%N],q),t);v.x+=.25*Math.cos(a);v.z+=.25*Math.sin(a);v.y+=.22;sphere(v.x,v.y,v.z,.19,.19,.19,j%4?light:blueGlow,g)}}
 }
 function lampSimple(x,z,p){cylinder(x,1.1,z,.065,2.2,.065,dark,p);box(x,2.36,z,.29,.36,.29,light,p);cone(x,2.64,z,.23,.22,.23,dark,p)}
 const moving=[];const span=48,count=mobile?3:4;
 for(let s of [-1,1])for(let n=0;n<count;n++){
  const tile=group(0,0,-span*(count-1)/2+n*span);tile.userData.dynamic=true;
  // Snowdrifts, trackside fence and a village lane add scale, instead of an empty white field.
  for(let j=0;j<12;j++){const z=-23+j*4.1,x=s*(5.2+j%3*.54);sphere(x,-.18,z,.95,.35,1.8,forestSnow,tile);if(j%2===0){box(s*6.6,.43,z,.10,.84,.10,walnut,tile);box(s*6.6,.55,z+2.1,.08,.08,4.2,walnut,tile)}}
  if(country!=="sweden"&&country!=="finland"){box(s*10,-.09,0,2.5,.055,47,nightSnow,tile);for(let k=0;k<10;k++)box(s*9.95,-.04,-22+k*4.7,.045,.019,3.0,forestSnow,tile)}
  for(let j=0;j<7;j++){const z=-22+j*7.1,x=s*(8+(j*3+n*2)%8);mkPine(x,z,.75+(j%3)*.28,tile);if(j%3===0)lampSimple(s*5.8,z,tile)}
  const town=country==="france"?"french":country==="germany"?"german":country==="switzerland"?"alpine":country==="austria"?"french":"nordic";
  if(country==="sweden"||country==="finland"){
   box(s*19,-.26,0,21,.19,40,lake,tile);for(let j=0;j<10;j++)box(s*(11+j*1.74),-.16,-15+j*2.8,.045,.017,5,nightSnow,tile)
   for(let j=0;j<4;j++)house(s*(30+j%2*5),-18+j*11,4.7,2.8,tile,"nordic",s*-.85);
   if(country==="finland"){for(let j=0;j<2;j++){const g=group(s*13,0,-8+j*21,tile);sphere(0,.95,0,1.95,1.38,1.95,makeMat(0x5986a0,0x113e4e,.25),g);for(let k=0;k<8;k++){const a=k*Math.PI/4;beam([Math.cos(a)*1.95,0,Math.sin(a)*1.95],[0,2.25,0],.04,rim,g)}sphere(0,1.3,0,.18,.18,.18,light,g)}}
  }else{
   for(let j=0;j<4;j++){const z=-18+j*11,x=s*(12+j%2*5);house(x,z,4.3+(j%2),3+(country==="france"||country==="austria"?j%3*1.25:j%2*.6),tile,town,s*-.90)}
   if(country==="germany")for(let j=0;j<9;j++)sphere(s*10,2.5+.7*Math.sin(j*.65),-20+j*4.9,.085,.085,.085,light,tile);
   if(country==="austria"||country==="germany")church(s*23,7,tile,town);
  }
  batchTile(tile);moving.push({g:tile,speed:8});
  const far=group(0,0,-span*(count-1)/2+n*span);far.userData.dynamic=true;
  for(let j=0;j<5;j++){const z=-20+j*10,x=s*(35+(j*4+n)%10);mkPine(x,z,1.3+j%3*.2,far)}
  if(country==="switzerland"||country==="austria"||country==="finland")for(let j=0;j<3;j++)mountain(s*(53+j*5),-16+j*17,16+j*3,(country==="switzerland"?28:16)+j*4,far,n+j+s);
  else if(country==="france"&&n===1&&s===-1)tower(s*44,0,21,far);
  else if(country==="germany")for(let j=0;j<9;j++)mkPine(s*(43+j%3*5),-21+j*5,1.7,far);
  batchTile(far);moving.push({g:far,speed:3.3});
 }
 // Snow particles never appear inside the carriage.
 const N=mobile?320:640,a=new Float32Array(N*3);
 for(let i=0;i<N;i++)a.set([(i%2?-1:1)*(4+(i*2.27)%52),(i*1.79)%18,-65+(i*3.87)%130],i*3);
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(a,3));
 scene.add(new T.Points(geo,new T.PointsMaterial({color:0xeaf7ff,size:country==="sweden"||country==="finland"?.15:.10,map:snowTexture(),transparent:true,opacity:.85,depthWrite:false})));
 let travelSpeed=1;
 animated.push((t,dt)=>{for(const o of moving){o.g.position.z+=dt*o.speed*travelSpeed;if(o.g.position.z>span*count/2)o.g.position.z-=span*count}for(let i=0;i<N;i++){a[i*3+1]-=dt*(.7+i%5*.14);a[i*3+2]+=dt*(3.8*travelSpeed+.3);if(a[i*3+1]<-.3)a[i*3+1]=18;if(a[i*3+2]>65)a[i*3+2]=-65}geo.attributes.position.needsUpdate=true;});
 return {setMotion(v){travelSpeed=v?1:0},view:look};
}

// Reusable 3D platform. Door panels truly slide apart; camera passes through the open coach.
export function createTrainTransfer(direction,country,mobile){
 const scene=new T.Scene();scene.background=new T.Color(0x182f4c);scene.fog=new T.FogExp2(0x243b55,.016);
 const stars=new Float32Array(210*3);for(let j=0;j<210;j++){const a=j*2.399,b=.18+(j*.618%1)*1.36;stars.set([96*Math.cos(a)*Math.cos(b),96*Math.sin(b),96*Math.sin(a)*Math.cos(b)],j*3)}const starGeo=new T.BufferGeometry();starGeo.setAttribute("position",new T.BufferAttribute(stars,3));scene.add(new T.Points(starGeo,new T.PointsMaterial({color:0xe0e9ff,size:.14,fog:false,transparent:true,opacity:.85})));
 const geos={box:new T.BoxGeometry(1,1,1),round:new RoundedBoxGeometry(1,1,1,2,.09),sphere:new T.SphereGeometry(1,8,6),cone:new T.ConeGeometry(1,1,10),cyl:new T.CylinderGeometry(1,1,1,12)};
 const mat=(color,emissive=0)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity:emissive?.6:0,roughness:.65});
 const M={snow:mat(0xd7e5f1),green:mat(0x173a3a),gold:mat(0xc5a26a,0x48280d),dark:mat(0x27323f),wood:mat(0x67472d),cream:mat(0xe7caa1),red:mat(0x69293d),glass:mat(0x486e82,0x172a36),light:new T.MeshBasicMaterial({color:0xffddab,toneMapped:false})};
 const mesh=(g,m,x,y,z,w,h,d,p=scene)=>{const o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o};
 const b=(x,y,z,w,h,d,m,p=scene)=>mesh(geos.box,m,x,y,z,w,h,d,p);
 const r=(x,y,z,w,h,d,m,p=scene)=>mesh(geos.round,m,x,y,z,w,h,d,p);
 const ball=(x,y,z,w,h,d,m,p=scene)=>mesh(geos.sphere,m,x,y,z,w,h,d,p);
 const beam=(a,c,w,m,p=scene)=>{const av=new T.Vector3(...a),cv=new T.Vector3(...c),v=cv.clone().sub(av),o=mesh(geos.cyl,m,0,0,0,w,v.length(),w,p);o.position.copy(av.add(cv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o};
 function label(text,sub,x,y,z,w,p=scene){const c=document.createElement("canvas");c.width=900;c.height=190;const a=c.getContext("2d");a.fillStyle="#183434";a.fillRect(0,0,900,190);a.strokeStyle="#d3aa6b";a.lineWidth=7;a.strokeRect(12,12,876,166);a.font="bold 62px Georgia";a.fillStyle="#fbe5b4";a.textAlign="center";a.fillText(text,450,80,850);a.font="27px Arial";a.fillText(sub,450,132,840);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return mesh(new T.PlaneGeometry(w,w*.21),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z,1,1,1,p)}
 scene.add(new T.HemisphereLight(0xbddef9,0x705043,1.62));const moon=new T.DirectionalLight(0xb5d4ff,1.65);moon.position.set(-7,13,8);scene.add(moon);const warm=new T.PointLight(0xffcc88,92,14);warm.position.set(0,3.6,3);scene.add(warm);
 b(0,-.3,0,86,.4,82,M.snow);b(0,-.10,6.1,35,.25,9.1,M.dark);b(0,.07,1.93,35,.13,.20,M.gold);
 // Exterior coach aligned along x; door opens on the platform (positive z).
 r(0,.35,-1.15,30,.32,5.85,M.dark);r(0,4.43,-1.15,30.2,.55,5.95,M.green);
 b(0,.69,-1.15,30,.25,5.3,M.wood);b(0,2.58,-4.05,30,3.70,.15,M.green);b(-15,2.6,-1.1,.17,3.72,5.8,M.green);b(15,2.6,-1.1,.17,3.72,5.8,M.green);
 for(let s of [-1,1]){
  b(s*8.12,1.13,1.78,13.70,.76,.14,M.green);b(s*8.12,3.97,1.78,13.70,.47,.16,M.green);
  b(s*8.12,1.61,1.85,13.70,.06,.05,M.gold);b(s*8.12,3.54,1.85,13.70,.055,.05,M.gold);
  for(let i=0;i<4;i++){let x=s*(3.0+i*3.2);r(x,2.56,1.79,2.95,1.63,.12,M.gold);r(x,2.56,1.865,2.76,1.45,.09,M.glass);b(x,2.56,1.92,.035,1.45,.035,M.dark);b(x,2.56,1.935,2.73,.035,.035,M.dark)}
  b(s*1.29,2.57,1.8,.18,3.32,.17,M.gold);
  for(let xx of [s*7,s*12])for(let z of [-3.0,.55]){let wh=mesh(geos.cyl,M.dark,xx,.36,z,.47,.19,.47);wh.rotation.x=Math.PI/2}
 }
 const doors=[];for(let s of [-1,1]){const g=new T.Group();g.position.set(s*.63,0,1.86);g.userData.independent=true;scene.add(g);r(0,2.37,0,1.27,3.28,.17,M.green,g);r(0,2.75,.11,.91,1.37,.10,M.gold,g);r(0,2.75,.18,.78,1.20,.045,M.glass,g);boxHandle(s,g);doors.push({g,s})}
 function boxHandle(s,g){b(-s*.41,1.67,.15,.09,.38,.10,M.gold,g)}
 b(0,4.04,1.92,2.56,.44,.12,M.green);label("AURORA EXPRESS","FIRST CLASS · CHAHAT & RITIKA",0,4.05,2.01,2.55);
 b(0,.44,1.96,2.56,.26,.75,M.gold);b(0,.20,2.43,2.72,.22,.60,M.dark);
 // Visible vestibule and warm carriage interior behind the sliding doors.
 b(0,4.02,-1.06,5.9,.19,5.5,M.cream);b(0,.8,-1.06,2.45,.025,5.5,M.red);b(0,2.14,-3.91,5.8,3.12,.13,M.wood);
 for(let x of [-1.83,0,1.83]){r(x,2.40,-3.81,1.63,1.32,.095,M.gold);r(x,2.40,-3.74,1.47,1.16,.07,M.glass);b(x,2.40,-3.68,.035,1.16,.04,M.dark)}
 b(0,1.65,-3.70,5.8,.075,.1,M.gold);label("WELCOME ABOARD","YOUR WINTER JOURNEY",0,3.44,-3.68,2.45);
 for(let s of [-1,1]){r(s*2.12,1.16,-.5,1.37,.74,2.05,M.red);r(s*2.62,1.75,-.5,.29,1.15,2.08,M.red);b(s*2.6,2.83,-.5,.21,.10,4.6,M.gold);b(s*2.3,3.67,-.2,.15,.10,5.1,M.light)}
 b(0,3.76,-.95,.7,.12,1.9,M.light);
 // Snowy platform roof, lanterns and evergreen background.
 for(let x of [-12,-6,6,12]){b(x,2.7,8.5,.18,5.4,.18,M.dark);b(x,4.65,8.5,.37,.48,.37,M.light);b(x,5.35,8.5,5.7,.15,4.3,M.dark);b(x,5.5,8.5,5.9,.16,4.4,M.snow)}
 for(let i=0;i<22;i++){let x=-31+i*2.9,z=-8-(i%3)*4;for(let k=0;k<3;k++){mesh(geos.cone,M.green,x,.9+k*.65,z,1.1-k*.23,1.7,1.1-k*.23);mesh(geos.cone,M.snow,x,1.1+k*.65,z,.83-k*.17,1.35,.83-k*.17)}}
 label(direction==="board"?"PLATFORM 01":"ARRIVALS",country||"THE WINTER JOURNEY",-4.8,3.55,8.52,3.6);
 const N=mobile?200:430,a=new Float32Array(N*3);for(let i=0;i<N;i++)a.set([-25+(i*3.17)%50,(i*1.9)%12,3+(i*2.17)%17],i*3);const sg=new T.BufferGeometry();sg.setAttribute("position",new T.BufferAttribute(a,3));scene.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.08,map:snowTexture(),transparent:true,opacity:.85,depthWrite:false})));
 batchTile(scene);
 const update=(p,t,dt,cam)=>{
  let open=direction==="board"?smooth(p,.20,.48):smooth(p,.02,.37);for(const {g,s} of doors)g.position.x=s*(.63+open*1.28);
  if(direction==="board"){
   let k=smooth(p,.0,.22),v=smooth(p,.46,1);cam.position.set(lerp(-5.6,0,k),lerp(1.72,2.32,v),lerp(9.1,-1.28,v));cam.lookAt(0,lerp(2.35,2.26,v),lerp(1.83,-3.2,v));
  }else{
   const v=smooth(p,.31,.94);cam.position.set(lerp(0,-.55,v),lerp(2.33,1.75,v),lerp(-1.65,7.4,v));cam.lookAt(lerp(0,-2.5,v),2.22,lerp(1.83,11.0,v));
  }
  for(let i=0;i<N;i++){a[i*3+1]-=dt*.84;if(a[i*3+1]<.1)a[i*3+1]=12;}sg.attributes.position.needsUpdate=true;
 };
 // Keep door panels independent from static geometry; they are groups excluded below.
 return {scene,update,dispose(){const rs=new Set();scene.traverse(o=>{if(o.geometry)rs.add(o.geometry);if(o.material){rs.add(o.material);if(o.material.map)rs.add(o.material.map)}});rs.forEach(o=>o.dispose?.())}};
}
