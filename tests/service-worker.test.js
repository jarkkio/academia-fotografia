import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {makeWorker} from '../scripts/service-worker.js';

function fixture(){
 const handlers={},entries=new Map(),requests=[],deleted=[];
 let offline=false,redirected=false,skipped=false,claimed=false;
 const cache={put:async(k,v)=>entries.set(k,v),match:async k=>entries.get(k)};
 const self={location:{origin:'https://example.pages.dev'},addEventListener:(k,v)=>handlers[k]=v,skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}}};
 const caches={open:async()=>cache,keys:async()=>['academy-old','academy-new','unrelated'],delete:async k=>deleted.push(k)};
 async function fetch(r){requests.push(r);if(offline)throw Error('Offline');const res=new Response('app',{headers:{'content-type':'text/html'}});if(redirected)Object.defineProperty(res,'redirected',{value:true});return res}
 runInNewContext(makeWorker('academy-new',['/','/app.js']),{self,caches,fetch,Request,Response,URL,Error});
 const lifecycle=k=>{let p;handlers[k]({waitUntil:v=>p=v});return p};
 const nav=()=>{let p;handlers.fetch({request:{method:'GET',url:'https://example.pages.dev/',mode:'navigate'},respondWith:v=>p=v});return p};
 return {entries,requests,deleted,lifecycle,nav,setOffline:()=>offline=true,setRedirected:()=>redirected=true,skipped:()=>skipped,claimed:()=>claimed}
}
test('precache canonical root, never index.html; rejects redirects at fetch',async()=>{const f=fixture();await f.lifecycle('install');assert.deepEqual([...f.entries.keys()],['/','/app.js']);assert.equal(f.requests[0].url,'https://example.pages.dev/');assert.equal(f.requests[0].redirect,'error');assert.ok(f.skipped())});
test('offline navigation returns canonical cached shell',async()=>{const f=fixture();await f.lifecycle('install');f.setOffline();const r=await f.nav();assert.equal(r.redirected,false);assert.equal(await r.text(),'app')});
test('redirected response cannot enter cache',async()=>{const f=fixture();f.setRedirected();await assert.rejects(f.lifecycle('install'),/Invalid asset/);assert.equal(f.entries.size,0)});
test('redirected legacy cache entry never returned to Safari',async()=>{const f=fixture();const r=new Response('legacy');Object.defineProperty(r,'redirected',{value:true});f.entries.set('/',r);f.setOffline();const out=await f.nav();assert.equal(out.status,503);assert.equal(out.redirected,false)});
test('activation removes only old academy caches',async()=>{const f=fixture();await f.lifecycle('activate');assert.deepEqual(f.deleted,['academy-old']);assert.ok(f.claimed())});
