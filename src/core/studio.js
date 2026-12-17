import {flashBalance} from "./flash.js";

// One rotation per second. Uniform ambient light and instantaneous first-curtain pulse.
export function capture(settings){
  const light=flashBalance(settings);
  return {...light, sweep:360*settings.t, gain:settings.iso/100};
}

// Synthetic linear signal with a repeatable grain pattern. Display encoding only.
export function develop(data, gain){
  const bins=new Uint32Array(256);
  let seed=42;
  for(let i=0;i<data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const signal=data[i];
    const grain=(seed/4294967296-.5)*Math.sqrt(signal)*.07;
    const value=Math.round(255*Math.min(1,Math.max(0,(signal+grain)*gain))**(1/2.2));
    bins[value]++;
    data[i]=data[i+1]=data[i+2]=value;
    data[i+3]=255;
  }
  return bins;
}
