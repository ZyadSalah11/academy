// Service worker بسيط لأكاديمية أبو أنس: يخزّن هيكل الموقع ليعمل كتطبيق،
// والدروس الصوتية والكتب تُجلب من الشبكة دائمًا حتى لا تمتلئ ذاكرة الهاتف.
const CACHE = "abu-anas-v25";
const CORE = [
  "./",
  "./index.html",
  "./lessons.json",
  "./manifest.webmanifest",
  "./icons/logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // ملفات الدروس الكبيرة: من الشبكة مباشرة
  if (/\.(m4a|mp3|mp4|pdf)$/i.test(url.pathname)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
