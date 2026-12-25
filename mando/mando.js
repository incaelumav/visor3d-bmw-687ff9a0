// mando.js — el mando del visor 3D, para el móvil. Lo abre el teléfono al leer el QR que enseña el visor (botón "Móvil").
// Lleva: un plano visto desde arriba (un dedo mueve las figuras, el punto naranja las gira, dos dedos desplazan y acercan el plano),
// una bola que gira la vista de la pantalla grande, el catálogo para añadir y las escenas (maniobras, aparcamientos, cuadrícula...).
// El mando no guarda nada suyo: pide cosas al visor y dibuja lo que el visor le cuenta. Los mensajes están descritos en enlace_visor.js.
import { abreCanal, limpiaSala, salaBonita, VERSION } from "./canal.js";

const P = new URLSearchParams(location.search), sala = limpiaSala(P.get("sala") || new URLSearchParams(location.hash.slice(1)).get("sala")), via = P.get("via") === "bc" ? "bc" : "peer";
const $ = (id) => document.getElementById(id), entre = (x, a, b) => Math.max(a, Math.min(b, x));
const el = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...hijos); return e; };
const dpr = Math.min(2, window.devicePixelRatio || 1);

if (sala.length < 8) {
  // Sin código en la dirección: se pide a mano.
  $("entrada").hidden = false; const campo = $("codigo");
  const entra = () => { const s = limpiaSala(campo.value); if (s.length < 8) { campo.focus(); return; } location.search = "?sala=" + s + (via === "bc" ? "&via=bc" : ""); };
  $("bEntra").addEventListener("click", entra); campo.addEventListener("keydown", (e) => { if (e.key === "Enter") entra(); });
} else inicia();

