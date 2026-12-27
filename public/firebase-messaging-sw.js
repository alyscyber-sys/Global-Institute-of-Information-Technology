/* GIIT Firebase Cloud Messaging service worker.
 * Firebase's public web configuration is passed on the registration URL;
 * no private service-account credentials are ever placed in this file.
 */
importScripts('https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js')

const config = Object.fromEntries(new URL(self.location.href).searchParams.entries())
firebase.initializeApp(config)
const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {}
  const title = data.title || 'GIIT notification'
  const options = {
    body: data.body || 'You have a new update in your GIIT portal.',
    icon: '/giit-app-icon.svg',
    badge: '/giit-favicon.svg',
    tag: data.notificationId || 'giit-notification',
    renotify: false,
    data: { url: data.url || '/' }
  }
  self.registration.showNotification(title, options)
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.navigate(target)
        return client.focus()
      }
    }
    return self.clients.openWindow(target)
  })())
})
