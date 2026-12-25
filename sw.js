/* ============================================================
   여행 번역기 — Service Worker (오프라인 앱 셸 캐시)
   회화 내용(phrases.js)이나 앱 파일을 고친 뒤 배포할 때는
   아래 CACHE_VERSION을 반드시 올려 주세요.
   ============================================================ */
const CACHE_VERSION = 'v7';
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

function freshShellRequests() {
  return APP_SHELL.map((url) => new Request(url, { cache: 'reload' }));
}

function pruneOldCaches() {
  return caches.keys().then((keys) => Promise.all(
    keys
      .filter((key) => key.indexOf('travel-translator-') === 0 && key !== CACHE_NAME)
      .map((key) => caches.delete(key))
  ));
}

// 앱 셸 전체를 네트워크에서 새로 받아(캐시 건너뛰기) 모두 성공한 뒤에만 캐시를 교체한다.
// 하나라도 실패하면 기존 캐시는 그대로 남는다.
function rebuildShellCache() {
  const requests = freshShellRequests();
  return Promise.all(requests.map((req) => fetch(req).then((res) => {
    if (!res || !res.ok) {
      throw new Error('HTTP ' + (res ? res.status : 'error') + ' · ' + req.url);
    }
    return res;
  }))).then((responses) =>
    caches.open(CACHE_NAME).then((cache) =>
      cache.keys()
        .then((keys) => Promise.all(keys.map((key) => cache.delete(key))))
        .then(() => Promise.all(requests.map((req, i) => cache.put(req, responses[i]))))
        .then(() => pruneOldCaches())
        .then(() => cache.keys())
    )
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(freshShellRequests()))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    pruneOldCaches()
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
  const data = event.data;
  if (data === 'SKIP_WAITING') { self.skipWaiting(); return; }
  if (!data || data.type !== 'REBUILD_CACHE') return;

  const port = (event.ports && event.ports[0]) || null;
  const reply = (msg) => {
    if (port) port.postMessage(msg);
    else if (event.source && typeof event.source.postMessage === 'function') event.source.postMessage(msg);
  };

  event.waitUntil(
    rebuildShellCache()
      .then((keys) => {
        reply({
          type: 'REBUILD_CACHE_DONE',
          ok: true,
          version: CACHE_VERSION,
          cacheName: CACHE_NAME,
          count: keys.length,
          expected: APP_SHELL.length,
          urls: APP_SHELL.map((url) => new URL(url, self.registration.scope).href)
        });
      })
      .catch((err) => {
        reply({
          type: 'REBUILD_CACHE_DONE',
          ok: false,
          version: CACHE_VERSION,
          cacheName: CACHE_NAME,
          expected: APP_SHELL.length,
          error: String((err && err.message) || err)
        });
      })
  );
});
