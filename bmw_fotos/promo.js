// promo.js — rueda el material del vídeo promocional. Con ?promo en la dirección, el visor hace solo una serie de tomas
// (rótulos animados, un cursor que se ve, el móvil en pantalla) y va dejando marcas en el título de la pestaña:
//   PROMO|n|nombre|velocidad      velocidad 0 = trozo que se corta en el montaje (preparar, esperar un cálculo); 1 = tal cual; 2 = al doble…
// Quien graba (scripts\graba_promo.ps1) apunta la hora de cada marca y scripts\monta_promo.py corta y pega con ellas.
// La narración: cada frase de promo_guion.json es un sonido (scripts\voz_promo.ps1); aquí voz("nombre") apunta cuándo empieza (marca con velocidad -1)
// y espera lo que dura (promo_voz.json). El cursor maneja los menús de verdad: bola, plano, listas, fichas.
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
#promoTel.ve { transform: scale(1.12); } #promoTel iframe { width: 812px; height: 375px; border: 0; display: block; }
.promoSobre { outline: 2px solid var(--acento) !important; outline-offset: 2px; }
#refPlano.promoGrande { width: var(--plano, 560px); max-width: calc(100vw - 16px); } #refPlano.promoGrande .herr { display: flex; } #refPlano.promoGrande .asaT { display: block; }
#refBola { transition: width 0.3s ease, height 0.3s ease; } #refBola.promoBola { width: 210px; height: 210px; }
body.promo #fotosBarra button:not([data-modo="burbuja"]) { display: none; }
#promoTar.cred .t { font-size: 64px; } #promoTar.cred .s { font-size: 25px; line-height: 1.45; max-width: 1500px; }`;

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
  let velAhora = 1;
  const marca = (nombre, vel) => { if (vel > 0) velAhora = vel; marcas.push([nombre, vel, Math.round(performance.now()), W().refs ? W().refs.cosas.length : 0]); document.title = "PROMO|" + marcas.length + "|" + nombre + "|" + vel; };
  const corte = (n) => marca(n || "corte", 0);
  const hastaQue = async (cond, tope = 20) => { const fin = performance.now() + tope * 1000; while (performance.now() < fin) { if (cond()) return true; await espera(0.1); } return false; };

  // ---------- rótulos y tarjetas ----------
  function rot(sec, tit, inf, clase) { rotEl.classList.remove("entra"); rotEl.textContent = ""; if (!tit) return; rotEl.append(el("div", { className: "sec", textContent: sec }), el("div", { className: "tit", textContent: tit }), inf ? el("div", { className: "inf" + (clase ? " " + clase : ""), textContent: inf }) : null); void rotEl.offsetWidth; rotEl.classList.add("entra"); }
  function rotInfo(inf, clase) { let e = rotEl.querySelector(".inf"); if (!e) { e = el("div", { className: "inf" }); rotEl.append(e); } e.className = "inf" + (clase ? " " + clase : ""); e.textContent = inf; e.style.opacity = 1; e.style.transform = "none"; void e.offsetWidth; e.classList.add("cambia"); }
  function tarjeta(k, t, s, lista, opaca) { tarEl.textContent = ""; tarEl.classList.toggle("opaca", !!opaca); tarEl.append(el("div", { className: "k", textContent: k }), el("div", { className: "t", textContent: t })); if (s) tarEl.append(el("div", { className: "s", textContent: s })); if (lista) { const ul = el("ul"); lista.forEach((x, i) => { const li = el("li", { textContent: x }); li.style.animationDelay = (0.25 + i * 0.09) + "s"; ul.append(li); }); tarEl.append(ul); } void tarEl.offsetWidth; tarEl.classList.add("ve"); }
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
  const dice = async (tx, seg = 0.7) => { const der = cx > innerWidth - 240; curTx.style.left = der ? "auto" : "30px"; curTx.style.right = der ? "26px" : "auto"; curTx.textContent = tx; curTx.classList.add("ve"); setTimeout(() => curTx.classList.remove("ve"), seg * 1000); };
  const pant = (x, z, y = 0) => { camara.updateMatrixWorld(); const p = new THREE.Vector3(x * M, y * M + 0.012, z * M).project(camara), b = lienzo.getBoundingClientRect(); return [b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height]; };
  const aSuelo = (x, z, seg) => raton(...pant(x, z), seg);
  const dbg = []; const ruleta = async (x, z, seg = 0.6) => { await aSuelo(x, z, seg); onda(); dice("clic derecho"); const antes = [R().seleccion().length, R().cosas.length, !!R().herramienta()]; R().abreRuleta(cx, cy, false); dbg.push([x, z, Math.round(cx), Math.round(cy), R().ruleta() && R().ruleta().titulo, ...antes]); await espera(0.55); return !!R().ruleta(); };
  const ruletaEn = async (px, py, seg = 0.6) => { await raton(px, py, seg); onda(); dice("clic derecho"); R().abreRuleta(cx, cy, false); await espera(0.55); return !!R().ruleta(); };
  const sector = async (i, pausa = 0.28) => { const rl = R().ruleta(); if (!rl) return; const a = -Math.PI / 2 + i * Math.PI / 4; const antes = rl.items; await raton(rl.x + 102 * Math.cos(a), rl.y + 102 * Math.sin(a), 0.36); await espera(pausa); if (R().ruleta() === rl && rl.items === antes) { onda(); ev("pointerdown"); ev("pointerup", { buttons: 0 }); } await espera(0.22); };      // con el ratón basta llegar al rótulo: solo se pulsa si no se ha elegido ya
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

  // ---------- narración: cada frase del guion (promo_guion.json) es un sonido; aquí solo se apunta cuándo empieza y se espera lo que dura ----------
  let DUR = {}, finVoz = 0;
  const voz = (id, cola = 0.35) => { const seg = ((DUR[id] || 6) + cola) * (velAhora || 1); marcas.push(["voz:" + id, -1, Math.round(performance.now()), 0]); finVoz = performance.now() + seg * 1000; return espera(seg); };
  const hastaVoz = async (resto) => { const falta = (finVoz - performance.now()) / 1000 - resto * (velAhora || 1); if (falta > 0) await espera(falta); };      // espera a que a la frase le quede ese resto

  // ---------- el cursor sobre los menús de verdad ----------
  let sobreEl = null, asomado = null;
  const sobre = (e) => { if (sobreEl) sobreEl.classList.remove("promoSobre"); sobreEl = e || null; if (e) e.classList.add("promoSobre"); };
  const centro = (e, fx = 0.5, fy = 0.5) => { const r = e.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };
  const aLaVista = async (e) => { const p = e.closest("#refPanel, #refFicha, #refCuad, #refEdit, #refMan"); if (!p) return; const a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.top < b.top + 44 || a.bottom > b.bottom - 6) { e.scrollIntoView({ block: "center", behavior: "smooth" }); await espera(0.45); } };
  const va = async (e, seg = 0.5, fx, fy) => { if (!e) return false; await aLaVista(e); await raton(...centro(e, fx, fy), seg, false); sobre(e); return true; };
  const pulsa = async (e, seg = 0.5, pausa = 0.25) => { if (!(await va(e, seg))) return false; await espera(0.12); onda(); e.click(); await espera(pausa); return true; };
  const evEn = (dest, tipo, extra) => dest.dispatchEvent(new PointerEvent(tipo, Object.assign({ bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 78, pointerType: "mouse", isPrimary: true, button: 0, buttons: 1 }, extra)));
  const ratonEn = (dest, x, y, seg = 0.5, botones = 0) => new Promise((ok) => { curEl.hidden = false; const x0 = cx, y0 = cy, t0 = performance.now(); (function paso() { const u = Math.min(1, (performance.now() - t0) / (seg * 1000)), s = u * u * (3 - 2 * u); cx = x0 + (x - x0) * s; cy = y0 + (y - y0) * s; ponCur(); evEn(dest, "pointermove", { button: -1, buttons: botones }); pide(2); if (u >= 1) ok(); else requestAnimationFrame(paso); })(); });
  const toque = async (dest) => { onda(); evEn(dest, "pointerdown"); evEn(dest, "pointerup", { buttons: 0 }); await espera(0.14); };
  const seVe = (e) => !!e && !e.hidden && e.getClientRects().length > 0;      // offsetParent no vale: las ventanas son fijas y siempre da nulo
  const panel = () => document.getElementById("refPanel");
  const item = (nombre) => [...panel().querySelectorAll("button.conMini")].find((b) => { const s = b.querySelector("span"); return s && s.textContent.trim() === nombre; });
  const tab = async (t, seg = 0.5, pausa = 0.3) => {                    // la pestaña de una clase de figuras; si no cabe en la tira, está en el abanico de «Más»
    let b = [...document.querySelectorAll("#refTira button")].find((q) => q.title === t && !q.closest(".abanico") && seVe(q));
    if (!b) { const mas = [...document.querySelectorAll("#refTira .mas > button")].find(seVe); if (mas) { await pulsa(mas, seg, 0.5); seg = 0.35; b = [...document.querySelectorAll("#refTira .abanico button")].find((q) => q.title === t); } }
    return pulsa(b, seg, pausa); };
  const marcaDe = (c) => c && panel().querySelector('.fila input[data-n="' + c.n + '"]');
  const cosa = (id) => R().cosas.find((c) => c.def.id === id);
  const deja = () => { if (asomado) { asomado.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); asomado = null; } };
  const asoma = async (b, seg = 0.45, pausa = 0.8) => { if (!b) return; deja(); await va(b, seg); asomado = b; b.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })); await espera(pausa); };      // pasar por encima: la figura se asoma en la escena
  const anade = async (b, seg = 0.45, pausa = 0.5) => { if (!b) return; await asoma(b, seg, 0.4); onda(); b.click(); asomado = null; await espera(pausa); };
  const circulo = (nombre) => [...document.querySelectorAll("#zonas button")].find((b) => b.getAttribute("aria-label") === "Acercar a " + nombre && b.getBoundingClientRect().width > 0);
  const lzBola = () => document.querySelector("#refBola > canvas");
  const pomo = (nombre) => { const c = lzBola(), r = c.getBoundingClientRect(); let sx = 0, sy = 0, n = 0; for (let y = 5; y < r.height; y += 5) for (let x = 5; x < r.width; x += 5) { c.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: r.left + x, clientY: r.top + y, pointerId: 78, pointerType: "mouse" })); if (c.title === nombre) { sx += x; sy += y; n++; } } c.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); return n ? [r.left + sx / n, r.top + sy / n] : null; };      // dónde está ahora ese punto de la bola: se pregunta a la propia bola
  const bolaGrande = (si) => document.getElementById("refBola").classList.toggle("promoBola", si);
  const arrastraVista = (dx, dy, seg) => new Promise((ok) => { const x0 = cx, y0 = cy, t0 = performance.now(); let ua = 0; camara.updateMatrixWorld(); const e = camara.matrixWorld.elements, n = Math.hypot(e[0], e[2]) || 1, rx = e[0] / n, rz = e[2] / n, k = camara.position.distanceTo(mandos.target) * 2 * Math.tan(camara.fov * Math.PI / 360) / innerHeight;
    (function paso() { const u = Math.min(1, (performance.now() - t0) / (seg * 1000)), s = u * u * (3 - 2 * u), ds = s - ua; ua = s; cx = x0 + dx * s; cy = y0 + dy * s; ponCur(); R().desplazaVista((-rx * dx + rz * dy * 1.6) * ds * k, (-rz * dx - rx * dy * 1.6) * ds * k); if (u >= 1) ok(); else requestAnimationFrame(paso); })(); });      // con la mano puesta, arrastrar desplaza: el suelo sigue al cursor
  const sobreSector = async (i, pausa = 0.45) => { const rl = R().ruleta(); if (!rl) return; const a = -Math.PI / 2 + i * Math.PI / 4; await raton(rl.x + 58 * Math.cos(a), rl.y + 58 * Math.sin(a), 0.3); await espera(pausa); };      // a media distancia: se ilumina el sector sin llegar a elegirlo
  const soloCosas = () => { const r = R(); esc(); while (r.cosas.length) r.quita(r.cosas[0]); r.elige(null); };

  // ---------- las tomas ----------
  toma("intro", async () => {
    await d.mira(28, 10, 1.5, 0.1); corte("prep"); await espera(0.6);
    marca("intro", 1); const v = voz("intro"); tarjeta("Visor 3D para concesionarios", "El coche de verdad. En 3D. En tu garaje.", "Escaneado con fotos, con sus medidas reales y un simulador para comprobar si se adapta a tu espacio."); const o = d.orbita(75, 10.4); await espera(5.0); tarjetaFuera(); await o; await v;
  });
  toma("coche", async () => {
    marca("coche", 1); const v = voz("coche"); rot("El coche", "Escaneado con 158 fotos", "Se gira, se acerca y se recorre en cualquier navegador, sin instalar nada.");
    await d.mira(-35, 9, 1.05, 2.6, 0.42); await d.orbita(-100, 4.0); await d.mira(-52, 15, 1.55, 1.6); await v;
  });
  toma("bola", async () => {
    const c = lzBola(), B = document.getElementById("refBola"); bolaGrande(true); await espera(0.5);
    marca("bola", 1); const v = voz("bola"); rot("Bola de vista", "Un clic, y la cámara vuela", "De frente, de lado, por detrás o desde arriba. Arrastrándola, giro libre.");
    await raton(...centro(c), 1.3, false); sobre(B); await espera(0.9);
    const ronda = async (nombre, pulsar) => { const p = pomo(nombre); if (!p) return; await ratonEn(c, p[0], p[1], 0.5); dice(nombre, 1.0); await espera(pulsar ? 0.4 : 0.75); if (pulsar) { const p2 = pomo(nombre); if (p2 && Math.hypot(p2[0] - cx, p2[1] - cy) > 3) await ratonEn(c, p2[0], p2[1], 0.12); await toque(c); await espera(1.2); } };
    await ronda("De frente"); await ronda("Lado derecho"); await ronda("Por detrás"); await ronda("Desde arriba");
    await ronda("Desde arriba", true); await ronda("Lado derecho", true);
    const r = c.getBoundingClientRect(); await ratonEn(c, r.left + r.width * 0.56, r.top + r.height * 0.5, 0.3); evEn(c, "pointerdown"); dice("arrastrar", 1.6); await ratonEn(c, r.left + r.width * 0.56 - 70, r.top + r.height * 0.5 + 22, 1.5, 1); evEn(c, "pointerup", { buttons: 0 }); c.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); await v;
  });
  toma("bola2", async () => {
    const B = document.getElementById("refBola"), mano = B.querySelector(".mano"), flechas = B.querySelectorAll(".hist"); bolaGrande(true);
    marca("bola2", 1); const v = voz("bola2"); rot("Bola de vista", "Desplazarse, deshacer y rehacer", "Con la mano, arrastrar recorre el suelo en vez de girar.");
    await pulsa(mano, 0.7, 0.3); sobre(null); await raton(innerWidth * 0.42, innerHeight * 0.56, 0.7, false); dice("arrastrar", 2.0); await arrastraVista(330, 60, 1.3); await arrastraVista(-330, -60, 1.1);
    await pulsa(mano, 0.6, 0.2); await va(flechas[0], 0.4); dice("Deshacer", 0.9); await espera(0.9); await va(flechas[1], 0.3); dice("Rehacer", 0.9); await espera(0.9); sobre(null); await v;
  });
  toma("plano", async () => {
    const r = R(), P = document.getElementById("refPlano"), c = P.querySelector("canvas"), verP = document.querySelector("#refBola .verP"); bolaGrande(true); if (P.hidden) verP.click();
    marca("plano", 1); const v = voz("plano"); rot("El plano", "Todo, visto desde arriba", "Se agranda al pasar el cursor. Se recorre, se acerca, y un clic lleva la vista allí.");
    await espera(1.5); await raton(...centro(c), 1.2, false); P.classList.add("promoGrande"); await espera(1.5);
    let q = c.getBoundingClientRect(); await ratonEn(c, q.left + q.width * 0.18, q.top + q.height * 0.24, 0.5); evEn(c, "pointerdown"); dice("arrastrar", 1.0); await ratonEn(c, q.left + q.width * 0.34, q.top + q.height * 0.4, 0.9, 1); evEn(c, "pointerup", { buttons: 0 });
    const rueda = (dy) => c.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: dy, clientX: cx, clientY: cy })); dice("rueda", 1.4); for (let i = 0; i < 3; i++) { rueda(-100); await espera(0.24); } await espera(0.25); for (let i = 0; i < 3; i++) { rueda(100); await espera(0.2); }
    let p = r.planoPant(3.0, -2.4); await ratonEn(c, p[0], p[1], 0.55); await toque(c); await espera(1.3); p = r.planoPant(0.2, 1.5); await ratonEn(c, p[0], p[1], 0.5); await toque(c); await espera(1.0);
    P.classList.remove("promoGrande"); await pulsa(verP, 0.6, 0.9); await pulsa(verP, 0.1, 0.6); sobre(null); await v;
    corte(); P.classList.add("promoGrande"); await espera(0.3); q = c.getBoundingClientRect(); cx = q.left + q.width * 0.34; cy = q.top + q.height * 0.4; evEn(c, "pointerdown"); cx = q.left + q.width * 0.18; cy = q.top + q.height * 0.24; evEn(c, "pointermove", { buttons: 1 }); evEn(c, "pointerup", { buttons: 0 }); P.classList.remove("promoGrande"); bolaGrande(false); { const B = document.getElementById("refBola"); B.style.height = ""; B.style.maxHeight = ""; } curEl.hidden = true;      // el plano se deja como estaba
    await d.mira(-48, 14, 1.5, 0.5, undefined, [0, 0]); await espera(0.5);
  });
  toma("puntos", async () => {
    marca("puntos", 1); const v = voz("puntos"); rot("Puntos de interés", "Cada pieza, de cerca", "Un toque en un círculo y la cámara va al faro, a la llanta, al retrovisor…");
    await va(circulo("faro"), 1.2); await espera(0.8); let q = circulo("rueda delantera"); await va(q, 0.6); await espera(0.5);
    if (q) { onda(); q.click(); } sobre(null); await espera(3.0);
    const vuelve = document.getElementById("volver"); if (vuelve && !vuelve.hidden) await pulsa(vuelve, 0.6, 1.5); sobre(null);
    q = circulo("retrovisor"); if (q) { await va(q, 0.5); onda(); q.click(); sobre(null); await espera(2.8); } await v;
    corte(); await d.libre(); curEl.hidden = true; await d.mira(-48, 14, 1.5, 0.5, undefined, [0, 0]); await espera(0.5);
  });
  toma("fotos", async () => {
    const f = d.fotos(); if (!f) return;
    marca("fotos", 1); const v = voz("fotos"); rot("Fotos reales", "La foto de verdad, sobre el 3D", "Una burbuja con un punto por cada foto: eliges desde dónde mirar.");
    await pulsa(document.getElementById("fotosBoton"), 1.0, 0.5); await pulsa(document.querySelector('#fotosBarra button[data-modo="burbuja"]'), 0.6, 0.4);
    const q = circulo("faro"); await va(q, 0.7); if (q) { onda(); q.click(); } sobre(null); const hay = () => { const b = document.getElementById("fotoBurbuja"); return seVe(b) ? b : null; }; await hastaQue(hay, 8); await espera(1.5);
    const B = hay(); if (B) { const c = B.querySelector("canvas"); let r = c.getBoundingClientRect();
      await ratonEn(c, r.left + r.width * 0.64, r.top + r.height * 0.6, 0.8); sobre(B); evEn(c, "pointerdown"); dice("girar", 1.2); await ratonEn(c, r.left + r.width * 0.38, r.top + r.height * 0.5, 1.0, 1); evEn(c, "pointerup", { buttons: 0 });
      const punto = async (n, pausa) => { const ps = ((f.interno().burbuja || {}).pant || []).filter((o) => o.x > 14 && o.y > 14 && o.x < r.width - 14 && o.y < r.height - 14), de = ps.filter((o) => o.delante), lista = de.length > n ? de : ps, o = lista[n % Math.max(1, lista.length)]; if (!o) return; r = c.getBoundingClientRect(); await ratonEn(c, r.left + o.x, r.top + o.y, 0.5); await toque(c); await espera(0.4); await pulsa(botonCon(B, "Ver esta foto"), 0.45, pausa); };
      await punto(0, 2.8); rotInfo("La foto real, a resolución completa, encajada sobre el modelo."); await punto(2, 2.6); await v; await pulsa(botonCon(B, "Seguir en 3D"), 0.5, 1.2); } else await v;
    corte(); sobre(null); f.cierraBurbuja(true); f.ponModo("no"); await espera(0.6); await d.libre(); curEl.hidden = true; rot();
  });
  toma("escenarios", async () => {
    await d.mira(40, 8, 1.35, 0.6, undefined, [0, 0]); for (const k of ["carretera", "atardecer", "noche", "calle"]) { escenario(k); await espera(k === "calle" ? 6 : 2.5); } escenario("estudio"); await espera(1.5);      // se cargan antes, fuera de toma
    marca("escenarios", 1); const v = voz("escenarios"); rot("Entorno", "En estudio, en carretera, de noche…", "O en la calle real donde se fotografió."); const o = d.orbita(-80, 9.6);
    await va(document.querySelector('[data-escenario="estudio"]'), 1.2); await espera(1.3); for (const k of ["carretera", "atardecer", "noche", "calle"]) await pulsa(document.querySelector('[data-escenario="' + k + '"]'), 0.35, 0.55); sobre(null); await o; await v;
    corte(); escenario("estudio"); rot(); curEl.hidden = true; await d.mira(-55, 26, 2.1, 0.8, undefined, [0, 0]); await espera(1.0);
  });
  toma("simulacion", async () => {
    marca("simulacion", 1); const v = voz("simulacion"); await espera(1.3); await pulsa(document.getElementById("refSim"), 1.0, 0.6); rot("Simulación", "¿Se adapta a tu espacio?", "Medidas, referencias de tamaño y un editor para montar tu garaje, tu calle o tu aparcamiento.");
    const o = d.orbita(-35, 6.5); for (const id of ["refConducir", "mandoBoton", "refBoton", "refMedidas", "refCuadricula", "refEdicion", "refManiobras"]) { await va(document.getElementById(id), 0.4); await espera(0.32); } sobre(null); await o; await v;
  });
  toma("medidas", async () => {
    marca("medidas", 1); const v = voz("medidas"); rot("Medidas", "Todas sus medidas, a escala real", "Cada cota se enciende o se apaga. La ficha queda siempre a la vista.");
    await pulsa(document.getElementById("refMedidas"), 0.8, 0.3); sobre(null); const fi = document.getElementById("refFicha"); if (fi) fi.classList.remove("plegada");
    await d.mira(-90, 7, 1.3, 2.2, undefined, [0, 0]); await espera(0.7); const m2 = d.mira(-58, 44, 1.8, 3.2, undefined, [0, 0]);
    const plg = fi.querySelector("details.ajustes"); if (plg && !plg.open) await pulsa(plg.querySelector("summary"), 0.5, 0.4);      // los botones de las cotas están en un desplegable de la ficha
    for (const t of ["Alto", "Batalla", "Con retrovisores", "Con retrovisores", "Batalla", "Alto"]) await pulsa(botonCon(fi, t), 0.38, 0.42);
    await m2; const otro = [...fi.querySelectorAll("button")].find((b) => /otro lado/i.test(b.textContent)); await pulsa(otro, 0.5, 1.2); sobre(null); await v;
    corte(); R().medidas(false); rot(); curEl.hidden = true; await d.mira(-55, 36, 2.5, 0.6, undefined, [0, 0]); await espera(0.5);
  });
  toma("cuadricula", async () => {
    const b = document.getElementById("refCuadricula"); if (b.getAttribute("aria-pressed") !== "true") R().ponCuadricula(true, false);
    marca("cuadricula", 1); const v = voz("cuadricula"); rot("Cuadrícula", "La escala, de un vistazo", "Se quita y se pone de un clic. El cuadro, de 5 cm a 1 m.");
    await espera(1.5); await pulsa(b, 0.7, 1.0); await pulsa(b, 0.1, 0.8);
    const w = document.getElementById("refCuad"), s = w && w.querySelector("select"); if (s) { const i0 = s.selectedIndex; for (const i of [4, 2, i0]) { await va(s, 0.5); onda(); s.selectedIndex = i; s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true })); dice(s.options[i].textContent, 1.0); await espera(1.1); } } sobre(null); await v;
    corte(); const x = w && w.querySelector("button.cierra:not(.tri)"); if (x && seVe(w)) x.click(); rot(); curEl.hidden = true; await d.mira(-66, 15, 1.55, 0.6, 0.15, [1.0, 0.1]); await espera(0.5);
  });
  toma("referencias", async () => {
    ladoRot(true); marca("referencias", 1); const v = voz("referencias"); rot("Referencias de tamaño", "Pasas el cursor y la ves. Un clic, y se queda", "Personas de cada talla, a su medida real.");
    if (!seVe(panel())) await pulsa(document.getElementById("refBoton"), 0.9, 0.6); sobre(null);
    await asoma(item("Hombre"), 0.7, 1.0); await asoma(item("Mujer"), 0.4, 0.9); await asoma(item("10 años"), 0.5, 0.9); await asoma(item("2 años"), 0.4, 0.8);
    await anade(item("Hombre"), 0.5, 0.7); await anade(item("Mujer"), 0.4, 0.6); await anade(item("8 años"), 0.5, 0.5); await anade(item("4 años"), 0.4, 0.5); deja(); sobre(null); await v;
  });
  toma("referencias2", async () => {
    const r = R(); ladoRot(true); if (!seVe(panel())) r.abre(true); if (!cosa("hombre")) { for (const id of ["hombre", "mujer", "nino8", "nino4"]) r.pon(id); r.elige(null); await espera(0.5); }
    marca("referencias2", 1); const v = voz("referencias2"); rot("Referencias de tamaño", "Perros, bebés, maletas, mobiliario de calle", "Todo con sus medidas reales."); const cam = d.mira(-74, 17, 1.9, 6, 0.15, [0.2, 0.0]);
    await tab("Perros", 0.6, 0.3); await anade(item("Labrador"), 0.5, 0.4);
    await tab("Bebé", 0.4, 0.3); await anade(item("Carrito de bebé"), 0.5, 0.4); await asoma(item("Silla infantil 100-150 cm"), 0.4, 0.6);
    await tab("Maletas", 0.4, 0.3); await asoma(item("Maleta grande facturada"), 0.4, 0.6);
    await tab("Calle", 0.4, 0.3); await asoma(item("Farola baja"), 0.5, 0.7); await asoma(item("Contenedor 1.100 L"), 0.4, 0.7); await anade(item("Bolardo"), 0.4, 0.6); deja(); sobre(null); await cam; await v;
  });
  toma("maletero", async () => {
    const r = R(); ladoRot(true); if (!seVe(panel())) r.abre(true);
    marca("maletero", 1); const v = voz("maletero"); rot("Referencias de tamaño", "¿Caben las maletas?", "Un botón las lleva al maletero. Y se apilan solas."); const cam = d.mira(-152, 27, 1.4, 1.8, 0.6, [-1.2, -0.3]);
    const alMaletero = async () => { const s = [...panel().querySelectorAll("summary")].find((q) => q.textContent.trim() === "Llevar a"); if (s && !s.parentElement.open) await pulsa(s, 0.4, 0.25); await pulsa(botonCon(panel(), "Maletero"), 0.45, 0.8); };
    await tab("Maletas", 0.5, 0.3); await cam;
    for (const n of ["Maleta grande facturada", "Maleta de cabina", "Maleta mediana facturada"]) { await anade(item(n), 0.5, 0.4); await alMaletero(); } sobre(null); await d.orbita(-28, 1.6); await v;
  });
  toma("grupos", async () => {
    const r = R(); ladoRot(true); if (!seVe(panel())) r.abre(true); if (!cosa("hombre")) { for (const id of ["hombre", "mujer", "nino8", "nino4", "perro_labrador"]) r.pon(id); await espera(0.5); } r.elige(null); await espera(0.3);
    marca("grupos", 1); const v = voz("grupos"); rot("La lista", "Marca, agrupa, oculta, bloquea", "Y en el plano, se arrastra a su sitio."); const cam = d.mira(-70, 26, 2.0, 1.6, 0.15, [0.4, -0.6]);
    const titulo = [...panel().querySelectorAll("h3")].find((h) => /escena/i.test(h.textContent)); await va(titulo, 0.8); await espera(0.9);
    for (const id of ["hombre", "mujer", "nino8", "nino4"]) await pulsa(marcaDe(cosa(id)), 0.38, 0.22);
    await pulsa(botonCon(panel(), "Hacer grupo"), 0.5, 0.7);
    const ojoG = () => { const cab = panel().querySelector(".fila.cabG"); return cab && [...cab.querySelectorAll("button")].find((b) => /ocult|se ve/i.test(b.title || "")); }; await pulsa(ojoG(), 0.5, 0.7); await pulsa(ojoG(), 0.15, 0.5); sobre(null); await cam;
    const P = document.getElementById("refPlano"), c = P.querySelector("canvas"); await raton(...centro(c), 0.8, false); P.classList.add("promoGrande"); await espera(0.5);
    const h = cosa("hombre"); if (h) { let p = r.planoPant(h.x, h.z); await ratonEn(c, p[0], p[1], 0.4); evEn(c, "pointerdown"); dice("arrastrar", 1.3); p = r.planoPant(h.x + 0.9, h.z - 1.7); await ratonEn(c, p[0], p[1], 1.4, 1); evEn(c, "pointerup", { buttons: 0 }); } await espera(0.7); P.classList.remove("promoGrande"); await v;
    corte(); soloCosas(); for (const id of ["glb_golf_r32", "glb_megane2", "glb_transit", "glb_citaro"]) { const q = pone(id, 40, 40, 0); await espera(0.7); r.quita(q); } r.elige(null); await espera(1.5); curEl.hidden = true;      // los modelos se cargan antes, fuera de toma
  });
  toma("vehiculos", async () => {
    const r = R(); ladoRot(true); if (!seVe(panel())) r.abre(true); await d.mira(-62, 22, 2.7, 0.5, 0.5, [0.2, -1.8]); await espera(0.5);
    marca("vehiculos", 1); const v = voz("vehiculos"); rot("Vehículos", "Más de treinta modelos en 3D", "Turismos, furgonetas, autobuses y camiones, a escala.");
    await tab("Vehículos", 0.7, 0.4); await asoma(item("Volkswagen Golf R32"), 0.5, 0.8); await anade(item("Renault Mégane II"), 0.5, 0.6);
    const cam = d.mira(-58, 27, 5.4, 4.0, 0.6, [-1.5, -5]); await anade(item("Ford Transit (furgón corto)"), 0.7, 0.6); await anade(item("Autobús urbano Mercedes Citaro"), 0.6, 0.6); deja(); sobre(null); await cam; await v;
    corte(); soloCosas(); const c = r.pon("glb_golf_r32"); r.lleva(c, "lado"); r.alinea(c, "morro"); r.elige(c); await d.mira(-40, 20, 2.3, 0.5, 0.5, [0.3, -1.0]); await espera(1.0);
  });
  toma("comparar", async () => {
    const r = R(); ladoRot(true); if (!seVe(panel())) r.abre(true); let c = cosa("glb_golf_r32"); if (!c) { c = r.pon("glb_golf_r32"); r.lleva(c, "lado"); r.alinea(c, "morro"); r.elige(c); await espera(2); }
    marca("comparar", 1); const v = voz("comparar"); rot("Comparar", "Al lado, o superpuestos", "Alineados por el morro, por el eje o por la batalla."); const o = d.orbita(-38, 3.0); await va(botonCon(panel(), "Superponer"), 1.2); await o;
    await pulsa(botonCon(panel(), "Superponer"), 0.2, 0.5); const tr = botonCon(panel(), "Ver a través"); if (tr && tr.getAttribute("aria-pressed") !== "true") await pulsa(tr, 0.5, 0.3); sobre(null); await d.mira(-90, 8, 1.4, 1.8, undefined, [0, 0]); await v;
    corte(); vacia(); rot(); ladoRot(false); curEl.hidden = true;
  });
  toma("editor", async () => {
    const r = R(); ancha(); await d.mira(90, 52, 4.4, 0.8, 0.2, [-1.2, -5.0]); await espera(1.0);
    marca("editor", 1.2); const v = voz("editor"); rot("El editor", "Clic derecho, y a construir", "La ruleta sale donde está el cursor: pared, habitación, bordillo, piezas, plazas, techos, suelo."); await espera(1.4);
    await ruleta(-3.5, -9.5, 0.9); for (const i of [1, 3, 4, 6]) await sobreSector(i, 0.4); await sector(0, 0.4); await aSuelo(-3.5, -9.5, 0.5); await clic(); await aSuelo(6.5, -9.5, 1.2); await clic(); r.elige(null);      // la pared va con el cursor: clic donde empieza, clic donde acaba
    { const q = pant(5.6, -9.5, 1.2); await ruletaEn(q[0], q[1], 0.5); await sector(7, 0.3); await aSuelo(6.5, -3.5, 1.0); await clic(); esc(); r.elige(null); await espera(0.3); }      // de la esquina de una pared sale la siguiente
    await ruleta(-3, -8.8, 0.6); await sector(1); await aSuelo(-3, -8.8, 0.4); await clic(); await aSuelo(1, -4.6, 1.1); await clic(); esc(); r.elige(null);
    await ruleta(1.8, -8.8, 0.5); await sector(6); await aSuelo(1.8, -8.8, 0.4); await clic(); await aSuelo(6, -4, 1.0); await clic(); esc(); r.elige(null); await espera(0.3);
    await ruleta(3.9, -6.4, 0.5); await sector(3); await sector(0); await aSuelo(3.9, -6.4, 0.5); await clic(); await espera(0.4); await v;
  });
  toma("editor2", async () => {
    const r = R(); let col = r.cosas.find((c) => c.def.id === "columna"); if (!col) { ancha(); await d.mira(90, 52, 4.4, 0.8, 0.2, [-1.2, -5.0]); col = pone("columna", 3.9, -6.4, 0); r.elige(null); await espera(0.6); }
    marca("editor2", 1); const v = voz("editor2"); rot("El editor", "Sobre cada pieza, la ruleta cambia", "Duplicar, girar, medir, bloquear o borrar."); await espera(0.5);
    let p = pant(col.x, col.z, 1.0); await ruletaEn(p[0], p[1], 0.5); for (const i of [0, 2, 3, 4]) await sobreSector(i, 0.5); await sector(0, 0.4); r.elige(null); await espera(0.5);
    const flechas = document.querySelectorAll("#refBola .hist"); await pulsa(flechas[0], 0.8, 0.7); dice("Deshacer", 0.8); await pulsa(flechas[1], 0.3, 0.7); dice("Rehacer", 0.8); sobre(null); await v;
    corte(); vacia(); rot(); curEl.hidden = true;
  });
  toma("plazas", async () => {
    const r = R(); ancha(); await d.mira(90, 54, 5.6, 0.8, 0.2, [-5, -10]); for (const id of ["glb_megane2", "glb_fiat500", "glb_tesla3", "glb_qashqai", "glb_transit"]) { const c = pone(id, 40, 40, 0); await espera(0.5); r.quita(c); } await espera(1.5);      // se cargan los modelos antes
    rotEl.classList.add("alta"); marca("plazas", 1); const v = voz("plazas"); rot("El editor", "Un aparcamiento, arrastrando una línea", "Va contando las plazas mientras arrastras.");
    await ruleta(10, -4, 0.8); await sector(4, 0.35); await sector(0, 0.35); await sector(0, 0.35); await aSuelo(10, -4, 0.5); await clic(); await aSuelo(-10, -4, 1.6); await espera(0.4);
    rotInfo("En batería, en espiga o en línea: la rueda del ratón cambia el ángulo."); const rueda = (dy) => lienzo.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: dy, clientX: cx, clientY: cy }));
    rueda(100); mueve(); await espera(0.8); rueda(100); mueve(); await espera(0.8); rueda(-100); rueda(-100); mueve(); await espera(0.6); await clic(); esc(); await espera(0.3);
    await pulsaBoton(botonCon(document.getElementById("refFila"), "Otra enfrente"), 0.7); rotInfo("Otra fila enfrente, con su pasillo, de un clic."); await espera(0.8); curEl.hidden = true;
    const pl = r.cosas.filter((c) => c.def.id === "plaza"), ids = ["glb_megane2", "glb_fiat500", "glb_tesla3", "glb_qashqai", "glb_transit", "glb_golf_r32", "glb_megane2", "glb_tesla3"], cuales = [0, 2, 3, 5, 8, 9, 11, 13].filter((i) => i < pl.length);
    const o = d.mira(62, 36, 4.4, 3.0, 0.2, [-1, -10]); for (let k = 0; k < cuales.length; k++) { const q = pl[cuales[k]]; pone(ids[k], q.x, q.z, q.giro + Math.PI / 2 + (k % 2 ? Math.PI : 0)); r.elige(null); await espera(0.3); } await o; await espera(0.5); await v;
    corte(); vacia(); rot();
  });
  const garaje = (puerta) => { const r = R(); r.ENT.puerta = puerta; r.ENT.ancho = 3.1; r.ENT.fondo = 5.2; r.montaEntrada(); const xP = 4.52 / 2 + 2.5, z0 = 1.817 / 2 + 0.6; if (!r.cosas.some((c) => c.def.id === "plaza")) pone("plaza", xP, z0 + r.ENT.fondo / 2, 0); r.elige(null); return [xP, z0]; };
  const calcula = async (nombre, vel, idVoz) => {                       // pulsa "Calcular cómo aparcar" desde la ruleta del coche, corta la espera y deja la ruta acelerada
    const r = R(); await hastaVoz(3.3); const p = pant(0.3, 0, 0.9); await ruletaEn(p[0], p[1], 0.7); await espera(0.4); await sector(1, 0.45); curEl.hidden = true; await espera(0.5);
    corte("calculando"); await hastaQue(() => !r.calculando(), 40); const ver = r.veredicto(); await espera(0.15);
    marca(nombre, vel); const vz = idVoz ? voz(idVoz) : null; if (ver) rotInfo(resumen(ver.texto), ver.ok ? "si" : "no"); await espera(0.6); await hastaQue(() => !r.reproduciendo(), 60); await espera(vel > 1 ? 1.6 : 0.4); if (vz) await vz; return ver;
  };
  toma("calculo", async () => {
    const r = R(); rotEl.classList.remove("alta"); ladoRot(true); garaje(2.6); await d.mira(-72, 56, 3.3, 0.8, 0.2, [3.6, 1.2]); await espera(1.0);
    marca("tar_calc", 1); voz("calculo"); tarjeta("El cálculo", "¿Entra en tu garaje?", "Con lo que has montado, calcula la mejor maniobra. Y si roza, no la da por buena."); await espera(2.2); tarjetaFuera(); await espera(0.4);
    rot("Cálculo", "¿Entra? Un botón y lo calcula", "Puerta de 2,60 m, garaje de 3,10 × 5,20 m y una calle de 6 m."); await d.orbita(-14, 2.5);
    await calcula("calc_ruta", 2, "calculo2");
    corte(); r.quitaManiobra(); r.memorias().length = 0; pone("mujer", 9.0, -1.6, 0); pone("hombre", 7.4, 0.9, 0); pone("perro_labrador", 4.6, -3.2, 0); r.elige(null); await d.mira(-72, 56, 3.3, 0.4, 0.2, [3.6, 1.2]); await espera(0.8);
    marca("peatones_pide", 1); voz("peatones"); rot("Cálculo", "Personas, columnas, coches: todo cuenta", "Dos peatones y un perro en medio de la maniobra."); await espera(1.0);
    await calcula("peatones_ruta", 4);
    corte(); r.quitaManiobra(); r.memorias().length = 0; for (const c of r.cosas.filter((c) => ["mujer", "hombre", "perro_labrador"].includes(c.def.id))) r.quita(c); garaje(1.85); await d.mira(-80, 50, 2.6, 0.6, 0.2, [4.2, 1.4]); await espera(0.8);
    marca("noentra_pide", 1); const v = voz("noentra"); rot("Cálculo", "Y si no entra, lo dice", "La misma plaza, con una puerta de 1,85 m."); await espera(0.9);
    await calcula("noentra", 1); await espera(2.2); await v;
    corte(); vacia(); rot(); ladoRot(false);
  });
  toma("maniobras", async () => {
    const r = R(), M2 = () => document.getElementById("refMan"); ladoRot(true); await d.mira(-60, 60, 4.7, 0.6, 0.2, [-1.7, 4.5]); await espera(0.5);
    marca("giro_abre", 1); voz("giro"); rot("Maniobras", "Su círculo de giro, a escala", "11 m entre bordillos: lo que necesita para dar la vuelta."); await pulsa(document.getElementById("refManiobras"), 0.7, 0.5); await pulsa(botonCon(M2(), "Círculo de giro"), 0.6, 0.2); sobre(null); curEl.hidden = true;
    marca("giro", 2.2); await espera(Math.max(8, r.duraManiobra() - 0.4));
    corte(); r.quitaManiobra(); await d.mira(-70, 52, 5.3, 0.6, 0.1, [0.5, -1.5]); await espera(0.4);
    marca("calle_abre", 1); voz("calle"); rot("Maniobras", "¿Da la vuelta en tu calle?", "Aceras, fachadas y coches aparcados: la calle entera, a escala."); if (!seVe(M2())) r.abreMan(true); await pulsa(botonCon(M2(), "Dar la vuelta en una calle"), 0.8, 0.3); sobre(null); curEl.hidden = true; await espera(0.6);
    marca("calle", 2); rotInfo(String(r.infoCalle() || "").split(". ")[0] + "."); await espera(Math.max(16, r.duraManiobra() - 0.5));
    corte(); r.quitaManiobra(); vacia(); rot(); ladoRot(false);
  });
  toma("conducir", async () => {
    const r = R(); pone("pared", 19, 0, Math.PI / 2, { ancho: 30, fondo: 0.15, alto: 2.2 }); pone("glb_megane2", 6, -3.4, 0); pone("glb_tesla3", 11.5, 3.6, 0); pone("columna", 9, 1.2, 0); r.elige(null); await espera(2.5);
    await d.mira(150, 20, 1.9, 0.6); await espera(0.4);
    marca("conducir", 1); const v = voz("conducir"); rot("Conducir", "O condúcelo tú, como en un videojuego", "Con las flechas o con el móvil. La maniobra se graba y se puede repetir."); await pulsa(document.getElementById("refConducir"), 0.8, 0.9); sobre(null); curEl.hidden = true; if (!r.conduciendo()) r.conduce(true);
    tecla("w", true); await espera(1.3); tecla("d", true); await espera(0.55); tecla("d", false); tecla("a", true); await espera(1.0); tecla("a", false); tecla("d", true); await espera(0.5); tecla("d", false);
    await hastaQue(() => { const c = r.conduciendo(); return !c || (c.rec && c.rec.toques > 0); }, 9); await espera(0.5); tecla("w", false); await espera(0.3); r.conduce(false); const ver = r.veredicto();
    rot("Conducir", "Si tocas algo, lo dice", ver ? ver.texto.replace(/^Grabada «[^»]*»: /, "") : "", ver && ver.ok ? "si" : "no"); await d.mira(150, 34, 2.4, 1.2, 0.3, [r.pose().x, r.pose().z]); await espera(1.6); await v;
    corte(); r.quitaManiobra(); vacia(); rot();
  });
  toma("mapa", async () => {
    const r = R(); await r.mapaEn(40.4712, -3.6135, 200); await hastaQue(() => r.hayMapa(), 15); r.colocaCoche(-9, 2, 80, true); await d.mira(215, 16, 1.5, 0.6, 0.4, [-9, 2]); await espera(1.5);      // una rotonda de Madrid: un sitio cualquiera, público
    marca("mapa", 1); const v = voz("mapa"); rot("Tu sitio", "Sobre la foto aérea de tu calle", "Ortofoto real del IGN, a escala: se escribe la dirección y se monta encima."); await d.mira(180, 68, 8.5, 7.5, 0.2, [-5, 0]); await v;
    corte(); r.quitaMapa(); vacia(); rot();
  });
  toma("movil", async () => {
    const r = R(), mv = window.__mandoVisor; if (!mv) return; await d.mira(35, 24, 2.3, 0.6); pone("hombre", 1.2, 1.9, 0); r.elige(null);
    mv.abre(true); await hastaQue(() => !!mv.sala(), 8); await espera(1.2);
    const tel = el("div", { id: "promoTel" }), marco = el("iframe", { src: mv.direccion() }); tel.append(marco); document.body.append(tel);
    await hastaQue(() => { try { return document.getElementById("mandoBoton").dataset.fase === "enlazado" && marco.contentWindow.__mando; } catch (err) { return false; } }, 25); await espera(2.2); mv.abre(true); await espera(0.4);      // al enlazar, la ventana del código se cierra sola: se vuelve a abrir para la toma
    marca("movil_qr", 1); voz("movil"); rot("Móvil", "El móvil es el mando", "Se lee el código y el teléfono maneja la pantalla grande."); await espera(1.6); tel.classList.add("ve"); await espera(2.2);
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
    marca("movil_mas", 1); rot("Móvil", "Añadir cosas con un dedo", "Se mantiene el «+», se desliza por las casillas y se suelta.");
    const bMas = fd.getElementById("bMas"), rb = bMas.getBoundingClientRect(), bx = rb.left + rb.width / 2, by = rb.top + rb.height / 2; d1.style.opacity = 1; pon(d1, bx, by); toca(bMas, "pointerdown", 1, bx, by); await espera(0.7);
    let fan = fw.__mando.fan(), it = fan && fan.pos.find((q) => q.it.t === "Vehículos");
    if (it) { await desliza(bMas, d1, 1, bx, by, it.x, it.y, 0.16); await espera(0.9); fan = fw.__mando.fan(); const hoja = fan && (fan.pos.find((q) => /Mégane II/.test(q.it.t)) || fan.pos.find((q) => q.it.img));
      if (hoja) { await desliza(bMas, d1, 1, it.x, it.y, (it.x + hoja.x) / 2 + 20, (it.y + hoja.y) / 2 + 20, 0.12); await desliza(bMas, d1, 1, (it.x + hoja.x) / 2 + 20, (it.y + hoja.y) / 2 + 20, hoja.x, hoja.y, 0.14); await espera(0.7); toca(bMas, "pointerup", 1, hoja.x, hoja.y); } else toca(bMas, "pointercancel", 1, it.x, it.y); }
    else toca(bMas, "pointercancel", 1, bx, by);
    d1.style.opacity = 0; await espera(0.8); await d.mira(-40, 32, 3.3, 1.0, 0.25, [-1.4, -4.4]); await espera(0.7);      // lo añadido cae en el centro de la vista, medio tapado por el teléfono: se aparta la vista para verlo entero
    marca("movil_plano", 1); rot("Móvil", "Y el plano, a pantalla completa", "Se toca, se agranda y se trabaja dentro: mover, girar, duplicar."); await espera(0.9); fw.__mando.planoGrande(true); await espera(2.2); fw.__mando.planoGrande(false); await espera(0.5);
    corte(); tel.classList.remove("ve"); await espera(0.7); tel.remove(); mv.para(); vacia(); rot();
  });
  toma("final", async () => {
    R().simulacion(false); R().ponCuadricula(false, false); await d.mira(30, 11, 1.45, 0.8, undefined, [0, 0]); await espera(0.8);
    marca("final", 1); const v = voz("final", 1.2); tarjeta("Visor 3D + Simulación", "Verlo, medirlo y comprobar que encaja.", null, ["El coche real, escaneado con fotos", "Fotos reales en cada detalle", "Medidas y referencias a escala", "Más de 30 vehículos para comparar", "Editor de garajes y aparcamientos", "Cálculo de maniobras con colisiones", "Conducción grabada, como un videojuego", "El móvil como mando"]); const o = d.orbita(-90, 13.5); await v; await espera(0.6);
    marca("creditos", 1); tarEl.classList.add("cred"); tarjeta("Créditos", "Modelos 3D de los vehículos de referencia", "De Sketchfab, con licencia CC BY 4.0: «Golf R32», de Nick Broad · «Renault Megane 2», de bicep · «Ford Transit», de Nieve5677 · «Low Poly Mercedes-Benz Citaro 530», de giosassets · «Fiat Abarth 500», de Luquita · «Tesla Model 3», de David_Holiday · «2018 Nissan Qashqai», de 007. Lista completa, con enlaces, en el archivo CREDITOS del visor. Fotos aéreas: PNOA, Instituto Geográfico Nacional. Coche escaneado: BMW Serie 3 de un banco de capturas de prueba.", null, true); await espera(4.6); await o;
    marca("fuera", 0);
  });

  async function rueda() {
    const carga = document.getElementById("carga"); await hastaQue(() => !(carga && !carga.hidden && getComputedStyle(carga).display !== "none" && getComputedStyle(carga).opacity !== "0") && W() && W().refs, 120); await espera(2.5);
    try { DUR = await (await fetch("./promo_voz.json?v=" + Date.now())).json(); } catch (err) { console.warn("Promo: sin duraciones de la voz", err); }
    { const fl = el("div"); fl.style.cssText = "position:fixed;inset:0;z-index:999;background:#ff00ff"; document.body.append(fl); await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); marca("sync", 0); await espera(0.3); fl.remove(); await espera(0.5); }      // un destello morado: con él se casa la hora del vídeo con la de estas marcas
    corte("carga"); R().simulacion(desde > 9); R().ponCuadricula(desde > 9, false);
    const det = document.getElementById("detalle");
    if (det && !det.hidden && det.getAttribute("aria-pressed") !== "true") { det.click(); await hastaQue(() => { const g = W().grupos && W().grupos.detalle; return g && g.visible && g.children.length; }, 150); await espera(2.5); }
    const giro = document.getElementById("giro"); if (giro && giro.getAttribute("aria-pressed") === "true") giro.click();
    for (let i = desde - 1; i < Math.min(hasta, TOMAS.length); i++) { try { await TOMAS[i][1](); } catch (e) { console.warn("Promo, toma " + (i + 1) + " (" + TOMAS[i][0] + "):", e); marca("error_" + TOMAS[i][0], 0); try { sobre(null); deja(); vacia(); rot(); tarjetaFuera(); curEl.hidden = true; } catch (e2) { /* seguir */ } } }
    marca("fuera", 0); window.__promoMarcas = marcas; document.title = "PROMO (fin) " + JSON.stringify(marcas);
  }
  window.__promo = { dbg, marcas, TOMAS, rot, tarjeta, tarjetaFuera, vacia, pant, pomo };
  rueda();
}
