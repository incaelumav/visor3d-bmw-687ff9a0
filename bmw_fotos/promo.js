// promo.js — rueda el material del vídeo promocional. Con ?promo en la dirección, el visor hace solo una serie de tomas
// (rótulos animados, un cursor que se ve, el móvil en pantalla) y va dejando marcas en el título de la pestaña:
//   PROMO|n|nombre|velocidad      velocidad 0 = trozo que se corta en el montaje (preparar, esperar un cálculo); 1 = tal cual; 2 = al doble…
// Quien graba (scripts\graba_promo.ps1) apunta la hora de cada marca y scripts\monta_promo.py corta y pega con ellas.
// ?promo=7 empieza en la toma 7 y &hasta=9 acaba en la 9 (para ensayar). Usa los ayudantes de demo.js (mira, orbita, espera…).
const ESTILO = `
body.promo #ayuda, body.promo #direccion, body.promo #demoTexto, body.promo #demoBoton { display: none !important; }
#promoRot { position: fixed; left: 60px; bottom: 138px; z-index: 60; pointer-events: none; max-width: 700px; }
#promoRot.der { left: auto; right: 60px; max-width: 600px; } #promoRot.der .tit { font-size: 54px; } #promoRot.der .inf { font-size: 23px; }
#promoRot.alta { bottom: 236px; }
#promoRot::before { content: ""; position: absolute; inset: -70px -150px -70px -90px; z-index: -1; background: radial-gradient(ellipse at 35% 55%, rgba(8, 10, 13, 0.7), rgba(8, 10, 13, 0) 68%); opacity: 0; transition: opacity 0.4s; }
#promoRot.entra::before { opacity: 1; }
#promoRot .sec { display: inline-block; font: 600 21px var(--titulo); letter-spacing: 0.18em; text-transform: uppercase; color: #14171a; background: var(--acento); padding: 4px 13px 3px; border-radius: 4px; }
#promoRot .tit { font: 600 64px/1.0 var(--titulo); color: #fff; margin-top: 10px; text-shadow: 0 2px 22px rgba(0, 0, 0, 0.85), 0 0 3px rgba(0, 0, 0, 0.6); text-wrap: balance; letter-spacing: 0.005em; }
#promoRot .inf { display: inline-block; font: 500 25px/1.3 var(--cuerpo); color: #eef2f5; margin-top: 12px; background: rgba(16, 19, 22, 0.8); padding: 8px 15px 9px; border-left: 4px solid var(--acento); border-radius: 0 8px 8px 0; max-width: 640px; }
#promoRot .inf.si { border-left-color: #3fd68a; } #promoRot .inf.no { border-left-color: #ff6b6b; }
#promoRot > * { position: relative; opacity: 0; transform: translateX(-34px); }
#promoRot.entra > * { animation: promoEntra 0.42s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; } #promoRot.entra .tit { animation-delay: 0.07s; } #promoRot.entra .inf { animation-delay: 0.16s; }
#promoRot .inf.cambia { animation: promoCambia 0.45s ease-out forwards; }
@keyframes promoEntra { to { opacity: 1; transform: none; } }
@keyframes promoCambia { from { opacity: 0.2; transform: translateY(8px); } to { opacity: 1; transform: none; } }
#promoTar { position: fixed; inset: 0; z-index: 70; pointer-events: none; display: flex; flex-direction: column; justify-content: center; padding: 0 9vw; background: linear-gradient(100deg, rgba(13, 15, 18, 0.96) 0%, rgba(13, 15, 18, 0.9) 46%, rgba(13, 15, 18, 0.35) 100%); opacity: 0; transition: opacity 0.35s; }
#promoTar.ve { opacity: 1; } #promoTar.opaca { background: #0f1215; }
#promoTar .k { font: 600 26px var(--titulo); letter-spacing: 0.26em; text-transform: uppercase; color: var(--acento); }
#promoTar .t { font: 600 118px/0.98 var(--titulo); color: #fff; margin: 14px 0 0; max-width: 1300px; text-wrap: balance; }
#promoTar .s { font: 400 34px/1.3 var(--cuerpo); color: #c9d2d9; margin-top: 26px; max-width: 1050px; }
#promoTar ul { list-style: none; padding: 0; margin: 30px 0 0; display: grid; grid-template-columns: repeat(2, minmax(0, 560px)); gap: 13px 44px; }
#promoTar li { font: 500 29px/1.25 var(--cuerpo); color: #eef2f5; padding-left: 24px; border-left: 4px solid var(--acento); }
#promoTar.ve .k, #promoTar.ve .t, #promoTar.ve .s, #promoTar.ve li { animation: promoSube 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; } #promoTar.ve .t { animation-delay: 0.08s; } #promoTar.ve .s { animation-delay: 0.2s; }
@keyframes promoSube { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
#promoCur { position: fixed; left: 0; top: 0; z-index: 90; pointer-events: none; width: 30px; height: 30px; filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.7)); }
#promoCur[hidden] { display: none; }
#promoCur span { position: absolute; left: 30px; top: 22px; white-space: nowrap; font: 600 16px var(--cuerpo); color: #14171a; background: var(--acento); border-radius: 7px; padding: 3px 9px; opacity: 0; transition: opacity 0.15s; }
#promoCur span.ve { opacity: 1; }
.promoOnda { position: fixed; z-index: 89; pointer-events: none; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; border: 3px solid var(--acento); animation: promoOnda 0.5s ease-out forwards; }
@keyframes promoOnda { to { transform: scale(4.2); opacity: 0; } }
#promoTel { position: fixed; right: 54px; bottom: 132px; z-index: 65; width: 812px; height: 375px; transform-origin: 100% 100%; transform: translateY(560px) scale(1.12); transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); border: 13px solid #07090b; border-radius: 40px; box-shadow: 0 0 0 2px #2c333a, 0 24px 70px rgba(0, 0, 0, 0.7); background: #07090b; overflow: hidden; box-sizing: content-box; }
#promoTel.ve { transform: scale(1.12); } #promoTel iframe { width: 812px; height: 375px; border: 0; display: block; }`;

