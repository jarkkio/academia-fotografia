import test from "node:test";import assert from "node:assert/strict";
import {flashBalance,requiredFlashPower,stopFactor} from "../src/core/flash.js";
const b={n:4,t:.008,iso:100,power:.25,distance:2};
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+" != "+b);
test("referencia y suma lineal",()=>{const r=flashBalance(b);eq(r.ambient,1);eq(r.flash,1);eq(r.total,2);eq(r.flashShare,.5);eq(r.nominalStops,0)});
test("tiempo afecta ambiente",()=>{const r=flashBalance({...b,t:.016});eq(r.ambient,2);eq(r.flash,1)});
test("ISO afecta respuesta, no fotones",()=>{const r=flashBalance({...b,iso:400});eq(r.total,2);eq(r.nominal,8);eq(r.nominalStops,2)});
test("distancia y potencia",()=>{eq(flashBalance({...b,distance:4,power:.125}).flash,.125)});
test("apertura afecta ambas fuentes",()=>{const r=flashBalance({...b,n:8});eq(r.ambient,.25);eq(r.flash,.25)});
test("límite de sincronía y entradas",()=>{eq(flashBalance({...b,t:.001,power:0}).flash,0);assert.throws(()=>flashBalance({...b,t:.001}),RangeError);assert.throws(()=>flashBalance({...b,power:2}),RangeError)});
test("potencia requerida, incluso superior a 1/1",()=>{eq(requiredFlashPower(32,100,4,4),.25);eq(requiredFlashPower(32,100,8,8),4);eq(requiredFlashPower(32,400,4,4),.0625)});
test("tercios y medios de stop",()=>{eq(stopFactor(1/3)**3,2);eq(stopFactor(.5),Math.SQRT2);eq(stopFactor(-2),.25);assert.throws(()=>stopFactor(Infinity),RangeError)});

import {lessons,sources,routes} from "../src/content/lessons.js";
import {labIds} from "../src/ui/labs.js";
test("integridad del temario: identificadores, niveles, referencias, enlaces y evaluaciones",()=>{assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);for(const l of lessons){assert.ok(routes.some(r=>r.id===l.level),l.id);assert.ok(labIds.includes(l.lab),l.id);assert.ok(l.refs.length);for(const r of l.refs)assert.ok(sources[r],l.id+":"+r);for(const q of l.quiz)assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.a.length&&q.why)}});

import {tasks,evaluate} from "../src/core/practice.js";
for(const [i,solution] of [1/8,1,250,.5].entries()){
  test("reto de flash "+(i+1),()=>{
    const task=tasks[i],r=evaluate(task,solution);
    assert.equal(evaluate(task,task.initial).ok,false);
    assert.equal(r.ok,true);
    eq(r.ambient,task.target[0]);eq(r.flash,task.target[1]);
    eq(r.share,r.flash/(r.flash+r.ambient));
  });
}
test("sincronización y pérdida del modificador",()=>{
  assert.equal(evaluate(tasks[2],500).sync,false);
  eq(evaluate(tasks[3],.25).flash,.5);
  assert.throws(()=>evaluate(tasks[0],NaN),RangeError);
});
