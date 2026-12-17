import test from "node:test";
import assert from "node:assert/strict";
import {capture,develop} from "../src/core/studio.js";
const ref={n:4,t:1/125,power:0,distance:2,iso:100};
test("giro y reciprocidad",()=>{
  const fast=capture({...ref,n:2,t:1/500});
  assert.equal(fast.sweep,.72);
  assert.equal(fast.ambient,capture(ref).ambient);
});
test("ISO no modifica la luz",()=>{
  const high=capture({...ref,iso:800});
  assert.equal(high.total,1);
  assert.equal(high.gain,8);
});
test("destello y sincronización",()=>{
  const s={...ref,power:.25};
  assert.equal(capture(s).flashShare,.5);
  assert.equal(capture({...s,distance:4}).flash,.25);
  assert.throws(()=>capture({...s,t:.001}),RangeError);
});
test("histograma incluye los extremos y conserva píxeles",()=>{
  const pixels=new Float32Array([0,0,0,0,.4,0,0,0,2,0,0,0]);
  const bins=develop(pixels,1);
  assert.equal(bins[0],1);
  assert.equal(bins[255],1);
  assert.equal(bins[pixels[4]],1);
  assert.equal(bins.reduce((a,b)=>a+b),3);
});
