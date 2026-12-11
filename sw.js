/* Özet service worker. Two jobs, kept deliberately small:
   1. Make Özet installable and open offline-ish: the site's own files are always fetched from the network
      first (asking the server to revalidate), and the saved copy is used only when there is no connection.
      So the app can never get stuck on old code. Other sites (Supabase, the CDN, fonts) are not touched:
      edition content and sign-in always go straight to the network and are never stored here.
   2. Show the morning notification and open Özet when it is tapped. */
const CACHE = 'ozet-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      // A navigation request can't be copied with new options, so fetch its URL instead.
      const res = await fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache', credentials: 'same-origin' });
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req.mode === 'navigate' ? './' : req, copy)).catch(() => { });
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Today's Özet is ready", {
    body: d.body || 'Your briefing for today is in.',
    icon: 'icons/icon-192.png',
    tag: d.tag || 'ozet-daily',
    renotify: true,
    data: { url: d.url || './#today' }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './#today', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) {
        await w.focus();
        try { await w.navigate(target); } catch (_) { }
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
