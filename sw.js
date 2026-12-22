/* Service worker: app jalan offline. Naikkan VERSION kalau mau paksa update cache. */
var VERSION='catetcoy-v7';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./fonts/plus-jakarta-sans-latin-wght-normal.woff2'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==VERSION}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
/* Cache dulu biar instan dan offline, lalu diam-diam ambil versi terbaru untuk buka berikutnya. */
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  var ok=url.origin===location.origin||url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com';
  if(!ok)return;
  e.respondWith(caches.open(VERSION).then(function(c){
    return c.match(req,{ignoreSearch:true}).then(function(hit){
      var net=fetch(req).then(function(res){
        if(res&&(res.ok||res.type==='opaque'))c.put(req,res.clone());
        return res;
      }).catch(function(){return hit||(req.mode==='navigate'?c.match('./index.html'):undefined)});
      return hit||net;
    });
  }));
});
