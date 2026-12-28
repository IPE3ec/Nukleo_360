const CACHE_NAME = "ipe3-alma-shell-v109";
const LEGACY_CACHE_NAME = "ipe3-v3.0.0";
const APP_SHELL = [
  "./",
  "./index.html",
  "./LEEME_PRIMERO.md",
  "./README.md",
  "./login.html",
  "./styles.css?v=85",
  "./app.js?v=91",
  "./favicon.ico?v=13",
  "./assets/nucleo360-192.png?v=10",
  "./assets/nucleo360-512.png?v=10",
  "./assets/nucleo360-favicon.png?v=11",
  "./assets/nucleo360-logo.svg?v=12",
  "./config.js?v=43",
  "./manifest.webmanifest?v=2",
];
const SHELL_URLS = new Set(APP_SHELL.map((path) => new URL(path, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
      .catch((error) => {
        console.error("NUKLEO 360: no se pudo guardar la aplicación para uso sin conexión.", error);
        throw error;
      })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => (key.startsWith("ipe3-alma-shell-") && key !== CACHE_NAME) || key === LEGACY_CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") return;
  if (!SHELL_URLS.has(event.request.url)) return;
  event.respondWith((async () => {
    try {
      const request = new Request(event.request, { cache: "reload" });
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(event.request, { cacheName: CACHE_NAME });
      if (cached) return cached;
      throw error;
    }
  })());
});

self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    try {
      const payload = event.data ? event.data.json() : {};
      const title = payload.notification?.title || "Notificación de NUKLEO 360";
      const body = payload.notification?.body || payload.data?.message || "Tienes una actualización.";
      const url = payload.data?.url || new URL("./", self.registration.scope).href;
      await self.registration.showNotification(title, {
        body,
        icon: "./assets/nucleo360-192.png?v=10",
        badge: "./assets/nucleo360-192.png?v=10",
        silent: false,
        vibrate: [180, 90, 180],
        requireInteraction: true,
        data: { url },
      });
    } catch (error) {
      console.error("NUKLEO 360: no se pudo mostrar la notificación push.", error);
      throw error;
    }
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const scopeUrl = new URL(self.registration.scope);
    const targetUrl = new URL(event.notification.data?.url || "./", scopeUrl);
    if (targetUrl.origin !== scopeUrl.origin || !targetUrl.pathname.startsWith(scopeUrl.pathname)) {
      throw new Error("El destino de la notificación está fuera del sitio NUKLEO 360.");
    }
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clients) {
      const clientUrl = new URL(client.url);
      if (clientUrl.origin !== scopeUrl.origin || !clientUrl.pathname.startsWith(scopeUrl.pathname)) continue;
      const navigatedClient = await client.navigate(targetUrl.href);
      if (navigatedClient) {
        await navigatedClient.focus();
        return;
      }
    }
    await self.clients.openWindow(targetUrl.href);
  })().catch((error) => {
    console.error("NUKLEO 360: no se pudo abrir la sección desde la notificación.", error);
    throw error;
  }));
});
