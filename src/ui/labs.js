import {renderPractice} from "./practice.js";
import {renderPhoto} from "./photo.js";
import {renderStudio} from "./studio.js";

import * as m from "../core/math.js";
import {visualDescriptions,renderVisualLab} from "./visual-labs.js";
import {flashBalance,requiredFlashPower,stopFactor} from "../core/flash.js";
const fmt=(n,d=2)=>Number.isFinite(n)?new Intl.NumberFormat("es-MX",{maximumFractionDigits:d}).format(n):"∞";
const tstr=t=>t<1?"1/"+fmt(1/t,2)+" s":fmt(t,4)+" s";
const field=(id,label,min,max,step,value)=>'<label class="control" for="'+id+'"><span>'+label+'</span><input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" required></label>';
const select=(id,label,opts)=>'<label class="control" for="'+id+'"><span>'+label+'</span><select id="'+id+'">'+opts.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join("")+'</select></label>';
const value=(r,id)=>{const el=r.querySelector("#"+id);if(!el||!el.checkValidity()||el.value==="")throw Error("Revisa los valores y límites de "+(el?.previousElementSibling?.textContent??id));return Number(el.value)};
const metric=(label,v,sub="")=>'<div class="metric"><small>'+label+'</small><strong>'+v+'</strong><span>'+sub+'</span></div>';
const nfield=(id="n",label="Apertura f/",v=4)=>field(id,label,.7,128,"any",v);
const tfield=(id="t",label="Tiempo (s)",v=.008)=>field(id,label,.00001,3600,"any",v);
const ifield=(id="iso",label="ISO",v=100)=>field(id,label,25,409600,1,v);
const descriptions={
 flashpractice:["Flash paso a paso","4 retos de retrato","Equilibra la luz de una ventana y un flash manual. Practica potencia, distancia, sincronización y modificadores."],
 photo:["Luz sobre tu foto","Edición local","Compara exposición y máscara radial sobre una fotografía de tu dispositivo."],
 studio:["Cámara virtual","Estudio interactivo","Fotografía un molinillo en movimiento. Compara luz, ruido, destello e histograma."],
 ...visualDescriptions,
 balance:["Flash y ambiente","Modelo A + B","Compara las contribuciones lineales con un destello manual completo. Sin HSS ni TTL."],
 power:["Potencia del flash","Modelo A","Calcula la fracción nominal necesaria usando número guía, ISO, abertura y distancia."],
 fractions:["Fracciones de stop","Modelo A","Convierte pasos, medios y tercios en factores de luz."],
 exposure:["Exposición","Modelo A + ilustración C","Compara fotones capturados (relativos) con respuesta nominal. Referencia fija: f/4, 1/125 s, ISO 100."],
 equivalent:["Exposición equivalente","Modelo A","Calcula el tiempo para conservar exposición física o luminosidad nominal aproximada."],
 distance:["Distancia e iluminación","Modelo A + ilustración C","Fuente puntual ideal, sin rebotes ni cambios de dirección."],
 nd:["Filtros ND","Modelo A","Compensa la atenuación ideal de un filtro con tiempo adicional."],
 guide:["Número guía y distancia","Modelo A","Flash manual convencional, misma cobertura y condiciones del número guía ISO 100. No aplica directamente a TTL, HSS o rebotes."],
 optics:["Profundidad de campo y ángulo","Modelo A","Lente delgada ideal, distancia desde plano principal, criterio de círculo de confusión editable. No es una predicción exacta macro."]
};
export const labIds=Object.keys(descriptions);
export function labCards(){return labIds.map((id)=>'<a class="tile" href="#lab/'+id+'"><span class="eyebrow">'+descriptions[id][1]+'</span><h3>'+descriptions[id][0]+'</h3><p>'+descriptions[id][2]+'</p><span class="arrow">Abrir herramienta →</span></a>').join("")}
export function renderLab(root,id){
 if(id==="flashpractice")return renderPractice(root);
 if(id==="photo")return renderPhoto(root);
 if(id==="studio")return renderStudio(root);
 if(Object.hasOwn(visualDescriptions,id)){renderVisualLab(root,id);return;}
 const [title,kind,desc]=descriptions[id]??descriptions.exposure;
 root.innerHTML='<a class="back" href="#lab">← Laboratorio</a><div class="section-title"><div><span class="eyebrow">'+kind+'</span><h1>'+title+'</h1><p>'+desc+'</p></div></div><div class="lab-layout"><form id="controls" class="panel"><h2>Parámetros</h2><div id="fields" class="fields"></div><button class="secondary" type="reset">Restablecer</button></form><section class="panel results"><h2>Resultado</h2><p id="calcerror" role="alert"></p><div id="output" aria-live="polite"></div></section></div>';
 const form=root.querySelector("form"), fields=root.querySelector("#fields"), out=root.querySelector("#output"), err=root.querySelector("#calcerror");
 const fieldsets={
 balance:nfield()+tfield()+ifield()+field("distance","Distancia flash–sujeto (m)",.2,30,"any",2)+select("power","Potencia manual",[[.25,"1/4"],...Array.from({length:9},(_,i)=>[2**(-i),i?"1/"+2**i:"1/1"]).filter(x=>x[0]!==.25),[0,"Apagado"]])+field("ambient","Ambiente (stops respecto a referencia)",-8,8,"any",0)+field("sync","Tiempo mínimo de sincronía (s)",.0001,1,"any",.008),
 power:field("gn","Número guía a ISO 100 (m)",.1,300,"any",32)+ifield()+nfield()+field("distance","Distancia flash–sujeto (m)",.1,100,"any",4),
 fractions:field("stops","Cambio en stops",-12,12,"any",1/3)+nfield()+tfield(),
 exposure:nfield()+tfield()+ifield(),
 equivalent:nfield()+tfield()+ifield()+nfield("newN","Nueva apertura f/",8)+ifield("newISO","Nuevo ISO",400)+select("mode","Conservar",[["brightness","Respuesta nominal (aprox.)"],["physical","Exposición física"]]),
 distance:field("ref","Distancia inicial (m)",.1,100,"any",1)+field("d","Nueva distancia (m)",.1,100,"any",2),
 nd:tfield()+field("stops","Atenuación ND (stops)",0,24,"any",3),
 guide:field("gn","Número guía ISO 100 (m)",.1,300,"any",32)+ifield()+nfield()+select("power","Potencia manual",Array.from({length:9},(_,i)=>[2**(-i),i?"1/"+2**i:"1/1"])),
 optics:field("f","Distancia focal (mm)",1,2000,"any",50)+nfield("n","Apertura f/",8)+field("c","Círculo de confusión (mm)",.001,.1,"any",.03)+field("s","Distancia de enfoque (m)",.05,1000,"any",2)+field("width","Ancho sensor (mm)",1,100,"any",36)
 };
 fields.innerHTML=fieldsets[id];
 if(id==="equivalent")root.querySelector("#newISO").value="400";
 function calc(){try{
  const v=x=>value(root,x);let html="";
  if(id==="balance"){
   const n=v("n"),t=v("t"),iso=v("iso"),p=v("power"),distance=v("distance"),ambientStops=v("ambient"),syncTime=v("sync"),r=flashBalance({n,t,iso,power:p,distance,ambientStops,syncTime});
   const share=r.flashShare*100,ambient=100-share;
   html='<div class="metrics">'+metric("Ambiente físico",fmt(r.ambient,4)+"×","unidad de referencia")+metric("Flash físico",fmt(r.flash,4)+"×","unidad de referencia")+metric("Flash / ambiente",fmt(r.ratio,4)+":1")+metric("Cambio nominal",fmt(r.nominalStops)+" stops","vs. referencia combinada")+'</div><div class="panel" style="padding:14px"><h3>Contribución de cada fuente</h3><div role="img" aria-label="Ambiente '+fmt(ambient)+' %, flash '+fmt(share)+' %" style="display:flex;height:24px;overflow:hidden;border:1px solid var(--muted);border-radius:6px;margin:12px 0"><span style="background:#777;width:'+ambient+'%"></span><span style="background:#ddd;width:'+share+'%"></span></div><p>Ambiente: '+fmt(ambient)+' % · Flash: '+fmt(share)+' %</p><p>Exposición física total: '+fmt(r.total,4)+' unidades. Respuesta nominal: '+fmt(r.nominal,4)+' unidades.</p></div><p class="formula">A = 2ˢ × (4/N)² × (t/(1/125)); F = (4/N)² × (P/0.25) × (2/d)²; H = A + F.</p><p>Referencia didáctica: f/4, 1/125 s, ISO 100, 2 m y 1/4, A=F=1. No son mediciones. El tiempo de sincronización es configurable, no una especificación de tu cámara. Escena fija, destello completo y fuente puntual.</p>';
  }else if(id==="power"){
   const gn=v("gn"),iso=v("iso"),n=v("n"),d=v("distance"),p=requiredFlashPower(gn,iso,n,d);
   html='<div class="metrics">'+metric("Potencia requerida",fmt(p*100,4)+" %",p>1?"Supera salida máxima":"Fracción de 1/1")+metric("Fracción ideal",p<=1?"1/"+fmt(1/p,3):fmt(p,3)+"× plena potencia")+metric("Cambio vs. plena potencia",fmt(Math.log2(p))+" stops")+metric("Alcance máximo nominal",fmt(m.flashDistance(gn,iso,1,n))+" m")+'</div><p class="formula">P = (N × d / NG₁₀₀)² × 100/ISO</p><p>'+(p>1?"No alcanza con estos parámetros. Acerca la fuente, abre diafragma, aumenta ISO según el resultado deseado o utiliza otra fuente.":"Selecciona la fracción disponible más próxima y verifica la toma.")+'</p><p>Flash directo convencional, misma cobertura, sin pérdidas adicionales. El NG de ejemplo no pertenece necesariamente a tu flash.</p>';
  }else if(id==="fractions"){
   const stops=v("stops"),n=v("n"),t=v("t"),factor=stopFactor(stops);
   html='<div class="metrics">'+metric("Factor de luz",fmt(factor,6)+"×")+metric("Cambio porcentual",fmt((factor-1)*100,4)+" %")+metric("Tiempo para el cambio",tstr(t*factor))+metric("Abertura para el cambio","f/"+fmt(n/Math.sqrt(factor),3))+'</div><p class="formula">R = 2ˢ; t₂ = t₁ × R; N₂ = N₁/√R.</p><p>Son dos maneras separadas de lograr el mismo cambio físico con escena y transmisión constantes. No ajustes ambas a la vez salvo que quieras acumular sus efectos.</p><div class="actions"><span class="tag">+1/3 = 1.260×</span><span class="tag">+1/2 = 1.414×</span><span class="tag">+1 = 2×</span></div>';
  }else if(id==="exposure"){
   const n=v("n"),t=v("t"),iso=v("iso"),ratio=m.exposureRatio(n,t,4,.008),b=m.brightnessStops(n,t,iso,4,.008,100),physical=Math.log2(ratio);
   const light=Math.max(0,Math.min(1,.35*2**b));
   html='<div class="metrics">'+metric("EV de ajustes",fmt(m.ev(n,t)))+metric("EV100 normalizado",fmt(m.ev100(n,t,iso)))+metric("Luz física",fmt(ratio,4)+"×",fmt(physical)+" stops")+metric("Respuesta nominal",fmt(b)+" stops","respecto a referencia")+'</div><div class="comparison"><figure><div class="scene reference"><i></i><b></b></div><figcaption>Referencia</figcaption></figure><figure><div class="scene" style="--light:'+light+'"><i></i><b></b></div><figcaption>Ajuste actual</figcaption></figure></div><p class="formula">Luz ∝ t/N² · EV = log₂(N²/t) · EV100 = EV − log₂(ISO/100)</p><p>La ilustración usa tonos simplificados; no predice JPEG, histograma ni ruido real. Cambiar ISO sin mover apertura o tiempo mantiene la relación de luz física.</p>';
  }else if(id==="equivalent"){
   const n=v("n"),t=v("t"),iso=v("iso"),nn=v("newN"),ni=v("newISO"),mode=root.querySelector("#mode").value,nt=m.equivalentTime(n,t,iso,nn,ni,mode);
   html='<div class="metrics">'+metric("Tiempo resultante",tstr(nt),fmt(nt,8)+" s")+metric("Cambio físico",fmt(Math.log2(m.exposureRatio(nn,nt,n,t)))+" stops")+metric("Cambio nominal",fmt(m.brightnessStops(nn,nt,ni,n,t,iso))+" stops")+'</div><p class="formula">t₂ = t₁ × (N₂/N₁)²'+(mode==="brightness"?" × ISO₁/ISO₂":"")+'</p><p>'+fmt(t,8)+' × ('+fmt(nn)+' / '+fmt(n)+')²'+(mode==="brightness"?" × "+iso+"/"+ni:"")+' = '+fmt(nt,8)+' s</p><p>Resultado ideal. Selecciona en cámara el valor comercial más próximo y verifica la exposición.</p>';
  }else if(id==="distance"){
   const ref=v("ref"),d=v("d"),r=m.inverseSquare(d,ref);
   const scale=Math.min(1,Math.max(.05,1/(d/ref)));
   html='<div class="metrics">'+metric("Iluminación relativa",fmt(r*100,4)+" %")+metric("Cambio",fmt(Math.log2(r))+" stops")+'</div><div class="distance-diagram"><span class="lamp">☀</span><span class="beam"></span><span class="target" style="--glow:'+Math.min(1,r)+'">●</span></div><div class="bar-track"><span style="width:'+Math.min(100,r*100)+'%"></span></div><p>Referencia = 100 %. Barra limitada a 100 %; consulta el valor numérico cuando lo supera.</p><p class="formula">E₂/E₁ = (d₁/d₂)² = ('+fmt(ref)+' / '+fmt(d)+')² = '+fmt(r,5)+'</p><p>El tamaño aparente de una fuente extensa no está modelado.</p>';
  }else if(id==="nd"){
   const t=v("t"),s=v("stops"),nt=m.ndTime(t,s);
   html='<div class="metrics">'+metric("Tiempo con filtro",tstr(nt))+metric("Factor",fmt(2**s,3)+"×")+metric("Transmisión",fmt(100/2**s,6)+" %")+'</div><p class="formula">t₂ = t₁ × 2ˢ = '+fmt(t,8)+' × 2^'+fmt(s)+'</p><p>Modelo ideal; filtros reales pueden presentar dominante y atenuación distinta.</p>';
  }else if(id==="guide"){
   const gn=v("gn"),iso=v("iso"),p=v("power"),n=v("n");
   html='<div class="metrics">'+metric("Número guía ajustado",fmt(m.guideNumber(gn,iso,p))+" m")+metric("Distancia nominal",fmt(m.flashDistance(gn,iso,p,n))+" m")+'</div><p class="formula">NG = NG₁₀₀ × √(ISO/100 × potencia); d = NG/N</p><p>El número guía de ejemplo es genérico, no una especificación del Godox iT32. Confirma cobertura, zoom y datos del fabricante antes de usarlo.</p>';
  }else if(id==="optics"){
   const f=v("f"),n=v("n"),c=v("c"),s=v("s")*1000,w=v("width"),d=m.depthOfField(f,n,c,s);
   html='<div class="metrics">'+metric("Hiperfocal",fmt(d.hyperfocal/1000)+" m")+metric("Límite cercano",fmt(d.near/1000)+" m")+metric("Límite lejano",Number.isFinite(d.far)?fmt(d.far/1000)+" m":"∞")+metric("Ángulo horizontal",fmt(m.angleOfView(f,w))+"°")+'</div><p class="formula">H = f²/(N·c) + f · α = 2 atan(ancho/(2f))</p><p>El círculo de confusión representa un criterio de nitidez, no una frontera física abrupta. Ángulo ideal rectilíneo; no considera focus breathing.</p>';
  }
  err.textContent="";out.innerHTML=html;
 }catch(e){out.innerHTML="";err.textContent=e.message}}
 form.addEventListener("submit",e=>e.preventDefault());form.addEventListener("input",calc);form.addEventListener("change",calc);form.addEventListener("reset",()=>setTimeout(calc,0));calc();
}
