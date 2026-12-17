import {expose} from "../core/photo.js";

const sliders=[
  ["global","Exposición general",-3,3,.25,0," pasos"],
  ["local","Ajuste en el centro",-3,3,.25,1," pasos"],
  ["radius","Radio",5,120,1,40,"%"],
  ["x","Horizontal",0,100,1,50,"%"],
  ["y","Vertical",0,100,1,40,"%"]
];

export function renderPhoto(root){
  root.innerHTML=`<a href="#lab">← Laboratorio</a><h1>Luz sobre tu foto</h1>
  <p>Elige un retrato y toca una mejilla para centrar la máscara. La foto se procesa en este dispositivo y se descarta al salir de la herramienta.</p>
  <div class="studio"><section class="panel">
  <label>Foto local · JPEG, PNG o WebP hasta 20 MB
  <input id="photoFile" type="file" accept="image/jpeg,image/png,image/webp" style="width:100%;margin:12px 0"></label>
  <p id="photoStatus" role="status"></p>
  <canvas id="previewPhoto" width="400" height="440" aria-label="Vista previa. También puedes usar los controles horizontal y vertical."></canvas>
  <button id="original">Ver original</button> <button class="secondary" id="clearPhoto">Quitar foto</button></section>
  <section class="panel"><h2>Máscara radial</h2>
  ${sliders.map(([key,label,min,max,step,value])=>`<label class="control">${label} <output id="read-${key}"></output><input type="range" id="edit-${key}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join("")}
  <p id="photoStats" role="status"></p><button class="secondary" id="resetPhoto">Restablecer ajustes</button></section></div>
  <section class="panel"><h2>Práctica de retrato</h2>
  <p>Baja la exposición general un paso y suma uno en el centro de la máscara. Compara el rostro con el fondo. En el centro los ajustes se compensan. Fuera del radio, el fondo recibe solo el ajuste general.</p>
  <p>El radio se mide sobre el lado corto. En luz lineal, el factor es 2 elevado a los pasos totales. El ajuste local disminuye suavemente hasta cero en el borde. La vista sRGB se reduce a 800 px como máximo. Este ejercicio de edición no reconstruye sombras ni recupera información perdida.</p>
  <a href="#lab/lighting">Planificar la luz antes de disparar →</a></section>`;
  const el=id=>root.querySelector("#"+id);
  const canvas=el("previewPhoto"),ctx=canvas.getContext("2d",{willReadFrequently:true});
  const file=el("photoFile"),status=el("photoStatus");
  let source,original=false,sequence=0,pending=false;
  function draw(){
    pending=false;
    if(!canvas.isConnected)return;
    const settings={};
    for(const [key,,,,,unit] of sliders){
      settings[key]=Number(el("edit-"+key).value);
      el("read-"+key).textContent=settings[key]+unit;
    }
    const {width,height}=canvas;
    const result=original?{data:source}:expose(source,width,settings);
    ctx.putImageData(new ImageData(result.data,width,height),0,0);
    el("original").textContent=original?"Ver edición":"Ver original";
    el("photoStats").textContent=original?"Original a escala":"Edición · "+(100*result.clipped/(width*height)).toFixed(2)+" % de píxeles exceden el máximo en algún canal.";
  }
  function update(){
    original=false;
    if(!pending){pending=true;requestAnimationFrame(draw)}
  }
  function reset(){
    for(const [key] of sliders)el("edit-"+key).value=el("edit-"+key).defaultValue;
    update();
  }
  function sample(){
    sequence++;file.value="";
    canvas.width=400;canvas.height=440;
    ctx.fillStyle="#343434";ctx.fillRect(0,0,400,440);
    function oval(x,y,w,h,color){
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
    }
    oval(200,440,178,114,"#171717");
    oval(200,307,44,68,"#888");
    oval(200,163,112,138,"#111");
    const light=ctx.createLinearGradient(100,0,300,0);
    light.addColorStop(0,"#e8e8e8");light.addColorStop(1,"#444");
    oval(200,191,94,126,light);
    for(const x of [160,240]){
      oval(x,177,21,7,"#eee");oval(x,177,7,7,"#222");oval(x,155,23,3,"#333");
    }
    oval(200,221,10,6,"#666");oval(200,257,26,4,"#444");
    source=ctx.getImageData(0,0,400,440).data;
    status.textContent="Retrato ilustrado de práctica";
    el("clearPhoto").disabled=true;
    reset();
  }
  file.onchange=async()=>{
    const image=file.files[0];
    if(!image)return;
    const request=++sequence;
    file.value="";
    status.textContent="Preparando la foto…";
    el("clearPhoto").disabled=false;
    let bitmap;
    try{
      if(!["image/jpeg","image/png","image/webp"].includes(image.type)||image.size>20000000)throw Error();
      bitmap=await createImageBitmap(image);
      if(request!==sequence||!canvas.isConnected)return;
      const scale=Math.min(1,800/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      source=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      status.textContent="Foto local · "+canvas.width+" × "+canvas.height+" px";
      reset();
    }catch{
      if(request===sequence&&canvas.isConnected)status.textContent="No se pudo abrir. Prueba con un JPEG, PNG o WebP de hasta 20 MB.";
    }finally{bitmap?.close()}
  };
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect();
    el("edit-x").value=100*(e.clientX-rect.left)/rect.width;
    el("edit-y").value=100*(e.clientY-rect.top)/rect.height;
    update();
  };
  for(const [key] of sliders)el("edit-"+key).oninput=update;
  el("original").onclick=()=>{original=!original;draw()};
  el("resetPhoto").onclick=reset;
  el("clearPhoto").onclick=sample;
  sample();
}
