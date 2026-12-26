// canal.js — el "cable" entre la pantalla grande (visor) y el móvil (mando).
//
// Dos maneras de mandar:
//   via "peer"  Conexión directa entre los dos aparatos (WebRTC). Para presentarse usan el servicio público gratuito de PeerJS
//               (0.peerjs.com): solo interviene al principio y solo ve el código de la sala y las direcciones IP. Lo que se
//               manda después va cifrado de un aparato al otro. Es la manera de verdad (móvil + ordenador).
//               Si las dos redes no dejan conectar directamente, los mensajes van por un puente: la mensajería de Metered (repetidor.js),
//               cifrados con una clave que sale del código de la sala. Es más lento (unas 7 tandas por segundo) y gasta cupo.
//   via "bc"    BroadcastChannel: de pestaña a pestaña del mismo navegador. Repuesto para probar en local sin internet.
//
// Uso: const c = abreCanal({ sala, papel: "visor" | "mando", via, recibe: (mensaje) => {}, estado: (texto, enlazado, fase) => {} });
//      c.manda(mensaje)          orden que tiene que llegar sí o sí (añadir, quitar...)
//      c.manda(mensaje, true)    dato que caduca enseguida (cámara, arrastre): si se pierde uno, vale el siguiente
//      c.enlazado()  c.cierra()  c.retoma()  c.ruta()
// fase: "cargando" | "esperando" | "buscando" | "nohay" | "sinpaso" | "enlazado" | "cortado" | "fuera" | "ocupada" | "error"

import { REPETIDOR } from "./repetidor.js";

// Direcciones del repetidor (ver repetidor.js). Se piden una vez al servicio de Metered; si no hay cuenta puesta, o no contesta en 4 s, se sigue sin repetidor.
let hielo;
function pideRepetidor() {
  if (hielo === undefined) hielo = (async () => {
    const app = String(REPETIDOR.app || "").trim().toLowerCase(), clave = String(REPETIDOR.clave || "").trim();
    if (!/^[a-z0-9-]{2,60}$/.test(app) || !/^[A-Za-z0-9_-]{8,120}$/.test(clave)) return null;
    const corta = new AbortController(), t = setTimeout(() => corta.abort(), 4000);
    try {
      const r = await fetch("https://" + app + ".metered.live/api/v1/turn/credentials?apiKey=" + encodeURIComponent(clave), { cache: "no-store", signal: corta.signal, referrerPolicy: "no-referrer", credentials: "omit" });
      if (!r.ok) throw new Error("respuesta " + r.status);
      const l = await r.json(); if (!Array.isArray(l)) throw new Error("respuesta rara");
      const ok = l.filter((q) => q && typeof q.urls === "string" && /^(stun|turns?):/.test(q.urls)).slice(0, 8);
      return ok.length ? ok : null;
    } catch (err) { console.warn("Mando: el repetidor no contesta; se sigue sin él", err); hielo = undefined; return null; }
    finally { clearTimeout(t); }
  })();
  return hielo;
}

export const VERSION = 1;                                            // se manda en el saludo: el visor local y el mando publicado pueden no ir a la par

// Biblioteca de PeerJS, con la versión fijada y su huella: si el archivo de la CDN cambiara, el navegador no lo carga.
const PEERJS_URL = "https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js";
const PEERJS_SRI = "sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu";

// ---------- Código de sala ----------
// 12 letras y cifras al azar (sin las que se confunden: 0 y o, 1, i y l). Son unos 59 bits: no se adivina probando.
const LETRAS = "abcdefghjkmnpqrstuvwxyz23456789";
export function nuevaSala(n = 12) {
  let s = ""; const b = new Uint8Array(1);
  while (s.length < n) { crypto.getRandomValues(b); if (b[0] < 248) s += LETRAS[b[0] % 31]; }      // 248 = 31 × 8: así todas las letras salen igual de veces
  return s;
}
export const limpiaSala = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
export const salaBonita = (s) => String(s || "").toUpperCase().replace(/(.{4})(?=.)/g, "$1-");      // ABCD-EFGH-JKMN, para leerla o dictarla
const idDeSala = (sala) => "visor3d-" + sala;

