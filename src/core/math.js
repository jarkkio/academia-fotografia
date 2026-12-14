/* Unidades: segundos, ISO nominal, distancias coherentes; óptica en mm. Modelos ideales. */
function mathFactory(){
  function positive(x,name){if(typeof x!=="number"||!Number.isFinite(x)||x<=0)throw new RangeError(name+" debe ser positivo y finito");return x}
  function finite(x,name){if(typeof x!=="number"||!Number.isFinite(x))throw new RangeError(name+" debe ser finito");return x}
  function ev(n,t){return 2*Math.log2(positive(n,"Apertura"))-Math.log2(positive(t,"Tiempo"))}
  function ev100(n,t,iso){return ev(n,t)-Math.log2(positive(iso,"ISO")/100)}
  function exposureRatio(n,t,refN,refT){return 2**(ev(refN,refT)-ev(n,t))}
  function brightnessStops(n,t,iso,refN,refT,refISO){return ev100(refN,refT,refISO)-ev100(n,t,iso)}
  function equivalentTime(n,t,iso,newN,newISO,mode="brightness"){positive(t,"Tiempo");positive(n,"Apertura");positive(newN,"Nueva apertura");positive(iso,"ISO");positive(newISO,"Nuevo ISO");if(!["brightness","physical"].includes(mode))throw new RangeError("Modo inválido");return positive(t*(newN/n)**2*(mode==="brightness"?iso/newISO:1),"Tiempo resultante")}
  function inverseSquare(d,ref=1){return (positive(ref,"Distancia inicial")/positive(d,"Distancia"))**2}
  function ndTime(t,stops){finite(stops,"Pasos");if(stops<0)throw new RangeError("Pasos negativos");return positive(positive(t,"Tiempo")*2**stops,"Tiempo resultante")}
  function guideNumber(gn,iso,power=1){positive(power,"Potencia");if(power>1)throw new RangeError("Potencia máxima 1/1");return positive(gn,"Número guía")*Math.sqrt(positive(iso,"ISO")/100*power)}
  function flashDistance(gn,iso,power,n){return guideNumber(gn,iso,power)/positive(n,"Apertura")}
  function angleOfView(f,dimension){return 2*Math.atan(positive(dimension,"Dimensión")/(2*positive(f,"Focal")))*180/Math.PI}
  function hyperfocal(f,n,c){positive(f,"Focal");return f*f/(positive(n,"Apertura")*positive(c,"Círculo de confusión"))+f}
  function depthOfField(f,n,c,s){const h=hyperfocal(f,n,c);positive(s,"Distancia");if(s<=f)throw new RangeError("Distancia de enfoque mayor a focal");const near=s*(h-f)/(h+s-2*f);return {hyperfocal:h,near,far:s>=h?Infinity:s*(h-f)/(h-s)}}
  return {ev,ev100,exposureRatio,brightnessStops,equivalentTime,inverseSquare,ndTime,guideNumber,flashDistance,angleOfView,hyperfocal,depthOfField};
}
export const {ev,ev100,exposureRatio,brightnessStops,equivalentTime,inverseSquare,ndTime,guideNumber,flashDistance,angleOfView,hyperfocal,depthOfField}=mathFactory();
