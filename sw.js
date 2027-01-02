const V='five-v3';
const CORE=['./','index.html','manifest.webmanifest','jspdf.umd.min.js','qrcode.min.js','guide.html','version.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname==='api.open-meteo.com')return;
  const gf=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname),font=gf||u.pathname.endsWith('.woff2');
  if(u.origin!==location.origin&&!gf)return;
  // 앱 파일: 네트워크 먼저(최신), 안 되면 캐시. 글꼴: 캐시 먼저.
  if(font){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res})));return}
  // 늘 서버에 새 버전이 있는지 확인(브라우저 임시 저장본을 그대로 쓰지 않음)
  e.respondWith(fetch(new Request(u.href,{cache:'no-cache',credentials:'same-origin'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
