const V = 'eabsen-v4';
const APP = ['./', './index.html', './manifest.json'];
const FA = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/';
const CDN = ['https://cdn.tailwindcss.com/3.4.17', FA + 'dist/face-api.js', FA + 'model/tiny_face_detector_model.json', FA + 'model/tiny_face_detector_model.bin'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(async c => {
    await c.addAll(APP);
    await Promise.allSettled(CDN.map(u => fetch(u).then(r => r.ok && c.put(u, r))));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return; // API selalu online
  const ok = u.origin === location.origin || u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'cdn.tailwindcss.com' || u.hostname === 'unpkg.com';
  if (!ok) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => hit || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    return hit || net;
  }));
});
