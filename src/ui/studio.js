import {capture,develop} from "../core/studio.js";

const fields=[
  ["n","Apertura",[2,2.8,4,5.6,8,11,16],4,v=>"f/"+v],
  ["speed","Tiempo",[8,15,30,60,125,250,500,1000],125,v=>"1/"+v+" s"],
  ["iso","ISO",[100,200,400,800,1600,3200],100,String],
  ["power","Flash manual",[0,1/32,1/16,1/8,1/4,1/2,1],0,v=>v?"1/"+(1/v):"Apagado"],
  ["distance","Flash al sujeto",[1,1.5,2,3,4,6],2,v=>v+" m"]
];
const W=480,H=300;
function scene(settings,light){
  const canvas=document.createElement("canvas");
  canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext("2d");
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#141414");sky.addColorStop(1,"#aaa");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.filter="blur("+24/settings.n+"px)";
  for(let i=0;i<26;i++){
    const x=i*21-20,y=130+Math.sin(i*23)*45;
    ctx.fillStyle=i%2?"#181818":"#303030";
    ctx.fillRect(x,y,30,230);
    ctx.fillStyle="#ddd";
    for(let j=0;j<4;j++)ctx.fillRect(x+5,y+8+j*17,6,7);
  }
  ctx.filter="none";
  ctx.fillStyle="#333";ctx.fillRect(236,140,8,160);
  const frame=ctx.getImageData(0,0,W,H);
  const linear=new Float32Array(frame.data.length);
  for(let i=0;i<linear.length;i+=4)linear[i]=frame.data[i]/255*light.ambient;

  // Average ambient samples in linear space. Flash illuminates only the rotor.
  ctx.translate(240,140);
  const samples=Math.ceil(light.sweep*2)+1;
  const blade=new Path2D("M0 0 L0 -110 Q90 -90 0 0");
  for(let j=0;j<samples;j++){
    ctx.clearRect(-112,-112,224,224);
    ctx.save();ctx.rotate(light.sweep*Math.PI/180*j/(samples-1));
    for(const shade of ["#eee","#999","#555","#aaa"]){
      ctx.fillStyle=shade;ctx.fill(blade);
      ctx.strokeStyle="#222";ctx.stroke(blade);ctx.rotate(Math.PI/2);
    }
    ctx.fillStyle="#111";ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
    ctx.restore();
    const rotor=ctx.getImageData(128,28,224,224).data;
    for(let k=0;k<224*224;k++){
      const alpha=rotor[k*4+3]/255;
      if(!alpha)continue;
      const i=4*((28+Math.floor(k/224))*W+128+k%224);
      const tone=rotor[k*4]/255;
      linear[i]+=alpha*((tone-frame.data[i]/255)*light.ambient/samples+(j===0?tone*light.flash:0));
    }
  }
  const bins=develop(linear,light.gain);
  frame.data.set(linear);
  return {frame,bins};
}

