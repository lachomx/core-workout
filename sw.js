/* Service worker: notifications (challenge reminder at 18:00) and start without network.
   Network first, the last good copy only when the network fails, so the version.txt update check works as before.
   Loops in vid/ are left out (range requests); without network the pictures are shown. */
const CACHE = 'cw-app';
self.addEventListener('fetch', ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || u.origin !== location.origin || /\.(mp4|txt)$/.test(u.pathname)) return;
  ev.respondWith((async () => {
    const c = await caches.open(CACHE).catch(() => null), key = u.origin + u.pathname;   // one copy per file, whatever ?v= says
    try {
      const r = await fetch(ev.request);
      if (c && r.status === 200) ev.waitUntil(c.put(key, r.clone()).catch(() => { }));
      return r;
    } catch (e) {
      const old = c && await c.match(key);
      if (old) return old;
      throw e;
    }
  })());
});
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));

/* push from supabase/functions/challenge-reminder: {title, body, tag} */
self.addEventListener('push', ev => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch (e) { d = { body: ev.data && ev.data.text() }; }
  ev.waitUntil(self.registration.showNotification(d.title || 'Challenge', {
    body: d.body || '', tag: d.tag || 'cw-challenge', icon: 'icon.svg', badge: 'icon.svg'
  }));
});

self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => 'focus' in c);
    return open ? open.focus() : self.clients.openWindow('./index.html');
  }));
});
