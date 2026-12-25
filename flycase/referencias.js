// referencias.js — Referencias de tamaño, modo medidas y coche de comparación para los visores (flycase y coche).
// Lo comparten los dos visores: cada página le da su escena, cuántas unidades suyas son un metro y las medidas del objeto.
// Todas las figuras están hechas por código (no hay modelos descargados) y a escala real. Las medidas y de dónde salen
// están en referencias_datos.js (personas, maletas, perros, calle y coches), para poder corregirlas sin tocar el dibujo.
import { PERSONAS, COSAS, COCHES, FUENTES } from "./referencias_datos.js";

const ESTILO = `
#refPanel { position: fixed; left: 12px; top: 150px; width: 318px; max-height: calc(100% - 150px - 176px); overflow-y: auto; z-index: 12;
  background: rgba(20, 23, 26, 0.9); border: 1px solid var(--linea); border-radius: 14px; padding: 10px 10px 12px; font-size: 13px; scrollbar-width: thin; }
#refPanel[hidden] { display: none; }
#refPanel h2 { font: 600 17px var(--titulo); margin: 0; letter-spacing: 0.02em; }
#refPanel .cab { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
#refPanel button { min-height: 34px; padding: 5px 9px; font-size: 13px; border-radius: 8px; }
#refPanel .cierra { width: 34px; padding: 0; }
#refPanel .cats { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; }
#refPanel .cats::-webkit-scrollbar { display: none; }
#refPanel .cats button { flex: none; border-radius: 999px; min-height: 30px; padding: 3px 10px; }
#refPanel .lista { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-top: 4px; }
#refPanel .lista button { text-align: left; display: flex; flex-direction: column; gap: 1px; line-height: 1.15; }
#refPanel .lista small, #refPanel .fila small { color: var(--tenue); font-size: 11px; }
#refPanel h3 { font: 500 12px var(--cuerpo); color: var(--tenue); text-transform: uppercase; letter-spacing: 0.06em; margin: 12px 0 5px; }
#refPanel .fila { display: flex; align-items: center; gap: 5px; padding: 2px 0; }
#refPanel .fila .nom { flex: 1; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#refPanel .fila .mini { width: 34px; padding: 0; flex: none; }
#refPanel .grupo { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; margin: 4px 0; }
#refPanel .grupo > span { color: var(--tenue); min-width: 62px; }
#refPanel input[type=range] { flex: 1; min-width: 90px; accent-color: var(--acento); height: 28px; margin: 0; }
#refPanel input[type=number] { width: 62px; font: 500 13px var(--cuerpo); color: var(--texto); background: rgba(0,0,0,0.35); border: 1px solid var(--linea); border-radius: 6px; padding: 5px; }
#refPanel output { min-width: 5.5ch; text-align: right; font-variant-numeric: tabular-nums; color: var(--acento); }
#refPanel canvas { display: block; width: 100%; border: 1px solid var(--linea); border-radius: 8px; background: rgba(0,0,0,0.3); touch-action: none; cursor: grab; }
#refPanel .nota { color: var(--tenue); font-size: 11.5px; margin: 6px 0 0; line-height: 1.3; }
#refEtqs { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
.refEtq { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); white-space: nowrap; font: 500 12px var(--cuerpo); color: var(--texto);
  background: rgba(20, 23, 26, 0.82); border: 1px solid var(--linea); border-radius: 6px; padding: 2px 6px; }
.refEtq.cota { border-color: var(--acento); color: var(--acento); font-variant-numeric: tabular-nums; }
.refEtq.elegida { border-color: var(--acento); }
#refFicha { position: fixed; right: 12px; top: 96px; width: 292px; z-index: 11; background: rgba(20, 23, 26, 0.9); border: 1px solid var(--linea); border-radius: 14px; padding: 10px 12px; font-size: 13px; }
#refFicha[hidden] { display: none; }
#refFicha h2 { font: 600 16px var(--titulo); margin: 0; }
#refFicha .cab { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
#refFicha .cab button { min-height: 30px; width: 34px; padding: 0; border-radius: 8px; }
#refFicha.plegada { width: auto; } #refFicha.plegada .cab { margin: 0; } #refFicha.plegada > :not(.cab) { display: none; }
#refFicha table { border-collapse: collapse; width: 100%; }
#refFicha td { padding: 2px 0; vertical-align: top; }
#refFicha td:first-child { color: var(--tenue); }
#refFicha td:last-child { text-align: right; font-variant-numeric: tabular-nums; color: var(--acento); padding-left: 8px; }      /* sin "nowrap": un valor largo sacaba toda la columna fuera de la ficha */
#refFicha .grupo { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
#refFicha .grupo button { min-height: 32px; padding: 4px 9px; font-size: 13px; border-radius: 8px; }
#refFicha label { display: flex; align-items: center; gap: 6px; margin-top: 6px; color: var(--tenue); }
#refFicha p { color: var(--tenue); font-size: 11.5px; margin: 6px 0 0; line-height: 1.3; }
body.caminando #refPanel { display: none; }
@media (max-width: 560px) {
  #refPanel { left: 0; right: 0; top: auto; bottom: 0; width: auto; max-height: 46%; border-radius: 14px 14px 0 0; z-index: 30; padding-bottom: max(12px, env(safe-area-inset-bottom)); }
  #refFicha { top: 92px; right: 8px; width: 206px; font-size: 12px; padding: 8px 10px; }
  .refEtq { font-size: 11px; }
}
@media (max-width: 560px) and (orientation: portrait) {
  /* en el móvil de pie los botones van en una sola fila que se desliza con el dedo, como los escenarios: si no, ocupan media pantalla */
  #vistas { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; width: 100vw; max-width: 100vw; box-sizing: border-box; align-self: center; flex: 0 0 auto; padding: 0 16px; }
  #vistas::-webkit-scrollbar { display: none; }
  #vistas > button { flex: 0 0 auto; }
}
@media (orientation: landscape) and (max-height: 520px) {
  #refPanel { left: 8px; top: 48px; bottom: 8px; width: 290px; max-height: none; }
  #refFicha { right: 190px; top: 48px; max-height: calc(100% - 60px); overflow-y: auto; }
}`;

const CATS = [["personas", "Personas"], ["ninos", "Niños"], ["perros", "Perros"], ["maletas", "Maletas"], ["bebe", "Bebé"], ["calle", "Calle"],
  ["varios", "Cosas"], ["medida", "A medida"], ["coches", "Coches"]];
const num = (x, d = 2) => x.toFixed(d).replace(".", ",");
const cm = (m) => Math.round(m * 100) + " cm";
const mOcm = (m) => (m >= 1 ? num(m) + " m" : cm(m));

