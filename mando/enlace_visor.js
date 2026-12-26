// enlace_visor.js — lado de la pantalla grande del "mando desde el móvil".
// Se añade al visor con una sola línea:
//   import("../mando/enlace_visor.js").then((m) => m.iniciaMando(window.__visor));
// Pone el botón "Móvil" junto a los demás. Al pulsarlo sale una ventanita con un código QR: el móvil lo lee, abre la página
// del mando (mando.html) y se enlaza con este visor. A partir de ahí hace en el visor lo que el mando pide, usando solo lo que
// la página ya enseña en window.__visor (camara, mandos y refs), y le cuenta al mando lo que hay en la escena cuando cambia.
// No toca referencias.js: mira unas veces por segundo si algo ha cambiado.
//
// Del mando al visor:                                         Del visor al mando:
//   { t:"hola", v }                                           { t:"cat", v, l:[{id,cat,nombre,medida}] }   catálogo, al enlazar
//   { t:"cam", n, az, pol, r }    vista: giro, altura, zoom   { t:"estado", obj, frente, lim, pose, puede, man, sel, cosas:[…] … }
//   { t:"vista", eje:"F|T|D|I|A" }                            { t:"cam", az, pol, r }
//   { t:"pon", id }               añadir del catálogo         { t:"pose", x, z, g }      el objeto del visor, mientras se mueve
//   { t:"quita", k }                                          { t:"foto", url, margen }  el objeto visto desde arriba, en pequeño
//   { t:"elige", k }                                          { t:"pong", n }
//   { t:"mueve", n, l:[[k,x,z,g],…] }   metros y radianes
//   { t:"gira", k, d }            gira lo elegido (el grupo entero si va en grupo)
//   { t:"coche", n, x, z, g } | { t:"coche", casa:1 }   mueve el objeto del visor (si es un coche) o lo devuelve a su sitio
//   { t:"maniobra", tipo:"giro"|"linea"|"calle"|"" }
//   { t:"aparca", tipo:"bateria"|"linea"|"espiga"|"garaje"|"" }
//   { t:"cuad", si }  { t:"medidas", si }  { t:"demo", si }
//   { t:"ping", n }
//   { t:"pan", g, sx, sy }        desplaza la vista por el suelo: lo arrastrado desde que empezó el gesto g, en alturas de pantalla
//   { t:"pon", id, aqui:1 }       añade la figura donde está mirando la pantalla grande
//   { t:"deshace", d:-1|1 }  { t:"copia", k }  { t:"calcula" }  { t:"sim", si }
// El visor comprueba cada orden antes de hacerle caso; lo que no está en esta lista no hace nada.
import { abreCanal, nuevaSala, limpiaSala, salaBonita, cargaGuion, VERSION } from "./canal.js";

// La página del mando que abre el móvil. Siempre la de la web pública, también cuando el visor se ve en localhost
// (el móvil no puede entrar en "localhost" del ordenador). Con ?mandolocal en la dirección del visor se usa la de al lado, para probar en dos pestañas.
const WEB_MANDO = "https://incaelumav.github.io/visor3d-bmw-687ff9a0/mando/mando.html";
const QR_URL = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
const QR_SRI = "sha384-8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k";
const GUARDA = "visor3d-mando-sala", GUARDA_PROY = "visor3d-proy-sala";
// Proyección (?proyeccion en la dirección del visor): la pantalla enseña solo el 3D, sin menús, y un QR para que el móvil la maneje. Es para abrirla
// en la pantalla o el proyector que se tenga delante (otro PC, una tele, una tableta) y llevar la demostración desde el teléfono. El código de esa
// pantalla se guarda en su navegador: el móvil que ya la manejó vuelve a engancharse solo.
const PROY = /[?&]proyeccion\b/.test(location.search);

const ESTILO = `
#mandoBoton .punto { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-left: 7px; vertical-align: middle; background: rgba(154, 167, 177, 0.5); }
#mandoBoton[data-fase="esperando"] .punto { background: var(--acento, #ffb224); }
#mandoBoton[data-fase="enlazado"] .punto { background: #3fd6d0; }
#mandoBoton[data-fase="error"] .punto { background: #ff8a80; }
#mandoVentana { position: fixed; left: 50%; top: 96px; transform: translateX(-50%); z-index: 14; width: 236px; box-sizing: border-box; padding: 8px 12px 12px; border: 1px solid var(--linea, rgba(214, 222, 228, 0.22)); border-radius: 12px; background: rgba(20, 23, 26, 0.95); color: var(--texto, #e9eef2); font: 13px/1.35 var(--cuerpo, system-ui, sans-serif); }
#mandoVentana[hidden] { display: none; }
#mandoVentana .cab { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
#mandoVentana h2 { font: 500 14px var(--cuerpo, system-ui, sans-serif); color: var(--tenue, #9aa7b1); margin: 0; }
#mandoVentana .cab button { width: 22px; height: 22px; min-height: 0; padding: 0; border: none; background: none; color: rgba(232, 237, 242, 0.45); font-size: 12px; line-height: 22px; border-radius: 6px; }
#mandoVentana .cab button:hover { color: var(--acento, #ffb224); background: rgba(255, 255, 255, 0.08); }
#mandoVentana canvas { display: block; width: 210px; height: 210px; margin: 0 auto 8px; border-radius: 8px; background: #fff; image-rendering: pixelated; }
#mandoVentana p { margin: 0 0 6px; }
#mandoVentana .codigo { font: 600 15px ui-monospace, Consolas, monospace; letter-spacing: 0.06em; color: var(--texto, #e9eef2); user-select: all; }
#mandoVentana a { color: var(--tenue, #9aa7b1); font-size: 11px; word-break: break-all; text-decoration: none; }
#mandoVentana a:hover { color: var(--acento, #ffb224); }
#mandoVentana .estado { color: var(--tenue, #9aa7b1); }
#mandoVentana .estado.si { color: #3fd6d0; }
#mandoVentana .pie { display: flex; gap: 6px; margin-top: 8px; }
#mandoVentana .pie button { flex: 1; min-height: 28px; padding: 3px 6px; font-size: 12px; border-radius: 8px; }
body.caminando #mandoVentana { display: none; }
#mandoVentana .proy { display: flex; gap: 6px; align-items: center; margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(214, 222, 228, 0.14); } #mandoVentana .proy span { flex: 1; color: var(--tenue, #9aa7b1); font-size: 12px; } #mandoVentana .proy button { min-height: 28px; padding: 3px 8px; font-size: 12px; border-radius: 8px; }
body.proy #arriba, body.proy #escenarios, body.proy #direccion, body.proy #abajo, body.proy #mando, body.proy #altura, body.proy #volver, body.proy #refPista, body.proy #refPanel, body.proy #refEdit, body.proy #refTira,
body.proy #refMenu, body.proy #refFicha, body.proy #refCuad, body.proy #refCoche, body.proy #refHud, body.proy #refPads, body.proy #refMan, body.proy #refBola, body.proy #refRuleta, body.proy #refHerr, body.proy #refFila,
body.proy #fotosBarra, body.proy #mandoBoton, body.proy .refMas { display: none !important; }
body.proy #mandoVentana { left: auto; right: 18px; top: auto; bottom: 18px; transform: none; width: 270px; } body.proy #mandoVentana canvas { width: 244px; height: 244px; } body.proy #mandoVentana .proy { display: none; }
body.proy #mandoVentana .cab button { display: none; }
@media (max-height: 620px) { #mandoVentana { top: 8px; } }
`;

