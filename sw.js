/* Keeps the app itself on the phone, so it opens without the internet.
   Our own files: the newest from the network, the saved copy when there is none.
   The Firebase libraries and the fonts never change, so the saved copy goes first. */
const C = 'money-v1';
const LIBS = /^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const FIRST = ['./', 'config.js', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'favicon-32.png'];
const KEEP = ['https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js', 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js'];
const save = (req, res) => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); } return res; };
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => Promise.allSettled([...FIRST.map(u => c.add(u)), ...KEEP.map(u => fetch(new Request(u, { mode: 'no-cors' })).then(r => c.put(u, r)))])));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin === location.origin) {
    const net = fetch(r).then(x => save(r, x));
    const wait = new Promise((_, no) => setTimeout(no, 4000));
    e.respondWith(Promise.race([net, wait]).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || net)));
  } else if (LIBS.test(r.url)) {
    e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => save(r, y))));
  }
});
