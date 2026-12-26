// sw.js — servicio mínimo del mando, para que el móvil lo pueda instalar como aplicación (lo pide Chrome) y para que abra aunque no haya red.
//
// Regla: la red va SIEMPRE primero. Cada archivo del mando se pide al servidor comprobando que no haya cambiado (sin fiarse de la copia del
// navegador) y lo que llega se guarda de repuesto. Solo si no hay conexión se sirve lo guardado. Así nunca se queda pegada una versión vieja:
// con red, lo que se ve es lo último publicado. Sin red el mando abre, pero no puede enlazar (dice "No hay internet").
// Solo toca los archivos de esta carpeta (su ámbito). Lo de fuera (PeerJS de la CDN, las miniaturas de ../flycase) pasa de largo, como si no estuviera.
// La sala (?sala=…) no se guarda: la copia de repuesto se apunta por la ruta del archivo, sin lo que va detrás de "?".
const NOMBRE = "mando-v1";

self.addEventListener("install", () => self.skipWaiting());         // la versión nueva del servicio entra en el acto, sin esperar a que se cierren las pestañas
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("mando-") && k !== NOMBRE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const p = e.request; if (p.method !== "GET") return;
  const u = new URL(p.url); if (u.origin !== self.location.origin || !u.href.startsWith(self.registration.scope)) return;
  const clave = u.origin + u.pathname;
  e.respondWith((async () => {
    try {
      const r = await fetch(u.href, { cache: "no-cache", credentials: "same-origin" });
      if (r.ok && r.type === "basic") { const copia = r.clone(); e.waitUntil(caches.open(NOMBRE).then((c) => c.put(clave, copia)).catch(() => {})); }
      return r;
    } catch (err) {
      const guardado = await caches.match(clave); if (guardado) return guardado;
      throw err;
    }
  })());
});
