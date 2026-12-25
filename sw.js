/* 電波がないときも開けるように、画面の部品だけを保存する */
var N='atsushi-30',F=['./','index.html','style.css','core.js','weather.js','study.js','gas.js','app.js','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(N).then(function(c){return c.addAll(F.map(function(f){return new Request(f,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('atsushi-')===0&&x!==N}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 /* 新旧の部品が混ざらないよう、同じ版の部品だけを使う。新しい版は、次に開いた時から */
 e.respondWith(caches.open(N).then(function(c){return c.match(q,{ignoreSearch:true}).then(function(hit){return hit||fetch(q)})}))});
