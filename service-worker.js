/* Quản Lý Tiền Trọ — service worker
   App shell là 1 file HTML tự chứa (không có script/CSS ngoài), nên chỉ cần cache
   đúng vài file tĩnh này là app chạy được hoàn toàn offline sau lần mở đầu tiên.
   Dữ liệu người dùng KHÔNG đi qua service worker này — vẫn lưu ở localStorage /
   file liên kết OneDrive như bình thường. */
var CACHE_NAME = "trotien-cache-v2";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){ return cache.addAll(ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k!==CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

// Cache-first, falling back to network, then updating the cache in the background.
self.addEventListener("fetch", function(event){
  if(event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function(cached){
      var networkFetch = fetch(event.request).then(function(res){
        if(res && res.status===200){
          var resClone = res.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, resClone); });
        }
        return res;
      }).catch(function(){ return cached; });
      return cached || networkFetch;
    })
  );
});
