// Shows a notification the game's server sent, and opens the game when it is tapped. It keeps no copy of the game.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'BioVibe', { body: d.body || 'Something is waiting for you.', icon: '/icon.png', badge: '/icon.png', tag: 'biovibe-' + (d.kind || 'job'), data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = e.notification.data?.url || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => { const open = all.find(c => new URL(c.url).origin === self.location.origin); return open ? open.focus().then(c => c.postMessage({ push: 1 })) : self.clients.openWindow(url); }));
});
