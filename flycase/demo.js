// demo.js — "Demostración": el visor se enseña solo. Es un guion de pasos (qué se mira, qué botón se pulsa, cuánto se espera)
// que se reproduce en directo sobre el visor de verdad, no un vídeo. Lo comparten el coche y el flycase; cada uno tiene su guion abajo.
// Para cambiar el orden o los tiempos basta con tocar las listas GUION_COCHE y GUION_CAJA. Se para al tocar la pantalla.
const ESTILO = `
#demoTexto { position: fixed; left: 50%; top: 152px; transform: translateX(-50%); z-index: 40; max-width: min(92vw, 760px); text-align: center; pointer-events: none;
  font: 500 19px var(--cuerpo); color: var(--texto); background: rgba(20, 23, 26, 0.86); border: 1px solid var(--acento); border-radius: 12px; padding: 9px 16px; }
#demoTexto[hidden] { display: none; }
#demoTexto small { display: block; color: var(--tenue); font-size: 13px; margin-top: 2px; }
body.demo #ayuda { visibility: hidden; }
@media (max-width: 560px) { #demoTexto { top: 150px; font-size: 16px; } }`;

export function iniciaDemo(v) {
  const { THREE, camara, mandos, pide, metro, objeto } = v, V = () => window.__visor;
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: ESTILO }));
  const cartel = Object.assign(document.createElement("div"), { id: "demoTexto", hidden: true }); document.body.appendChild(cartel);
  const boton = Object.assign(document.createElement("button"), { type: "button", id: "demoBoton", textContent: "Demostración" }); boton.setAttribute("aria-pressed", "false"); v.botones.append(boton);
  let turno = 0, vivo = false;                      // turno: cada arranque tiene el suyo; si cambia, el guion en curso se abandona
  const U = objeto.largo * metro, H = objeto.alto * metro;
  class Parada extends Error {}
  const sigue = (t) => { if (t !== turno) throw new Parada(); };

  function hazDemo(t) {
    const espera = (s) => new Promise((ok, mal) => { const fin = performance.now() + s * 1000; (function mira() { if (t !== turno) return mal(new Parada()); if (performance.now() >= fin) return ok(); pide(2); setTimeout(mira, 60); })(); });
    const esf = new THREE.Spherical(), o0 = new THREE.Vector3(), o1 = new THREE.Vector3(), vec = new THREE.Vector3();
    // Lleva la cámara, girando alrededor de lo que mira: az = grados alrededor (0 = de frente al morro), el = grados de altura, dist = en largos del objeto
    function mira(az, el, dist, seg = 2, alturaMirada = 0.45, centro = [0, 0]) {
      return new Promise((ok, mal) => {
        esf.setFromVector3(vec.copy(camara.position).sub(mandos.target)); const r0 = esf.radius, th0 = esf.theta, ph0 = esf.phi; o0.copy(mandos.target); o1.set(centro[0] * metro, H * alturaMirada, centro[1] * metro);
        let th1 = Math.PI / 2 - az * Math.PI / 180; while (th1 - th0 > Math.PI) th1 -= 2 * Math.PI; while (th1 - th0 < -Math.PI) th1 += 2 * Math.PI;
        const ph1 = (90 - el) * Math.PI / 180, r1 = dist * U, t0 = performance.now();
        (function paso() {
          if (t !== turno) return mal(new Parada());
          let u = Math.min(1, (performance.now() - t0) / (seg * 1000)); u = u * u * (3 - 2 * u);
          mandos.target.lerpVectors(o0, o1, u); esf.set(r0 + (r1 - r0) * u, ph0 + (ph1 - ph0) * u, th0 + (th1 - th0) * u);
          camara.position.setFromSpherical(esf).add(mandos.target); camara.lookAt(mandos.target); pide(3);
          if (u >= 1) ok(); else requestAnimationFrame(paso);
        })();
      });
    }
    function orbita(grados, seg) {                   // da una vuelta (o parte) alrededor de lo que se mira, sin cambiar altura ni distancia
      return new Promise((ok, mal) => {
        esf.setFromVector3(vec.copy(camara.position).sub(mandos.target)); const th0 = esf.theta, t0 = performance.now();
        (function paso() {
          if (t !== turno) return mal(new Parada());
          let u = Math.min(1, (performance.now() - t0) / (seg * 1000)); const s = u * u * (3 - 2 * u);
          esf.theta = th0 - grados * Math.PI / 180 * s; camara.position.setFromSpherical(esf).add(mandos.target); camara.lookAt(mandos.target); pide(3);
          if (u >= 1) ok(); else requestAnimationFrame(paso);
        })();
      });
    }
    const pulsa = (sel) => { const b = document.querySelector(sel); if (b && !b.hidden) b.click(); return !!b; };
    const dice = (titulo, sub) => { cartel.textContent = titulo; if (sub) cartel.append(Object.assign(document.createElement("small"), { textContent: sub })); cartel.hidden = false; };
    const zona = (trozo) => { const z = V().ZONAS.find((q) => q.nombre && q.nombre.includes(trozo) && !q.oculta) || null; if (z) V().entraEnZona(z); return z; };
    const zonaFotos = (trozo) => { const f = V().fotos; return f ? f.datos.zonas.find((q) => q.nombre && q.nombre.includes(trozo) && (!v.tapa || !q.tapa || q.tapa === v.tapa())) : null; };
    const libre = async () => { if (!document.getElementById("volver").hidden) { pulsa("#volver"); await espera(1.6); } };
    // Lleva una figura a otro sitio (y la gira) poco a poco, como si se arrastrase con el dedo
    const arrastra = (c, x, z, giro, seg) => new Promise((ok, mal) => {
      const x0 = c.x, z0 = c.z, g0 = c.giro, t0 = performance.now();
      (function paso() {
        if (t !== turno) return mal(new Parada());
        let u = Math.min(1, (performance.now() - t0) / (seg * 1000)); u = u * u * (3 - 2 * u);
        c.x = x0 + (x - x0) * u; c.z = z0 + (z - z0) * u; c.giro = g0 + (giro - g0) * u; V().refs.situa(c); pide(3);
        if (u >= 1) ok(); else requestAnimationFrame(paso);
      })();
    });
    return { espera, mira, orbita, pulsa, dice, zona, zonaFotos, libre, arrastra, refs: () => V().refs, fotos: () => V().fotos };
  }

  // ---------- Guion del coche ----------
  const GUION_COCHE = [
    ["El coche en 3D, por todos los lados", "Reconstruido a partir de fotos. Se gira y se acerca con el dedo.", async (d) => { await d.mira(35, 12, 1.25, 2); await d.orbita(360, 13); }],
    ["Vistas rápidas", "Frontal, lateral, trasera y desde arriba", async (d) => { for (const k of ["frontal", "lateral", "trasera", "arriba"]) { d.pulsa('[data-vista="' + k + '"]'); await d.espera(2.8); } }],
    ["Zonas de detalle: el faro", "Al tocar un círculo, la cámara va a esa pieza", async (d) => { d.zona("faro"); await d.espera(5.5); await d.libre(); }],
    ["Fotos reales: la burbuja", "Cada punto es una foto de verdad, a resolución completa, encajada sobre el 3D", async (d) => {
      const f = d.fotos(); if (!f) return; f.ponModo("burbuja"); await d.espera(1); const z = d.zonaFotos("faro"); if (z) { f.abreBurbuja(z); await d.espera(3.5); f.tocaPunto(0); await d.espera(4.5); f.tocaPunto(1); await d.espera(4.5); }
      f.cierraBurbuja(true); f.ponModo("no"); await d.espera(1); await d.libre();
    }],
    ["Modo medidas", "Largo, ancho, alto, batalla, vías y voladizos, con la ficha del coche", async (d) => { await d.mira(90, 8, 1.35, 2); d.refs().medidas(true); const fi = document.getElementById("refFicha"); if (fi && innerWidth >= 700) fi.classList.remove("plegada"); await d.espera(5); await d.mira(60, 55, 1.6, 2.5); await d.espera(4); }],
    ["Círculo de giro", "11 m de diámetro: lo que necesita para dar la vuelta, con las ruedas a tope", async (d) => { d.refs().medidas(false); d.refs().maniobra("giro"); await d.espera(0.2); await d.mira(-60, 60, 4.7, 2.5, 0.2, [-1.7, 4.5]); await d.espera(12.5); }],
    ["¿Doy la vuelta en una calle de dos carriles?", "6 m entre bordillos, con edificios y mobiliario de calle a escala", async (d) => {
      const fi = document.getElementById("refFicha"); if (fi) fi.classList.add("plegada"); const r = d.refs(); r.maniobra("calle", 6); d.dice("¿Doy la vuelta en una calle de dos carriles?", r.infoCalle().split(". ")[0]);
      await d.espera(0.2); await d.mira(-70, 52, 5.3, 2.5, 0.1, [0.5, -1.5]); await d.espera(Math.max(3, r.duraManiobra() - 2.2));
    }],
    ["¿Y en una de cuatro carriles?", "12 m entre bordillos", async (d) => {
      const r = d.refs(); r.maniobra("calle", 12); d.dice("¿Y en una de cuatro carriles?", r.infoCalle().split(". ")[0]); await d.mira(-70, 58, 5.5, 2, 0.1, [0.5, -4.5]); await d.espera(Math.max(3, r.duraManiobra() - 1.6));
    }],
    ["Aparcar en línea", "Sale del hueco y vuelve a entrar marcha atrás, entre un Golf y un Ibiza a escala", async (d) => { const fi = document.getElementById("refFicha"); if (fi) fi.classList.add("plegada"); d.refs().maniobra("linea"); await d.espera(0.2); await d.mira(-115, 40, 3.1, 2.5, 0.2, [1.5, -0.6]); await d.espera(15.5); d.refs().quitaManiobra(); d.refs().medidas(false); await d.espera(0.6); }],
    ["Referencias de tamaño", "Hombre y mujer de estatura media en España, un niño de 6 años y un labrador", async (d) => {
      const r = d.refs(); await d.mira(105, 9, 1.65, 2, 0.55); for (const id of ["hombre", "mujer", "nino6", "perro_labrador"]) { r.pon(id); await d.espera(1.3); } r.elige(null); await d.orbita(-65, 6); await d.espera(1);
    }],
    ["Las figuras se mueven y se giran", "Se arrastran con el dedo por la cuadrícula del suelo; el punto de su aro las gira", async (d) => {
      const r = d.refs(), h = r.cosas[0], n = r.cosas[2]; if (!h || !n) return; const s = h.z >= 0 ? 1 : -1;
      r.elige(n); await d.espera(0.8); await d.arrastra(n, n.x + 1.3, n.z + s * 1.2, n.giro, 2.6); await d.arrastra(n, n.x, n.z, n.giro + Math.PI, 2.2);
      r.elige(h); await d.espera(0.6); await d.arrastra(h, h.x - 0.5, h.z + s * 0.7, h.giro - Math.PI / 2, 3); r.elige(null); await d.espera(1);
    }],
    ["Maletas en el maletero", "De cabina y grande facturada: se llevan con un botón y se ven a través de la chapa", async (d) => {
      const r = d.refs(); const a = r.pon("maleta_grande"), b = r.pon("maleta_cabina"); await d.espera(1.5); r.lleva(a, "maletero"); r.lleva(b, "maletero"); a.z = -0.27; b.z = 0.33; r.situa(a); r.situa(b); r.elige(null);
      await d.mira(200, 28, 1.25, 3, 0.6); await d.espera(4); while (r.cosas.length) r.quita(r.cosas[0]);
    }],
    ["Comparar con otro coche", "Un Golf al lado, alineado por el morro", async (d) => { const r = d.refs(), c = r.pon("vw_golf"); r.lleva(c, "lado"); r.alinea(c, "morro"); r.elige(null); await d.mira(25, 36, 2.5, 2.5, 0.3, [0.2, 1.2]); await d.orbita(-50, 6); }],
    ["Superpuestos", "El otro coche encima, en líneas discontinuas o transparente, para ver la diferencia", async (d) => {
      const r = d.refs(), c = r.cosas[0]; if (!c) return; r.lleva(c, "encima"); r.alinea(c, "eje"); c.estilo = "lineas"; r.estilo(c); r.elige(null); await d.mira(90, 8, 1.35, 2.5); await d.espera(4);
      c.estilo = "cristal"; r.estilo(c); await d.orbita(-60, 5); await d.espera(1.5); r.quita(c);
    }],
    ["Fin de la demostración", "Todo esto se maneja en directo, también en el móvil", async (d) => { await d.mira(35, 12, 1.25, 2.5); await d.espera(2.5); }],
  ];

  // ---------- Guion del flycase ----------
  const GUION_CAJA = [
    ["El flycase en 3D, por todos los lados", "Reconstruido a partir de fotos y vídeo. Se gira y se acerca con el dedo.", async (d) => { await d.mira(35, 16, 2.4, 2); await d.orbita(360, 13); }],
    ["Vistas rápidas", "Frontal, lateral, trasera y desde arriba", async (d) => { for (const k of ["frontal", "lateral", "trasera", "arriba"]) { d.pulsa('[data-vista="' + k + '"]'); await d.espera(2.8); } }],
    ["Zonas de máximo detalle", "Al tocar un círculo se carga esa pieza con mucha más densidad", async (d) => { d.zona("bisagra") || d.zona("cierre"); await d.espera(6.5); await d.libre(); }],
    ["Fotos reales: la burbuja de una pieza", "Cada punto es una foto de verdad, a resolución completa, encajada sobre el 3D", async (d) => {
      const f = d.fotos(); if (!f) return; f.ponModo("burbuja"); await d.espera(1); const z = d.zonaFotos("cierre") || d.zonaFotos("placa"); if (z) { f.abreBurbuja(z); await d.espera(3.5); f.tocaPunto(0); await d.espera(4.5); f.tocaPunto(2); await d.espera(4.5); }
      f.cierraBurbuja(true); await d.espera(1);
    }],
    ["La burbuja del objeto entero", "Una esfera con todas las fotos: se rueda y se elige desde dónde mirar", async (d) => {
      const f = d.fotos(); if (!f) return; await d.libre(); f.abreEntera(); await d.espera(3); for (let i = 0; i < 4; i++) { f.giraBurbuja(0.35, 0); await d.espera(0.7); } f.tocaPunto(5); await d.espera(4.5);
      f.cierraBurbuja(true); f.ponModo("no"); await d.espera(1); await d.libre();
    }],
    ["Con la tapa abierta", "Otra reconstrucción del mismo cajón, abierto", async (d) => { await d.mira(40, 30, 2.3, 2); d.pulsa("#tapa"); await d.espera(6); await d.orbita(-80, 6); d.pulsa("#tapa"); await d.espera(4); }],
    ["Modo medidas", "Largo, ancho y alto, con cuadrícula de 10 cm en el suelo", async (d) => { d.refs().medidas(true); await d.mira(60, 18, 2.4, 2.5); await d.espera(4.5); await d.mira(60, 60, 2.6, 2.5); await d.espera(3); d.refs().medidas(false); }],
    ["Referencias de tamaño", "Hombre de estatura media en España, niño de 6 años, labrador y maleta de cabina", async (d) => {
      const r = d.refs(); await d.mira(125, 22, 4.3, 2, 1.2, [-0.1, 0.4]); for (const id of ["hombre", "nino6", "perro_labrador", "maleta_cabina"]) { r.pon(id); await d.espera(1.3); } r.elige(null); await d.mira(60, 26, 4.0, 3.5, 1.2, [-0.1, 0.4]); await d.orbita(45, 6); await d.espera(1);
      const m = r.cosas[3]; if (m) { r.lleva(m, "techo"); await d.espera(3); }
    }],
    ["Las figuras se mueven y se giran", "Se arrastran con el dedo por la cuadrícula del suelo; el punto de su aro las gira", async (d) => {
      const r = d.refs(), h = r.cosas[0], n = r.cosas[1]; if (!h || !n) return; const s = h.z >= 0 ? 1 : -1;
      r.elige(n); await d.espera(0.8); await d.arrastra(n, n.x - 0.5, n.z + s * 0.7, n.giro, 2.4); await d.arrastra(n, n.x, n.z, n.giro + Math.PI, 2.2);
      r.elige(h); await d.espera(0.6); await d.arrastra(h, h.x + 0.5, h.z + s * 0.6, h.giro - Math.PI / 2, 2.8); r.elige(null); await d.espera(1); while (r.cosas.length) r.quita(r.cosas[0]);
    }],
    ["Mobiliario de calle a escala", "Buzón de Correos, papelera, banco y bicicleta: en la pestaña Calle de Referencias", async (d) => {
      const r = d.refs(); await d.mira(70, 20, 4.6, 2, 1.2, [-0.1, 0.5]); for (const id of ["buzon", "papelera", "banco", "bici"]) { r.pon(id); await d.espera(1.2); } r.elige(null); await d.orbita(50, 6); await d.espera(1); while (r.cosas.length) r.quita(r.cosas[0]);
    }],
    ["Al lado de un coche", "Un Seat Ibiza a escala, para hacerse una idea del tamaño", async (d) => { await d.mira(40, 20, 3, 1.5); const r = d.refs(), c = r.pon("seat_ibiza"); r.elige(null); await d.mira(25, 30, 7.2, 3, 1.0, [-0.8, 0.9]); await d.orbita(-70, 7); r.quita(c); }],
    ["Fin de la demostración", "Todo esto se maneja en directo, también en el móvil", async (d) => { await d.mira(35, 16, 2.4, 2.5); await d.espera(2.5); }],
  ];

  async function arranca() {
    if (vivo) return para();
    const t = ++turno, d = hazDemo(t), guion = objeto.tipo === "coche" ? GUION_COCHE : GUION_CAJA; vivo = true;
    boton.setAttribute("aria-pressed", "true"); document.body.classList.add("demo"); const giro = document.getElementById("giro"); if (giro && giro.getAttribute("aria-pressed") === "true") giro.click();
    const desde = Math.max(0, (parseInt(new URLSearchParams(location.search).get("demo"), 10) || 1) - 1);          // ?demo=5 empieza en el paso 5 (para probar)
    try {
      await d.libre();
      const det = document.getElementById("detalle");                                    // siempre con el máximo detalle: se enciende "Más detalle" y se espera a que cargue
      if (det && !det.hidden && det.getAttribute("aria-pressed") !== "true") {
        d.dice("Cargando la versión de máximo detalle", "La demostración se enseña con todos los puntos"); det.click(); const tope = performance.now() + 150000;
        while (performance.now() < tope) { await d.espera(0.5); const g = V().grupos && V().grupos.detalle; if (g && g.visible && g.children.length) break; }
        await d.espera(2.5);
      }
      for (let i = desde; i < guion.length; i++) { sigue(t); d.dice(guion[i][0], guion[i][1]); try { await guion[i][2](d); } catch (e) { if (e instanceof Parada) throw e; console.warn("Demostración, paso " + (i + 1) + ":", e); } await d.espera(0.4); }
    } catch (e) { if (!(e instanceof Parada)) console.warn(e); }
    if (t === turno) { limpia(); if (!document.title.endsWith("(fin)")) document.title += " (fin)"; }          // el título avisa de que acabó (lo usa quien la graba)
  }
  function limpia() {                                // deja el visor como estaba
    vivo = false; cartel.hidden = true; boton.setAttribute("aria-pressed", "false"); document.body.classList.remove("demo");
    const w = V(), r = w.refs, f = w.fotos; try { if (f) { f.cierraBurbuja(true); if (f.modo() !== "no") f.ponModo("no"); } if (r) { r.medidas(false); r.quitaManiobra(); while (r.cosas.length) r.quita(r.cosas[0]); r.abre(false); if (r.abreMan) r.abreMan(false); if (r.ponCuadricula) r.ponCuadricula(false, false); } } catch (e) { console.warn(e); }
    pide();
  }
  function para() { turno++; limpia(); }
  boton.addEventListener("click", arranca);
  v.lienzo.addEventListener("pointerdown", (e) => { if (vivo && e.isTrusted) para(); });        // tocar la pantalla devuelve el mando
  if (new URLSearchParams(location.search).has("demo")) {                                        // ?demo: empieza sola en cuanto el modelo está cargado
    const carga = document.getElementById("carga"); (function listo() { if (carga && !carga.hidden && getComputedStyle(carga).display !== "none" && getComputedStyle(carga).opacity !== "0") return setTimeout(listo, 400); setTimeout(() => { if (!vivo && V() && V().refs) arranca(); else if (!vivo) setTimeout(listo, 500); }, 2500); })();
  }
  const api = { arranca, para, vivo: () => vivo, GUION_COCHE, GUION_CAJA, hazDemo, turnoNuevo: () => ++turno };
  if (new URLSearchParams(location.search).has("promo") && objeto.tipo === "coche") import("./promo.js").then((m) => m.iniciaPromo(v, api)).catch((err) => console.warn("Sin promo:", err));      // ?promo: rueda las escenas del vídeo promocional
  return api;
}
