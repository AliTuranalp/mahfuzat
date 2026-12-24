/* Offline support. Updates arrive on the launch after a deploy.
   Bump VERSION whenever a file in SHELL or a data file changes. */
const VERSION = 'mahfuzat-v26';
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'logic.js',
  'lookup.js',
  'sync.js',
  'tekrar.js',
  'bilet.js',
  'app.js',
  'vecize.json',
  'uyku.json',
  'osmantaha.woff2',
  'manifest.json',
  'icon.svg',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => {
        const old = keys.filter((k) => !k.startsWith(VERSION) && k !== 'mahfuzat-metin');
        return Promise.all(old.map((k) => caches.delete(k))).then(() => old.length > 0);
      })
      .then((updated) => self.clients.claim().then(() => updated))
      // An update (not the first install): reload open pages so the new version shows now, not on the launch after.
      .then((updated) => updated && self.clients.matchAll({ type: 'window' }).then((cs) => cs.forEach((c) => {
        if (c.navigate) c.navigate(c.url).catch(() => {});
      })))
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: serve from cache, refresh in the background.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(VERSION + '-fonts').then((c) =>
        c.match(req).then((hit) => {
          const net = fetch(req).then((res) => { c.put(req, res.clone()); return res; }).catch(() => hit);
          return hit || net;
        })
      )
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // Shortcut downloads and their page go straight to the network. Safari fails a download that
  // passes through here, and the offline fallback then hands over index.html (".shortcut.html").
  if (/\.shortcut$|\/(kisayol|kestirme)\.html$/.test(url.pathname)) return;

  // Big data files and fonts change only with a new VERSION: cache first, no background refresh.
  if (/\/(data|fonts)\//.test(url.pathname) || /\.(woff2|json)$/.test(url.pathname) && !/manifest\.json$/.test(url.pathname)) {
    e.respondWith(
      caches.open(VERSION).then((c) =>
        c.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }))
      )
    );
    return;
  }

  // App files: answer instantly from cache, fetch a fresh copy in the background
  // (so a new deploy shows up on the next launch). Offline pages fall back to the shell.
  e.respondWith(
    caches.open(VERSION).then((c) =>
      c.match(req, { ignoreSearch: true }).then((hit) => {
        const net = fetch(req, { cache: 'no-cache' })
          .then((res) => { if (res.ok) c.put(req, res.clone()); return res; })
          .catch(() => hit || (req.mode === 'navigate' ? c.match('index.html') : undefined));
        return hit || net;
      })
    )
  );
});
