import {polar} from "../core/photo.js";

// Capture on the persistent wrapper because each redraw replaces the SVG.
export function enableDrag(out,field,draw){
  const controls={
    Cámara:["camera"],Principal:["key","distance"],Reflector:["fillAngle","fillD"],
    Relleno:["fillAngle","fillD"],Contraluz:["rimAngle","rimD"],Modelo:["face"]
  };
  let active;
  out.onpointerdown=e=>{
    const node=e.target.closest("[data-light]");
    if(!node||active||e.button!==0)return;
    e.preventDefault();
    active={id:e.pointerId,fields:controls[node.dataset.light]};
    out.setPointerCapture(e.pointerId);
  };
  out.onpointermove=e=>{
    if(active?.id!==e.pointerId)return;
    const svg=out.querySelector("svg");
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const x=(point.x-180)/32,y=(point.y-180)/32;
    if(Math.hypot(x,y)<.15)return;
    const {angle,distance}=polar(x,y);
    const [direction,range]=active.fields;
    field(direction).value=angle;
    if(range)field(range).value=distance;
    draw();
  };
  out.onlostpointercapture=out.onpointercancel=out.onpointerup=e=>{
    if(active?.id===e.pointerId)active=null;
  };
}
