// 오프라인 지원: 온라인이면 항상 최신 파일을 받아 쓰고(업데이트 즉시 반영),
// 오프라인이면 마지막으로 받아 둔 파일을 보여줘요.
const CACHE = 'nihongo-v3';
const ASSETS = [
  './',
  'index.html',
  'css/style.css',
  'js/data-kana.js',
  'js/data-words.js',
  'js/data-kanji.js',
  'js/data-phrases.js',
  'js/data-vocab.js',
  'js/app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }) // 브라우저 캐시를 건너뛰고 서버에 새 버전이 있는지 확인
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
