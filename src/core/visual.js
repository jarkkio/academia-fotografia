// Geometry in metres and degrees. Angles measured from frontal camera axis.
const rad=x=>x*Math.PI/180;
const valid=(v,min,max)=>{if(!Number.isFinite(v)||v<min||v>max)throw new RangeError("Parámetro fuera de rango");return v};
export const frames=[
 ["gpg","Gran plano general",0,0,360,300,"El entorno domina; la persona ocupa una pequeña parte."],
 ["pg","Plano general",60,27,240,260,"Persona completa con contexto suficiente."],
 ["pe","Plano entero",106,43,148,236,"Cabeza a pies; deja margen para no cortar extremidades."],
 ["pa","Plano americano",115,49,130,161,"Corte aproximado a mitad del muslo."],
 ["pm","Plano medio",125,47,110,121,"Desde la cintura, aproximadamente."],
 ["pmc","Plano medio corto",135,48,90,92,"Desde el pecho, aproximadamente."],
 ["pp","Primer plano",142,47,76,67,"Rostro y hombros."],
 ["ppp","Primerísimo primer plano",154,54,52,45,"Rostro dominante; corte intencional."],
 ["pd","Plano detalle",164,69,32,17,"Un detalle aislado, por ejemplo los ojos."],
 ["pc","Plano de conjunto",55,34,260,250,"Dos o más personas comparten el encuadre."]
];
export const angles=[["Normal",0,0,0,"A la altura del sujeto."],["Picado",35,0,0,"Por encima, mirando hacia abajo."],["Contrapicado",-35,0,0,"Por debajo, mirando hacia arriba."],["Cenital",90,0,0,"Perpendicular desde arriba."],["Nadir",-90,0,0,"Perpendicular desde abajo."],["Holandés",0,0,25,"Inclinación del horizonte mediante giro de cámara."],["Frontal",0,0,0,"Frente al sujeto."],["Perfil",0,90,0,"Lateral al sujeto."],["Tres cuartos",0,45,0,"Vista oblicua."],["Dorsal",0,180,0,"Desde detrás."],["Subjetivo",0,0,0,"La cámara representa la mirada de un personaje; no es un ángulo fijo."]];
export const presets=[
 ["Loop",35,25,"Sombra de nariz corta, sin unirse a la mejilla."],
 ["Rembrandt",55,35,"Busca un triángulo de luz bajo el ojo del lado en sombra."],
 ["Butterfly",0,35,"Sombra bajo la nariz, fuente frontal elevada."],
 ["Split",90,5,"División aproximada del rostro en luz y sombra."],
 ["Clamshell",0,35,"Fuente superior y reflector o relleno inferior."],
 ["Rim light",145,15,"Luz desde atrás para delinear el contorno."],
 ["45°",45,25,"Punto de partida lateral elevado."],
 ["90°",90,0,"Lateral a la altura del rostro."]
];
export function position(angle,distance){valid(angle,-180,180);valid(distance,.2,10);return {x:Math.sin(rad(angle))*distance,y:Math.cos(rad(angle))*distance}}
export function elevationHeight(distance,elevation,subjectHeight=1.6){valid(distance,.2,10);valid(elevation,-70,70);return subjectHeight+distance*Math.tan(rad(elevation))}
export function sourceAngle(size,distance){valid(size,.01,5);valid(distance,.2,10);return 2*Math.atan(size/(2*distance))*180/Math.PI}
export function aspectCrop(width,height,ratio){valid(width,1,100000);valid(height,1,100000);valid(ratio,.1,10);const w=Math.min(width,height*ratio),h=w/ratio;return {width:w,height:h,retained:w*h/(width*height)}}
