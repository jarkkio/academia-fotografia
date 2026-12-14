import {test} from 'node:test';
import * as m from '../src/core/math.js';
function verify(m){
  let count=0;
  function eq(a,b,t=1e-9){if(!Number.isFinite(a)||Math.abs(a-b)>t)throw Error("Esperado "+b+"; obtenido "+a);count++}
  function throws(fn){let ok=false;try{fn()}catch(e){ok=e instanceof RangeError}if(!ok)throw Error("Entrada inválida aceptada");count++}
  eq(m.ev(8,1/125),Math.log2(8000));eq(m.ev(4,1/16),8);eq(m.ev100(4,1/16,400),6);
  eq(m.exposureRatio(4,1/125,4,1/125),1);eq(m.exposureRatio(4,1/250,4,1/125),.5);
  eq(m.brightnessStops(4,1/125,800,4,1/125,100),3);
  eq(m.equivalentTime(4,1/125,100,8,100),4/125);
  eq(m.equivalentTime(4,1/125,100,4,400),1/500);
  eq(m.equivalentTime(4,1/125,100,4,400,"physical"),1/125);
  eq(m.equivalentTime(4,1/125,100,4*Math.sqrt(2),100),2/125);
  eq(m.inverseSquare(2),.25);eq(m.inverseSquare(4,2),.25);
  eq(m.ndTime(1/125,3),8/125);eq(m.ndTime(1,10),1024);
  eq(m.guideNumber(32,100,.25),16);eq(m.guideNumber(32,400,1),64);
  eq(m.flashDistance(32,100,.25,4),4);
  eq(m.angleOfView(50,36),39.597752709049864,1e-8);
  eq(m.hyperfocal(50,8,.03),10466.666666666666,1e-8);
  const h=m.hyperfocal(50,8,.03);const d=m.depthOfField(50,8,.03,h);
  eq(d.near,h/2,1e-8);if(d.far!==Infinity)throw Error("Hiperfocal");count++;
  const x=m.depthOfField(50,8,.03,2000);if(!(x.near<2000&&x.far>2000))throw Error("DOF");count++;
  throws(()=>m.ev(0,1));throws(()=>m.ev(4,NaN));throws(()=>m.ev100(4,1,0));throws(()=>m.inverseSquare(0));throws(()=>m.ndTime(1,-1));throws(()=>m.guideNumber(32,100,2));throws(()=>m.depthOfField(50,8,.03,50));throws(()=>m.equivalentTime(4,1,100,4,100,"other"));
  return count;
}
test('30 casos de referencia y entradas inválidas',()=>{ console.log('Comprobaciones:',verify(m)); });
