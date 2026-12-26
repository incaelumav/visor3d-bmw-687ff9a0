// mando.js — el mando del visor 3D, para el móvil. Lo abre el teléfono al leer el QR que enseña el visor (botón "Móvil").
// Toda la pantalla es el mando: un dedo en la mitad izquierda desplaza la vista de la pantalla grande y en la derecha la gira (los dos a la vez valen;
// dos dedos juntos acercan). En una esquina va la bola de vista, pequeña y movible; abajo, el plano en pequeño: al tocarlo se agranda y entonces se trabaja
// dentro de él (un dedo mueve las figuras, el punto naranja las gira, dos dedos desplazan y acercan el plano). Los botones de las esquinas ("+" y menú)
// se mantienen pulsados y abren una bandeja de casillas con submenús: añadir figuras, vistas, medidas, malla, maniobras, aparcamientos, deshacer...
// En el centro, entre las dos mitades, la franja de acercar y alejar (como la rueda del ratón). Arriba, el botón de pantalla completa.
// La página se puede instalar como aplicación (manifest.webmanifest + sw.js); abierta desde su icono no trae código: se escribe o se pega, y se recuerda el último.
// El mando no guarda nada suyo: pide cosas al visor y dibuja lo que el visor le cuenta. Los mensajes están descritos en enlace_visor.js.
import { abreCanal, limpiaSala, salaBonita, VERSION } from "./canal.js";

const P = new URLSearchParams(location.search), sala = limpiaSala(P.get("sala") || new URLSearchParams(location.hash.slice(1)).get("sala")), via = P.get("via") === "bc" ? "bc" : "peer";
const $ = (id) => document.getElementById(id), entre = (x, a, b) => Math.max(a, Math.min(b, x));
const el = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...hijos); return e; };
const dpr = Math.min(2, window.devicePixelRatio || 1);

// ---------- Hojas (suben desde abajo): las usan el mando y la pantalla del código ----------
const hoja = $("hoja"), cuerpo = $("hojaCuerpo"), chips = $("hojaChips"); let hojaViva = "";
const cierraHoja = () => { hoja.hidden = true; hojaViva = ""; };
const montaHoja = (cual, titulo) => { const y = hojaViva === cual ? cuerpo.scrollTop : 0; hojaViva = cual; $("hojaTitulo").textContent = titulo; cuerpo.textContent = ""; chips.textContent = ""; chips.hidden = true; hoja.hidden = false; return y; };
hoja.addEventListener("click", (e) => { if (e.target === hoja) cierraHoja(); }); $("hojaCierra").addEventListener("click", cierraHoja);
const pulsa = (texto, alPulsar, puesto, menor) => { const b = el("button", { type: "button" }, texto); if (menor) b.append(el("small", { textContent: menor })); if (puesto != null) b.setAttribute("aria-pressed", String(!!puesto)); b.addEventListener("click", alPulsar); return b; };

// ---------- La última pantalla con la que se enlazó (para no tener que volver a escribir el código) ----------
const GUARDA = "mando.sala";
const ultimaSala = () => { try { const q = JSON.parse(localStorage.getItem(GUARDA) || "null"), s = q && limpiaSala(q.s); if (s && s.length >= 8) return { sala: s, via: q.via === "bc" ? "bc" : "" }; } catch (err) { /* sin almacén */ } return null; };
const guardaSala = () => { try { localStorage.setItem(GUARDA, JSON.stringify({ s: sala, via: via === "bc" ? "bc" : "", t: Date.now() })); } catch (err) { /* no se guarda */ } };
// Lo que se escribe o se pega puede ser el código (con o sin guiones) o el enlace entero del QR (…/mando.html?sala=…): de los dos se saca la sala.
function salaDe(texto) {
  const t = String(texto || "").trim(), m = t.match(/[?&#]sala=([^&#\s]+)/i);
  if (m) { let s = m[1]; try { s = decodeURIComponent(s); } catch (err) { /* se queda como viene */ } return { sala: limpiaSala(s), via: /[?&]via=bc\b/i.test(t) ? "bc" : "" }; }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t) || /[/?=]/.test(t)) return { sala: "", via: "" };      // una dirección sin sala no vale
  return { sala: limpiaSala(t), via: "" };
}

// ---------- Pantalla completa y aplicación ----------
// Android (Chrome): el botón de arriba pone la página a pantalla completa, y además se puede instalar como aplicación.
// iPhone: Safari no deja poner una página a pantalla completa; allí el botón explica cómo añadirla a la pantalla de inicio (así se abre sin barras).
const raiz = document.documentElement, pideFS = raiz.requestFullscreen || raiz.webkitRequestFullscreen, saleFS = document.exitFullscreen || document.webkitExitFullscreen;
const puedeFS = !!pideFS && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true) !== false;
const enFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const comoApp = () => matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;      // abierta desde su icono
const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const ICO_FS = ['<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>'];      // entrar y salir
const bPantalla = $("bPantalla"); let instala = null;                // "instala": el ofrecimiento de instalar que da Chrome cuando la página cumple
function pintaPantalla() {
  const llena = enFS(), sinBarras = matchMedia("(display-mode: fullscreen)").matches;
  bPantalla.hidden = puedeFS ? sinBarras && !llena : !(esIOS && !comoApp());
  bPantalla.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICO_FS[llena ? 1 : 0] + "</svg>";
  bPantalla.setAttribute("aria-pressed", String(llena)); bPantalla.title = llena ? "Salir de pantalla completa" : puedeFS ? "Pantalla completa" : "Cómo verlo a pantalla completa"; bPantalla.setAttribute("aria-label", bPantalla.title);
  $("bApp").hidden = comoApp();
}
async function cambiaPantalla() {
  if (!puedeFS) { abreApp(); return; }
  try { if (enFS()) await saleFS.call(document); else await pideFS.call(raiz, { navigationUI: "hide" }); } catch (err) { abreApp(); }      // si el navegador no deja, se explica la otra manera
}
function abreApp() {
  montaHoja("app", "Pantalla completa y aplicación"); const p = (t) => el("p", { textContent: t });
  if (comoApp()) cuerpo.append(p("El mando ya está abierto como aplicación."));
  else if (esIOS) cuerpo.append(p("En iPhone, Safari no deja poner una página a pantalla completa. Para verlo sin barras, añade el mando a la pantalla de inicio:"),
    el("p", {}, "1. Pulsa ", el("b", { textContent: "Compartir" }), " (el cuadrado con la flecha hacia arriba)."), el("p", {}, "2. Elige ", el("b", { textContent: "Añadir a pantalla de inicio" }), "."),
    p("3. Abre el mando desde ese icono y escribe o pega el código de la pantalla (se recuerda el último)."));
  else {
    if (puedeFS) cuerpo.append(el("p", {}, "El botón de arriba a la derecha pone el mando a ", el("b", { textContent: "pantalla completa" }), " (y lo quita)."));
    cuerpo.append(instala ? p("También se puede instalar como aplicación: se abre desde su icono, sin la barra del navegador y tumbada.")
      : el("p", {}, "Para instalarlo como aplicación, abre el menú del navegador (⋮) y elige ", el("b", { textContent: "Instalar aplicación" }), " o ", el("b", { textContent: "Añadir a pantalla de inicio" }), "."));
  }
  const fila = el("div", { className: "fila" });
  if (puedeFS && !comoApp()) fila.append(pulsa(enFS() ? "Salir de pantalla completa" : "Pantalla completa", () => { cierraHoja(); cambiaPantalla(); }));
  if (instala) fila.append(pulsa("Instalar aplicación", async () => { const q = instala; instala = null; cierraHoja(); try { await q.prompt(); } catch (err) { /* ya usado */ } pintaPantalla(); }));
  if (fila.children.length) cuerpo.append(fila);
}
bPantalla.addEventListener("click", cambiaPantalla); $("bApp").addEventListener("click", abreApp);
for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, pintaPantalla);
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instala = e; if (hojaViva === "app") abreApp(); });
window.addEventListener("appinstalled", () => { instala = null; pintaPantalla(); if (hojaViva === "app") cierraHoja(); });
pintaPantalla();
// Servicio mínimo para poder instalarla (sw.js): pide siempre a la red y solo tira de lo guardado si no hay conexión, así no se queda pegada una versión vieja.
if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch((err) => console.warn("Mando: sin servicio de aplicación", err));

// Si algo del mando falla, se dice en pantalla (en un móvil no hay consola donde mirarlo): así se puede contar qué pone.
{ let caja = null, n = 0; const di = (tx) => { if (++n > 3) return; if (!caja) { caja = document.createElement("div"); caja.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:99;padding:8px 10px;border-radius:10px;background:rgba(120,20,20,.94);color:#fff;font:12px/1.35 system-ui,sans-serif;white-space:pre-wrap"; caja.addEventListener("click", () => { caja.remove(); caja = null; }); document.body.appendChild(caja); } caja.textContent = (caja.textContent ? caja.textContent + "\n" : "Fallo del mando (toca para quitarlo):\n") + tx; };
  window.addEventListener("error", (e) => di(String(e.message || e.error || "error") + (e.lineno ? " · línea " + e.lineno + ":" + e.colno : "")));
  window.addEventListener("unhandledrejection", (e) => di(String((e.reason && e.reason.message) || e.reason || "promesa rechazada"))); }

if (sala.length < 8) pideCodigo(); else inicia();

// Sin código en la dirección (la aplicación abierta desde su icono, o la página abierta a mano): se escribe o se pega, o se vuelve a la última pantalla.
function pideCodigo() {
  document.body.classList.add("sinSala"); $("entrada").hidden = false; $("aviso").hidden = true;
  const campo = $("codigo"), pista = $("entradaPista"), ult = ultimaSala();
  const va = (s, v) => { location.search = "?sala=" + s + (v === "bc" ? "&via=bc" : ""); };
  const entra = () => {
    const q = salaDe(campo.value);
    if (q.sala.length < 8) { pista.textContent = campo.value.trim() ? "Ese código no vale: son 12 letras y cifras (o el enlace entero, con «sala=»)." : "Escribe o pega el código."; campo.focus(); return; }
    va(q.sala, q.via || (via === "bc" ? "bc" : ""));
  };
  $("bEntra").addEventListener("click", entra); campo.addEventListener("keydown", (e) => { if (e.key === "Enter") entra(); }); campo.addEventListener("input", () => { pista.textContent = ""; });
  if (navigator.clipboard && navigator.clipboard.readText) {         // "Pegar": lee el portapapeles (el navegador pide permiso) y, si trae un código o un enlace buenos, conecta
    const bPega = $("bPega"); bPega.hidden = false;
    bPega.addEventListener("click", async () => { try { const t = await navigator.clipboard.readText(); if (t) { campo.value = t.trim().slice(0, 300); if (salaDe(t).sala.length >= 8) entra(); else pista.textContent = "Lo copiado no es un código ni un enlace del mando."; } } catch (err) { pista.textContent = "El navegador no deja leer lo copiado: pégalo a mano en la casilla."; campo.focus(); } });
  }
  // "Escanear el QR": abre la cámara de atrás y, en cuanto ve el QR del visor, conecta. Lo lee el propio navegador (BarcodeDetector: Chrome y derivados en Android);
  // donde no lo trae (iPhone), el botón no sale: allí la cámara del teléfono ya lee el QR y abre esta página enlazada.
  if ("BarcodeDetector" in window && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    const bEsc = $("bEscanea"), caja = $("escaner"), video = caja.querySelector("video"); let flujo = null, tLee = 0;
    const cierra = () => { clearTimeout(tLee); if (flujo) { for (const p of flujo.getTracks()) p.stop(); flujo = null; } video.srcObject = null; caja.hidden = true; };
    bEsc.hidden = false; $("bEscCierra").addEventListener("click", cierra);
    bEsc.addEventListener("click", async () => {
      pista.textContent = "";
      try {
        const lector = new window.BarcodeDetector({ formats: ["qr_code"] });
        flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } });
        video.srcObject = flujo; caja.hidden = false; await video.play();
        const lee = async () => {
          if (!flujo) return;
          try { for (const c of await lector.detect(video)) { const q = salaDe(c.rawValue); if (q.sala.length >= 8) { cierra(); va(q.sala, q.via || (via === "bc" ? "bc" : "")); return; } } } catch (err) { /* fotograma sin leer: se prueba el siguiente */ }
          tLee = setTimeout(lee, 160);
        };
        lee();
      } catch (err) { cierra(); pista.textContent = err && err.name === "NotAllowedError" ? "Sin permiso para usar la cámara: dáselo en el navegador, o escribe el código." : "No se ha podido abrir la cámara: escribe el código."; }
    });
  }
  if (ult) { const b = $("bUltima"); b.hidden = false; b.append("Volver a la última pantalla: ", el("b", { textContent: salaBonita(ult.sala) })); b.addEventListener("click", () => va(ult.sala, ult.via || (via === "bc" ? "bc" : ""))); }
}

