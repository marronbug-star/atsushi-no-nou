/* 電波がないときも開けるように、画面の部品だけを保存する */
var N='atsushi-1',F=['./','index.html','style.css','core.js','app.js','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(N).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('atsushi-')===0&&x!==N}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 e.respondWith(caches.open(N).then(function(c){
  var net=fetch(q).then(function(r){if(r.ok)c.put(q,r.clone());return r});
  return c.match(q,{ignoreSearch:true}).then(function(hit){if(!hit)return net;
   return Promise.race([net.catch(function(){return hit}),new Promise(function(ok){setTimeout(function(){ok(hit)},2500)})])})}))});
