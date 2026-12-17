// Inverse of position() for a plan view with the camera axis pointing down.
export function polar(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))throw RangeError("Posición inválida");
  return {angle:Math.round(Math.atan2(x,y)*36/Math.PI)*5,
    distance:Math.min(4,Math.max(.5,Math.round(Math.hypot(x,y)*10)/10))};
}

const linear=Array.from({length:256},(_,i)=>{
  const c=i/255;
  return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
});
const encode=x=>255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);

// A smooth radial adjustment in stops, applied to a fresh copy on each edit.
export function expose(source,width,{global,local,x,y,radius}){
  if(!Number.isInteger(width)||width<1||!source.length||source.length%(4*width)||
    ![global,local,x,y,radius].every(Number.isFinite)||radius<=0)throw RangeError("Ajustes inválidos");
  const data=new Uint8ClampedArray(source);
  const height=data.length/(4*width),r=radius*Math.min(width,height)/100;
  let clipped=0;
  for(let j=0;j<height;j++){
    const dy=(j+.5-height*y/100)/r;
    for(let i=0;i<width;i++){
      const dx=(i+.5-width*x/100)/r;
      const weight=Math.max(0,1-dx*dx-dy*dy)**2;
      const gain=2**(global+local*weight);
      const k=4*(i+j*width);
      let over=false;
      for(let c=k;c<k+3;c++){
        const value=linear[source[c]]*gain;
        if(value>1)over=true;
        data[c]=encode(value);
      }
      if(over&&data[k+3])clipped++;
    }
  }
  return {data,clipped};
}