export function iniciaPromo(v, api) {
  const { THREE, camara, mandos, lienzo, pide, metro: M } = v, W = () => window.__visor, R = () => W().refs;
  const Q = new URLSearchParams(location.search), desde = Math.max(1, parseInt(Q.get("promo"), 10) || 1), hasta = parseInt(Q.get("hasta"), 10) || 999;
  try { if (localStorage.getItem("visor3d.maniobras:" + location.pathname.replace(/[^/]*$/, "")) || localStorage.getItem("visor3d.mapa")) { for (const k of Object.keys(localStorage)) if (/^visor3d\.(maniobras|mapa)/.test(k)) localStorage.removeItem(k); location.reload(); return; } } catch (err) { /* sin almacén */ }
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: ESTILO })); document.body.classList.add("promo");
  const el = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...hijos.filter((h) => h != null)); return e; };
  const rotEl = el("div", { id: "promoRot" }), tarEl = el("div", { id: "promoTar" }), curEl = el("div", { id: "promoCur", hidden: true }), curTx = el("span");
  curEl.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 2l15 9.5-6.6 1.4L16 20.5l-2.9 1.3-3.5-7.4L4.5 19z" fill="#fff" stroke="#14171a" stroke-width="1.4" stroke-linejoin="round"/></svg>'; curEl.append(curTx);
  document.body.append(rotEl, tarEl, curEl);
  const d = api.hazDemo(api.turnoNuevo()), espera = d.espera, marcas = [];
  const marca = (nombre, vel) => { marcas.push([nombre, vel, Math.round(performance.now()), W().refs ? W().refs.cosas.length : 0]); document.title = "PROMO|" + marcas.length + "|" + nombre + "|" + vel; };
  const corte = (n) => marca(n || "corte", 0);
  const hastaQue = async (cond, tope = 20) => { const fin = performance.now() + tope * 1000; while (performance.now() < fin) { if (cond()) return true; await espera(0.1); } return false; };

  // ---------- rótulos y tarjetas ----------
  function rot(sec, tit, inf, clase) { rotEl.classList.remove("entra"); rotEl.textContent = ""; if (!tit) return; rotEl.append(el("div", { className: "sec", textContent: sec }), el("div", { className: "tit", textContent: tit }), inf ? el("div", { className: "inf" + (clase ? " " + clase : ""), textContent: inf }) : null); void rotEl.offsetWidth; rotEl.classList.add("entra"); }
  function rotInfo(inf, clase) { let e = rotEl.querySelector(".inf"); if (!e) { e = el("div", { className: "inf" }); rotEl.append(e); } e.className = "inf" + (clase ? " " + clase : ""); e.textContent = inf; e.style.opacity = 1; e.style.transform = "none"; void e.offsetWidth; e.classList.add("cambia"); }
  function tarjeta(k, t, s, lista, opaca) { tarEl.textContent = ""; tarEl.classList.toggle("opaca", !!opaca); tarEl.append(el("div", { className: "k", textContent: k }), el("div", { className: "t", textContent: t }), s ? el("div", { className: "s", textContent: s }) : null); if (lista) { const ul = el("ul"); lista.forEach((x, i) => { const li = el("li", { textContent: x }); li.style.animationDelay = (0.25 + i * 0.09) + "s"; ul.append(li); }); tarEl.append(ul); } void tarEl.offsetWidth; tarEl.classList.add("ve"); }
  const ladoRot = (der) => rotEl.classList.toggle("der", !!der);      // con la ventana de Maniobras abierta (a la izquierda), el rótulo va a la derecha
  const tarjetaFuera = () => tarEl.classList.remove("ve");

  // ---------- cursor que se ve, y los clics de mentira que mueven las herramientas de verdad ----------
  let cx = innerWidth * 0.55, cy = innerHeight * 0.62;
  const ponCur = () => { curEl.style.transform = "translate(" + (cx - 4).toFixed(1) + "px," + (cy - 2).toFixed(1) + "px)"; };
  const ev = (tipo, extra) => lienzo.dispatchEvent(new PointerEvent(tipo, Object.assign({ bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 77, pointerType: "mouse", isPrimary: true, button: 0, buttons: 1 }, extra)));
  const mueve = () => ev("pointermove", { button: -1, buttons: 0 });
  const raton = (x, y, seg = 0.6, conEventos = true) => new Promise((ok) => { curEl.hidden = false; const x0 = cx, y0 = cy, t0 = performance.now(); (function paso() { let u = Math.min(1, (performance.now() - t0) / (seg * 1000)); const s = u * u * (3 - 2 * u); cx = x0 + (x - x0) * s; cy = y0 + (y - y0) * s; ponCur(); if (conEventos) mueve(); pide(2); if (u >= 1) ok(); else requestAnimationFrame(paso); })(); });
  const onda = () => { const o = el("div", { className: "promoOnda" }); o.style.left = cx + "px"; o.style.top = cy + "px"; document.body.append(o); setTimeout(() => o.remove(), 600); };
  const clic = async () => { onda(); ev("pointerdown"); ev("pointerup", { buttons: 0 }); await espera(0.14); };
  const dice = async (tx, seg = 0.7) => { curTx.textContent = tx; curTx.classList.add("ve"); setTimeout(() => curTx.classList.remove("ve"), seg * 1000); };
  const pant = (x, z, y = 0) => { camara.updateMatrixWorld(); const p = new THREE.Vector3(x * M, y * M + 0.012, z * M).project(camara), b = lienzo.getBoundingClientRect(); return [b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height]; };
  const aSuelo = (x, z, seg) => raton(...pant(x, z), seg);
  const dbg = []; const ruleta = async (x, z, seg = 0.6) => { await aSuelo(x, z, seg); onda(); dice("clic derecho"); const antes = [R().seleccion().length, R().cosas.length, !!R().herramienta()]; R().abreRuleta(cx, cy, false); dbg.push([x, z, Math.round(cx), Math.round(cy), R().ruleta() && R().ruleta().titulo, ...antes]); await espera(0.55); return !!R().ruleta(); };
  const ruletaEn = async (px, py, seg = 0.6) => { await raton(px, py, seg); onda(); dice("clic derecho"); R().abreRuleta(cx, cy, false); await espera(0.55); return !!R().ruleta(); };
  const sector = async (i, pausa = 0.28) => { const rl = R().ruleta(); if (!rl) return; const a = -Math.PI / 2 + i * Math.PI / 4; await raton(rl.x + 102 * Math.cos(a), rl.y + 102 * Math.sin(a), 0.36); await espera(pausa); onda(); ev("pointerdown"); ev("pointerup", { buttons: 0 }); await espera(0.22); };
  const esc = () => { for (let i = 0; i < 2; i++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); };
  const tecla = (k, baja) => window.dispatchEvent(new KeyboardEvent(baja ? "keydown" : "keyup", { key: k, bubbles: true, cancelable: true }));
  const botonCon = (raiz, texto) => [...(raiz || document).querySelectorAll("button")].find((b) => b.textContent.trim() === texto && b.offsetParent);
  const pulsaBoton = async (b, seg = 0.5) => { if (!b) return; const r = b.getBoundingClientRect(); await raton(r.left + r.width / 2, r.top + r.height / 2, seg, false); onda(); b.click(); await espera(0.2); };
  const vacia = () => { const r = R(); esc(); r.quitaManiobra(); if (r.conduciendo()) r.conduce(false); while (r.cosas.length) r.quita(r.cosas[0]); r.elige(null); r.eligeCoche(false); r.memorias().length = 0; r.abre(false); r.abreEd(false); r.abreMan(false); r.medidas(false); const fi = document.getElementById("refFila"); if (fi) fi.hidden = true; };
  const pone = (id, x, z, giro, opt) => { const r = R(), c = r.pon(id); if (opt) { Object.assign(c.opt, opt); r.construye(c); } c.x = x; c.z = z; if (giro != null) c.giro = giro; c.y = 0; r.situa(c); return c; };
  const escenario = (k) => { const b = document.querySelector('[data-escenario="' + k + '"]'); if (b) b.click(); };
  const ancha = () => R().colocaCoche(0, 0, 0, true);                // sin nada montado la vista no se aleja del coche: así se le da sitio para mirar a un lado
  const resumen = (t) => String(t || "").split(" También")[0].split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".");      // las dos primeras frases: si entra y cómo

  // ---------- las tomas ----------
  const TOMAS = [];
  const toma = (nombre, f) => TOMAS.push([nombre, f]);

  toma("intro", async () => {
    await d.mira(28, 10, 1.5, 0.1); corte("prep"); await espera(0.6);
    marca("intro", 1); tarjeta("Visor 3D para concesionarios", "El coche de verdad. En 3D. En tu garaje.", "Escaneado con fotos, con sus medidas reales y un simulador para comprobar si te cabe."); const o = d.orbita(50, 4.4); await espera(3.9); tarjetaFuera(); await o;
  });
  toma("coche", async () => {
    marca("coche", 1); rot("El coche", "Escaneado con 158 fotos", "Se gira, se acerca y se recorre en cualquier navegador.");
    await d.mira(-35, 9, 1.05, 2.2, 0.42); await d.orbita(-100, 3.4);
  });
  toma("detalle", async () => {
    marca("detalle", 1); rot("Detalle", "Cada pieza, de cerca", "Un toque en un círculo y la cámara va al faro, a la llanta, al retrovisor…"); d.zona("faro"); await espera(4.3);
    corte(); const f = d.fotos(), z = f && d.zonaFotos("faro"); if (f && z) { f.ponModo("burbuja"); await espera(0.8); f.abreBurbuja(z); await espera(2.2); }
    marca("foto", 1); rot("Detalle", "Y la foto real, encima", "Cada punto de la burbuja es una foto a resolución completa, encajada sobre el 3D."); if (f && z) { await espera(0.9); f.tocaPunto(0); await espera(2.3); f.tocaPunto(1); await espera(2.2); }
    corte(); if (f) { f.cierraBurbuja(true); f.ponModo("no"); } await espera(0.6); await d.libre(); rot();
  });
  toma("escenarios", async () => {
    await d.mira(40, 8, 1.35, 0.6); for (const k of ["carretera", "atardecer", "noche", "calle"]) { escenario(k); await espera(k === "calle" ? 6 : 2.5); } escenario("estudio"); await espera(1.5);      // se cargan antes, fuera de toma
    marca("escenarios", 1); rot("Entorno", "En estudio, en carretera, de noche…", "O en la calle real donde se fotografió."); const o = d.orbita(-75, 7.4);
    await espera(1.3); for (const k of ["carretera", "atardecer", "noche", "calle"]) { escenario(k); await espera(1.5); } await o;
    corte(); escenario("estudio"); rot(); await espera(1.2);
  });
  toma("simulacion", async () => {
    await d.mira(60, 30, 2.1, 0.8); R().simulacion(true); R().ponCuadricula(true, false); await espera(1.4);
    marca("tar_sim", 1); tarjeta("Simulación", "¿Te cabe? Compruébalo.", "Medidas reales, referencias de tamaño y un editor para montar tu garaje, tu calle o tu aparcamiento."); const o = d.orbita(-30, 3.6); await espera(3.1); tarjetaFuera(); await o;
  });
  toma("medidas", async () => {
    marca("medidas", 1); rot("Medidas", "Todas sus medidas, a escala real", "Largo, ancho, alto, batalla, vías y voladizos, con la ficha del coche."); R().medidas(true); const fi = document.getElementById("refFicha"); if (fi) fi.classList.remove("plegada");
    await d.mira(90, 7, 1.3, 1.8); await espera(1.2); await d.mira(55, 52, 1.7, 2.0); await espera(1.0);
    corte(); R().medidas(false); rot(); await d.mira(112, 10, 1.7, 0.5, 0.55); await espera(0.5);
  });
  toma("referencias", async () => {
    const r = R(); marca("referencias", 1); rot("Referencias", "¿Cabe la familia? ¿Y las maletas?", "Personas, niños, perros, sillas de bebé y maletas, todo a tamaño real.");
    const o = d.orbita(-55, 6.2); for (const id of ["hombre", "mujer", "nino6", "perro_labrador", "carrito"]) { r.pon(id); r.elige(null); await espera(0.55); }
    const a = r.pon("maleta_grande"), b = r.pon("maleta_cabina"); r.elige(null); await espera(0.9); r.lleva(a, "maletero"); r.lleva(b, "maletero"); a.z = -0.27; b.z = 0.33; r.situa(a); r.situa(b); r.elige(null); rotInfo("Las maletas, al maletero con un botón: se ven a través de la chapa."); await o;
    await d.mira(205, 26, 1.2, 1.5, 0.6); await espera(1.2);
    corte(); vacia(); rot(); await d.mira(28, 30, 2.3, 0.5, 0.3, [0.2, 1.2]); await espera(0.4);
  });
  toma("comparar", async () => {
    const r = R(); let c = r.pon("glb_golf_r32"); r.lleva(c, "lado"); r.alinea(c, "morro"); r.elige(null); await espera(2.5);      // que cargue el modelo antes de la toma
    marca("comparar", 1); rot("Comparar", "Al lado de tu coche de ahora", "36 vehículos a escala, alineados por el morro, el eje o la batalla."); await d.orbita(-55, 3.6);
    r.lleva(c, "encima"); r.alinea(c, "eje"); c.estilo = "cristal"; r.estilo(c); r.elige(null); rotInfo("O superpuestos, para ver la diferencia de un vistazo."); await d.mira(90, 8, 1.35, 1.6); await espera(1.5);
    corte(); r.quita(c); const bus = pone("glb_citaro", 0, 4.2, 0), tra = pone("glb_iveco_trailer", -1, -4.6, 0); r.elige(null); await d.mira(35, 16, 3.2, 0.5, 0.8); await espera(3.5);
    marca("grandes", 1); rot("Comparar", "Del utilitario al tráiler", "Turismos, furgonetas, autobuses y camiones con modelo 3D."); await d.mira(-20, 22, 5.2, 3.6, 0.8); await espera(0.4);
    corte(); vacia(); rot();
  });
  toma("editor", async () => {
    const r = R(); ancha(); await d.mira(90, 52, 4.4, 0.8, 0.2, [-1.2, -5.0]); await espera(1.0);
    marca("tar_editor", 1); tarjeta("El editor", "Monta tu sitio en un minuto", "Paredes, columnas, suelos y plazas. Con medidas en vivo."); await espera(2.7); tarjetaFuera(); await espera(0.4);
    marca("pared", 1.15); rot("Editor", "Clic derecho y a construir", "La ruleta sale donde está el cursor: pared, habitación, bordillo, piezas, plazas, techos, suelo.");
    await ruleta(-3.5, -9.5, 0.8); await espera(0.5); await sector(0, 0.4); await aSuelo(6.5, -9.5, 1.3); await clic();
    await clic(); await aSuelo(6.5, -3.5, 1.0); await clic(); esc(); r.elige(null); await espera(0.3);      // suelta la pared: elegida, su aro se llevaría el clic siguiente
    marca("habitacion", 1.25); rot("Editor", "Habitaciones y suelos, de un trazo", "De esquina a esquina, con la medida a la vista y un imán que encaja las piezas.");
    await ruleta(-3, -8.8, 0.6); await sector(1); await aSuelo(1, -4.6, 1.1); await clic(); esc(); r.elige(null);
    await ruleta(1.8, -8.8, 0.5); await sector(6); await aSuelo(6, -4, 1.0); await clic(); esc(); r.elige(null); await espera(0.3);
    marca("piezas", 1.25); rot("Editor", "Columnas, rampas, techos…", "Y sobre una pieza, la ruleta cambia: duplicar, girar, medir, bloquear o borrar.");
    await ruleta(3.9, -6.4, 0.5); await sector(3); await sector(0); await espera(0.4);
    const col = r.cosas[r.cosas.length - 1]; if (col) { const p = pant(col.x, col.z, 1.0); await ruletaEn(p[0], p[1], 0.4); await espera(0.5); await sector(0, 0.4); r.elige(null); await espera(0.7); }
    corte(); vacia(); rot(); curEl.hidden = true;
  });
  toma("plazas", async () => {
    const r = R(); ancha(); await d.mira(90, 54, 5.6, 0.8, 0.2, [-5, -10]); for (const id of ["glb_megane2", "glb_fiat500", "glb_tesla3", "glb_qashqai", "glb_transit"]) { const c = pone(id, 40, 40, 0); await espera(0.5); r.quita(c); } await espera(1.5);      // se cargan los modelos antes
    rotEl.classList.add("alta"); marca("plazas", 1.3); rot("Editor", "Un aparcamiento, arrastrando una línea", "Va contando las plazas mientras arrastras.");
    await ruleta(10, -4, 0.8); await sector(4, 0.35); await sector(0, 0.35); await aSuelo(-10, -4, 1.6); await espera(0.4);
    rotInfo("En batería, en espiga o en línea: la rueda del ratón cambia el ángulo."); const rueda = (dy) => lienzo.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: dy, clientX: cx, clientY: cy }));
    rueda(100); mueve(); await espera(0.8); rueda(100); mueve(); await espera(0.8); rueda(-100); rueda(-100); mueve(); await espera(0.6); await clic(); esc(); await espera(0.3);
    await pulsaBoton(botonCon(document.getElementById("refFila"), "Otra enfrente"), 0.7); rotInfo("Otra fila enfrente, con su pasillo, de un clic."); await espera(0.8); curEl.hidden = true;
    const pl = r.cosas.filter((c) => c.def.id === "plaza"), ids = ["glb_megane2", "glb_fiat500", "glb_tesla3", "glb_qashqai", "glb_transit", "glb_golf_r32", "glb_megane2", "glb_tesla3"], cuales = [0, 2, 3, 5, 8, 9, 11, 13].filter((i) => i < pl.length);
    const o = d.mira(62, 36, 4.4, 3.0, 0.2, [-1, -10]); for (let k = 0; k < cuales.length; k++) { const p = pl[cuales[k]]; pone(ids[k], p.x, p.z, p.giro + Math.PI / 2 + (k % 2 ? Math.PI : 0)); r.elige(null); await espera(0.3); } await o; await espera(0.5);
    corte(); vacia(); rot();
  });
  const garaje = (puerta) => { const r = R(); r.ENT.puerta = puerta; r.ENT.ancho = 3.1; r.ENT.fondo = 5.2; r.montaEntrada(); const xP = 4.52 / 2 + 2.5, z0 = 1.817 / 2 + 0.6; if (!r.cosas.some((c) => c.def.id === "plaza")) pone("plaza", xP, z0 + r.ENT.fondo / 2, 0); r.elige(null); return [xP, z0]; };
  const calcula = async (nombre, vel, alAcabar) => {                    // pulsa "Calcular cómo aparcar" desde la ruleta del coche, corta la espera y deja la ruta acelerada
    const r = R(); const p = pant(0.3, 0, 0.9); await ruletaEn(p[0], p[1], 0.7); await espera(0.4); await sector(1, 0.45); curEl.hidden = true; await espera(0.5);
    corte("calculando"); await hastaQue(() => !r.calculando(), 40); const ver = r.veredicto(); await espera(0.15);
    marca(nombre, vel); if (ver) rotInfo(resumen(ver.texto), ver.ok ? "si" : "no"); if (alAcabar) alAcabar(ver); await espera(0.6); await hastaQue(() => !r.reproduciendo(), 60); await espera(vel > 1 ? 1.6 : 0.4); return ver;
  };
  toma("calculo", async () => {
    const r = R(); rotEl.classList.remove("alta"); ladoRot(true); garaje(2.6); await d.mira(-72, 56, 3.3, 0.8, 0.2, [3.6, 1.2]); await espera(1.0);
    marca("tar_calc", 1); tarjeta("El cálculo", "¿Entra en tu garaje?", "Con lo que has montado, calcula la mejor maniobra. Y si roza, no la da por buena."); await espera(2.9); tarjetaFuera(); await espera(0.4);
    marca("calc_pide", 1); rot("Cálculo", "¿Entra? Un botón y lo calcula", "Puerta de 2,60 m, garaje de 3,10 × 5,20 m y una calle de 6 m."); await espera(0.8);
    await calcula("calc_ruta", 2.5);
    corte(); r.quitaManiobra(); r.memorias().length = 0; pone("mujer", 3.3, 0.35, 0); pone("hombre", 6.6, -1.7, 0); pone("perro_labrador", 5.2, -2.6, 0); r.elige(null); await espera(0.8);
    marca("peatones_pide", 1); rot("Cálculo", "Personas, columnas, coches: todo cuenta", "Dos peatones y un perro en medio de la maniobra."); await espera(1.0);
    await calcula("peatones_ruta", 4);
    corte(); r.quitaManiobra(); r.memorias().length = 0; for (const c of r.cosas.filter((c) => ["mujer", "hombre", "perro_labrador"].includes(c.def.id))) r.quita(c); garaje(1.85); await d.mira(-80, 50, 2.6, 0.6, 0.2, [4.2, 1.4]); await espera(0.8);
    marca("noentra_pide", 1); rot("Cálculo", "Y si no entra, lo dice", "La misma plaza, con una puerta de 1,85 m."); await espera(0.9);
    await calcula("noentra", 1); await espera(2.2);
    corte(); vacia(); rot(); ladoRot(false);
  });
  toma("maniobras", async () => {
    const r = R(); r.maniobra("giro"); await d.mira(-60, 60, 4.7, 0.6, 0.2, [-1.7, 4.5]); await espera(0.5);
    marca("giro", 3); rot("Maniobras", "Su círculo de giro, a escala", "11 m entre bordillos: lo que necesita para dar la vuelta."); await espera(12.3);
    corte(); r.maniobra("calle", 6); await d.mira(-70, 52, 5.3, 0.6, 0.1, [0.5, -1.5]); await espera(0.4);
    marca("calle", 3); rot("Maniobras", "¿Da la vuelta en tu calle?", r.infoCalle().split(". ")[0] + "."); await espera(Math.max(3, r.duraManiobra() - 0.5));
    corte(); r.quitaManiobra(); vacia(); rot();
  });
  toma("conducir", async () => {
    const r = R(); pone("pared", 19, 0, Math.PI / 2, { ancho: 30, fondo: 0.15, alto: 2.2 }); pone("glb_megane2", 6, -3.4, 0); pone("glb_tesla3", 11.5, 3.6, 0); pone("columna", 9, 1.2, 0); r.elige(null); await espera(2.5);
    await d.mira(150, 20, 1.9, 0.6); await espera(0.4);
    marca("conducir", 1); rot("Conducir", "O condúcelo tú, como en un videojuego", "Con las flechas o con el móvil. La maniobra se graba y se puede repetir."); r.conduce(true); await espera(1.0);
    tecla("w", true); await espera(1.3); tecla("d", true); await espera(0.55); tecla("d", false); tecla("a", true); await espera(1.0); tecla("a", false); tecla("d", true); await espera(0.5); tecla("d", false);
    await hastaQue(() => { const c = r.conduciendo(); return !c || (c.rec && c.rec.toques > 0); }, 9); await espera(0.5); tecla("w", false); await espera(0.3); r.conduce(false); const ver = r.veredicto();
    rot("Conducir", "Si chocas, lo dice", ver ? ver.texto.replace(/^Grabada «[^»]*»: /, "") : "", ver && ver.ok ? "si" : "no"); await d.mira(150, 34, 2.4, 1.2, 0.3, [r.pose().x, r.pose().z]); await espera(1.6);
    corte(); r.quitaManiobra(); vacia(); rot();
  });
  toma("mapa", async () => {
    const r = R(); await r.mapaEn(40.4712, -3.6135, 200); await hastaQue(() => r.hayMapa(), 15); r.colocaCoche(-9, 2, 80, true); await d.mira(215, 16, 1.5, 0.6, 0.4, [-9, 2]); await espera(1.5);      // una rotonda de Madrid: un sitio cualquiera, público
    marca("mapa", 1); rot("Tu sitio", "Sobre la foto aérea de tu calle", "Ortofoto real del IGN, a escala: se escribe la dirección y se monta encima."); await d.mira(180, 68, 8.5, 4.6, 0.2, [-5, 0]); await espera(0.8);
    corte(); r.quitaMapa(); vacia(); rot();
  });
  toma("movil", async () => {
    const r = R(), mv = window.__mandoVisor; if (!mv) return; await d.mira(35, 24, 2.3, 0.6); pone("hombre", 1.2, 1.9, 0); r.elige(null);
    mv.abre(true); await hastaQue(() => !!mv.sala(), 8); await espera(1.2);
    const tel = el("div", { id: "promoTel" }), marco = el("iframe", { src: mv.direccion() }); tel.append(marco); document.body.append(tel);
    await hastaQue(() => { try { return document.getElementById("mandoBoton").dataset.fase === "enlazado" && marco.contentWindow.__mando; } catch (err) { return false; } }, 25); await espera(2.2); mv.abre(true); await espera(0.4);      // al enlazar, la ventana del código se cierra sola: se vuelve a abrir para la toma
    marca("movil_qr", 1); rot("Móvil", "El móvil es el mando", "Se lee el código y el teléfono maneja la pantalla grande."); await espera(1.2); tel.classList.add("ve"); await espera(2.0);
    corte(); mv.abre(false); await espera(0.6);
    const fw = marco.contentWindow, fd = fw.document, tq = fd.getElementById("toque");
    const dedo = () => { const e = fd.createElement("div"); e.style.cssText = "position:fixed;z-index:999;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(255,178,36,.38);border:2px solid #ffb224;pointer-events:none;left:-90px;top:0;transition:opacity .15s"; fd.body.append(e); return e; };
    const toca = (dest, tipo, id, x, y) => dest.dispatchEvent(new fw.PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: id, pointerType: "touch", isPrimary: id === 1, clientX: x, clientY: y, button: 0, buttons: tipo === "pointerup" ? 0 : 1 }));
    const d1 = dedo(), d2 = dedo(), pon = (e, x, y) => { e.style.left = x + "px"; e.style.top = y + "px"; };
    const desliza = (dest, e, id, x0, y0, x1, y1, seg) => new Promise((ok) => { const t0 = performance.now(); (function paso() { let u = Math.min(1, (performance.now() - t0) / (seg * 1000)); const s = u * u * (3 - 2 * u), x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s; pon(e, x, y); toca(dest, "pointermove", id, x, y); pide(2); if (u >= 1) ok(); else requestAnimationFrame(paso); })(); });
    marca("movil_mitades", 1); rot("Móvil", "Una mitad desplaza, la otra gira", "Los dos dedos a la vez: te mueves mientras miras, como con un mando.");
    await espera(0.7); pon(d1, 190, 215); toca(tq, "pointerdown", 1, 190, 215); pon(d2, 610, 190); toca(tq, "pointerdown", 2, 610, 190);
    await Promise.all([desliza(tq, d1, 1, 190, 215, 300, 150, 2.2), desliza(tq, d2, 2, 610, 190, 500, 215, 2.2)]); await Promise.all([desliza(tq, d1, 1, 300, 150, 170, 190, 1.8), desliza(tq, d2, 2, 500, 215, 640, 170, 1.8)]);
    toca(tq, "pointerup", 1, 170, 190); toca(tq, "pointerup", 2, 640, 170); d1.style.opacity = 0; d2.style.opacity = 0; await espera(0.4);
    corte(); await d.mira(-40, 32, 2.9, 0.5, 0.25, [0, -2.7]); await espera(0.4);
    marca("movil_mas", 1); rot("Móvil", "Añadir cosas con un dedo", "Se mantiene el «+», se desliza por las burbujas y se suelta.");
    const bMas = fd.getElementById("bMas"), rb = bMas.getBoundingClientRect(), bx = rb.left + rb.width / 2, by = rb.top + rb.height / 2; d1.style.opacity = 1; pon(d1, bx, by); toca(bMas, "pointerdown", 1, bx, by); await espera(0.7);
    let fan = fw.__mando.fan(), it = fan && fan.pos.find((p) => p.it.t === "Vehículos");
    if (it) { await desliza(bMas, d1, 1, bx, by, it.x, it.y, 0.16); await espera(0.9); fan = fw.__mando.fan(); const hoja = fan && (fan.pos.find((p) => /Mégane II/.test(p.it.t)) || fan.pos.find((p) => p.it.img));
      if (hoja) { await desliza(bMas, d1, 1, it.x, it.y, (it.x + hoja.x) / 2 + 20, (it.y + hoja.y) / 2 + 20, 0.12); await desliza(bMas, d1, 1, (it.x + hoja.x) / 2 + 20, (it.y + hoja.y) / 2 + 20, hoja.x, hoja.y, 0.14); await espera(0.7); toca(bMas, "pointerup", 1, hoja.x, hoja.y); } else toca(bMas, "pointercancel", 1, it.x, it.y); }
    else toca(bMas, "pointercancel", 1, bx, by);
    d1.style.opacity = 0; await espera(0.8); await d.mira(-40, 32, 3.3, 1.0, 0.25, [-1.4, -4.4]); await espera(0.7);      // lo añadido cae en el centro de la vista, medio tapado por el teléfono: se aparta la vista para verlo entero
    marca("movil_plano", 1); rot("Móvil", "Y el plano, a pantalla completa", "Se toca, se agranda y se trabaja dentro: mover, girar, duplicar."); await espera(0.9); fw.__mando.planoGrande(true); await espera(2.2); fw.__mando.planoGrande(false); await espera(0.5);
    corte(); tel.classList.remove("ve"); await espera(0.7); tel.remove(); mv.para(); vacia(); rot();
  });
  toma("final", async () => {
    R().simulacion(false); R().ponCuadricula(false, false); await d.mira(30, 11, 1.45, 0.8); await espera(0.8);
    marca("final", 1); tarjeta("Visor 3D + Simulación", "Verlo, medirlo y saber si cabe.", null, ["El coche real, escaneado con fotos", "Fotos reales en cada detalle", "Medidas y referencias a escala", "36 vehículos para comparar", "Editor de garajes y aparcamientos", "Cálculo de maniobras con colisiones", "Conducción grabada, como un videojuego", "El móvil como mando"]); const o = d.orbita(-70, 7.5); await espera(7.0); await o;
    marca("fuera", 0);
  });

  async function rueda() {
    const carga = document.getElementById("carga"); await hastaQue(() => !(carga && !carga.hidden && getComputedStyle(carga).display !== "none" && getComputedStyle(carga).opacity !== "0") && W() && W().refs, 120); await espera(2.5);
    { const fl = el("div"); fl.style.cssText = "position:fixed;inset:0;z-index:999;background:#ff00ff"; document.body.append(fl); await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); marca("sync", 0); await espera(0.3); fl.remove(); await espera(0.5); }      // un destello morado: con él se casa la hora del vídeo con la de estas marcas
    corte("carga"); R().simulacion(desde > 5); R().ponCuadricula(desde > 5, false);
    const det = document.getElementById("detalle");
    if (det && !det.hidden && det.getAttribute("aria-pressed") !== "true") { det.click(); await hastaQue(() => { const g = W().grupos && W().grupos.detalle; return g && g.visible && g.children.length; }, 150); await espera(2.5); }
    const giro = document.getElementById("giro"); if (giro && giro.getAttribute("aria-pressed") === "true") giro.click();
    for (let i = desde - 1; i < Math.min(hasta, TOMAS.length); i++) { try { await TOMAS[i][1](); } catch (e) { console.warn("Promo, toma " + (i + 1) + " (" + TOMAS[i][0] + "):", e); marca("error_" + TOMAS[i][0], 0); try { vacia(); rot(); tarjetaFuera(); curEl.hidden = true; } catch (e2) { /* seguir */ } } }
    marca("fuera", 0); window.__promoMarcas = marcas; document.title = "PROMO (fin) " + JSON.stringify(marcas);
  }
  window.__promo = { dbg, marcas, TOMAS, rot, tarjeta, tarjetaFuera, vacia, pant };
  rueda();
}
