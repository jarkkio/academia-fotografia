import {modelFor} from "../content/gear.js";

const NAME="academia-fotografia",KEY="profile",VERSION=1;
export const fresh=()=>({schema:1,completed:[],attempts:{},favorites:[],notes:{},practice:[],equipment:[],last:null,theme:"auto"});
let connection;
function db(){return connection??=new Promise((resolve,reject)=>{
 if(!globalThis.indexedDB){reject(new Error("IndexedDB no disponible"));return}
 const r=indexedDB.open(NAME,VERSION);
 r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("data"))r.result.createObjectStore("data")};
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error("Base de datos bloqueada"));
})}
export async function load(){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction("data","readonly");const r=tx.objectStore("data").get(KEY);r.onsuccess=()=>resolve(r.result??fresh());r.onerror=()=>reject(r.error)})}
export async function save(data){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction("data","readwrite");tx.objectStore("data").put(data,KEY);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??new Error("Guardado cancelado"))})}
export function validate(data,known){
 if(!data||data.schema!==1||typeof data!=="object")throw new Error("Respaldo incompatible");
 const out=fresh(), safe=(s,max=4000)=>typeof s==="string"&&s.length<=max, ids=(a)=>{if(!Array.isArray(a)||a.length>10000)throw new Error("Lista inválida");return [...new Set(a.filter(v=>typeof v==="string"&&known.includes(v)))]};
 for(const k of ["completed","favorites","practice"])out[k]=ids(data[k]);
 if(!data.notes||typeof data.notes!=="object"||Array.isArray(data.notes))throw new Error("Notas inválidas");
 for(const id of known)if(Object.hasOwn(data.notes,id)){if(!safe(data.notes[id]))throw new Error("Nota inválida");out.notes[id]=data.notes[id]}
 if(!data.attempts||typeof data.attempts!=="object"||Array.isArray(data.attempts))throw new Error("Evaluaciones inválidas");
 for(const id of known)if(Object.hasOwn(data.attempts,id)){const a=data.attempts[id];if(!a||!Number.isSafeInteger(a.count)||a.count<0||!Number.isFinite(a.best)||a.best<0||a.best>100)throw new Error("Resultado inválido");out.attempts[id]={count:a.count,best:a.best}}
 if(!Array.isArray(data.equipment)||data.equipment.length>200)throw new Error("Equipo inválido");
 for(const item of data.equipment){if(!item||!safe(item.name,150)||!safe(item.type,60)||!item.name.trim()||!item.type.trim())throw new Error("Equipo inválido");out.equipment.push({name:item.name,type:item.type,...(modelFor(item)?{model:item.model}:{})})}
 out.last=known.includes(data.last)?data.last:null;out.theme=["auto","light","dark"].includes(data.theme)?data.theme:"auto";
 return out;
}
