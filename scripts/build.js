
import {cpSync,rmSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {deflateSync} from "node:zlib";
import {execFileSync} from "node:child_process";
execFileSync(process.execPath,["--test","tests/math.test.js"],{stdio:"inherit"});
rmSync("dist",{recursive:true,force:true});mkdirSync("dist");cpSync("src","dist",{recursive:true});
const dev=process.env.CF_PAGES_BRANCH==="dev"||process.env.CF_PAGES_BRANCH===undefined;
const manifest=JSON.parse(readFileSync("dist/manifest.webmanifest","utf8"));if(dev){manifest.name+=" DEV";manifest.short_name+=" DEV"}writeFileSync("dist/manifest.webmanifest",JSON.stringify(manifest));
function crc(buf){let n=0xffffffff;for(const b of buf){n^=b;for(let k=0;k<8;k++)n=(n>>>1)^((n&1)?0xedb88320:0)}return(n^0xffffffff)>>>0}
function chunk(type,data){const name=Buffer.from(type),size=Buffer.alloc(4),c=Buffer.alloc(4);size.writeUInt32BE(data.length);c.writeUInt32BE(crc(Buffer.concat([name,data])));return Buffer.concat([size,name,data,c])}
function icon(size){const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;const raw=Buffer.alloc((size*3+1)*size);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(x+.5)/size-.5,dy=(y+.5)/size-.5,r=Math.hypot(dx,dy);const ring=Math.abs(r-.30)<.018||Math.abs(r-.13)<.014;const theta=Math.atan2(dy,dx);const blade=r>.135&&r<.30&&Math.abs(Math.sin(3*(theta-r*5)))<.10;const i=y*(size*3+1)+1+x*3;const c=ring||blade?[191,234,217]:[21,60,51];raw.set(c,i)}return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",header),chunk("IDAT",deflateSync(raw)),chunk("IEND",Buffer.alloc(0))])}
for(const n of [180,192,512])writeFileSync("dist/icon-"+n+".png",icon(n));
function walk(d,p=""){return readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(d,e.name),p+e.name+"/"):[p+e.name])}
const list=walk("dist").filter(p=>!p.startsWith("_")).sort();
const hash=createHash("sha256");for(const p of list)hash.update(p).update(readFileSync(join("dist",p)));
const version="academy-"+hash.digest("hex").slice(0,16),urls=list.map(p=>"/"+p);
const sw="const CACHE="+JSON.stringify(version)+"; const ASSETS="+JSON.stringify(urls)+";\n"+
"self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));\n"+
"self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('academy-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));\n"+
"self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match('/index.html')).then(v=>v||fetch(r)));return}if(ASSETS.includes(u.pathname))e.respondWith(caches.open(CACHE).then(c=>c.match(u.pathname)).then(v=>v||fetch(r)));});\n";
writeFileSync("dist/sw.js",sw);console.log("Build",version,urls.length,"recursos");
