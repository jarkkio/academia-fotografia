import test from "node:test";
import assert from "node:assert/strict";
import {polar,expose} from "../src/core/photo.js";
import {position} from "../src/core/visual.js";
const settings={global:0,local:0,x:50,y:50,radius:30};
test("geometría de arrastre y límites",()=>{
  for(const angle of [-135,-45,0,90,145]){
    const p=position(angle,2.3);
    assert.deepEqual(polar(p.x,p.y),{angle,distance:2.3});
  }
  assert.equal(polar(10,0).distance,4);
  assert.equal(polar(0,.1).distance,.5);
});
test("sRGB, transparencia y original intactos",()=>{
  const pixels=Uint8ClampedArray.from({length:1024},(_,i)=>i%256);
  const result=expose(pixels,16,settings);
  assert.deepEqual(result.data,pixels);
  result.data[0]=255;
  assert.equal(pixels[0],0);
});
test("un paso en el centro, sin cambio fuera de la máscara",()=>{
  const source=new Uint8ClampedArray(36).fill(128);
  const {data}=expose(source,3,{...settings,local:1});
  assert.equal(data[16],176);
  assert.equal(data[19],128);
  assert.equal(data[0],128);
  assert.deepEqual(expose(source,3,{...settings,local:1,global:-1}).data[16],128);
});
test("recorte por píxel e imagen inválida",()=>{
  assert.equal(expose([255,255,255,255],1,{...settings,global:1}).clipped,1);
  assert.throws(()=>expose([],1,settings),RangeError);
});