export function iniciaMando(v, opciones = {}) {
  if (window.__mandoVisor) return window.__mandoVisor;               // una sola vez por página
  if (!v || !v.camara || !v.mandos) { console.warn("Mando: el visor todavía no está listo (falta window.__visor)"); return null; }
  const { camara, mandos } = v, R = () => v.refs || null;            // las referencias cargan después: se miran cada vez
  const P = new URLSearchParams(location.search), local = P.has("mandolocal"), via = P.get("mandolocal") === "bc" ? "bc" : "peer";
  const num = (x) => typeof x === "number" && isFinite(x), r3 = (x) => Math.round(x * 1000) / 1000, entre = (x, a, b) => Math.max(a, Math.min(b, x));
  const FR = ((v.MODELO && v.MODELO.frente) ?? 90) * Math.PI / 180;  // hacia dónde mira el frente del objeto
  const enDemo = () => !!(v.demo && v.demo.vivo && v.demo.vivo());
  const libre = () => !(v.caminar && v.caminar.esta && v.caminar.esta()) && !enDemo();
  const pulsado = (id) => { const b = document.getElementById(id); return b && b.getAttribute("aria-pressed") === "true" ? 1 : 0; };
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: ESTILO }));

  // ---------- Cámara: giro (az), altura (pol) y distancia (r) alrededor del punto que se mira ----------
  const esf = () => { const d = camara.position.clone().sub(mandos.target), r = d.length() || 1; return { r, az: Math.atan2(d.x, d.z), pol: Math.acos(entre(d.y / r, -1, 1)) }; };
  function ponEsf(r, az, pol) {
    pol = entre(pol, mandos.minPolarAngle, mandos.maxPolarAngle); r = entre(r, mandos.minDistance, mandos.maxDistance);
    const s = Math.sin(pol); camara.position.set(mandos.target.x + r * s * Math.sin(az), mandos.target.y + r * Math.cos(pol), mandos.target.z + r * s * Math.cos(az));
    mandos.update();                                                 // el visor ya vuelve a pintar cuando los mandos avisan de un cambio
  }
  const paraGiroSolo = () => { if (mandos.autoRotate) { mandos.autoRotate = false; const b = document.getElementById("giro"); if (b) b.setAttribute("aria-pressed", "false"); } };
  let vuelo = 0;
  function vuela(eje) {                                              // lleva la vista a un eje con un giro suave (igual que la bola del visor)
    const fX = Math.sin(FR), fZ = Math.cos(FR), E = { F: [fX, 0, fZ], T: [-fX, 0, -fZ], D: [-fZ, 0, fX], I: [fZ, 0, -fX], A: [0, 1, 0] }[eje]; if (!E) return;
    const a = esf(), arriba = !!E[1]; if (arriba) mandos.minPolarAngle = Math.min(mandos.minPolarAngle, 0.02); else mandos.maxPolarAngle = Math.max(mandos.maxPolarAngle, Math.PI / 2);      // de lado, de lado de verdad: a la altura del objeto, sin verle el techo
    const az1 = arriba ? a.az : Math.atan2(E[0], E[2]), pol1 = arriba ? 0.02 : Math.PI / 2; let da = az1 - a.az; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const t0 = performance.now(), id = ++vuelo;
    const paso = () => { if (id !== vuelo) return; const u = Math.min(1, (performance.now() - t0) / 520), k = u * u * (3 - 2 * u); ponEsf(a.r, a.az + da * k, a.pol + (pol1 - a.pol) * k); if (u < 1) setTimeout(paso, 16); };
    paso();
  }

  // ---------- Lo que hay en la escena, contado en pequeño ----------
  const metro = () => { const r = R(); return (r && r.raiz && r.raiz.scale.x) || 1; };      // unidades del modelo por metro
  const puedeMover = () => { const r = R(); return !!(r && typeof r.colocaCoche === "function" && document.getElementById("refManiobras")); };   // el botón "Maniobras" solo existe si el objeto es un coche que puede moverse
  function objeto() {
    const o = opciones.objeto || {}, m = v.MODELO || {}, k = metro(), h1 = document.querySelector("h1");
    const largo = o.largo || (m.largo ? m.largo / k : 1.2), ancho = o.ancho || (m.ancho ? m.ancho / k : 0.6);
    return { nombre: o.nombre || (h1 && h1.textContent.trim()) || "Objeto", largo: r3(largo), ancho: r3(ancho), coche: largo > 2.5 ? 1 : 0, alto: r3(o.alto || (largo > 2.5 ? 1.45 : 0.6)) };
  }
  function pose() {                                                  // dónde está el objeto del visor (lo mueven las maniobras): se lee del grupo que lo lleva
    const g = v.grupos && v.grupos.solo && v.grupos.solo.parent; if (!g || g.isScene || !g.parent) return { x: 0, z: 0, g: 0 };
    const k = metro(); return { x: r3(g.position.x / k), z: r3(g.position.z / k), g: r3(g.rotation.y) };
  }
  const cosas = () => { const r = R(); return r && Array.isArray(r.cosas) ? r.cosas : []; };
  const cosa = (k) => cosas().find((c) => c.n === k);
  // Lo que se puede cambiar de tamaño desde el mando: lo construido y lo hecho a medida (largo, fondo, alto y, si va en alto, a cuánto del suelo).
  const A_MEDIDA = ["pared", "bordillo", "columna", "rampa", "suelo_pieza", "plaza", "plaza_paso", "plaza_grande", "plaza_linea"];
  const tallaDe = (c) => { const o = c.opt || {}; if (!(c.def.aMedida || A_MEDIDA.includes(c.def.id)) || typeof o.ancho !== "number" || typeof o.fondo !== "number") return null;
    return { a: r3(o.ancho), f: r3(o.fondo), h: typeof o.alto === "number" && c.def.forma !== "plaza" ? r3(o.alto) : null, y: c.def.aMedida ? r3(c.y || 0) : null, tec: c.def.id === "techo" || c.def.id === "tejado" ? (o.figura === "tejado" ? "aguas" : o.figura === "cuna" ? "agua" : "plano") : undefined }; };
  const ficha = (c) => ({ k: c.n, id: c.def.id, nom: c.def.nombre, x: r3(c.x), z: r3(c.z), g: r3(c.giro),
    caja: [r3(c.caja.min.x), r3(c.caja.min.z), r3(c.caja.max.x), r3(c.caja.max.z)],
    forma: c.def.esCoche || c.def.vehiculo ? "coche" : c.def.forma === "persona" ? "redonda" : c.def.suelo ? "suelo" : "caja",
    color: (c.gid ? c.gcolor : c.marca) || null, gid: c.gid || 0, gnom: c.gid ? c.gnom || "" : "", oc: c.oculta ? 1 : 0, fija: c.fija ? 1 : 0, esc: c.deEscena ? 1 : 0, tam: tallaDe(c), y: r3(c.grupo.position.y), h: r3(c.caja.max.y), fig: c.opt.figura === "cuna" ? 1 : c.opt.figura === "tejado" ? 2 : 0 });
  let manTipo = "", aparTipo = "";
  function foto() {
    const r = R(), l = cosas(), mov = puedeMover(), em = (r && r.estadoMan && r.estadoMan()) || { hay: 0 }, hay = !!em.hay, viva = !!em.viva;
    if (!hay) manTipo = ""; else if (em.tipo) manTipo = em.tipo; const apar = l.some((c) => c.gnom === "Aparcamiento"); if (!apar) aparTipo = "";
    const mem = r && r.memorias ? r.memorias().slice(-12).map((q) => ({ n: q.n, nombre: String(q.nombre || "Maniobra").slice(0, 40), calc: q.calc ? 1 : 0 })) : [];
    const cu = r && r.CUAD ? { paso: r.CUAD.paso, radio: r3(r.CUAD.radio), suelo: r.CUAD.conSuelo ? 1 : 0, paredes: r.CUAD.conParedes ? 1 : 0 } : null;
    let sel = []; try { sel = r && r.seleccion ? r.seleccion().map((c) => c.n) : []; } catch (err) { /* sin selección */ }
    return { t: "estado", obj: objeto(), frente: r3(FR), pose: pose(), sel,
      lim: { polMin: r3(mandos.minPolarAngle), polMax: r3(mandos.maxPolarAngle), rMin: r3(mandos.minDistance), rMax: r3(mandos.maxDistance) },
      puede: { refs: r ? 1 : 0, mover: mov ? 1 : 0, maniobras: mov && r.maniobra ? 1 : 0, aparcar: mov && r.aparcamiento ? 1 : 0, cuad: r && r.ponCuadricula ? 1 : 0, medidas: r && r.medidas ? 1 : 0, demo: v.demo && v.demo.arranca ? 1 : 0, mapa: r && r.mapaEn && r.hayMapa ? (r.hayMapa() ? 2 : 1) : 0 },
      man: { hay: hay ? 1 : 0, viva: viva ? 1 : 0, tipo: manTipo, pausa: em.pausa ? 1 : 0, bucle: em.bucle ? 1 : 0, nombre: em.nombre || "" }, mem, cotas: r && r.listaCotas ? r.listaCotas().slice(0, 16) : [], malla: cu, apar: apar ? aparTipo || "si" : "", cuad: pulsado("refCuadricula"), med: pulsado("refMedidas"), demo: enDemo() ? 1 : 0, libre: libre() ? 1 : 0,
      cond: r && r.conduciendo && r.conduciendo() ? 1 : 0, bot: botonesVisor(), ver: (r && r.veredicto && r.veredicto()) || null, calc: r && r.calculando && r.calculando() ? 1 : 0, sim: document.body.classList.contains("refSim") ? 1 : 0,
      cosas: l.map(ficha) };
  }
  // Todo menos las figuras, en una sola tira: si cambia, se manda el estado entero. Las figuras se comparan una a una y, si solo cambian ellas
  // (alguien arrastra una pared), se mandan solo las que han cambiado ({ t:"cosas", l:[…] }). La pose va aparte (cambia en cada fotograma de una maniobra).
  const restoDe = (f) => JSON.stringify([f.sel, f.man, f.apar, f.cuad, f.med, f.demo, f.libre, f.puede, f.obj, f.lim, f.ver, f.calc, f.sim, f.mem, f.cotas, f.malla, f.cond, f.bot]);
  const camMsg = () => { const a = esf(); return { t: "cam", az: r3(a.az), pol: r3(a.pol), r: r3(a.r) }; };

  // Foto del objeto visto desde arriba (cenital.png, la misma del plano del visor), reducida, para el plano del mando.
  let fotoMsg = null, fotoPedida = false;
  function preparaFoto() {
    if (fotoPedida) return; fotoPedida = true; const cen = opciones.cenital === false ? null : opciones.cenital || { url: "cenital.png" }; if (!cen) return;
    const im = new Image(); im.onload = () => {
      try {
        const w = Math.min(320, im.naturalWidth), h = Math.max(1, Math.round(w * im.naturalHeight / im.naturalWidth)), c = Object.assign(document.createElement("canvas"), { width: w, height: h });
        c.getContext("2d").drawImage(im, 0, 0, w, h); const url = c.toDataURL("image/webp", 0.8);
        if (url.length < 150000) { fotoMsg = { t: "foto", url, margen: cen.margen ?? (objeto().coche ? 0.15 : 0.08) }; if (canal && canal.enlazado()) canal.manda(fotoMsg); }
      } catch (err) { /* sin foto: el mando dibuja la silueta */ }
    };
    im.src = new URL(cen.url, document.baseURI).href;
  }

  // ---------- Órdenes del mando ----------
  let panG = { g: 0, sx: 0, sy: 0 }, padT = 0, turnoMinis = 0;
  // Los botones del propio visor (fondos, girar solo, más detalle, fotos reales y sus maneras, ver puntos, puntos de interés, ver entero): el mando los enseña
  // y los pulsa. Solo valen los de estos sitios de la página; el mando manda la clave y aquí se busca el botón de verdad.
  const BOTONES = [["e", "#escenarios button[data-escenario]"], ["v", "#giro, #detalle, #tapa, #maxima, #fotosBoton, #puntosBoton"], ["f", "#fotosBarra button"], ["h", "#fotoHud button"], ["z", "#zonas button.zona"], ["x", "#volver"]];
  const claveBot = (g, b, i) => g + ":" + (b.dataset.escenario || b.dataset.modo || b.dataset.salto || b.id || i);
  function botonesVisor() {
    const l = [], sim = document.body.classList.contains("refSim");
    for (const [g, s] of BOTONES) { let i = 0; for (const b of document.querySelectorAll(s)) { const k = claveBot(g, b, i++);
      if (b.id === "caminar" || b.disabled) continue; if (g !== "z" && g !== "e" && g !== "v" && b.closest("[hidden]")) continue; if (g === "v" && b.hidden) continue; if (sim && (g === "f" || g === "h" || g === "x")) continue;
      const al = b.getAttribute("aria-label") || "", t = (g === "z" ? al.replace(/^Acercar a /, "") : b.textContent.trim().length < 2 && al ? al : b.textContent.trim()).slice(0, 40); if (!t) continue;
      l.push({ k, g, t, on: b.getAttribute("aria-pressed") === "true" ? 1 : 0 }); if (l.length >= 100) return l; } }
    return l;
  }
  function pulsaBot(k) {
    for (const [g, s] of BOTONES) { let i = 0; for (const b of document.querySelectorAll(s)) if (claveBot(g, b, i++) === k) { if (b.disabled || b.id === "caminar") return; const r = R();
      if (g !== "e" && document.body.classList.contains("refSim") && r && r.simulacion) r.simulacion(false);      // lo de ver (fotos, puntos, girar solo…) va fuera de Simulación: se sale primero
      b.click(); return; } }
  }
  let canal = null, sala = "", ultResto = "", ultClaves = "", ultCosas = new Map(), conDelta = false, ultCam = "", ultPose = "", camDelMando = 0, recibidos = 0;
  const enviado = { enteros: 0, parciales: 0, letras: 0 };          // para las pruebas: cuánto se le ha mandado al mando
  const visto = { cam: 0, mueve: 0, coche: 0 };                      // número del último mensaje atendido de cada clase: uno atrasado no pisa a uno nuevo
  const alDia = (m) => { if (!num(m.n)) return true; if (m.n < visto[m.t]) return false; visto[m.t] = m.n; return true; };
  const clavesDe = (f) => f.cosas.map((c) => c.k).join();
  const apunta = (f) => { ultResto = restoDe(f); ultClaves = clavesDe(f); ultCosas = new Map(f.cosas.map((c) => [c.k, JSON.stringify(c)])); ultPose = JSON.stringify(f.pose); };
  const mandaEstado = () => { if (!canal) return; const f = foto(); apunta(f); enviado.enteros++; canal.manda(f); };
  let nCat = -1;
  const mandaCat = () => { const r = R(), l = r && r.CATALOGO ? r.CATALOGO.filter((d) => d.id !== "tejado").map((d) => ({ id: d.id, cat: d.cat, nombre: d.nombre, medida: d.medida, mini: d.real && d.opt && d.opt.archivo ? d.opt.archivo.replace(/\.glb$/, "") : "" })) : []; nCat = r && r.CATALOGO ? r.CATALOGO.length : 0; canal.manda({ t: "cat", v: VERSION, l }); };
  function recibe(m) {
    if (!m || typeof m.t !== "string") return; recibidos++;
    const r = R();
    if (m.t === "ping") { canal.manda({ t: "pong", n: m.n }, true); return; }
    if (m.t === "hola") {
      visto.cam = visto.mueve = visto.coche = 0; conDelta = m.d === 1;      // un mando antiguo no entiende los mensajes parciales: a ese, el estado entero como siempre
      mandaCat(); mandaEstado(); canal.manda(camMsg()); if (fotoMsg) canal.manda(fotoMsg); else preparaFoto(); return;
    }
    if (m.t === "demo") { if (v.demo) { if (m.si && !enDemo() && v.demo.arranca) v.demo.arranca(); else if (!m.si && v.demo.para) v.demo.para(); } setTimeout(mandaEstado, 60); return; }
    if (enDemo()) return;                                            // mientras el visor se enseña solo no se le toca
    if (m.t === "cam") { if (!libre() || !num(m.az) || !num(m.pol) || !num(m.r) || !alDia(m)) return; vuelo++; paraGiroSolo(); camDelMando = performance.now(); ponEsf(m.r, m.az, m.pol); ultCam = JSON.stringify(camMsg()); return; }
    if (m.t === "vista") { if (libre()) { paraGiroSolo(); vuela(m.eje); } return; }
    if (m.t === "pan") {                                             // desplazar la vista por el suelo, como arrastrar con el botón derecho
      if (!libre() || !num(m.sx) || !num(m.sy)) return; if (m.g !== panG.g) panG = { g: m.g, sx: 0, sy: 0 };
      const ddx = entre(m.sx - panG.sx, -2, 2), ddy = entre(m.sy - panG.sy, -2, 2); panG.sx = m.sx; panG.sy = m.sy; if (!ddx && !ddy) return; vuelo++; paraGiroSolo();
      const e = camara.matrixWorld.elements, k = 2 * camara.position.distanceTo(mandos.target) * Math.tan((camara.fov || 50) * Math.PI / 360); let fx = -e[8], fz = -e[10]; if (Math.hypot(fx, fz) < 0.05) { fx = e[4]; fz = e[6]; }
      const nf = Math.hypot(fx, fz) || 1, nr = Math.hypot(e[0], e[2]) || 1, mx = (-e[0] / nr * ddx + fx / nf * ddy) * k, mz = (-e[2] / nr * ddx + fz / nf * ddy) * k;
      if (r && r.desplazaVista) r.desplazaVista(mx, mz); else { mandos.target.x += mx; mandos.target.z += mz; camara.position.x += mx; camara.position.z += mz; mandos.update(); }
      return;
    }
    if (!r) return;                                                  // lo demás necesita las referencias de tamaño
    if (m.t === "recarga") {                                         // «Refrescar» desde el mando: la página se vuelve a cargar y el enlace se recupera solo (la sala se guarda en esta pestaña)
      try { sessionStorage.setItem(GUARDA + ".rec", document.body.classList.contains("refSim") ? "sim" : "1"); } catch (err) { /* sin almacén */ }
      setTimeout(() => location.reload(), 120); return;
    }
    if (m.t === "pon") {
      if (typeof m.id === "string" && r.CATALOGO.some((d) => d.id === m.id) && r.cosas.length < 120) { const c = r.pon(m.id), k = metro(), x = mandos.target.x / k, z = mandos.target.z / k;
        if (m.aqui && c && Math.hypot(x, z) > 3) { c.x = r3(x); c.z = r3(z); r.situa(c); } }      // donde está mirando la pantalla (si no es encima del propio objeto)
      mandaEstado(); return;
    }
    if (m.t === "deshace") { if (r.deshace) r.deshace(m.d < 0 ? -1 : 1); mandaEstado(); return; }
    if (m.t === "copia") { const c = cosa(m.k); if (c && r.duplica && r.cosas.length < 120) { const n = r.duplica(c); if (n) r.elige(n); } mandaEstado(); return; }
    if (m.t === "calcula") { if (puedeMover() && r.calculaAparcar) r.calculaAparcar(); mandaEstado(); return; }
    if (m.t === "sim") { if (r.simulacion) r.simulacion(!!m.si); mandaEstado(); return; }
    if (m.t === "quita") { const c = cosa(m.k); if (c) { const s = r.seleccion ? r.seleccion() : [], l = s.length > 1 && s.includes(c) ? s.slice() : [c]; for (const o of l) if (!o.fija) r.quita(o); } mandaEstado(); return; }      // con varias elegidas, se quitan todas
    if (m.t === "elige") { const c = cosa(m.k); if (c) r.elige(c, m.mas ? true : undefined); else if (!m.k) r.elige(null); mandaEstado(); return; }      // mas: se suma a lo elegido (o se quita, si ya lo estaba)
    if (m.t === "agrupa") { const s = r.seleccion ? r.seleccion().slice() : []; if (m.si) { if (s.length > 1 && r.agrupa) r.agrupa(s); } else for (const o of s) o.gid = 0; mandaEstado(); return; }
    if (m.t === "alinea") { const c = cosa(m.k); if (c && !c.fija && (c.def.esCoche || c.def.vehiculo) && r.alinea && ["morro", "centro", "trasera", "ejeDel", "ejeTras", "batalla", "izq", "dcha", "medio", "encima"].includes(m.como)) r.alinea(c, m.como); mandaEstado(); return; }
    if (m.t === "mapa") {                                            // el mapa aéreo de fondo, pedido desde el mando
      if (m.quita) { if (r.quitaMapa) r.quitaMapa(); }
      else if (r.mapaEn && num(m.lat) && num(m.lon) && Math.abs(m.lat) <= 90 && Math.abs(m.lon) <= 180) { try { Promise.resolve(r.mapaEn(+(+m.lat).toFixed(6), +(+m.lon).toFixed(6), entre(num(m.lado) ? m.lado : 60, 20, 400))).then(mandaEstado, mandaEstado); } catch (err) { /* sin mapa */ } }
      mandaEstado(); return;
    }
    if (m.t === "mueve") {
      if (!Array.isArray(m.l) || !alDia(m)) return;
      for (const e of m.l.slice(0, 80)) { if (!Array.isArray(e)) continue; const [k, x, z, g] = e, c = cosa(k); if (!c || c.fija || !num(x) || !num(z) || !num(g)) continue; c.x = entre(x, -60, 60); c.z = entre(z, -60, 60); c.giro = g; if (m.l.length === 1 && c.def && c.def.id === "techo" && r.acopla) r.acopla(c); r.situa(c); }      // el techo, también desde el mando, se pega a las paredes
      return;                                                        // el eco le llega al mando con el siguiente "estado"; él sabe no hacerle caso a lo que está arrastrando
    }
    if (m.t === "gira") { const c = cosa(m.k); if (c && num(m.d) && r.giraSel) { r.elige(c); r.giraSel(entre(m.d, -Math.PI, Math.PI)); } mandaEstado(); return; }
    if (m.t === "coche") {
      if (!puedeMover() || (r.maniobrando && r.maniobrando())) return;
      if (m.casa) { r.quitaManiobra(); manTipo = ""; mandaEstado(); return; }
      if (!num(m.x) || !num(m.z) || !num(m.g) || !alDia(m)) return;
      r.colocaCoche(entre(m.x, -30, 30), entre(m.z, -30, 30), m.g * 180 / Math.PI); return;
    }
    if (m.t === "maniobra") { if (!puedeMover()) return; if (["giro", "linea", "calle"].includes(m.tipo)) { r.maniobra(m.tipo); manTipo = m.tipo; } else { r.quitaManiobra(); manTipo = ""; } mandaEstado(); return; }
    if (m.t === "aparca") { if (!puedeMover() || !r.aparcamiento) return; if (["bateria", "linea", "espiga", "garaje"].includes(m.tipo)) { r.aparcamiento(m.tipo); aparTipo = m.tipo; } else { r.aparcamiento(null); aparTipo = ""; } mandaEstado(); return; }
    if (m.t === "cuad") { if (r.ponCuadricula) r.ponCuadricula(!!m.si); mandaEstado(); return; }
    if (m.t === "oculta" || m.t === "fija") {                        // ver/ocultar y bloquear/soltar lo elegido (su grupo entero, si va en grupo)
      const c = cosa(m.k); if (!c) return; const l = c.gid ? cosas().filter((o) => o.gid === c.gid) : [c];
      for (const o of l) { if (m.t === "oculta") { o.oculta = !!m.si; r.situa(o); } else o.fija = !!m.si; }
      mandaEstado(); return;                                         // sigue elegido: así se puede volver a enseñar o soltar desde el mismo botón
    }
    if (m.t === "minis") {                                           // las miniaturas de las figuras hechas por código (los modelos 3D ya traen la suya): de seis en seis, sin atascar el visor
      if (!r.miniaturaDe || !r.CATALOGO) return; const ids = r.CATALOGO.filter((d) => d.forma !== "modelo").map((d) => d.id), turno = ++turnoMinis; let i = 0;
      (function tanda() { if (turno !== turnoMinis || !canal || !canal.enlazado()) return; const l = []; for (; i < ids.length && l.length < 6; i++) { const u = r.miniaturaDe(ids[i]); if (u && u.length < 60000) l.push([ids[i], u]); } if (l.length) canal.manda({ t: "minis", l }); if (i < ids.length) setTimeout(tanda, 90); })();
      return;
    }
    if (m.t === "traza") {                                           // construir entre dos puntos marcados en el plano del mando
      const ok = (p) => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= 80 && Math.abs(p[1]) <= 80;
      if (typeof m.que === "string" && ok(m.a) && ok(m.b) && r.trazaDesde && r.cosas.length < 120) r.trazaDesde(m.que, [+m.a[0], +m.a[1]], [+m.b[0], +m.b[1]]);
      mandaEstado(); return;
    }
    if (m.t === "techo") { const c = cosa(m.k); if (c && !c.fija && (c.def.id === "techo" || c.def.id === "tejado") && ["plano", "agua", "aguas", "ajusta"].includes(m.tipo) && r.ponTecho) { if (m.tipo === "ajusta") r.ajustaTecho(c); else r.ponTecho(c, m.tipo); } mandaEstado(); return; }      // techo plano, a un agua o a dos
    if (m.t === "talla") {                                           // cambiar el tamaño de una pieza desde el mando
      const c = cosa(m.k); if (!c || c.fija || !tallaDe(c)) return; const o = c.opt, T = tallaDe(c), num = (x, a, b) => typeof x === "number" && isFinite(x) ? entre(x, a, b) : null;
      const a = num(m.a, 0.05, 30), f2 = num(m.f, 0.01, 30), h = num(m.h, 0.01, 12), y = num(m.y, 0, 12);
      if (a != null) o.ancho = a; if (f2 != null) o.fondo = f2; if (h != null && T.h != null) o.alto = h; if (y != null && T.y != null) c.y = y;
      r.construye(c); r.situa(c); mandaEstado(); return;
    }
    if (m.t === "boton") { if (typeof m.k === "string" && m.k.length < 60) pulsaBot(m.k); setTimeout(mandaEstado, 60); setTimeout(mandaEstado, 700); return; }
    if (m.t === "conduce") { if (puedeMover() && r.conduce) r.conduce(!!m.si); padT = 0; mandaEstado(); return; }      // conducir el coche desde el mando
    if (m.t === "pad") { const d = r.conduciendo && r.conduciendo(); if (d && d.pad) { d.pad.gas = m.gas ? 1 : 0; d.pad.atras = m.atras ? 1 : 0; d.pad.izq = m.izq ? 1 : 0; d.pad.der = m.der ? 1 : 0; padT = performance.now(); } return; }
    if (m.t === "rebob") { const d = r.conduciendo && r.conduciendo(); if (d) { d.rebob = !!m.si; padT = performance.now(); } return; }
    if (m.t === "guardaMan") { if (r.guardaManiobra && r.conduciendo && r.conduciendo()) r.guardaManiobra(); mandaEstado(); return; }
    if (m.t === "man") { if (puedeMover() && r.controlMan && ["pausa", "inicio", "repite", "avanza", "retro", "bucle"].includes(m.op)) r.controlMan(m.op); mandaEstado(); return; }
    if (m.t === "repro") { const q = puedeMover() && r.memorias && r.memorias().find((o) => o.n === m.n); if (q && r.reproduce) r.reproduce(q); mandaEstado(); return; }
    if (m.t === "cota") { if (r.ponCota && typeof m.nom === "string" && m.nom.length < 80) r.ponCota(m.nom, !!m.si); mandaEstado(); return; }
    if (m.t === "malla") {                                           // la malla: tamaño del cuadro, lo que abarca, con suelo, con paredes
      if (!r.cuadricula || !r.CUAD) return; const o = {};
      if ([0.1, 0.25, 0.5, 1].includes(m.paso)) o.paso = m.paso; if (m.crece === 1 || m.crece === -1) o.radio = entre(r.CUAD.radio * (m.crece > 0 ? 1.5 : 1 / 1.5), 0.5, 60);
      if (m.suelo === 0 || m.suelo === 1) o.conSuelo = !!m.suelo; if (m.paredes === 0 || m.paredes === 1) o.conParedes = !!m.paredes;
      r.cuadricula(o); if (r.ponCuadricula) r.ponCuadricula(true); mandaEstado(); return;
    }
    if (m.t === "medidas") { if (r.medidas) r.medidas(!!m.si); mandaEstado(); return; }
  }
  // Lo que cambia en la pantalla grande (alguien mueve algo con el ratón, gira la vista, una maniobra mueve el coche...) se le cuenta al mando.
  setInterval(() => {
    { const r0 = R(), d = r0 && r0.conduciendo && r0.conduciendo(); if (d && d.pad && padT && (performance.now() - padT > 800 || !canal || !canal.enlazado())) { d.pad.gas = d.pad.atras = d.pad.izq = d.pad.der = 0; d.rebob = false; padT = 0; } }      // si el mando deja de hablar, el coche suelta el acelerador
    if (!canal || !canal.enlazado()) return; const r = R(); if (nCat >= 0 && r && r.CATALOGO && r.CATALOGO.length !== nCat) mandaCat();      // las referencias han cargado después del saludo
    const f = foto(), l = []; for (const c of f.cosas) { const j = JSON.stringify(c); if (ultCosas.get(c.k) !== j) { ultCosas.set(c.k, j); l.push(c); } }
    if (restoDe(f) !== ultResto || clavesDe(f) !== ultClaves || (l.length && !conDelta)) { apunta(f); enviado.enteros++; canal.manda(f); }
    else if (l.length) { enviado.parciales++; enviado.letras += JSON.stringify(l).length; canal.manda({ t: "cosas", l }); }
  }, 150);
  setInterval(() => {
    if (!canal || !canal.enlazado()) return;
    const p = pose(), fp = JSON.stringify(p); if (fp !== ultPose) { ultPose = fp; canal.manda({ t: "pose", x: p.x, z: p.z, g: p.g }, true); }
    if (performance.now() - camDelMando < 300) return;
    const c = camMsg(), firma = JSON.stringify(c); if (firma !== ultCam) { ultCam = firma; canal.manda(c, true); }
  }, 50);

  // ---------- Botón "Móvil" y ventanita con el QR ----------
  const el = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...hijos); return e; };
  const boton = el("button", { type: "button", id: "mandoBoton", title: "Manejar el visor desde el móvil" }, "Móvil", el("span", { className: "punto" })); boton.setAttribute("aria-pressed", "false");
  (document.getElementById("vistas") || document.body).append(boton);
  if (PROY) document.body.classList.add("proy");
  if (v.MOVIL && Math.min(innerWidth, innerHeight) < 600 && !local && !PROY) boton.hidden = true;      // viendo el visor en un teléfono no tiene sentido manejarlo desde otro
  const qr = el("canvas", { width: 10, height: 10 }), pCodigo = el("p", { className: "codigo" }), enlace = el("a", { target: "_blank", rel: "noopener" }), pEstado = el("p", { className: "estado" });
  const bNuevo = el("button", { type: "button", textContent: "Código nuevo", title: "Cambia el código: el móvil que estuviera enlazado deja de mandar" }), bFuera = el("button", { type: "button", textContent: "Desconectar" });
  const dirProy = () => location.origin + location.pathname + "?proyeccion";
  const bProy = el("button", { type: "button", textContent: "Copiar enlace", title: "Ábrelo en la pantalla o el proyector: sale solo el visor, con un QR para manejarlo desde el móvil" });
  bProy.addEventListener("click", async () => { const u = dirProy(); try { await navigator.clipboard.writeText(u); bProy.textContent = "Copiado"; } catch (err) { prompt("Enlace de proyección:", u); } setTimeout(() => { bProy.textContent = "Copiar enlace"; }, 1800); });
  const bCompleta = el("button", { type: "button", textContent: "Pantalla completa" });
  bCompleta.addEventListener("click", () => { const d = document.documentElement; try { if (document.fullscreenElement) document.exitFullscreen(); else (d.requestFullscreen || d.webkitRequestFullscreen).call(d); } catch (err) { /* el navegador no deja */ } });
  const ventana = el("div", { id: "mandoVentana", hidden: true },
    el("div", { className: "cab" }, el("h2", { textContent: "Manejar desde el móvil" }), el("button", { type: "button", textContent: "✕", ariaLabel: "Cerrar", onclick: () => abre(false) })),
    qr, el("p", { textContent: "Lee este código con la cámara del móvil." }), pCodigo, el("p", {}, enlace), pEstado, el("div", { className: "pie" }, bNuevo, PROY ? bCompleta : bFuera), el("div", { className: "proy" }, el("span", { textContent: "Para proyectar en otra pantalla, solo el visor:" }), bProy));
  document.body.appendChild(ventana);
  const direccion = () => (local ? new URL("mando.html", import.meta.url).href : WEB_MANDO) + "?sala=" + sala + (via === "bc" ? "&via=bc" : "") + "&v=22";      // el número obliga al móvil a coger la página nueva y no una guardada
  async function pintaQR() {
    const url = direccion(); pCodigo.textContent = salaBonita(sala); enlace.href = url; enlace.textContent = url.replace(/^https?:\/\//, "");
    try {
      await cargaGuion(QR_URL, QR_SRI); const q = window.qrcode(0, "M"); q.addData(url); q.make();
      const n = q.getModuleCount(), k = 6, mg = 4, g = qr.getContext("2d"); qr.width = qr.height = (n + 2 * mg) * k; g.fillStyle = "#fff"; g.fillRect(0, 0, qr.width, qr.height); g.fillStyle = "#000";
      for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (q.isDark(f, c)) g.fillRect((c + mg) * k, (f + mg) * k, k, k);
      qr.hidden = false;
    } catch (err) { qr.hidden = true; console.warn("Mando: no se pudo dibujar el QR", err); }      // sin QR queda la dirección escrita
  }
  let fase = "", cierraSolo = 0, vuelveQR = 0;
  function alEstado(texto, si, f) {
    const antes = fase; fase = f; boton.dataset.fase = si ? "enlazado" : f === "error" || f === "ocupada" ? "error" : "esperando";
    pEstado.textContent = si ? "Móvil conectado" : f === "cortado" ? "Sin enlace: esperando al móvil…" : texto; pEstado.classList.toggle("si", si);
    boton.title = si ? "Móvil conectado" : "Manejar el visor desde el móvil (sin enlace)";
    const r = R(), avisa = (t) => { if (r && r.pista && !enDemo()) r.pista(t); };
    if (si && antes !== "enlazado") { avisa("Móvil conectado: ya puedes manejar el visor desde el teléfono."); clearTimeout(cierraSolo); cierraSolo = setTimeout(() => { if (canal && canal.enlazado()) abre(false); }, 1500); }
    if (!si && antes === "enlazado") avisa("Móvil sin enlace. Se volverá a conectar solo.");
    if (f === "sinpaso" && antes !== "sinpaso") avisa("Un móvil intenta enlazar, pero las redes no dejan conectar directamente. Poned el móvil y esta pantalla en la misma wifi.");
    if (PROY) { clearTimeout(vuelveQR); if (!si) vuelveQR = setTimeout(() => { if (!canal || !canal.enlazado()) abre(true); }, antes === "enlazado" ? 4000 : 0); }      // proyectando: sin móvil, el QR vuelve a salir
    if (f === "ocupada") setTimeout(() => arranca(nuevaSala()), 0);  // otra pestaña tiene esta sala: se inventa otra
  }
  function para() { if (canal) canal.cierra(); canal = null; fase = ""; delete boton.dataset.fase; boton.title = "Manejar el visor desde el móvil"; }
  function arranca(s) {
    para(); sala = limpiaSala(s) || nuevaSala(); try { sessionStorage.setItem(GUARDA, sala); if (PROY) localStorage.setItem(GUARDA_PROY, sala); } catch (err) { /* sin almacén: la sala dura hasta recargar */ }
    canal = abreCanal({ sala, papel: "visor", via, estado: alEstado, recibe }); pintaQR();
  }
  function abre(si) { ventana.hidden = !si; boton.setAttribute("aria-pressed", String(si)); if (si && !canal) arranca(nuevaSala()); }
  boton.addEventListener("click", () => abre(ventana.hidden));
  bNuevo.addEventListener("click", () => arranca(nuevaSala()));
  bFuera.addEventListener("click", () => { para(); sala = ""; try { sessionStorage.removeItem(GUARDA); } catch (err) { /* nada */ } abre(false); });
  // Si esta pestaña ya tenía una sala (se ha recargado el visor, o se ha pasado del coche al flycase), se vuelve a abrir sola: el móvil se reengancha sin leer otro QR.
  if (PROY) {                                                        // proyectando: la sala de esta pantalla (la de siempre, o una nueva la primera vez) se abre sola, con el QR a la vista
    let s = ""; try { s = limpiaSala(sessionStorage.getItem(GUARDA)) || limpiaSala(localStorage.getItem(GUARDA_PROY)); } catch (err) { /* sin almacén */ }
    arranca(s.length >= 8 ? s : nuevaSala()); abre(true);
    const luz = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible") await navigator.wakeLock.request("screen"); } catch (err) { /* el navegador no deja */ } };      // que la pantalla no se duerma a media demostración
    luz(); document.addEventListener("visibilitychange", luz);
  } else try {
    const s = limpiaSala(sessionStorage.getItem(GUARDA)), rec = sessionStorage.getItem(GUARDA + ".rec"); sessionStorage.removeItem(GUARDA + ".rec");
    if (s.length >= 8) { arranca(s); setTimeout(() => { if ((!canal || !canal.enlazado()) && !/[?&](demo|promo)\b/.test(location.search)) abre(true); }, 9000); }      // si tras recargar el móvil no vuelve solo, se abre el panel con el QR para enlazarlo otra vez
    if (rec === "sim") { let n = 0; const t = setInterval(() => { const r = R(); if (r && r.simulacion) { clearInterval(t); r.simulacion(true); } else if (++n > 80) clearInterval(t); }, 250); }      // se refrescó desde el mando estando en Simulación: se vuelve a entrar
  } catch (err) { /* sin almacén */ }

  window.__mandoVisor = { proy: PROY, dirProy, abre, arranca, para, sala: () => sala, direccion, canal: () => canal, esf, foto, recibidos: () => recibidos, via, local, enviado, conDelta: () => conDelta };
  return window.__mandoVisor;
}
