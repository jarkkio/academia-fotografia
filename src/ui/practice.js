import {tasks,evaluate} from "../core/practice.js";

export function renderPractice(root){
  root.innerHTML=`<a href="#lab">← Laboratorio</a><h1>Flash paso a paso</h1>
  <p>Retrato junto a una ventana · f/4 · ISO 100 · flash manual. Una unidad representa la luz de la ventana a 1/125 s. El flash directo a 1/4 y 2 m aporta otra unidad sobre el rostro.</p>
  <div class="studio"><section class="panel">
  <label class="control">Reto<select id="challenge">${tasks.map((t,i)=>`<option value="${i}">${i+1} · ${t.title}</option>`).join("")}</select></label>
  <p id="goal"></p><div id="setting"></div><p id="fixed"></p>
  <button id="verifyFlash">Comprobar</button> <button id="restartFlash" class="secondary">Reiniciar reto</button>
  <p role="status" id="hintFlash"></p><button id="nextFlash" hidden>Siguiente reto →</button>
  </section><section class="panel"><h2>Luz sobre el rostro</h2>
  <div id="readings"></div><p id="ratio"></p>
  <details><summary>Ver el cálculo</summary>
  <p>Ambiente = 125 × t, donde t es el tiempo en segundos. Para 1/250 s divides 125 entre 250.</p>
  <p>Destello = (P ÷ ¼) × (2 ÷ d)² ÷ 2ᴸ. P es la fracción de potencia, d la distancia en metros y L la pérdida medida en pasos. Eleva al cuadrado el cociente de distancias. Cada paso perdido divide la luz por dos.</p>
  <p>Modelo ideal de fuente puntual y destello completo. La pérdida indicada solo vale para el ejemplo. Una caja grande a corta distancia puede apartarse del modelo puntual.</p>
  </details></section></div>
  <p>Práctica libre sin puntuación. Para registrar progreso, completa la evaluación de la lección.</p>
  <a href="#lesson/flash-modificadores">Estudiar modificadores →</a>`;
  const el=id=>root.querySelector("#"+id);
  const index=()=>Number(el("challenge").value);
  const next=el("nextFlash");
  function refresh(check=false){
    const task=tasks[index()],r=evaluate(task,Number(el("answerFlash").value));
    const max=Math.max(...task.target,r.ambient||0,r.flash||0);
    const bar=(label,n)=>`<div style="margin-bottom:14px">${label} · ${n.toLocaleString("es-MX",{maximumFractionDigits:4})}<div style="background:var(--accent-bg);border-radius:6px"><div style="width:${100*n/max}%;height:12px;background:var(--ink);border-radius:6px"></div></div></div>`;
    el("readings").innerHTML=bar("Objetivo ambiente",task.target[0])+bar("Objetivo flash",task.target[1])+
      (r.sync?'<hr>'+bar("Ambiente actual",r.ambient)+bar("Flash actual",r.flash):"");
    el("ratio").textContent=r.sync?"El flash aporta "+(r.share*100).toFixed(1)+" % del total.":"Sin cálculo fuera de sincronización.";
    el("hintFlash").textContent=check||!r.sync?r.hint:"";
    next.hidden=!(check&&r.ok&&index()<tasks.length-1);
  }
  function start(){
    const task=tasks[index()],power=task.control==="power";
    el("goal").textContent=task.goal;
    el("fixed").textContent=(power?"1/125 s":"Potencia 1/4")+" · "+(task.distance||2)+" m · Pérdida de "+(task.loss||0)+" pasos";
    const options=power?[64,32,16,8,4,2,1]:[30,60,125,250,500,1000];
    el("setting").innerHTML=`<label class="control">${power?"Potencia":"Tiempo"}<select id="answerFlash">${options.map(n=>`<option value="${power?1/n:n}">1/${n}${power?"":" s"}</option>`).join("")}</select></label>`;
    el("answerFlash").value=task.initial;
    el("answerFlash").onchange=()=>refresh();
    refresh();
  }
  el("challenge").onchange=start;
  el("restartFlash").onclick=start;
  el("verifyFlash").onclick=()=>refresh(true);
  next.onclick=()=>{el("challenge").value=index()+1;start();el("challenge").focus()};
  start();
}