function inicia() {
  const OBJ = -1;                                                    // "elegida" vale OBJ cuando lo elegido es el objeto del visor (el coche escaneado)
  const S = { obj: { nombre: "", largo: 4.5, ancho: 1.8, coche: 1 }, frente: Math.PI / 2, pose: { x: 0, z: 0, g: 0 }, sel: [], lim: { polMin: 0.25, polMax: 1.5, rMin: 0.4, rMax: 12 },
    puede: {}, man: { hay: 0, viva: 0, tipo: "" }, apar: "", cuad: 0, med: 0, demo: 0, libre: 1, cosas: [] };
  const cam = { az: 0.6, pol: 1.1, r: 5 };
  let cat = [], elegida = 0, ida = 0, enlazado = false, fase = "buscando", textoEstado = "Buscando la pantalla…", versionVisor = VERSION, foto = null, fotoMargen = 0.1, ultSel = "", nSeq = 0, miaPose = 0, miaCam = 0;
  const ecos = new Map(), mias = new Map(); let nPing = 0;           // mias: figura -> hasta cuándo manda lo que yo le he puesto (no hago caso a ecos atrasados)
  const elEstado = $("estado");

  // ---------- Enlace ----------
  let canal = null;                                                  // se abre al final, cuando todo lo demás está listo
  function alEstado(texto, si, f) {
    enlazado = si; fase = f; textoEstado = texto; document.body.classList.toggle("sinEnlace", !si);
    if (si) { canal.manda({ t: "hola", v: VERSION }); luz(); } else ida = 0;
    pintaEstado(); botones(); pinta();
  }
  function pintaEstado() {
    elEstado.textContent = enlazado ? "Enlazado" + (ida ? " · " + ida.toFixed(ida < 10 ? 1 : 0).replace(".", ",") + " ms" : "") : fase === "fuera" ? "Sin mando" : "Sin enlace"; elEstado.classList.toggle("si", enlazado);
    $("aviso").hidden = enlazado; $("avisoTexto").textContent = textoEstado; $("bRetoma").hidden = fase !== "fuera";
    $("avisoMas").textContent = fase === "nohay" ? "Comprueba que el visor sigue abierto en el ordenador y que el código es " + salaBonita(sala) + "." : fase === "fuera" ? "" : fase === "error" ? "Hace falta internet en el móvil y en el ordenador para enlazarlos." : "Código " + salaBonita(sala);
  }
  $("bRetoma").addEventListener("click", () => canal.retoma());
  setInterval(() => {
    if (!canal) return; if (!canal.enlazado()) { if (via === "bc") canal.manda({ t: "hola", v: VERSION }); return; }
    const n = ++nPing; ecos.set(n, performance.now()); canal.manda({ t: "ping", n }, true); if (ecos.size > 20) ecos.delete(ecos.keys().next().value);
  }, 1000);
  // Que el móvil no apague la pantalla mientras el mando está abierto (si se bloquea, el enlace cae y hay que esperar a que vuelva).
  let cerrojo = null; const luz = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible" && (!cerrojo || cerrojo.released)) cerrojo = await navigator.wakeLock.request("screen"); } catch (err) { /* el navegador no deja: no pasa nada */ } };
  document.addEventListener("visibilitychange", () => { if (enlazado) luz(); pinta(); });

  function recibe(m) {
    if (m.t === "pong") { const t0 = ecos.get(m.n); if (t0) { ida = performance.now() - t0; ecos.delete(m.n); pintaEstado(); } return; }
    if (m.t === "cat") { cat = Array.isArray(m.l) ? m.l : []; versionVisor = m.v; if (hojaViva === "anade") abreAnade(); return; }
    if (m.t === "cam") { if (!arB && performance.now() > miaCam) { cam.az = m.az; cam.pol = m.pol; cam.r = m.r; ponZoom(); pinta(); } return; }
    if (m.t === "pose") { if (performance.now() > miaPose) { S.pose = { x: m.x, z: m.z, g: m.g }; pinta(); } return; }
    if (m.t === "foto") { const im = new Image(); im.onload = () => { foto = im; fotoMargen = +m.margen || 0; pinta(); }; if (typeof m.url === "string" && m.url.startsWith("data:image/")) im.src = m.url; return; }
    if (m.t === "estado") {
      const ahora = performance.now(), antes = new Map(S.cosas.map((c) => [c.k, c]));      // lo que estoy arrastrando (o acabo de soltar) manda aquí: no dejo que me lo pise un eco atrasado
      S.obj = m.obj || S.obj; S.frente = m.frente ?? S.frente; S.lim = m.lim || S.lim; S.puede = m.puede || {}; S.man = m.man || S.man; S.apar = m.apar || ""; S.cuad = m.cuad; S.med = m.med; S.demo = m.demo; S.libre = m.libre;
      if (m.pose && ahora > miaPose) S.pose = m.pose;
      S.cosas = (m.cosas || []).map((c) => { const mia = (mias.get(c.k) || 0) > ahora && antes.get(c.k); if (mia) { c.x = mia.x; c.z = mia.z; c.g = mia.g; } return c; });
      S.sel = Array.isArray(m.sel) ? m.sel : [];
      const fs = S.sel.join();                                      // si lo elegido cambia en la pantalla grande (o al añadir), el mando lo sigue
      if (fs !== ultSel) { ultSel = fs; if (!arr) { if (S.sel.length) { if (!S.sel.includes(elegida)) elegida = S.sel[S.sel.length - 1]; } else if (elegida > 0) elegida = 0; } }
      if (elegida > 0 && !S.cosas.some((c) => c.k === elegida)) elegida = 0;
      if (elegida === OBJ && !S.puede.mover) elegida = 0;
      $("nombre").textContent = S.obj.nombre || "";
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
  let esc = 40, cx = 0, cz = 0, vistaLista = false, aMano = false, arr = null; const dedos = new Map();      // esc: píxeles por metro; (cx, cz): el punto del suelo que cae en el centro
  const radio = (c) => Math.hypot(Math.max(Math.abs(c.caja[0]), c.caja[2]), Math.max(Math.abs(c.caja[1]), c.caja[3]));
  const porK = (k) => S.cosas.find((o) => o.k === k);
  const grupoDe = (c) => (c.gid ? S.cosas.filter((o) => o.gid === c.gid) : [c]);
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
    for (const c of S.cosas) { if (c.oc || c.esc) continue; const mg = Math.max(0, dedo() - Math.min(c.caja[2] - c.caja[0], c.caja[3] - c.caja[1]) / 2); if (!dentro(c.x, c.z, c.g, c.caja, x, z, mg)) continue;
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
    return { esc: Math.min(lz.width / (x1 - x0), lz.height / (z1 - z0)), cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
  }
  const redondo = (x, y, w, h, r) => { if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  function coche(L, A) { g.beginPath(); redondo(-L / 2, -A / 2, L, A, Math.min(A * 0.28, L * 0.2)); g.fill(); g.stroke(); g.beginPath(); g.moveTo(L / 2 - A * 0.2, -A * 0.3); g.lineTo(L / 2 - A * 0.2, A * 0.3); g.stroke(); }   // la raya marca el morro
  function pintaPlano() {
    const r = lz.parentElement.getBoundingClientRect(), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (!W || !H) return;
    if (lz.width !== W || lz.height !== H) { lz.width = W; lz.height = H; }
    if (!aMano && !arr) {                                            // el plano se encuadra solo, con suavidad, mientras no se haya movido a mano
      const t = encuadre();
      if (!vistaLista) { esc = t.esc; cx = t.cx; cz = t.cz; vistaLista = S.cosas.length > 0 || enlazado; }
      else { esc += (t.esc - esc) * 0.3; cx += (t.cx - cx) * 0.3; cz += (t.cz - cz) * 0.3; if (Math.abs(t.esc / esc - 1) > 0.004 || Math.hypot(t.cx - cx, t.cz - cz) * esc > 1) pinta(); else { esc = t.esc; cx = t.cx; cz = t.cz; } }
    }
    $("bEncuadra").hidden = !aMano;
    g.clearRect(0, 0, W, H);
    const paso = [0.1, 0.5, 1, 5, 10].find((p) => p * esc >= 22 * dpr) || 50; g.strokeStyle = "rgba(214,222,228,0.10)"; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil((cx - W / 2 / esc) / paso) * paso; px(x) < W; x += paso) { g.moveTo(px(x), 0); g.lineTo(px(x), H); }
    for (let z = Math.ceil((cz - H / 2 / esc) / paso) * paso; pz(z) < H; z += paso) { g.moveTo(0, pz(z)); g.lineTo(W, pz(z)); }
    g.stroke(); g.fillStyle = "rgba(154,167,177,0.8)"; g.font = 12 * dpr + "px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("cuadro = " + (paso >= 1 ? paso + " m" : paso * 100 + " cm"), 10 * dpr, H - 10 * dpr);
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
      if (c.oc) continue; const sel = c.k === elegida || (ce && c.gid && c.gid === ce.gid), col = c.color || (c.forma === "coche" ? "#9fb6d0" : "#7f9fc4");
      g.save(); g.translate(px(c.x), pz(c.z)); g.rotate(-c.g); g.fillStyle = col + (sel ? "99" : "55"); g.strokeStyle = sel ? "#ffffff" : col; g.lineWidth = (c.k === elegida ? 3 : sel ? 2 : 1.5) * dpr;
      const w = (c.caja[2] - c.caja[0]) * esc, d = (c.caja[3] - c.caja[1]) * esc, mx = (c.caja[0] + c.caja[2]) / 2 * esc, mz = (c.caja[1] + c.caja[3]) / 2 * esc;
      if (c.forma === "coche") { g.translate(mx, mz); coche(w, d); }
      else { g.beginPath(); if (c.forma === "redonda") g.ellipse(mx, mz, Math.max(w / 2, 5 * dpr), Math.max(d / 2, 5 * dpr), 0, 0, 7); else redondo(c.caja[0] * esc, c.caja[1] * esc, w, d, Math.min(6 * dpr, w / 4, d / 4)); if (c.forma !== "suelo") g.fill(); g.stroke(); }
      g.restore();
    }
    const t = tirador();
    if (t) { const ax = t.px + t.R * Math.cos(t.a), az = t.pz - t.R * Math.sin(t.a); g.strokeStyle = "rgba(255,178,36,0.5)"; g.lineWidth = dpr; g.beginPath(); g.moveTo(px(t.px), pz(t.pz)); g.lineTo(px(ax), pz(az)); g.stroke(); g.fillStyle = "rgba(255,178,36,0.88)"; g.beginPath(); g.arc(px(ax), pz(az), 10 * dpr, 0, 7); g.fill(); }
    $("elegida").textContent = S.demo ? "El visor se está enseñando solo" : elegida === OBJ ? S.obj.nombre + " · arrastra para moverlo, el punto naranja lo gira"
      : ce ? ce.nom + (ce.gid ? " (" + (ce.gnom || "grupo") + ")" : "") + (ce.fija ? " · bloqueada" : " · arrastra para mover, el punto naranja gira")
      : S.cosas.length ? "Toca una figura para elegirla. Dos dedos mueven el plano." : enlazado ? "Sin figuras: pulsa Añadir" : "";
  }
  function elige(k) { elegida = k; canal.manda({ t: "elige", k: k > 0 ? k : 0 }); botones(); pinta(); }
  const giroDe = (px0, pz0, x, z) => Math.atan2(-(z - pz0), x - px0);
  function pellizca() {                                              // dos dedos: desplazar y acercar el plano
    const [a, b] = [...dedos.values()], [mx, my] = enLienzo((a.x + b.x) / 2, (a.y + b.y) / 2);
    arr = { tipo: "pellizco", d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, esc0: esc, x0: cx + (mx - lz.width / 2) / esc, z0: cz + (my - lz.height / 2) / esc }; aMano = true;
  }
  function acaba() {                                                 // suelta lo que se estuviera arrastrando y manda su último valor
    if (!arr) return; const a = arr, t = performance.now() + 400; arr = null;
    if (a.tipo === "mueve" || a.tipo === "gira") { if (a.mov > 4) mandaMueve.ya(); for (const k of a.ks) mias.set(k, t); }
    else if (a.tipo === "coche" || a.tipo === "cocheGira") { if (a.mov > 4) mandaCoche.ya(); miaPose = t; }
    pinta();
  }
  lz.addEventListener("pointerdown", (e) => {
    e.preventDefault(); try { lz.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size >= 2) { if (arr && arr.tipo !== "pellizco") acaba(); if (dedos.size === 2) pellizca(); return; }
    const [x, z] = aMetros(e.clientX, e.clientY), base = { id: e.pointerId, mov: 0, x0: x, z0: z, cx0: e.clientX, cy0: e.clientY, ks: [] };
    if (enlazado && !S.demo) {
      const t = tirador(), c = tocada(x, z), ce = porK(elegida);
      // una figura pequeña que queda justo debajo del punto de giro de otra tiene preferencia: si no, no habría manera de cogerla
      const tapada = c && c.k !== elegida && !(ce && ce.gid && ce.gid === c.gid) && Math.max(c.caja[2] - c.caja[0], c.caja[3] - c.caja[1]) < 2.2 * dedo() && dentro(c.x, c.z, c.g, c.caja, x, z, 0);
      if (t && !tapada && Math.hypot(t.px + t.R * Math.cos(t.a) - x, t.pz - t.R * Math.sin(t.a) - z) < dedo() * 1.15) {
        arr = Object.assign(base, { tipo: elegida === OBJ ? "cocheGira" : "gira", px: t.px, pz: t.pz, ang: giroDe(t.px, t.pz, x, z), ks: t.ks });
        for (const k of t.ks) mias.set(k, Infinity); if (elegida === OBJ) miaPose = Infinity; return;
      }
      if (c) { elige(c.k); const l = grupoDe(c).filter((o) => !o.fija); arr = Object.assign(base, { tipo: "mueve", ks: l.map((o) => o.k), ini: l.map((o) => ({ k: o.k, x: o.x, z: o.z })) }); for (const o of l) mias.set(o.k, Infinity); return; }
      if (puedeCoche() && dentro(S.pose.x, S.pose.z, S.pose.g, cajaObj(), x, z, 0)) { elige(OBJ); arr = Object.assign(base, { tipo: "coche", px: S.pose.x, pz: S.pose.z }); miaPose = Infinity; return; }
    }
    arr = Object.assign(base, { tipo: "plano" });                   // en el suelo: arrastrar desplaza el plano; un toque suelta lo elegido
  });
  lz.addEventListener("pointermove", (e) => {
    const d = dedos.get(e.pointerId); if (!d) return; d.x = e.clientX; d.y = e.clientY;
    if (arr && arr.tipo === "pellizco") {
      const [a, b] = [...dedos.values()]; if (!b) return; const [mx, my] = enLienzo((a.x + b.x) / 2, (a.y + b.y) / 2);
      esc = entre(arr.esc0 * Math.hypot(a.x - b.x, a.y - b.y) / arr.d0, 5 * dpr, 700 * dpr); cx = arr.x0 - (mx - lz.width / 2) / esc; cz = arr.z0 - (my - lz.height / 2) / esc; pinta(); return;
    }
    if (!arr || e.pointerId !== arr.id) return;
    arr.mov = Math.max(arr.mov, Math.hypot(e.clientX - arr.cx0, e.clientY - arr.cy0)); if (arr.mov <= 4) return;      // un toque que tiembla no mueve nada
    if (arr.tipo === "plano") { const [u, w] = enLienzo(e.clientX, e.clientY); aMano = true; cx = arr.x0 - (u - lz.width / 2) / esc; cz = arr.z0 - (w - lz.height / 2) / esc; pinta(); return; }
    const [x, z] = aMetros(e.clientX, e.clientY);
    if (arr.tipo === "mueve") { for (const i of arr.ini) { const c = porK(i.k); if (c) { c.x = i.x + x - arr.x0; c.z = i.z + z - arr.z0; } } porMover = arr.ks; mandaMueve(); }
    else if (arr.tipo === "coche") { S.pose.x = entre(arr.px + x - arr.x0, -30, 30); S.pose.z = entre(arr.pz + z - arr.z0, -30, 30); mandaCoche(); }
    else {
      const a2 = giroDe(arr.px, arr.pz, x, z); let dg = a2 - arr.ang; while (dg > Math.PI) dg -= 2 * Math.PI; while (dg < -Math.PI) dg += 2 * Math.PI; arr.ang = a2;
      if (arr.tipo === "gira") { girando(arr.px, arr.pz, arr.ks, dg); porMover = arr.ks; mandaMueve(); } else { S.pose.g += dg; mandaCoche(); }
    }
    pinta();
  });
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId)) return;
    if (arr && arr.tipo === "pellizco") {                           // al levantar un dedo del pellizco, el otro sigue desplazando el plano
      if (dedos.size === 1) { const [id, d] = [...dedos.entries()][0], [x, z] = aMetros(d.x, d.y); arr = { tipo: "plano", id, mov: 99, x0: x, z0: z, cx0: d.x, cy0: d.y, ks: [] }; } else if (!dedos.size) arr = null;
      return;
    }
    if (!arr || e.pointerId !== arr.id) return;
    if (arr.tipo === "plano" && arr.mov <= 4 && e.type === "pointerup" && elegida) elige(0);
    acaba();
  };
  lz.addEventListener("pointerup", suelta); lz.addEventListener("pointercancel", suelta);
  lz.addEventListener("wheel", (e) => {                              // con ratón (pruebas en el ordenador): la rueda acerca el plano
    e.preventDefault(); const [u, w] = enLienzo(e.clientX, e.clientY), x = cx + (u - lz.width / 2) / esc, z = cz + (w - lz.height / 2) / esc;
    esc = entre(esc * Math.exp(-e.deltaY * 0.0015), 5 * dpr, 700 * dpr); cx = x - (u - lz.width / 2) / esc; cz = z - (w - lz.height / 2) / esc; aMano = true; pinta();
  }, { passive: false });
  $("bEncuadra").addEventListener("click", () => { aMano = false; pinta(); });

  // ---------- Bola de vista ----------
  const lb = $("bola"), gb = lb.getContext("2d"); let arB = null, pomos = []; const dedosB = new Map();
  const EJES = () => { const fX = Math.sin(S.frente), fZ = Math.cos(S.frente); return [["F", fX, 0, fZ, "#ffb224"], ["T", -fX, 0, -fZ, "#c08a3a"], ["D", -fZ, 0, fX, "#3fd6d0"], ["I", fZ, 0, -fX, "#2f9e99"], ["A", 0, 1, 0, "#e8edf2"]]; };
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
    if (dedosB.size === 1) arB = { id: e.pointerId, x: e.clientX, y: e.clientY, mov: 0, pomo: enPomo(e) };
  });
  lb.addEventListener("pointermove", (e) => {
    const d = dedosB.get(e.pointerId); if (!d || !arB) return; d.x = e.clientX; d.y = e.clientY;
    if (arB.dos) { const [a, b] = [...dedosB.values()]; if (!b) return; cam.r = entre(arB.r0 * arB.d0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1), S.lim.rMin, S.lim.rMax); ponZoom(); mandaCam(); pinta(); return; }
    if (e.pointerId !== arB.id) return; const dx = e.clientX - arB.x, dy = e.clientY - arB.y, sens = 2.1 / (lb.getBoundingClientRect().width || 150); arB.x = e.clientX; arB.y = e.clientY; arB.mov += Math.abs(dx) + Math.abs(dy);
    if (arB.mov > 4) { cam.az -= dx * sens; cam.pol = entre(cam.pol - dy * sens, S.lim.polMin, S.lim.polMax); mandaCam(); pinta(); }
  });
  const sueltaB = (e) => {
    if (!dedosB.delete(e.pointerId) || !arB) return;
    if (arB.dos) { if (!dedosB.size) { mandaCam.ya(); arB = null; } return; }
    if (e.pointerId !== arB.id) return;
    if (arB.mov <= 4 && arB.pomo && e.type === "pointerup") canal.manda({ t: "vista", eje: arB.pomo }); else if (arB.mov > 4) mandaCam.ya();
    arB = null;
  };
  lb.addEventListener("pointerup", sueltaB); lb.addEventListener("pointercancel", sueltaB);
  // Acercar y alejar: la barra va en escala de "veces", para que el mismo gesto valga cerca y lejos
  const zoom = $("zoom"), ponZoom = () => { if (document.activeElement !== zoom) zoom.value = String(Math.round(1000 * Math.log(cam.r / S.lim.rMin) / Math.log(S.lim.rMax / S.lim.rMin))); };
  zoom.addEventListener("input", () => { cam.r = S.lim.rMin * Math.pow(S.lim.rMax / S.lim.rMin, zoom.value / 1000); mandaCam(); });
  zoom.addEventListener("change", () => { mandaCam.ya(); zoom.blur(); });
  $("bGrande").addEventListener("click", () => { const si = document.body.classList.toggle("bolaGrande"); $("bGrande").textContent = si ? "✕" : "⤢"; $("bGrande").setAttribute("aria-label", si ? "Volver al plano" : "Bola grande"); pinta(); });

  // ---------- Botones ----------
  function botones() {
    const c = porK(elegida), obj = elegida === OBJ, gira = enlazado && !S.demo && (obj ? puedeCoche() : !!c && !c.fija);
    $("bIzq").disabled = $("bDer").disabled = !gira; $("bAnade").disabled = $("bEscenas").disabled = !enlazado;
    const q = $("bQuita"); q.textContent = obj ? "Coche a su sitio" : c ? "Quitar " + c.nom : "Quitar"; q.disabled = !enlazado || !!S.demo || (obj ? !(movido() || S.man.hay) || !!S.man.viva : !c);
  }
  const giraElegida = (d) => {
    if (elegida === OBJ) { if (!puedeCoche()) return; S.pose.g += d; miaPose = performance.now() + 400; mandaCoche.ya(); pinta(); return; }
    if (porK(elegida)) canal.manda({ t: "gira", k: elegida, d });    // lo hace el visor (gira el grupo entero si va en grupo) y contesta con cómo ha quedado
  };
  $("bIzq").addEventListener("click", () => giraElegida(Math.PI / 12)); $("bDer").addEventListener("click", () => giraElegida(-Math.PI / 12));
  $("bQuita").addEventListener("click", () => { if (elegida === OBJ) { miaPose = 0; canal.manda({ t: "coche", casa: 1 }); } else if (elegida) { canal.manda({ t: "quita", k: elegida }); elegida = 0; } botones(); pinta(); });

  // ---------- Hojas ----------
  const hoja = $("hoja"), cuerpo = $("hojaCuerpo"), chips = $("hojaChips"); let hojaViva = "";
  const cierraHoja = () => { hoja.hidden = true; hojaViva = ""; };
  const montaHoja = (cual, titulo) => { const y = hojaViva === cual ? cuerpo.scrollTop : 0; hojaViva = cual; $("hojaTitulo").textContent = titulo; cuerpo.textContent = ""; chips.textContent = ""; chips.hidden = true; hoja.hidden = false; return y; };
  hoja.addEventListener("click", (e) => { if (e.target === hoja) cierraHoja(); }); $("hojaCierra").addEventListener("click", cierraHoja);
  const pulsa = (texto, alPulsar, puesto, menor) => { const b = el("button", { type: "button" }, texto); if (menor) b.append(el("small", { textContent: menor })); if (puesto != null) b.setAttribute("aria-pressed", String(!!puesto)); b.addEventListener("click", alPulsar); return b; };

  // Añadir: el catálogo lo manda el visor, así que lo que se añada al visor aparece aquí sin tocar el mando.
  const CATS = { personas: "Personas", ninos: "Niños", perros: "Perros", maletas: "Maletas", bebe: "Bebé", calle: "Calle", varios: "Cosas", medida: "A medida", coches: "Coches", vehiculos: "Vehículos" };
  function abreAnade() {
    const y = montaHoja("anade", "Añadir");
    if (!cat.length) { cuerpo.append(el("p", { textContent: enlazado ? "El visor todavía está cargando las figuras. Espera un momento." : "Todavía no hay enlace con la pantalla." })); return; }
    const porCat = new Map(); for (const k of Object.keys(CATS)) porCat.set(k, []); for (const d of cat) { if (!porCat.has(d.cat)) porCat.set(d.cat, []); porCat.get(d.cat).push(d); }
    chips.hidden = false;
    for (const [k, lista] of porCat) {
      if (!lista.length) continue; const h = el("h3", { textContent: CATS[k] || k }), fila = el("div", { className: "fila" });
      for (const d of lista) fila.append(pulsa(d.nombre, () => { canal.manda({ t: "pon", id: d.id }); cierraHoja(); }, null, d.medida || ""));
      cuerpo.append(h, fila); chips.append(pulsa(CATS[k] || k, () => h.scrollIntoView({ block: "start", behavior: "smooth" })));
    }
    cuerpo.scrollTop = y;
  }
  $("bAnade").addEventListener("click", abreAnade);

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
  $("bEscenas").addEventListener("click", abreEscenas);

  // Datos del enlace (al tocar la pastilla de arriba).
  async function abreEnlace() {
    montaHoja("enlace", "Enlace con la pantalla");
    const linea = (a, b) => el("p", {}, a + ": ", el("b", { textContent: b })), pRuta = linea("Camino", "…");
    cuerpo.append(linea("Estado", enlazado ? "enlazado" : textoEstado), linea("Código", salaBonita(sala)), linea("Ida y vuelta", ida ? ida.toFixed(ida < 10 ? 1 : 0).replace(".", ",") + " ms" : "sin medir"), pRuta);
    if (versionVisor !== VERSION) cuerpo.append(el("p", { textContent: "El visor y el mando son de versiones distintas (" + versionVisor + " y " + VERSION + "). Si algo no responde, recarga las dos páginas." }));
    cuerpo.append(el("div", { className: "fila" }, pulsa("Volver a conectar", () => { canal.retoma(); cierraHoja(); }), pulsa("Poner otro código", () => { location.href = location.pathname + (via === "bc" ? "?via=bc" : ""); })));
    const r = enlazado ? await canal.ruta() : ""; pRuta.lastChild.textContent = r || (enlazado ? "sin dato" : "sin enlace");
  }
  elEstado.addEventListener("click", abreEnlace);

  let pedido = false; function pinta() { if (pedido) return; pedido = true; requestAnimationFrame(() => { pedido = false; pintaPlano(); pintaBola(); }); }
  window.addEventListener("resize", pinta); ponZoom(); botones(); pintaEstado(); pinta();
  canal = abreCanal({ sala, papel: "mando", via, recibe, estado: alEstado });
  window.__mando = { S, cam, canal, sala, pintaAhora: () => { pedido = false; pintaPlano(); pintaBola(); }, ida: () => ida, elegida: () => elegida, cat: () => cat, geo: () => ({ esc, cx, cz, dpr, W: lz.width, H: lz.height, aMano }), tirador };
}