function inicia() {
  const OBJ = -1;                                                    // "elegida" vale OBJ cuando lo elegido es el objeto del visor (el coche escaneado)
  const S = { obj: { nombre: "", largo: 4.5, ancho: 1.8, coche: 1 }, frente: Math.PI / 2, pose: { x: 0, z: 0, g: 0 }, sel: [], lim: { polMin: 0.25, polMax: 1.5, rMin: 0.4, rMax: 12 },
    puede: {}, man: { hay: 0, viva: 0, tipo: "" }, apar: "", cuad: 0, med: 0, demo: 0, libre: 1, calc: 0, ver: undefined, cosas: [] };
  const cam = { az: 0.6, pol: 1.1, r: 5 };
  let cat = [], elegida = 0, ida = 0, enlazado = false, fase = "buscando", textoEstado = "Buscando la pantalla…", versionVisor = VERSION, foto = null, fotoMargen = 0.1, ultSel = "", nSeq = 0, miaPose = 0, miaCam = 0;
  const ecos = new Map(), mias = new Map(); let nPing = 0;           // mias: figura -> hasta cuándo manda lo que yo le he puesto (no hago caso a ecos atrasados)
  const elEstado = $("estado");

  // ---------- Enlace ----------
  let canal = null;                                                  // se abre al final, cuando todo lo demás está listo
  function alEstado(texto, si, f) {
    enlazado = si; fase = f; textoEstado = texto; document.body.classList.toggle("sinEnlace", !si);
    if (si) { canal.manda({ t: "hola", v: VERSION, d: 1 }); luz(); guardaSala(); } else ida = 0;
    pintaEstado(); botones(); pinta();
  }
  function pintaEstado() {
    elEstado.textContent = enlazado ? "Enlazado" + (ida ? " · " + ida.toFixed(ida < 10 ? 1 : 0).replace(".", ",") + " ms" : "") : fase === "fuera" ? "Sin mando" : "Sin enlace"; elEstado.classList.toggle("si", enlazado);
    $("aviso").hidden = enlazado; $("avisoTexto").textContent = textoEstado; $("bRetoma").hidden = fase !== "fuera";
    $("avisoMas").textContent = fase === "sinpaso" ? "Las redes del móvil y de la pantalla no dejan conectar directamente (suele pasar con el móvil en datos). Pon los dos en la misma wifi, o conecta la pantalla a la wifi compartida del móvil. Sigo intentándolo." : fase === "nohay" ? "Comprueba que el visor sigue abierto en el ordenador y que el código es " + salaBonita(sala) + "." : fase === "fuera" ? "" : fase === "error" ? "Hace falta internet en el móvil y en el ordenador para enlazarlos." : "Código " + salaBonita(sala);
  }
  $("bRetoma").addEventListener("click", () => canal.retoma());
  const otroCodigo = () => { location.href = location.pathname + (via === "bc" ? "?via=bc" : ""); };      // vuelve a la pantalla de escribir el código
  $("bOtro").addEventListener("click", otroCodigo);
  setInterval(() => {
    if (!canal) return; if (!canal.enlazado()) { if (via === "bc") canal.manda({ t: "hola", v: VERSION, d: 1 }); return; }
    const n = ++nPing; ecos.set(n, performance.now()); canal.manda({ t: "ping", n }, true); if (ecos.size > 20) ecos.delete(ecos.keys().next().value);
  }, 1000);
  // Que el móvil no apague la pantalla mientras el mando está abierto (si se bloquea, el enlace cae y hay que esperar a que vuelva).
  let cerrojo = null; const luz = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible" && (!cerrojo || cerrojo.released)) cerrojo = await navigator.wakeLock.request("screen"); } catch (err) { /* el navegador no deja: no pasa nada */ } };
  document.addEventListener("visibilitychange", () => { if (enlazado) luz(); pinta(); });

  // LA MISMA APLICACIÓN PARA TODOS LOS VISORES (pedido por Jonathan el 26/12). Si la pantalla enlazada es la de otro visor que tiene su propio mando
  // (el de educación vial), ese visor lo dice en su estado (campo "mando": la dirección de su página) y aquí se abre ese mando dentro, a pantalla
  // entera y con su menú; este se retira. Solo entre páginas de esta misma web. El otro mando hace lo mismo al revés (visor\autoescuela\mando_movil.plantilla.js).
  let otroAbierto = false;
  function abreOtroMando(dir) {
    if (otroAbierto) return; let u; try { u = new URL(dir, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname || !/\/mando\.html$/.test(u.pathname)) return;
    const cola = "?sala=" + sala + (via === "bc" ? "&via=bc" : "");
    if (window.top !== window) { try { window.top.location.replace(window.top.location.pathname + cola + "&v=" + Date.now()); } catch (err) { /* marco ajeno */ } return; }      // ya voy dentro del otro mando: que vuelva a ser él
    otroAbierto = true; try { canal.cierra(); } catch (err) { /* ya estaba cerrado */ }
    u.search = cola + "&v=" + Date.now();
    const f = el("iframe", { src: u.href, allow: "camera; fullscreen; screen-wake-lock; clipboard-read; clipboard-write; geolocation", title: "Mando" });
    f.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#14171a"; document.body.append(f);
  }
  function recibe(m) {
    if (m.t === "pong") { const t0 = ecos.get(m.n); if (t0) { ida = performance.now() - t0; ecos.delete(m.n); pintaEstado(); } return; }
    if (m.t === "cat") { cat = Array.isArray(m.l) ? m.l : []; versionVisor = m.v; if (hojaViva === "anade") abreAnade(); if (fan && !fan.gesto) cierraFan(); minisPedidas = minis.size > 0; return; }
    if (m.t === "minis") { if (Array.isArray(m.l)) for (const q of m.l) if (Array.isArray(q) && typeof q[1] === "string" && q[1].startsWith("data:image/png;base64,")) { minis.set(q[0], q[1]); for (const im of cuerpo.querySelectorAll("img[data-id]")) if (im.dataset.id === q[0]) { im.src = q[1]; im.hidden = false; if (im.previousElementSibling) im.previousElementSibling.hidden = true; } } return; }
    if (m.t === "cam") { if (!arB && performance.now() > miaCam) { cam.az = m.az; cam.pol = m.pol; cam.r = m.r; ponZoom(); pinta(); } return; }
    if (m.t === "pose") { if (performance.now() > miaPose) { S.pose = { x: m.x, z: m.z, g: m.g }; pinta(); } return; }
    if (m.t === "foto") { const im = new Image(); im.onload = () => { foto = im; fotoMargen = +m.margen || 0; pinta(); }; if (typeof m.url === "string" && m.url.startsWith("data:image/")) im.src = m.url; return; }
    if (m.t === "cosas") {                                          // solo las figuras que han cambiado en la pantalla grande (el resto del estado sigue igual)
      if (!Array.isArray(m.l)) return; const ahora = performance.now(); let hay = false;
      for (const c of m.l) { const i = S.cosas.findIndex((o) => o.k === c.k); if (i < 0) continue; const mia = (mias.get(c.k) || 0) > ahora && S.cosas[i];
        if (mia) { c.x = mia.x; c.z = mia.z; c.g = mia.g; if (mia.tam && c.tam) { c.tam = mia.tam; c.h = mia.h; c.y = mia.y; } } S.cosas[i] = c; hay = true; }
      if (hay) { botones(); pinta(); } return;
    }
    if (m.t === "estado") {
      if (typeof m.mando === "string") { abreOtroMando(m.mando); return; }      // es el visor de educación vial: su mando, aquí dentro
      const ahora = performance.now(), antes = new Map(S.cosas.map((c) => [c.k, c]));      // lo que estoy arrastrando (o acabo de soltar) manda aquí: no dejo que me lo pise un eco atrasado
      S.obj = m.obj || S.obj; S.frente = m.frente ?? S.frente; S.lim = m.lim || S.lim; S.puede = m.puede || {}; S.man = m.man || S.man; S.apar = m.apar || ""; S.cuad = m.cuad; S.med = m.med; S.demo = m.demo; S.libre = m.libre; S.cond = m.cond ? 1 : 0; S.bot = Array.isArray(m.bot) ? m.bot : []; S.sim = m.sim ? 1 : 0; S.mem = Array.isArray(m.mem) ? m.mem : []; S.cotas = Array.isArray(m.cotas) ? m.cotas : []; S.malla = m.malla || null;
      { const antes = S.ver ? S.ver.texto : "", calcAntes = S.calc, primera = S.ver === undefined; S.ver = m.ver || null; S.calc = m.calc ? 1 : 0;      // lo que dice el visor al calcular cómo aparcar o al acabar una grabación
        if (S.calc && !calcAntes) tostada("Calculando cómo aparcar…", "", 30000); else if (!primera && S.ver && S.ver.texto !== antes) tostada(S.ver.texto, S.ver.ok ? "si" : "no", 12000); else if (!S.calc && calcAntes && !S.ver) $("tostada").hidden = true; }
      if (m.pose && ahora > miaPose) S.pose = m.pose;
      S.cosas = (m.cosas || []).map((c) => { const mia = (mias.get(c.k) || 0) > ahora && antes.get(c.k); if (mia) { c.x = mia.x; c.z = mia.z; c.g = mia.g; if (mia.tam && c.tam) { c.tam = mia.tam; c.h = mia.h; c.y = mia.y; } } return c; });
      S.sel = Array.isArray(m.sel) ? m.sel : [];
      const fs = S.sel.join();                                      // si lo elegido cambia en la pantalla grande (o al añadir), el mando lo sigue
      if (fs !== ultSel) { ultSel = fs; if (!arr) { if (S.sel.length) { if (!S.sel.includes(elegida)) elegida = S.sel[S.sel.length - 1]; } else if (elegida > 0) elegida = 0; } }
      if (elegida > 0 && !S.cosas.some((c) => c.k === elegida)) elegida = 0;
      if (elegida === OBJ && !S.puede.mover) elegida = 0;
      $("nombre").textContent = S.obj.nombre || ""; rehaceFan(); if (hojaViva === "puntos") abrePuntos();
      ponZoom(); botones(); pinta(); if (hojaViva === "escenas") abreEscenas();
    }
  }

  // Mandar poco: lo que se arrastra sale como mucho una vez cada 16 ms, y solo el último valor (por el canal rápido).
  // Al soltar, el último valor sale en el acto y por el canal seguro (.ya), para que el visor acabe justo donde se soltó.
  const grifo = (hace) => { let ult = 0, pend = 0; const f = () => { const a = performance.now(); if (a - ult >= 16) { ult = a; hace(false); } else if (!pend) pend = setTimeout(() => { pend = 0; ult = performance.now(); hace(false); }, 16 - (a - ult)); }; f.ya = () => { clearTimeout(pend); pend = 0; ult = performance.now(); hace(true); }; return f; };
  const mandaCam = grifo((fin) => { miaCam = performance.now() + 350; canal.manda({ t: "cam", n: ++nSeq, az: +cam.az.toFixed(4), pol: +cam.pol.toFixed(4), r: +cam.r.toFixed(3) }, !fin); });
  let porMover = [];
  const mandaMueve = grifo((fin) => { const l = porMover.map(porK).filter(Boolean); if (l.length) canal.manda({ t: "mueve", n: ++nSeq, l: l.map((c) => [c.k, +c.x.toFixed(3), +c.z.toFixed(3), +c.g.toFixed(4)]) }, !fin); });
  const mandaCoche = grifo((fin) => canal.manda({ t: "coche", n: ++nSeq, x: +S.pose.x.toFixed(3), z: +S.pose.z.toFixed(3), g: +S.pose.g.toFixed(4) }, !fin));

  // ---------- Plano ----------
  const lz = $("lz"), g = lz.getContext("2d");
  let esc = 40, cx = 0, cz = 0, vistaLista = false, aMano = false, ajusta = true, arr = null; const dedos = new Map();      // esc: píxeles por metro; (cx, cz): el punto del suelo que cae en el centro
  const radio = (c) => Math.hypot(Math.max(Math.abs(c.caja[0]), c.caja[2]), Math.max(Math.abs(c.caja[1]), c.caja[3]));
  const porK = (k) => S.cosas.find((o) => o.k === k);
  let varias = false, goma = false;                                // "Elegir varias": cada toque suma o quita; "Goma": cada toque borra
  const grupoDe = (c) => { const v = S.sel.length > 1 && S.sel.includes(c.k); return v || c.gid ? S.cosas.filter((o) => (c.gid && o.gid === c.gid) || (v && S.sel.includes(o.k))) : [c]; };      // lo que va junto: su grupo o, con varias elegidas, todas ellas
  const px = (x) => lz.width / 2 + (x - cx) * esc, pz = (z) => lz.height / 2 + (z - cz) * esc;
  const enLienzo = (x, y) => { const r = lz.getBoundingClientRect(); return [(x - r.left) * dpr, (y - r.top) * dpr]; };
  const aMetros = (x, y) => { const [u, w] = enLienzo(x, y); return [cx + (u - lz.width / 2) / esc, cz + (w - lz.height / 2) / esc]; };
  const dedo = () => 24 * dpr / esc;                                 // medio dedo, en metros
  const puedeCoche = () => !!S.puede.mover && !S.man.viva && !S.demo;
  const movido = () => Math.abs(S.pose.x) > 0.005 || Math.abs(S.pose.z) > 0.005 || Math.abs(S.pose.g) > 0.005;
  // ¿Cae el punto (x, z) dentro de la figura, con un margen para el dedo? Se mira en el rectángulo de la figura, girado como ella.
  const dentro = (ox, oz, og, caja, x, z, mg) => { const dx = x - ox, dz = z - oz, co = Math.cos(og), si = Math.sin(og), lx = dx * co - dz * si, lw = dx * si + dz * co; return lx > caja[0] - mg && lx < caja[2] + mg && lw > caja[1] - mg && lw < caja[3] + mg; };
  const cajaObj = () => [-S.obj.largo / 2, -S.obj.ancho / 2, S.obj.largo / 2, S.obj.ancho / 2];
  function tocada(x, z) {                                            // la figura bajo el dedo: la más pequeña de las que lo contienen (una persona delante de un coche gana al coche)
    let mejor = null, am = 1e9;
    for (const c of S.cosas) { if (c.esc) continue; const mg = Math.max(0, dedo() - Math.min(c.caja[2] - c.caja[0], c.caja[3] - c.caja[1]) / 2); if (!dentro(c.x, c.z, c.g, c.caja, x, z, mg)) continue;
      const a = (c.caja[2] - c.caja[0]) * (c.caja[3] - c.caja[1]) + (c.forma === "suelo" ? 1e6 : 0); if (a < am) { am = a; mejor = c; } }
    return mejor;
  }
  // El tirador de giro (punto naranja): de una figura sola sale por delante de ella; de un grupo, del centro del grupo, y lo gira entero.
  // libre = true: dónde iría sin mirar si cabe en pantalla (lo usa el encuadre para dejarle sitio).
  function tirador(libre) {
    const mg = Math.max(0.3, 28 * dpr / esc); let t = null;
    if (elegida === OBJ) { if (puedeCoche()) t = { px: S.pose.x, pz: S.pose.z, a: S.pose.g, R: S.obj.largo / 2 + mg, ks: [] }; }
    else {
      const c = porK(elegida); if (!c || c.fija) return null; const l = grupoDe(c).filter((o) => !o.fija);
      if (l.length < 2) t = { px: c.x, pz: c.z, a: c.g, R: Math.max(c.caja[2], 0) + mg, ks: [c.k] };
      else { let mx = 0, mz = 0, R = 0; for (const o of l) { mx += o.x; mz += o.z; } mx /= l.length; mz /= l.length; for (const o of l) R = Math.max(R, Math.hypot(o.x - mx, o.z - mz) + radio(o)); t = { px: mx, pz: mz, a: c.g, R: R + mg, ks: l.map((o) => o.k) }; }
    }
    if (!t || libre) return t;
    const b = 16 * dpr, fuera = () => { const u = px(t.px + t.R * Math.cos(t.a)), w = pz(t.pz - t.R * Math.sin(t.a)); return u < b || u > lz.width - b || w < b || w > lz.height - b; };
    for (let i = 0; i < 14 && fuera(); i++) t.R *= 0.85;          // con el plano acercado a mano, el punto se arrima a la figura para no salirse de la pantalla
    return t;
  }
  const girando = (px0, pz0, ks, d) => { const co = Math.cos(d), si = Math.sin(d); for (const k of ks) { const o = porK(k); if (!o) continue; const dx = o.x - px0, dz = o.z - pz0; o.x = px0 + dx * co + dz * si; o.z = pz0 - dx * si + dz * co; o.g += d; } };

  function encuadre() {                                              // lo que tiene que caber: el objeto (en su sitio y donde esté ahora) y todas las figuras
    const o = S.obj, mg = entre(o.largo * 0.35, 0.5, 1.2), d = Math.hypot(o.largo, o.ancho) / 2; let x0 = -o.largo / 2, x1 = o.largo / 2, z0 = -o.ancho / 2, z1 = o.ancho / 2;
    if (movido()) { x0 = Math.min(x0, S.pose.x - d); x1 = Math.max(x1, S.pose.x + d); z0 = Math.min(z0, S.pose.z - d); z1 = Math.max(z1, S.pose.z + d); }
    x0 -= mg; x1 += mg; z0 -= mg; z1 += mg;
    for (const c of S.cosas) {                                       // cada figura cuenta por su rectángulo girado, no por un círculo (una pared larga no aleja el plano en todas direcciones)
      if (c.oc) continue; const co = Math.cos(c.g), si = Math.sin(c.g);
      for (const [a, b] of [[c.caja[0], c.caja[1]], [c.caja[2], c.caja[1]], [c.caja[2], c.caja[3]], [c.caja[0], c.caja[3]]]) { const x = c.x + a * co + b * si, z = c.z - a * si + b * co; x0 = Math.min(x0, x - 0.4); x1 = Math.max(x1, x + 0.4); z0 = Math.min(z0, z - 0.4); z1 = Math.max(z1, z + 0.4); }
    }
    const t = tirador(true); if (t) { const x = t.px + t.R * Math.cos(t.a), z = t.pz - t.R * Math.sin(t.a), d = 18 * dpr / esc; x0 = Math.min(x0, x - d); x1 = Math.max(x1, x + d); z0 = Math.min(z0, z - d); z1 = Math.max(z1, z + d); }      // y el punto de giro de lo elegido
    const sup = grande() ? Math.min(46 * dpr, lz.height * 0.2) : 0, inf = grande() ? Math.min(72 * dpr, lz.height * 0.3) : 0;      // con el plano grande, los botones de arriba y la barra de abajo tapan: lo encuadrado se deja entre los dos
    const e = Math.min(lz.width / (x1 - x0), (lz.height - sup - inf) / (z1 - z0));
    return { esc: e, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 + (inf - sup) / 2 / e, x0, x1, z0, z1, sup, inf };
  }
  const redondo = (x, y, w, h, r) => { if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  function coche(L, A) { g.beginPath(); redondo(-L / 2, -A / 2, L, A, Math.min(A * 0.28, L * 0.2)); g.fill(); g.stroke(); g.beginPath(); g.moveTo(L / 2 - A * 0.2, -A * 0.3); g.lineTo(L / 2 - A * 0.2, A * 0.3); g.stroke(); }   // la raya marca el morro
  function pintaPlano() {
    const r = lz.parentElement.getBoundingClientRect(), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (!W || !H) return;
    if (lz.width !== W || lz.height !== H) { lz.width = W; lz.height = H; }
    $("herrMide").hidden = !(herrM && herrM.fase === 1); $("herrSale").hidden = !(herrM || goma || varias);
    alz = herrM || !sigue ? null : vistaAlz(); if (alz) { pintaAlzado(W, H); return; } $("plano").style.borderColor = ""; $("elegida").style.color = "";      // con la vista de lado, el plano enseña el alzado
    if (!aMano && !arr) {                                            // el plano se encuadra solo, con suavidad, mientras no se haya movido a mano
      const t = encuadre(), cabe = px(t.x0) >= -1 && px(t.x1) <= W + 1 && pz(t.z0) >= t.sup - 1 && pz(t.z1) <= H - t.inf + 1;      // si todo cabe ya, se deja como está (al quitar algo no se vuelve a encuadrar)
      if (!vistaLista) { esc = t.esc; cx = t.cx; cz = t.cz; vistaLista = S.cosas.length > 0 || enlazado; }
      else if (ajusta || !cabe) { esc += (t.esc - esc) * 0.3; cx += (t.cx - cx) * 0.3; cz += (t.cz - cz) * 0.3; if (Math.abs(t.esc / esc - 1) > 0.004 || Math.hypot(t.cx - cx, t.cz - cz) * esc > 1) pinta(); else { esc = t.esc; cx = t.cx; cz = t.cz; ajusta = false; } }
    }
    $("bEncuadra").hidden = !aMano;
    g.clearRect(0, 0, W, H);
    const paso = [0.1, 0.5, 1, 5, 10].find((p) => p * esc >= 22 * dpr) || 50; g.strokeStyle = "rgba(214,222,228,0.10)"; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil((cx - W / 2 / esc) / paso) * paso, i = 0; px(x) < W && i < 400; x += paso, i++) { g.moveTo(px(x), 0); g.lineTo(px(x), H); }
    for (let z = Math.ceil((cz - H / 2 / esc) / paso) * paso, i = 0; pz(z) < H && i < 400; z += paso, i++) { g.moveTo(0, pz(z)); g.lineTo(W, pz(z)); }
    g.stroke(); g.fillStyle = "rgba(154,167,177,0.8)"; g.font = 12 * dpr + "px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("cuadro = " + (paso >= 1 ? paso + " m" : paso * 100 + " cm"), (document.body.classList.contains("planoGrande") ? 84 : 10) * dpr, H - 10 * dpr);
    // el objeto del visor, donde esté ahora
    const L = S.obj.largo * esc, A = S.obj.ancho * esc, selObj = elegida === OBJ;
    g.save(); g.translate(px(S.pose.x), pz(S.pose.z)); g.rotate(-S.pose.g); g.fillStyle = "rgba(233,238,242,0.16)"; g.strokeStyle = selObj ? "#ffffff" : "#e9eef2"; g.lineWidth = (selObj ? 3 : 2) * dpr;
    if (foto) { const mg = fotoMargen * esc; g.drawImage(foto, -L / 2 - mg, -A / 2 - mg, L + 2 * mg, A + 2 * mg); if (selObj) { g.beginPath(); redondo(-L / 2, -A / 2, L, A, Math.min(A * 0.28, L * 0.2)); g.stroke(); } }
    else if (S.obj.coche) coche(L, A);
    else { g.beginPath(); redondo(-L / 2, -A / 2, L, A, Math.min(A, L) * 0.12); g.fill(); g.stroke();
      const fr = S.frente - Math.PI / 2, fx = Math.cos(fr), fz = -Math.sin(fr), d = (Math.abs(fx) > 0.5 ? L : A) / 2; g.fillStyle = "#ffb224"; g.beginPath(); g.arc(fx * d, fz * d, 4 * dpr, 0, 7); g.fill(); }   // el punto marca el frente
    g.restore();
    // desde dónde mira la pantalla grande
    { const d = Math.max(S.obj.largo, S.obj.ancho) / 2 + 0.9, ox = d * Math.sin(cam.az), oz = d * Math.cos(cam.az), mg = 14 * dpr;
      g.save(); g.translate(entre(px(ox), mg, W - mg), entre(pz(oz), mg, H - mg)); g.rotate(Math.atan2(-oz, -ox)); g.fillStyle = "rgba(63,214,208,0.9)"; g.beginPath(); g.moveTo(9 * dpr, 0); g.lineTo(-7 * dpr, -7 * dpr); g.lineTo(-7 * dpr, 7 * dpr); g.closePath(); g.fill(); g.restore(); }
    const ce = porK(elegida);
    for (const c of S.cosas) {
      const sel = c.k === elegida || (ce && c.gid && c.gid === ce.gid) || (S.sel.length > 1 && S.sel.includes(c.k)), col = c.color || (c.forma === "coche" ? "#9fb6d0" : "#7f9fc4");
      g.save(); g.translate(px(c.x), pz(c.z)); g.rotate(-c.g); if (c.oc) { g.globalAlpha = 0.3; g.setLineDash([5 * dpr, 5 * dpr]); }      // lo oculto: a rayas y apagado, para poder elegirlo y volver a enseñarlo g.fillStyle = col + (sel ? "99" : "55"); g.strokeStyle = sel ? "#ffffff" : col; g.lineWidth = (c.k === elegida ? 3 : sel ? 2 : 1.5) * dpr;
      const w = (c.caja[2] - c.caja[0]) * esc, d = (c.caja[3] - c.caja[1]) * esc, mx = (c.caja[0] + c.caja[2]) / 2 * esc, mz = (c.caja[1] + c.caja[3]) / 2 * esc;
      if (c.forma === "coche") { g.translate(mx, mz); coche(w, d); }
      else { g.beginPath(); if (c.forma === "redonda") g.ellipse(mx, mz, Math.max(w / 2, 5 * dpr), Math.max(d / 2, 5 * dpr), 0, 0, 7); else redondo(c.caja[0] * esc, c.caja[1] * esc, w, d, Math.min(6 * dpr, w / 4, d / 4)); if (c.forma !== "suelo") g.fill(); g.stroke(); }
      g.restore();
    }
    pintaHerrM(); pintaAnguloM(); pintaPegado();
    const t = tirador();
    if (t) { const ax = t.px + t.R * Math.cos(t.a), az = t.pz - t.R * Math.sin(t.a); g.strokeStyle = "rgba(255,178,36,0.5)"; g.lineWidth = dpr; g.beginPath(); g.moveTo(px(t.px), pz(t.pz)); g.lineTo(px(ax), pz(az)); g.stroke(); g.fillStyle = "rgba(255,178,36,0.88)"; g.beginPath(); g.arc(px(ax), pz(az), 10 * dpr, 0, 7); g.fill(); }
    $("elegida").textContent = herrM ? herrM.nombre + (herrM.fase === 0 ? (herrM.puesto ? " · lleva el punto adonde empieza y toca para fijarlo" : " · toca o arrastra para poner el punto de inicio") : (herrM.largo ? " · medida fija de " + herrM.largo.map((v) => String(v).replace(".", ",")).join(" × ") + " m: arrastra hacia donde va y suelta" : " · arrastra hasta donde acaba y suelta, o pulsa Medida para teclearla")) : S.demo ? "El visor se está enseñando solo" : goma ? "Goma: toca lo que sobra (Deshacer lo devuelve). «Dejar» la suelta." : varias && S.sel.length !== 1 ? "Elegir varias (" + S.sel.length + "): toca para sumar o quitar; al arrastrar una van todas. «Dejar» lo quita." : elegida === OBJ ? S.obj.nombre + " · arrastra para moverlo, el punto naranja lo gira"
      : ce ? ce.nom + (ce.gid ? " (" + (ce.gnom || "grupo") + ")" : "") + (ce.fija ? " · bloqueada" : esMuroM(ce) ? " · arrastra para mover (se pega a otras paredes), el punto naranja gira" + (grande() ? " y los + sacan otra pared" : "") : " · arrastra para mover, el punto naranja gira")
      : S.cosas.length ? "Toca una figura para elegirla. Dos dedos mueven el plano." : enlazado ? "Sin figuras: pulsa Añadir" : "";
  }
  // ---------- Alzado: el plano va con la bola ----------
  // Con la pantalla grande mirando de lado (frente, trasera, derecha o izquierda), el plano deja de ser la planta y enseña las alturas:
  // se elige una figura, se mueve a lo largo y, si es de las que tienen medidas, se le estira la altura o se sube del suelo.
  let alz = null, geoA = null, tallaK = 0;
  let sigue = true; try { sigue = localStorage.getItem("mando.sigue") !== "0"; } catch (err) { /* sin memoria */ }      // el plano sigue a la bola (de lado enseña el alzado) o se queda fijo desde arriba
  const pintaSigue = () => { const b = $("bSigue"); b.textContent = sigue ? "Sigue a la bola" : "Plano fijo"; b.classList.toggle("on", sigue); };
  const vistaAlz = () => { if (!enlazado || S.demo || Math.abs(cam.pol - Math.PI / 2) > 0.14) return null; const q = Math.round(cam.az / (Math.PI / 2)); if (Math.abs(cam.az - q * Math.PI / 2) > 0.16) return null; const a = q * Math.PI / 2; return { co: Math.round(Math.cos(a)), si: Math.round(Math.sin(a)) }; };
  const mandaTalla = grifo((fin) => { const c = porK(tallaK); if (c && c.tam) canal.manda({ t: "talla", k: c.k, a: c.tam.a, f: c.tam.f, h: c.tam.h == null ? undefined : c.tam.h, y: c.tam.y == null ? undefined : c.tam.y }, !fin); });
  const ladoAlz = (c) => { if (!c || !c.tam || c.fija || !alz) return null; const co = Math.cos(c.g), si = Math.sin(c.g), ka = co * alz.co + si * alz.si, kf = si * alz.co - co * alz.si; return Math.abs(ka) >= Math.abs(kf) ? (typeof c.tam.a === "number" ? { campo: "a", k: ka } : null) : (typeof c.tam.f === "number" ? { campo: "f", k: kf } : null); };
  function cajaAlz(c) {                                              // lo que ocupa una figura vista de lado: de dónde a dónde, de qué altura a qué altura, lo lejos que queda y hacia dónde sube si es una cuña
    const co = Math.cos(c.g), si = Math.sin(c.g); let a = 1e9, b = -1e9;
    for (const [lx, lw] of [[c.caja[0], c.caja[1]], [c.caja[2], c.caja[1]], [c.caja[2], c.caja[3]], [c.caja[0], c.caja[3]]]) { const u = (c.x + lx * co + lw * si) * alz.co - (c.z - lx * si + lw * co) * alz.si; a = Math.min(a, u); b = Math.max(b, u); }
    return { u0: a, u1: b, y0: c.y || 0, y1: (c.y || 0) + (c.h || 0.02), d: c.x * alz.si + c.z * alz.co, cae: si * alz.co - co * alz.si };
  }
  function pintaAlzado(W, H) {
    $("bEncuadra").hidden = true; g.clearRect(0, 0, W, H);
    const cara = EJES().slice(0, 4).map((q) => [q, q[1] * Math.sin(cam.az) + q[3] * Math.cos(cam.az)]).sort((p, q) => q[1] - p[1])[0][0], tinte = cara[4], NOM = { F: "de frente", T: "trasero", D: "derecho", I: "izquierdo" };      // la cara desde la que mira la pantalla grande: sus líneas van de su color, como en la bola
    $("plano").style.borderColor = tinte;
    const o = S.obj, altoO = o.alto || 1.45, dO = Math.hypot(o.largo, o.ancho) / 2, uO = S.pose.x * alz.co - S.pose.z * alz.si; let u0 = uO - dO, u1 = uO + dO, alto = Math.max(3, altoO + 0.5);
    const cajas = S.cosas.map((c) => [c, cajaAlz(c)]); for (const [c, b] of cajas) { if (c.oc) continue; u0 = Math.min(u0, b.u0); u1 = Math.max(u1, b.u1); alto = Math.max(alto, b.y1 + 0.5); }
    const fijo = arr && String(arr.tipo).startsWith("alz") && geoA, pie = Math.min(70 * dpr, H * 0.24), cabeza = Math.min(44 * dpr, H * 0.16), suelo = H - pie;      // mientras se arrastra no se reencuadra. Los márgenes se encogen con el plano pequeño: con los del grande la escala salía negativa y el dibujo no acababa nunca (el móvil se colgaba)
    const e2 = fijo ? geoA.e2 : Math.max(0.5, Math.min(Math.max(W * 0.5, W - 100 * dpr) / (u1 - u0 + 1), (suelo - cabeza) / alto)), cu = fijo ? geoA.cu : (u0 + u1) / 2, U = (u) => W / 2 + (u - cu) * e2, Vy = (y) => suelo - y * e2; geoA = { e2, cu, suelo, W, H, cajas };
    g.strokeStyle = tinte; g.globalAlpha = 0.9; g.lineWidth = 2 * dpr; g.beginPath(); g.moveTo(0, suelo); g.lineTo(W, suelo); g.stroke();
    g.fillStyle = tinte; g.font = 12 * dpr + "px system-ui, sans-serif"; g.textAlign = "left"; g.strokeStyle = tinte; g.globalAlpha = 0.45; g.lineWidth = dpr; g.beginPath();
    for (let y = 1; y < 60 && Vy(y) > cabeza * 0.7; y++) { g.moveTo(0, Vy(y)); g.lineTo(W, Vy(y)); g.fillText(y + " m", (grande() ? 84 : 8) * dpr, Vy(y) - 4 * dpr); } g.stroke(); g.globalAlpha = 1;
    { const co = Math.cos(S.pose.g), si = Math.sin(S.pose.g), wO = (Math.abs(co * alz.co + si * alz.si) * o.largo + Math.abs(si * alz.co - co * alz.si) * o.ancho) * e2;      // el objeto del visor
      g.fillStyle = "rgba(233,238,242,0.16)"; g.strokeStyle = elegida === OBJ ? "#ffffff" : "#e9eef2"; g.lineWidth = 2 * dpr; g.beginPath(); redondo(U(uO) - wO / 2, Vy(altoO), wO, altoO * e2 - 2 * dpr, Math.min(12 * dpr, wO / 4)); g.fill(); g.stroke(); }
    const ce = porK(elegida);
    for (const [c, b] of cajas.slice().sort((p, q) => p[1].d - q[1].d)) {
      const sel = c.k === elegida, col = c.color || (c.forma === "coche" ? "#9fb6d0" : "#7f9fc4"), X0 = U(b.u0), X1 = U(b.u1), Y0 = Vy(b.y0), Y1 = Vy(b.y1);
      g.save(); if (c.oc) { g.globalAlpha = 0.3; g.setLineDash([5 * dpr, 5 * dpr]); } g.beginPath();
      if (c.fig === 1 && Math.abs(b.cae) > 0.5) { g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.lineTo(b.cae > 0 ? X1 : X0, Y1); g.closePath(); }
      else if (c.fig === 2 && Math.abs(b.cae) > 0.5) { g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.lineTo((X0 + X1) / 2, Y1); g.closePath(); }
      else g.rect(X0, Y1, Math.max(X1 - X0, 3 * dpr), Math.max(Y0 - Y1, 3 * dpr));
      const al = g.globalAlpha; g.fillStyle = col; g.globalAlpha = al * 0.35; g.fill(); g.globalAlpha = al; g.strokeStyle = sel ? "#ffffff" : col; g.lineWidth = (sel ? 3 : 1.5) * dpr; g.stroke(); g.restore();
      if (sel && c.tam && !c.fija) { const xa = Math.max(X1, X0 + 3 * dpr), ym = (Y0 + Y1) / 2, lv = Math.min(12 * dpr, Math.max(4 * dpr, (Y0 - Y1) * 0.3)), lh = Math.min(12 * dpr, Math.max(4 * dpr, (xa - X0) * 0.3));      // los tiradores: rayas finas, arriba la del alto y a los lados las del ancho
        g.save(); g.strokeStyle = "#ffb224"; g.lineCap = "round"; g.lineWidth = 3 * dpr; g.beginPath();
        if (c.tam.h != null) { g.moveTo((X0 + xa) / 2 - lh, Y1); g.lineTo((X0 + xa) / 2 + lh, Y1); }
        if (ladoAlz(c)) { g.moveTo(X0, ym - lv); g.lineTo(X0, ym + lv); g.moveTo(xa, ym - lv); g.lineTo(xa, ym + lv); }
        g.stroke(); g.restore(); }
    }
    const m = (v) => v >= 1 ? v.toFixed(2).replace(".", ",") + " m" : Math.round(v * 100) + " cm";
    $("elegida").style.color = tinte; $("elegida").textContent = "Alzado " + NOM[cara[0]] + " · " + (ce ? ce.nom + " · alto " + m(ce.h || 0) + (ce.y > 0.005 ? " · a " + m(ce.y) + " del suelo" : "") + (ce.tam && !ce.fija ? " · las rayas naranjas estiran el alto y los lados" : "") : "toca una figura. Con la vista desde arriba vuelve el plano.");
  }
  function tocaAlz(e, base) {
    const [u, w] = enLienzo(e.clientX, e.clientY), G = geoA; arr = Object.assign(base, { tipo: "alzNada" }); if (!G) return;
    const U = (x) => G.W / 2 + (x - G.cu) * G.e2, Vy = (y) => G.suelo - y * G.e2, ce = porK(elegida), mg = 12 * dpr;
    if (ce && !ce.fija) {                                           // lo elegido manda: primero sus tiradores, después su caja; lo que haya detrás no se coge hasta soltar lo elegido tocando fuera
      const b = cajaAlz(ce), X0 = U(b.u0), X1 = U(b.u1), Y0 = Vy(b.y0), Y1 = Vy(b.y1), L = ladoAlz(ce); let cual = 0, dm = 20 * dpr;
      if (ce.tam && ce.tam.h != null && Math.abs(u - (X0 + X1) / 2) < Math.max(26 * dpr, (X1 - X0) / 2 - 14 * dpr) && Math.abs(w - Y1) < dm) { dm = Math.abs(w - Y1); cual = "alto"; }
      if (L && w > Y1 - 8 * dpr && w < Y0 + 8 * dpr) for (const [X, s] of [[X0, -1], [X1, 1]]) if (Math.abs(u - X) < dm) { dm = Math.abs(u - X); cual = s; }
      if (cual === "alto") { tallaK = ce.k; mias.set(ce.k, Infinity); Object.assign(arr, { tipo: "alzAlto", k: ce.k, h0: ce.tam.h, w0: w }); return; }
      if (cual) { tallaK = ce.k; mias.set(ce.k, Infinity); Object.assign(arr, { tipo: "alzLado", k: ce.k, lado: cual, campo: L.campo, kk: L.k, d0: ce.tam[L.campo], x0: ce.x, z0: ce.z, u0: u, caja0: ce.caja.slice() }); return; }
      if (u > X0 - mg && u < X1 + mg && w > Y1 - mg && w < Y0 + mg) { tallaK = ce.k; mias.set(ce.k, Infinity); Object.assign(arr, { tipo: "alzMueve", k: ce.k, u0: u, w0: w, x0: ce.x, z0: ce.z, y0: ce.tam && ce.tam.y != null ? ce.tam.y : null, eje: "" }); return; }
    }
    let mejor = null, am = 1e12; for (const [c, b] of G.cajas) { if (c.esc) continue; const X0 = U(b.u0) - mg, X1 = U(b.u1) + mg, Y1 = Vy(b.y1) - mg, Y0 = Vy(b.y0) + mg; if (u < X0 || u > X1 || w < Y1 || w > Y0) continue; const a = (X1 - X0) * (Y0 - Y1); if (a < am) { am = a; mejor = c; } }
    if (!mejor) return; elige(mejor.k); if (mejor.fija) return; tallaK = mejor.k; mias.set(mejor.k, Infinity);
    Object.assign(arr, { tipo: "alzMueve", k: mejor.k, u0: u, w0: w, x0: mejor.x, z0: mejor.z, y0: mejor.tam && mejor.tam.y != null ? mejor.tam.y : null, eje: "" });
  }
  function mueveAlz(e) {
    const a = arr, c = porK(a.k), G = geoA; if (a.tipo === "alzNada" || !c || !G || !alz) return; const [u, w] = enLienzo(e.clientX, e.clientY);
    if (a.tipo === "alzAlto") { const h = entre(Math.round((a.h0 + (a.w0 - w) / G.e2) * 100) / 100, 0.02, 12); c.tam.h = h; c.h = h; mandaTalla(); pinta(); return; }
    if (a.tipo === "alzLado") {                                      // estirar un lado: cambia el largo (o el fondo) y el centro se corre la mitad, para que el otro lado no se mueva
      const du = (u - a.u0) / G.e2, d = entre(Math.round((a.d0 + a.lado * du / (Math.abs(a.kk) || 1)) * 100) / 100, 0.05, 30), s = Math.sign(a.kk || 1) * a.lado * (d - a.d0) / 2, co = Math.cos(c.g), si = Math.sin(c.g), f = d / a.d0;
      c.tam[a.campo] = d; if (a.campo === "a") { c.caja[0] = a.caja0[0] * f; c.caja[2] = a.caja0[2] * f; c.x = a.x0 + s * co; c.z = a.z0 - s * si; } else { c.caja[1] = a.caja0[1] * f; c.caja[3] = a.caja0[3] * f; c.x = a.x0 + s * si; c.z = a.z0 + s * co; }
      porMover = [c.k]; mandaTalla(); mandaMueve(); pinta(); return; }
    if (!a.eje) a.eje = a.y0 != null && Math.abs(w - a.w0) > Math.abs(u - a.u0) ? "y" : "u";
    if (a.eje === "y") { const y = entre(Math.round((a.y0 + (a.w0 - w) / G.e2) * 20) / 20, 0, 12); c.tam.y = y; c.y = y; mandaTalla(); }
    else { const du = (u - a.u0) / G.e2; c.x = a.x0 + du * alz.co; c.z = a.z0 - du * alz.si; porMover = [c.k]; mandaMueve(); }
    pinta();
  }
  function sueltaAlz(e) {
    const a = arr, t = performance.now() + 400; arr = null;
    if (a.tipo === "alzLado") { if (a.mov > 4) { porMover = [a.k]; mandaTalla.ya(); mandaMueve.ya(); } mias.set(a.k, t); }
    else if (a.tipo === "alzAlto" || (a.tipo === "alzMueve" && a.eje === "y")) { if (a.mov > 4) mandaTalla.ya(); mias.set(a.k, t); }
    else if (a.tipo === "alzMueve") { if (a.mov > 4 && a.eje) mandaMueve.ya(); mias.set(a.k, t); }
    else if (a.mov <= 4 && e.type === "pointerup") { if (elegida) elige(0); else planoGrande(false); }
    pinta();
  }
  function elige(k) { elegida = k; canal.manda({ t: "elige", k: k > 0 ? k : 0 }); botones(); pinta(); }
  // Imán de giro por cuartos (0, 90, 180 y 270 grados): al pasar por un cuarto, lo que se gira se queda enganchado en él; si se sigue moviendo se suelta
  // y ese cuarto ya no vuelve a enganchar en este gesto (así se afina el ángulo que se quiera cerca de él). Los otros cuartos enganchan igual, una vez cada uno.
  // Al soltar y volver a coger, los cuatro vuelven a estar armados. a: el gesto; d: lo que pide el dedo; ahora: el giro que tiene lo que se gira. Devuelve cuánto girar.
  function imanCuartos(a, d, ahora, libreDeIman) {
    const Q = Math.PI / 2, m4 = (q) => ((q % 4) + 4) % 4;
    if (a.libre == null) { a.libre = ahora; a.usados = new Set(); const q = Math.round(ahora / Q); a.pegado = Math.abs(ahora - q * Q) < 0.01 ? q : null; }
    a.libre += d; if (libreDeIman) { a.pegado = null; return a.libre - ahora; }
    let meta = a.libre; const q = Math.round(a.libre / Q);
    if (a.pegado != null) { if (Math.abs(a.libre - a.pegado * Q) > 0.16) { a.usados.add(m4(a.pegado)); a.pegado = null; } else meta = a.pegado * Q; }
    else if (Math.abs(a.libre - q * Q) < 0.1 && !a.usados.has(m4(q))) { a.pegado = q; meta = q * Q; }
    return meta - ahora;
  }
  const giroDe = (px0, pz0, x, z) => Math.atan2(-(z - pz0), x - px0);
  function pellizca() {                                              // dos dedos: desplazar y acercar el plano
    const [a, b] = [...dedos.values()], [mx, my] = enLienzo((a.x + b.x) / 2, (a.y + b.y) / 2);
    arr = { tipo: "pellizco", d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, esc0: esc, x0: cx + (mx - lz.width / 2) / esc, z0: cz + (my - lz.height / 2) / esc }; aMano = true;
  }
  // ---------- Construir desde el plano, como en el ordenador ----------
  // Dedo mantenido en el suelo del plano: sale la ruleta alrededor; sin soltar se lleva el dedo a lo que se quiere, o se suelta y se toca.
  // Con la herramienta cogida no se planta nada al tocar: el punto va con el dedo, un toque lo fija como inicio y después se arrastra hasta el final.
  const RUL = [["pared", "Pared", "pared"], ["habitacion", "Habitación", "medida"], ["suelo", "Suelo", "plano"], ["fila", "Plazas", "plaza"], ["linea", "Línea", "medidas"], ["medida", "Medir", "medidas"], ["muro", "Muro bajo", "bordillo"], ["bordillo", "Bordillo", "bordillo"]];
  const RECTOS = { habitacion: 1, suelo: 1 };
  let herrM = null, rul = null, pulsaT = 0;
  const vibra = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { /* sin vibración */ } };
  // ---------- Lupa: el dedo tapa justo lo que se está colocando, así que encima sale un círculo con esa zona del plano ampliada ----------
  const lupa = $("lupa"), gl = lupa.getContext("2d"); let lupaEn = null;      // lupaEn: dónde está el dedo en la pantalla (cx, cy) y qué punto del suelo se enseña (x, z)
  const ponLupa = (e, x, z) => { lupaEn = { cx: e.clientX, cy: e.clientY, x, z }; };
  const quitaLupa = () => { lupaEn = null; lupa.hidden = true; };
  function pintaLupa() {
    if (!lupaEn || alz) { lupa.hidden = true; return; }
    const T = 132, N = Math.round(T * dpr), Z = 2.2, s = N / Z, u0 = px(lupaEn.x) - s / 2, w0 = pz(lupaEn.z) - s / 2, m = N / 2; if (lupa.width !== N) { lupa.width = N; lupa.height = N; }
    gl.fillStyle = "#1b1f23"; gl.fillRect(0, 0, N, N);
    const a0 = Math.max(0, u0), b0 = Math.max(0, w0), a1 = Math.min(lz.width, u0 + s), b1 = Math.min(lz.height, w0 + s);      // solo el trozo que cae dentro del plano
    if (a1 > a0 && b1 > b0) gl.drawImage(lz, a0, b0, a1 - a0, b1 - b0, (a0 - u0) * Z, (b0 - w0) * Z, (a1 - a0) * Z, (b1 - b0) * Z);
    gl.strokeStyle = "#ffffff"; gl.lineWidth = 1.5 * dpr; gl.beginPath(); gl.arc(m, m, 7 * dpr, 0, 7);      // la mira: el punto exacto
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { gl.moveTo(m + dx * 10 * dpr, m + dy * 10 * dpr); gl.lineTo(m + dx * 18 * dpr, m + dy * 18 * dpr); } gl.stroke();
    let izq = lupaEn.cx - T / 2, arriba = lupaEn.cy - T - 56; if (arriba < 6) { arriba = lupaEn.cy - T / 2; izq = lupaEn.cx > innerWidth / 2 ? lupaEn.cx - T - 64 : lupaEn.cx + 64; }      // encima del dedo; si arriba no cabe, a un lado
    lupa.style.left = entre(izq, 6, innerWidth - T - 6) + "px"; lupa.style.top = entre(arriba, 6, innerHeight - T - 6) + "px"; lupa.hidden = false;
  }
  function cierraRul() { rul = null; $("rul").hidden = true; $("rul").textContent = ""; }
  function abreRul(a) {
    const R = 88, X = entre(a.cx0, R + 38, innerWidth - R - 38), Y = entre(a.cy0, R + 38, innerHeight - R - 38), caja = $("rul"); caja.textContent = ""; caja.hidden = false;
    rul = { sobre: -1, pos: [], bs: [], punto: [a.x0, a.z0] }; const marca = document.createElement("i"); marca.style.left = a.cx0 + "px"; marca.style.top = a.cy0 + "px"; caja.append(marca);
    RUL.forEach(([que, nom, ico], i) => { const an = -Math.PI / 2 + i * 2 * Math.PI / RUL.length, bx = X + R * Math.cos(an), by = Y + R * Math.sin(an), b = el("button", { type: "button", innerHTML: (icoDe(ico) || icoDe("pared")) + "<span>" + nom + "</span>" });
      b.style.left = bx + "px"; b.style.top = by + "px"; b.addEventListener("click", () => eligeRul(i)); caja.append(b); rul.pos.push([bx, by]); rul.bs.push(b); });
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { /* sin vibración */ }
  }
  function eligeRul(i) { const p = rul ? rul.punto : null, [que, nom] = RUL[i]; cierraRul(); empiezaHerr(que, nom, p); }
  $("rul").addEventListener("pointerdown", (e) => { if (e.target === $("rul")) { e.preventDefault(); cierraRul(); } });
  function empiezaHerr(que, nombre, p) {
    if (!enlazado || S.demo) return; if (!grande()) planoGrande(true); if (elegida) elige(0);
    herrM = { que, nombre, fase: 0, a: null, b: null, cur: p ? iman(p[0], p[1], null) : null, puesto: !!p }; $("herrSale").hidden = false; pinta();
  }
  function dejaHerrM() { herrM = null; $("herrSale").hidden = true; $("herrMide").hidden = true; pinta(); }
  $("herrSale").addEventListener("click", () => { if (herrM) dejaHerrM(); else { goma = false; varias = false; pinta(); } });
  function iman(x, z, desde) {                                       // el punto se pega a la esquina o a la mitad de una pared cercana; si no, a 5 cm y a los ángulos rectos
    let m = null, md = Math.max(0.25, dedo() * 0.7);
    for (const c of S.cosas) { if (c.oc || (c.id !== "pared" && c.id !== "bordillo")) continue; const L = (c.caja[2] - c.caja[0]) / 2, ux = Math.cos(c.g), uz = -Math.sin(c.g);
      for (const s of [-1, 0, 1]) { const qx = c.x + ux * L * s, qz = c.z + uz * L * s, d = Math.hypot(qx - x, qz - z); if (d < md) { md = d; m = [qx, qz, s ? "esquina" : "mitad"]; } } }
    if (m) return m;
    let p = [Math.round(x * 20) / 20, Math.round(z * 20) / 20];
    if (desde) { const dx = p[0] - desde[0], dz = p[1] - desde[1], L = Math.hypot(dx, dz), a = Math.atan2(dz, dx), q = Math.round(a / (Math.PI / 2)) * Math.PI / 2; if (L > 0.3 && Math.abs(a - q) < 0.07) p = [desde[0] + Math.cos(q) * L, desde[1] + Math.sin(q) * L, "recto"]; }
    return p;
  }
  // El punto final al trazar: donde va el dedo (con imán) o, con la medida tecleada, a esa distancia justa hacia donde va el dedo.
  const puntoB = (x, z) => { const h = herrM, p = iman(x, z, RECTOS[h.que] ? null : h.a); if (!h.largo) return p;
    if (RECTOS[h.que]) return [h.a[0] + (p[0] < h.a[0] ? -1 : 1) * h.largo[0], h.a[1] + (p[1] < h.a[1] ? -1 : 1) * h.largo[1], "medida"];
    const d = Math.hypot(p[0] - h.a[0], p[1] - h.a[1]); return d < 0.05 ? [h.a[0] + h.largo[0], h.a[1], "medida"] : [h.a[0] + (p[0] - h.a[0]) / d * h.largo[0], h.a[1] + (p[1] - h.a[1]) / d * h.largo[0], "medida"]; };
  $("herrMide").addEventListener("click", () => {
    const h = herrM; if (!h || h.fase !== 1) return; const rect = !!RECTOS[h.que]; montaHoja("medida", "Medida · " + h.nombre);
    const campo = el("input", { type: "text", inputMode: rect ? "text" : "decimal", placeholder: rect ? "4 x 3" : "3,50", className: "medida" });
    const pon = () => { const ns = campo.value.replace(/,/g, ".").split(/[^0-9.]+/).filter(Boolean).map(Number).filter((n) => isFinite(n) && n > 0.04 && n <= 60); if (ns.length < (rect ? 2 : 1)) { campo.focus(); return; } if (herrM === h) { h.largo = rect ? [ns[0], ns[1]] : [ns[0]]; h.b = null; } cierraHoja(); pinta(); };
    campo.addEventListener("keydown", (e) => { if (e.key === "Enter") pon(); });
    cuerpo.append(el("p", { textContent: rect ? "Escribe el ancho y el fondo en metros (por ejemplo 4 x 3). Después arrastra hacia el lado al que va y suelta." : "Escribe el largo en metros. Después arrastra hacia donde va y suelta: sale con esa medida justa." }),
      el("div", { className: "fila" }, campo, pulsa("Poner", pon), pulsa("Sin medida", () => { if (herrM === h) h.largo = null; cierraHoja(); pinta(); })));
    setTimeout(() => campo.focus(), 60);
  });
  function terminaHerr() {
    const h = herrM; if (!h || !h.a || !h.b) return; const dx = Math.abs(h.b[0] - h.a[0]), dz = Math.abs(h.b[1] - h.a[1]);
    if (RECTOS[h.que] ? dx < 0.5 || dz < 0.5 : Math.hypot(dx, dz) < 0.2) { h.b = null; pinta(); return; }      // demasiado corto: se sigue con el inicio puesto
    canal.manda({ t: "traza", que: h.que, a: [h.a[0], h.a[1]], b: [h.b[0], h.b[1]] }); dejaHerrM();
  }
  function tocaHerr(a, x, z, toque) {                                // al levantar el dedo con la herramienta cogida
    const h = herrM; if (!h) return;
    if (h.fase === 0) { if (!toque) return; if (!h.puesto) { h.cur = iman(x, z, null); h.puesto = true; } else { h.a = h.cur; h.fase = 1; h.b = null; } pinta(); return; }
    if (toque) h.b = puntoB(x, z); terminaHerr();
  }
  // El ángulo de una pared con la otra a la que está unida: se gira sobre la unión (como en el ordenador) y se dibuja el arco con los grados.
  let angM = null;
  const esMuroM = (c) => !!c && (c.id === "pared" || c.id === "bordillo"), puntasM = (c) => [c.caja[0], c.caja[2]].map((lx) => [c.x + lx * Math.cos(c.g), c.z - lx * Math.sin(c.g)]);
  function pivoteM(o) {
    if (!esMuroM(o)) return null;
    for (const m of puntasM(o)) for (const c of S.cosas) { if (c === o || !esMuroM(c) || c.oc) continue; const ps = puntasM(c); for (let i = 0; i < 3; i++) { const p = i < 2 ? ps[i] : [c.x, c.z]; if (Math.hypot(p[0] - m[0], p[1] - m[1]) < 0.05) return { x: m[0], z: m[1], k: c.k, medio: i === 2 }; } }
    return null;
  }
  function pegaMuros(ks) {                                           // al mover una pared, su punta se pega a la punta o a la mitad de otra que quede cerca (igual que al trazarla)
    const yo = new Set(ks); let m = null, md = Math.max(0.2, dedo() * 0.6);
    for (const k of ks) { const o = porK(k); if (!esMuroM(o)) continue;
      for (const p of puntasM(o)) for (const c of S.cosas) { if (yo.has(c.k) || !esMuroM(c) || c.oc) continue;
        for (const [q, que] of [...puntasM(c).map((q) => [q, "esquina"]), [[c.x, c.z], "mitad"]]) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < md) { md = d; m = { dx: q[0] - p[0], dz: q[1] - p[1], x: q[0], z: q[1], que }; } } } }
    return m;
  }
  // Los «+» de las puntas de la pared elegida (con el plano grande): desde ahí se saca otra pared, ya unida.
  const puntasMas = () => { const c = porK(elegida); if (!c || !esMuroM(c) || c.fija || c.oc || herrM || arr || !grande() || !enlazado || S.demo || c.caja[2] - c.caja[0] < 3.2 * dedo()) return []; return puntasM(c); };      // en una pared que se ve muy corta no salen: no dejarían sitio para cogerla
  function pintaPegado() {
    if (arr && arr.pegado) { const X = px(arr.pegado[0]), Y = pz(arr.pegado[1]); g.save(); g.strokeStyle = g.fillStyle = "#ffb224"; g.lineWidth = 2.5 * dpr; g.beginPath(); g.arc(X, Y, 11 * dpr, 0, 7); g.stroke(); g.font = "600 " + 13 * dpr + "px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(arr.pegado[2], X, Y - 18 * dpr); g.restore(); }
    for (const p of puntasMas()) { const X = px(p[0]), Y = pz(p[1]), r = 10 * dpr; g.save(); g.fillStyle = "rgba(27,31,35,0.95)"; g.strokeStyle = "#ffb224"; g.lineWidth = 2 * dpr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(X - r * 0.5, Y); g.lineTo(X + r * 0.5, Y); g.moveTo(X, Y - r * 0.5); g.lineTo(X, Y + r * 0.5); g.stroke(); g.restore(); }
  }
  function pintaAnguloM() {
    if (!angM) return; if (performance.now() > angM.t) { angM = null; return; }
    const o = porK(angM.k), P = angM.P, c = porK(P.k); if (!o || !c) return;
    const lejos = puntasM(c).sort((p, q) => Math.hypot(q[0] - P.x, q[1] - P.z) - Math.hypot(p[0] - P.x, p[1] - P.z))[0], a1 = Math.atan2(o.z - P.z, o.x - P.x), dd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
    let a2 = Math.atan2(lejos[1] - P.z, lejos[0] - P.x), dif = dd(a1, a2); if (P.medio && Math.abs(dif) > Math.PI / 2) { a2 += Math.PI; dif = dd(a1, a2); }
    const X = px(P.x), Y = pz(P.z), R = 34 * dpr, am = a2 + dif / 2, tx = Math.round(Math.abs(dif) * 180 / Math.PI) + "°", TX = X + (R + 22 * dpr) * Math.cos(am), TY = Y + (R + 22 * dpr) * Math.sin(am);
    g.save(); g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, a2, a2 + dif, dif < 0); g.closePath(); g.fillStyle = "rgba(255,178,36,0.25)"; g.fill(); g.lineWidth = 2 * dpr; g.strokeStyle = "#ffb224"; g.stroke();
    g.font = "700 " + 17 * dpr + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 4 * dpr; g.strokeStyle = "rgba(20,23,26,0.9)"; g.strokeText(tx, TX, TY); g.fillStyle = "#ffb224"; g.fillText(tx, TX, TY); g.restore();
    angM.gr = tx;
  }
  function pintaHerrM() {
    const h = herrM; if (!h) return; g.save(); g.strokeStyle = g.fillStyle = "#ffb224"; g.lineWidth = 2 * dpr; g.font = "600 " + 13 * dpr + "px system-ui, sans-serif"; g.textAlign = "center";
    const cruz = (p) => { const X = px(p[0]), Y = pz(p[1]); g.beginPath(); g.arc(X, Y, 10 * dpr, 0, 7); g.moveTo(X - 17 * dpr, Y); g.lineTo(X + 17 * dpr, Y); g.moveTo(X, Y - 17 * dpr); g.lineTo(X, Y + 17 * dpr); g.stroke(); if (p[2]) g.fillText(p[2], X, Y - 22 * dpr); };
    if (h.fase === 0) { if (h.cur) cruz(h.cur); }
    else { const A = [px(h.a[0]), pz(h.a[1])]; g.beginPath(); g.arc(A[0], A[1], 6 * dpr, 0, 7); g.fill();
      if (h.b) { const B = [px(h.b[0]), pz(h.b[1])], dx = h.b[0] - h.a[0], dz = h.b[1] - h.a[1], m = (v) => v.toFixed(2).replace(".", ",");
        if (RECTOS[h.que]) { g.globalAlpha = 0.18; g.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); g.globalAlpha = 1; g.strokeRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); g.fillText(m(Math.abs(dx)) + " × " + m(Math.abs(dz)) + " m", (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 5 * dpr); }
        else { g.lineWidth = 5 * dpr; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.lineWidth = 2 * dpr; g.fillText(m(Math.hypot(dx, dz)) + " m", (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 12 * dpr); }
        cruz(h.b); } }
    g.restore();
  }
  function acaba() {                                                 // suelta lo que se estuviera arrastrando y manda su último valor
    if (!arr) return; const a = arr, t = performance.now() + 400; arr = null;
    if (a.tipo === "gira" && angM && angM.t === Infinity) { angM.t = performance.now() + 2500; setTimeout(pinta, 2600); }
    if (a.tipo === "mueve" || a.tipo === "gira") { if (a.mov > 4) mandaMueve.ya(); for (const k of a.ks) mias.set(k, t); }
    else if (a.tipo === "coche" || a.tipo === "cocheGira") { if (a.mov > 4) mandaCoche.ya(); miaPose = t; }
    pinta();
  }
  lz.addEventListener("pointerdown", (e) => {
    e.preventDefault(); try { lz.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size >= 2) { quitaLupa(); if (arr && arr.tipo !== "pellizco") acaba(); if (dedos.size === 2) pellizca(); return; }
    const [x, z] = aMetros(e.clientX, e.clientY), base = { id: e.pointerId, mov: 0, x0: x, z0: z, cx0: e.clientX, cy0: e.clientY, ks: [] };
    if (herrM) { arr = Object.assign(base, { tipo: "herr" }); return; }      // con una herramienta de construir, el dedo lleva el punto
    if (alz) { tocaAlz(e, base); return; }                           // en el alzado: elegir, mover a lo largo, subir y estirar la altura
    if (enlazado && !S.demo) {
      const t = tirador(), ce = porK(elegida);
      // lo elegido manda: si el dedo cae en ello (o en su punto de giro), es a ello a lo que se toca aunque haya otra figura encima o detrás; para coger otra, antes se suelta tocando fuera. Un suelo no cuenta: lo tapa todo.
      const c = !varias && !goma && ce && !ce.fija && ce.forma !== "suelo" && dentro(ce.x, ce.z, ce.g, ce.caja, x, z, Math.max(0, dedo() - Math.min(ce.caja[2] - ce.caja[0], ce.caja[3] - ce.caja[1]) / 2)) ? ce : tocada(x, z);
      if (goma) { if (c && !c.fija && !c.esc) { canal.manda({ t: "quita", k: c.k }); vibra(); } arr = Object.assign(base, { tipo: "nada" }); return; }      // la goma: lo que se toca se borra (Deshacer lo devuelve)
      { let mp = null, dm = dedo() * 0.8; for (const p of puntasMas()) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < dm) { dm = d; mp = p; } }      // el «+» de una punta: otra pared que sale de ahí
        if (mp && !(t && Math.hypot(t.px + t.R * Math.cos(t.a) - x, t.pz - t.R * Math.sin(t.a) - z) < dm)) { const que = ce.id === "bordillo" ? "bordillo" : "pared"; elige(0); herrM = { que, nombre: que === "pared" ? "Pared" : "Bordillo", fase: 1, a: [mp[0], mp[1], "esquina"], b: null, cur: null, puesto: true }; $("herrSale").hidden = false; arr = Object.assign(base, { tipo: "herr" }); vibra(); pinta(); return; } }
      // una figura pequeña que queda justo debajo del punto de giro de otra tiene preferencia: si no, no habría manera de cogerla
      const tapada = c && c.k !== elegida && !(ce && ce.gid && ce.gid === c.gid) && Math.max(c.caja[2] - c.caja[0], c.caja[3] - c.caja[1]) < 2.2 * dedo() && dentro(c.x, c.z, c.g, c.caja, x, z, 0);
      if (t && Math.hypot(t.px + t.R * Math.cos(t.a) - x, t.pz - t.R * Math.sin(t.a) - z) < dedo() * 1.15) {
        arr = Object.assign(base, { tipo: elegida === OBJ ? "cocheGira" : "gira", px: t.px, pz: t.pz, ang: giroDe(t.px, t.pz, x, z), ks: t.ks });
        if (arr.tipo === "gira" && t.ks.length === 1) { const P = pivoteM(porK(t.ks[0])); if (P) { arr.px = P.x; arr.pz = P.z; arr.ang = giroDe(P.x, P.z, x, z); angM = { P, k: t.ks[0], t: Infinity }; } }      // una pared unida a otra gira sobre la unión
        for (const k of t.ks) mias.set(k, Infinity); if (elegida === OBJ) miaPose = Infinity; return;
      }
      const enCoche = puedeCoche() && dentro(S.pose.x, S.pose.z, S.pose.g, cajaObj(), x, z, 0), mayor = c && (c.caja[2] - c.caja[0]) * (c.caja[3] - c.caja[1]) > S.obj.largo * S.obj.ancho * 1.15;
      if (c && !(enCoche && (c.forma === "suelo" || mayor))) { if (!varias) elige(c.k); else if (S.sel.includes(c.k)) { elegida = c.k; base.quitaSiToque = c.k; } else { S.sel = [...S.sel, c.k]; elegida = c.k; canal.manda({ t: "elige", k: c.k, mas: 1 }); botones(); }      // con "Elegir varias", el toque suma (y un toque en una ya elegida la quita)
        const l = grupoDe(c).filter((o) => !o.fija); arr = Object.assign(base, { tipo: "mueve", ks: l.map((o) => o.k), ini: l.map((o) => ({ k: o.k, x: o.x, z: o.z })) }); for (const o of l) mias.set(o.k, Infinity); return; }
      if (enCoche) { elige(OBJ); arr = Object.assign(base, { tipo: "coche", px: S.pose.x, pz: S.pose.z }); miaPose = Infinity; return; }
    }
    arr = Object.assign(base, { tipo: "plano" });                   // en el suelo: arrastrar desplaza el plano; un toque suelta lo elegido
    clearTimeout(pulsaT); if (enlazado && !S.demo && grande()) { const a = arr; pulsaT = setTimeout(() => { if (arr === a && a.mov <= 6 && dedos.size === 1) { a.tipo = "rul"; abreRul(a); } }, 430); }      // dedo mantenido: la ruleta de construir
  });
  lz.addEventListener("pointermove", (e) => {
    const d = dedos.get(e.pointerId); if (!d) return; d.x = e.clientX; d.y = e.clientY;
    if (arr && arr.tipo === "pellizco") {
      const [a, b] = [...dedos.values()]; if (!b) return; const [mx, my] = enLienzo((a.x + b.x) / 2, (a.y + b.y) / 2);
      esc = entre(arr.esc0 * Math.hypot(a.x - b.x, a.y - b.y) / arr.d0, 5 * dpr, 700 * dpr); cx = arr.x0 - (mx - lz.width / 2) / esc; cz = arr.z0 - (my - lz.height / 2) / esc; pinta(); return;
    }
    if (!arr || e.pointerId !== arr.id || arr.tipo === "nada") return;
    arr.mov = Math.max(arr.mov, Math.hypot(e.clientX - arr.cx0, e.clientY - arr.cy0)); if (arr.mov <= 4) return;      // un toque que tiembla no mueve nada
    if (String(arr.tipo).startsWith("alz")) { mueveAlz(e); return; }
    if (arr.tipo === "rul") { let s = -1; if (rul && arr.mov > 10) rul.pos.forEach((p, i) => { if (Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 38) s = i; }); if (rul && s !== rul.sobre) { rul.sobre = s; rul.bs.forEach((b, i) => b.classList.toggle("sobre", i === s)); } return; }
    if (arr.tipo === "herr") { const h = herrM; if (!h) return; const [hx, hz] = aMetros(e.clientX, e.clientY); if (h.fase === 0) { h.cur = iman(hx, hz, null); h.puesto = true; } else h.b = puntoB(hx, hz);
      const pt = h.fase === 0 ? h.cur : h.b, pg = pt[2] === "esquina" || pt[2] === "mitad" ? pt[0].toFixed(3) + "," + pt[1].toFixed(3) : ""; if (pg && pg !== h.pg) vibra(); h.pg = pg; ponLupa(e, pt[0], pt[1]); pinta(); return; }
    if (arr.tipo === "plano") { const [u, w] = enLienzo(e.clientX, e.clientY); aMano = true; cx = arr.x0 - (u - lz.width / 2) / esc; cz = arr.z0 - (w - lz.height / 2) / esc; pinta(); return; }
    const [x, z] = aMetros(e.clientX, e.clientY);
    if (arr.tipo === "mueve") {
      for (const i of arr.ini) { const c = porK(i.k); if (c) { c.x = i.x + x - arr.x0; c.z = i.z + z - arr.z0; } }
      const pg = pegaMuros(arr.ks); if (pg) { for (const k of arr.ks) { const c = porK(k); if (c) { c.x += pg.dx; c.z += pg.dz; } } if (!arr.pegado) vibra(); }      // la punta de la pared se pega a la de otra
      arr.pegado = pg ? [pg.x, pg.z, pg.que] : null;
      const mu = arr.ks.map(porK).filter(esMuroM); if (mu.length) { let p = arr.pegado, dm = 1e9; if (!p) for (const o of mu) for (const q of puntasM(o)) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < dm) { dm = d; p = q; } } ponLupa(e, p[0], p[1]); }      // la lupa enseña la punta que se está colocando
      porMover = arr.ks; mandaMueve(); }
    else if (arr.tipo === "coche") { S.pose.x = entre(arr.px + x - arr.x0, -30, 30); S.pose.z = entre(arr.pz + z - arr.z0, -30, 30); mandaCoche(); }
    else {
      const a2 = giroDe(arr.px, arr.pz, x, z); let dg = a2 - arr.ang; if (!isFinite(dg)) dg = 0; while (dg > Math.PI) dg -= 2 * Math.PI; while (dg < -Math.PI) dg += 2 * Math.PI; arr.ang = a2;
      const ref = arr.tipo === "gira" ? porK(elegida) : null; dg = imanCuartos(arr, dg, ref ? ref.g : S.pose.g, false);      // engancha al pasar por 0, 90, 180 y 270 grados, una vez cada uno
      if (arr.tipo === "gira") { girando(arr.px, arr.pz, arr.ks, dg); porMover = arr.ks; mandaMueve(); } else { S.pose.g += dg; mandaCoche(); }
    }
    pinta();
  });
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId)) return;
    quitaLupa();
    if (arr && arr.tipo === "pellizco") {                           // al levantar un dedo del pellizco, el otro sigue desplazando el plano
      if (dedos.size === 1) { const [id, d] = [...dedos.entries()][0], [x, z] = aMetros(d.x, d.y); arr = { tipo: "plano", id, mov: 99, x0: x, z0: z, cx0: d.x, cy0: d.y, ks: [] }; } else if (!dedos.size) arr = null;
      return;
    }
    if (!arr || e.pointerId !== arr.id) return;
    clearTimeout(pulsaT);
    if (String(arr.tipo).startsWith("alz")) { sueltaAlz(e); return; }
    if (arr.tipo === "rul") { const i = rul ? rul.sobre : -1; arr = null; if (i >= 0) eligeRul(i); pinta(); return; }      // sin elegir nada, la ruleta se queda para tocarla
    if (arr.tipo === "herr") { const a = arr, [hx, hz] = aMetros(e.clientX, e.clientY); arr = null; if (e.type === "pointerup") tocaHerr(a, hx, hz, a.mov <= 6); pinta(); return; }
    if (arr.tipo === "mueve" && arr.quitaSiToque && arr.mov <= 4 && e.type === "pointerup") { const k = arr.quitaSiToque; S.sel = S.sel.filter((q) => q !== k); elegida = S.sel[S.sel.length - 1] || 0; canal.manda({ t: "elige", k, mas: 1 }); botones(); }
    if (arr.tipo === "plano" && arr.mov <= 4 && e.type === "pointerup") { if (elegida) elige(0); else planoGrande(false); }      // un toque en el suelo suelta lo elegido; otro más encoge el plano
    acaba();
  };
  lz.addEventListener("pointerup", suelta); lz.addEventListener("pointercancel", suelta);
  lz.addEventListener("wheel", (e) => {                              // con ratón (pruebas en el ordenador): la rueda acerca el plano
    e.preventDefault(); const [u, w] = enLienzo(e.clientX, e.clientY), x = cx + (u - lz.width / 2) / esc, z = cz + (w - lz.height / 2) / esc;
    esc = entre(esc * Math.exp(-e.deltaY * 0.0015), 5 * dpr, 700 * dpr); cx = x - (u - lz.width / 2) / esc; cz = z - (w - lz.height / 2) / esc; aMano = true; pinta();
  }, { passive: false });
  $("bEncuadra").addEventListener("click", () => { aMano = false; ajusta = true; pinta(); });
  $("bSigue").addEventListener("click", () => { sigue = !sigue; try { localStorage.setItem("mando.sigue", sigue ? "1" : "0"); } catch (err) { /* sin memoria */ } pintaSigue(); ajusta = true; pinta(); }); pintaSigue();

  // ---------- Bola de vista ----------
  const lb = $("bola"), gb = lb.getContext("2d"); let arB = null, pomos = []; const dedosB = new Map();
  const EJES = () => { const fX = Math.sin(S.frente), fZ = Math.cos(S.frente); return [["F", fX, 0, fZ, "#ffb224"], ["T", -fX, 0, -fZ, "#b48cff"], ["D", -fZ, 0, fX, "#ff6b6b"], ["I", fZ, 0, -fX, "#3fd6d0"], ["A", 0, 1, 0, "#e8edf2"]]; };
  function pintaBola() {
    const lado = lb.getBoundingClientRect().width, W = Math.round(lado * dpr); if (!W) return; if (lb.width !== W) { lb.width = W; lb.height = W; }
    const u = dpr * Math.max(1, lado / 190), c = W / 2, R = W * 0.37, sa = Math.sin(cam.az), ca = Math.cos(cam.az), sp = Math.sin(cam.pol), cp = Math.cos(cam.pol);
    // lo que ve la cámara: derecha, arriba y "hacia quien mira"
    const pr = (x, y, z) => [c + (x * ca - z * sa) * R, c - (-x * cp * sa + y * sp - z * cp * ca) * R, x * sp * sa + y * cp + z * sp * ca];
    gb.clearRect(0, 0, W, W);
    const f = gb.createRadialGradient(c - R * 0.35, c - R * 0.45, R * 0.1, c, c, R * 1.05); f.addColorStop(0, "rgba(70,80,92,0.9)"); f.addColorStop(1, "rgba(14,17,20,0.95)");
    gb.beginPath(); gb.arc(c, c, R * 1.04, 0, 7); gb.fillStyle = f; gb.fill(); gb.lineWidth = u; gb.strokeStyle = "rgba(232,237,242,0.28)"; gb.stroke();
    const anillo = (fn) => { for (let i = 0; i < 48; i++) { const a = fn(i / 48 * Math.PI * 2), b = fn((i + 1) / 48 * Math.PI * 2), p = pr(...a), q = pr(...b); gb.beginPath(); gb.moveTo(p[0], p[1]); gb.lineTo(q[0], q[1]); gb.strokeStyle = "rgba(232,237,242," + (p[2] + q[2] > 0 ? 0.34 : 0.1) + ")"; gb.stroke(); } };
    const fX = Math.sin(S.frente), fZ = Math.cos(S.frente); gb.lineWidth = u * 0.8;
    anillo((a) => [Math.cos(a), 0, Math.sin(a)]); anillo((a) => [fX * Math.cos(a), Math.sin(a), fZ * Math.cos(a)]); anillo((a) => [-fZ * Math.cos(a), Math.sin(a), fX * Math.cos(a)]);
    // la escena en pequeño: el objeto y las figuras sobre el suelo de la bola, cada una con su color (el de su grupo o su marca)
    let alc = Math.max(S.obj.coche ? 3 : 1, S.obj.largo * 0.6, Math.hypot(S.pose.x, S.pose.z) + S.obj.largo / 2); for (const o of S.cosas) if (!o.oc && o.forma !== "suelo") alc = Math.max(alc, Math.hypot(o.x, o.z) + radio(o)); const k = 0.92 / alc;
    const caja = (x, z, gi, L, A, col, ancho) => { const co = Math.cos(gi), si = Math.sin(gi), es = [[-L / 2, -A / 2], [L / 2, -A / 2], [L / 2, A / 2], [-L / 2, A / 2]].map(([a, b]) => pr((x + a * co + b * si) * k, 0, (z - a * si + b * co) * k)); gb.beginPath(); es.forEach((p, i) => (i ? gb.lineTo(p[0], p[1]) : gb.moveTo(p[0], p[1]))); gb.closePath(); gb.strokeStyle = col; gb.lineWidth = ancho * u; gb.stroke(); };
    caja(S.pose.x, S.pose.z, S.pose.g, S.obj.largo, S.obj.ancho, "#e9eef2", 1.4);
    for (const o of S.cosas) { if (o.oc || o.forma === "suelo") continue; const col = o.k === elegida ? "#ffffff" : o.color || "#9fb6d0"; if (o.forma === "coche") caja(o.x, o.z, o.g, o.caja[2] - o.caja[0], o.caja[3] - o.caja[1], col, 1); else { const p = pr(o.x * k, 0, o.z * k); gb.beginPath(); gb.arc(p[0], p[1], 2.4 * u, 0, 7); gb.fillStyle = col; gb.fill(); } }
    // los cinco puntos: frente, trasera, derecha, izquierda y arriba
    pomos = EJES().map(([n, x, y, z, col]) => { const p = pr(x, y, z); return { n, x: p[0], y: p[1], d: p[2], col }; }).sort((a, b) => a.d - b.d);
    for (const p of pomos) { const r = (p.d > 0 ? 9.5 : 7) * u; gb.globalAlpha = p.d > 0 ? 1 : 0.5; gb.beginPath(); gb.arc(p.x, p.y, r, 0, 7); gb.fillStyle = p.col; gb.fill(); gb.fillStyle = "#14171a"; gb.font = "600 " + r * 1.1 + "px system-ui, sans-serif"; gb.textAlign = "center"; gb.textBaseline = "middle"; gb.fillText(p.n, p.x, p.y + u * 0.5); gb.globalAlpha = 1; }
    gb.textBaseline = "alphabetic";
  }
  const enPomo = (e) => { const r = lb.getBoundingClientRect(), x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr, u = dpr * Math.max(1, r.width / 190); let m = ""; for (const p of pomos) if (Math.hypot(p.x - x, p.y - y) < 14 * u) m = p.n; return m; };
  lb.addEventListener("pointerdown", (e) => {
    e.preventDefault(); try { lb.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    dedosB.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedosB.size === 2) { const [a, b] = [...dedosB.values()]; arB = { dos: true, d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, r0: cam.r, mov: 99 }; return; }      // dos dedos en la bola: acercar y alejar
    if (dedosB.size === 1) { const r = lb.getBoundingClientRect(), lado = e.clientX < r.left + r.width / 2 ? 1 : -1, a = arB = { id: e.pointerId, x: e.clientX, y: e.clientY, mov: 0, pomo: enPomo(e), lado, gira: 0, t: 0 };
      a.t = setTimeout(() => { if (arB !== a || a.mov > 4) return; a.gira = 1; let t0 = performance.now(); (function sigue() { if (arB !== a) return; const t1 = performance.now(); cam.az += lado * 1.5 * Math.min(0.05, (t1 - t0) / 1000); t0 = t1; mandaCam(); pinta(); requestAnimationFrame(sigue); })(); }, 240); }
  });
  lb.addEventListener("pointermove", (e) => {
    const d = dedosB.get(e.pointerId); if (!d || !arB) return; d.x = e.clientX; d.y = e.clientY;
    if (arB.dos) { const [a, b] = [...dedosB.values()]; if (!b) return; cam.r = entre(arB.r0 * arB.d0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1), S.lim.rMin, S.lim.rMax); ponZoom(); mandaCam(); pinta(); return; }
    if (e.pointerId !== arB.id) return; const dx = e.clientX - arB.x, dy = e.clientY - arB.y, sens = 2.1 / (lb.getBoundingClientRect().width || 150); arB.x = e.clientX; arB.y = e.clientY; arB.mov += Math.abs(dx) + Math.abs(dy);
    if (arB.mov > 4 && !arB.gira) { cam.az -= dx * sens; cam.pol = entre(cam.pol - dy * sens, S.lim.polMin, S.lim.polMax); mandaCam(); pinta(); }
  });
  const sueltaB = (e) => {
    if (!dedosB.delete(e.pointerId) || !arB) return;
    if (arB.dos) { if (!dedosB.size) { mandaCam.ya(); arB = null; } return; }
    if (e.pointerId !== arB.id) return;
    clearTimeout(arB.t);
    if (arB.gira) mandaCam.ya(); else if (arB.mov <= 4 && e.type === "pointerup") { if (arB.pomo) canal.manda({ t: "vista", eje: arB.pomo }); else { cam.az += arB.lado * Math.PI / 12; mandaCam.ya(); pinta(); } } else if (arB.mov > 4) mandaCam.ya();
    arB = null;
  };
  lb.addEventListener("pointerup", sueltaB); lb.addEventListener("pointercancel", sueltaB);
  const ponZoom = () => {};                                          // ya no hay barra de acercar: se hace con dos dedos (en una mitad o en la bola)

  // ---------- Botones de lo elegido (salen sobre el plano grande) ----------
  function botones() {
    const c = porK(elegida), obj = elegida === OBJ, hay = enlazado && !S.demo && (obj ? puedeCoche() : !!c), gira = hay && (obj || !c.fija);
    $("barraSel").hidden = !hay; $("bIzq").disabled = $("bDer").disabled = !gira; $("bCopia").hidden = $("bOjo").hidden = $("bCandado").hidden = obj; $("bTalla").hidden = obj || !(c && c.tam) || !!(c && c.fija);
    if (c) { const l = grupoDe(c), oc = l.every((o) => o.oc), fj = l.every((o) => o.fija); $("bOjo").innerHTML = icoDe(oc ? "ojoNo" : "vista"); $("bOjo").setAttribute("aria-pressed", String(oc)); $("bCandado").innerHTML = icoDe(fj ? "candado" : "candadoAbierto"); $("bCandado").setAttribute("aria-pressed", String(fj)); }
    const q = $("bQuita"); q.innerHTML = icoDe(obj ? "sitio" : "borrar"); q.title = obj ? "Coche a su sitio" : "Quitar"; q.setAttribute("aria-label", q.title); q.disabled = obj ? !(movido() || S.man.hay) || !!S.man.viva : !c;
    const m = S.man || {}, hm = enlazado && !S.demo && !!m.hay; $("barraMan").hidden = !hm;      // la barra de la maniobra: mientras haya una puesta (de muestra, calculada o guardada)
    if (hm) { $("mPausa").innerHTML = icoDe(m.viva ? "pausa" : "sigue"); $("mBucle").setAttribute("aria-pressed", String(!!m.bucle)); }
    $("barraCond").hidden = !(enlazado && S.cond); if (!!S.cond !== condAntes) { condAntes = !!S.cond; padAntes = ""; pintaCond(null); if (!condAntes) clearInterval(tPad); }      // conduciendo: rebobinar, guardar y salir
  }
  let condAntes = false;
  const giraElegida = (d) => {
    if (elegida === OBJ) { if (!puedeCoche()) return; S.pose.g += d; miaPose = performance.now() + 400; mandaCoche.ya(); pinta(); return; }
    { const P = pivoteM(porK(elegida)); if (P) { angM = { P, k: elegida, t: performance.now() + 2500 }; setTimeout(pinta, 2600); } }
    if (porK(elegida)) canal.manda({ t: "gira", k: elegida, d });    // lo hace el visor (gira el grupo entero si va en grupo) y contesta con cómo ha quedado
  };
  const quitaElegida = () => { if (elegida === OBJ) { miaPose = 0; canal.manda({ t: "coche", casa: 1 }); } else if (elegida) { canal.manda({ t: "quita", k: elegida }); elegida = 0; } botones(); pinta(); };
  $("bIzq").addEventListener("click", () => giraElegida(Math.PI / 12)); $("bDer").addEventListener("click", () => giraElegida(-Math.PI / 12));
  $("bQuita").addEventListener("click", quitaElegida); $("bCopia").addEventListener("click", () => { if (elegida > 0) canal.manda({ t: "copia", k: elegida }); });
  const cambiaElegida = (campo, orden) => { const c = porK(elegida); if (!c) return; const l = grupoDe(c), si = !l.every((o) => o[campo]); for (const o of l) o[campo] = si ? 1 : 0; canal.manda({ t: orden, k: elegida, si: si ? 1 : 0 }); botones(); pinta(); };      // ver/ocultar y bloquear/soltar: a lo elegido o a su grupo entero
  $("bTalla").addEventListener("click", () => abreTalla());
  $("bOjo").addEventListener("click", () => cambiaElegida("oc", "oculta")); $("bCandado").addEventListener("click", () => cambiaElegida("fija", "fija"));
  for (const [id, op] of [["mInicio", "inicio"], ["mRetro", "retro"], ["mPausa", "pausa"], ["mAvanza", "avanza"], ["mBucle", "bucle"]]) $(id).addEventListener("click", () => canal.manda({ t: "man", op }));
  $("mQuita").addEventListener("click", () => canal.manda({ t: "maniobra", tipo: "" }));
  { let tReb = 0; const reb = (si) => { clearInterval(tReb); canal.manda({ t: "rebob", si: si ? 1 : 0 }); if (si) tReb = setInterval(() => canal.manda({ t: "rebob", si: 1 }, true), 200); $("cReb").setAttribute("aria-pressed", String(!!si)); };
    $("cReb").addEventListener("pointerdown", (e) => { e.preventDefault(); try { $("cReb").setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } reb(true); }); for (const n of ["pointerup", "pointercancel"]) $("cReb").addEventListener(n, () => reb(false)); }
  $("cGuarda").addEventListener("click", () => { canal.manda({ t: "guardaMan" }); tostada("Maniobra guardada: está en Menú › Maniobras › Guardadas", "si", 4000); });
  $("cSale").addEventListener("click", () => canal.manda({ t: "conduce", si: 0 }));

  // ---------- Hojas ----------
  // (montaHoja, cierraHoja y pulsa están arriba, fuera de inicia: también los usa la pantalla del código)

  // Añadir: el catálogo lo manda el visor, así que lo que se añada al visor aparece aquí sin tocar el mando.
  const CATS = { personas: "Personas", ninos: "Niños", perros: "Perros", maletas: "Maletas", bebe: "Bebé", calle: "Calle", varios: "Cosas", medida: "A medida", coches: "Coches", vehiculos: "Vehículos" };
  // Añadir: una pestaña por familia (las mismas que el botón "+") y dentro una casilla por cosa, con su figura. Se cambia de pestaña tocándola o pasando el dedo de lado.
  const minis = new Map(), imgDe = (d) => d.mini ? "../flycase/coches/mini/" + d.mini + ".png" : minis.get(d.id) || "";
  let pestana = "", pasaPestana = null, minisPedidas = false;
  const pideMinis = () => { if (!minisPedidas && enlazado && cat.length) { minisPedidas = true; canal.manda({ t: "minis" }); } };      // las figuras se piden la primera vez que se va a añadir algo: así el mando arranca antes
  function abreAnade(aCat) {
    const y = montaHoja("anade", "Añadir"); pasaPestana = null; pideMinis();
    if (!cat.length) { cuerpo.append(el("p", { textContent: enlazado ? "El visor todavía está cargando las figuras. Espera un momento." : "Todavía no hay enlace con la pantalla." })); return; }
    const por = new Map(); for (const d of cat) { const k = OBRA[d.id] ? "construir" : JUNTA[d.cat] || d.cat; if (!por.has(k)) por.set(k, []); por.get(k).push(d); }
    const tabs = CATS_FAN.filter(([k]) => por.has(k)); for (const k of por.keys()) if (!tabs.some((q) => q[0] === k)) tabs.push([k, CATS[k] || k, "lista"]);
    const mismo = typeof aCat !== "string" && por.has(pestana); if (typeof aCat === "string" && por.has(aCat)) pestana = aCat; if (!por.has(pestana)) pestana = tabs[0][0];
    chips.hidden = false;
    const pinta = (arriba) => {
      chips.textContent = ""; cuerpo.textContent = ""; const ico = (tabs.find((q) => q[0] === pestana) || [])[2] || "lista";
      for (const [k, nom] of tabs) { const b = pulsa(nom, () => { pestana = k; pinta(true); }, k === pestana); chips.append(b); if (k === pestana) chips.scrollLeft = b.offsetLeft - chips.clientWidth / 2 + b.offsetWidth / 2; }
      const reja = el("div", { className: "reja" });
      for (const d of por.get(pestana)) {
        const b = el("button", { type: "button", className: "ficha" }), u = imgDe(d), hueco = el("div", { className: "sinFoto" }), im = el("img", { alt: "" }); hueco.innerHTML = icoDe(OBRA[d.id] ? OBRA[d.id][1] : ico); im.dataset.id = d.id; if (u) { im.src = u; hueco.hidden = true; } else im.hidden = true;
        b.append(hueco, im, el("span", { textContent: OBRA[d.id] ? OBRA[d.id][0] : d.nombre })); if (d.medida) b.append(el("small", { textContent: d.medida }));
        b.addEventListener("click", () => { cierraHoja(); anade(d); }); reja.append(b);
      }
      cuerpo.append(reja); cuerpo.scrollTop = arriba ? 0 : y;
    };
    pasaPestana = (d) => { const i = tabs.findIndex((q) => q[0] === pestana), j = i + d; if (j < 0 || j >= tabs.length) return; pestana = tabs[j][0]; pinta(true); };
    pinta(!mismo);
  }
  { let s = null; cuerpo.addEventListener("pointerdown", (e) => { s = hojaViva === "anade" ? { x: e.clientX, y: e.clientY } : null; });      // pasar el dedo de lado: la pestaña de al lado
    cuerpo.addEventListener("pointerup", (e) => { if (!s || !pasaPestana) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; s = null; if (Math.abs(dx) > 56 && Math.abs(dx) > 1.8 * Math.abs(dy)) { sinClic = performance.now() + 400; pasaPestana(dx < 0 ? 1 : -1); } }); }

  // Escenas: maniobras del coche, aparcamientos ya montados y ayudas (cuadrícula, medidas, demostración).
  function abreEscenas() {
    const y = montaHoja("escenas", "Escenas"), orden = (m) => () => canal.manda(m), fila = (...b) => el("div", { className: "fila" }, ...b);
    if (S.demo) { cuerpo.append(el("p", { textContent: "El visor se está enseñando solo." }), fila(pulsa("Parar la demostración", orden({ t: "demo", si: 0 }), true))); return; }
    if (S.puede.maniobras) {
      const m = S.man.hay ? S.man.tipo || "otra" : "", man = (tipo, texto, menor) => pulsa(texto, orden({ t: "maniobra", tipo: m === tipo ? "" : tipo }), m === tipo, menor);
      cuerpo.append(el("h3", { textContent: "Maniobras del coche" }), fila(man("giro", "Círculo de giro", "el coche da la vuelta entera"), man("linea", "Aparcar en línea", "sale y entra marcha atrás"), man("calle", "Dar la vuelta en una calle"),
        Object.assign(pulsa(m ? "Quitar la maniobra" : "Coche a su sitio", orden(m ? { t: "maniobra", tipo: "" } : { t: "coche", casa: 1 })), { disabled: !m && !movido() })));
    }
    if (S.puede.aparcar) {
      const ap = (tipo, texto) => pulsa(texto, orden({ t: "aparca", tipo: S.apar === tipo ? "" : tipo }), S.apar === tipo);
      cuerpo.append(el("h3", { textContent: "Aparcamientos" }), fila(ap("bateria", "En batería"), ap("linea", "En línea"), ap("espiga", "En espiga"), ap("garaje", "Plaza de garaje")));
      if (S.apar) cuerpo.append(el("div", { className: "fila", style: "margin-top:8px" }, pulsa("Quitar el aparcamiento", orden({ t: "aparca", tipo: "" }))));
    }
    const ay = []; if (S.puede.cuad) ay.push(pulsa("Cuadrícula", orden({ t: "cuad", si: S.cuad ? 0 : 1 }), S.cuad, "suelo de cuadros de 1 m")); if (S.puede.medidas) ay.push(pulsa("Medidas", orden({ t: "medidas", si: S.med ? 0 : 1 }), S.med, "cotas y ficha"));
    if (S.puede.demo) ay.push(pulsa("Demostración", () => { if (confirm("La demostración enseña el visor sola y, al acabar, quita las figuras que haya puestas. ¿Empezar?")) canal.manda({ t: "demo", si: 1 }); }, false, "el visor se enseña solo"));
    if (ay.length) cuerpo.append(el("h3", { textContent: "Ayudas" }), fila(...ay));
    if (!cuerpo.children.length) cuerpo.append(el("p", { textContent: "Este visor no tiene escenas." }));
    cuerpo.scrollTop = y;
  }

  // Datos del enlace (al tocar la pastilla de arriba).
  // Tamaño de lo elegido (pared, bulto, techo, plaza…): una barra por medida. Lo que se mueve en el mando se ve al momento en la pantalla grande.
  function abreTalla() {
    const c = porK(elegida); if (!c || !c.tam) return; montaHoja("talla", "Tamaño · " + (c.nom || "")); const T = Object.assign({}, c.tam), muro = c.id === "pared" || c.id === "bordillo";
    let tEnvio = 0; const manda = () => { clearTimeout(tEnvio); tEnvio = setTimeout(() => canal.manda({ t: "talla", k: c.k, a: T.a, f: T.f, h: T.h == null ? undefined : T.h, y: T.y == null ? undefined : T.y }), 70); };
    const texto = (v) => v >= 1 ? v.toFixed(2).replace(".", ",") + " m" : Math.round(v * 100) + " cm";
    const barra = (campo, nombre, min, max, paso) => { if (T[campo] == null) return; const r = el("input", { type: "range", min, max: Math.max(max, Math.ceil(T[campo] * 2)), step: paso, value: T[campo] }), o = el("output", { textContent: texto(T[campo]) });
      r.addEventListener("input", () => { T[campo] = +r.value; o.textContent = texto(T[campo]); manda(); }); cuerpo.append(el("div", { className: "talla" }, el("span", { textContent: nombre }), r, o)); };
    if (c.tam.tec) { const f3 = el("div", { className: "talla3" }); for (const [k, tx] of [["plano", "Plano"], ["agua", "Un agua"], ["aguas", "Dos aguas"]]) { const b = el("button", { type: "button", textContent: tx, className: c.tam.tec === k ? "puesto" : "" }); b.addEventListener("click", () => { canal.manda({ t: "techo", k: c.k, tipo: k }); cierraHoja(); }); f3.append(b); } cuerpo.append(f3); const aj = el("div", { className: "talla3" }), ba = el("button", { type: "button", textContent: "Ajustar a las paredes de debajo" }); ba.addEventListener("click", () => { canal.manda({ t: "techo", k: c.k, tipo: "ajusta" }); cierraHoja(); }); aj.append(ba); cuerpo.append(aj); }      // el techo: plano, a un agua o a dos
    barra("a", muro ? "Largo" : "Ancho", 0.1, 10, 0.05); barra("f", muro ? "Grosor" : "Fondo", muro ? 0.05 : 0.1, muro ? 1 : 10, muro ? 0.01 : 0.05); barra("h", "Alto", 0.02, 4, 0.01); barra("y", "Del suelo", 0, 5, 0.05);
  }
  // Puntos de interés del visor: una lista para saltar a cada uno (y volver a verlo entero). Se queda abierta para ir de uno a otro.
  function abrePuntos() {
    const y = montaHoja("puntos", "Puntos de interés"), bot = S.bot || [], fila = el("div", { className: "fila" });
    const vuelve = bot.find((b) => b.g === "x"); if (vuelve) cuerpo.append(el("div", { className: "fila" }, pulsa(vuelve.t, () => canal.manda({ t: "boton", k: vuelve.k }), true)));
    for (const b of bot.filter((q) => q.g === "z")) fila.append(pulsa(b.t, () => canal.manda({ t: "boton", k: b.k })));
    if (!fila.children.length) cuerpo.append(el("p", { textContent: "Este visor no tiene puntos de interés." })); else cuerpo.append(el("h3", { textContent: "Acercarse a…" }), fila);
    cuerpo.scrollTop = y;
  }
  async function abreEnlace() {
    montaHoja("enlace", "Enlace con la pantalla");
    const linea = (a, b) => el("p", {}, a + ": ", el("b", { textContent: b })), pRuta = linea("Camino", "…");
    cuerpo.append(linea("Estado", enlazado ? "enlazado" : textoEstado), linea("Código", salaBonita(sala)), linea("Ida y vuelta", ida ? ida.toFixed(ida < 10 ? 1 : 0).replace(".", ",") + " ms" : "sin medir"), pRuta);
    if (versionVisor !== VERSION) cuerpo.append(el("p", { textContent: "El visor y el mando son de versiones distintas (" + versionVisor + " y " + VERSION + "). Si algo no responde, recarga las dos páginas." }));
    cuerpo.append(el("div", { className: "fila" }, pulsa("Volver a conectar", () => { canal.retoma(); cierraHoja(); }), pulsa("Poner otro código", otroCodigo)));
    if (!comoApp()) cuerpo.append(el("div", { className: "fila", style: "margin-top:8px" }, pulsa("Pantalla completa y aplicación", abreApp)));
    const r = enlazado ? await canal.ruta() : ""; pRuta.lastChild.textContent = r || (enlazado ? "sin dato" : "sin enlace");
  }
  elEstado.addEventListener("click", abreEnlace);

  // ---------- Avisos cortos (el veredicto de "calcular cómo aparcar", por ejemplo) ----------
  let tT = 0; function tostada(texto, clase, ms) { const t = $("tostada"); t.textContent = texto; t.className = clase || ""; t.hidden = false; clearTimeout(tT); tT = setTimeout(() => { t.hidden = true; }, ms || 5000); }
  $("tostada").addEventListener("click", () => { $("tostada").hidden = true; });

  // ---------- Plano pequeño o grande: al tocarlo se agranda y entonces lo que se toca es el plano; al encogerlo vuelven los mandos de las dos mitades ----------
  const grande = () => document.body.classList.contains("planoGrande");
  function planoGrande(si) { document.body.classList.toggle("planoGrande", si); $("bPlano").textContent = si ? "⤡ Encoger" : "⤢"; aMano = false; ajusta = true; botones(); const t0 = performance.now(); (function sigue() { pinta(); if (performance.now() - t0 < 340) setTimeout(sigue, 30); })(); }
  $("planoTapa").addEventListener("click", () => planoGrande(true)); $("bPlano").addEventListener("click", () => planoGrande(!grande()));

  // ---------- La bola se lleva de sitio cogiéndola del asa; se acuerda de dónde se dejó ----------
  const bc = $("bolaCaja"), asa = $("bolaAsa"); let asaA = null, bolaEn = null;
  const ponBola = () => { if (!bolaEn) return; const w = bc.offsetWidth || 92; bc.style.left = entre(bolaEn[0] * innerWidth, 8, innerWidth - w - 8) + "px"; bc.style.top = entre(bolaEn[1] * innerHeight, document.querySelector("header").offsetHeight + 2, innerHeight - w - 8) + "px"; bc.style.right = "auto"; };
  try { const q = JSON.parse(localStorage.getItem("mando.bola") || "null"); if (Array.isArray(q) && q.length === 2) { bolaEn = q; ponBola(); } } catch (err) { /* sin sitio guardado */ }
  asa.addEventListener("pointerdown", (e) => { e.preventDefault(); try { asa.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } const r = bc.getBoundingClientRect(); asaA = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top }; });
  asa.addEventListener("pointermove", (e) => { if (!asaA || e.pointerId !== asaA.id) return; bolaEn = [(e.clientX - asaA.dx) / innerWidth, (e.clientY - asaA.dy) / innerHeight]; ponBola(); pinta(); });
  const asaFin = (e) => { if (!asaA || e.pointerId !== asaA.id) return; asaA = null; if (bolaEn) { try { localStorage.setItem("mando.bola", JSON.stringify(bolaEn)); } catch (err) { /* no se guarda */ } } };
  asa.addEventListener("pointerup", asaFin); asa.addEventListener("pointercancel", asaFin); window.addEventListener("resize", ponBola);

  // ---------- Las dos mitades: un dedo a la izquierda desplaza la vista (como el clic derecho), a la derecha la gira (como el izquierdo). ----------
  // Los dos a la vez valen: uno en cada lado se desplaza mientras se mira. Dos dedos en el mismo lado acercan y alejan.
  const tq = $("toque"), mIzq = tq.querySelector(".izq"), mDer = tq.querySelector(".der"), dT = new Map(); let pan = null, pzT = null;
  const mandaPan = grifo((fin) => { if (pan) canal.manda({ t: "pan", g: pan.g, sx: +pan.sx.toFixed(4), sy: +pan.sy.toFixed(4) }, !fin); });
  const ladoDe = (x) => { const r = tq.getBoundingClientRect(); return x < r.left + r.width / 2 ? "izq" : "der"; };
  const delLado = (l) => [...dT.values()].filter((o) => o.lado === l);
  const luces = () => { mIzq.classList.toggle("viva", delLado("izq").length > 0); mDer.classList.toggle("viva", delLado("der").length > 0); };
  // Conduciendo: el dedo de la izquierda es el volante (se desliza a un lado o al otro desde donde se apoyó) y el de la derecha, la marcha (hacia arriba avanza, hacia abajo recula).
  // El mando repite la orden varias veces por segundo mientras haya un dedo puesto: si deja de hablar, el visor suelta el acelerador.
  let padAntes = "", tPad = 0; const UMBRAL = 14;
  function ponPad() {
    const p = { gas: 0, atras: 0, izq: 0, der: 0 };
    if (S.cond) for (const d of dT.values()) { if (d.lado === "izq") { if (d.x - d.x0 < -UMBRAL) p.izq = 1; else if (d.x - d.x0 > UMBRAL) p.der = 1; } else { if (d.y - d.y0 < -UMBRAL) p.gas = 1; else if (d.y - d.y0 > UMBRAL) p.atras = 1; } }
    const f = JSON.stringify(p), manda = () => canal.manda(Object.assign({ t: "pad" }, p), true);
    if (f !== padAntes) { padAntes = f; canal.manda(Object.assign({ t: "pad" }, p)); pintaCond(p); }
    clearInterval(tPad); if (p.gas || p.atras || p.izq || p.der) tPad = setInterval(manda, 200);
  }
  const rotIzq = mIzq.querySelector("span"), subIzq = mIzq.querySelector("small"), rotDer = mDer.querySelector("span"), subDer = mDer.querySelector("small");
  function pintaCond(p) {
    document.body.classList.toggle("conduce", !!S.cond);
    rotIzq.textContent = S.cond ? (p && p.izq ? "◀ Volante" : p && p.der ? "Volante ▶" : "Volante") : "Desplazar"; subIzq.textContent = S.cond ? "desliza a un lado o al otro" : "como el clic derecho";
    rotDer.textContent = S.cond ? (p && p.gas ? "▲ Avanza" : p && p.atras ? "▼ Marcha atrás" : "Marcha") : "Girar la vista"; subDer.textContent = S.cond ? "arriba avanza, abajo recula" : "como el clic izquierdo";
  }
  tq.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (!enlazado || S.demo) return; try { tq.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    const d = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, lado: ladoDe(e.clientX) }; dT.set(e.pointerId, d); const m = delLado(d.lado);
    if (S.cond) { luces(); ponPad(); return; }
    if (m.length === 2) { pzT = { lado: d.lado, d0: Math.hypot(m[0].x - m[1].x, m[0].y - m[1].y) || 1, r0: cam.r }; if (d.lado === "izq" && pan) { mandaPan.ya(); pan = null; } }
    else if (m.length === 1 && d.lado === "izq") pan = { g: Date.now(), sx: 0, sy: 0 };
    luces();
  });
  tq.addEventListener("pointermove", (e) => {
    const d = dT.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, H = tq.getBoundingClientRect().height || 300; d.x = e.clientX; d.y = e.clientY;
    if (S.cond) { ponPad(); return; }
    if (pzT && d.lado === pzT.lado) { const m = delLado(d.lado); if (m.length >= 2) { cam.r = entre(pzT.r0 * pzT.d0 / (Math.hypot(m[0].x - m[1].x, m[0].y - m[1].y) || 1), S.lim.rMin, S.lim.rMax); mandaCam(); pinta(); } return; }
    if (d.lado === "izq") { if (pan) { pan.sx += dx / H; pan.sy += dy / H; mandaPan(); } }
    else { cam.az -= dx * 2.6 / H; cam.pol = entre(cam.pol - dy * 2.6 / H, S.lim.polMin, S.lim.polMax); mandaCam(); pinta(); }
  });
  const sueltaT = (e) => {
    const d = dT.get(e.pointerId); if (!d) return; dT.delete(e.pointerId);
    if (S.cond) { luces(); ponPad(); return; }
    if (pzT && d.lado === pzT.lado) { pzT = null; mandaCam.ya(); if (d.lado === "izq" && delLado("izq").length) pan = { g: Date.now(), sx: 0, sy: 0 }; }      // el dedo que queda sigue con lo suyo
    else if (d.lado === "izq") { if (pan) { mandaPan.ya(); pan = null; } } else mandaCam.ya();
    luces();
  };
  tq.addEventListener("pointerup", sueltaT); tq.addEventListener("pointercancel", sueltaT);
  tq.addEventListener("wheel", (e) => { e.preventDefault(); if (!enlazado) return; cam.r = entre(cam.r * Math.exp(e.deltaY * 0.0012), S.lim.rMin, S.lim.rMax); mandaCam(); pinta(); }, { passive: false });      // con ratón, para probar

  // ---------- La franja del centro: deslizar el dedo arriba acerca y abajo aleja, como la rueda del ratón ----------
  // Manda lo mismo que el pellizco de dos dedos (la cámara entera, con su distancia): el visor no nota la diferencia. Una vez cogida, el dedo puede salirse de la franja.
  const rueda = $("rueda"), surcos = rueda.querySelector(".surcos"); let rz = null, rzGiro = 0;
  const zoomPor = (f) => { cam.r = entre(cam.r * f, S.lim.rMin, S.lim.rMax); mandaCam(); pinta(); };
  // Tres zonas de zoom: la del centro (más ancha que su dibujo, para no fallar) y una pegada a cada lado. Lo que manda es dónde se puso el dedo: una vez cogida, puede irse a cualquier parte de la pantalla.
  for (const z of [$("zzC"), $("zzI")]) {
    const luz = z.id === "zzC" ? rueda : z;
    z.addEventListener("pointerdown", (e) => {
      e.preventDefault(); if (!enlazado || S.demo || rz) return; try { z.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
      rz = { id: e.pointerId, y: e.clientY, luz }; luz.classList.add("viva");
    });
    z.addEventListener("pointermove", (e) => {
      if (!rz || e.pointerId !== rz.id) return; const dy = e.clientY - rz.y; if (!dy) return; rz.y = e.clientY;
      rzGiro += dy; surcos.style.backgroundPositionY = (rzGiro % 9) + "px";      // los surcos corren con el dedo, como una rueda que gira
      zoomPor(Math.exp(dy * 0.011));                                   // unos 100 px de recorrido: el triple de cerca (o de lejos)
    });
    const sueltaR = (e) => { if (!rz || e.pointerId !== rz.id) return; rz.luz.classList.remove("viva"); rz = null; mandaCam.ya(); };
    z.addEventListener("pointerup", sueltaR); z.addEventListener("pointercancel", sueltaR); z.addEventListener("contextmenu", (e) => e.preventDefault());
    z.addEventListener("wheel", (e) => { e.preventDefault(); if (!enlazado || S.demo) return; rzGiro -= Math.sign(e.deltaY) * 3; surcos.style.backgroundPositionY = (rzGiro % 9) + "px"; zoomPor(Math.exp(e.deltaY * 0.0012)); }, { passive: false });      // con ratón
  }

  // ---------- Menús de las esquinas: se mantiene el botón, sale una bandeja de casillas ordenadas y se desliza el dedo hasta la que se quiere ----------
  // (las que llevan más cosas, "▸", se abren al pararse encima). También vale tocar: un toque corto deja la bandeja abierta y se elige tocando.
  // Antes eran burbujas en abanico; con el móvil tumbado y la barra del navegador (unos 260 px de alto) se montaban unas sobre otras. La bandeja reparte
  // las casillas en filas iguales, junto al botón, y encoge lo que haga falta para caber siempre. "fan" conserva el nombre y la forma (fan.pos[i] = { x, y, it, b }).
  const ICO = { pared: '<rect x="3" y="6" width="18" height="12"/><path d="M3 10h18M3 14h18M9 6v4M15 6v4M6 10v4M12 10v4M18 10v4M9 14v4M15 14v4"/>', columna: '<path d="M7 4h10M7 20h10M9.5 4v16M14.5 4v16"/>', bordillo: '<path d="M3 16h8v-4h10"/><path d="M3 20h18"/>', rampa: '<path d="M3 19h18V8z"/><path d="M9 14.5l4-2.1"/>', plaza: '<path d="M7 19V5h10v14"/><path d="M10.5 15.5v-6h2a1.8 1.8 0 0 1 0 3.6h-2"/>', plazas: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M10 17V8h3.2a2.6 2.6 0 0 1 0 5.2H10"/>', bulto: '<rect x="5" y="7" width="14" height="12" rx="1.5"/><path d="M5 11h14M10.5 14h3"/>', techo: '<path d="M2.5 8h19M5 8v11M19 8v11"/>', techos: '<path d="M2.5 12.5L12 5l9.5 7.5"/><path d="M5.5 10.5V19h13v-8.5"/>', personas: '<circle cx="9" cy="4.6" r="2.2"/><path d="M9 7v7.2M5 10h8M9 14.2l-3.2 6M9 14.2l3.2 6"/><circle cx="18" cy="10.4" r="1.6"/><path d="M18 12.2v4.4M15.4 14h5.2M18 16.6l-2 3.6M18 16.6l2 3.6"/>', vehiculos: '<path d="M4.7 15.6H3v-3.3l2.6-.8 2.2-3.6h7l3.2 3.6 3 1v3.1h-2"/><path d="M8.7 15.6h6.3"/><circle cx="6.7" cy="15.8" r="2"/><circle cx="17" cy="15.8" r="2"/>', perros: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.3" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M12 11.5c-3 0-5.2 2.6-5.2 5 0 1.6 1.2 2.6 2.7 2.6 1 0 1.6-.5 2.5-.5s1.5.5 2.5.5c1.5 0 2.7-1 2.7-2.6 0-2.4-2.2-5-5.2-5z"/>', maletas: '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M9 8V5.5h6V8M9 12v3M15 12v3"/>', bebe: '<path d="M5 11a7 7 0 0 1 7-7v7z"/><path d="M5 11h13.5a6.6 6.6 0 0 1-6.7 5A6.6 6.6 0 0 1 5 11zM18.5 11L21 6.5"/><circle cx="8.5" cy="19" r="1.5"/><circle cx="15.5" cy="19" r="1.5"/>', calle: '<path d="M9 21V7.5A4.5 4.5 0 0 1 13.5 3H15M6.5 21h5"/><path d="M15 3h4.5l-.9 3.2h-2.7z"/>', varios: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>', medida: '<path d="M3 16.5L16.5 3 21 7.5 7.5 21zM7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>', mas: '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>', lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', atras: '<path d="M15 5l-7 7 7 7"/>', vista: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>', plano: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 12h8v7M11 5v3"/>', medidas: '<path d="M3 16.5L16.5 3 21 7.5 7.5 21zM7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>', malla: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>', maniobras: '<path d="M4 6h10M4 12h7M4 18h10"/><path d="M16 9l5 3-5 3z"/>', calcular: '<circle cx="5" cy="18.5" r="2"/><path d="M7 18.5h6.5a4 4 0 0 0 0-8H11a3 3 0 0 1 0-6h7"/><path d="M15.5 2l3 2.5-3 2.5"/>', sitio: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h4.2v-5.2h3.6v5.2H18V10"/>', borrar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', elegido: '<path d="M5 3l14 8-6 2-2 6z"/>', girar: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3.8v4.6h-4.6"/>', duplicar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', deshacer: '<path d="M8 6L3 11l5 5"/><path d="M3 11h11a5 5 0 0 1 0 10h-3"/>', rehacer: '<path d="M16 6l5 5-5 5"/><path d="M21 11H10a5 5 0 0 0 0 10h3"/>', demo: '<path d="M7 4l13 8-13 8z"/>', enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    ojoNo: '<path d="M3 3l18 18"/><path d="M10.6 5.7A10.6 10.6 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a17 17 0 0 1-3 3.8M6.2 7.4A17 17 0 0 0 2 12s3.6 6.5 10 6.5a10 10 0 0 0 4-.8"/><path d="M9.9 9.9a2.8 2.8 0 0 0 4 4"/>', candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', candadoAbierto: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-1.9"/>',
    giraIzq: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 3.8v4.6h4.6"/>', pausa: '<path d="M8 5v14M16 5v14"/>', sigue: '<path d="M7 4l13 8-13 8z"/>', inicio: '<path d="M6 5v14"/><path d="M20 5l-10 7 10 7z"/>', retro: '<path d="M12 6l-8 6 8 6zM21 6l-8 6 8 6z"/>', avanza: '<path d="M12 6l8 6-8 6zM3 6l8 6-8 6z"/>', bucle: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>', quitar: '<path d="M6 6l12 12M18 6L6 18"/>', fondo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/>', fotos: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-2.5h5L16 7"/>', punto: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>', visor: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>', guardar: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>', conducir: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 14v6.5M10.2 11.2L4 9.2M13.8 11.2l6.2-2"/>' };
  const icoDe = (k) => (ICO[k] ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICO[k] + "</svg>" : "");
  const ab = $("abanico"); let fan = null;
  function pintaFan() {
    ab.textContent = ""; for (const q of [$("bMas"), $("bMenu")]) q.classList.toggle("abierto", !!fan && fan.boton === q);
    if (!fan) { ab.hidden = true; return; } ab.hidden = false;
    const r = fan.boton.getBoundingClientRect(), W = innerWidth, n = Math.max(1, fan.items.length), sub = fan.pila.length > 0, izq = fan.izq;
    const mI = Math.max(8, $("bMenu").getBoundingClientRect().left), mD = Math.max(8, W - $("bMas").getBoundingClientRect().right);      // márgenes de los lados (cuentan la muesca del móvil)
    const mg = 8, hu = 6, p = 8, tH = 20, AT = 46, aW = sub ? AT + hu : 0;      // separación, hueco entre casillas, borde de la bandeja, alto del título y ancho de "Atrás"
    // Dos sitios posibles: al lado del botón, entre los dos botones de esquina (móvil tumbado), o encima de él, a todo lo ancho (móvil de pie).
    // Se prueba primero el que toca y con casillas anchas; si las filas no caben a lo alto, se estrechan las casillas (caben más por fila) o se cambia de sitio.
    const cabe = (x0, x1, pie, wMin) => {
      const gW = x1 - x0 - 2 * p - aW, cMax = Math.max(1, Math.floor((gW + hu) / (wMin + hu))), filas = Math.ceil(n / cMax), cols = Math.ceil(n / filas);
      return { x0, x1, pie, filas, cols, w: Math.min(88, Math.floor((gW - (cols - 1) * hu) / cols)), h: Math.min(60, Math.floor((pie - mg - 2 * p - tH - (filas - 1) * hu) / filas)) };
    };
    const sitios = [(wMin) => cabe(mI + r.width + mg, W - mD - r.width - mg, r.bottom, wMin), (wMin) => cabe(mI, W - mD, r.top - mg, wMin)]; if (W < innerHeight) sitios.reverse();
    let geo = null; for (const wMin of [76, 66, 56]) { for (const s of sitios) { const q = s(wMin); if (q.w >= 48 && (!geo || q.h > geo.h)) geo = q; if (geo && geo.h >= 46) break; } if (geo && geo.h >= 46) break; }
    if (!geo) geo = sitios[0](56); geo.h = Math.max(30, geo.h); geo.w = Math.max(40, geo.w);
    const { filas, cols, w, h } = geo, ancho = 2 * p + aW + cols * w + (cols - 1) * hu, alto = 2 * p + tH + filas * h + (filas - 1) * hu, y = geo.pie - alto; let x = izq ? geo.x0 : geo.x1 - ancho;
    // Que no tape la bola de vista (que puede estar en cualquier sitio): si la pisa, la bandeja se corre a un lado, si hay sitio.
    const bo = bc.getBoundingClientRect(), pisa = (xx) => xx < bo.right + 6 && xx + ancho > bo.left - 6 && y < bo.bottom + 6 && y + alto > bo.top - 6;
    if (pisa(x)) { const ops = (izq ? [bo.right + 6, bo.left - 6 - ancho] : [bo.left - 6 - ancho, bo.right + 6]).filter((xx) => xx >= geo.x0 - 0.5 && xx + ancho <= geo.x1 + 0.5); if (ops.length) x = ops[0]; }
    const caja = el("div", { className: "caja" }), tit = el("div", { className: "tit" }); Object.assign(caja.style, { left: x + "px", top: y + "px", width: ancho + "px", height: alto + "px" });
    tit.append(izq ? "Menú" : "Añadir"); if (sub) tit.append(" › ", el("b", { textContent: fan.titulo || "" })); tit.style.textAlign = izq ? "left" : "right"; caja.append(tit); ab.append(caja);
    ab.classList.toggle("bajo", h < 54); fan.pos = []; fan.caja = { x, y, w: ancho, h: alto };
    const pon = (it, bx, by, bw, bh, clase) => {
      const b = el("div", { className: "b" + clase + (it.apagado ? " apagado" : "") + (it.puesto ? " puesto" : "") + (it.sub ? " sub" : "") }); b.innerHTML = it.img ? "" : icoDe(it.i); if (it.img) b.append(el("img", { src: it.img, alt: "" })); b.append(el("span", { textContent: it.t }));
      Object.assign(b.style, { left: bx + "px", top: by + "px", width: bw + "px", height: bh + "px" }); ab.append(b); fan.pos.push({ x: bx + bw / 2, y: by + bh / 2, w: bw, h: bh, it, b });
    };
    const gx = x + p + (izq ? aW : 0), gy = y + p + tH;
    if (sub) pon({ t: "Atrás", i: "atras", atras: true }, izq ? x + p : x + ancho - p - AT, gy, AT, alto - 2 * p - tH, " atras");      // "Atrás": una casilla alta en el lado del botón, a mano del dedo
    fan.items.forEach((it, k) => pon(it, gx + (k % cols) * (w + hu), gy + Math.floor(k / cols) * (h + hu), w, h, ""));
  }
  const cierraFan = () => { if (!fan) return; clearTimeout(fan.tSub); fan = null; pintaFan(); };
  const enFan = (e) => { let m = -1; if (fan) fan.pos.forEach((q, i) => { if (!q.it.apagado && Math.abs(e.clientX - q.x) <= q.w / 2 + 3 && Math.abs(e.clientY - q.y) <= q.h / 2 + 3) m = i; }); return m; };      // la casilla bajo el dedo (el hueco entre dos cuenta para la más cercana)
  const enCaja = (e) => !!fan && !!fan.caja && e.clientX >= fan.caja.x && e.clientX <= fan.caja.x + fan.caja.w && e.clientY >= fan.caja.y && e.clientY <= fan.caja.y + fan.caja.h;
  const marcaFan = (i) => { if (!fan || i === fan.sobre) return; if (fan.pos[fan.sobre]) fan.pos[fan.sobre].b.classList.remove("on"); if (fan.pos[i]) fan.pos[i].b.classList.add("on"); fan.sobre = i; };
  function entraFan(it, e) {
    if (it.atras) { fan.items = fan.pila.pop(); fan.ruta.pop(); fan.titulo = fan.ruta[fan.ruta.length - 1] || ""; } else { fan.pila.push(fan.items); fan.ruta.push(it.t); fan.items = typeof it.sub === "function" ? it.sub() : it.sub; fan.titulo = it.t; }
    fan.sobre = -1; fan.ancla = e ? { x: e.clientX, y: e.clientY } : null; pintaFan(); try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { /* sin vibración */ }
  }
  let sinClic = 0; window.addEventListener("click", (e) => { if (performance.now() < sinClic) { e.stopPropagation(); e.preventDefault(); } }, true);
  function eligeFan(it) {
    if (it.sub || it.atras) { entraFan(it); return; }
    sinClic = performance.now() + 500;
    // El menú no se cierra solo (pedido por Jonathan el 26/12): se van tocando cosas (malla, medidas, fondo…) y se cierra tocando fuera o su botón.
    // Solo lo cierran las casillas que abren otra cosa encima (una lista, conducir, la demostración). La bandeja de "+" sí se cierra al añadir.
    if (it.queda || (fan.izq && !it.cierra)) { it.h(); it.puesto = !it.puesto; fan.sobre = -1; pintaFan(); return; }
    cierraFan(); it.h();
  }
  function rehaceFan() {                                             // con el menú abierto, lo que cuenta el visor (qué está puesto) se ve al momento
    if (!fan || fan.gesto || !fan.izq || !fan.lista) return; let items = fan.lista(); const pila = [], ruta = [];
    for (const t of fan.ruta) { const it = items.find((q) => q.t === t); if (!it || !it.sub) break; pila.push(items); ruta.push(t); items = typeof it.sub === "function" ? it.sub() : it.sub; }
    fan.items = items; fan.pila = pila; fan.ruta = ruta; fan.titulo = ruta[ruta.length - 1] || ""; fan.sobre = -1; pintaFan();
  }
  for (const [id, lista] of [["bMas", () => itemsMas()], ["bMenu", () => itemsMenu()]]) { const b = $(id);
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!enlazado) return; if (fan && !fan.gesto && fan.boton === b) { cierraFan(); return; }      // con la bandeja abierta, tocar su botón la cierra
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
      if (id === "bMas") pideMinis();
      fan = { boton: b, izq: id === "bMenu", lista, ruta: [], items: lista(), pila: [], id: e.pointerId, x0: e.clientX, y0: e.clientY, gesto: true, sobre: -1, mov: 0, ult: e }; pintaFan(); }); }
  window.addEventListener("pointermove", (e) => {
    if (!fan || !fan.gesto || e.pointerId !== fan.id) return; fan.ult = e; fan.mov = Math.max(fan.mov, Math.hypot(e.clientX - fan.x0, e.clientY - fan.y0));
    if (fan.ancla) { if (Math.hypot(e.clientX - fan.ancla.x, e.clientY - fan.ancla.y) < 16) return; fan.ancla = null; }      // recién abierto un submenú, el dedo tiene que moverse para elegir (así no se cuela lo que cae debajo)
    const i = enFan(e); if (i === fan.sobre) return; marcaFan(i); clearTimeout(fan.tSub); const it = i >= 0 && fan.pos[i].it;
    if (it && (it.sub || it.atras)) fan.tSub = setTimeout(() => { if (fan && fan.gesto && fan.sobre === i) entraFan(it, fan.ult); }, 280);
  }, true);
  const finFan = (e) => {
    if (!fan || !fan.gesto || e.pointerId !== fan.id) return; clearTimeout(fan.tSub); fan.gesto = false; if (e.type === "pointercancel") { cierraFan(); return; }
    const i = fan.ancla ? -1 : enFan(e); if (i >= 0) eligeFan(fan.pos[i].it); else if (fan.mov > 34 && !fan.ancla) cierraFan();      // un toque corto lo deja abierto para elegir tocando
  };
  window.addEventListener("pointerup", finFan, true); window.addEventListener("pointercancel", finFan, true);
  ab.addEventListener("pointerdown", (e) => { if (!fan || fan.gesto) return; e.preventDefault(); const i = enFan(e); if (i >= 0) eligeFan(fan.pos[i].it); else if (!enCaja(e)) { sinClic = performance.now() + 500; cierraFan(); } });      // tocar fuera de la bandeja la cierra
  window.addEventListener("resize", () => { if (fan) { fan.sobre = -1; pintaFan(); } });

  const OBRA = { pared: ["Pared", "pared"], columna: ["Columna", "columna"], bordillo: ["Bordillo", "bordillo"], rampa: ["Rampa", "rampa"], plaza: ["Plaza", "plaza"], mueble: ["Bulto", "bulto"], techo: ["Techo", "techo"], tejado: ["Tejado", "techos"] };
  const CATS_FAN = [["construir", "Construir", "pared"], ["personas", "Personas", "personas"], ["vehiculos", "Vehículos", "vehiculos"], ["perros", "Perros", "perros"], ["maletas", "Maletas", "maletas"], ["bebe", "Bebé", "bebe"], ["calle", "Calle", "calle"], ["varios", "Cosas", "varios"], ["medida", "A medida", "medida"]];
  const JUNTA = { ninos: "personas", coches: "vehiculos" };
  const TRAZA_DE = { pared: ["pared", "Pared"], bordillo: ["bordillo", "Bordillo"] };      // lo que se traza con el dedo en vez de plantarse
  const anade = (d) => { if (TRAZA_DE[d.id]) empiezaHerr(TRAZA_DE[d.id][0], TRAZA_DE[d.id][1], null); else canal.manda({ t: "pon", id: d.id, aqui: 1 }); };
  function itemsMas() {
    const por = new Map(); for (const d of cat) { const k = OBRA[d.id] ? "construir" : JUNTA[d.cat] || d.cat; if (!por.has(k)) por.set(k, []); por.get(k).push(d); }
    const hoja = (d, i) => ({ t: OBRA[d.id] ? OBRA[d.id][0] : d.nombre, i: OBRA[d.id] ? OBRA[d.id][1] : i, img: OBRA[d.id] ? "" : imgDe(d), h: () => anade(d) });
    const l = [];
    for (const [k, nom, i] of CATS_FAN) { const lista = por.get(k); if (!lista || !lista.length) continue;
      l.push({ t: nom, i, sub: () => { const s = lista.slice(0, lista.length > 11 ? 10 : 11).map((d) => hoja(d, i)); if (lista.length > 11) s.push({ t: "Más…", i: "mas", h: () => abreAnade(k) }); return s; } }); }
    l.push({ t: "Todo", i: "lista", h: () => abreAnade() }); return l;
  }
  // Mapa aéreo de fondo (ortofoto del IGN) en el suelo de la pantalla grande: por coordenadas o donde está el móvil.
  function abreMapa() {
    montaHoja("mapa", "Mapa aéreo de fondo");
    const campo = el("input", { type: "text", placeholder: "39.46990, -0.37630", className: "medida" }), lado = el("input", { type: "text", inputMode: "decimal", value: "60", className: "medida" }), nota = el("p", { textContent: "" });
    const pon = (lat, lon) => { canal.manda({ t: "mapa", lat, lon, lado: entre(parseFloat(lado.value.replace(",", ".")) || 60, 20, 400) }); cierraHoja(); tostada("Mapa pedido: sale en el suelo de la pantalla grande", "si", 5000); };
    const escrito = () => { const ns = (campo.value.match(/-?\d+(?:\.\d+)?/g) || []).map(Number); if (ns.length < 2 || Math.abs(ns[0]) > 90 || Math.abs(ns[1]) > 180) { nota.textContent = "Escribe latitud y longitud con punto, separadas por una coma (como las da Google Maps al mantener el dedo en un sitio)."; campo.focus(); return; } pon(ns[0], ns[1]); };
    const aqui = () => { if (!navigator.geolocation) { nota.textContent = "Este navegador no da la posición."; return; } nota.textContent = "Buscando la posición del móvil…"; navigator.geolocation.getCurrentPosition((p) => pon(p.coords.latitude, p.coords.longitude), () => { nota.textContent = "El móvil no ha dado la posición (hace falta darle permiso): escribe las coordenadas."; }, { enableHighAccuracy: true, timeout: 12000 }); };
    campo.addEventListener("keydown", (e) => { if (e.key === "Enter") escrito(); });
    cuerpo.append(el("p", { textContent: "Pone la foto aérea del sitio en el suelo de la pantalla grande, a escala, para trazar encima. Solo España (IGN)." }),
      el("div", { className: "fila" }, campo, pulsa("Poner", escrito)), el("p", { textContent: "Lado del trozo de mapa, en metros:" }), el("div", { className: "fila" }, lado, pulsa("Donde está el móvil", aqui)), nota);
    if (S.puede.mapa === 2) cuerpo.append(el("div", { className: "fila" }, pulsa("Quitar el mapa", () => { canal.manda({ t: "mapa", quita: 1 }); cierraHoja(); })));
  }
  function itemsMenu() {
    const orden = (m) => () => canal.manda(m), l = [];
    if (S.demo) return [{ t: "Parar demo", i: "demo", puesto: true, h: orden({ t: "demo", si: 0 }) }, { t: "Enlace", i: "enlace", h: abreEnlace }];
    l.push({ t: "Vista", i: "vista", sub: [["F", "Frente"], ["T", "Trasera"], ["D", "Derecha"], ["I", "Izquierda"], ["A", "Desde arriba"]].map(([e, t]) => ({ t, i: "vista", h: orden({ t: "vista", eje: e }) })) });
    { const giro = (S.bot || []).find((b) => b.k === "v:giro"), vista = l[l.length - 1]; if (giro) vista.sub.push({ t: "Girar solo", i: "girar", puesto: !!giro.on, h: orden({ t: "boton", k: giro.k }) }); }
    if (S.bot && S.bot.length) {                                      // lo de ver: fondos, más detalle, fotos reales, puntos (son los botones del propio visor)
      const B = (b, i) => ({ t: b.t, i, puesto: !!b.on, h: orden({ t: "boton", k: b.k }) }), de = (g) => S.bot.filter((b) => b.g === g), sub = [];
      if (de("e").length) sub.push({ t: "Fondo", i: "fondo", sub: () => S.bot.filter((b) => b.g === "e").map((b) => B(b, "fondo")) });
      for (const b of de("v")) if (b.k !== "v:giro") sub.push(B(b, b.k === "v:fotosBoton" ? "fotos" : b.k === "v:puntosBoton" ? "punto" : "visor"));
      if (de("f").length) sub.push({ t: "Manera de ver fotos", i: "fotos", sub: () => S.bot.filter((b) => b.g === "f").map((b) => B(b, "fotos")) });
      for (const b of [...de("h"), ...de("x")]) sub.push(B(b, b.g === "x" ? "sitio" : "fotos"));
      if (de("z").length) sub.push({ t: "Puntos de interés", i: "punto", cierra: true, h: abrePuntos });
      sub.push({ t: "Simulación", i: "maniobras", puesto: !!S.sim, h: orden({ t: "sim", si: S.sim ? 0 : 1 }) });
      if (sub.length) l.push({ t: "Visor", i: "visor", sub: () => sub });
    }
    l.push({ t: "Plano", i: "plano", puesto: grande(), h: () => planoGrande(!grande()) });
    { const ce = porK(elegida);                                      // elegir varias, agrupar, goma (como en el ordenador)
      l.push({ t: "Elegir", i: "lista", puesto: varias || goma, sub: () => [
        { t: "Elegir varias", i: "lista", puesto: varias, h: () => { varias = !varias; if (varias) { goma = false; if (!grande()) planoGrande(true); } pinta(); } },
        { t: "Agrupar", i: "duplicar", apagado: S.sel.length < 2, h: orden({ t: "agrupa", si: 1 }) },
        { t: "Soltar grupo", i: "quitar", apagado: !(ce && ce.gid), h: orden({ t: "agrupa", si: 0 }) },
        { t: "Goma", i: "borrar", puesto: goma, h: () => { goma = !goma; if (goma) { varias = false; if (elegida) elige(0); if (!grande()) planoGrande(true); } pinta(); } }] });
      if (ce && ce.forma === "coche" && !ce.fija && S.puede.mover) l.push({ t: "Alinear", i: "medidas", sub: () => [["morro", "Morro"], ["ejeDel", "Eje delantero"], ["batalla", "Entre ejes"], ["ejeTras", "Eje trasero"], ["trasera", "Trasera"], ["izq", "Lado izquierdo"], ["medio", "Centrado"], ["dcha", "Lado derecho"], ["encima", "Encima"]].map(([como, t]) => ({ t, i: "medidas", h: orden({ t: "alinea", k: ce.k, como }) })) });
      if (S.puede.mapa) l.push({ t: "Mapa aéreo", i: "plano", puesto: S.puede.mapa === 2, cierra: true, h: abreMapa }); }
    if (S.puede.medidas) { const ver = { t: S.med ? "Quitarlas" : "Verlas", i: "medidas", puesto: !!S.med, h: orden({ t: "medidas", si: S.med ? 0 : 1 }) };      // qué cotas se ven: cada una se enciende y se apaga
      l.push(S.cotas && S.cotas.length ? { t: "Medidas", i: "medidas", puesto: !!S.med, sub: () => [ver, ...S.cotas.slice(0, 12).map((c) => ({ t: c.nom, i: "medida", puesto: !c.oc, queda: true, h: () => { c.oc = c.oc ? 0 : 1; canal.manda({ t: "cota", nom: c.nom, si: c.oc ? 0 : 1 }); } })), { t: "Todas", i: "medidas", h: orden({ t: "cota", nom: "*", si: 1 }) }] } : Object.assign(ver, { t: "Medidas" })); }
    if (S.puede.cuad) { const ma = S.malla || {}, paso = (p, t) => ({ t, i: "malla", puesto: Math.abs((ma.paso || 0) - p) < 1e-6, h: orden({ t: "malla", paso: p }) });
      l.push({ t: "Malla", i: "malla", puesto: !!S.cuad, sub: () => [{ t: S.cuad ? "Quitarla" : "Verla", i: "malla", puesto: !!S.cuad, h: orden({ t: "cuad", si: S.cuad ? 0 : 1 }) }, paso(0.1, "Cuadro 10 cm"), paso(0.25, "Cuadro 25 cm"), paso(0.5, "Cuadro 50 cm"), paso(1, "Cuadro 1 m"), { t: "Más grande", i: "malla", h: orden({ t: "malla", crece: 1 }) }, { t: "Más pequeña", i: "malla", h: orden({ t: "malla", crece: -1 }) }, { t: "Con suelo", i: "malla", puesto: !!ma.suelo, h: orden({ t: "malla", suelo: ma.suelo ? 0 : 1 }) }, { t: "Con paredes", i: "pared", puesto: !!ma.paredes, h: orden({ t: "malla", paredes: ma.paredes ? 0 : 1 }) }] }); }
    if (S.puede.maniobras) { const m = S.man.hay ? S.man.tipo || "otra" : "", man = (tipo, t) => ({ t, i: "maniobras", puesto: m === tipo, h: orden({ t: "maniobra", tipo: m === tipo ? "" : tipo }) });
      const sub = [{ t: "Calcular cómo aparcar", i: "calcular", h: orden({ t: "calcula" }) }, man("giro", "Círculo de giro"), man("linea", "Aparcar en línea"), man("calle", "Dar la vuelta")];
      if (S.mem && S.mem.length) sub.push({ t: "Guardadas", i: "lista", sub: () => S.mem.slice(0, 11).map((q) => ({ t: q.nombre, i: q.calc ? "calcular" : "maniobras", h: orden({ t: "repro", n: q.n }) })) });      // el historial: lo calculado y lo grabado conduciendo
      sub.push({ t: "Coche a su sitio", i: "sitio", h: orden({ t: "coche", casa: 1 }) }); l.push({ t: "Maniobras", i: "maniobras", sub });
      l.push({ t: S.cond ? "Dejar de conducir" : "Conducir", i: "conducir", puesto: !!S.cond, cierra: true, h: orden({ t: "conduce", si: S.cond ? 0 : 1 }) }); }
    if (S.puede.aparcar) { const ap = (tipo, t) => ({ t, i: "plazas", puesto: S.apar === tipo, h: orden({ t: "aparca", tipo: S.apar === tipo ? "" : tipo }) });
      l.push({ t: "Aparcam.", i: "plazas", sub: [ap("bateria", "En batería"), ap("linea", "En línea"), ap("espiga", "En espiga"), ap("garaje", "Garaje"), { t: "Quitarlo", i: "borrar", apagado: !S.apar, h: orden({ t: "aparca", tipo: "" }) }] }); }
    l.push({ t: "Deshacer", i: "deshacer", h: orden({ t: "deshace", d: -1 }) }, { t: "Rehacer", i: "rehacer", h: orden({ t: "deshace", d: 1 }) });
    if (S.puede.demo) l.push({ t: "Demo", i: "demo", cierra: true, h: () => { if (confirm("La demostración enseña el visor sola y, al acabar, quita las figuras que haya puestas. ¿Empezar?")) canal.manda({ t: "demo", si: 1 }); } });
    l.push({ t: "Refrescar", i: "girar", sub: [      // volver a cargar la página (para coger la última versión) sin perder el enlace
      { t: "Pantalla grande", i: "plano", cierra: true, h: orden({ t: "recarga" }) },
      { t: "Este mando", i: "enlace", cierra: true, h: () => { location.replace(location.pathname + "?sala=" + sala + (via === "bc" ? "&via=bc" : "") + "&v=" + Date.now()); } }] });
    l.push({ t: "Enlace", i: "enlace", cierra: true, h: abreEnlace }); return l;
  }

  let pedido = false; function pinta() { if (pedido) return; pedido = true; requestAnimationFrame(() => { pedido = false; pintaPlano(); pintaBola(); pintaLupa(); }); }
  // Al cambiar el tamaño de la pantalla (girar el móvil, pantalla completa, la barra del navegador que se esconde) el plano cambia de tamaño poco a poco:
  // se repinta mientras dura, para que el dibujo no se quede estirado con las medidas de antes.
  let tTam = 0; const alCambiarTam = () => { const t0 = performance.now(); clearTimeout(tTam); (function sigue() { pinta(); if (performance.now() - t0 < 400) tTam = setTimeout(sigue, 40); })(); };
  window.addEventListener("resize", alCambiarTam); for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, () => { ponBola(); alCambiarTam(); });
  for (const [id, i] of [["bIzq", "giraIzq"], ["bDer", "girar"], ["bCopia", "duplicar"], ["mInicio", "inicio"], ["mRetro", "retro"], ["mAvanza", "avanza"], ["mBucle", "bucle"], ["mQuita", "quitar"], ["cReb", "retro"], ["cGuarda", "guardar"], ["cSale", "quitar"], ["bTalla", "medidas"]]) $(id).innerHTML = icoDe(i);
  ponZoom(); botones(); pintaEstado(); pinta();
  canal = abreCanal({ sala, papel: "mando", via, recibe, estado: alEstado });
  window.__mando = { alz: () => alz, geoA: () => geoA, herr: () => herrM, rul: () => rul, empiezaHerr, fan: () => fan, itemsMas, itemsMenu, planoGrande, S, cam, canal, sala, pintaAhora: () => { pedido = false; pintaPlano(); pintaBola(); pintaLupa(); }, arr: () => arr, ida: () => ida, elegida: () => elegida, cat: () => cat, geo: () => ({ esc, cx, cz, dpr, W: lz.width, H: lz.height, aMano }), tirador };
}
