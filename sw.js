/* ============================================================
   여행 번역기 — Service Worker (오프라인 앱 셸 캐시)
   회화 내용(phrases.js)이나 앱 파일을 고친 뒤 배포할 때는
   아래 CACHE_VERSION을 반드시 올려 주세요.
   ============================================================ */
const CACHE_VERSION = 'v2';
const CACHE_NAME = 'travel-translator-' + CACHE_VERSION;

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './phrases.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.indexOf('travel-translator-') === 0 && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 외부 API(MyMemory · Google 번역)는 Service Worker를 거치지 않고 바로 네트워크로 보냅니다.
  if (url.origin !== self.location.origin) return;

  // 캐시 우선(오프라인·약한 신호에서 즉시 열림) + 백그라운드에서 최신 파일로 갱신
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          })
          .catch(() => null);

        if (cached) return cached;

        return network.then((fresh) => {
          if (fresh) return fresh;
          if (req.mode === 'navigate') {
            return cache.match('./index.html').then((idx) => idx || Response.error());
          }
          return Response.error();
        });
      })
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
