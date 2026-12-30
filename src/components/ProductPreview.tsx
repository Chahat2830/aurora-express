"use client";
import {useEffect,useRef,useState} from "react";
export default function ProductPreview({name}:{name:string}){
 const host=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{let cancelled=false,cleanup=()=>{};setFailed(false);Promise.all([import("three"),import("@/lib/item-models")]).then(([T,{buildItemModel,disposeModel}])=>{
  if(cancelled||!host.current)return;try{
  const el=host.current,renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;el.appendChild(renderer.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,50);camera.position.set(2.5,1.8,3.4);camera.lookAt(0,.65,0);
  const model=buildItemModel(name),bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());model.position.set(-center.x,-bounds.min.y,-center.z);const display=new T.Group();display.add(model);display.scale.setScalar(1.5/Math.max(size.x,size.y,size.z));display.position.y=.045;scene.add(display);
  scene.add(new T.HemisphereLight(0xfff5e4,0x768baa,2.8));const sun=new T.DirectionalLight(0xffdda7,3.2);sun.position.set(3,5,5);scene.add(sun);const rim=new T.DirectionalLight(0xaadfff,2);rim.position.set(-4,3,-4);scene.add(rim);
  const plinth=new T.Mesh(new T.CylinderGeometry(.95,1.02,.15,48),new T.MeshStandardMaterial({color:0x304252,metalness:.45,roughness:.34}));plinth.position.y=-.045;scene.add(plinth);
  function resize(){const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix()}resize();const ro=new ResizeObserver(resize);ro.observe(el);
  let frame=0,drag=false,last=0;function down(e:PointerEvent){drag=true;last=e.clientX;el.setPointerCapture(e.pointerId)}function move(e:PointerEvent){if(drag){display.rotation.y+=(e.clientX-last)*.012;last=e.clientX}}function up(){drag=false}el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  function tick(){frame=requestAnimationFrame(tick);if(!drag)display.rotation.y+=.009;renderer.render(scene,camera)}tick();
  cleanup=()=>{cancelAnimationFrame(frame);ro.disconnect();el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);disposeModel(model);plinth.geometry.dispose();plinth.material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()};
  }catch{setFailed(true)}
 }).catch(()=>setFailed(true));return()=>{cancelled=true;cleanup()}},[name]);
 return <div className="product-preview" ref={host} aria-label={"Rotatable 3D model of "+name}>{failed&&<span>3D preview unavailable on this device.</span>}<small>Drag to rotate · 3D preview</small></div>
}
