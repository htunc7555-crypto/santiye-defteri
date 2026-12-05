var C='sd-v2';
var ASSETS=['./','index.html','firebase-config.js','manifest.webmanifest','icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.hostname.indexOf('firestore.googleapis.com')>=0||u.hostname.indexOf('identitytoolkit')>=0||u.hostname.indexOf('securetoken')>=0)return;
  function net(){return fetch(r).then(function(res){
    if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}
    return res;
  })}
  function fallback(){return caches.match(r).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):Response.error())})}
  // Sürümü adresinde yazan Firebase dosyaları ve yazı tipleri: önce telefondaki kopya
  if(u.hostname==='www.gstatic.com'||u.hostname==='fonts.gstatic.com'||u.hostname==='fonts.googleapis.com'){
    e.respondWith(caches.match(r).then(function(m){return m||net()}));return;
  }
  // Uygulama dosyaları: internet 2,5 saniyede cevap vermezse telefondaki kopya açılır
  var n=net();e.waitUntil(n.catch(function(){}));
  e.respondWith(new Promise(function(ok){
    var t=setTimeout(function(){caches.match(r).then(function(m){if(m)ok(m)})},2500);
    n.then(function(res){clearTimeout(t);ok(res)},function(){clearTimeout(t);ok(fallback())});
  }));
});
