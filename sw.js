const C='bento-v14',FONT='bento-font';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','firebase-config.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==FONT&&x.startsWith('bento-')).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.pathname.includes('/__/'))return;
  // 手寫字型：下載過就存起來，下次不用再等，沒網路也有
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONT).then(c=>c.match(r.url).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r.url,res.clone());return res}))));return}
  if(u.origin!==location.origin)return;
  const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
  const old=()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):undefined));
  // 網路太慢（超過 3 秒）就先用手機裡存的版本
  e.respondWith(new Promise(ok=>{let done=false;const fin=x=>{if(!done&&x){done=true;ok(x)}};
    const t=setTimeout(()=>old().then(fin),3000);
    net.then(x=>{clearTimeout(t);fin(x)}).catch(()=>{clearTimeout(t);old().then(m=>fin(m||Response.error()))})}));
});
