/* Service worker: only for notifications (challenge reminder at 18:00). No fetch handler, so caching and the
   version.txt update check in index.html work exactly as before. */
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
