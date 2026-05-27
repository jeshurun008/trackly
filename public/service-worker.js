self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {
    title: 'Trackly',
    body: 'You have a new notification.',
  };

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/trackly-logo.svg',
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});