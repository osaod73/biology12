// غيّر رقم الإصدار عند تعديل أي ملف غير biology.csv
const VERSION="bio12-v1", DATA="bio12-data", CSV="biology.csv";
const FILES=["fonts/AppArabic-400.woff", "fonts/AppLatin-400.woff", "fonts/AppLatin-700.woff", "./", "index.html", "manifest.webmanifest", "assets/bio12s.png", "assets/biocover.png", "assets/pass.png", "assets/fail.png", "assets/passlogo.png", "assets/timeless.png", "assets/click.mp3", "assets/pass.mp3", "assets/fail.mp3", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "assets/abm.png", "assets/abp.png", "assets/am.png", "assets/ap.png", "assets/bm.png", "assets/bp.png", "assets/i.png", "assets/iai.png", "assets/iaia.png", "assets/iaib.png", "assets/ibi.png", "assets/ibib.png", "assets/ii.png", "assets/om.png", "assets/op.png", "assets/q1110a.png", "assets/q1110b.png", "assets/q1110c.png", "assets/q1110d.png", "assets/q1113a.png", "assets/q1113b.png", "assets/q1113c.png", "assets/q1113d.png", "assets/q1117.png", "assets/q1117a.png", "assets/q1117b.png", "assets/q1117c.png", "assets/q1117d.png", "assets/q1127.png", "assets/q1134.png", "assets/q1137a.png", "assets/q1137b.png", "assets/q1137c.png", "assets/q1137d.png", "assets/q1138.png", "assets/q1141.png", "assets/q1171a.png", "assets/q1171b.png", "assets/q1171c.png", "assets/q1171d.png", "assets/q1175.png", "assets/q1211.png", "assets/q1216.png", "assets/q1220.png", "assets/q1222a.png", "assets/q1222b.png", "assets/q1222c.png", "assets/q1222d.png", "assets/q1229.png", "assets/q1229a.png", "assets/q1229b.png", "assets/q1229c.png", "assets/q1229d.png", "assets/q2213.png", "assets/q2214.png", "assets/q2215.png", "assets/q2221.png", "assets/q2222a.png", "assets/q2222b.png", "assets/q2222c.png", "assets/q2222d.png", "assets/q2230a.png", "assets/q2230b.png", "assets/q2230c.png", "assets/q2230d.png", "assets/q2231a.png", "assets/q2231b.png", "assets/q2231c.png", "assets/q2231d.png", "assets/q2232a.png", "assets/q2232b.png", "assets/q2232c.png", "assets/q2232d.png", "assets/q2238.png", "assets/q2242.png", "assets/q2245.png", "assets/q2250.png", "assets/q2251.png", "assets/q2257a.png", "assets/q2257b.png", "assets/q2257c.png", "assets/q2257d.png", "assets/q237.png", "assets/q3112.png", "assets/q3113.png", "assets/q3116.png", "assets/q327.png", "assets/q3320.png", "assets/q4112.png", "assets/q4122.png", "assets/q423.png"];
const fresh=url=>fetch(url,{cache:"reload"}).then(r=>{if(!r.ok)throw new Error(url);return r});
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const shell=await caches.open(VERSION);
 await Promise.all(FILES.map(async f=>shell.put(f,await fresh(f))));
 await(await caches.open(DATA)).put(CSV,await fresh(CSV));
 await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("bio12-")&&k!==VERSION&&k!==DATA)await caches.delete(k);
 await self.clients.claim()})()));
// الأسئلة: من الخادم أولاً، ومن النسخة المحفوظة عند انقطاع الاتصال أو بطئه
async function data(request){const cache=await caches.open(DATA);
 try{const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4000);
  const res=await fetch(request.url,{cache:"no-store",signal:ctl.signal}),body=await res.arrayBuffer();clearTimeout(timer);
  const head=new TextDecoder().decode(body.slice(0,200));
  if(!res.ok||!/Ch[^;,]*[;,]\s*Lrn/.test(head))throw new Error("bad data");
  const make=()=>new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8"}});
  await cache.put(CSV,make());return make()}
 catch(e){return(await cache.match(CSV))||Response.error()}}
// باقي الملفات: من النسخة المحفوظة (مع دعم طلبات الصوت المجزأة في Safari)
async function asset(request){const cache=await caches.open(VERSION);
 const hit=await cache.match(request,{ignoreSearch:true});if(!hit)return fetch(request);
 const m=/bytes=(\d+)-(\d*)/.exec(request.headers.get("range")||"");if(!m)return hit;
 const buf=await hit.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
 return new Response(buf.slice(start,end+1),{status:206,headers:{"Content-Type":hit.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${start}-${end}/${buf.byteLength}`,"Content-Length":String(end-start+1)}})}
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith("/"+CSV)){if(!url.searchParams.has("fresh"))e.respondWith(data(e.request));return}
 e.respondWith(asset(e.request))});
