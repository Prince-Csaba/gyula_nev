// Service Worker for enhanced notification handling
// This handles notifications when the app is in the background

self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(self.clients.claim());
});

// Handle push notifications (for future server-sent notifications)
self.addEventListener('push', (event) => {
  console.log('Push event received:', event);
  
  let notificationData = {
    title: 'Past Compass',
    body: 'You have a new notification',
    icon: '/icon/android-icon-192x192.png',
    badge: '/icon/android-icon-96x96.png'
  };

  // If push event includes data, parse it
  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = { ...notificationData, ...data };
    } catch (error) {
      console.error('Error parsing push data:', error);
      notificationData.body = event.data.text();
    }
  }

  const options = {
    body: notificationData.body,
    icon: notificationData.icon,
    badge: notificationData.badge,
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      url: notificationData.url || '/hu/programs'
    },
    actions: [
      {
        action: 'view',
        title: 'View',
        icon: '/icon/android-icon-96x96.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/icon/android-icon-96x96.png'
      }
    ],
    requireInteraction: true
  };

  event.waitUntil(
    self.registration.showNotification(notificationData.title || 'Past Compass', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification click received:', event.action, event.notification.data);

  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/hu/programs';

  if (event.action === 'view' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          // If a window is already open, focus it
          for (const client of clientList) {
            if (client.url.includes('patara') && 'focus' in client) {
              return client.focus();
            }
          }
          // Otherwise, open a new window
          if (clients.openWindow) {
            return clients.openWindow(urlToOpen);
          }
        })
        .catch(error => {
          console.error('Error handling notification click:', error);
        })
    );
  }
  // For 'dismiss' action, we just close the notification (already done above)
});