import {catalog,modelFor} from "../content/gear.js";
import {angleOfView,flashDistance} from "../core/math.js";

export function variant(item,index){
  const options=Object.entries(catalog).filter(([,m])=>m.type===item.type);
  if(!options.length)return "<small>Registro manual</small>";
  return `<label>Modelo según etiqueta<select data-variant="${index}">
    <option value="">Sin confirmar / otro</option>
    ${options.map(([id,m])=>`<option value="${id}" ${item.model===id?"selected":""}>${m.name} · ${m.spec.split(" · ")[0]}</option>`).join("")}
    </select></label><div data-spec="${index}"></div>`;
}
export function setupGear(root,inventory,persist){
  const panel=root.querySelector("#kit");
  function updateSpec(i){
    const m=modelFor(inventory[i]);
    root.querySelector('[data-spec="'+i+'"]').innerHTML=m?
      `<small>${m.spec} · <a href="${m.url}" target="_blank" rel="noopener noreferrer">Ficha oficial ↗</a></small>`:"";
  }
  for(const select of root.querySelectorAll("[data-variant]")){
    const i=Number(select.dataset.variant);
    updateSpec(i);
    select.onchange=()=>{
      if(select.value)inventory[i].model=select.value;
      else delete inventory[i].model;
      updateSpec(i);persist();render();
    };
  }
  function render(){
    const models=[...new Set(inventory.map(modelFor).filter(Boolean))];
    const camera=models.find(m=>m.width),flash=models.find(m=>m.gn);
    const lenses=models.filter(m=>m.min);
    panel.innerHTML=`<h2>Preparar una sesión</h2>
    <p>Comprueba los códigos de modelo y la montura en tu equipo. Las fichas describen cada producto por separado. La compatibilidad TTL y HSS del conjunto sigue pendiente de verificar.</p>
    <div class="grid"><section><h3>Encuadre</h3>${camera&&lenses.length?
      `<label>Objetivo<select id="kitLens">${lenses.map((m,i)=>`<option value="${i}">${m.name}</option>`).join("")}</select></label>
      <label id="zoomLabel">Distancia focal en mm<input id="kitZoom" type="range" step="1"></label>
      <p id="kitView" role="status"></p><small>Equivalencia nominal ×${camera.crop}. Ángulo horizontal = 2 × arctan(23.5 ÷ (2 × focal)). Modelo rectilíneo a infinito.</small>`:
      "<p>Vincula una cámara y un objetivo del catálogo en el inventario para calcular el encuadre.</p>"}</section>
    <section><h3>Flash directo</h3>${flash?
      `<label>Potencia<select id="kitPower">${[1,2,4,8,16,32].map(n=>`<option value="${n}" ${n===4?"selected":""}>1/${n}</option>`).join("")}</select></label>
      <label>Apertura<select id="kitN">${[2.8,4,5.6,8,11].map(n=>`<option ${n===8?"selected":""}>${n}</option>`).join("")}</select></label>
      <p id="kitRange" role="status"></p>
      <small>ISO 100 · distancia en metros ≈ NG × √potencia ÷ número f. Sin rebote, difusor ni HSS. Elige una apertura disponible en tu objetivo.</small>`:
      "<p>Vincula un flash con número guía para calcular la distancia.</p>"}</section></div>
      ${camera?`<p>${camera.name} · sincronización de referencia 1/${camera.sync} s. Para ensayar con flash compatible, empieza en manual a 1/125 s. Fotografía un objeto sin flash y repite con flash sin cambiar la cámara. Compara la sombra y revisa si aparecen bandas.</p>`:""}
      <a href="#lab/flashpractice">Practicar con el equipo ficticio del laboratorio →</a>`;
    const get=id=>panel.querySelector("#"+id);
    if(camera&&lenses.length){
      const lens=get("kitLens"),zoom=get("kitZoom");
      zoom.oninput=()=>{
        const f=Number(zoom.value),angle=angleOfView(f,camera.width);
        get("kitView").textContent=f+" mm · equivalente a "+(f*camera.crop)+" mm en formato completo · "+angle.toFixed(1)+"° horizontales. "+(zoom.min===zoom.max?"Haz dos retratos desde distintas distancias y compara la perspectiva.":"Sin mover la cámara, compara ambos extremos del zoom. Observa cuánto fondo entra.");
      };
      lens.onchange=()=>{
        const m=lenses[Number(lens.value)];
        zoom.min=m.min;zoom.max=m.max;zoom.value=m.min;
        get("zoomLabel").hidden=m.min===m.max;
        zoom.oninput();
      };
      lens.onchange();
    }
    if(flash){
      const power=get("kitPower"),n=get("kitN");
      power.onchange=n.onchange=()=>{
        const d=flashDistance(flash.gn,100,1/Number(power.value),Number(n.value));
        get("kitRange").textContent=flash.name+" · NG "+flash.gn+" · prueba a unos "+d.toFixed(2)+" m del sujeto. Verifica la exposición en cámara.";
      };
      power.onchange();
    }
  }
  render();
}
