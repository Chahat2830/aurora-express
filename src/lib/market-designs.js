// Original procedural worlds. Coordinates are in walking metres, not real city maps.
// This module deliberately gives each stop a different street plan and skyline.
import * as T from "three";
import {buildItemModel} from "./item-models";

const n=(a,b)=>a+Math.random()*(b-a);

export function buildCountryMarket(w) {
 const {d,mobile,scene,mats,makeMat,box,sphere,cone,cylinder,beam,mesh,group,bulb,point,sign,roof,tree,lamp,gift,windowFrame,facade,stall,snowyPine,railTrain,collide,snow,animated}=w;
 const goldLit=makeMat(0xffcf72,0xffa630,.35);
 const whiteGold=makeMat(0xffead6,0xffbd58,.5);
 const timber=makeMat(0x4a2623);
 const frost=makeMat(0xe7f0ff);
 const stone=makeMat(0xa3a2a1);
 const red=makeMat(0xb92f3c),pine=makeMat(0x0d4c3b),iron=makeMat(0x293740);
 const snowGround=makeMat(0xe9f2fa);
 const extraMats=new Map();
 const mat=(v)=>{if(!extraMats.has(v))extraMats.set(v,makeMat(v));return extraMats.get(v)};
 function surface(x,z,width,depth,style="cobble",base=0x9aa5ad,y=-.015){
  // Canvas-drawn paving is a repeating material on real geometry, not a scene image.
  const c=document.createElement("canvas");c.width=c.height=256;
  const ctx=c.getContext("2d");ctx.fillStyle="#5c6068";ctx.fillRect(0,0,256,256);
  const bc=new T.Color(base);const cols=style==="plaza"?5:8,rows=style==="plaza"?5:12;
  for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++){
   const x0=col*256/cols+(row%2?128/cols:0),y0=row*256/rows;const ww=256/cols-2,hh=256/rows-2;
   const v=bc.clone().multiplyScalar(n(.75,1.15));ctx.fillStyle="#"+v.getHexString();ctx.beginPath();ctx.roundRect(x0+1,y0+1,ww,hh,style==="plaza"?2:4);ctx.fill();
   ctx.fillStyle="rgba(240,240,255,.14)";ctx.fillRect(x0+3,y0+3,ww-4,1);
  }
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(width/5,depth/5);tx.anisotropy=4;
  const g=new T.PlaneGeometry(width,depth);g.rotateX(-Math.PI/2);
  mesh(g,new T.MeshStandardMaterial({map:tx,roughness:.85}),x,y,z);
 }
 function ground(){box(0,-.3,-9,116,.5,125,snowGround);}
 function lightString(a,b,sag=.8,count=20,col=0xffc56c,parent=scene){
  let prev=a;const cable=makeMat(0x493d32);
  for(let i=0;i<count;i++){const t=i/(count-1);const p=[T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,T.MathUtils.lerp(a[2],b[2],t)];
   if(i>0)beam(prev,p,.012,cable,parent);bulb(...p,parent,i%3===0?.074:.055,Array.isArray(col)?col[i%col.length]:col);prev=p
  }
 }
 function star(x,y,z,size=1,p=scene,col=0xffdc8e){
  const sh=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?size*.43:size;const xx=Math.cos(a)*r,yy=Math.sin(a)*r;i?sh.lineTo(xx,yy):sh.moveTo(xx,yy)}sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false});const m=new T.MeshBasicMaterial({color:col});mesh(geo,m,x,y,z,1,1,1,p);bulb(x,y,z+.07,p,size*.12,col)
 }
 function decoratedTree(x,z,s=1,p=scene,palette=[0xffce73,0xff4866,0x8dedde]){
  if(p===scene)collide(x,z,2.75*s,2.75*s);
  const g=group(x,0,z,p);g.scale.setScalar(s);cylinder(0,.4,0,.21,.8,.21,timber,g);
  for(let i=0;i<6;i++){let r=1.92-i*.28;cone(0,.95+i*.68,0,r,1.8,r,i%2?mats.green2:pine,g);cone(0,1.16+i*.68,0,r*.75,1.45,r*.75,frost,g)}
  for(let i=0;i<(mobile?48:82);i++){const h=.85+i/(mobile?48:82)*4.25,r=1.71-h*.30,a=i*1.12;bulb(Math.cos(a)*r,h,Math.sin(a)*r,g,.055,palette[i%palette.length]);if(i%3===0)sphere(Math.cos(a+.35)*r,h-.1,Math.sin(a+.35)*r,.105,.105,.105,i%2?mats.red:goldLit,g)}
  star(0,5.12,.1,.45,g);return g
 }
 function wreath(x,y,z,r,p=scene){
  const t=mesh(new T.TorusGeometry(r,r*.23,10,28),pine,x,y,z,1,1,1,p);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;bulb(x+Math.cos(a)*r,y+Math.sin(a)*r,z+.12,p,.042,i%2?0xffc66e:0xe53946)}
  sphere(x-.13*r,y-r,z+.13,r*.33,r*.19,r*.12,red,p);sphere(x+.13*r,y-r,z+.13,r*.33,r*.19,r*.12,red,p);return t
 }
 function bench(x,z,rot=0,p=scene){const g=group(x,0,z,p);g.rotation.y=rot;box(0,.48,0,1.8,.15,.5,timber,g);box(0,.83,-.24,1.8,.36,.1,timber,g);for(let xx of [-.7,.7])box(xx,.22,0,.12,.44,.4,iron,g);box(0,.57,0,1.7,.045,.47,frost,g)}
 function snowbank(x,z,a,b,c){sphere(x,b*.1,z,a,b,c,snowGround)}
 function brazier(x,z,p=scene){const g=group(x,0,z,p);cylinder(0,.2,0,.27,.42,.27,iron,g);cylinder(0,.53,0,.47,.2,.47,iron,g);for(let j=0;j<5;j++){const f=cone(n(-.2,.2),.78,n(-.2,.2),.13,n(.38,.68),.13,goldLit,g);f.userData.dynamic=true;animated.push(t=>{f.scale.y=.34+.24*Math.sin(t*7+j);f.rotation.z=.15*Math.sin(t*5+j)})}bulb(0,.85,0,g,.13,0xff9635)}
 function cafeTable(x,z){const g=group(x,0,z);cylinder(0,.77,0,.6,.12,.6,timber,g);cylinder(0,.39,0,.1,.74,.1,iron,g);for(let X of [-.9,.9]){box(X,.36,0,.46,.12,.48,timber,g);box(X,.16,0,.12,.32,.12,iron,g)}cylinder(0,.92,0,.1,.22,.10,mats.white,g);bulb(0,1.08,0,g,.045,0xffbf65);collide(x,z,1.2,1.2)}
 function miniStall(x,z,category,label,sub,rot,wall=red,style="market"){
  // Each country gets a distinct architectural storefront rather than a recoloured hut.
  const g=group(x,0,z);g.rotation.y=rot;
  const shop=category==="shop",floor=style==="vienna"?mat(0xc1ab89):timber;
  box(0,.12,0,4,.24,3.3,floor,g);box(0,1.52,-1.5,4,2.95,.18,style==="paris"?mat(0xe3c8a6):wall,g);
  const styleColors={paris:0x2c583f,german:0x78422c,swiss:0x603e2d,vienna:0x6b435d,nordic:0x3d5e70,arctic:0x944b3d};
  const outer=mat(styleColors[style]||0x824035);
  if(style==="paris"){
   // Boulevard café: canopy stripes, wrought iron, glazed tall display windows.
   for(let xx of [-1.9,1.9]){box(xx,1.65,.1,.15,3.3,3,outer,g);windowFrame(xx*.85,1.7,1.47,.47,1.55,g)}
   box(0,3.15,0,4.3,.26,3.5,outer,g);
   for(let i=0;i<11;i++){let aw=box(-2.01+i*.40,2.77,1.88,.40,.11,1.45,i%2?mats.white:wall,g);aw.rotation.x=.15;box(-2.01+i*.4,2.55,2.54,.39,.22,.09,i%2?mats.white:wall,g)}
   for(let xx of [-1.64,1.64]){cylinder(xx,1.25,1.47,.08,2.5,.08,iron,g);bulb(xx,2.55,1.5,g,.1)}
  }else if(style==="german"){
   for(let xx of [-1.94,1.94]){box(xx,1.52,0,.2,3,3.1,timber,g);beam([xx,.25,1.45],[xx,2.6,-1.45],.065,mat(0xe6c4a0),g)}
   roof(0,2.88,0,4.6,3.8,1.45,g,red);for(let i=0;i<9;i++)box(-1.9+i*.47,2.78,1.88,.45,.25,.15,i%2?whiteGold:wall,g);wreath(0,3.1,1.95,.30,g)
  }else if(style==="swiss"){
   for(let xx of [-1.93,1.93])box(xx,1.45,0,.18,2.9,3.1,outer,g);for(let yy=.35;yy<2.9;yy+=.32){box(0,yy,-1.58,3.9,.10,.09,timber,g);for(let xx of [-1.99,1.99])box(xx,yy,0,.10,.10,3.1,timber,g)}
   roof(0,2.88,0,4.9,4.2,1.82,g,iron);box(0,2.76,1.88,4.45,.19,.55,mats.lightWood,g);wreath(0,3.02,2.2,.27,g);
  }else if(style==="vienna"){
   for(let side of [-1,1]){cylinder(side*1.91,1.52,1.42,.12,3,.12,goldLit,g);box(side*1.93,1.45,-.1,.13,2.9,2.9,outer,g);box(side*1.92,2.89,1.42,.36,.18,.36,whiteGold,g)}
   box(0,3.1,0,4.4,.30,3.5,mat(0xd5b897),g);box(0,3.32,0,4.55,.12,3.67,goldLit,g);
   for(let i=0;i<3;i++){const arc=mesh(new T.TorusGeometry(.63,.055,8,20,Math.PI),goldLit,-1.3+i*1.3,2.70,1.6,1,1,1,g);star(-1.3+i*1.3,3.34,1.73,.15,g)}
  }else if(style==="nordic"){
   for(let xx of [-1.93,1.93])box(xx,1.48,0,.18,2.9,3.1,outer,g);box(0,2.93,0,4.2,.17,3.5,whiteGold,g);
   // Tall front gable, blue-grey siding, ivory window trim.
   const shape=new T.Shape();shape.moveTo(-2.1,2.93);shape.lineTo(2.1,2.93);shape.lineTo(0,4.65);shape.closePath();mesh(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),outer,0,0,1.55,1,1,1,g);
   roof(0,2.93,0,4.45,3.7,1.65,g,iron);windowFrame(0,3.54,1.75,.53,.64,g);star(0,4.17,1.75,.21,g,0xffe0ae);
   for(let xx of [-1.83,1.83])box(xx,1.5,1.6,.12,2.9,.12,mats.white,g)
  }else{
   // Lapland log shop with overhanging green gable and aurora light strings.
   for(let yy=.35;yy<2.8;yy+=.30){box(0,yy,-1.55,4,.21,.20,mats.lightWood,g);for(let xx of [-1.92,1.92])box(xx,yy,0,.23,.22,3.2,mats.lightWood,g)}
   roof(0,2.88,0,4.65,4.0,1.45,g,pine);for(let j=0;j<13;j++)bulb(-2+j*.33,2.97,1.94,g,.07,[0x6ff6cd,0xfdb766,0xc89aff][j%3]);star(0,3.55,1.97,.28,g,0x85fce1)
  }
  box(0,.59,1.21,4,1.04,.49,outer,g);box(0,1.16,1.22,4.14,.13,.75,style==="vienna"?mat(0xe2c9aa):timber,g);
  sign(label,sub,0,2.36,1.78,3.62,.58,g);
  for(let j=0;j<9;j++)bulb(-1.82+j*.455,2.77,1.81,g,.067,style==="nordic"?0xd2edff:0xffcf8c);
  const products=category==="shop"?d.gifts:d.food;
  for(let i=0;i<(Math.abs(z)<11?products.length:1);i++){const model=buildItemModel(products[i].name);model.scale.setScalar(.30);model.position.set(-1.23+i*1.22,1.25,1.35);g.add(model)}
  if(!shop&&style==="paris"){for(let xx of [-.72,.72]){cylinder(xx,.2,2.35,.07,.40,.07,iron,g);cylinder(xx,.42,2.35,.23,.08,.23,wall,g)}}
  // collision extents rotate with stand; marker positions remain in front
  const w=3.9,h=3.3;collide(x,z,Math.abs(Math.cos(rot))*w+Math.abs(Math.sin(rot))*h,Math.abs(Math.sin(rot))*w+Math.abs(Math.cos(rot))*h);
  return g
 }
 function marketFood(x,z,rot,label,style,accent){return miniStall(x,z,"food",label,"Hot food & warm drinks",rot,accent,style)}
 function marketGifts(x,z,rot,label,style,accent){return miniStall(x,z,"shop",label,"Handmade Christmas treasures",rot,accent,style)}
 function departure(z=-27,side=8){sign(d.id==="finland"?"OUR WINTER HOME":"AURORA EXPRESS",d.id==="finland"?"Follow the snowy path":"Next winter destination",0,3.05,z,4.7,.92);if(d.id!=="finland"){const g=railTrain(side,z-4);collide(side,z-4,3,18)}}
 function skylinePines(amount=28,zmin=-56,zmax=9){for(let i=0;i<amount;i++){const x=(i%2?1:-1)*n(13,40),z=n(zmin,zmax);snowyPine(x,z,n(.8,2.7));}}
 function person(x,z,coat=0x7c3548,s=1,santa=false,walk=false,index=0){
  // Non-player, original stylized winter figures. No personal avatars.
  const g=group(x,0,z);g.scale.setScalar(s);g.rotation.y=n(-1.1,1.1);
  const fabric=mat(coat),boots=mat(0x24242a),skin=mat(santa?0xd9a280:0xc59678),scarf=mat(santa?0xf7f3ea:0xf2c364);
  const torso=sphere(0,1.12,0,.31,.52,.23,fabric,g);sphere(0,1.67,0,.218,.24,.205,skin,g);
  const legs=[],arms=[];for(const dir of [-1,1]){const lg=group(dir*.135,.66,0,g);box(0,-.25,0,.17,.52,.19,boots,lg);box(0,-.59,.07,.19,.15,.29,boots,lg);legs.push(lg);const ag=group(dir*.30,1.38,0,g);box(dir*.075,-.25,0,.16,.45,.17,fabric,ag);sphere(dir*.08,-.51,0,.09,.095,.1,santa?mats.white:boots,ag);arms.push(ag);ag.rotation.z=dir*.15}
  for(let dir of [-1,1])sphere(dir*.075,1.70,.18,.023,.027,.017,iron,g);
  if(santa){sphere(0,1.52,.14,.20,.22,.11,mats.white,g);sphere(0,1.81,0,.235,.095,.22,mats.white,g);const hat=cone(.04,1.98,0,.25,.33,.23,red,g);hat.rotation.z=-.24;sphere(.10,2.149,0,.075,.075,.075,mats.white,g);box(0,.94,.01,.61,.14,.49,iron,g);box(0,.94,.26,.16,.14,.04,goldLit,g);sphere(0,1.33,.25,.035,.035,.03,whiteGold,g);
   arms[1].rotation.z=-.6;arms[1].rotation.x=-1.45;
  }else{sphere(0,1.84,0,.239,.13,.23,fabric,g);sphere(0,1.98,0,.074,.076,.075,scarf,g);box(0,1.43,.02,.47,.14,.4,scarf,g);box(.1,1.25,.24,.11,.34,.045,scarf,g)}
  if(walk||santa){g.userData.dynamic=true;const ox=x,oz=z;animated.push(t=>{if(walk){g.position.x=ox+Math.sin(t*.38+index)*.62;g.position.z=oz+Math.sin(t*.26+index)*.45;legs.forEach((leg,i)=>leg.rotation.x=Math.sin(t*2.6+i*Math.PI+index)*.2);arms.forEach((a,i)=>a.rotation.x=-Math.sin(t*2.6+i*Math.PI+index)*.16)}if(santa)arms[1].rotation.z=-.55+.23*Math.sin(t*1.8)})}
  return g
 }
 function reindeer(x,z,s=1,rot=0){
  const g=group(x,0,z);g.scale.setScalar(s);g.rotation.y=rot;g.userData.dynamic=true;
  const brown=mat(0x70503e),cream=mat(0xe4c8a2),dark=mat(0x30292a),ant=mat(0xb59a73);
  sphere(0,.93,0,.36,.39,.71,brown,g);sphere(0,.92,-.53,.3,.35,.28,brown,g);
  const head=group(0,1.22,.49,g);sphere(0,.05,0,.24,.33,.27,brown,head);sphere(0,.24,.35,.22,.26,.29,brown,head);sphere(0,.16,.56,.17,.13,.18,cream,head);sphere(0,.2,.70,.10,.07,.06,dark,head);
  for(let dir of [-1,1]){const ear=sphere(dir*.23,.38,.23,.17,.075,.10,brown,head);ear.rotation.z=dir*.5;sphere(dir*.14,.31,.54,.025,.028,.023,dark,head);beam([dir*.15,.40,.22],[dir*.26,.82,.10],.032,ant,head);beam([dir*.26,.82,.10],[dir*.4,1.02,-.02],.028,ant,head);beam([dir*.21,.66,.15],[dir*.43,.77,.31],.025,ant,head);beam([dir*.28,.85,.1],[dir*.12,1.02,.23],.025,ant,head)}
  const limbs=[];for(let dir of [-1,1])for(let zz of [-.42,.43]){const leg=group(dir*.22,.7,zz,g);beam([0,0,0],[dir*.035,-.51,0],.067,brown,leg);box(dir*.035,-.56,.02,.12,.14,.21,dark,leg);limbs.push(leg)}
  sphere(0,1.03,-.73,.11,.13,.2,cream,g);box(0,1.31,.49,.50,.09,.46,red,g);sphere(0,1.22,.75,.077,.077,.077,goldLit,g);
  animated.push(t=>{head.rotation.y=Math.sin(t*.75+x)*.18;head.rotation.x=Math.sin(t*.6+x)*.07;limbs.forEach((l,i)=>l.rotation.x=.07*Math.sin(t*1.9+i*Math.PI+x));g.position.y=.008*Math.sin(t*1.8+x)});return g
 }
 function husky(x,z,s=1,rot=0){
  const g=group(x,0,z);g.scale.setScalar(s);g.rotation.y=rot;g.userData.dynamic=true;
  const gray=mat(0x657381),white=mat(0xf1f0e4),dark=mat(0x29313b);
  sphere(0,.57,0,.28,.26,.54,gray,g);sphere(0,.48,.05,.23,.23,.49,white,g);
  const head=group(0,.73,.41,g);sphere(0,.05,0,.23,.26,.24,gray,head);sphere(0,-.035,.21,.21,.17,.23,white,head);sphere(0,.00,.39,.09,.064,.07,dark,head);
  for(let dir of [-1,1]){const ear=cone(dir*.15,.29,-.03,.13,.3,.1,gray,head);ear.rotation.z=-dir*.22;sphere(dir*.11,.11,.20,.035,.027,.018,mat(0x74c2e4),head);}
  const legs=[];for(let dir of [-1,1])for(let zz of [-.31,.31]){const leg=group(dir*.18,.45,zz,g);box(0,-.16,0,.13,.32,.13,white,leg);sphere(0,-.32,.045,.077,.07,.12,white,leg);legs.push(leg)}
  const tail=group(0,.66,-.46,g);const tail1=sphere(0,.17,-.15,.11,.28,.11,gray,tail);tail1.rotation.x=-.76;sphere(0,.34,-.26,.09,.12,.10,white,tail);box(0,.60,.35,.44,.08,.38,mats.blue,g);
  animated.push(t=>{tail.rotation.y=Math.sin(t*4+x)*.5;head.rotation.y=.14*Math.sin(t+x);legs.forEach((l,i)=>l.rotation.x=Math.sin(t*2+i*Math.PI)*.05)});return g
 }
 function sleigh(x,z,rot=0){const g=group(x,0,z);g.rotation.y=rot;for(let xx of [-.57,.57]){beam([xx,.18,-1.15],[xx,.18,1.22],.065,goldLit,g);beam([xx,.18,1.22],[xx,.48,1.5],.065,goldLit,g);for(let zz of [-.75,.75])beam([xx,.2,zz],[xx,.55,zz],.05,iron,g)}box(0,.6,0,1.37,.19,1.98,red,g);box(0,.92,-.85,1.49,.72,.19,red,g);for(let xx of [-.72,.72])box(xx,.92,-.35,.14,.48,1.2,red,g);box(0,.82,-.45,1.1,.25,.7,mats.dark,g);for(let i=0;i<5;i++)gift(n(-.45,.45),.72,n(.0,.72),n(.28,.48),g,i);return g}
 function snowman(x,z,s=1){const g=group(x,0,z);g.scale.setScalar(s);sphere(0,.43,0,.49,.49,.49,frost,g);sphere(0,1.06,0,.37,.37,.37,frost,g);sphere(0,1.56,0,.28,.28,.28,frost,g);for(let dir of [-1,1])sphere(dir*.09,1.64,.25,.038,.038,.024,iron,g);const nose=cone(0,1.54,.34,.054,.23,.055,mat(0xf38a35),g);nose.rotation.x=Math.PI/2;box(0,1.34,0,.58,.11,.58,red,g);cylinder(0,1.87,0,.23,.15,.23,iron,g);cylinder(0,1.98,0,.16,.25,.16,iron,g);for(let dir of [-1,1])beam([dir*.3,1.04,0],[dir*.69,1.33,.1],.036,timber,g)}
 function arch(x,z,width=6,height=4.5,title="",sub="",p=scene,col=0xffcd7d){
  const g=group(x,0,z,p);for(let dir of [-1,1]){box(dir*width/2,height*.46,0,.21,height*.92,.21,pine,g);for(let i=0;i<10;i++)bulb(dir*width/2,.3+i*height/11,.16,g,.061,col)}
  for(let i=0;i<=22;i++){const a=Math.PI*i/22;const xx=Math.cos(a)*width/2,yy=height*.82+Math.sin(a)*height*.37;bulb(xx,yy,.12,g,.073,col);if(i)beam([Math.cos(Math.PI*(i-1)/22)*width/2,height*.82+Math.sin(Math.PI*(i-1)/22)*height*.37,0],[xx,yy,0],.075,pine,g)}
  if(title)sign(title,sub,0,height*.9,.19,width*.78,.85,g);return g
 }
 function parisTower(){
  const g=group(0,0,-29);const brass=makeMat(0x977044,0x53300b,.42),darkBrass=makeMat(0x673c24,0x291509);
  // Tapered four-legged Eiffel silhouette. Dense alternating lattice and two observation decks.
  const levels=[{y:0,w:5.0},{y:2.9,w:4.25},{y:6.1,w:3.27},{y:9.6,w:2.42},{y:13.2,w:1.83},{y:17.7,w:1.32},{y:22.4,w:.67},{y:26.2,w:.30}];
  for(let k=0;k<levels.length-1;k++){const a=levels[k],b=levels[k+1];for(let sx of [-1,1])for(let sz of [-1,1]){
   const az=[sx*a.w,a.y,sz*a.w*.76],bz=[sx*b.w,b.y,sz*b.w*.76];beam(az,bz,k<3?.25:.13,brass,g);
   for(let j=0;j<6;j++){const f=j/5;bulb(T.MathUtils.lerp(az[0],bz[0],f),T.MathUtils.lerp(az[1],bz[1],f),T.MathUtils.lerp(az[2],bz[2],f),g,.105,0xffb94f)}
   if(k>=1){beam(az,[-sx*b.w,b.y,sz*b.w*.76],.055,darkBrass,g);beam(az,[sx*b.w,b.y,-sz*b.w*.76],.055,darkBrass,g);}
  }}
  for(const a of levels.slice(1,-1)){const yy=a.y,w=a.w;for(let sx of [-1,1]){beam([-w,yy,sx*w*.76],[w,yy,sx*w*.76],.12,brass,g);beam([sx*w,yy,-w*.76],[sx*w,yy,w*.76],.12,brass,g)}}
  for(const a of [levels[2],levels[4],levels[6]]){box(0,a.y,0,a.w*2.25,.35,a.w*1.75,brass,g);for(let dir of [-1,1])for(let i=0;i<15;i++){bulb(-a.w+i*a.w*2/14,a.y+.37,dir*a.w*.8,g,.077,0xffd783);bulb(dir*a.w*1.01,a.y+.37,-a.w*.8+i*a.w*1.6/14,g,.077,0xffd783)}}
  for(let side of [-1,1]){let prev;for(let i=0;i<=24;i++){const a=Math.PI*i/24;const p=[Math.cos(a)*4.05,1.1+Math.sin(a)*4.78,side*3.14];if(prev)beam(prev,p,.19,brass,g);bulb(...p,g,.09,0xffc665);prev=p}}
  beam([0,26.2,0],[0,30.0,0],.13,brass,g);sphere(0,29.1,0,.19,.19,.19,whiteGold,g);bulb(0,29.65,0,g,.32,0xffe8b8);
  // Sparkle points periodically brighten the golden structure.
  for(let j=0;j<(mobile?30:58);j++){const l=levels[1+j%6],a=j*2.4;const m=sphere(Math.cos(a)*l.w,l.y+n(-1,1),Math.sin(a)*l.w*.75,.11,.11,.11,whiteGold,g);m.userData.dynamic=true;animated.push(t=>m.scale.setScalar(.11*(.6+.9*Math.pow(Math.max(0,Math.sin(t*2.8+j*1.7)),12))))}
  point(-4,8,-25,210,23,0xffbc60);point(4,13,-26,220,25,0xffc87b);return g
 }
 function parisFacade(x,z,rot,wid=6,h=9,wall=0xc4ac91){
  const g=group(x,0,z);g.rotation.y=rot;collide(x,z,Math.abs(Math.cos(rot))*wid+Math.abs(Math.sin(rot))*4.4,Math.abs(Math.sin(rot))*wid+Math.abs(Math.cos(rot))*4.4);const p=mat(wall),trim=mat(0xe4cfab),roofMat=mat(0x354558);
  box(0,h/2,0,wid,h,4.4,p,g);
  for(let i=0;i<4;i++){let y=1.45+i*2.03;box(0,y-.82,2.24,wid+.1,.12,.15,trim,g);for(let j=0;j<3;j++){const xx=-wid*.32+j*wid*.32;windowFrame(xx,y,2.27,1.03,1.32,g);if(i>0){box(xx,y-.7,2.58,1.35,.11,.55,trim,g);for(let q=0;q<5;q++)box(xx-.54+q*.27,y-.48,2.85,.045,.42,.045,iron,g);box(xx,y-.28,2.85,1.38,.055,.055,iron,g)}}}
  box(0,h+.64,0,wid-.40,1.3,3.9,roofMat,g);roof(0,h+1.3,0,wid+.1,4.4,.74,g,roofMat);for(let j=0;j<3;j++)windowFrame(-wid*.31+j*wid*.31,h+.55,2.03,.61,.65,g);return g
 }
 function parisGallery(){const g=group(8.2,0,-6);g.rotation.y=-Math.PI/2;const ivory=mat(0xd5bdb0),glass=new T.MeshPhysicalMaterial({color:0xaed4ed,transparent:true,opacity:.18,roughness:.10,depthWrite:false});
  box(0,.09,0,5.9,.18,3.8,ivory,g);for(let side of [-1,1]){box(side*2.8,1.65,0,.26,3.3,3.8,ivory,g);for(let zz of [-1.6,0,1.6]){cylinder(side*2.65,1.6,zz,.09,3.2,.09,goldLit,g);bulb(side*2.65,3.15,zz,g,.12,0xffdfad)}}
  box(0,1.65,-1.85,5.9,3.3,.18,ivory,g);for(let j=0;j<5;j++){const z=-1.72+j*.86;mesh(new T.TorusGeometry(2.85,.06,8,28,Math.PI),goldLit,0,3.15,z,1,.55,1,g)}mesh(new T.CylinderGeometry(2.85,2.85,3.8,32,1,true,0,Math.PI),glass,0,3.15,0,1,.55,1,g).rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){const x=-1.78+i*1.78;box(x,.71,-.55,1.35,1.33,.84,timber,g);box(x,1.40,-.55,1.27,.1,.80,goldLit,g);const item=buildItemModel(d.gifts[i].name);item.scale.setScalar(.43);item.position.set(x,1.47,-.55);g.add(item)}
  sign("GALERIE DE NOËL","Paris • seasonal shopping arcade",0,2.74,1.91,4.8,.65,g);for(let i=0;i<12;i++)bulb(-2.65+i*.48,3.22,1.85,g,.065,0xffda93);
  collide(8.2,-6,3.8,5.9);
 }
 function paris(){
  surface(0,-8,12.8,57,"plaza",0xb2ada9);
  surface(0,-6,27,13,"plaza",0xaca19b,-.010);
  parisTower();
  for(let j=0;j<4;j++)for(let side of [-1,1])parisFacade(side*15.3,10-j*9,side===-1?Math.PI/2:-Math.PI/2,6.5,8.8+j%2*.9,[0xc7b49c,0xd7bf9e,0xb6a9a2,0xc8b49b][j]);
  marketFood(-7,4,Math.PI/2,"CRÊPES & CHOCOLAT","paris",red);marketGifts(7,4,-Math.PI/2,"BOUTIQUE DE NOËL","paris",red);
  marketFood(-8,-5,Math.PI/2,"BOULANGERIE","paris",mats.blue);parisGallery();
  // A grand, light-lined promenade with an open view to the tower.
  for(let i=0;i<4;i++){const z=9-i*9.5;lamp(-5.05,z);lamp(5.05,z);lightString([-8,5.6,z],[8,5.6,z],.83,19,[0xffca75,0xffe4a3]);}
  decoratedTree(5.9,-13,1.0);for(let i=0;i<7;i++)gift(-6+n(-.7,.7),0,-7.4+n(-.45,1.1),n(.27,.56),scene,i);
  cafeTable(-5.6,-1.4);cafeTable(5.6,-1.3);
  for(const x of [-7.2,7.2])for(let j=0;j<3;j++)bench(x,-15-j*3,x<0?Math.PI/2:-Math.PI/2);
  for(let i=0;i<6;i++)person((i%2?-1:1)*n(6.1,8.8),n(-13,10),[0x354968,0x963d4a,0x6b514a][i%3],.81,false,i%2===0,i);
  departure(-25,11.5);point(-5.7,3.3,4,83,13,0xffb76d);point(5.7,3.3,4,83,13,0xffb76d);point(0,5,-9,66,16,0xffcb87);
  snow(.92,1.05,.11);
 }
 function tudorHouse(x,z,wid,h,wall=0xe3cfad,rot=0){
  const g=group(x,0,z);g.rotation.y=rot;collide(x,z,Math.abs(Math.cos(rot))*wid+Math.abs(Math.sin(rot))*4.2,Math.abs(Math.sin(rot))*wid+Math.abs(Math.cos(rot))*4.2);const cl=mat(wall);box(0,h/2,0,wid,h,4.2,cl,g);
  for(let yy=1.1;yy<h;yy+=1.55){box(0,yy+.72,2.14,wid,.12,.13,timber,g);for(let xx=-wid*.4;xx<=wid*.4;xx+=wid*.25){box(xx,yy,2.15,.12,1.47,.13,timber,g);if(xx<wid*.24)beam([xx,yy-.6,2.18],[xx+wid*.22,yy+.63,2.18],.05,timber,g)}}
  for(let j=0;j<2;j++)for(let yy=1.6;yy<h-.18;yy+=1.55)windowFrame(-wid*.21+j*wid*.42,yy,2.24,.70,.79,g);
  // steep triangular gable with visible beams
  const sh=new T.Shape();sh.moveTo(-wid/2,h);sh.lineTo(wid/2,h);sh.lineTo(0,h+wid*.63);sh.closePath();mesh(new T.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:false}),cl,0,0,2.12,1,1,1,g);
  beam([-wid/2,h,2.31],[0,h+wid*.63,2.31],.095,timber,g);beam([wid/2,h,2.31],[0,h+wid*.63,2.31],.095,timber,g);box(0,h+wid*.24,2.31,.11,wid*.48,.12,timber,g);
  roof(0,h,0,wid+.2,4.6,wid*.63,g,red);windowFrame(0,h+.57,2.29,.7,.7,g);return g
 }
 function germanChurch(){
  const g=group(0,0,-30);const wall=mat(0xa67c66);
  box(0,5.5,0,6.7,11,5.3,wall,g);box(0,9.55,0,7.05,.35,5.6,stone,g);
  for(let dir of [-1,1]){box(dir*2.9,7,2.7,.8,14.0,.8,wall,g);cone(dir*2.9,15,2.7,.65,2.1,.65,iron,g);bulb(dir*2.9,15.85,2.7,g,.13,0xffd36f)}
  roof(0,11,0,7.2,5.6,3.3,g,iron);
  // Clock, door and tall amber Gothic windows.
  const cg=group(0,8.1,2.76,g);const clock=cylinder(0,0,0,1.02,.12,1.02,goldLit,cg);clock.rotation.x=Math.PI/2;const face=cylinder(0,0,.09,.82,.07,.82,mat(0x36404b),cg);face.rotation.x=Math.PI/2;for(let i=0;i<12;i++){const a=i*Math.PI/6;bulb(Math.sin(a)*.66,Math.cos(a)*.66,.14,cg,.045)}box(0,.25,.17,.057,.50,.04,whiteGold,cg);box(.24,0,.17,.48,.06,.04,whiteGold,cg);
  for(let x of [-1.75,1.75]){windowFrame(x,4.6,2.79,.86,2.8,g);cone(x,6.26,2.85,.44,.65,.08,mats.glass,g)}
  box(0,1.8,2.85,1.55,3.6,.2,timber,g);wreath(0,3,3.05,.42,g);point(0,4,-25,100,15,0xffb56d);
 }
 function germany(){
  surface(0,-5,23,48,"cobble",0x8c7d71);
  germanChurch();for(let i=0;i<4;i++){let side=i%2?-1:1;tudorHouse(side*(6.0+Math.floor(i/2)*5.4),-26,4.9,5.2+i%2*1.2,[0xf3d8af,0xd3c6a5,0xe1b9a0,0xdcb88b][i]);}
  for(let side of [-1,1])for(let i=0;i<3;i++)tudorHouse(side*13.3,5-i*8,5.3,5.7+i%2*1.5,0xd7bc91,side<0?Math.PI/2:-Math.PI/2);
  marketFood(-6.5,4.0,Math.PI/2,"LEBKUCHEN & BREZEL","german",red);marketGifts(6.6,4,-Math.PI/2,"CHRISTKINDLESMARKT","german",pine);
  // The stalls form a U around the grand Christmas tree.
  marketFood(-8,-5,Math.PI/2,"APFELPUNSCH","german",red);marketGifts(8,-7,-Math.PI/2,"CHRISTMAS TOYS","german",red);
  marketFood(-6,-18,Math.PI/6,"WINTER BAKERY","german",pine);marketGifts(6,-18,-Math.PI/6,"SANTA'S WORKSHOP","german",red);
  spaEntrance(-4.8,-8.0);
  for(let i=0;i<15;i++)gift(-4.5+n(-1.5,1.5),0,-8.6+n(-1.3,1.3),n(.24,.55),scene,i);
  const santa=person(2.0,-2.2,0xc62c37,1.30,true,false);santa.rotation.y=-.08;
  sleigh(6.4,-2.7,.18);reindeer(7.1,-4.7,.84,.4);snowman(-7,8,.9);
  for(let i=0;i<(mobile?5:10);i++)person((i%2?1:-1)*n(5.2,9.0),n(-15,10),[0x26364b,0x90482e,0x735273,0x296557,0x965030][i%5],n(.72,.93),false,i%2===0,i);
  arch(0,0.9,8.8,4.3,"FROHE WEIHNACHTEN","Christmas in Nuremberg",scene,0xffd485);for(let xx of [-5.5,5.5])for(let z of [0,-12,-20])lamp(xx,z);
  lightString([-10,5,2],[10,5,2],1.0,20,[0xf7414f,0xffd164,0x52e69d]);lightString([-10,5,-10],[10,5,-10],1.2,22,[0xffc963,0xff6b62,0x68d8a0]);lightString([-10,5,-19],[10,5,-19],.7,22,0xffdd8a);
  departure(-25,11);point(-5,3.5,-4,110,15,0xff8d45);point(5,3.5,-2,108,15,0xffb54f);point(0,5,-16,122,18,0xffb87c);snow(1.15,1.1,.20)
 }
 function mountain(x,z,baseR,height,offset=0,lit=false){
  // Jagged triangulated rocky ridge with actual irregular snow-covered faces.
  const g=group(x,0,z);const seg=13,layers=5,verts=[],ring=[];
  for(let l=0;l<layers;l++){let level=[];const h=height*[0,.27,.52,.76,1][l],r=baseR*[1,.83,.55,.30,.018][l];for(let i=0;i<seg;i++){const a=i*2*Math.PI/seg;const spread=r*(.84+.25*Math.sin(i*4.5+l*1.1));level.push(new T.Vector3(Math.cos(a)*spread+offset*l/4,h+(l&&l<4?Math.sin(i*3.1+l)*height*.06:0),Math.sin(a)*spread*.77));}ring.push(level)}
  const colors=[],snowCol=new T.Color(0xe0edff),rock=new T.Color(0x46596e),ice=new T.Color(0x8ca8cb);
  function tri(a,b,c,l,i){verts.push(...a.toArray(),...b.toArray(),...c.toArray());let co=(l>=2||Math.sin(i*2.5+l)>0.35?snowCol:l===1?ice:rock).clone().multiplyScalar(.77+.19*Math.cos(i*1.9+l));for(let j=0;j<3;j++)colors.push(co.r,co.g,co.b)}
  for(let l=0;l<layers-1;l++)for(let i=0;i<seg;i++){let k=(i+1)%seg;tri(ring[l][i],ring[l][k],ring[l+1][i],l,i);tri(ring[l][k],ring[l+1][k],ring[l+1][i],l,i)}
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mountainMesh=mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide}),0,0,0,1,1,1,g);
  if(lit){g.updateMatrixWorld(true);const ray=new T.Raycaster();for(let run=0;run<3;run++){let prev;for(let i=0;i<30;i++){const p=i/29;const xx=offset*p+Math.sin(p*10+run*2.9)*baseR*.18+(run-.5)*baseR*.20,yy=height*(.09+p*.69);
   ray.set(new T.Vector3(x+xx,yy,z+baseR*2.5),new T.Vector3(0,0,-1));const hit=ray.intersectObject(mountainMesh)[0];if(!hit)continue;const local=g.worldToLocal(hit.point.clone());local.z+=.29;const a=local.toArray();
   if(prev)beam(prev,a,.045,run?goldLit:whiteGold,g);bulb(...a,g,.14,[0x91d8ff,0xffb858,0xf2b1ff][run]);prev=a;
  }}}
  return g
 }
 function chalet(x,z,rot=0,wall=0x82563b){
  const g=group(x,0,z);g.rotation.y=rot;collide(x,z,Math.abs(Math.cos(rot))*6+Math.abs(Math.sin(rot))*4.7,Math.abs(Math.sin(rot))*6+Math.abs(Math.cos(rot))*4.7);box(0,1.5,0,6.0,3.0,4.7,mat(wall),g);
  for(let yy=.35;yy<3.0;yy+=.33)box(0,yy,2.39,6.05,.105,.09,timber,g);
  box(0,3.0,0,6.6,.18,5.5,timber,g);roof(0,3.13,0,7.3,5.9,2.2,g,iron);
  for(let dir of [-1,1]){windowFrame(dir*1.85,1.65,2.46,.98,1.12,g);box(dir*1.85,1.02,2.65,1.14,.17,.33,mats.wood,g)}
  box(0,1.05,2.47,1.1,2.12,.14,timber,g);windowFrame(0,2.27,2.56,.57,.79,g);box(0,.24,2.62,4.6,.20,.9,mats.lightWood,g);
  for(let i=0;i<16;i++)bulb(-3.1+i*.415,3.03,2.89,g,.061,i%2?0xffc46c:0xbddfff);
  box(2.15,4.19,-.6,.42,1.65,.47,mat(0x6e604e),g);wreath(0,2.95,2.88,.34,g);return g
 }
 function cableCar(){
  const a=new T.Vector3(-10,6.5,-13),b=new T.Vector3(-28,20,-43);
  for(const pos of [a,b]){sphere(pos.x,pos.y-.4,pos.z,.27,.3,.27,iron);beam([pos.x,0,pos.z],pos.toArray(),.15,iron);beam([pos.x-1,pos.y-.5,pos.z],[pos.x+1,pos.y-.5,pos.z],.13,iron)}
  for(const offset of [-.28,.28])beam([a.x+offset,a.y,a.z],[b.x+offset,b.y,b.z],.035,iron);
  const g=group();g.userData.dynamic=true;beam([0,0,0],[0,-.70,0],.045,iron,g);box(0,-1.2,0,1.22,1.18,1.14,red,g);for(let s of [-1,1])box(s*.62,-.99,0,.05,.55,.73,mats.glass,g);box(0,-.99,.59,.73,.55,.05,mats.glass,g);bulb(0,-1.12,.7,g,.09,0xffd6a3);
  animated.push(t=>{let p=(Math.sin(t*.09)+1)*.5;g.position.copy(a).lerp(b,p);g.rotation.z=.04*Math.sin(t*1.3)});
 }
 function switzerland(){
  // Open, asymmetrical alpine resort instead of an urban street.
  surface(0,-7,8.2,57,"cobble",0x9baec1);
  for(let i=0;i<7;i++)mountain(-52+i*16,-58-(i%2)*7,19+[0,6,4,6,2,6,0][i],[25,32,40,37,29,35,27][i],i===2?8:-2,i===1||i===2||i===4);
  mountain(-25,-33,15,22,3,true);mountain(24,-39,17,25,-3,true);for(let i=0;i<6;i++){const a=.10+i*Math.PI/5;mountain(Math.cos(a)*53,Math.sin(a)*53,17+(i%3)*3,25+i%4*4,Math.sin(i)*3,true);}
  skylinePines(mobile?16:30,-39,11);
  chalet(-12,-7,Math.PI/2);chalet(11,-14,-Math.PI/2,0x956e50);chalet(4,-29,0,0x876044);chalet(-9,-24,0,0x966d48);
  // Blue frozen pond and snowy promenade on the east side.
  const pond=mesh(new T.CircleGeometry(6.1,42),new T.MeshStandardMaterial({color:0x8ab5cc,metalness:.25,roughness:.2,transparent:true,opacity:.87}),8,-.025,-4,1.25,1,1);pond.rotation.x=-Math.PI/2;
  for(let i=0;i<15;i++){let a=i*Math.PI*2/15;let x=8+Math.cos(a)*7.5,z=-4+Math.sin(a)*5.9;snowbank(x,z,.78,.22,.73)}
  marketFood(-8.5,1.0,Math.PI/2,"CHALET CAFÉ","swiss",red);marketGifts(9.1,-2.7,-Math.PI/2,"ALPINE SOUVENIRS","swiss",mats.blue);
  marketFood(-7.8,-13,Math.PI/2,"SWISS FONDUE","swiss",timber);
  tubingEntrance(-4.7,-6.5);
  cableCar();for(let xx of [-4.35,4.35])for(let i=0;i<6;i++){const z=13-i*6.7;lamp(xx,z);bulb(xx,.24,z,scene,.10,0xa5dcff)}
  for(let i=0;i<10;i++){const xx=-11+i*2.25;bulb(xx,.5,-18+Math.sin(i*.9)*1.1,scene,.11,0xffcd70)}
  bench(5,-9,-Math.PI/2);snowman(-5,7,.8);person(-8,-1,0xbf403a,.84,false,true);person(7,-7,0x375e93,.85);
  departure(-25,12.5);point(-6,3,2,87,13,0xffbd77);point(4,3,1,55,11,0xb7d6ff);point(-8,4,-15,95,14,0xffbb75);snow(1.85,1.3,.70)
 }
 function stephansdom(){
  const g=group(1.8,0,-29);const wall=mat(0xb6ac91),trim=mat(0xd9c6a5),slate=mat(0x314b4e);
  box(-1.7,5.8,0,10.4,11.6,7.5,wall,g);roof(-1.7,11.6,0,10.9,8.0,4.6,g,slate);
  // Patterned tiled Gothic roof inspired by St Stephen's cathedral.
  for(let side of [-1,1])for(let i=0;i<10;i++)for(let j=0;j<5;j++){const t=j/5,xx=-1.7+side*(5.15-t*4.7),yy=11.75+t*4.18,zz=-3.54+i*.78;const tile=box(xx,yy+.04,zz,.75,.055,.73,((i+j)%4===0)?goldLit:((i+j)%2?mat(0x44765f):mat(0x223f4c)),g);tile.rotation.z=-side*.72}
  for(let i=0;i<4;i++){const x=-5.35+i*2.5;box(x,5.25,3.9,.50,10.5,.57,trim,g);cone(x,11.25,3.9,.37,1.2,.37,slate,g)}
  for(let xx of [-4.05,-1.35,1.35]){windowFrame(xx,5.45,3.8,1.28,3.7,g);cone(xx,7.75,3.89,.65,1.0,.09,mats.glass,g)}
  box(-1.35,1.65,3.94,1.9,3.3,.25,timber,g);const archgeo=new T.TorusGeometry(1.02,.10,8,32,Math.PI);mesh(archgeo,trim,-1.35,3.25,4.12,1,1,1,g);
  // Distinct tall south spire, buttresses, tracery, clock and gilded cross.
  box(4.45,8.5,0,3.35,17,3.9,wall,g);
  for(let xx of [2.85,6.05])for(let zz of [-1.9,1.9]){box(xx,10,zz,.32,20,.32,trim,g);cone(xx,20.25,zz,.30,1.30,.30,slate,g)}
  for(let yy of [5.3,9.6,13.5]){windowFrame(4.45,yy,2.03,1.15,2.7,g);cone(4.45,yy+1.69,2.08,.6,.82,.08,mats.glass,g)}
  box(4.45,16.8,0,3.6,.3,4.1,goldLit,g);cone(4.45,21.9,0,2.08,9.7,2.08,slate,g);
  for(let i=0;i<11;i++){let y=17.4+i*.83,r=Math.max(.18,1.87-i*.163);for(let dir of [-1,1])bulb(4.45+dir*r,y,r*.65,g,.065,0xffd084)}
  box(4.45,27.2,0,.09,1.1,.09,goldLit,g);box(4.45,27.42,0,.64,.08,.08,goldLit,g);bulb(4.45,27.85,0,g,.18,0xffcf65);
  point(3,6,-24,185,21,0xffc478);point(-5,5,-25,126,17,0xffd4a1);
 }
 function bell(x,y,z,s=1,p=scene){
  const g=group(x,y,z,p);g.scale.setScalar(s);g.userData.dynamic=true;const profile=[[0,0],[.19,0],[.30,-.12],[.4,-.5],[.43,-.65],[.57,-.76],[.57,-.86],[.48,-.87],[.44,-.76],[.32,-.63],[.28,-.13]].map(a=>new T.Vector2(...a));
  mesh(new T.LatheGeometry(profile,24),new T.MeshStandardMaterial({color:0xd8a83e,roughness:.26,metalness:.78,emissive:0x5c3605,emissiveIntensity:.46,side:T.DoubleSide}),0,0,0,1,1,1,g);beam([0,-.1,0],[0,-.91,0],.035,goldLit,g);sphere(0,-.91,0,.13,.13,.13,goldLit,g);bulb(0,-.7,0,g,.10,0xffd57f);
  animated.push(t=>g.rotation.z=.17*Math.sin(t*1.9+x));return g
 }
 function palace(x,z,rot=0){
  const g=group(x,0,z);g.rotation.y=rot;collide(x,z,Math.abs(Math.cos(rot))*10+Math.abs(Math.sin(rot))*4.4,Math.abs(Math.sin(rot))*10+Math.abs(Math.cos(rot))*4.4);const p=mat(0xd1b990);box(0,4.7,0,10,9.4,4.4,p,g);
  for(let i=0;i<5;i++){const xx=-4.1+i*2.04;cylinder(xx,3.75,2.43,.19,7.1,.19,mat(0xeee1c5),g);box(xx,7.4,2.43,.59,.20,.59,goldLit,g);for(let yy of [1.5,4.0,6.5])windowFrame(xx+.71,yy,2.26,.80,1.1,g)}
  box(0,7.58,2.45,10.3,.34,.66,mat(0xf1d5a7),g);roof(0,9.4,0,10.5,4.8,1.4,g,mat(0x435f59));return g
 }
 function vienna(){
  surface(0,-6,25,43,"plaza",0xb6aa95);stephansdom();
  palace(-14,-7,Math.PI/2);palace(14,-11,-Math.PI/2);palace(-10,-28,0);
  marketFood(-7.1,1.5,Math.PI/2,"WARM VIENNESE CAFÉ","vienna",mats.red);marketGifts(7.3,-.5,-Math.PI/2,"GOLDEN GIFTS","vienna",mats.blue);
  for(let zz of [-4,-12]){marketFood(-8.4,zz,Math.PI/2,zz===-4?"SACHERTORTE":"APFELSTRUDEL","vienna",mat(0x72434c));marketFood(8.4,zz,-Math.PI/2,zz===-4?"WIENER KAFFEE":"HOT WINTER PUNCH","vienna",pine)}
  for(const z of [3,-8,-17]){brazier(-4.4,z);brazier(4.4,z);}
  // Golden gateways, hanging swaying bells and stars.
  const h=5.25;for(let x of [-5.4,5.4]){cylinder(x,h/2,2,.085,h,.085,goldLit);lamp(x,2)}
  lightString([-5.4,h,2],[5.4,h,2],.42,21,0xffd27b);bell(-2.7,4.9,2,.86);bell(2.7,4.9,2,.86);star(0,4.8,2,.5,scene,0xffdf93);
  for(let z of [-1,-10,-19]){lightString([-8.5,5.4,z],[8.5,5.4,z],1.0,27,0xffd37b);for(let x of [-4,0,4])star(x,4.55,z,.25,scene,0xffda88)}
  arch(0,-17.9,8.7,4.3,"HAPPY NEW YEAR 2027","Alles Gute • VIENNA",scene,0xffdf9c);ballroomEntrance(-4.8,-8.2);
  cafeTable(-5.9,-.25);cafeTable(5.9,-.25);for(let i=0;i<6;i++)person((i%2?-1:1)*n(6.2,9.0),n(-15,7),[0x553448,0x3a4962,0x804843][i%3],.86,false,i%2,i);
  departure(-25,12);point(-4,3.5,2,125,13,0xffad52);point(4,3.3,2,115,13,0xffb34d);point(0,4.5,-12,145,18,0xffc675);snow(1.05,1.02,.18);
 }
 function nordicHouse(x,z,wid,h,tone,rot=0){
  const g=group(x,0,z);g.rotation.y=rot;collide(x,z,Math.abs(Math.cos(rot))*wid+Math.abs(Math.sin(rot))*4.1,Math.abs(Math.sin(rot))*wid+Math.abs(Math.cos(rot))*4.1);const wall=mat(tone),trim=mat(0xe8dbbf);
  box(0,h/2,0,wid,h,4.1,wall,g);
  for(let yy=1.25;yy<h-.3;yy+=1.7){box(0,yy-.68,2.12,wid+.12,.11,.15,trim,g);for(let j=0;j<2;j++)windowFrame(-wid*.23+j*wid*.46,yy,2.15,.63,.87,g)}
  const sh=new T.Shape();sh.moveTo(-wid/2,h);sh.lineTo(wid/2,h);sh.lineTo(0,h+wid*.65);sh.closePath();mesh(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),wall,0,0,2.12,1,1,1,g);
  roof(0,h,0,wid+.20,4.5,wid*.65,g,iron);windowFrame(0,h+.56,2.26,.71,.72,g);box(0,.95,2.27,.78,1.9,.13,timber,g);star(0,2.25,2.4,.2,g,0xffda86);return g
 }
 function sweden(){
  // An L-shaped old-town square and frozen quay with bright gabled townhouses.
  surface(0,-8,10,46,"cobble",0x748996);surface(0,-8,25,12,"plaza",0x8a9da7,-.010);
  for(let i=0;i<7;i++)nordicHouse(-15+i*5.0,-26,4.7,6.2+[0,1.5,.8,2.6,1.1,1.9,0][i],[0x9d433b,0xdeb46b,0xd6c5a7,0xa05040,0xb5a08d,0xe6bb74,0x758c94][i]);
  for(let i=0;i<3;i++)nordicHouse(-13.3,8-i*9,5.3,7.0+i*.35,[0xd4b789,0xa85548,0xe0c58b][i],Math.PI/2);
  // Stockholm's snowy waterfront, frozen ice, traditional lamps and railings.
  const ice=mesh(new T.PlaneGeometry(23,42),new T.MeshStandardMaterial({color:0x537e9e,roughness:.29,metalness:.28}),20,-.029,-1);ice.rotation.x=-Math.PI/2;
  for(let z=-20;z<18;z+=2.0){cylinder(10.7,.42,z,.055,.85,.055,iron);bulb(10.7,.88,z,scene,.06,0xc1e2ff);if(z<16)beam([10.7,.63,z],[10.7,.63,z+2],.032,iron)}
  marketFood(-7.4,3,Math.PI/2,"FIKA • KANELBULLAR","nordic",mats.blue);marketGifts(8.4,-10,-Math.PI/2,"NORDIC GIFTS","nordic",red);
  marketFood(-8,-9,Math.PI/2,"WARM BERRY DRINKS","nordic",pine);marketGifts(8.0,-15,-Math.PI/2,"WINTER LANTERNS","nordic",mats.blue);
  // Reindeer and winter dogs occupy the open snow park, visible from the walkway.
  reindeer(4.3,1.6,1.04,-.66);reindeer(7.0,.0,.96,-.82);husky(3.0,4.6,.98,-.35);husky(5.7,5.1,.93,-.75);sleigh(7.4,-4,-.15);
  snowman(-4.75,-6.3,1.08);snowmobileEntrance(-4.8,-9);
  for(let z of [8,-2,-11,-20]){lamp(-4.4,z);lamp(4.4,z);lightString([-8,4.7,z],[9,4.7,z],.65,18,[0xffd99b,0xc4e8ff])}
  for(let i=0;i<7;i++)snowbank((i%2?1:-1)*n(7,10),n(-20,10),n(.4,.95),n(.18,.42),n(.6,1.1));
  for(let i=0;i<5;i++)person((i%2?-1:1)*n(6,9),n(-15,10),[0x324d68,0x88415a,0x86703a][i%3],.83,false,i%2===0,i);
  departure(-24,13.5);point(-4,4,2,88,14,0xffcf8e);point(5,4,2,64,13,0x9cceff);point(1,4,-10,75,17,0xafdcff);point(0,6,-21,120,18,0xffc789);snow(3.35,1.42,1.35);
 }
 function finland(){
  surface(0,-7,8.5,52,"cobble",0xa2b7c7);surface(0,-11,22,17,"plaza",0xa4b8c7,-.01);
  skylinePines(mobile?23:42,-49,18);
  // A circle of log cabins — Rovaniemi / Arctic Circle-inspired, not a literal replica.
  chalet(-11,-12,Math.PI/2,0x925344);chalet(11,-11,-Math.PI/2,0x986a42);chalet(0,-31,0,0x9b5544);sign("SANTA CLAUS VILLAGE","LAPLAND • ARCTIC CIRCLE",0,4.35,-28.5,6.6,1.13);
  arch(0,.2,7.5,4.1,"ARCTIC CIRCLE","66° 33′ N • LAPLAND",scene,0xa4edd9);
  marketFood(-6.1,4,Math.PI/2,"ARCTIC CAFÉ","arctic",red);marketGifts(6.1,4,-Math.PI/2,"SANTA'S GIFT SHOP","arctic",red);
  marketFood(-8,-7,Math.PI/2,"CHOCOLATE BY THE FIRE","arctic",pine);marketGifts(8,-14,-Math.PI/2,"AURORA LANTERNS","arctic",mats.blue);
  helipad(-5.3,-10);decoratedTree(5.4,-17,1.00,scene,[0xffd071,0x73edcc,0xc5a0ff]);
  santaAtVillage();reindeer(7,-8,.95,-.4);husky(5.1,-6,.68,-.45);sleigh(8,-10,.25);
  for(let z of [4,-5,-14,-22]){lamp(-4.7,z);lamp(4.7,z);lightString([-8,4.85,z],[8,4.85,z],.90,21,[0x75f3d8,0xffc570,0xc59aff,0x8bc9ff])}
  for(let i=0;i<8;i++)gift(-5.5+n(-.8,1),0,-9.8+n(-.8,.9),n(.27,.55),scene,i);
  for(let i=0;i<8;i++){const x=i%2?-1:1;bulb(x*3.35,.28,-12-i*1.75,scene,.115,i%2?0x8bead8:0xffd894)}
  departure(-25,12);point(-4,4,3,110,15,0xffb965);point(4,4,3,110,15,0xffc37e);point(0,4,-13,95,17,0x86f5da);snow(1.50,1.08,.35);
 }
 function santaAtVillage(){const santa=person(-8.1,-5.5,0xb92a39,1.07,true,false);santa.rotation.y=.45;snowman(7,8.6,.96)}
 function observationWheel(){
  const x=15,z=10,radius=7.6,cy=9.2,g=group(x,0,z);
  const wheel=group(0,cy,0,g);wheel.userData.dynamic=true;for(let side of [-1,1]){beam([side*4,0,1.2],[0,cy,0],.22,iron,g);beam([side*4,0,-1.2],[0,cy,0],.22,iron,g);mesh(new T.TorusGeometry(radius,.095,8,64),goldLit,0,0,side*.33,1,1,1,wheel)}
  const cabins=[];for(let j=0;j<14;j++){const ang=j*2*Math.PI/14,xx=Math.cos(ang)*radius,y=Math.sin(ang)*radius;beam([0,0,0],[xx,y,0],.045,whiteGold,wheel);const cg=group(xx,y,0,wheel);box(0,-.63,0,1.14,.24,1.08,red,cg);box(0,.44,0,1.18,.15,1.13,whiteGold,cg);for(let s of [-1,1])for(let q of [-1,1])beam([s*.50,-.51,q*.47],[s*.50,.42,q*.47],.054,goldLit,cg);box(0,-.02,0,1.0,.83,.91,new T.MeshPhysicalMaterial({color:0xbceaff,opacity:.20,transparent:true,depthWrite:false,side:T.DoubleSide}),cg);cabins.push(cg);bulb(xx,y,.36,wheel,.16,0xffce82)}
  for(let i=0;i<48;i++){const a=i/48*Math.PI*2;bulb(Math.cos(a)*radius,Math.sin(a)*radius,.37,wheel,.1,i%3?0xffda8c:0xe8acff)}
  animated.push(t=>{wheel.rotation.z=t*.11;for(const cg of cabins)cg.rotation.z=-wheel.rotation.z});collide(x,z,8,2.5);
  // Seine pier and lit passenger ship in the distance; the cruise opens a full river scene.
  box(-20,-.015,-13,12,.1,43,mat(0x386d91));const ship=group(-19,.12,-10);box(0,.23,0,2.7,.46,7.4,iron,ship);box(0,.62,0,2.6,.19,7.4,timber,ship);box(0,1.55,1,2.6,.14,4.5,goldLit,ship);for(let side of [-1,1]){for(let zz=-1.2;zz<=3.2;zz+=.88){beam([side*1.2,.7,zz],[side*1.2,1.48,zz],.054,goldLit,ship);bulb(side*1.2,1.55,zz,ship,.07)}box(side*1.25,1.07,1,.025,.72,4.3,new T.MeshPhysicalMaterial({color:0xa8d7ed,opacity:.18,transparent:true,depthWrite:false}),ship)}
  sign("SEINE CRUISE","Board for a romantic evening",-9,2.1,-13,3.7,.8);
 }
 function carousel(){const g=group(-7.5,0,11);g.userData.dynamic=true;const ride=group(0,0,0,g);ride.userData.dynamic=true;cylinder(0,.2,0,2.7,.40,2.7,red,g);cylinder(0,1.8,0,.14,3.2,.14,goldLit,g);cone(0,3.3,0,3,1.4,3,red,g);
  for(let i=0;i<8;i++){let a=i*Math.PI/4,x=Math.cos(a)*2.05,z=Math.sin(a)*2.05;cylinder(x,1.65,z,.035,2.6,.035,goldLit,ride);const horse=buildItemModel("Dala horse");horse.scale.setScalar(.80);horse.rotation.y=-a;horse.position.set(x,.36,z);ride.add(horse);animated.push(t=>horse.position.y=.36+.17*Math.sin(t*2.7+i));bulb(Math.cos(a)*2.7,2.72,Math.sin(a)*2.7,g,.095,0xffd280)}
  animated.push(t=>ride.rotation.y=t*.27);collide(-7.5,11,5.2,5.2)}
 function skating(){const ice=mesh(new T.CircleGeometry(4.6,40),new T.MeshStandardMaterial({color:0x87bbdf,roughness:.18,metalness:.35}),.5,.006,11,1.1,1,1);ice.rotation.x=-Math.PI/2;for(let j=0;j<20;j++){const a=j*2*Math.PI/20;bulb(.5+Math.cos(a)*4.7,.16,11+Math.sin(a)*4.6,scene,.075,0xf9ce87)}}
 function glassIgloo(){const g=group(8.3,0,11);const glass=new T.MeshPhysicalMaterial({color:0x93d7f8,transparent:true,opacity:.17,roughness:.06,metalness:.17,depthWrite:false,side:T.DoubleSide});mesh(new T.SphereGeometry(3,30,16,0,Math.PI*2,0,Math.PI/2),glass,0,.12,0,1,1,1,g);for(let j=0;j<12;j++){const a=j*Math.PI/6;for(let k=0;k<7;k++){const a1=k*Math.PI/14,a2=(k+1)*Math.PI/14;beam([3*Math.sin(a1)*Math.cos(a),.12+3*Math.cos(a1),3*Math.sin(a1)*Math.sin(a)],[3*Math.sin(a2)*Math.cos(a),.12+3*Math.cos(a2),3*Math.sin(a2)*Math.sin(a)],.028,whiteGold,g)}bulb(Math.cos(a)*2.92,.18,Math.sin(a)*2.92,g,.07,0x77f1d1)}box(0,.25,0,2.5,.42,2.7,mats.wood,g);box(0,.53,0,2.4,.25,2.6,mats.white,g);box(0,.72,-.8,2.25,.13,.62,mats.red,g);sign("GLASS IGLOO","A sky for two",0,1.2,3.12,2.4,.52,g);point(8.3,1.2,11,40,7,0x80e6ca)}
 function romanticSpot(){
  const g=group(0,0,3.9);const palette=d.id==="finland"?[0x82ffe4,0xfbb5ff]:d.id==="switzerland"?[0x9adfff,0xffdeb2]:[0xff9bb9,0xffd381];
  const pts=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;const x=1.8*16*Math.pow(Math.sin(a),3)/17,y=2.27+1.55*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17;pts.push([x,y,0]);if(i>0)beam(pts[i-1],pts[i],.045,goldLit,g);if(i%2===0){bulb(x,y,.05,g,.08,palette[(i/2)%2]);sphere(x,y,-.02,.083,.072,.085,i%4?red:mat(0xf3bcc9),g)}}
  for(let xx of [-1.75,1.75]){beam([xx,0,0],[xx,2.3,0],.075,goldLit,g);cylinder(xx,.20,0,.25,.35,.25,timber,g);for(let i=0;i<6;i++)bulb(xx,.35+i*.28,.09,g,.052,palette[i%2])}
  // Small candle-and-rose photo terrace, left open to the walking path.
  for(let i=0;i<10;i++){const x=-2.25+i*.5;sphere(x,.08,.55,.14,.035,.1,red,g);if(i%2===0){cylinder(x,.15,.70,.048,.22,.048,frost,g);bulb(x,.29,.70,g,.06,0xff9b49)}}sign("CHAHAT ♥ RITIKA","Our winter memories",0,.61,-.08,2.15,.43,g);
 }
 function spaEntrance(x,z){const g=group(x,0,z);cylinder(0,.52,0,1.8,1.02,1.8,timber,g);const rim=mesh(new T.TorusGeometry(1.75,.12,8,32),goldLit,0,1.04,0,1,1,1,g);rim.rotation.x=Math.PI/2;const w=mesh(new T.CircleGeometry(1.61,32),mat(0x88b8d3),0,1.01,0,1,1,1,g);w.rotation.x=-Math.PI/2;for(let i=0;i<9;i++){const a=i*2.4;bulb(Math.cos(a)*2.25,.34,Math.sin(a)*2.25,g,.08,0xffba64)}sign("WINTER SPA","Private hot spring",0,2.4,-.85,3.05,.63,g);collide(x,z,3.6,3.6)}
 function tubingEntrance(x,z){const g=group(x,0,z);const ring=mesh(new T.TorusGeometry(.84,.25,10,32),red,0,.36,0,1,1,1,g);ring.rotation.x=Math.PI/2;box(0,.26,0,1.1,.17,1.1,mats.blue,g);sign("SNOW TUBING","A snowy mountain ride",0,1.4,-.70,2.9,.57,g)}
 function ballroomEntrance(x,z){const g=group(x,0,z);for(let s of [-1,1]){cylinder(s*1.3,1.3,0,.16,2.6,.16,goldLit,g);bulb(s*1.3,2.65,0,g,.12)}mesh(new T.TorusGeometry(1.3,.08,8,30,Math.PI),goldLit,0,2.4,0,1,1,1,g);for(let i=0;i<11;i++){const a=i*Math.PI/10;bulb(Math.cos(a)*1.3,2.4+Math.sin(a)*1.3,.05,g,.065)}sign("ROYAL BALLROOM","Viennese waltz",0,2.25,.13,2.6,.57,g)}
 function snowmobileEntrance(x,z){const g=group(x,0,z);box(0,.25,0,1.2,.35,1.7,iron,g);box(0,.66,-.30,.93,.43,.91,red,g);box(0,.64,.46,.78,.20,.65,iron,g);for(let s of [-1,1]){box(s*.60,.13,-.53,.20,.12,1.25,iron,g);bulb(s*.3,.67,-.79,g,.09,0xffecbc)}sign("SNOW SAFARI","Nordic snowmobile",0,1.58,-.6,2.7,.55,g)}
 function iceHotelEntry(){const g=group(8.3,0,11);const icy=makeMat(0x93cced,0x234b67,.24);for(let i=0;i<18;i++){const a=i/18*Math.PI;beam([Math.cos(a)*2.1,Math.sin(a)*2.8,0],[Math.cos((i+1)/18*Math.PI)*2.1,Math.sin((i+1)/18*Math.PI)*2.8,0],.28,icy,g);bulb(Math.cos(a)*2.1,Math.sin(a)*2.8,.12,g,.11,0xa8efff)}sign("ICE HOTEL","A Swedish winter suite",0,2.12,.20,3.0,.57,g)}
 function helipad(x,z){const g=group(x,0,z);cylinder(0,.045,0,2.25,.07,2.25,iron,g);box(0,.09,0,1.0,.035,2,frost,g);for(let s of [-1,1])box(s*.61,.10,0,.18,.042,2.0,frost,g);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;bulb(Math.cos(a)*2.10,.14,Math.sin(a)*2.1,g,.08,0x9cfde0)}sign("AURORA FLIGHTS","Helicopter departure",0,1.45,-2.1,3.1,.6,g)}
 ground();
 if(!d)return;
 switch(d.id){
  case "france":paris();observationWheel();break;
  case "germany":germany();carousel();break;
  case "switzerland":switzerland();break;
  case "austria":vienna();skating();break;
  case "sweden":sweden();iceHotelEntry();break;
  case "finland":finland();glassIgloo();break;
  default:paris();
 }
 romanticSpot();
}