export function renderStudio(root){
  root.innerHTML=`<a href="#lab">← Laboratorio</a><h1>Cámara virtual</h1>
  <p>El molinillo da una vuelta por segundo. Prueba 1/15 s y observa los bordes de las aspas.</p>
  <div class="studio">
  <section class="panel"><canvas width="480" height="300" aria-label="Molinillo frente a edificios, escena sintética en gris"></canvas>
  <strong id="shot"></strong>
  <canvas width="512" height="88" aria-label="Histograma de tonos de la imagen mostrada"></canvas>
  <small>Negro ··· Gris ··· Blanco</small><p id="stats"></p>
  <button id="compare">Ver antes</button> <button class="secondary" id="saveShot">Fijar referencia</button>
  <p id="reference" role="status"></p></section>
  <section class="panel"><h2>Ajustes</h2>
  <div class="dials">${fields.map(([key,label,values,initial,format])=>`<label>${label}<select id="cam-${key}">${values.map(v=>`<option value="${v}" ${v===initial?"selected":""}>${format(v)}</option>`).join("")}</select></label>`).join("")}</div>
  <p id="feedback" role="status"></p><button class="secondary" id="resetShot">Restablecer todo</button></section></div>
  <section class="panel"><h2>Dos retos</h2>
  <p>1. Reduce el giro a menos de 2° y conserva la luz ambiente inicial en el sensor.</p>
  <p>2. Con f/4, 1/125 s e ISO 100, logra que el flash aporte la mitad de la luz sobre las aspas.</p>
  <button id="checkShot">Comprobar ajustes</button><p id="result" role="status"></p>
  <details><summary>Cómo se calcula y qué se aproxima</summary>
  <p>La unidad de luz ambiente es la de f/4 a 1/125 s. A = (4/N)² × 125 × t. N es el número f y t el tiempo en segundos. Giro = 360° × t. Una apertura mayor (N menor) desenfoca más el fondo de esta escena.</p>
  <p>En las aspas, el destello aporta F = (4/N)² × (P ÷ ¼) × (2/d)². P es la fracción de potencia y d la distancia en metros. El flash ideal a ¼ y 2 m iguala el ambiente inicial. Sincronización supuesta de 1/125 s, primera cortinilla, sin HSS ni TTL.</p>
  <p>Se multiplica la señal por ISO/100. El ISO no añade luz. El grano, la óptica y el brillo son ilustrativos. El histograma cuenta los píxeles finales de cada gris, de 0 a 255. Los extremos indican negro o blanco en esta vista, no necesariamente pérdida en un RAW.</p>
  <a href="https://cdn.cambridgeincolour.com/tutorials/camera-exposure.htm">Cambridge in Colour · Exposición</a> · <a href="#lab/balance">Flash y ambiente</a></details></section>`;
  const el=id=>root.querySelector("#"+id);
  const [view,hist]=root.querySelectorAll("canvas");
  const dial=k=>el("cam-"+k);
  const read=()=>Object.fromEntries(fields.map(([k])=>[k,Number(dial(k).value)]));
  const label=s=>fields.map(([k,,,initial,format])=>(k==="iso"?"ISO ":"")+format(s[k])).join(" · ");
  let before=read(),comparing=false;
  function draw(){
    const s=comparing?before:read();
    const l=capture({...s,t:1/s.speed});
    const {frame,bins}=scene(s,l);
    view.getContext("2d").putImageData(frame,0,0);
    const chart=hist.getContext("2d");
    chart.fillStyle="#151515";chart.fillRect(0,0,512,88);
    chart.fillStyle="#eee";
    const peak=Math.max(...bins);
    bins.forEach((n,x)=>chart.fillRect(x*2,88,2,-86*n/peak));
    el("shot").textContent=(comparing?"Antes · ":"Actual · ")+label(s);
    el("compare").textContent=comparing?"Ver actual":"Ver antes";
    el("saveShot").disabled=comparing;
    el("reference").textContent="Referencia · "+label(before);
    const pct=n=>(100*n/(W*H)).toFixed(1)+" %";
    el("stats").textContent="Negro "+pct(bins[0])+" · Blanco "+pct(bins[255])+" · Giro "+l.sweep.toFixed(2)+"°";
    el("feedback").textContent="Luz en las aspas · Ambiente ×"+l.ambient.toFixed(2)+" + flash ×"+l.flash.toFixed(2)+". El destello aporta "+Math.round(l.flashShare*100)+" %. El ISO multiplica la señal por "+l.gain+".";
  }
  function update(){
    comparing=false;
    el("result").textContent="";
    dial("distance").disabled=!read().power;
    draw();
  }
  root.querySelectorAll(".dials select").forEach(input=>input.onchange=()=>{
    if(read().power && read().speed>125){
      dial("speed").value="125";
      update();
      el("feedback").textContent+=" Tiempo ajustado a 1/125 s por sincronización.";
    }else update();
  });
  el("compare").onclick=()=>{comparing=!comparing;draw()};
  el("saveShot").onclick=()=>{before=read();update()};
  el("resetShot").onclick=()=>{
    fields.forEach(([k,,,v])=>dial(k).value=v);
    before=read();update();
  };
  el("checkShot").onclick=()=>{
    update();
    const s=read(),l=capture({...s,t:1/s.speed});
    el("result").textContent="Reto 1 · "+(l.sweep>=2?"Acorta el tiempo.":Math.abs(l.ambient-1)>.03?"Abre el diafragma para recuperar luz. Cambiar ISO no la recupera.":"Logrado. Conservaste la exposición ambiente con menos giro.")+" Reto 2 · "+(s.n!==4||s.speed!==125||s.iso!==100?"Recupera los tres ajustes indicados.":l.flashShare===.5?"Logrado. Ambiente y destello aportan lo mismo.":l.flashShare<.5?"Aumenta la potencia o acerca el flash.":"Reduce la potencia o aleja el flash.");
  };
  update();
}