// Carga un guion de fuera una sola vez (con su huella, si se da).
const guiones = new Map();
export function cargaGuion(url, sri) {
  if (!guiones.has(url)) guiones.set(url, new Promise((si, no) => {
    const s = document.createElement("script"); s.src = url; if (sri) { s.integrity = sri; s.crossOrigin = "anonymous"; }
    s.onload = () => si(); s.onerror = () => { guiones.delete(url); s.remove(); no(new Error("no se pudo cargar " + url)); };
    document.head.appendChild(s);
  }));
  return guiones.get(url);
}

export function abreCanal({ sala, papel, via = "peer", recibe, estado }) {
  const otro = papel === "visor" ? "mando" : "visor", ahora = () => performance.now();
  let enlazado = false, ultimo = 0, cerrado = false, fuera = false, parado = false;
  const di = (texto, si, fase) => { enlazado = si; if (estado) { try { estado(texto, si, fase); } catch (err) { console.warn("Mando: fallo al pintar el estado", err); } } };
  const llega = (m) => {
    ultimo = ahora();
    if (!enlazado) di("Enlazado", true, "enlazado");
    if (!m || m.t === "_lat") return;                                // latido: solo dice "sigo aquí"
    try { recibe(m); } catch (err) { console.warn("Mando: mensaje no entendido", m, err); }
  };
  let manda, cierraVia = () => {}, retoma = () => {}, ruta = async () => "", diag = () => ({ via });

  if (via === "bc") {
    // ---------- De pestaña a pestaña ----------
    const bc = new BroadcastChannel("visor3d-mando-" + sala);
    bc.onmessage = (e) => { const d = e.data; if (d && d.de === otro && d.m) llega(d.m); };
    manda = (m) => { if (!cerrado) bc.postMessage({ de: papel, m }); };
    cierraVia = () => { try { bc.close(); } catch (err) { /* ya cerrado */ } };
    ruta = async () => "de pestaña a pestaña";
    di(papel === "visor" ? "Esperando al móvil…" : "Buscando la pantalla…", false, papel === "visor" ? "esperando" : "buscando");
  } else {
    // ---------- Conexión directa, presentada por PeerJS ----------
    let Peer = null, peer = null, con = null, pend = null, rapido = null, rapidoVivo = false, tPeer = -1e9, tCon = -1e9, tRec = -1e9, fallosId = 0, arrancando = false, sinPaso = 0, conRepetidor = false;
    // Sin paso directo: los dos aparatos se han encontrado (el servicio de presentación funciona), pero sus redes no dejan abrir la conexión entre ellos.
    // Pasa sobre todo con el móvil en datos y la pantalla en otra red: no hay repetidor gratuito que haga de puente. Se dice claro y se sigue intentando.
    const noPasa = () => { sinPaso++;
      if (PUENTE && !cerrado && !fuera) { abrePuente(); if (!enlazado && ahora() - puT0 < 20000) { di("Sin paso directo: enlazando por el repetidor…", false, "buscando"); return; } }
      if (!enlazado && !fuera && !cerrado) di(papel === "visor" ? "Un móvil intenta enlazar, pero su red y esta no dejan conectar directamente" : "La pantalla está, pero no hay paso directo hasta ella", false, "sinpaso"); };
    const cierraCon = (c) => { if (!c) return; try { if (c._rap) c._rap.close(); } catch (err) { /* nada */ } try { c.close(); } catch (err) { /* nada */ } };
    // Canal rápido: un segundo canal de datos sobre la misma conexión, sin orden ni reenvíos, para lo que caduca (cámara, arrastre).
    // Se abre "acordado" (los dos lados lo crean con el mismo número) para que PeerJS no lo confunda con el suyo.
    const montaRapido = (c) => {
      rapido = null; rapidoVivo = false;
      try {
        const ch = c.peerConnection.createDataChannel("rapido", { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 });
        ch.onmessage = (e) => { if (c !== con) return; rapidoVivo = true; let m; try { m = JSON.parse(e.data); } catch (err) { return; } llega(m); };
        c._rap = ch; rapido = ch;
      } catch (err) { console.warn("Mando: sin canal rápido; todo irá por el seguro", err); }
    };
    // ---------- Puente: cuando no hay paso directo, los mensajes van por la mensajería de Metered (ver repetidor.js) ----------
    // Cada lado se apunta a un canal cuyo nombre sale del código de la sala, y todo va cifrado (AES-GCM) con una clave que también sale de él:
    // el servicio lleva los mensajes sin poder leerlos. Para gastar poco cupo, lo que hay que mandar se junta y sale como mucho cada 150 ms.
    const PUENTE = /^pk_[A-Za-z0-9_]{16,120}$/.test(String(REPETIDOR.puente || "")) ? REPETIDOR.puente : "";
    let pu = null, puLista = false, puVivo = false, puQuiere = false, puT0 = 0, puClave = null, puCanal = "", puFila = [], puSal = Promise.resolve(), puEnt = Promise.resolve(), puN = 0, puUltEnvio = 0, puCupo = false, puReabre = 0, puEnviados = 0;
    const puMapa = new Map(), puTrozos = new Map();
    const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
    const aB64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(t); };
    const deB64 = (t) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
    const puPrepara = async () => {
      if (puClave) return; const te = new TextEncoder();
      puCanal = "v3d-" + hex(await crypto.subtle.digest("SHA-256", te.encode("visor3d-canal|1|" + sala))).slice(0, 40);
      puClave = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", te.encode("visor3d-puente|1|" + sala)), "AES-GCM", false, ["encrypt", "decrypt"]);
    };
    const puPublica = (data) => { if (pu && puLista && pu.readyState === 1) { try { pu.send(JSON.stringify({ type: "publish", channel: puCanal, data, requestId: "p" + (++puN) })); puUltEnvio = ahora(); puEnviados++; } catch (err) { /* el siguiente lo intenta otra vez */ } } };
    // Cifra una tanda de mensajes y la publica (en trozos si no cabe en un mensaje del servicio, que admite 64 KB).
    const puEnvia = (lista) => { puSal = puSal.then(async () => {
      if (!pu || !puLista) return; const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, puClave, new TextEncoder().encode(JSON.stringify(lista))));
      const todo = new Uint8Array(12 + c.length); todo.set(iv); todo.set(c, 12); const t = aB64(todo), T = 40000;
      if (t.length <= T) puPublica({ de: papel, c: t });
      else { const k = ++puN, n = Math.ceil(t.length / T); for (let i = 0; i < n; i++) puPublica({ de: papel, k, i, n, c: t.slice(i * T, (i + 1) * T) }); }
    }).catch((err) => console.warn("Mando: no se pudo mandar por el repetidor", err)); };
    const puVacia = () => {
      if (!pu || !puLista || (!puFila.length && !puMapa.size)) return;
      const l = puFila.concat([...puMapa.values()]); puFila = []; puMapa.clear();
      let tanda = [], peso = 0; for (const m of l) { const p = JSON.stringify(m).length; if (tanda.length && peso + p > 24000) { puEnvia(tanda); tanda = []; peso = 0; } tanda.push(m); peso += p; }
      if (tanda.length) puEnvia(tanda);
    };
    let puPing = -1e9;
    const puPon = (m, caduca) => {
      if (m.t === "ping") { if (ahora() - puPing < 5000) return; puPing = ahora(); }      // por el puente, el "¿sigues ahí?" del mando va cada 5 s, no cada segundo: cada mensaje cuenta en el cupo
      if (caduca) puMapa.set(m.t, m); else puFila.push(m); };      // de lo que caduca (cámara, arrastre) solo sale el último valor de cada clase
    const puRecibe = (d) => { puEnt = puEnt.then(async () => {
      if (!d || d.de !== otro || typeof d.c !== "string" || !puClave) return; let t = d.c;
      if (d.n > 1) {                                                 // un mensaje que vino en trozos
        if (!(d.n <= 64) || !(d.i >= 0 && d.i < d.n)) return; let g = puTrozos.get(d.k);
        if (!g) { g = { n: d.n, p: [], hay: 0 }; puTrozos.set(d.k, g); if (puTrozos.size > 8) puTrozos.delete(puTrozos.keys().next().value); }
        if (g.p[d.i] === undefined) { g.p[d.i] = d.c; g.hay++; } if (g.hay < g.n) return; puTrozos.delete(d.k); t = g.p.join("");
      }
      const u = deB64(t), claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12) }, puClave, u.subarray(12));
      const lista = JSON.parse(new TextDecoder().decode(claro)); if (!Array.isArray(lista) || cerrado || fuera) return;
      if (con && con.open) return;                                   // ya hay conexión directa: el puente no hace falta
      const nuevo = !puVivo; puVivo = true; puCupo = false;
      if (nuevo) { puPon({ t: "_lat" }); puVacia(); }               // contesta en el acto, para que el otro lado también se dé por enlazado
      for (const m of lista) llega(m);
    }).catch(() => { /* no es de esta sala, o llegó roto */ }); };
    const abrePuente = async () => {
      if (!PUENTE || cerrado || fuera) return; if (!puQuiere) { puQuiere = true; puT0 = ahora(); }
      if (pu || ahora() < puReabre) return; puReabre = ahora() + 3000;
      try { await puPrepara(); } catch (err) { console.warn("Mando: este navegador no puede cifrar; no se usa el repetidor", err); puQuiere = false; return; }
      if (pu || cerrado || !puQuiere) return;
      let w; try { w = new WebSocket("wss://rms.metered.ca/v1?key=" + encodeURIComponent(PUENTE)); } catch (err) { return; }
      pu = w; puLista = false;
      const lista = () => { if (puLista || w !== pu) return; puLista = true; if (papel === "mando") { puPon({ t: "_lat" }); puVacia(); } };      // el mando saluda; la pantalla espera a oírle
      w.onmessage = (e) => {
        if (w !== pu) return; let f; try { f = JSON.parse(e.data); } catch (err) { return; }
        if (f.type === "welcome") { try { w.send(JSON.stringify({ type: "subscribe", channel: puCanal, requestId: "s" })); } catch (err) { /* se reabre */ } return; }
        if (f.type === "ack" && f.requestId === "s") { if (f.ok === false) console.warn("Mando: el repetidor no deja apuntarse al canal", f); else lista(); return; }
        if (f.type === "presence" && f.channel === puCanal) { lista(); return; }
        if (f.type === "message" && f.channel === puCanal) { puRecibe(f.data); return; }
        if (f.type === "error") { if (f.code === "over_message_quota") puCupo = true; console.warn("Mando: el repetidor avisa", f.code || f); return; }
        if (f.type === "going_away") puReabre = ahora() + Math.min(30000, +f.retryAfterMs || 3000);
      };
      w.onclose = () => { if (w === pu) { pu = null; puLista = false; } };
      w.onerror = () => { /* onclose lo recoge */ };
    };
    const cierraPuente = () => { puQuiere = false; puVivo = false; puLista = false; puFila = []; puMapa.clear(); const w = pu; pu = null; if (w) { try { w.close(); } catch (err) { /* nada */ } } };
    const tPu = setInterval(() => {
      if (cerrado) return; const a = ahora();
      if (puQuiere && !pu) abrePuente();
      if (!pu || !puLista || (con && con.open)) return;
      const cada = puVivo ? 6000 : papel === "mando" ? (a - puT0 < 60000 ? 4000 : 15000) : 0;      // latidos: pocos, que cada mensaje cuenta en el cupo
      if (cada && a - puUltEnvio > cada && !puFila.length && !puMapa.size) puPon({ t: "_lat" });
      puVacia();
      if (puVivo && a - ultimo > 20000) { puVivo = false; if (!fuera) di(puCupo ? "El repetidor ha agotado su cupo gratuito de este mes" : papel === "visor" ? "Sin enlace: esperando al móvil…" : "Sin enlace: buscando…", false, puCupo ? "error" : "cortado"); }
    }, 150);
    const enlaza = (c) => {
      if (con && con !== c) { const viejo = con; if (papel === "visor") { try { viejo.send({ t: "_fuera" }); } catch (err) { /* nada */ } } setTimeout(() => cierraCon(viejo), 400); }     // un solo mando a la vez: manda el último
      con = c; if (pend === c) pend = null; sinPaso = 0; cierraPuente(); montaRapido(c); ultimo = ahora(); di("Enlazado", true, "enlazado");
    };
    const suelta = (c, texto) => { if (c !== con) return; con = null; rapido = null; rapidoVivo = false; cierraCon(c); if (!fuera) di(texto, false, "cortado"); };
    const prepara = (c) => {
      let abrio = false; c.on("open", () => { abrio = true; if (cerrado || fuera) { cierraCon(c); return; } enlaza(c); });
      if (papel === "visor" && PUENTE) setTimeout(() => { if (!abrio && !cerrado && c !== con && !enlazado) abrePuente(); }, 4000);      // a los 4 s sin abrirse, se va preparando el puente (la directa suele abrir en 1 o 2)
      if (papel === "visor") setTimeout(() => { if (abrio || cerrado || c === con || enlazado) return; noPasa(); setTimeout(() => { if (!enlazado && !cerrado) di("Esperando al móvil…", false, "esperando"); }, 15000); }, 9000);      // llamó un móvil y a los 9 s la conexión sigue sin abrirse
      c.on("data", (m) => {
        if (c !== con) return;
        if (m && m.t === "_fuera" && papel === "mando") { fuera = true; con = null; rapido = null; cierraCon(c); di("Otro móvil ha tomado el mando", false, "fuera"); return; }
        llega(m);
      });
      c.on("close", () => { if (c === pend) pend = null; suelta(c, papel === "visor" ? "Sin enlace: esperando al móvil…" : "Sin enlace: buscando…"); });
      c.on("error", (err) => console.warn("Mando: fallo en la conexión", err && err.type, err));
    };
    const conecta = () => {                                          // el mando llama a la sala del visor
      if (cerrado || fuera || !peer || !peer.open) return;
      cierraCon(pend); tCon = ahora();
      try { pend = peer.connect(idDeSala(sala), { reliable: true }); prepara(pend); } catch (err) { pend = null; console.warn("Mando: no se pudo llamar", err); }
      const c = pend; try { const pc = c && c.peerConnection; if (pc) pc.addEventListener("iceconnectionstatechange", () => { if (c === pend && !c.open && pc.iceConnectionState === "failed") noPasa(); }); } catch (err) { /* sin aviso temprano: queda el de los 9 s */ }
    };
    const arrancaPeer = async () => {
      if (arrancando || cerrado || parado) return; arrancando = true; tPeer = ahora();
      try { if (!Peer) { await cargaGuion(PEERJS_URL, PEERJS_SRI); Peer = window.Peer; } }
      catch (err) { arrancando = false; if (!enlazado) di("No hay internet: no se puede enlazar", false, "error"); return; }
      const servidores = await pideRepetidor(); conRepetidor = !!servidores;
      arrancando = false; if (cerrado || parado || (peer && !peer.destroyed)) return;
      const op = servidores ? { debug: 0, config: { iceServers: servidores } } : { debug: 0 };
      const p = papel === "visor" ? new Peer(idDeSala(sala), op) : new Peer(op); peer = p;
      p.on("open", () => { if (p !== peer) return; fallosId = 0; if (papel === "mando") conecta(); else if (!enlazado) di("Esperando al móvil…", false, "esperando"); });
      p.on("connection", (c) => { if (papel === "visor" && p === peer) prepara(c); else cierraCon(c); });
      p.on("error", (err) => {
        const tipo = err && err.type; if (p !== peer) return;
        if (tipo === "peer-unavailable") { const q = pend; pend = null; sinPaso = 0; cierraCon(q); if (!enlazado && !fuera) di("No encuentro la pantalla. ¿Está abierta?", false, "nohay"); return; }
        if (tipo === "unavailable-id") { if (++fallosId >= 4) { parado = true; di("El código ya está en uso", false, "ocupada"); } return; }      // pasa un momento al recargar el visor; si sigue, hay otra pestaña con la misma sala
        if (tipo === "browser-incompatible") { parado = true; di("Este navegador no puede enlazar", false, "error"); return; }
        console.warn("Mando: fallo al presentarse", tipo, err);
        if (!enlazado && !fuera) di("Sin internet o servicio de enlace caído: reintentando…", false, "error");
      });
    };
    manda = (m, caduca) => {
      if (cerrado) return;
      if (!con || !con.open) { if (puVivo && pu && puLista) puPon(m, caduca); return; }      // sin conexión directa: por el puente, si lo hay. Sin enlace no se guarda nada: al volver, el visor lo cuenta todo otra vez
      if (caduca && rapidoVivo && rapido && rapido.readyState === "open") { if (rapido.bufferedAmount < 65536) rapido.send(JSON.stringify(m)); return; }
      try { con.send(m); } catch (err) { console.warn("Mando: no se pudo mandar", err); }
    };
    // Vigilante: cada segundo mira si hay que volver a presentarse o a llamar. Todo se reengancha solo.
    const vigila = () => {
      if (cerrado || parado) return; const a = ahora();
      if (!peer || peer.destroyed) { if (a - tPeer > 2500) arrancaPeer(); return; }
      if (peer.disconnected) { if (a - tRec > 3000) { tRec = a; try { peer.reconnect(); } catch (err) { /* se reintenta */ } } }      // se cayó el servicio de presentación: lo ya enlazado sigue
      if (PUENTE && papel === "mando" && !fuera && !con && pend && !puQuiere && peer.open && a - tCon > 4000) abrePuente();
      if (papel === "mando" && !fuera && !con && peer.open && a - tCon > (puVivo ? 60000 : pend ? 9000 : 3000)) { if (pend) noPasa(); else if (!enlazado && !sinPaso) di("Buscando la pantalla…", false, "buscando"); conecta(); }
    };
    const tVig = setInterval(vigila, 1000);
    const tLat2 = setInterval(() => {                                // latidos: el rápido sirve además para saber que ese canal está abierto en los dos lados
      if (cerrado || !con || !con.open) return;
      try { con.send({ t: "_lat" }); if (rapido && rapido.readyState === "open") rapido.send('{"t":"_lat"}'); } catch (err) { /* se verá en el corte */ }
      if (enlazado && ahora() - ultimo > 5000) suelta(con, papel === "visor" ? "Sin enlace: esperando al móvil…" : "Sin enlace: buscando…");
    }, 1500);
    const alVolver = () => { if (document.visibilityState === "visible") { tCon = Math.min(tCon, ahora() - 5000); vigila(); } };     // al desbloquear el móvil se reintenta en el acto
    document.addEventListener("visibilitychange", alVolver);
    cierraVia = () => { clearInterval(tVig); clearInterval(tLat2); clearInterval(tPu); cierraPuente(); document.removeEventListener("visibilitychange", alVolver); cierraCon(con); cierraCon(pend); con = pend = null; try { if (peer) peer.destroy(); } catch (err) { /* nada */ } peer = null; };
    retoma = () => { if (cerrado) return; fuera = false; parado = false; fallosId = 0; sinPaso = 0; tCon = -1e9; di("Buscando la pantalla…", false, "buscando"); vigila(); };
    // Por dónde va la conexión: directa por la misma red, directa por internet, o a través de un repetidor.
    ruta = async () => {
      if ((!con || !con.open) && puVivo) return "por el repetidor, cifrada";
      try {
        const st = await con.peerConnection.getStats(); let par = null; const porId = new Map();
        st.forEach((r) => { porId.set(r.id, r); if (r.type === "transport" && r.selectedCandidatePairId) par = r.selectedCandidatePairId; });
        let p = par && porId.get(par); if (!p) st.forEach((r) => { if (r.type === "candidate-pair" && r.nominated && r.state === "succeeded") p = r; });
        const l = p && porId.get(p.localCandidateId), q = p && porId.get(p.remoteCandidateId), t = [l && l.candidateType, q && q.candidateType];
        if (t.includes("relay")) return "por repetidor"; if (t.includes("srflx") || t.includes("prflx")) return "directa, por internet"; return t[0] ? "directa, por la misma red" : "";
      } catch (err) { return ""; }
    };
    diag = () => ({ via, sinPaso, repetidor: conRepetidor, puente: !PUENTE ? "no" : puVivo ? "enlazado" : pu ? (puLista ? "abierto" : "abriendo") : puQuiere ? "cerrado" : "sin usar", puenteEnviados: puEnviados, cupo: puCupo, presentado: !!(peer && peer.open), par: con && con.peerConnection ? con.peerConnection.connectionState : "", rapido: rapidoVivo, id: peer ? peer.id : "" });
    di(papel === "visor" ? "Preparando el enlace…" : "Buscando la pantalla…", false, papel === "visor" ? "cargando" : "buscando");
    arrancaPeer();
  }

  // Latido de la vía entre pestañas (la directa lleva el suyo): si pasan 5 s sin oír al otro, el enlace se da por cortado.
  const lat = via === "bc" ? setInterval(() => {
    if (cerrado) return; manda({ t: "_lat" }, true);
    if (enlazado && ahora() - ultimo > 5000) di(papel === "visor" ? "Sin enlace: esperando al móvil…" : "Sin enlace: buscando…", false, "cortado");
  }, 1500) : 0;
  const cierra = () => { if (cerrado) return; cerrado = true; clearInterval(lat); cierraVia(); enlazado = false; };
  window.addEventListener("pagehide", cierra);
  window.addEventListener("pageshow", (e) => { if (e.persisted && cerrado) location.reload(); });      // si el navegador devuelve la página guardada, se empieza de nuevo                       // al cerrar o recargar se suelta la sala, para poder volver a cogerla enseguida
  return { manda, via, sala, enlazado: () => enlazado, cierra, retoma, ruta, diag: () => diag() };
}