export async function iniciaReferencias(v) {
  const { THREE, escena, camara, mandos, lienzo, pide, MOVIL } = v;
  const M = v.metro, OBJ = v.objeto, ESCOCHE = OBJ.tipo === "coche";
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: ESTILO }));

  // Todo lo que se dibuja cuelga de esta raíz, que va en metros: el visor pone el objeto con el suelo en y = 0 y el centro en el origen.
  const raiz = new THREE.Group(); raiz.scale.setScalar(M); escena.add(raiz);

  // ---------- Materiales ----------
  // "Matcap": el sombreado va pintado en una bolita y no necesita luces en la escena (los puntos del 3D tampoco las usan).
  const bolita = document.createElement("canvas"); bolita.width = bolita.height = 256;
  { const g = bolita.getContext("2d"), r = g.createRadialGradient(100, 84, 6, 128, 128, 132);
    r.addColorStop(0, "#ffffff"); r.addColorStop(0.45, "#d7dbdf"); r.addColorStop(0.8, "#9299a0"); r.addColorStop(1, "#5c6369");
    g.fillStyle = "#5c6369"; g.fillRect(0, 0, 256, 256); g.fillStyle = r; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); }
  const MATCAP = new THREE.CanvasTexture(bolita); MATCAP.colorSpace = THREE.SRGBColorSpace;
  const mats = new Map();
  function mat(color, opaco = 1) {
    const k = color + "/" + opaco;
    if (!mats.has(k)) mats.set(k, new THREE.MeshMatcapMaterial({ color, matcap: MATCAP, transparent: opaco < 1, opacity: opaco, depthWrite: opaco >= 1, side: opaco < 1 ? THREE.DoubleSide : THREE.FrontSide }));
    return mats.get(k);
  }
  const linea = (color, raya) => (raya ? new THREE.LineDashedMaterial({ color, dashSize: raya, gapSize: raya * 0.7, transparent: true, depthTest: false })
    : new THREE.LineBasicMaterial({ color, transparent: true, depthTest: false }));

  // ---------- Piezas básicas (en metros, base en y = 0 salvo que se diga) ----------
  const malla = (g, m) => new THREE.Mesh(g, typeof m === "number" || typeof m === "string" ? mat(m) : m);
  function caja(w, h, d, m, x = 0, y = 0, z = 0) { const o = malla(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); return o; }
  function cajaR(w, h, d, r, m, x = 0, y = 0, z = 0) {           // caja de cantos redondeados
    r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001); const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape();
    s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 4 });
    g.translate(0, 0, -(d - 2 * r) / 2); const o = malla(g, m); o.position.set(x, y + h / 2, z); return o;
  }
  function cil(r1, r2, h, m, x = 0, y = 0, z = 0, seg = 24) { const o = malla(new THREE.CylinderGeometry(r2, r1, h, seg), m); o.position.set(x, y + h / 2, z); return o; }
  function elip(x, y, z, rx, ry, rz, m) { const o = malla(new THREE.SphereGeometry(1, 20, 14), m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); return o; }
  function tubo(a, b, ra, rb, m) {                               // tramo redondeado entre dos puntos (un hueso)
    const g = new THREE.Group(), d = b.clone().sub(a), L = d.length();
    const c = malla(new THREE.CylinderGeometry(rb, ra, L, 14, 1, true), m); c.position.copy(a).addScaledVector(d, 0.5);
    c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); g.add(c);
    const s0 = malla(new THREE.SphereGeometry(ra, 14, 10), m); s0.position.copy(a); const s1 = malla(new THREE.SphereGeometry(rb, 14, 10), m); s1.position.copy(b); g.add(s0, s1); return g;
  }
  function rueda(r, ancho, m, x, y, z, eje = "z") {               // cilindro tumbado
    const o = malla(new THREE.CylinderGeometry(r, r, ancho, 24), m); o.position.set(x, y, z); if (eje === "z") o.rotation.x = Math.PI / 2; else o.rotation.z = Math.PI / 2; return o;
  }
  function aro(R, t, m, x, y, z, eje = "z") { const o = malla(new THREE.TorusGeometry(R, t, 10, 28), m); o.position.set(x, y, z); if (eje === "x") o.rotation.y = Math.PI / 2; if (eje === "y") o.rotation.x = Math.PI / 2; return o; }
  function torso(anillos, m) {                                    // piel entre elipses apiladas (y, rx, rz[, z])
    const N = 22, pos = [], idx = [];
    for (const a of anillos) for (let i = 0; i < N; i++) { const t = (i / N) * Math.PI * 2; pos.push(Math.cos(t) * a[1], a[0], Math.sin(t) * a[2] + (a[3] || 0)); }
    for (let k = 0; k < anillos.length - 1; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return malla(g, m);
  }

  // ---------- Figuras ----------
  // Persona: maniquí liso con las proporciones de un adulto o de un niño según la estatura (la cabeza de un niño es más grande en proporción).
  function persona(o) {
    const H = o.alto, tipo = o.tipo || "neutro", g = new THREE.Group(), m = o.color || { hombre: "#7f9fc4", mujer: "#d59a8a", nino: "#8fc0a0", neutro: "#c9ced3" }[tipo];
    const cabezas = Math.min(7.5, Math.max(4.5, 4.2 + (H - 0.75) * 3.4)), hc = H / cabezas;            // alto de la cabeza
    const pierna = H * (0.33 + 0.14 * Math.min(1, Math.max(0, (H - 0.8) / 0.9)));
    const adulto = Math.min(1, Math.max(0, (H - 1.2) / 0.45));
    const hom = (tipo === "mujer" ? 0.118 : tipo === "hombre" ? 0.132 : 0.124) * H * (0.9 + 0.1 * adulto);    // medio ancho de hombros
    const cad = (tipo === "mujer" ? 0.104 : 0.094) * H, cin = (tipo === "mujer" ? 0.074 : 0.086) * H;
    const yHom = H - hc - 0.03 * H, fondo = 0.062 * H;
    g.add(torso([[pierna - 0.035 * H, cad * 0.72, fondo * 0.8], [pierna + 0.035 * H, cad, fondo * 1.08], [pierna + 0.13 * H, cin, fondo * 0.92],
      [yHom - 0.085 * H, hom * 0.84, fondo * (tipo === "mujer" ? 1.16 : 1.1)], [yHom - 0.022 * H, hom * 0.93, fondo * 0.86], [yHom + 0.008 * H, hom * 0.55, fondo * 0.62], [yHom + 0.02 * H, 0.03 * H, 0.03 * H]], m));
    g.add(cil(0.029 * H, 0.027 * H, 0.06 * H, m, 0, yHom, 0, 14));
    g.add(elip(0, H - hc * 0.5, 0.004 * H, hc * 0.385, hc * 0.5, hc * 0.44, m));
    for (const s of [-1, 1]) {
      const h0 = V3(s * (hom - 0.018 * H), yHom - 0.032 * H, 0), codo = V3(s * (hom + 0.012 * H), yHom - 0.2 * H, -0.004 * H), mano = V3(s * (hom + 0.02 * H), yHom - 0.355 * H, 0.03 * H);
      g.add(tubo(h0, codo, 0.031 * H, 0.025 * H, m), tubo(codo, mano, 0.024 * H, 0.019 * H, m), elip(mano.x, mano.y - 0.042 * H, mano.z + 0.004 * H, 0.016 * H, 0.05 * H, 0.026 * H, m));
      const c0 = V3(s * cad * 0.56, pierna + 0.01 * H, 0), rod = V3(s * cad * 0.6, pierna * 0.52, 0.006 * H), tob = V3(s * cad * 0.62, 0.045 * H, -0.008 * H);
      g.add(tubo(c0, rod, 0.056 * H, 0.036 * H, m), tubo(rod, tob, 0.035 * H, 0.023 * H, m), elip(tob.x, 0.022 * H, tob.z + 0.045 * H, 0.03 * H, 0.022 * H, 0.076 * H, m));
    }
    return g;
  }
  // Perro: cruz = altura a la cruz; largo = del pecho a la grupa. Mira hacia +x.
  function perro(o) {
    const c = o.cruz, L = o.largo, r = o.robusto || 1, g = new THREE.Group(), m = o.color || "#b08d62", osc = "#3a3330";
    const hb = c * 0.74, rb = c * 0.2 * r;
    g.add(tubo(V3(-L / 2 + rb * 0.85, hb - 0.01 * c, 0), V3(L / 2 - rb, hb + 0.01 * c, 0), rb * 0.86, rb, m));
    const cuello = V3(L / 2 - rb * 0.6, hb + rb * 0.55, 0), nuca = V3(L / 2 + c * 0.1, c * (o.cabezaAlta || 1.1), 0);
    g.add(tubo(cuello, nuca, rb * 0.72, c * 0.1 * r, m));
    const cab = V3(nuca.x + c * 0.04, nuca.y + c * 0.03, 0); g.add(elip(cab.x, cab.y, 0, c * 0.14 * r, c * 0.13 * r, c * 0.125 * r, m));
    const hoc = V3(cab.x + c * 0.25 * (o.hocico || 1), cab.y - c * 0.05, 0); g.add(tubo(V3(cab.x + c * 0.06, cab.y - c * 0.025, 0), hoc, c * 0.075 * r, c * 0.05 * r, m));
    g.add(elip(hoc.x + c * 0.035, hoc.y + c * 0.012, 0, c * 0.028, c * 0.024, c * 0.03, osc));
    for (const s of [-1, 1]) {
      if (o.orejas === "tiesas") { const e = malla(new THREE.ConeGeometry(c * 0.055, c * 0.16, 10), m); e.position.set(cab.x - c * 0.03, cab.y + c * 0.16, s * c * 0.075); e.rotation.x = -s * 0.2; g.add(e); }
      else g.add(elip(cab.x - c * 0.02, cab.y - c * 0.02, s * c * 0.125 * r, c * 0.055, c * 0.11, c * 0.028, m));
      for (const x of [L / 2 - rb * 0.9, -L / 2 + rb * 0.9]) {
        g.add(tubo(V3(x, hb - rb * 0.3, s * rb * 0.6), V3(x + (x < 0 ? -0.02 : 0.01) * c * 4, c * 0.04, s * rb * 0.62), c * 0.06 * r, c * 0.036 * r, m));
        g.add(elip(x + (x < 0 ? -0.08 : 0.04) * c + c * 0.03, c * 0.025, s * rb * 0.62, c * 0.055, c * 0.03, c * 0.045, m));
      }
    }
    const cola = o.cola === "arriba" ? V3(-L / 2 - c * 0.12, hb + c * 0.32, 0) : V3(-L / 2 - c * 0.2, hb - c * 0.28, 0);
    g.add(tubo(V3(-L / 2 + rb * 0.4, hb + rb * 0.45, 0), cola, c * 0.04 * r, c * 0.02, m));
    return g;
  }
  function maleta(o) {                                            // alto, ancho, fondo; con ruedas y asa extensible si es de las de arrastrar
    const g = new THREE.Group(), m = o.color || "#4c6a8a", osc = "#2b2f33", rd = o.ruedas ? 0.045 : 0, h = o.alto - rd;
    g.add(cajaR(o.ancho, h, o.fondo, Math.min(0.045, o.fondo * 0.22), m, 0, rd, 0));
    g.add(caja(o.ancho * 1.004, h * 0.9, 0.006, osc, 0, rd + h * 0.05, 0));                    // la cremallera del canto
    if (o.ruedas) for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(elip(sx * (o.ancho / 2 - 0.045), 0.025, sz * (o.fondo / 2 - 0.035), 0.022, 0.025, 0.025, osc));
    if (o.asa) { for (const sx of [-1, 1]) g.add(cil(0.008, 0.008, o.asa, "#9aa3ab", sx * o.ancho * 0.2, o.alto - 0.01, -o.fondo / 2 + 0.035, 8)); g.add(cajaR(o.ancho * 0.48, 0.028, 0.03, 0.012, osc, 0, o.alto - 0.01 + o.asa, -o.fondo / 2 + 0.035)); }
    else g.add(aro(Math.min(0.07, o.ancho * 0.2), 0.009, osc, 0, o.alto - 0.004, 0, "z"));
    return g;
  }
  function mochila(o) {
    const g = new THREE.Group(), m = o.color || "#5d7a5c"; g.add(cajaR(o.ancho, o.alto, o.fondo, o.fondo * 0.42, m));
    g.add(cajaR(o.ancho * 0.72, o.alto * 0.42, 0.05, 0.022, "#4a6349", 0, o.alto * 0.12, o.fondo / 2)); g.add(aro(0.035, 0.008, "#2b2f33", 0, o.alto - 0.004, 0, "z"));
    for (const s of [-1, 1]) g.add(cajaR(0.055, o.alto * 0.78, 0.02, 0.009, "#3e4347", s * o.ancho * 0.24, o.alto * 0.1, -o.fondo / 2 - 0.006)); return g;
  }
  function sillaInfantil(o) {                                     // elevador con respaldo (niños de 100 a 150 cm): mira hacia +z
    const g = new THREE.Group(), m = "#3d4248", ac = o.color || "#c84b3c", w = o.ancho, d = o.fondo, h = o.alto;
    g.add(cajaR(w, 0.14, d, 0.045, m)); g.add(cajaR(w * 0.74, 0.05, d * 0.8, 0.02, ac, 0, 0.125, 0.02));
    const r = cajaR(w * 0.78, h - 0.2, 0.1, 0.04, m, 0, 0.12, -d / 2 + 0.07); r.rotation.x = -0.14; g.add(r);
    g.add(cajaR(w * 0.6, (h - 0.2) * 0.5, 0.04, 0.018, ac, 0, 0.2, -d / 2 + 0.13));
    for (const s of [-1, 1]) { g.add(cajaR(0.06, 0.12, d * 0.62, 0.025, m, s * (w / 2 - 0.03), 0.13, 0.03)); g.add(cajaR(0.07, 0.26, 0.2, 0.03, m, s * (w * 0.39), h - 0.3, -d / 2 + 0.17)); g.add(cajaR(0.06, 0.3, 0.16, 0.025, m, s * (w * 0.42), h - 0.62, -d / 2 + 0.15)); }
    return g;
  }
  function portabebe(o) {                                         // "huevo" de bebé con su asa
    const g = new THREE.Group(), m = "#3d4248", ac = o.color || "#6f8fb0", w = o.ancho, d = o.fondo, h = o.alto;
    const c = elip(0, h * 0.42, 0, w / 2, h * 0.42, d / 2, m); c.rotation.x = -0.32; g.add(c);
    const f = elip(0, h * 0.52, 0.03, w * 0.4, h * 0.3, d * 0.4, ac); f.rotation.x = -0.32; g.add(f);
    const a = malla(new THREE.TorusGeometry(w * 0.52, 0.016, 8, 24, Math.PI), "#6a7178"); a.position.set(0, h * 0.5, 0.02); a.rotation.y = Math.PI / 2; a.rotation.z = 0; a.scale.set(d * 0.5 / (w * 0.52), (h * 0.5) / (w * 0.52), 1); g.add(a);
    g.add(cajaR(w * 0.8, 0.07, d * 0.62, 0.03, m)); return g;
  }
  function carrito(o) {                                           // carrito de bebé desplegado: mira hacia +z
    const g = new THREE.Group(), tb = "#6a7178", w = o.ancho, d = o.fondo, h = o.alto, m = o.color || "#4d5a66", rr = 0.11;
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.035);
      g.add(aro(rr, 0.022, "#2b2f33", x, rr + 0.022, -d / 2 + 0.17, "x"), aro(rr * 0.75, 0.02, "#2b2f33", x, rr * 0.75 + 0.02, d / 2 - 0.1, "x"));
      g.add(tubo(V3(x, rr, d / 2 - 0.1), V3(x * 0.9, h, -d / 2 + 0.02), 0.014, 0.014, tb), tubo(V3(x, rr + 0.02, -d / 2 + 0.17), V3(x * 0.9, h * 0.56, 0.02), 0.014, 0.014, tb));
    }
    g.add(tubo(V3(-w * 0.4, h, -d / 2 + 0.02), V3(w * 0.4, h, -d / 2 + 0.02), 0.018, 0.018, "#2b2f33"));
    const as = cajaR(w * 0.62, 0.09, d * 0.36, 0.035, m, 0, h * 0.42, 0.06); g.add(as);
    const re = cajaR(w * 0.62, h * 0.36, 0.08, 0.035, m, 0, h * 0.44, -0.12); re.rotation.x = -0.3; g.add(re);
    const ca = malla(new THREE.SphereGeometry(w * 0.36, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(m)); ca.material = mat("#3d4852"); ca.position.set(0, h * 0.74, -0.1); ca.rotation.x = -0.75; ca.scale.set(1, 0.9, 1.05); g.add(ca);
    g.add(cajaR(w * 0.6, 0.12, d * 0.46, 0.04, "#39424a", 0, rr + 0.06, 0)); return g;
  }
  function buzon(o) {                                             // buzón de Correos, de los de columna
    const g = new THREE.Group(), am = "#f2c400", r = o.ancho / 2, h = o.alto;
    g.add(cil(r * 0.82, r * 0.82, 0.1, "#3a3f44")); g.add(cil(r, r, h - 0.1 - r * 0.55, am, 0, 0.1)); g.add(elip(0, h - r * 0.55, 0, r, r * 0.55, r, am));
    g.add(cil(r * 1.03, r * 1.03, 0.035, am, 0, h - r * 0.55 - 0.02)); g.add(caja(r * 1.1, 0.035, 0.02, "#22262a", 0, h * 0.7, r * 0.985)); g.add(caja(r * 0.9, 0.16, 0.012, "#1e3f8a", 0, h * 0.42, r * 0.995)); return g;
  }
  function banco(o) {
    const g = new THREE.Group(), md = "#a9794b", hi = "#3a3f44", w = o.ancho, d = o.fondo, h = o.alto, as = 0.44;
    for (let i = 0; i < 4; i++) g.add(cajaR(w, 0.035, 0.085, 0.012, md, 0, as, -d * 0.1 + i * 0.105 - 0.1));
    for (let i = 0; i < 3; i++) { const t = cajaR(w, 0.085, 0.03, 0.012, md, 0, as + 0.12 + i * 0.115, -d / 2 + 0.07 - i * 0.02); t.rotation.x = -0.14; g.add(t); }
    for (const s of [-1, 1]) { const x = s * (w / 2 - 0.16); g.add(caja(0.05, as, 0.05, hi, x, 0, d / 2 - 0.1), caja(0.05, h, 0.05, hi, x, 0, -d / 2 + 0.06), caja(0.05, 0.04, d * 0.72, hi, x, as - 0.04, 0)); g.add(caja(0.045, 0.035, d * 0.6, hi, x, as + 0.2, 0.02)); }
    return g;
  }
  function papelera(o) { const g = new THREE.Group(), r = o.ancho / 2, h = o.alto; g.add(cil(0.03, 0.03, h * 0.98, "#3a3f44", 0, 0, -r - 0.03, 10)); g.add(cil(r * 0.86, r, h * 0.56, "#4f6b57", 0, h * 0.36)); g.add(cil(r * 1.03, r * 1.03, 0.03, "#3a3f44", 0, h * 0.92 - 0.015)); return g; }
  function bolardo(o) { const g = new THREE.Group(), r = o.ancho / 2; g.add(cil(r, r * 0.9, o.alto - r, "#3a3f44")); g.add(elip(0, o.alto - r, 0, r * 1.15, r, r * 1.15, "#3a3f44")); g.add(cil(r * 1.02, r * 1.02, 0.05, "#d9dde1", 0, o.alto * 0.72)); return g; }
  function senal(o) {
    const g = new THREE.Group(), R = o.disco / 2; g.add(cil(0.03, 0.03, o.alto, "#9aa3ab", 0, 0, 0, 10));
    const d = rueda(R, 0.012, "#c8362e", 0, o.alto - R, 0.036, "z"), b = rueda(R * 0.76, 0.006, "#f4f5f6", 0, o.alto - R, 0.045, "z"); g.add(d, b);
    g.add(caja(R * 0.9, R * 0.16, 0.004, "#22262a", 0, o.alto - R - R * 0.08, 0.05)); return g;
  }
  function farola(o) { const g = new THREE.Group(); g.add(cil(0.07, 0.045, o.alto, "#3a3f44", 0, 0, 0, 12)); g.add(cil(0.1, 0.1, 0.35, "#3a3f44", 0, 0, 0, 12)); g.add(cajaR(0.2, 0.09, 0.55, 0.035, "#3a3f44", 0, o.alto - 0.03, 0.22)); g.add(cajaR(0.14, 0.02, 0.36, 0.008, "#f3e9c2", 0, o.alto - 0.045, 0.27)); return g; }
  function contenedor(o) {
    const g = new THREE.Group(), w = o.ancho, d = o.fondo, h = o.alto, m = o.color || "#3f7d4e";
    g.add(cajaR(w, h * 0.72, d, 0.07, m, 0, 0.16, 0)); const t = cajaR(w * 1.02, h * 0.14, d * 1.02, 0.06, "#35693f", 0, h * 0.86, 0); g.add(t);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(rueda(0.09, 0.05, "#2b2f33", sx * (w / 2 - 0.14), 0.09, sz * (d / 2 - 0.12), "x")); return g;
  }
  function parquimetro(o) { const g = new THREE.Group(); g.add(cil(0.05, 0.05, o.alto * 0.55, "#3a3f44", 0, 0, 0, 12)); g.add(cajaR(o.ancho, o.alto * 0.48, o.fondo, 0.03, "#2f5f8f", 0, o.alto * 0.52, 0)); g.add(caja(o.ancho * 0.6, 0.12, 0.01, "#b8d8e8", 0, o.alto * 0.8, o.fondo / 2)); return g; }
  function bici(o) {                                              // bicicleta urbana: mira hacia +x
    const g = new THREE.Group(), R = o.rueda / 2, bt = o.largo / 2 - R, m = o.color || "#b8452f", osc = "#2b2f33", t = 0.016;
    g.add(aro(R - 0.02, 0.02, osc, bt, R, 0), aro(R - 0.02, 0.02, osc, -bt, R, 0));
    const ped = V3(-0.02, R * 0.85, 0), sil = V3(-0.2, o.sillin, 0), dir = V3(bt - 0.2, o.alto - 0.1, 0);
    g.add(tubo(ped, sil, t, t, m), tubo(ped, dir, t, t, m), tubo(sil.clone().add(V3(0.03, -0.1, 0)), dir.clone().add(V3(-0.02, -0.05, 0)), t, t, m), tubo(dir, V3(bt, R, 0), t, t, m), tubo(ped, V3(-bt, R, 0), t * 0.8, t * 0.8, m), tubo(sil.clone().add(V3(0.02, -0.08, 0)), V3(-bt, R, 0), t * 0.8, t * 0.8, m));
    g.add(tubo(V3(dir.x - 0.03, o.alto, -o.ancho / 2), V3(dir.x - 0.03, o.alto, o.ancho / 2), 0.012, 0.012, osc), tubo(dir, V3(dir.x - 0.03, o.alto, 0), t * 0.8, t * 0.8, osc));
    g.add(cajaR(0.26, 0.05, 0.14, 0.02, osc, sil.x - 0.02, sil.y, 0)); g.add(rueda(0.09, 0.012, "#9aa3ab", ped.x, ped.y, 0.04)); return g;
  }
  function patinete(o) {
    const g = new THREE.Group(), osc = "#2b2f33", R = 0.11, bt = o.largo / 2 - R;
    g.add(aro(R - 0.03, 0.03, osc, bt, R, 0), aro(R - 0.03, 0.03, osc, -bt, R, 0)); g.add(cajaR(o.largo * 0.56, 0.05, 0.15, 0.02, "#3d4248", -0.05, R - 0.02, 0));
    g.add(tubo(V3(bt - 0.02, R, 0), V3(bt - 0.14, o.alto, 0), 0.02, 0.018, "#9aa3ab")); g.add(tubo(V3(bt - 0.14, o.alto, -o.ancho / 2), V3(bt - 0.14, o.alto, o.ancho / 2), 0.014, 0.014, osc)); return g;
  }
  function carroCompra(o) {                                       // mira hacia +z (el asa queda detrás)
    const g = new THREE.Group(), w = o.ancho, d = o.fondo, h = o.alto, al = "#aeb6bd";
    const c = caja(w, h * 0.42, d * 0.82, mat(al, 0.35), 0, h * 0.42, 0.04); g.add(c); g.add(new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry), new THREE.LineBasicMaterial({ color: al })).translateY(c.position.y).translateZ(0.04));
    g.add(cajaR(w * 0.9, 0.03, d * 0.9, 0.012, al, 0, 0.16, 0));
    for (const sx of [-1, 1]) { g.add(tubo(V3(sx * w * 0.42, 0.17, -d / 2 + 0.06), V3(sx * w * 0.42, h, -d / 2), 0.012, 0.012, al)); for (const sz of [-1, 1]) g.add(rueda(0.05, 0.03, "#2b2f33", sx * w * 0.4, 0.05, sz * (d / 2 - 0.08), "x")); }
    g.add(tubo(V3(-w / 2, h, -d / 2), V3(w / 2, h, -d / 2), 0.016, 0.016, "#c84b3c")); return g;
  }
  function pale(o) {
    const g = new THREE.Group(), md = "#c2a574", w = o.ancho, d = o.fondo;
    for (let i = 0; i < 5; i++) g.add(caja(w, 0.022, 0.145 - (i % 2) * 0.045, md, 0, o.alto - 0.022, -d / 2 + 0.0725 + i * (d - 0.145) / 4));
    for (const z of [-d / 2 + 0.05, 0, d / 2 - 0.05]) { g.add(caja(w, 0.022, 0.1, md, 0, 0, z)); for (const x of [-w / 2 + 0.0725, 0, w / 2 - 0.0725]) g.add(caja(0.145, o.alto - 0.066, 0.1, md, x, 0.022, z)); }
    for (const x of [-w / 2 + 0.0725, 0, w / 2 - 0.0725]) g.add(caja(0.145, 0.022, d, md, x, o.alto - 0.044, 0)); return g;
  }
  function cajaCarton(o) { const g = new THREE.Group(); g.add(caja(o.ancho, o.alto, o.fondo, "#c59a62")); g.add(caja(0.055, 0.002, o.fondo * 1.002, "#d8c7a4", 0, o.alto, 0)); g.add(caja(0.055, o.alto * 0.3, 0.002, "#d8c7a4", 0, o.alto * 0.7, o.fondo / 2)); return g; }
  function bombona(o) { const g = new THREE.Group(), r = o.ancho / 2, h = o.alto; g.add(cil(r * 0.8, r * 0.8, 0.04, "#8a3d14")); g.add(cil(r, r, h * 0.62, "#e8742a", 0, 0.04)); g.add(elip(0, 0.04 + h * 0.62, 0, r, h * 0.2, r, "#e8742a")); g.add(cil(r * 0.5, r * 0.5, h * 0.14, "#8a3d14", 0, h * 0.84, 0, 16)); return g; }
  function packAgua(o) { const g = new THREE.Group(), r = o.ancho / 6 * 0.96; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = (i - 1) * o.ancho / 3, z = (j - 0.5) * o.fondo / 2; g.add(cil(r, r, o.alto * 0.78, mat("#bfe3f2", 0.75), x, 0, z, 14), cil(r * 0.4, r * 0.4, o.alto * 0.2, "#2f6fb5", x, o.alto * 0.8, z, 10)); } return g; }
  function nevera(o) { const g = new THREE.Group(); g.add(cajaR(o.ancho, o.alto * 0.78, o.fondo, 0.03, "#3b78b8")); g.add(cajaR(o.ancho * 1.02, o.alto * 0.2, o.fondo * 1.02, 0.03, "#f1f3f4", 0, o.alto * 0.78, 0)); g.add(aro(o.ancho * 0.3, 0.012, "#f1f3f4", 0, o.alto * 0.9, 0, "z")); return g; }
  function balon(o) {                                             // balón de playa de gajos
    const geo = new THREE.SphereGeometry(o.alto / 2, 24, 16), col = [], cs = ["#e8483f", "#f4f5f6", "#f2c400", "#f4f5f6", "#2f6fb5", "#f4f5f6"].map((c) => new THREE.Color(c)), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)) + Math.PI, c = cs[Math.min(5, Math.floor(a / (Math.PI * 2) * 6 - 1e-6))]; col.push(c.r, c.g, c.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); const o3 = new THREE.Mesh(geo.toNonIndexed(), new THREE.MeshMatcapMaterial({ matcap: MATCAP, vertexColors: true })); o3.position.y = o.alto / 2; const g = new THREE.Group(); g.add(o3); return g;
  }
  function sombrilla(o) {
    const g = new THREE.Group(), R = o.ancho / 2; g.add(cil(0.016, 0.016, o.alto, "#d9dde1", 0, 0, 0, 10));
    const geo = new THREE.ConeGeometry(R, R * 0.42, 8, 1, true).toNonIndexed(), col = [], p = geo.attributes.position, a = new THREE.Color("#e8483f"), b = new THREE.Color("#f4f5f6");
    for (let i = 0; i < p.count; i += 3) { const ang = Math.atan2(p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) + Math.PI, c = Math.floor(ang / (Math.PI * 2) * 8 - 1e-6) % 2 ? a : b; for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, new THREE.MeshMatcapMaterial({ matcap: MATCAP, vertexColors: true, side: THREE.DoubleSide })); c.position.y = o.alto - R * 0.21 - 0.03; g.add(c); return g;
  }
  function plaza(o) {                                             // plaza de aparcamiento pintada en el suelo
    const g = new THREE.Group(), w = o.ancho, d = o.fondo, t = 0.1, bl = new THREE.MeshBasicMaterial({ color: "#eef1f3" }), y = 0.004;
    const raya = (ww, dd, x, z, m = bl) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(ww, dd), m); r.rotation.x = -Math.PI / 2; r.position.set(x, y, z); g.add(r); };
    raya(t, d, -w / 2, 0); raya(t, d, w / 2, 0); raya(w + t, t, 0, -d / 2);
    if (o.pasillo) { const az = new THREE.MeshBasicMaterial({ color: "#3f7fd0" }); raya(t, d, w / 2 + o.pasillo, 0); raya(o.pasillo, t, w / 2 + o.pasillo / 2, -d / 2); for (let i = 0; i < 9; i++) raya(o.pasillo - 0.25, 0.08, w / 2 + o.pasillo / 2, -d / 2 + 0.5 + i * (d - 0.6) / 9, az); }
    return g;
  }
  function mueble(o) {                                            // caja a medida: se ve por dentro y con sus aristas
    const g = new THREE.Group(), c = caja(o.ancho, o.alto, o.fondo, mat("#ffb224", 0.28)); g.add(c);
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry), new THREE.LineBasicMaterial({ color: "#ffb224" })); l.position.copy(c.position); g.add(l); return g;
  }
  // Coche de comparación: silueta lateral (capó, parabrisas, techo, zaga) a partir de las medidas de la ficha, con sus ruedas. Mira hacia +x.
  function coche(o) {
    const g = new THREE.Group(), L = o.largo, W = o.ancho, c = o.libre || 0.14, R = (o.rueda || 0.63) / 2, xF = L / 2, P = o.perfil, fin = P.cola || P.luneta;
    // 1) La silueta de lado: altura del coche en cada punto del largo (f = 0 en el morro, 1 en la zaga)
    const cam = new THREE.Path(); cam.moveTo(0, c + 0.38); cam.quadraticCurveTo(0.004, P.capo[1] - 0.04, P.capo[0], P.capo[1]);
    cam.quadraticCurveTo((P.capo[0] + P.base[0]) / 2, (P.capo[1] + P.base[1]) / 2 + 0.035, P.base[0], P.base[1]); cam.lineTo(P.techo1[0], P.techo1[1]);
    cam.quadraticCurveTo(2 * P.cima[0] - (P.techo1[0] + P.techo2[0]) / 2, 2 * P.cima[1] - (P.techo1[1] + P.techo2[1]) / 2, P.techo2[0], P.techo2[1]);
    cam.lineTo(P.luneta[0], P.luneta[1]); if (P.cola) cam.lineTo(P.cola[0], P.cola[1]); cam.quadraticCurveTo(1, fin[1] - 0.04, 1, c + 0.34);
    const arriba = cam.getPoints(14), alto = (f) => { for (let k = 1; k < arriba.length; k++) if (f <= arriba[k].x || k === arriba.length - 1) { const a = arriba[k - 1], b = arriba[k], d = b.x - a.x; return d < 1e-6 ? Math.max(a.y, b.y) : a.y + (b.y - a.y) * Math.min(1, Math.max(0, (f - a.x) / d)); } };
    const medio = (f) => { const u = Math.abs(1 - 2 * f); return (W / 2) * (1 - 0.035 * u * u - 0.19 * Math.pow(u, 7)); };            // medio ancho: el coche se estrecha en morro y zaga
    const cintura = (f) => P.base[1] - 0.02 + (P.luneta[1] - P.base[1]) * (f - P.base[0]) / (P.luneta[0] - P.base[0]);
    // 2) Cortes a lo largo: cada corte es un anillo de 18 puntos (bajos, puerta, hombro, cristal, techo) y entre corte y corte va la chapa
    const v0 = P.base[0] + 0.035, v1 = P.cola ? P.techo2[0] + 0.35 * (P.luneta[0] - P.techo2[0]) : P.techo2[0] - 0.03, pB = v0 + (v1 - v0) * 0.47;      // ventanillas y pilar central
    const claves = [P.base[0], v0, P.techo1[0], pB - 0.012, pB + 0.012, P.techo2[0], v1, P.luneta[0]]; let fs = []; for (let k = 0; k <= 64; k++) fs.push(k / 64);
    fs = fs.filter((x) => !claves.some((q) => Math.abs(q - x) < 0.006)).concat(claves).sort((a, b) => a - b);
    const anillo = (f) => {
      const w = medio(f), top = alto(f), u = Math.abs(1 - 2 * f), y0 = c + 0.06 * Math.pow(u, 8), dentro = f > P.base[0] && f < P.luneta[0];
      const S = dentro ? Math.min(cintura(f), top - 0.03) : top - 0.03, gh = top - S, k = Math.min(1, Math.max(0, (gh - 0.03) / 0.3)), wt = w * 0.74, y3 = Math.min(y0 + 0.2, S - 0.08);
      const m = [[0, y0], [w - 0.1, y0], [w - 0.02, Math.min(y0 + 0.07, y3 - 0.02)], [w, y3], [w, S - 0.06], [w - 0.03, S], [w - 0.07, S + Math.min(0.012, gh * 0.3)],
        [w - 0.16 + (wt + 0.035 - w + 0.16) * k, S + Math.max(gh * 0.7, gh - 0.05)], [w - 0.3 + (wt - 0.04 - w + 0.3) * k, S + Math.max(gh * 0.92, gh - 0.012)], [0, top]];
      const r = m.map((p) => [p[0], p[1]]); for (let q = 8; q >= 1; q--) r.push([-m[q][0], m[q][1]]); return { r, gh };
    };
    const cortes = fs.map(anillo), K = 18, pos = [], idx = [], tinte = [], CH = new THREE.Color(o.color || "#b9c0c6"), CR = new THREE.Color("#27343d"), OS = new THREE.Color("#2b2f33");
    cortes.forEach((co, i) => co.r.forEach((p) => pos.push(xF - fs[i] * L, p[1], p[0])));
    for (let i = 0; i < cortes.length - 1; i++) {
      const fm = (fs[i] + fs[i + 1]) / 2, gh = Math.min(cortes[i].gh, cortes[i + 1].gh), ventana = gh > 0.12 && ((fm > v0 && fm < pB - 0.012) || (fm > pB + 0.012 && fm < v1));
      const luna = (fm > P.base[0] && fm < P.techo1[0]) || (fm > P.techo2[0] && fm < P.luneta[0]);
      for (let k = 0; k < K; k++) {
        const s = k < 9 ? k : 17 - k, col = s <= 1 ? OS : s === 6 && ventana ? CR : s === 8 && luna ? CR : CH, a = i * K + k, b = i * K + (k + 1) % K, d = (i + 1) * K + k, e = (i + 1) * K + (k + 1) % K;
        idx.push(a, b, d, b, e, d); tinte.push(col, col);
      }
    }
    const n0 = pos.length / 3; pos.push(xF, c + 0.2, 0, -xF, c + 0.2, 0); const ult = (cortes.length - 1) * K;                  // las dos tapas: morro y zaga
    for (let k = 0; k < K; k++) { idx.push(n0, (k + 1) % K, k, n0 + 1, ult + k, ult + (k + 1) % K); tinte.push(CH, CH); }
    const liso = new THREE.BufferGeometry(); liso.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); liso.setIndex(idx); liso.computeVertexNormals();
    const P2 = [], N2 = [], C2 = [], nor = liso.attributes.normal;                                                              // se separa por caras para dar a cada una su color sin perder el sombreado suave
    for (let q = 0; q < idx.length; q++) { const a = idx[q], col = tinte[Math.floor(q / 3)]; P2.push(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]); N2.push(nor.getX(a), nor.getY(a), nor.getZ(a)); C2.push(col.r, col.g, col.b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(N2, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(C2, 3));
    if (!mats.has("chapa")) mats.set("chapa", new THREE.MeshMatcapMaterial({ matcap: MATCAP, vertexColors: true }));
    const chapa = new THREE.Mesh(geo, mats.get("chapa")); g.add(chapa);
    const sil = arriba.map((p) => new THREE.Vector2(xF - p.x * L, p.y)); sil.push(new THREE.Vector2(-xF + 0.05, c), new THREE.Vector2(xF - 0.05, c)); chapa.userData.silueta = { pts: sil, w: W };       // para pintarlo "de líneas"
    // 3) Ruedas con su paso de rueda, faros y pilotos
    const xd = xF - o.volDel, xt = xd - o.batalla, negro = new THREE.MeshBasicMaterial({ color: "#14171a", side: THREE.DoubleSide });
    for (const x of [xd, xt]) for (const s of [-1, 1]) {
      const z = s * (medio((xF - x) / L) + 0.004), paso = new THREE.Mesh(new THREE.CircleGeometry(R * 1.17, 28, 0, Math.PI), negro), bajo = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.34, R - c - 0.02), negro);
      paso.position.set(x, R, z); bajo.position.set(x, (R + c + 0.02) / 2, z); g.add(paso, bajo);
      const zr = z - s * 0.097; g.add(rueda(R, 0.21, "#1f2326", x, R, zr), rueda(R * 0.64, 0.214, "#c3cad0", x, R, zr), rueda(R * 0.2, 0.22, "#5a6268", x, R, zr));
      for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2, ry = caja(R * 0.11, R * 0.5, 0.008, "#8d969d", 0, 0, 0); ry.position.set(x + Math.sin(a) * R * 0.38, R + Math.cos(a) * R * 0.38, zr + s * 0.105); ry.rotation.z = -a; g.add(ry); }
    }
    for (const s of [-1, 1]) {
      g.add(elip(xF - 0.035 * L, P.capo[1] - 0.09, s * (medio(0.035) - 0.17), 0.13, 0.055, 0.17, "#f3f6f8"));
      g.add(elip(-xF + 0.022 * L, fin[1] - 0.13, s * (medio(0.978) - 0.15), 0.09, 0.065, 0.16, "#b3261e"));
    }
    g.add(elip(xF - 0.004 * L, c + 0.27, 0, 0.04, 0.075, W * 0.2, "#22262a"));                                                  // la calandra
    if (o.repuesto && o.repuesto.dibuja) {                                                // la rueda de repuesto, de puntos: dónde va alojada
      const rr = (o.rueda || 0.6) / 2 * (o.repuesto.opcional ? 0.92 : 1), pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; pts.push(V3(Math.cos(a) * rr, 0, Math.sin(a) * rr)); }
      const rep = new THREE.Group(); for (const dy of [-0.055, 0.055]) for (const k of [1, 0.58]) { const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => p.clone().multiplyScalar(k))), linea("#ffb224", 0.045)); ln.computeLineDistances(); ln.position.y = dy; ln.renderOrder = 60; rep.add(ln); }
      rep.position.set(-xF + Math.max(rr + 0.08, (L - o.volDel - o.batalla) * 0.62), o.repuesto.y || 0.37, 0); g.add(rep); g.userData.repuesto = rep;
    }
    return g;
  }
  const HACE = { persona, perro, maleta, mochila, sillaInfantil, portabebe, carrito, buzon, banco, papelera, bolardo, senal, farola, contenedor, parquimetro, bici, patinete, carroCompra, pale, cajaCarton, bombona, packAgua, nevera, balon, sombrilla, plaza, mueble, coche };

  // ---------- Catálogo ----------
  const CATALOGO = [];
  for (const p of PERSONAS) CATALOGO.push({ id: p.id, cat: p.cat, nombre: p.nombre, medida: p.ajustable ? "estatura a elegir" : num(p.alto) + " m", forma: "persona", opt: { alto: p.alto, tipo: p.tipo }, ajustable: !!p.ajustable, nota: p.nota });
  for (const c of COSAS) CATALOGO.push({ id: c.id, cat: c.cat, nombre: c.nombre, medida: c.medida, forma: c.forma, opt: c.opt, nota: c.nota, aMedida: !!c.aMedida, suelo: !!c.suelo });
  for (const c of COCHES) CATALOGO.push({ id: c.id, cat: "coches", nombre: c.nombre, medida: num(c.largo) + " × " + num(c.ancho) + " × " + num(c.alto) + " m", forma: "coche", opt: c, nota: c.nota, esCoche: true });

  // ---------- Lo que hay en escena ----------
  const cosas = []; let elegida = null, cuenta = 0;
  const etqs = Object.assign(document.createElement("div"), { id: "refEtqs" }); v.lienzo.after(etqs);                // justo encima del 3D y por debajo de botones y paneles: un rótulo nunca tapa un botón
  function construye(c) {
    if (c.grupo) { raiz.remove(c.grupo); c.grupo.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    const g0 = HACE[c.def.forma](c.opt), g = new THREE.Group(); g.add(g0); g.userData = g0.userData;
    if (c.tumbada) {                                               // tumbada sobre su espalda, como va una maleta en el maletero
      g0.rotation.x = -Math.PI / 2; g.updateMatrixWorld(true); const b0 = new THREE.Box3().setFromObject(g0); g0.position.y = -b0.min.y; g0.position.z = -(b0.min.z + b0.max.z) / 2;
    }
    g.updateMatrixWorld(true); c.caja = new THREE.Box3().setFromObject(g);                       // en metros, sin girar ni mover
    c.grupo = g; raiz.add(g); c.lineas = null;
    g.traverse((o) => { o.userData.cosa = c; });
    estilo(c); situa(c);
  }
  function estilo(c) {                                             // cómo se pinta: normal, a través del coche, o (coches) sólido, transparente o de líneas
    const g = c.grupo; if (c.lineas) { for (const l of c.lineas) l.parent.remove(l); c.lineas = null; }
    const modo = c.def.esCoche ? c.estilo : (c.rayosX ? "encima" : "solido");
    g.traverse((o) => {
      if (!o.isMesh) return; if (!o.userData.mat0) o.userData.mat0 = o.material;
      const m0 = o.userData.mat0; o.visible = modo !== "lineas";
      if (modo === "solido") { o.material = m0; o.renderOrder = 0; }
      else { const k = m0.uuid + modo; if (!mats.has(k)) { const m = m0.clone(); m.transparent = true; m.depthWrite = false; m.depthTest = false; m.opacity = modo === "cristal" ? 0.38 : 0.55; mats.set(k, m); } o.material = mats.get(k); o.renderOrder = 40; }
    });
    if (modo === "lineas") {
      const mallas = []; g.traverse((o) => { if (o.isMesh && (!c.def.esCoche || o.userData.silueta || o.geometry.type === "CylinderGeometry")) mallas.push(o); }); c.lineas = [];
      for (const o of mallas) {
        let geo; const si = o.userData.silueta;
        if (si) {                                                   // carrocería: su silueta a cada lado y unos travesaños que las unen
          const p = [], n = si.pts.length, cada = Math.max(1, Math.round(n / 9));
          for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = si.pts[i], b = si.pts[(i + 1) % n]; p.push(V3(a.x, a.y, s * si.w / 2), V3(b.x, b.y, s * si.w / 2)); }
          for (let i = 0; i < n; i += cada) p.push(V3(si.pts[i].x, si.pts[i].y, -si.w / 2), V3(si.pts[i].x, si.pts[i].y, si.w / 2));
          geo = new THREE.BufferGeometry().setFromPoints(p);
        } else geo = new THREE.EdgesGeometry(o.geometry, 24);
        const l = new THREE.LineSegments(geo, linea("#e9eef2", 0.07)); l.computeLineDistances(); l.position.copy(o.position); l.quaternion.copy(o.quaternion); l.scale.copy(o.scale); l.renderOrder = 45; l.userData.cosa = c; o.parent.add(l); c.lineas.push(l);
      }
    }
    if (g.userData.repuesto) g.userData.repuesto.visible = c.verRepuesto !== false;
    pide();
  }
  function situa(c) { c.grupo.position.set(c.x, c.y, c.z); c.grupo.rotation.y = c.giro; c.grupo.visible = !c.oculta; pide(); pintaPlano(); }
  function pon(id, donde) {
    const def = CATALOGO.find((d) => d.id === id); if (!def) return null;
    const c = { def, n: ++cuenta, opt: Object.assign({}, def.opt), x: 0, y: 0, z: 0, giro: 0, estilo: "solido", rayosX: false, oculta: false, etq: Object.assign(document.createElement("div"), { className: "refEtq" }) };
    etqs.appendChild(c.etq); cosas.push(c); construye(c);
    if (def.esCoche) { c.giro = 0; lleva(c, donde || "lado"); }
    else if (def.suelo) { c.x = 0; c.z = 0; c.giro = Math.PI / 2; situa(c); }                     // la plaza de aparcamiento va debajo del coche
    else {
      const k = cosas.filter((o) => !o.def.esCoche && !o.def.suelo).length - 1, lado = camara.position.z >= 0 ? 1 : -1, fondo = c.caja.max.z - c.caja.min.z, ancho = c.caja.max.x - c.caja.min.x;
      c.x = OBJ.largo > 2.5 ? OBJ.largo / 2 - 0.45 - (k % 6) * Math.max(0.75, OBJ.largo / 6) : 0.95 - (k % 4) * 0.7; c.z = lado * (OBJ.ancho / 2 + 0.45 + Math.max(fondo, ancho) / 2 + Math.floor(k / (OBJ.largo > 2.5 ? 6 : 4)) * 0.9);
      c.giro = def.forma === "persona" ? (lado > 0 ? 0 : Math.PI) : (["perro", "bici", "patinete"].includes(def.forma) ? 0 : (lado > 0 ? 0 : Math.PI)); situa(c);
    }
    elige(c); return c;
  }
  function quita(c) { raiz.remove(c.grupo); c.etq.remove(); cosas.splice(cosas.indexOf(c), 1); if (elegida === c) elegida = null; pide(); pintaPanel(); pintaPlano(); }
  function elige(c) { elegida = c; pintaPanel(); pintaPlano(); pide(); }
  // Sitios a los que llevar una cosa con un toque (tercera manera de colocar)
  const SITIOS = ESCOCHE ? [["lado", "Al lado"], ["otro", "Otro lado"], ["delante", "Delante"], ["detras", "Detrás"], ["capo", "Capó"], ["maletero", "Maletero"], ["techo", "Techo"]]
    : [["lado", "Al lado"], ["otro", "Otro lado"], ["delante", "A un extremo"], ["detras", "Al otro"], ["techo", "Encima"]];
  function lleva(c, sitio) {
    const f = OBJ.ficha || {}, ancho = c.caja.max.z - c.caja.min.z, largo = c.caja.max.x - c.caja.min.x, hol = c.def.esCoche ? 0.6 : 0.35, girado = Math.abs(Math.sin(c.giro)) > 0.7;
    const dz = (girado ? largo : ancho) / 2, dx = (girado ? ancho : largo) / 2; c.rayosX = false;
    if (sitio === "lado" || sitio === "otro") { const s = (sitio === "lado") === (camara.position.z >= 0) ? 1 : -1; c.x = c.def.esCoche ? OBJ.largo / 2 - largo / 2 : 0; c.z = s * (OBJ.ancho / 2 + hol + dz); c.y = 0; }
    else if (sitio === "delante") { c.x = OBJ.largo / 2 + hol + dx; c.z = 0; c.y = 0; }
    else if (sitio === "detras") { c.x = -OBJ.largo / 2 - hol - dx; c.z = 0; c.y = 0; }
    else if (sitio === "capo") { c.x = OBJ.largo / 2 - (f.volDel || OBJ.largo * 0.18) - 0.15; c.z = 0; c.y = f.altoCapo || OBJ.alto * 0.62; }
    else if (sitio === "maletero") {
      if (!c.tumbada && !c.def.esCoche && c.caja.max.y > (f.altoMaletero || 0.5)) { c.tumbada = true; construye(c); }           // de pie no cabe: se tumba
      c.x = -OBJ.largo / 2 + (f.fondoMaletero || 1) / 2 + 0.12; c.z = 0; c.y = f.sueloMaletero || OBJ.alto * 0.36; c.rayosX = true;
    }
    else if (sitio === "techo") { c.x = ESCOCHE ? -OBJ.largo * 0.06 : 0; c.z = 0; c.y = OBJ.alto; }
    else if (sitio === "encima") { c.x = 0; c.z = 0; c.y = 0; c.giro = 0; }                                      // coches: superpuesto al del visor
    estilo(c); situa(c); pintaPanel();
  }
  function alinea(c, como) {                                       // coches: alinear con el del visor
    const L = c.opt.largo, f = OBJ.ficha || {};
    if (como === "morro") c.x = OBJ.largo / 2 - L / 2; else if (como === "trasera") c.x = -OBJ.largo / 2 + L / 2; else if (como === "centro") c.x = 0;
    else if (como === "eje") c.x = (OBJ.largo / 2 - (f.volDel || OBJ.largo * 0.18)) - (L / 2 - c.opt.volDel);
    c.giro = 0; situa(c);
  }

  // ---------- Panel ----------
  const panel = Object.assign(document.createElement("div"), { id: "refPanel", hidden: true }); document.body.appendChild(panel);
  let cat = "personas", conPlano = true;
  const boton = Object.assign(document.createElement("button"), { type: "button", id: "refBoton", textContent: "Referencias" }); boton.setAttribute("aria-pressed", "false");
  const botonMed = Object.assign(document.createElement("button"), { type: "button", id: "refMedidas", textContent: "Medidas" }); botonMed.setAttribute("aria-pressed", "false");
  v.botones.append(boton, botonMed);
  boton.addEventListener("click", () => abre(panel.hidden));
  function abre(si) { panel.hidden = !si; boton.setAttribute("aria-pressed", String(si)); if (si) pintaPanel(); pide(); }
  const el = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props || {}); for (const h of hijos) if (h != null) e.append(h); return e; };
  const bt = (texto, hace, pulsado) => { const b = el("button", { type: "button", textContent: texto }); if (pulsado != null) b.setAttribute("aria-pressed", String(!!pulsado)); b.addEventListener("click", hace); return b; };
  function deslizador(min, max, paso, valor, alCambiar, texto) {
    const o = el("output", { textContent: texto(valor) }), r = el("input", { type: "range", min, max, step: paso, value: valor });
    r.addEventListener("input", () => { o.textContent = texto(+r.value); alCambiar(+r.value); }); return [r, o];
  }
  const lienzoPlano = el("canvas", { width: 600, height: 420 });
  function pintaPanel() {
    if (panel.hidden) return;
    const y0 = panel.scrollTop; panel.textContent = "";
    panel.append(el("div", { className: "cab" }, el("h2", { textContent: "Referencias de tamaño" }), Object.assign(bt("✕", () => abre(false)), { className: "cierra", ariaLabel: "Cerrar" })));
    const cats = el("div", { className: "cats" }); for (const [k, t] of CATS) cats.append(bt(t, () => { cat = k; pintaPanel(); }, cat === k)); panel.append(cats);
    const lista = el("div", { className: "lista" });
    for (const d of CATALOGO.filter((d) => d.cat === cat)) { const b = bt("", () => pon(d.id)); b.title = d.nota || ""; b.append(el("span", { textContent: d.nombre }), el("small", { textContent: d.medida })); lista.append(b); }
    panel.append(lista);
    const notaCat = { coches: "Los cinco coches que más circulan en España (CARFAX), en su generación más abundante y en la actual. Están hechos con las medidas de su ficha: silueta simplificada, no el modelo real.", medida: "Una caja con las medidas que pongas: para saber si un mueble o un bulto cabe.", ninos: "Estaturas medias por edad." }[cat];
    if (notaCat) panel.append(el("p", { className: "nota", textContent: notaCat }));
    if (cosas.length) {
      panel.append(el("h3", { textContent: "En escena" }));
      for (const c of cosas) panel.append(el("div", { className: "fila" }, Object.assign(bt(c.def.nombre + (cosas.filter((o) => o.def === c.def).length > 1 ? " " + c.n : ""), () => elige(c), elegida === c), { className: "nom" }),
        Object.assign(bt(c.oculta ? "○" : "●", () => { c.oculta = !c.oculta; situa(c); pintaPanel(); }), { className: "mini", title: "Mostrar u ocultar" }), Object.assign(bt("✕", () => quita(c)), { className: "mini", title: "Quitar" })));
      if (cosas.length > 1) panel.append(el("div", { className: "grupo" }, bt("Quitar todo", () => { while (cosas.length) quita(cosas[0]); })));
    }
    const c = elegida;
    if (c) {
      panel.append(el("h3", { textContent: c.def.nombre + " · " + medidaDe(c) }));
      if (c.def.ajustable) panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Estatura" }), ...deslizador(50, 210, 1, Math.round(c.opt.alto * 100), (x) => { c.opt.alto = x / 100; construye(c); etiquetaDe(c); }, (x) => x + " cm")));
      if (c.def.aMedida) {
        const g = el("div", { className: "grupo" }, el("span", { textContent: "Medidas (cm)" }));
        for (const [k, t] of [["ancho", "ancho"], ["fondo", "fondo"], ["alto", "alto"]]) { const i = el("input", { type: "number", min: 1, max: 600, value: Math.round(c.opt[k] * 100), title: t, ariaLabel: t }); i.addEventListener("change", () => { c.opt[k] = Math.min(6, Math.max(0.01, (+i.value || 1) / 100)); construye(c); pintaPanel(); }); g.append(i); }
        panel.append(g, el("p", { className: "nota", textContent: "ancho × fondo × alto. Volumen: " + num(c.opt.ancho * c.opt.fondo * c.opt.alto * 1000, 0) + " litros." }));
      }
      if (!c.def.suelo) { const g = el("div", { className: "grupo" }, el("span", { textContent: "Llevar a" })); for (const [k, t] of SITIOS) g.append(bt(t, () => lleva(c, k))); if (c.def.esCoche) g.append(bt("Superponer", () => lleva(c, "encima"))); panel.append(g); }
      if (c.def.esCoche) {
        const a = el("div", { className: "grupo" }, el("span", { textContent: "Alinear" })); for (const [k, t] of [["morro", "Morros"], ["trasera", "Traseras"], ["eje", "Eje delantero"], ["centro", "Centros"]]) a.append(bt(t, () => alinea(c, k))); panel.append(a);
        const s = el("div", { className: "grupo" }, el("span", { textContent: "Verlo" })); for (const [k, t] of [["solido", "Sólido"], ["cristal", "Transparente"], ["lineas", "Líneas"]]) s.append(bt(t, () => { c.estilo = k; estilo(c); pintaPanel(); }, c.estilo === k));
        if (c.grupo.userData.repuesto) s.append(bt("Rueda de repuesto", () => { c.verRepuesto = c.verRepuesto === false; estilo(c); pintaPanel(); }, c.verRepuesto !== false)); panel.append(s);
        const o = c.opt, dif = (a, b, mas, menos) => { const d = Math.round((a - b) * 100); return d === 0 ? "igual de " + mas.split(" ")[1] : Math.abs(d) + " cm " + (d > 0 ? mas : menos); };
        panel.append(el("p", { className: "nota", textContent: "Batalla " + num(o.batalla) + " m · maletero " + o.maletero + " litros" + (o.neumatico ? " · " + o.neumatico : "") + (o.anchoEspejos ? " · con retrovisores " + num(o.anchoEspejos) + " m" : "") + "." }));
        if (ESCOCHE) panel.append(el("p", { className: "nota", textContent: "Frente al " + OBJ.nombre.split(" (")[0] + ": " + dif(o.largo, OBJ.largo, "más largo", "más corto") + ", " + dif(o.ancho, OBJ.ancho, "más ancho", "más estrecho") + " y " + dif(o.alto, OBJ.alto, "más alto", "más bajo") + "." }));
        if (o.repuesto) panel.append(el("p", { className: "nota", textContent: "Rueda de repuesto: " + o.repuesto.texto }));
      } else if (!c.def.suelo) panel.append(el("div", { className: "grupo" }, bt("Tumbar", () => { c.tumbada = !c.tumbada; construye(c); pintaPanel(); }, !!c.tumbada), bt("Ver a través", () => { c.rayosX = !c.rayosX; estilo(c); pintaPanel(); }, c.rayosX)));
      const paso = OBJ.largo > 2.5 ? 0.1 : 0.05, mv = (dx, dz) => () => { c.x += dx; c.z += dz; situa(c); };
      panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Mover" }), bt("←", mv(-paso, 0)), bt("→", mv(paso, 0)), bt("↑", mv(0, -paso)), bt("↓", mv(0, paso)), bt("⟲", () => { c.giro += Math.PI / 12; situa(c); }), bt("⟳", () => { c.giro -= Math.PI / 12; situa(c); })));
      if (!c.def.suelo) panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Altura" }), ...deslizador(0, 250, 1, Math.round(c.y * 100), (x) => { c.y = x / 100; situa(c); }, (x) => x + " cm")));
      if (c.def.nota) panel.append(el("p", { className: "nota", textContent: c.def.nota }));
    }
    panel.append(el("h3", { textContent: "Plano (visto desde arriba)" }), el("div", { className: "grupo" }, bt(conPlano ? "Ocultar plano" : "Ver plano", () => { conPlano = !conPlano; pintaPanel(); })));
    if (conPlano) { panel.append(lienzoPlano); pintaPlano(); }
    panel.append(el("p", { className: "nota", textContent: "Tres maneras de colocar: arrastrar la figura en el 3D, arrastrarla en el plano, o los botones de sitio y las flechas." }));
    panel.scrollTop = y0;
  }
  function medidaDe(c) {
    const o = c.opt; if (c.def.forma === "persona") return num(o.alto) + " m";
    if (c.def.esCoche) return num(o.largo) + " × " + num(o.ancho) + " × " + num(o.alto) + " m";
    if (c.def.aMedida) return cm(o.ancho).replace(" cm", "") + " × " + cm(o.fondo).replace(" cm", "") + " × " + cm(o.alto);
    return c.def.medida;
  }
  function etiquetaDe(c) { c.etq.textContent = c.def.nombre + " · " + medidaDe(c); }

  // ---------- Plano: segunda manera de colocar ----------
  let planoEsc = 40, planoC = [0, 0];
  function pintaPlano() {
    if (panel.hidden || !conPlano) return;
    const g = lienzoPlano.getContext("2d"), W = lienzoPlano.width, Hh = lienzoPlano.height; g.clearRect(0, 0, W, Hh);
    let x0 = -OBJ.largo / 2 - 1, x1 = OBJ.largo / 2 + 1, z0 = -OBJ.ancho / 2 - 1, z1 = OBJ.ancho / 2 + 1;
    for (const c of cosas) { const r = radioDe(c); x0 = Math.min(x0, c.x - r - 0.3); x1 = Math.max(x1, c.x + r + 0.3); z0 = Math.min(z0, c.z - r - 0.3); z1 = Math.max(z1, c.z + r + 0.3); }
    if (!arrPlano) { planoEsc = Math.min(W / (x1 - x0), Hh / (z1 - z0)); planoC = [(x0 + x1) / 2, (z0 + z1) / 2]; }
    const px = (x) => W / 2 + (x - planoC[0]) * planoEsc, pz = (z) => Hh / 2 + (z - planoC[1]) * planoEsc, paso = OBJ.largo > 2.5 ? 1 : 0.5;
    g.strokeStyle = "rgba(214,222,228,0.12)"; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil((planoC[0] - W / 2 / planoEsc) / paso) * paso; px(x) < W; x += paso) { g.moveTo(px(x), 0); g.lineTo(px(x), Hh); }
    for (let z = Math.ceil((planoC[1] - Hh / 2 / planoEsc) / paso) * paso; pz(z) < Hh; z += paso) { g.moveTo(0, pz(z)); g.lineTo(W, pz(z)); } g.stroke();
    g.fillStyle = "rgba(154,167,177,0.8)"; g.font = "20px Barlow, sans-serif"; g.fillText("cuadro = " + (paso === 1 ? "1 m" : "50 cm"), 10, Hh - 10);
    g.fillStyle = "rgba(233,238,242,0.16)"; g.strokeStyle = "#e9eef2"; g.lineWidth = 2; const rr = Math.min(OBJ.ancho * 0.25, 0.25) * planoEsc;
    g.beginPath(); g.roundRect(px(-OBJ.largo / 2), pz(-OBJ.ancho / 2), OBJ.largo * planoEsc, OBJ.ancho * planoEsc, rr); g.fill(); g.stroke();
    if (ESCOCHE) { g.fillStyle = "#e9eef2"; g.beginPath(); g.moveTo(px(OBJ.largo / 2) - 6, pz(0) - 14); g.lineTo(px(OBJ.largo / 2) + 16, pz(0)); g.lineTo(px(OBJ.largo / 2) - 6, pz(0) + 14); g.fill(); }
    for (const c of cosas) {
      if (c.oculta) continue; const b = c.caja, sel = c === elegida;
      g.save(); g.translate(px(c.x), pz(c.z)); g.rotate(-c.giro); g.fillStyle = sel ? "rgba(255,178,36,0.35)" : "rgba(127,159,196,0.35)"; g.strokeStyle = sel ? "#ffb224" : "#9fb6d0"; g.lineWidth = sel ? 3 : 2;
      const w = (b.max.x - b.min.x) * planoEsc, d = (b.max.z - b.min.z) * planoEsc; g.beginPath();
      if (c.def.forma === "persona" || Math.abs(w - d) < 0.12 * Math.max(w, d) && !c.def.aMedida && !c.def.suelo) g.ellipse((b.max.x + b.min.x) / 2 * planoEsc, (b.max.z + b.min.z) / 2 * planoEsc, Math.max(w / 2, 5), Math.max(d / 2, 5), 0, 0, 7);
      else g.roundRect(b.min.x * planoEsc, b.min.z * planoEsc, w, d, Math.min(8, w / 4, d / 4));
      if (!c.def.suelo) g.fill(); g.stroke();
      if (c.def.esCoche || c.def.forma === "perro" || c.def.forma === "bici") { g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(b.max.x * planoEsc - 4, -8); g.lineTo(b.max.x * planoEsc + 10, 0); g.lineTo(b.max.x * planoEsc - 4, 8); g.fill(); }
      g.restore();
    }
  }
  const radioDe = (c) => Math.hypot(Math.max(Math.abs(c.caja.min.x), c.caja.max.x), Math.max(Math.abs(c.caja.min.z), c.caja.max.z));
  let arrPlano = null;
  const aPlano = (e) => { const r = lienzoPlano.getBoundingClientRect(), k = lienzoPlano.width / r.width; return [planoC[0] + ((e.clientX - r.left) * k - lienzoPlano.width / 2) / planoEsc, planoC[1] + ((e.clientY - r.top) * k - lienzoPlano.height / 2) / planoEsc]; };
  lienzoPlano.addEventListener("pointerdown", (e) => {
    const [x, z] = aPlano(e); let mejor = null, dm = Infinity;
    for (const c of cosas) { if (c.oculta) continue; const d = Math.hypot(c.x - x, c.z - z), r = Math.max(radioDe(c), 12 / planoEsc); if (d < r && d - (c === elegida ? 0.05 : 0) < dm && !(c.def.suelo && mejor)) { mejor = c; dm = d; } }
    if (!mejor) return; e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    arrPlano = { c: mejor, dx: mejor.x - x, dz: mejor.z - z }; if (elegida !== mejor) { elegida = mejor; }
  });
  lienzoPlano.addEventListener("pointermove", (e) => { if (!arrPlano) return; const [x, z] = aPlano(e); arrPlano.c.x = x + arrPlano.dx; arrPlano.c.z = z + arrPlano.dz; situa(arrPlano.c); });
  const sueltaPlano = () => { if (arrPlano) { arrPlano = null; pintaPanel(); } };
  lienzoPlano.addEventListener("pointerup", sueltaPlano); lienzoPlano.addEventListener("pointercancel", sueltaPlano);

  // ---------- Arrastrar en el 3D: primera manera de colocar ----------
  const rayo = new THREE.Raycaster(), ndc = new THREE.Vector2(), planoSuelo = new THREE.Plane(), pto = new THREE.Vector3(); let arr = null;
  function apunta(e) { const r = lienzo.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rayo.setFromCamera(ndc, camara); }
  function enSuelo(y) { planoSuelo.set(V3(0, 1, 0), -y * M); return rayo.ray.intersectPlane(planoSuelo, pto) ? pto.clone().divideScalar(M) : null; }
  lienzo.addEventListener("pointerdown", (e) => {
    if (!cosas.length || (v.libre && !v.libre())) return;
    apunta(e); const visibles = cosas.filter((c) => !c.oculta && !c.def.suelo).map((c) => c.grupo), toca = rayo.intersectObjects(visibles, true).find((t) => t.object.visible && t.object.userData.cosa);
    if (!toca) return;
    const c = toca.object.userData.cosa, p = enSuelo(c.y); if (!p) return;
    e.stopImmediatePropagation(); e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    arr = { c, dx: c.x - p.x, dz: c.z - p.z, id: e.pointerId, mandos: mandos.enabled, movido: false }; mandos.enabled = false; if (elegida !== c) elige(c);
  }, true);
  window.addEventListener("pointermove", (e) => {
    if (!arr || e.pointerId !== arr.id) return; apunta(e); const p = enSuelo(arr.c.y); if (!p) return;
    const lim = Math.max(OBJ.largo, 6) * 2.5; arr.c.x = Math.max(-lim, Math.min(lim, p.x + arr.dx)); arr.c.z = Math.max(-lim, Math.min(lim, p.z + arr.dz)); arr.movido = true; situa(arr.c);
  }, true);
  const suelta = (e) => { if (!arr || e.pointerId !== arr.id) return; mandos.enabled = arr.mandos; arr = null; pintaPanel(); };
  window.addEventListener("pointerup", suelta, true); window.addEventListener("pointercancel", suelta, true);

  // ---------- Modo medidas ----------
  const med = new THREE.Group(); med.visible = false; raiz.add(med); const cotas = [];
  const ficha = Object.assign(document.createElement("div"), { id: "refFicha", hidden: true }); document.body.appendChild(ficha); if (innerWidth < 700) ficha.classList.add("plegada");
  let conMedidas = false, conCuadro = true, cuadro = null;
  function cota(a, b, texto, raya) {                               // línea de medida entre dos puntos, con sus topes y su cifra
    const d = b.clone().sub(a).normalize(), up = Math.abs(d.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0), t = d.clone().cross(up).normalize().multiplyScalar(0.06), t2 = up.clone().multiplyScalar(0.06);
    const pts = [a, b, a.clone().add(t), a.clone().sub(t), b.clone().add(t), b.clone().sub(t), a.clone().add(t2), a.clone().sub(t2), b.clone().add(t2), b.clone().sub(t2)];
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), linea("#ffb224", raya)); if (raya) l.computeLineDistances(); l.renderOrder = 70; med.add(l);
    const e = Object.assign(document.createElement("div"), { className: "refEtq cota", textContent: texto }); etqs.appendChild(e); cotas.push({ e, p: a.clone().add(b).multiplyScalar(0.5) });
  }
  function montaMedidas() {
    const f = OBJ.ficha || {}, L = OBJ.largo, W = OBJ.ancho, H = OBJ.alto, s = L > 2.5 ? 1 : 0.35, y = 0.01, zL = W / 2 + 0.45 * s, xF = L / 2;
    cota(V3(-L / 2, y, zL), V3(L / 2, y, zL), "Largo " + mOcm(f.largo || L));
    cota(V3(xF + 0.4 * s, y, -W / 2), V3(xF + 0.4 * s, y, W / 2), "Ancho " + mOcm(f.ancho || W));
    cota(V3(-L / 2 - 0.3 * s, 0, zL - 0.2 * s), V3(-L / 2 - 0.3 * s, H, zL - 0.2 * s), "Alto " + mOcm(f.alto || H));
    if (f.batalla) {
      const xd = xF - f.volDel, xt = xd - f.batalla, z2 = W / 2 + 0.15;
      cota(V3(xt, y, z2), V3(xd, y, z2), "Batalla " + num(f.batalla) + " m"); cota(V3(xd, y, z2), V3(xF, y, z2), "Voladizo " + cm(f.volDel), 0.05); cota(V3(-L / 2, y, z2), V3(xt, y, z2), "Voladizo " + cm(L - f.volDel - f.batalla), 0.05);
      if (f.viaDel) cota(V3(xd, y, -f.viaDel / 2), V3(xd, y, f.viaDel / 2), "Vía del. " + num(f.viaDel) + " m", 0.05);
      if (f.viaTras) cota(V3(xt, y, -f.viaTras / 2), V3(xt, y, f.viaTras / 2), "Vía tras. " + num(f.viaTras) + " m", 0.05);
      if (f.anchoEspejos) cota(V3(xF - L * 0.36, H * 0.66, -f.anchoEspejos / 2), V3(xF - L * 0.36, H * 0.66, f.anchoEspejos / 2), "Con retrovisores " + num(f.anchoEspejos) + " m", 0.05);
    }
    // cuadrícula en el suelo: cada cuadro, 1 m (coche) o 10 cm (objetos pequeños)
    const paso = L > 2.5 ? 0.5 : 0.1, n = Math.ceil((Math.max(L, W) / 2 + (L > 2.5 ? 3 : 0.6)) / paso), pts = [], gr = [];
    for (let i = -n; i <= n; i++) { const d = (L > 2.5 ? i % 2 === 0 : i % 5 === 0) ? gr : pts; d.push(V3(i * paso, 0.003, -n * paso), V3(i * paso, 0.003, n * paso), V3(-n * paso, 0.003, i * paso), V3(n * paso, 0.003, i * paso)); }
    cuadro = new THREE.Group(); cuadro.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#aeb6bd", transparent: true, opacity: 0.22 })), new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gr), new THREE.LineBasicMaterial({ color: "#aeb6bd", transparent: true, opacity: 0.5 }))); med.add(cuadro);
    // ficha
    const filas = [["Largo", mOcm(f.largo || L)], ["Ancho", mOcm(f.ancho || W)], f.anchoEspejos && ["Ancho con retrovisores", num(f.anchoEspejos) + " m"], ["Alto", mOcm(f.alto || H)], f.batalla && ["Batalla (entre ejes)", num(f.batalla) + " m"],
      f.viaDel && ["Vía delantera / trasera", num(f.viaDel) + " / " + num(f.viaTras) + " m"], f.volDel && ["Voladizo delantero / trasero", cm(f.volDel).replace(" cm", "") + " / " + cm(L - f.volDel - f.batalla)], f.libre && ["Altura libre al suelo", cm(f.libre)],
      f.maletero && ["Maletero", f.maletero + " litros"], f.giro && ["Diámetro de giro (catálogo)", num(f.giro, 1) + " m"], f.giroMedido && ["Giro medido en prueba", f.giroMedido], f.ruedaDentro && ["Ruedas a tope", Math.round(f.ruedaDentro) + "° la de dentro, " + Math.round(f.ruedaFuera) + "° la de fuera"], f.volante && ["Volante, de tope a tope", num(f.volante, 1) + " vueltas"], f.frenada && ["Frenada de 100 a 0 km/h", f.frenada], f.rueda && ["Rueda (diámetro)", cm(f.rueda)], f.neumatico && ["Neumático", f.neumatico], ["Volumen que ocupa (caja)", num((f.largo || L) * (f.ancho || W) * (f.alto || H), L > 2.5 ? 1 : 2) + " m³"], ["Superficie en planta", num((f.largo || L) * (f.ancho || W), L > 2.5 ? 1 : 2) + " m²"]].filter(Boolean);
    const tb = el("table"); for (const [a, b] of filas) tb.append(el("tr", null, el("td", { textContent: a }), el("td", { textContent: b })));
    const ch = el("input", { type: "checkbox", checked: conCuadro }); ch.addEventListener("change", () => { conCuadro = ch.checked; cuadro.visible = conCuadro; pide(); });
    const pliega = bt(ficha.classList.contains("plegada") ? "▾" : "▴", () => { pliega.textContent = ficha.classList.toggle("plegada") ? "▾" : "▴"; }); pliega.title = "Plegar o desplegar la ficha";
    ficha.append(el("div", { className: "cab" }, el("h2", { textContent: OBJ.nombre }), pliega), tb, el("label", null, ch, "Cuadrícula en el suelo (" + (L > 2.5 ? "línea gruesa cada 1 m" : "cada 10 cm; gruesa cada 50 cm") + ")"));
    if (puedeManiobrar) { pintaBotonesMan(); ficha.append(el("p", { textContent: "Maniobras (el coche se mueve):" }), botonesMan); }
    if (f.repuesto) ficha.append(el("p", { textContent: "Rueda de repuesto: " + f.repuesto.texto }));
    if (f.nota) ficha.append(el("p", { textContent: f.nota }));
  }
  function medidas(si) {
    conMedidas = si; if (si && !cuadro) montaMedidas(); if (!si && (maniobra || man.children.length)) quitaManiobra(); med.visible = si; ficha.hidden = !si; botonMed.setAttribute("aria-pressed", String(si));
    pide();
  }
  botonMed.addEventListener("click", () => medidas(!conMedidas));

  // ---------- Maniobras (solo coche): círculo de giro y aparcar en línea ----------
  // El coche del visor se mueve de verdad (la página da "mueve"); la trayectoria sale de la batalla y del diámetro de giro de la ficha.
  const man = new THREE.Group(); raiz.add(man); const etqMan = []; let maniobra = null, alcanceMan = 0;
  const FM = OBJ.ficha || {}, puedeManiobrar = ESCOCHE && !!v.mueve && !!FM.giro && !!FM.batalla;
  const xtM = puedeManiobrar ? OBJ.largo / 2 - FM.volDel - FM.batalla : 0;                             // eje trasero, medido desde el centro del coche
  const RrM = puedeManiobrar ? Math.sqrt(Math.pow(FM.giro / 2, 2) - FM.batalla * FM.batalla) - FM.viaDel / 2 : 0;     // radio que describe el centro del eje trasero
  function poseEje(rx, rz, psi) { v.mueve(rx - xtM * Math.cos(psi), rz - xtM * Math.sin(psi), -psi); }           // coloca el coche a partir de su eje trasero y su rumbo
  function circulo(cx, cz, r, raya, color = "#ffb224") { const p = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; p.push(V3(cx + Math.cos(a) * r, 0.012, cz + Math.sin(a) * r)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), linea(color, raya)); l.computeLineDistances(); l.renderOrder = 65; man.add(l); }
  function rotulo(x, y, z, texto) { const e = Object.assign(document.createElement("div"), { className: "refEtq cota", textContent: texto }); etqs.appendChild(e); etqMan.push({ e, p: V3(x, y, z) }); }
  function quitaManiobra() {
    maniobra = null; alcanceMan = 0; if (puedeManiobrar) v.mueve(0, 0, 0); if (v.amplia) v.amplia(0);
    while (man.children.length) { const o = man.children[0]; man.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); }
    for (const q of etqMan) q.e.remove(); etqMan.length = 0; med.visible = conMedidas; pide(); pintaBotonesMan();
  }
  const suave = (u) => u * u * (3 - 2 * u);
  function haceManiobra(tipo) {
    quitaManiobra(); if (!puedeManiobrar) return;
    if (tipo === "giro") {
      const Rext = FM.giro / 2, dentro = FM.ruedaDentro || Math.atan(FM.batalla / (RrM - FM.viaDel / 2)) * 180 / Math.PI, fuera = FM.ruedaFuera || Math.atan(FM.batalla / (RrM + FM.viaDel / 2)) * 180 / Math.PI;   // si la ficha trae los ángulos de fábrica se usan esos
      circulo(xtM, RrM, Rext, 0.18); circulo(xtM, RrM, Math.max(0.2, RrM - OBJ.ancho / 2), 0.08, "#aeb6bd");
      if (FM.giroParedes) circulo(xtM, RrM, FM.giroParedes / 2, 0.05, "#aeb6bd");
      rotulo(xtM, 0.02, RrM + Rext, "Diámetro de giro " + num(FM.giro, 1) + " m"); rotulo(xtM, 0.02, RrM, "Ruedas a tope: " + Math.round(dentro) + "° la de dentro, " + Math.round(fuera) + "° la de fuera");
      alcanceMan = Math.hypot(xtM, RrM) + Rext; if (v.amplia) v.amplia(alcanceMan);             // deja mirar al centro de la maniobra, no solo al coche
      maniobra = { t0: performance.now(), dur: 14000, paso: (u) => { const a = suave(u) * Math.PI * 2; poseEje(xtM + RrM * Math.sin(a), RrM - RrM * Math.cos(a), a); } };
    } else {
      // Aparcar en línea, con el bordillo a la derecha: el coche sale del hueco y vuelve a entrar marcha atrás con dos giros a tope.
      const hueco = 0.75, del = COCHES.find((q) => q.id === "vw_golf"), tras = COCHES.find((q) => q.id === "seat_ibiza"), L = OBJ.largo, W = OBJ.ancho;
      const d = (W + del.ancho) / 2 + 0.5, alfa = Math.acos(1 - d / (2 * RrM)), Ln = 2 * RrM * Math.sin(alfa), zb = W / 2 + 0.3;
      const c1 = coche(del); c1.position.set(L / 2 + hueco + del.largo / 2, 0, (W - del.ancho) / 2); const c2 = coche(tras); c2.position.set(-L / 2 - hueco - tras.largo / 2, 0, (W - tras.ancho) / 2); man.add(c1, c2);
      const largoB = L + del.largo + tras.largo + 4; man.add(caja(largoB, 0.12, 0.3, "#8d949a", (del.largo - tras.largo) / 2, 0, zb + 0.15), caja(largoB, 0.11, 1.6, "#5d646a", (del.largo - tras.largo) / 2, 0, zb + 1.1));
      const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, fi = (u < 0.5 ? 2 * u : 2 - 2 * u) * alfa; pts.push(u < 0.5 ? V3(xtM + Ln - RrM * Math.sin(fi), 0.012, -d + RrM - RrM * Math.cos(fi)) : V3(xtM + RrM * Math.sin(fi), 0.012, -RrM + RrM * Math.cos(fi))); }
      const tr = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), linea("#ffb224", 0.12)); tr.computeLineDistances(); tr.renderOrder = 65; man.add(tr);
      rotulo(0, 0.02, zb + 0.9, "Hueco de " + num(L + 2 * hueco) + " m: el coche y " + cm(2 * hueco) + " más"); rotulo(xtM + Ln / 2, 0.02, -d - 0.5, "Marcha atrás: dos giros a tope de " + Math.round(alfa * 180 / Math.PI) + "°");
      alcanceMan = Math.hypot(L / 2 + hueco + del.largo, d + 1.5); if (v.amplia) v.amplia(alcanceMan);
      const entra = (u) => { const fi = (u < 0.5 ? 2 * u : 2 - 2 * u) * alfa; if (u < 0.5) poseEje(xtM + Ln - RrM * Math.sin(fi), -d + RrM - RrM * Math.cos(fi), -fi); else poseEje(xtM + RrM * Math.sin(fi), -RrM + RrM * Math.cos(fi), -fi); };
      maniobra = { t0: performance.now(), dur: 17000, paso: (u) => { if (u < 0.36) entra(1 - suave(u / 0.36)); else if (u < 0.46) entra(0); else entra(suave((u - 0.46) / 0.54)); } };     // sale, espera y vuelve a entrar
    }
    maniobra.tipo = tipo; med.visible = false; pintaBotonesMan();          // las cotas se esconden: están dibujadas donde el coche estaba parado (function late() { if (maniobra && maniobra.paso) { pide(3); requestAnimationFrame(late); } })();
  }
  function pasoManiobra() {
    if (!maniobra || !maniobra.paso) return; const u = Math.min(1, (performance.now() - maniobra.t0) / maniobra.dur); maniobra.paso(u);
    if (u >= 1) { maniobra.paso = null; v.mueve(0, 0, 0); }                                                // acaba donde empezó; el dibujo se queda hasta que se quite
  }
  const botonesMan = el("div", { className: "grupo" });
  function pintaBotonesMan() {
    botonesMan.textContent = ""; if (!puedeManiobrar) return;
    botonesMan.append(bt("Círculo de giro", () => (maniobra && maniobra.tipo === "giro" ? quitaManiobra() : haceManiobra("giro")), !!maniobra && maniobra.tipo === "giro"),
      bt("Aparcar en línea", () => (maniobra && maniobra.tipo === "linea" ? quitaManiobra() : haceManiobra("linea")), !!maniobra && maniobra.tipo === "linea"));
  }

  // ---------- En cada fotograma: poner las etiquetas en su sitio ----------
  const pp = new THREE.Vector3();
  const puestas = [];                                               // etiquetas ya colocadas en este fotograma: [x, y, medio ancho]
  function ponEtq(e, x, y, z, visible) {
    if (!visible) { e.hidden = true; return; }
    pp.set(x * M, y * M, z * M).project(camara); if (pp.z > 1 || Math.abs(pp.x) > 1.1 || Math.abs(pp.y) > 1.1) { e.hidden = true; return; }
    e.hidden = false; if (!e._w) e._w = e.offsetWidth;
    const sx = (pp.x + 1) / 2 * innerWidth, w = (e._w || 110) / 2 + 3; let sy = (1 - pp.y) / 2 * innerHeight, n = 0;
    while (n++ < 10 && puestas.some((q) => Math.abs(q[0] - sx) < q[2] + w && Math.abs(q[1] - sy) < 23)) sy += 23;                  // si pisaría a otra, baja un renglón
    puestas.push([sx, sy, w]); e.style.transform = "translate(-50%, -50%) translate(" + sx.toFixed(1) + "px, " + sy.toFixed(1) + "px)";
  }
  // Con referencias en escena, la cámara tiene que poder alejarse hasta verlas todas (el visor la frena a poco más que el objeto).
  let maxAntes = null;
  function alcanceCamara() {
    if (v.enZona && v.enZona()) { maxAntes = null; return; }
    if (!cosas.length && !alcanceMan) { if (maxAntes != null) { mandos.maxDistance = maxAntes; maxAntes = null; } return; }
    let a = alcanceMan; for (const c of cosas) a = Math.max(a, Math.hypot(c.x, c.z) + radioDe(c));
    const medio = camara.fov * Math.PI / 360, mh = Math.min(medio, Math.atan(Math.tan(medio) * camara.aspect));
    if (maxAntes == null || mandos.maxDistance < maxAntes) maxAntes = mandos.maxDistance;
    mandos.maxDistance = Math.max(maxAntes, Math.min((a * 1.25 * M) / Math.tan(mh), Math.max(OBJ.largo, 4) * M * 6));
  }
  function coloca() {
    pasoManiobra(); alcanceCamara(); puestas.length = 0;
    for (const c of cosas) { const ver = !c.oculta && (c === elegida || conMedidas) && !c.def.suelo; if (ver) { const tx = c.def.nombre + " · " + medidaDe(c); if (c.etq.textContent !== tx) { c.etq.textContent = tx; c.etq._w = 0; } } c.etq.classList.toggle("elegida", c === elegida); ponEtq(c.etq, c.x, c.y + c.caja.max.y + (OBJ.largo > 2.5 ? 0.14 : 0.07), c.z, ver); }
    const cotasVistas = conMedidas && !maniobra; for (const c of cotas) { if (cotasVistas) ponEtq(c.e, c.p.x, c.p.y, c.p.z, true); else c.e.hidden = true; }
    for (const c of etqMan) ponEtq(c.e, c.p.x, c.p.y, c.p.z, true);
  }
  if (new URLSearchParams(location.search).has("medidas")) medidas(true);
  const pre = new URLSearchParams(location.search).get("ref");     // ?ref=hombre,mujer,maleta_cabina pone esas referencias al cargar
  if (pre != null) { abre(true); for (const id of pre.split(",")) if (id) pon(id); }
  return { coloca, pon, quita, lleva, alinea, elige, abre, medidas, maniobra: haceManiobra, quitaManiobra, maniobrando: () => !!(maniobra && maniobra.paso), cosas, CATALOGO, FUENTES, estilo, situa, construye, raiz };
}
