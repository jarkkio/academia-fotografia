// Only catalog IDs are saved. Technical data and external links stay in the app.
const sony="https://www.sony.com/electronics/support/";
const godox="https://www.godox.com/product-e/iT32-X5.html";
const lens=(name,min,max,spec,url)=>({type:"Objetivo",name,min,max,spec,url});
export const catalog={
  a6000:{type:"Cámara",name:"Sony α6000 · ILCE-6000",width:23.5,crop:1.5,sync:160,spec:"Montura E · APS-C 23.5 × 15.6 mm · sincronización 1/160 s",url:sony+"e-mount-body/ilce-6000/specifications"},
  b070:lens("Tamron B070 · Sony E",17,70,"17–70 mm f/2.8 Di III-A VC RXD","https://www.tamron.com/global/consumer/lenses/b070/spec.html"),
  c016:lens("Sigma C016 · Sony E",30,30,"30 mm f/1.4 DC DN Contemporary","https://www.sigma-global.com/en/lenses/c016_30_14/"),
  sel50:lens("Sony SEL50F18",50,50,"E 50 mm f/1.8 OSS",sony+"lenses-e-mount-lenses/sel50f18/specifications"),
  fe50:lens("Sony SEL50F18F",50,50,"FE 50 mm f/1.8",sony+"e-mount-lenses-full-frame-lenses/sel50f18f/specifications"),
  tele:lens("Sony SEL55210",55,210,"E 55–210 mm f/4.5–6.3 OSS",sony+"lenses-e-mount-lenses/sel55210/specifications"),
  it32:{type:"Flash",name:"Godox iT32",gn:18,spec:"NG ≈ 18 m a ISO 100 y 1/1 · reciclaje ≈ 1.5 s a plena potencia",url:godox},
  x5s:{type:"Disparador",name:"Godox X5S",spec:"Sistema iT32 + X5S · canales 01–32",url:godox}
};
export function modelFor(item){
  return typeof item.model==="string"&&Object.hasOwn(catalog,item.model)&&catalog[item.model].type===item.type?catalog[item.model]:null;
}
export function initialItem(type,name){
  const item={type,name};
  for(const [label,id] of [["Sony A6000","a6000"],["Godox iT32","it32"],["Godox X5S","x5s"]]){
    if(name===label&&type===catalog[id].type)item.model=id;
  }
  return item;
}
