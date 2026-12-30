import type {Memory} from "@/store/save";
function image(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
function triggerDownload(canvas:HTMLCanvasElement,name:string){const link=document.createElement("a");link.download=name;link.href=canvas.toDataURL("image/jpeg",.91);link.click();}
function fit(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,w:number,h:number){const r=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/r,sh=h/r;ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h);}
export async function downloadPostcard(m:Memory){
 if(!m.photo)return false;
 const img=await image(m.photo);const c=document.createElement("canvas");c.width=1200;c.height=1000;const g=c.getContext("2d")!;g.fillStyle="#f8eedc";g.fillRect(0,0,1200,1000);
 fit(g,img,40,40,1120,725);
 g.fillStyle="#43392c";g.font="bold 48px Georgia";g.textAlign="center";g.fillText(m.title||m.city,600,831,1100);
 g.font="italic 34px Georgia";g.fillStyle="#9d584b";g.fillText("Chahat ♥ Ritika",600,886);
 g.font="24px Arial";g.fillStyle="#74644e";g.fillText("Aurora Express  •  "+m.city+"  •  New Year 2027",600,934,1100);
 triggerDownload(c,"Aurora-Express-"+m.id.replace(/[^a-z0-9]+/gi,"-")+".jpg");return true;
}
export async function downloadAlbum(memories:Memory[]){
 const m=memories.filter(x=>x.photo);if(!m.length)return false;
 const cols=2,cellW=560,cellH=435,rows=Math.ceil(m.length/cols),c=document.createElement("canvas");c.width=1240;c.height=240+rows*cellH;const g=c.getContext("2d")!;
 g.fillStyle="#f8eedc";g.fillRect(0,0,c.width,c.height);g.textAlign="center";g.fillStyle="#463728";g.font="bold 52px Georgia";g.fillText("Our Winter Memory Album",620,85);g.font="italic 30px Georgia";g.fillStyle="#a45b4e";g.fillText("Chahat ♥ Ritika  •  Aurora Express 2027",620,132);
 for(let i=0;i<m.length;i++){const item=m[i],x=45+i%cols*590,y=169+Math.floor(i/cols)*cellH;const img=await image(item.photo!);g.fillStyle="#fffaf1";g.fillRect(x,y,cellW,cellH-24);fit(g,img,x+14,y+14,cellW-28,cellH-114);g.fillStyle="#453a2d";g.font="bold 26px Georgia";g.fillText(item.title||item.city,x+cellW/2,y+cellH-70,cellW-26);g.font="20px Arial";g.fillStyle="#917556";g.fillText(item.city+"  •  Winter 2027",x+cellW/2,y+cellH-40);}
 triggerDownload(c,"Chahat-and-Ritika-Winter-Memory-Album-2027.jpg");return true;
}
