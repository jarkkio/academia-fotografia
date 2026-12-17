import test from "node:test";
import assert from "node:assert/strict";
import {catalog,initialItem,modelFor} from "../src/content/gear.js";
import {equipmentSeed} from "../src/content/lessons.js";
import {fresh,validate} from "../src/core/storage.js";
import {flashDistance,angleOfView} from "../src/core/math.js";
test("inventario inicial sin A7 III ni variantes de objetivos inferidas",()=>{
 const items=equipmentSeed.map(e=>initialItem(...e));
 assert.equal(items.length,9);
 assert.ok(!items.some(e=>e.name.includes("A7")));
 assert.deepEqual(items.filter(modelFor).map(e=>e.model),["a6000","it32","x5s"]);
});
test("respaldo anterior y variantes del 50 mm",()=>{
 const old={type:"Objetivo",name:"50"};
 const equipment=[old,{...old,model:"sel50"},{...old,model:"fe50"}];
 assert.deepEqual(validate({...fresh(),equipment},[]).equipment,equipment);
});
test("un modelo desconocido o de otro tipo conserva el registro manual",()=>{
 for(const model of ["__proto__","it32","constructor",12]){
 const item={name:"Manual",type:"Objetivo"};
 assert.deepEqual(validate({...fresh(),equipment:[{...item,model}]},[]).equipment,[item]);
 }
});
test("A6000 y flash directo a ISO 100",()=>{
 assert.equal(flashDistance(catalog.it32.gn,100,.25,8),1.125);
 assert.equal(angleOfView(50,catalog.a6000.width).toFixed(1),"26.4");
 assert.equal(catalog.a6000.crop*catalog.tele.max,315);
});
