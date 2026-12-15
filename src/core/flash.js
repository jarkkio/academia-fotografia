import {exposureRatio,inverseSquare,guideNumber} from "./math.js";
const pos=(x,n)=>{if(!Number.isFinite(x)||x<=0)throw new RangeError(n+" debe ser positivo");return x};
// Reference f/4, 1/125 s, ISO 100, 2 m and 1/4 power; A=F=1.
export function flashBalance({n,t,iso,power,distance,ambientStops=0,syncTime=.008}){
 pos(n,"Apertura");pos(t,"Tiempo");pos(iso,"ISO");pos(distance,"Distancia");pos(syncTime,"Sincronización");
 if(!Number.isFinite(power)||power<0||power>1||!Number.isFinite(ambientStops))throw new RangeError("Potencia o ambiente inválido");
 if(power>0&&t<syncTime*(1-1e-10))throw new RangeError("Fuera de la sincronización indicada; HSS no está modelado");
 const ambient=2**ambientStops*exposureRatio(n,t,4,.008),flash=(4/n)**2*(power/.25)*inverseSquare(distance,2),total=ambient+flash,nominal=total*iso/100;
 if(!Number.isFinite(nominal)||ambient<=0||nominal<=0)throw new RangeError("Resultado fuera de rango");
 return {ambient,flash,total,nominal,flashShare:flash/total,ratio:flash/ambient,nominalStops:Math.log2(nominal/2)};
}
export function requiredFlashPower(gn,iso,n,distance){const p=(pos(n,"Apertura")*pos(distance,"Distancia")/guideNumber(gn,iso,1))**2;return pos(p,"Potencia requerida")}
export function stopFactor(s){if(!Number.isFinite(s))throw new RangeError("Stops inválidos");return pos(2**s,"Factor")}
