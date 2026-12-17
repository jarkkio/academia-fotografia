import {flashBalance} from "./flash.js";

// Same portrait and camera throughout. All targets are linear, relative exposures.
export const tasks=[
  {title:"Rellenar una sombra",goal:"La ventana aporta 1 unidad. Ajusta el flash para añadir media unidad.",control:"power",initial:1/16,target:[1,.5]},
  {title:"Alejar la fuente",goal:"El flash pasó de 2 a 4 m. Recupera el destello de 1/4 a 2 m cambiando la potencia.",control:"power",initial:.25,distance:4,target:[1,1]},
  {title:"Oscurecer el ambiente",goal:"Reduce a la mitad la luz de ventana y conserva el destello. El límite de sincronización de esta cámara ficticia es 1/250 s.",control:"speed",initial:125,target:[.5,1]},
  {title:"Compensar una caja de luz",goal:"El fotómetro registra una pérdida de 1 paso al montar la caja. Recupera la contribución inicial del flash sin moverlo.",control:"power",initial:.25,loss:1,target:[1,1]}
];

export function evaluate(task,value){
  if(!Number.isFinite(value)||value<=0)throw RangeError("Ajuste inválido");
  const speed=task.control==="speed"?value:125;
  const power=task.control==="power"?value:.25;
  const distance=task.distance??2,loss=task.loss??0;
  if(speed>250)return {ok:false,sync:false,hint:"El tiempo es demasiado corto para el destello completo. Usa 1/250 s o un tiempo más largo. Este ejercicio excluye HSS."};
  const {ambient,flash}=flashBalance({n:4,iso:100,t:1/speed,power,distance,syncTime:1/250});
  const effective=flash*2**(-loss);
  const delta=Math.log2(task.control==="speed"?ambient/task.target[0]:effective/task.target[1]);
  const ok=Math.abs(delta)<1e-8;
  const hint=ok?"Logrado. Ambas contribuciones coinciden con el objetivo.":
    (delta>0?"Sobran ":"Faltan ")+Math.abs(delta).toFixed(1)+" pasos. "+
    (task.control==="speed"?(delta>0?"Acorta el tiempo.":"Alarga el tiempo."):(delta>0?"Reduce la potencia.":"Aumenta la potencia."));
  return {ambient,flash:effective,share:effective/(ambient+effective),ok,sync:true,hint};
}
