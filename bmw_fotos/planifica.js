// Planificador de maniobras de aparcamiento (modelo de bicicleta, con marcha atrás).
// Hybrid A* + curvas de Reeds-Shepp. Sin dependencias; vale en Node 18+ y en un Web Worker (de tipo módulo).
// Unidades: metros y radianes. La pose del coche es la del centro del eje trasero.
//
// Cómo trabaja, en corto:
//  - Se busca desde el extremo más encajonado (casi siempre la plaza) hacia el otro y luego se da la vuelta
//    al camino: así el final queda clavado y el árbol es denso justo donde hay que afinar.
//  - Rejilla gruesa (0,25 m, 5°, pasos de 0,4 m) en campo abierto y fina (la mitad) cerca de obstáculos;
//    cada paso que choca a medias deja un nodo "hasta el tope". Si no hay salida, se repite afinando ×2 y ×4.
//  - Cada pocos nodos se prueban las curvas de Reeds-Shepp (y de Dubins) hasta el destino, de barata a cara.
//  - Primera pasada con heurística rápida; segunda, con cota inferior de verdad, solo para mejorar lo hallado.
//  - Al final, atajos de Reeds-Shepp entre puntos del camino y fusión de tramos.
//  - Si la ruta trae una ristra de vaivenes cortos (hueco muy justo), "pasada de topes": se repite la búsqueda
//    alargando cada arco hasta el punto exacto donde deja de estar libre, que es como se maniobra de verdad en un
//    hueco justo (de tope a tope). Solo se queda con lo que sale si tiene menos maniobras o tarda menos.
//
// Además de lo pedido, el resultado trae: coste, meta (eje trasero alcanzado), exacto, agotada, inverso y
// margenUsado, atrasSeguido, adelante y atras (metros). Parámetros opcionales de ajuste: atrasMax y pesoAtrasLargo (tope
// blando a la marcha atrás seguida), pacienciaMs, celda, nRumbos, paso, umbralFino, modo
// ("directo" | "inverso"), unNivel, unaPasada, soloExacto, topes (false quita la pasada de topes), velAdelante, velAtras
// y segCambio (ritmo con el que se estima lo que tarda una ruta: 2 m/s, 1 m/s y 3 s por cambio de marcha).
// Si la pasada de topes ha cambiado la ruta, el resultado trae vaivenes: { antes, despues } (maniobras).

const PI = Math.PI, DOSPI = 2 * PI, MEDIOPI = PI / 2;
const ahora = (typeof performance !== "undefined" && performance.now) ? () => performance.now() : () => Date.now();

// ángulo a (-π, π]
function normAng(a) {
  a = a % DOSPI;
  if (a > PI) a -= DOSPI; else if (a <= -PI) a += DOSPI;
  return a;
}

// ====================================================================================
// Reeds-Shepp: las 48 palabras (familias CSC, C|C|C, CC|CC, CCSC, CCSCC), radio unidad.
// Fórmulas 8.1 a 8.11 del artículo, con simetrías de inversión de tiempo, reflexión y
// recorrido al revés. Tramos con signo: + adelante, - atrás.
// Además, las curvas de Dubins (sin cambiar de marcha, con arcos de hasta una vuelta), que
// Reeds-Shepp no trae enteras porque no son las más cortas, pero sí las de menos maniobras.
// ====================================================================================
const RS_TIPOS = ["LRL", "RLR", "LRLR", "RLRL", "LRSL", "RLSR", "LSRL", "RSLR", "LRSR", "RLSL",
  "RSRL", "LSLR", "LSR", "RSL", "LSL", "RSR", "LRSLR", "RLSRL"];
const CERO = 1e-10;
let rT = 0, rU = 0, rV = 0;          // salida de las fórmulas base
let rsLista = null, rsMin = Infinity; // modo colecta (lista) o modo mínimo (null)
let rsX = 0, rsY = 0, rsPhi = 0;      // destino, para verificar cada candidato
let rsFallos = 0;                     // candidatos que no cierran (debe quedarse en 0)
let rsWp = 1, rsWn = 1, rsWc = 0, rsG0 = 0;   // modo mínimo: peso adelante, atrás, por cambio, y marcha previa
let rsAc = 0, rsG = 0;

function mod2pi(x) {
  let v = x % DOSPI;
  if (v < -PI) v += DOSPI; else if (v > PI) v -= DOSPI;
  return v;
}

// 8.1
function LpSpLp(x, y, phi, sp, cp) {
  const a = x - sp, b = y - 1 + cp;
  rU = Math.sqrt(a * a + b * b); rT = Math.atan2(b, a);
  if (rT >= -CERO) { rV = mod2pi(phi - rT); if (rV >= -CERO) return true; }
  return false;
}
// 8.2
function LpSpRp(x, y, phi, sp, cp) {
  const a = x + sp, b = y - 1 - cp, u1 = a * a + b * b;
  if (u1 >= 4) {
    rU = Math.sqrt(u1 - 4);
    rT = mod2pi(Math.atan2(b, a) + Math.atan2(2, rU));
    rV = mod2pi(rT - phi);
    return rT >= -CERO && rV >= -CERO;
  }
  return false;
}
// 8.3 / 8.4
function LpRmL(x, y, phi, sp, cp) {
  const xi = x - sp, eta = y - 1 + cp, u1 = Math.sqrt(xi * xi + eta * eta);
  if (u1 <= 4) {
    rU = -2 * Math.asin(0.25 * u1);
    rT = mod2pi(Math.atan2(eta, xi) + 0.5 * rU + PI);
    rV = mod2pi(phi - rT + rU);
    return rT >= -CERO && rU <= CERO;
  }
  return false;
}
function tauOmega(u, v, xi, eta, phi) {
  const delta = mod2pi(u - v), A = Math.sin(u) - Math.sin(delta), B = Math.cos(u) - Math.cos(delta) - 1;
  rT = mod2pi(Math.atan2(eta * A - xi * B, xi * A + eta * B));
  rV = mod2pi(rT - u + v - phi);
}
// 8.7
function LpRupLumRm(x, y, phi, sp, cp) {
  const xi = x + sp, eta = y - 1 - cp, rho = 0.25 * (2 + Math.sqrt(xi * xi + eta * eta));
  if (rho <= 1) {
    rU = Math.acos(rho);
    tauOmega(rU, -rU, xi, eta, phi);
    return rT >= -CERO && rV <= CERO;
  }
  return false;
}
// 8.8
function LpRumLumRp(x, y, phi, sp, cp) {
  const xi = x + sp, eta = y - 1 - cp, rho = (20 - xi * xi - eta * eta) / 16;
  if (rho >= 0 && rho <= 1) {
    rU = -Math.acos(rho);
    if (rU >= -MEDIOPI) {
      tauOmega(rU, rU, xi, eta, phi);
      return rT >= -CERO && rV >= -CERO;
    }
  }
  return false;
}
// 8.9
function LpRmSmLm(x, y, phi, sp, cp) {
  const xi = x - sp, eta = y - 1 + cp, rho = Math.sqrt(xi * xi + eta * eta);
  if (rho >= 2) {
    const r = Math.sqrt(rho * rho - 4);
    rU = 2 - r;
    rT = mod2pi(Math.atan2(eta, xi) + Math.atan2(r, -2));
    rV = mod2pi(phi - MEDIOPI - rT);
    return rT >= -CERO && rU <= CERO && rV <= CERO;
  }
  return false;
}
// 8.10
function LpRmSmRm(x, y, phi, sp, cp) {
  const xi = x + sp, eta = y - 1 - cp, rho = Math.sqrt(xi * xi + eta * eta);
  if (rho >= 2) {
    rT = Math.atan2(xi, -eta);
    rU = 2 - rho;
    rV = mod2pi(rT + MEDIOPI - phi);
    return rT >= -CERO && rU <= CERO && rV <= CERO;
  }
  return false;
}
// 8.11
function LpRmSLmRp(x, y, phi, sp, cp) {
  const xi = x + sp, eta = y - 1 - cp, rho = Math.sqrt(xi * xi + eta * eta);
  if (rho >= 2) {
    rU = 4 - Math.sqrt(rho * rho - 4);
    if (rU <= CERO) {
      rT = mod2pi(Math.atan2((4 - rU) * xi - 2 * eta, -2 * xi + (rU - 4) * eta));
      rV = mod2pi(rT - phi);
      return rT >= -CERO && rV >= -CERO;
    }
  }
  return false;
}
// ---- Dubins (todo hacia delante, arcos de 0 a 2π): L+S+L+, L+S+R+ y L+R+L+ ----
// ángulo a [0, 2π), con un pelo de tolerancia para no dar una vuelta entera de más
function m2(a) {
  a -= DOSPI * Math.floor(a / DOSPI);
  return a > DOSPI - 1e-9 ? 0 : a;
}
function dubLSL(x, y, phi, sp, cp) {
  const dx = x - sp, dy = y + cp - 1, th = Math.atan2(dy, dx);
  rT = m2(th); rU = Math.sqrt(dx * dx + dy * dy); rV = m2(phi - th);
  return true;
}
function dubLSR(x, y, phi, sp, cp) {
  const dx = x + sp, dy = y - cp - 1, D2 = dx * dx + dy * dy;
  if (D2 < 4) return false;
  rU = Math.sqrt(D2 - 4);
  const th = Math.atan2(dy, dx) + Math.atan2(2, rU);
  rT = m2(th); rV = m2(th - phi);
  return true;
}
// lado = ±1 elige cuál de los dos círculos intermedios
function dubLRL(x, y, phi, sp, cp, lado) {
  const dx = x - sp, dy = y + cp - 1, D = Math.sqrt(dx * dx + dy * dy);
  if (D > 4 || D < 1e-9) return false;
  const al = Math.atan2(dy, dx) + lado * Math.acos(D / 4);
  const psi = Math.atan2(dy - 2 * Math.sin(al), dx - 2 * Math.cos(al));
  rT = m2(al + MEDIOPI); rU = m2(rT - psi + MEDIOPI); rV = m2(phi - psi + MEDIOPI);
  return true;
}
// largo del Dubins más corto (solo hacia delante) hasta (x, y, phi), radio 1. Marcha atrás: dubMin(-x, y, -phi)
function dubMin(x, y, phi) {
  const sp = Math.sin(phi), cp = Math.cos(phi);
  let L = Infinity, l;
  dubLSL(x, y, phi, sp, cp); l = rT + rU + rV; if (l < L) L = l;
  dubLSL(x, -y, -phi, -sp, cp); l = rT + rU + rV; if (l < L) L = l;
  if (dubLSR(x, y, phi, sp, cp)) { l = rT + rU + rV; if (l < L) L = l; }
  if (dubLSR(x, -y, -phi, -sp, cp)) { l = rT + rU + rV; if (l < L) L = l; }
  for (let lado = -1; lado <= 1; lado += 2) {
    if (dubLRL(x, y, phi, sp, cp, lado)) { l = rT + rU + rV; if (l < L) L = l; }
    if (dubLRL(x, -y, -phi, -sp, cp, lado)) { l = rT + rU + rV; if (l < L) L = l; }
  }
  return L;
}

function rsSuma(v) {
  if (v > 1e-9) { rsAc += v * rsWp; if (rsG < 0) rsAc += rsWc; rsG = 1; }
  else if (v < -1e-9) { rsAc -= v * rsWn; if (rsG > 0) rsAc += rsWc; rsG = -1; }
}
// apunta un candidato: en modo mínimo solo su coste; en modo colecta lo verifica integrando
function rsPon(tipo, a, b, c, d, e) {
  if (rsLista === null) {
    rsAc = 0; rsG = rsG0;
    rsSuma(a); rsSuma(b); rsSuma(c); rsSuma(d); rsSuma(e);
    if (rsAc < rsMin) rsMin = rsAc;
    return;
  }
  const pal = RS_TIPOS[tipo], n = pal.length, l = [a, b, c, d, e];
  l.length = n;
  let x = 0, y = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    const v = l[i], ch = pal.charCodeAt(i);
    if (ch === 76) { x += Math.sin(ph + v) - Math.sin(ph); y += -Math.cos(ph + v) + Math.cos(ph); ph += v; }
    else if (ch === 82) { x += -Math.sin(ph - v) + Math.sin(ph); y += Math.cos(ph - v) - Math.cos(ph); ph -= v; }
    else { x += v * Math.cos(ph); y += v * Math.sin(ph); }
  }
  if (Math.abs(x - rsX) > 1e-6 || Math.abs(y - rsY) > 1e-6 || Math.abs(mod2pi(ph - rsPhi)) > 1e-6) { rsFallos++; return; }
  rsLista.push({ tipo, l, largo: Math.abs(a) + Math.abs(b) + Math.abs(c) + Math.abs(d) + Math.abs(e) });
}

function rsEnum(x, y, phi, conDubins) {
  const sp = Math.sin(phi), cp = Math.cos(phi), H = MEDIOPI;
  // CSC
  if (LpSpLp(x, y, phi, sp, cp)) rsPon(14, rT, rU, rV, 0, 0);
  if (LpSpLp(-x, y, -phi, -sp, cp)) rsPon(14, -rT, -rU, -rV, 0, 0);
  if (LpSpLp(x, -y, -phi, -sp, cp)) rsPon(15, rT, rU, rV, 0, 0);
  if (LpSpLp(-x, -y, phi, sp, cp)) rsPon(15, -rT, -rU, -rV, 0, 0);
  if (LpSpRp(x, y, phi, sp, cp)) rsPon(12, rT, rU, rV, 0, 0);
  if (LpSpRp(-x, y, -phi, -sp, cp)) rsPon(12, -rT, -rU, -rV, 0, 0);
  if (LpSpRp(x, -y, -phi, -sp, cp)) rsPon(13, rT, rU, rV, 0, 0);
  if (LpSpRp(-x, -y, phi, sp, cp)) rsPon(13, -rT, -rU, -rV, 0, 0);
  // C|C|C
  if (LpRmL(x, y, phi, sp, cp)) rsPon(0, rT, rU, rV, 0, 0);
  if (LpRmL(-x, y, -phi, -sp, cp)) rsPon(0, -rT, -rU, -rV, 0, 0);
  if (LpRmL(x, -y, -phi, -sp, cp)) rsPon(1, rT, rU, rV, 0, 0);
  if (LpRmL(-x, -y, phi, sp, cp)) rsPon(1, -rT, -rU, -rV, 0, 0);
  const xb = x * cp + y * sp, yb = x * sp - y * cp;   // recorrido al revés
  if (LpRmL(xb, yb, phi, sp, cp)) rsPon(0, rV, rU, rT, 0, 0);
  if (LpRmL(-xb, yb, -phi, -sp, cp)) rsPon(0, -rV, -rU, -rT, 0, 0);
  if (LpRmL(xb, -yb, -phi, -sp, cp)) rsPon(1, rV, rU, rT, 0, 0);
  if (LpRmL(-xb, -yb, phi, sp, cp)) rsPon(1, -rV, -rU, -rT, 0, 0);
  // CC|CC
  if (LpRupLumRm(x, y, phi, sp, cp)) rsPon(2, rT, rU, -rU, rV, 0);
  if (LpRupLumRm(-x, y, -phi, -sp, cp)) rsPon(2, -rT, -rU, rU, -rV, 0);
  if (LpRupLumRm(x, -y, -phi, -sp, cp)) rsPon(3, rT, rU, -rU, rV, 0);
  if (LpRupLumRm(-x, -y, phi, sp, cp)) rsPon(3, -rT, -rU, rU, -rV, 0);
  if (LpRumLumRp(x, y, phi, sp, cp)) rsPon(2, rT, rU, rU, rV, 0);
  if (LpRumLumRp(-x, y, -phi, -sp, cp)) rsPon(2, -rT, -rU, -rU, -rV, 0);
  if (LpRumLumRp(x, -y, -phi, -sp, cp)) rsPon(3, rT, rU, rU, rV, 0);
  if (LpRumLumRp(-x, -y, phi, sp, cp)) rsPon(3, -rT, -rU, -rU, -rV, 0);
  // CCSC
  if (LpRmSmLm(x, y, phi, sp, cp)) rsPon(4, rT, -H, rU, rV, 0);
  if (LpRmSmLm(-x, y, -phi, -sp, cp)) rsPon(4, -rT, H, -rU, -rV, 0);
  if (LpRmSmLm(x, -y, -phi, -sp, cp)) rsPon(5, rT, -H, rU, rV, 0);
  if (LpRmSmLm(-x, -y, phi, sp, cp)) rsPon(5, -rT, H, -rU, -rV, 0);
  if (LpRmSmRm(x, y, phi, sp, cp)) rsPon(8, rT, -H, rU, rV, 0);
  if (LpRmSmRm(-x, y, -phi, -sp, cp)) rsPon(8, -rT, H, -rU, -rV, 0);
  if (LpRmSmRm(x, -y, -phi, -sp, cp)) rsPon(9, rT, -H, rU, rV, 0);
  if (LpRmSmRm(-x, -y, phi, sp, cp)) rsPon(9, -rT, H, -rU, -rV, 0);
  if (LpRmSmLm(xb, yb, phi, sp, cp)) rsPon(6, rV, rU, -H, rT, 0);
  if (LpRmSmLm(-xb, yb, -phi, -sp, cp)) rsPon(6, -rV, -rU, H, -rT, 0);
  if (LpRmSmLm(xb, -yb, -phi, -sp, cp)) rsPon(7, rV, rU, -H, rT, 0);
  if (LpRmSmLm(-xb, -yb, phi, sp, cp)) rsPon(7, -rV, -rU, H, -rT, 0);
  if (LpRmSmRm(xb, yb, phi, sp, cp)) rsPon(10, rV, rU, -H, rT, 0);
  if (LpRmSmRm(-xb, yb, -phi, -sp, cp)) rsPon(10, -rV, -rU, H, -rT, 0);
  if (LpRmSmRm(xb, -yb, -phi, -sp, cp)) rsPon(11, rV, rU, -H, rT, 0);
  if (LpRmSmRm(-xb, -yb, phi, sp, cp)) rsPon(11, -rV, -rU, H, -rT, 0);
  // CCSCC
  if (LpRmSLmRp(x, y, phi, sp, cp)) rsPon(16, rT, -H, rU, -H, rV);
  if (LpRmSLmRp(-x, y, -phi, -sp, cp)) rsPon(16, -rT, H, -rU, H, -rV);
  if (LpRmSLmRp(x, -y, -phi, -sp, cp)) rsPon(17, rT, -H, rU, -H, rV);
  if (LpRmSLmRp(-x, -y, phi, sp, cp)) rsPon(17, -rT, H, -rU, H, -rV);
  // Dubins: caminos sin cambiar de marcha (todo adelante o todo atrás), con arcos de hasta una vuelta
  if (conDubins) {
    if (dubLSL(x, y, phi, sp, cp)) rsPon(14, rT, rU, rV, 0, 0);
    if (dubLSL(-x, y, -phi, -sp, cp)) rsPon(14, -rT, -rU, -rV, 0, 0);
    if (dubLSL(x, -y, -phi, -sp, cp)) rsPon(15, rT, rU, rV, 0, 0);
    if (dubLSL(-x, -y, phi, sp, cp)) rsPon(15, -rT, -rU, -rV, 0, 0);
    if (dubLSR(x, y, phi, sp, cp)) rsPon(12, rT, rU, rV, 0, 0);
    if (dubLSR(-x, y, -phi, -sp, cp)) rsPon(12, -rT, -rU, -rV, 0, 0);
    if (dubLSR(x, -y, -phi, -sp, cp)) rsPon(13, rT, rU, rV, 0, 0);
    if (dubLSR(-x, -y, phi, sp, cp)) rsPon(13, -rT, -rU, -rV, 0, 0);
    for (let lado = -1; lado <= 1; lado += 2) {
      if (dubLRL(x, y, phi, sp, cp, lado)) rsPon(0, rT, rU, rV, 0, 0);
      if (dubLRL(-x, y, -phi, -sp, cp, lado)) rsPon(0, -rT, -rU, -rV, 0, 0);
      if (dubLRL(x, -y, -phi, -sp, cp, lado)) rsPon(1, rT, rU, rV, 0, 0);
      if (dubLRL(-x, -y, phi, sp, cp, lado)) rsPon(1, -rT, -rU, -rV, 0, 0);
    }
  }
}

// largo del camino de Reeds-Shepp más corto hasta (x, y, phi) desde (0,0,0), radio 1
function rsLargoMin(x, y, phi) {
  rsLista = null; rsMin = Infinity; rsWp = 1; rsWn = 1; rsWc = 0; rsG0 = 0;
  rsEnum(x, y, normAng(phi), false);
  return rsMin;
}
// coste mínimo entre los candidatos, con pesos por marcha y por cambio de marcha
function rsCosteMin(x, y, phi, wp, wn, wc, g0) {
  rsLista = null; rsMin = Infinity; rsWp = wp; rsWn = wn; rsWc = wc; rsG0 = g0;
  rsEnum(x, y, normAng(phi), wc > 0);
  return rsMin;
}
// todos los candidatos válidos: [{ tipo, l: [largos con signo], largo }]
function rsTodos(x, y, phi, conDubins) {
  phi = normAng(phi);
  rsLista = []; rsX = x; rsY = y; rsPhi = phi;
  rsEnum(x, y, phi, conDubins !== false);
  const r = rsLista; rsLista = null;
  return r;
}
// para las pruebas
export const _rs = { largoMin: rsLargoMin, costeMin: rsCosteMin, dubMin, todos: rsTodos, tipos: RS_TIPOS, fallos: () => rsFallos };

// ====================================================================================
// Tramos (arcos y rectas)
// ====================================================================================
let eX = 0, eY = 0, eTh = 0;   // salida de avanza()
function avanza(x, y, th, marcha, curv, largo) {
  const s = marcha * largo;
  if (Math.abs(curv) < 1e-9) { eX = x + s * Math.cos(th); eY = y + s * Math.sin(th); eTh = th; }
  else {
    const t2 = th + s * curv;
    eX = x + (Math.sin(t2) - Math.sin(th)) / curv;
    eY = y - (Math.cos(t2) - Math.cos(th)) / curv;
    eTh = t2;
  }
}
// une tramos contiguos de igual marcha y curvatura y quita los vacíos
function fusiona(tr) {
  const out = [];
  for (const t of tr) {
    if (!(t.largo > 1e-7)) continue;
    const u = out[out.length - 1];
    if (u && u.marcha === t.marcha && Math.abs(u.curv - t.curv) < 1e-9) u.largo += t.largo;
    else out.push({ marcha: t.marcha, curv: t.curv, largo: t.largo });
  }
  return out;
}
function muestrea(tramos, ini, cada) {
  const pts = [];
  let x = ini.x, y = ini.y, th = ini.th;
  if (!tramos.length) { pts.push({ x, y, th: normAng(th), marcha: 1, curv: 0 }); return pts; }
  // cada punto lleva la marcha y la curvatura del tramo con el que se llega a él
  pts.push({ x, y, th: normAng(th), marcha: tramos[0].marcha, curv: tramos[0].curv });
  for (const t of tramos) {
    const n = Math.max(1, Math.ceil(t.largo / cada - 1e-9));
    for (let j = 1; j <= n; j++) {
      avanza(x, y, th, t.marcha, t.curv, t.largo * j / n);
      pts.push({ x: eX, y: eY, th: normAng(eTh), marcha: t.marcha, curv: t.curv });
    }
    avanza(x, y, th, t.marcha, t.curv, t.largo); x = eX; y = eY; th = eTh;
  }
  return pts;
}

// montículo binario mínimo (clave, id)
class Monticulo {
  constructor(cap) { this.k = new Float64Array(cap); this.v = new Int32Array(cap); this.n = 0; this.ult = 0; }
  push(k, v) {
    if (this.n === this.k.length) {
      const k2 = new Float64Array(this.n * 2), v2 = new Int32Array(this.n * 2);
      k2.set(this.k); v2.set(this.v); this.k = k2; this.v = v2;
    }
    const K = this.k, V = this.v;
    let i = this.n++;
    while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; }
    K[i] = k; V[i] = v;
  }
  pop() {
    const K = this.k, V = this.v, top = V[0];
    this.ult = K[0];
    const n = --this.n;
    if (n > 0) {
      const k = K[n], v = V[n];
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && K[c + 1] < K[c]) c++;
        if (K[c] >= k) break;
        K[i] = K[c]; V[i] = V[c]; i = c;
      }
      K[i] = k; V[i] = v;
    }
    return top;
  }
}

// rejilla 3D (x, y, rumbo) con varias capas, guardada por páginas de 16 × 16 celdas que se crean al tocarlas
class Paginada {
  constructor(nx, ny, nth, capas, pres, relleno) {
    this.nth = nth; this.capas = capas; this.px = (nx + 15) >> 4;
    this.tam = 256 * nth * capas;
    this.tabla = new Int32Array(this.px * ((ny + 15) >> 4));
    this.pags = []; this.pres = pres; this.relleno = relleno;
    this.arr = null; this.off = 0; this.hueco = 0;
  }
  // deja la casilla en arr[off]; false si se acabó el presupuesto de memoria
  casilla(ix, iy, it, capa) {
    const pi = (iy >> 4) * this.px + (ix >> 4);
    let h = this.tabla[pi];
    if (h === 0) {
      if (this.pres.quedan < this.tam) return false;
      this.pres.quedan -= this.tam;
      this.pags.push(new Float32Array(this.tam).fill(this.relleno));
      h = this.tabla[pi] = this.pags.length;
    }
    this.hueco = h - 1; this.arr = this.pags[h - 1];
    this.off = ((it * 16 + (iy & 15)) * 16 + (ix & 15)) * this.capas + capa;
    return true;
  }
}

// ====================================================================================
// planifica
// ====================================================================================
export function planifica(p) {
  const t0 = ahora();
  const co = p.coche;
  const ancho = +co.ancho, batalla = +co.batalla, volDel = +co.volDel, volTras = +co.volTras, R = +co.radioMin;
  if (!(ancho > 0 && batalla > 0 && R > 0 && volDel >= 0 && volTras >= 0)) throw new Error("planifica: datos del coche no válidos");
  const hw = ancho / 2, hl = (batalla + volDel + volTras) / 2, cOff = (batalla + volDel - volTras) / 2;
  const Rb = Math.hypot(hl, hw);
  const kMax = 1 / R;
  const margenPedido = p.margen ?? 0.10;
  const tolPos = p.tolPos ?? 0.10, tolAng = p.tolAng ?? 0.05;
  const wR = p.pesoMarchaAtras ?? 1.3, wC = p.pesoCambio ?? 6;
  // Marcha atrás seguida: hasta atrasMax metros pesa wR por metro; lo que pase de ahí, pesoAtrasLargo (nadie recorre
  // medio aparcamiento marcha atrás: los tramos largos se hacen hacia delante). Sin atrasMax no hay tope.
  const aMax = p.atrasMax ?? Infinity, wL = Math.max(wR, p.pesoAtrasLargo ?? wR), hayTope = aMax < Infinity && wL > wR, wExtra = wL - wR;
  const extraAtras = (antes, largo) => { const a = antes + largo; return wExtra * ((a > aMax ? a - aMax : 0) - (antes > aMax ? antes - aMax : 0)); };
  const atrasSeguido = (tr) => { let m = 0, run = 0; for (const t of tr) { if (t.marcha < 0) { run += t.largo; if (run > m) m = run; } else run = 0; } return m; };
  const tiempoMs = p.tiempoMs ?? 4000;
  const pacienciaMs = p.pacienciaMs ?? Math.max(250, 0.2 * tiempoMs);  // sin mejorar tanto tiempo: se da por bueno
  const SESGO = 0.5;       // penaliza acabar "dentro de tolerancia" frente a acabar exacto
  const PEN_GIRO = 0.05;   // pequeña pena por mover el volante entre pasos (solo en la búsqueda)
  const PEN_TRAMO = 0.1;   // a igualdad de coste, los atajos prefieren el camino con menos tramos
  const tFin = t0 + tiempoMs;

  const res = { ok: false, motivo: "", tramos: [], puntos: [], maniobras: 0, largo: 0, ms: 0, nodos: 0, holguraMin: 0 };
  const acaba = (motivo) => { res.motivo = motivo; res.ms = ahora() - t0; return res; };

  // ---------- obstáculos ----------
  const rIn = p.rects || [], cIn = p.circulos || [];
  const nR = rIn.length, nC = cIn.length;
  const RD = new Float64Array(nR * 6);   // cx, cy, hx, hy, cos, sin
  const CD = new Float64Array(nC * 3);   // cx, cy, r
  for (let i = 0; i < nR; i++) {
    const r = rIn[i], a = r.ang || 0;
    RD[i * 6] = r.cx; RD[i * 6 + 1] = r.cy; RD[i * 6 + 2] = r.hx; RD[i * 6 + 3] = r.hy; RD[i * 6 + 4] = Math.cos(a); RD[i * 6 + 5] = Math.sin(a);
  }
  for (let i = 0; i < nC; i++) { CD[i * 3] = cIn[i].cx; CD[i * 3 + 1] = cIn[i].cy; CD[i * 3 + 2] = cIn[i].r; }

  // ---------- inicio y metas ----------
  const ini = { x: +p.inicio.x, y: +p.inicio.y, th: normAng(+p.inicio.th) };
  let metas = [];
  if (p.ambos) {
    // la meta dada es el centro de la carrocería: se pasa al eje trasero para cada sentido
    for (const th of [normAng(+p.meta.th), normAng(+p.meta.th + PI)])
      metas.push({ x: p.meta.x - cOff * Math.cos(th), y: p.meta.y - cOff * Math.sin(th), th });
  } else metas.push({ x: +p.meta.x, y: +p.meta.y, th: normAng(+p.meta.th) });

  // ---------- límites ----------
  let minX, maxX, minY, maxY;
  if (p.limites) ({ minX, maxX, minY, maxY } = p.limites);
  else {
    // sin límites dados: caja de todo lo que hay más sitio para maniobrar
    minX = Math.min(ini.x, ...metas.map(q => q.x)); maxX = Math.max(ini.x, ...metas.map(q => q.x));
    minY = Math.min(ini.y, ...metas.map(q => q.y)); maxY = Math.max(ini.y, ...metas.map(q => q.y));
    for (let i = 0; i < nR; i++) {
      const e = Math.hypot(RD[i * 6 + 2], RD[i * 6 + 3]);
      minX = Math.min(minX, RD[i * 6] - e); maxX = Math.max(maxX, RD[i * 6] + e);
      minY = Math.min(minY, RD[i * 6 + 1] - e); maxY = Math.max(maxY, RD[i * 6 + 1] + e);
    }
    for (let i = 0; i < nC; i++) {
      minX = Math.min(minX, CD[i * 3] - CD[i * 3 + 2]); maxX = Math.max(maxX, CD[i * 3] + CD[i * 3 + 2]);
      minY = Math.min(minY, CD[i * 3 + 1] - CD[i * 3 + 2]); maxY = Math.max(maxY, CD[i * 3 + 1] + CD[i * 3 + 2]);
    }
    const aire = 2 * R + 2 * hl;
    minX -= aire; maxX += aire; minY -= aire; maxY += aire;
  }
  const W = maxX - minX, H = maxY - minY;

  // ---------- geometría: distancias exactas ----------
  // distancia de un punto a un rectángulo girado (0 si está dentro)
  function distPuntoRect(px, py, i) {
    const o = i * 6, dx = px - RD[o], dy = py - RD[o + 1], c = RD[o + 4], s = RD[o + 5];
    const lx = Math.abs(dx * c + dy * s) - RD[o + 2], ly = Math.abs(dy * c - dx * s) - RD[o + 3];
    const ax = lx > 0 ? lx : 0, ay = ly > 0 ? ly : 0;
    return Math.sqrt(ax * ax + ay * ay);
  }
  // distancia exacta entre la carrocería (centro cx,cy; ejes c,s) y el rectángulo i (0 si se tocan)
  function distCajaRect(cx, cy, c, s, i) {
    const o = i * 6, ocx = RD[o], ocy = RD[o + 1], ohx = RD[o + 2], ohy = RD[o + 3], oc = RD[o + 4], os = RD[o + 5];
    const dx = ocx - cx, dy = ocy - cy;
    const a = Math.abs(c * oc + s * os), b = Math.abs(s * oc - c * os);
    // ejes separadores
    let g = Math.abs(dx * c + dy * s) - (hl + ohx * a + ohy * b);
    let q = Math.abs(dy * c - dx * s) - (hw + ohx * b + ohy * a); if (q > g) g = q;
    q = Math.abs(dx * oc + dy * os) - (ohx + hl * a + hw * b); if (q > g) g = q;
    q = Math.abs(dy * oc - dx * os) - (ohy + hl * b + hw * a); if (q > g) g = q;
    if (g <= 0) return 0;
    // separados: la distancia mínima se da entre una esquina de uno y el otro
    let d2 = Infinity;
    for (let k = 0; k < 4; k++) {
      const sx = (k & 1) ? 1 : -1, sy = (k & 2) ? 1 : -1;
      // esquina del coche contra el rectángulo
      let px = cx + sx * hl * c - sy * hw * s - ocx, py = cy + sx * hl * s + sy * hw * c - ocy;
      let lx = Math.abs(px * oc + py * os) - ohx, ly = Math.abs(py * oc - px * os) - ohy;
      if (lx < 0) lx = 0; if (ly < 0) ly = 0;
      let d = lx * lx + ly * ly; if (d < d2) d2 = d;
      // esquina del rectángulo contra el coche
      px = ocx + sx * ohx * oc - sy * ohy * os - cx; py = ocy + sx * ohx * os + sy * ohy * oc - cy;
      lx = Math.abs(px * c + py * s) - hl; ly = Math.abs(py * c - px * s) - hw;
      if (lx < 0) lx = 0; if (ly < 0) ly = 0;
      d = lx * lx + ly * ly; if (d < d2) d2 = d;
    }
    return Math.sqrt(d2);
  }
  // holgura real de una pose frente a todos los obstáculos
  function holgura(x, y, c, s) {
    const cx = x + cOff * c, cy = y + cOff * s;
    let dm = Infinity;
    for (let i = 0; i < nR; i++) { const d = distCajaRect(cx, cy, c, s, i); if (d < dm) dm = d; }
    for (let i = 0; i < nC; i++) {
      const dx = CD[i * 3] - cx, dy = CD[i * 3 + 1] - cy;
      let lx = Math.abs(dx * c + dy * s) - hl, ly = Math.abs(dy * c - dx * s) - hw;
      if (lx < 0) lx = 0; if (ly < 0) ly = 0;
      const d = Math.max(0, Math.sqrt(lx * lx + ly * ly) - CD[i * 3 + 2]);
      if (d < dm) dm = d;
    }
    return dm;
  }
  function fueraLimites(x, y, c, s) {
    const cx = x + cOff * c, cy = y + cOff * s, ac = Math.abs(c), as = Math.abs(s);
    const ex = hl * ac + hw * as, ey = hl * as + hw * ac;
    return cx - ex < minX - 1e-9 || cx + ex > maxX + 1e-9 || cy - ey < minY - 1e-9 || cy + ey > maxY + 1e-9;
  }

  // ---------- inicio y meta: ¿chocan? ----------
  const hIni = fueraLimites(ini.x, ini.y, Math.cos(ini.th), Math.sin(ini.th)) ? 0 : holgura(ini.x, ini.y, Math.cos(ini.th), Math.sin(ini.th));
  if (!(hIni > 1e-6)) return acaba("inicio_choca");
  let hMeta = Infinity;
  metas = metas.filter(q => {
    const c = Math.cos(q.th), s = Math.sin(q.th);
    const h = fueraLimites(q.x, q.y, c, s) ? 0 : holgura(q.x, q.y, c, s);
    if (h > 1e-6) { if (h < hMeta) hMeta = h; return true; }
    return false;
  });
  if (!metas.length) return acaba("meta_choca");
  // si el inicio o la meta ya están más cerca que el margen pedido, se trabaja con el margen que haya
  let m = margenPedido;
  if (0.9 * hIni < m) m = 0.9 * hIni;
  if (0.9 * hMeta < m) m = 0.9 * hMeta;
  res.margenUsado = m;

  // ---------- rejilla de candidatos a choque (por celda del centro de la carrocería) ----------
  const gs = Math.max(1, Math.sqrt(W * H / 40000));
  const gnx = Math.max(1, Math.ceil(W / gs)), gny = Math.max(1, Math.ceil(H / gs));
  const invGs = 1 / gs;
  const listas = new Array(gnx * gny).fill(null);
  {
    const alc = Rb + m + gs * 0.7072;
    const tmp = new Array(gnx * gny);
    const apunta = (bx0, bx1, by0, by1, id, dist) => {
      const i0 = Math.max(0, Math.floor((bx0 - minX) * invGs)), i1 = Math.min(gnx - 1, Math.floor((bx1 - minX) * invGs));
      const j0 = Math.max(0, Math.floor((by0 - minY) * invGs)), j1 = Math.min(gny - 1, Math.floor((by1 - minY) * invGs));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        if (dist(minX + (i + 0.5) * gs, minY + (j + 0.5) * gs) < alc) (tmp[j * gnx + i] || (tmp[j * gnx + i] = [])).push(id);
      }
    };
    for (let i = 0; i < nR; i++) {
      const o = i * 6, ex = RD[o + 2] * Math.abs(RD[o + 4]) + RD[o + 3] * Math.abs(RD[o + 5]) + alc, ey = RD[o + 2] * Math.abs(RD[o + 5]) + RD[o + 3] * Math.abs(RD[o + 4]) + alc;
      apunta(RD[o] - ex, RD[o] + ex, RD[o + 1] - ey, RD[o + 1] + ey, i, (x, y) => distPuntoRect(x, y, i));
    }
    for (let i = 0; i < nC; i++) {
      const cx = CD[i * 3], cy = CD[i * 3 + 1], r = CD[i * 3 + 2], e = r + alc;
      apunta(cx - e, cx + e, cy - e, cy + e, nR + i, (x, y) => Math.max(0, Math.hypot(x - cx, y - cy) - r));
    }
    for (let k = 0; k < tmp.length; k++) if (tmp[k]) listas[k] = Int32Array.from(tmp[k]);
  }

  // ¿choca la carrocería en la pose (x, y) con rumbo de coseno c y seno s? (con el margen m)
  function choca(x, y, c, s) {
    const cx = x + cOff * c, cy = y + cOff * s, ac = c < 0 ? -c : c, as = s < 0 ? -s : s;
    const ex = hl * ac + hw * as, ey = hl * as + hw * ac;
    if (cx - ex < minX - 1e-9 || cx + ex > maxX + 1e-9 || cy - ey < minY - 1e-9 || cy + ey > maxY + 1e-9) return true;
    let gi = ((cx - minX) * invGs) | 0, gj = ((cy - minY) * invGs) | 0;
    if (gi >= gnx) gi = gnx - 1; if (gj >= gny) gj = gny - 1;
    const li = listas[gj * gnx + gi];
    if (li === null) return false;
    for (let q = 0; q < li.length; q++) {
      const id = li[q];
      if (id < nR) {
        const o = id * 6, ohx = RD[o + 2], ohy = RD[o + 3], oc = RD[o + 4], os = RD[o + 5];
        const dx = RD[o] - cx, dy = RD[o + 1] - cy;
        let a = c * oc + s * os, b = s * oc - c * os;
        if (a < 0) a = -a; if (b < 0) b = -b;
        let v = dx * c + dy * s; if (v < 0) v = -v;
        let g = v - (hl + ohx * a + ohy * b); if (g >= m) continue;
        v = dy * c - dx * s; if (v < 0) v = -v;
        let g2 = v - (hw + ohx * b + ohy * a); if (g2 >= m) continue; if (g2 > g) g = g2;
        v = dx * oc + dy * os; if (v < 0) v = -v;
        g2 = v - (ohx + hl * a + hw * b); if (g2 >= m) continue; if (g2 > g) g = g2;
        v = dy * oc - dx * os; if (v < 0) v = -v;
        g2 = v - (ohy + hl * b + hw * a); if (g2 >= m) continue; if (g2 > g) g = g2;
        if (g <= 0) return true;
        // casi tocando en esquina: distancia exacta
        if (distCajaRect(cx, cy, c, s, id) < m) return true;
      } else {
        const o = (id - nR) * 3, dx = CD[o] - cx, dy = CD[o + 1] - cy, rr = CD[o + 2] + m;
        let lx = dx * c + dy * s; if (lx < 0) lx = -lx; lx -= hl; if (lx < 0) lx = 0;
        let ly = dy * c - dx * s; if (ly < 0) ly = -ly; ly -= hw; if (ly < 0) ly = 0;
        if (lx * lx + ly * ly < rr * rr) return true;
      }
    }
    return false;
  }

  const DS = 0.05;   // separación de las comprobaciones de choque a lo largo de un arco
  // pasada de topes: hasta cuántos metros se mira dónde acaba un arco, y con qué finura se distinguen dos topes
  const MAX_TOPE = 1.5, T_POS = 50, T_NANG = 720, T_ANG = T_NANG / DOSPI;   // 2 cm y medio grado
  const CORTO = 1.0;   // una maniobra de menos de esto es un vaivén
  let finTopes = 0;    // hora a la que se corta la pasada de topes en curso
  // comprueba un tramo (sin el punto de partida, con el final); deja el final exacto en eX, eY, eTh.
  // Si choca devuelve false y deja en arcoHasta los metros libres recorridos.
  let arcoHasta = 0;
  function arcoLibre(x, y, th, marcha, curv, largo) {
    const n = Math.max(1, Math.ceil(largo / DS)), s = marcha * largo / n;
    let c = Math.cos(th), sn = Math.sin(th);
    if (Math.abs(curv) < 1e-9) {
      for (let j = 1; j <= n; j++) if (choca(x + s * j * c, y + s * j * sn, c, sn)) { arcoHasta = (j - 1) * largo / n; return false; }
    } else {
      const xc = x - sn / curv, yc = y + c / curv, cd = Math.cos(s * curv), sd = Math.sin(s * curv);
      for (let j = 1; j <= n; j++) {
        const c2 = c * cd - sn * sd; sn = sn * cd + c * sd; c = c2;
        if (choca(xc + sn / curv, yc - c / curv, c, sn)) { arcoHasta = (j - 1) * largo / n; return false; }
      }
    }
    arcoHasta = largo;
    avanza(x, y, th, marcha, curv, largo);
    return true;
  }
  function tramosLibres(x, y, th, tr) {
    for (const t of tr) {
      if (!arcoLibre(x, y, th, t.marcha, t.curv, t.largo)) return false;
      x = eX; y = eY; th = eTh;
    }
    return true;
  }
  // coste de un camino con los pesos pedidos
  function coste(tr, marchaPrev) {
    let c = 0, g = marchaPrev || 0, run = 0;
    for (const t of tr) {
      if (t.marcha > 0) { c += t.largo; run = 0; }
      else { c += t.largo * wR; if (hayTope) { c += extraAtras(run, t.largo); run += t.largo; } }
      if (g !== 0 && t.marcha !== g) c += wC;
      g = t.marcha;
    }
    return c;
  }
  // candidato de Reeds-Shepp (radio 1) → tramos en metros
  function rsATramos(cand) {
    const pal = RS_TIPOS[cand.tipo], tr = [];
    for (let i = 0; i < pal.length; i++) {
      const v = cand.l[i], largo = Math.abs(v) * R;
      if (largo < 1e-7) continue;
      const ch = pal.charCodeAt(i);
      tr.push({ marcha: v > 0 ? 1 : -1, curv: ch === 76 ? kMax : ch === 82 ? -kMax : 0, largo });
    }
    return tr;
  }
  // candidatos de Reeds-Shepp entre dos poses
  function rsEntre(x, y, th, gx, gy, gth) {
    const dx = gx - x, dy = gy - y, c = Math.cos(th), s = Math.sin(th);
    return rsTodos((c * dx + s * dy) / R, (c * dy - s * dx) / R, gth - th, true);
  }

  // ---------- ya en la meta ----------
  for (const g of metas) {
    if (Math.hypot(g.x - ini.x, g.y - ini.y) <= tolPos && Math.abs(normAng(g.th - ini.th)) <= tolAng
      && Math.hypot(g.x - ini.x + cOff * (Math.cos(g.th) - Math.cos(ini.th)), g.y - ini.y + cOff * (Math.sin(g.th) - Math.sin(ini.th))) <= tolPos) {
      res.ok = true; res.puntos = muestrea([], ini, 0.1); res.holguraMin = hIni; res.meta = { x: g.x, y: g.y, th: g.th };
      res.coste = 0; res.exacto = false;
      return acaba("");
    }
  }

  // primitivas: 5 posiciones de volante × 2 marchas
  const curvs = [kMax, kMax / 2, 0, -kMax / 2, -kMax];
  // "libertad" de una pose: metros libres sumando las 10 primitivas hasta 4 m (cuanto menos, más encajonada)
  function libertad(q) {
    let s = 0;
    for (const d of [1, -1]) for (const k of curvs) { arcoLibre(q.x, q.y, q.th, d, k, 4); s += arcoHasta; }
    return s;
  }
  let celda0 = p.celda || 0.25;
  if ((W / celda0) * (H / celda0) > 250000) celda0 = Math.sqrt(W * H / 250000);

  // ==================================================================================
  // Un nivel de resolución: rejilla gruesa en todo el recinto y otra fina (la mitad) donde hay
  // obstáculos cerca. escala = 1 es el nivel normal; 0,5 y 0,25 afinan cuando el normal no basta.
  // ==================================================================================
  function hazNivel(escala) {
    const celda = celda0 * escala;
    const nTh = Math.round((p.nRumbos || 72) / escala);
    const paso = (p.paso || celda0 * 1.6) * escala;
    const nx = Math.max(1, Math.ceil(W / celda)), ny = Math.max(1, Math.ceil(H / celda)), nxy = nx * ny;
    const invCelda = 1 / celda, dTh = DOSPI / nTh, invDTh = nTh / DOSPI;
    const celdaF = celda / 2, nThF = nTh * 2, pasoF = paso / 2, invCeldaF = 1 / celdaF, invDThF = nThF / DOSPI;
    const nxF = nx * 2, nyF = ny * 2;

    // distancia de cada celda (su centro) al obstáculo o borde más cercano, hasta el umbral
    const UMBRAL = p.umbralFino ?? Math.hypot(batalla + volDel, hw) * 0.8;   // por debajo: zona de maniobra fina
    const claro = new Float32Array(nxy).fill(Infinity);
    {
      const alc = Math.max(UMBRAL, hw + m + celda) + celda;
      for (let j = 0; j < ny; j++) {
        const py = minY + (j + 0.5) * celda, dy = Math.min(py - minY, maxY - py);
        for (let i = 0; i < nx; i++) {
          const px = minX + (i + 0.5) * celda, d = Math.min(px - minX, maxX - px, dy);
          if (d < alc) claro[j * nx + i] = d;
        }
      }
      const marca = (bx0, bx1, by0, by1, dist) => {
        const i0 = Math.max(0, Math.floor((bx0 - minX) * invCelda)), i1 = Math.min(nx - 1, Math.floor((bx1 - minX) * invCelda));
        const j0 = Math.max(0, Math.floor((by0 - minY) * invCelda)), j1 = Math.min(ny - 1, Math.floor((by1 - minY) * invCelda));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const d = dist(minX + (i + 0.5) * celda, minY + (j + 0.5) * celda);
          if (d < claro[j * nx + i]) claro[j * nx + i] = d;
        }
      };
      for (let i = 0; i < nR; i++) {
        const o = i * 6, ex = RD[o + 2] * Math.abs(RD[o + 4]) + RD[o + 3] * Math.abs(RD[o + 5]) + alc, ey = RD[o + 2] * Math.abs(RD[o + 5]) + RD[o + 3] * Math.abs(RD[o + 4]) + alc;
        marca(RD[o] - ex, RD[o] + ex, RD[o + 1] - ey, RD[o + 1] + ey, (x, y) => distPuntoRect(x, y, i));
      }
      for (let i = 0; i < nC; i++) {
        const cx = CD[i * 3], cy = CD[i * 3 + 1], r = CD[i * 3 + 2], e = r + alc;
        marca(cx - e, cx + e, cy - e, cy + e, (x, y) => Math.max(0, Math.hypot(x - cx, y - cy) - r));
      }
    }
    // el eje trasero nunca puede acercarse a un obstáculo menos que rEje + margen (ni al borde menos que rEje)
    const rEje = Math.min(hw, volTras, batalla + volDel);
    const bloq = new Uint8Array(nxy);
    {
      const holg = celda * 0.7072, infl = rEje + m - holg, inflB = rEje - holg;
      for (let j = 0; j < ny; j++) {
        const py = minY + (j + 0.5) * celda, dy = Math.min(py - minY, maxY - py);
        for (let i = 0; i < nx; i++) {
          const px = minX + (i + 0.5) * celda;
          if (claro[j * nx + i] < infl || Math.min(px - minX, maxX - px, dy) < inflB) bloq[j * nx + i] = 1;
        }
      }
    }
    const celdaDe = (x, y) => Math.min(ny - 1, Math.max(0, Math.floor((y - minY) * invCelda))) * nx + Math.min(nx - 1, Math.max(0, Math.floor((x - minX) * invCelda)));

    // distancia por rejilla 2D rodeando obstáculos (Dijkstra desde las dianas)
    function dijkstra2D(dianas) {
      const d2D = new Float64Array(nxy).fill(Infinity);
      const mo = new Monticulo(1024);
      for (const g of dianas) { const k = celdaDe(g.x, g.y); d2D[k] = 0; mo.push(0, k); }
      const diag = celda * Math.SQRT2;
      while (mo.n > 0) {
        const k = mo.pop(), d = mo.ult;
        if (d > d2D[k] + 1e-6) continue;
        const i = k % nx, j = (k - i) / nx;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const i2 = i + di, j2 = j + dj;
          if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= ny) continue;
          const k2 = j2 * nx + i2;
          if (bloq[k2]) continue;
          const d2 = d + (di && dj ? diag : celda);
          if (d2 < d2D[k2] - 1e-6) { d2D[k2] = d2; mo.push(d2, k2); }
        }
      }
      return d2D;
    }

    // primitivas en paso grueso y fino
    function hazPrims(largoPaso) {
      const nSub = Math.max(1, Math.round(largoPaso / DS)), ds = largoPaso / nSub, lista = [];
      for (const d of [1, -1]) for (let ik = 0; ik < 5; ik++) {
        const k = curvs[ik];
        lista.push({ d, ik, k, cd: Math.cos(d * k * ds), sd: Math.sin(d * k * ds), nSub, ds });
      }
      return lista;
    }
    const primsG = hazPrims(paso), primsF = hazPrims(pasoF);

    // ==================================================================================
    // Búsqueda. inverso = true: se busca desde la meta hacia el inicio (y luego se da la vuelta
    // al camino); así el extremo encajonado es la raíz, donde el árbol es más denso, y el final
    // queda clavado en la meta.
    // ==================================================================================
    // fuerte = true: heurística con todos los cambios de marcha de la mejor curva sin obstáculos (rápida, pero
    // puede pasarse y dejar fuera caminos mejores). fuerte = false: cota inferior de verdad (más lenta, no
    // descarta nada mejor). cota: coste de un camino ya conocido; solo interesan los que lo mejoren.
    // tSin: hora tope mientras no haya ningún camino.
    // topes: 0, búsqueda normal; 1 y 2, pasada de topes (1: se mira el tope solo al cambiar de marcha; 2: siempre),
    // que dura hasta la hora finTopes.
    function busca(inverso, fuerte, cota, tSin, topes) {
      const raices = inverso ? raicesMeta : [{ x: ini.x, y: ini.y, th: ini.th, g0: 0, exacto: true, meta: 0 }], dianas = inverso ? [ini] : metas;
      const wPos = inverso ? wR : 1, wNeg = inverso ? 1 : wR;   // peso por metro según la marcha de búsqueda
      const dRev = inverso ? 1 : -1;                              // marcha de búsqueda que en el camino real es marcha atrás
      const d2D = dijkstra2D(dianas);
      const out = { sol: null, nodos: 0, agotada: false, sinTiempo: false, directo: false };
      if (!raices.some(q => d2D[celdaDe(q.x, q.y)] < Infinity)) { out.agotada = true; return out; }   // ni un punto podría llegar

      // heurística: máximo entre la rejilla 2D y el coste de Reeds-Shepp sin obstáculos (con pesos y cambios de marcha)
      const pres = { quedan: 28e6 };   // tope de memoria de las rejillas de esta búsqueda (en casillas de 4 bytes)
      const HC = new Paginada(nx, ny, nTh, 2, pres, -1);
      const wMin = Math.min(wPos, wNeg);
      const hrsEn = (x, y, th, g0) => {
        let hr = Infinity;
        const c = Math.cos(th), s = Math.sin(th);
        for (let q = 0; q < dianas.length; q++) {
          const g = dianas[q], dx = g.x - x, dy = g.y - y;
          const lx = (c * dx + s * dy) / R, ly = (c * dy - s * dx) / R, phi = normAng(g.th - th);
          let l;
          if (fuerte) l = rsCosteMin(lx, ly, phi, R * wPos, R * wNeg, wC, g0);
          else {
            // o se llega sin cambiar de marcha (Dubins en la marcha que se lleva), o hay al menos un cambio
            l = wC + R * wMin * rsLargoMin(lx, ly, phi);
            if (g0 >= 0) { const z = R * wPos * dubMin(lx, ly, phi); if (z < l) l = z; }
            if (g0 <= 0) { const z = R * wNeg * dubMin(-lx, ly, -phi); if (z < l) l = z; }
          }
          if (l < hr) hr = l;
        }
        return hr;
      };
      const cercaH = 1.0;   // a menos de esto de una diana la heurística se calcula en la pose exacta
      function heur(x, y, th, c2, d) {
        const h2 = d2D[c2];
        if (h2 === Infinity) return Infinity;
        let hr, cerca = false;
        for (let q = 0; q < dianas.length; q++) { const dx = dianas[q].x - x, dy = dianas[q].y - y; if (dx * dx + dy * dy < cercaH * cercaH) cerca = true; }
        if (cerca || d === 0) hr = hrsEn(x, y, th, d);
        else {
          let ith = (th * invDTh) | 0; if (ith >= nTh) ith = 0;
          const ix = c2 % nx, iy = (c2 - ix) / nx;
          if (HC.casilla(ix, iy, ith, d > 0 ? 0 : 1)) {
            const arr = HC.arr, off = HC.off;
            hr = arr[off];
            if (hr < 0) hr = arr[off] = hrsEn(minX + (ix + 0.5) * celda, minY + (iy + 0.5) * celda, (ith + 0.5) * dTh, d);
          } else hr = hrsEn(x, y, th, d);
        }
        const a = h2 - celda;
        return a > hr ? a : hr;
      }

      // mejor coste conocido por casilla, en la rejilla gruesa y en la fina
      const GG = new Paginada(nx, ny, nTh, 2, pres, Infinity), GF = new Paginada(nxF, nyF, nThF, 2, pres, Infinity);
      const SIN = 0x7fffffff;
      let kArr = null, kOff = 0;
      // deja en kArr/kOff la casilla de la pose y devuelve su código (≥ 0 gruesa, ≤ -2 fina, SIN si no hay memoria)
      function casilla(x, y, th, bit, c2, fino) {
        if (fino) {
          let ix = ((x - minX) * invCeldaF) | 0, iy = ((y - minY) * invCeldaF) | 0, it = (th * invDThF) | 0;
          if (ix >= nxF) ix = nxF - 1; if (iy >= nyF) iy = nyF - 1; if (it >= nThF) it = 0;
          if (GF.casilla(ix, iy, it, bit)) { kArr = GF.arr; kOff = GF.off; return -2 - (GF.hueco * GF.tam + kOff); }
        }
        let it = (th * invDTh) | 0; if (it >= nTh) it = 0;
        const ix = c2 % nx;
        if (!GG.casilla(ix, (c2 - ix) / nx, it, bit)) return SIN;
        kArr = GG.arr; kOff = GG.off;
        return GG.hueco * GG.tam + kOff;
      }
      const gDe = (cod) => {
        if (cod >= 0) { const h = (cod / GG.tam) | 0; return GG.pags[h][cod - h * GG.tam]; }
        const v = -2 - cod, h = (v / GF.tam) | 0;
        return GF.pags[h][v - h * GF.tam];
      };

      // nodos
      let cap = 1 << 16, nNodos = 0;
      let NX = new Float64Array(cap), NY = new Float64Array(cap), NT = new Float64Array(cap), NG = new Float64Array(cap), NL = new Float64Array(cap);
      let NP = new Int32Array(cap), NM = new Int8Array(cap), NK = new Int8Array(cap), NC = new Int32Array(cap);
      let NR = new Float32Array(cap);   // metros de marcha atrás seguidos que lleva el nodo (0 si va hacia delante)
      function crece() {
        cap *= 2;
        const f = (A, T) => { const B = new T(cap); B.set(A); return B; };
        NX = f(NX, Float64Array); NY = f(NY, Float64Array); NT = f(NT, Float64Array); NG = f(NG, Float64Array); NL = f(NL, Float64Array);
        NP = f(NP, Int32Array); NM = f(NM, Int8Array); NK = f(NK, Int8Array); NC = f(NC, Int32Array); NR = f(NR, Float32Array);
      }
      const abierta = new Monticulo(1 << 14);
      let mejor = cota, sol = null, tMejora = ahora(), nodos = 0;
      const hayCota = cota < Infinity, tLim = t0 + tiempoMs * 0.85;
      const pac = fuerte ? Math.min(150, pacienciaMs) : pacienciaMs;

      // expansión analítica: prueba los caminos de Reeds-Shepp del nodo a la diana, del más barato al más caro
      const candTmp = [];
      function intentaRS(id) {
        const x = NX[id], y = NY[id], th = NT[id], g = NG[id], marcha = NM[id];
        candTmp.length = 0;
        for (let q = 0; q < dianas.length; q++) {
          const ms = dianas[q], lista = rsEntre(x, y, th, ms.x, ms.y, ms.th);
          for (let i = 0; i < lista.length; i++) {
            const l = lista[i].l;
            let c = 0, gg = marcha, run = hayTope && marcha === dRev ? NR[id] : 0;
            for (let j = 0; j < l.length; j++) {
              const v = l[j], largo = Math.abs(v) * R;
              if (largo < 1e-7) continue;
              const d = v > 0 ? 1 : -1;
              c += largo * (d > 0 ? wPos : wNeg);
              if (hayTope) { if (d === dRev) { c += extraAtras(run, largo); run += largo; } else run = 0; }
              if (gg !== 0 && d !== gg) c += wC;
              gg = d;
            }
            if (g + c < mejor - 1e-6) { lista[i].coste = c; lista[i].diana = q; candTmp.push(lista[i]); }
          }
        }
        if (!candTmp.length) return;
        candTmp.sort((a, b) => a.coste - b.coste);
        for (let i = 0; i < candTmp.length; i++) {
          const cd = candTmp[i];
          if (g + cd.coste >= mejor - 1e-6) break;
          const tr = rsATramos(cd);
          if (tramosLibres(x, y, th, tr)) {
            mejor = g + cd.coste; sol = { id, cola: tr, diana: cd.diana, exacto: true }; tMejora = ahora();
            break;
          }
        }
      }

      // raíces
      while (cap < raices.length) crece();
      for (const q of raices) {
        const c2 = celdaDe(q.x, q.y);
        const id = nNodos++;
        NP[id] = -1; NC[id] = -1; NG[id] = Infinity;
        if (d2D[c2] === Infinity) continue;
        let th = q.th; if (th < 0) th += DOSPI;
        NX[id] = q.x; NY[id] = q.y; NT[id] = th; NG[id] = q.g0; NL[id] = 0; NM[id] = 0; NK[id] = 2; NR[id] = 0;
        abierta.push(q.g0 + heur(q.x, q.y, th, c2, 0), id);
        intentaRS(id);
      }

      const tol2 = tolPos * tolPos;
      // ---- pasada de topes ----
      // En un hueco justo se maniobra de tope a tope. La búsqueda normal solo para cada 5 cm y deja un nodo por
      // casilla, y ahí se pierden justo los centímetros que deciden cuántos vaivenes hacen falta. En esta pasada
      // cada arco se alarga hasta el punto exacto donde deja de estar libre (afinando por mitades) y esos finales
      // no compiten por casilla con los demás nodos: se apuntan aparte, cada 2 cm y medio grado.
      const vistosTope = topes ? new Map() : null, NY_T = Math.ceil(H * T_POS) + 2;
      let pX = 0, pY = 0, pC = 1, pS = 0;
      // ¿está libre el punto a L metros por el arco? Deja la pose en pX, pY, pC, pS
      function libreEn(x0, y0, th0, d, k, L) {
        const th = th0 + d * k * L;
        pC = Math.cos(th); pS = Math.sin(th);
        if (k !== 0) { pX = x0 + (pS - Math.sin(th0)) / k; pY = y0 - (pC - Math.cos(th0)) / k; }
        else { pX = x0 + d * L * pC; pY = y0 + d * L * pS; }
        return !choca(pX, pY, pC, pS);
      }
      // apunta el final exacto de un arco (la pose tiene que estar ya en pX, pY)
      function ponTope(id, pr, largo, gBase, w, atras, run0) {
        const d = pr.d, x = pX, y = pY, gN = gBase + largo * w + (atras ? extraAtras(run0, largo) : 0);
        if (gN >= mejor) return;
        let th = NT[id] + d * pr.k * largo; if (th < 0) th += DOSPI; else if (th >= DOSPI) th -= DOSPI;
        let it = Math.round(th * T_ANG); if (it >= T_NANG) it = 0;
        const clave = ((Math.round((x - minX) * T_POS) * NY_T + Math.round((y - minY) * T_POS)) * T_NANG + it) * 2 + (d > 0 ? 0 : 1);
        const v = vistosTope.get(clave);
        if (v !== undefined && v <= gN + 1e-4) return;
        let ix = ((x - minX) * invCelda) | 0, iy = ((y - minY) * invCelda) | 0;
        if (ix >= nx) ix = nx - 1; if (iy >= ny) iy = ny - 1;
        const c2 = iy * nx + ix;
        const hN = heur(x, y, th, c2, d);
        if (hN === Infinity || gN + hN >= mejor) return;
        vistosTope.set(clave, gN);
        // si además es lo más barato que ha llegado a su casilla, lo deja apuntado para los nodos normales
        if (casilla(x, y, th, d > 0 ? 0 : 1, c2, claro[c2] < UMBRAL) !== SIN && gN < kArr[kOff]) kArr[kOff] = gN;
        if (nNodos === cap) crece();
        const nid = nNodos++;
        NX[nid] = x; NY[nid] = y; NT[nid] = th; NG[nid] = gN; NL[nid] = largo; NP[nid] = id; NM[nid] = d; NK[nid] = pr.ik; NC[nid] = -1; NR[nid] = atras ? run0 + largo : 0;
        abierta.push(gN + hN, nid);
      }
      let vuelta = 0;
      while (abierta.n > 0) {
        if ((++vuelta & 63) === 0) {
          const t = ahora();
          if (sol || hayCota) { if (t > tLim || (topes ? t > finTopes : t - tMejora > pac)) break; }
          else if (t > tSin) { out.sinTiempo = true; break; }
        }
        const id = abierta.pop(), f = abierta.ult;
        if (f >= mejor - 1e-6) { abierta.n = 0; break; }
        const g = NG[id], marcha = NM[id], cod = NC[id];
        if (cod !== -1 && g > gDe(cod) + 1e-4) continue;   // superado por otro camino a la misma casilla
        nodos++;
        // expansión analítica: siempre al principio, luego cada pocos nodos (en la pasada de topes, en todos)
        if (topes || nodos <= 400 || nodos % (nodos <= 5000 ? 3 : 8) === 0) intentaRS(id);

        const x0 = NX[id], y0 = NY[id], th0 = NT[id], ik0 = NK[id];
        const c0 = Math.cos(th0), s0 = Math.sin(th0);
        const fino0 = claro[celdaDe(x0, y0)] < UMBRAL;
        const prims = fino0 ? primsF : primsG;
        // ¿hay alguna meta a tiro de un paso? (solo buscando hacia delante se acepta llegar "dentro de tolerancia")
        let hayCerca = false;
        if (!inverso) {
          const al = prims[0].nSub * prims[0].ds + tolPos;
          for (let q = 0; q < dianas.length; q++) { const dx = dianas[q].x - x0, dy = dianas[q].y - y0; if (dx * dx + dy * dy <= al * al) hayCerca = true; }
        }

        for (let ip = 0; ip < 10; ip++) {
          const pr = prims[ip], d = pr.d, k = pr.k, ds = pr.ds, nSub = pr.nSub;
          const w = d > 0 ? wPos : wNeg;
          const cambio = marcha !== 0 && d !== marcha;
          const atras = hayTope && d === dRev, run0 = atras && marcha === d ? NR[id] : 0;
          let gBase = g + (cambio ? wC : 0);
          if (marcha !== 0) { const dk = pr.ik - ik0; gBase += PEN_GIRO * (dk < 0 ? -dk : dk); }
          if (gBase >= mejor) continue;
          let c = c0, s = s0, x = x0, y = y0, jLibre = 0;
          let jTol = 0, eTol = Infinity, qTol = 0;
          const xc = k !== 0 ? x0 - s0 / k : 0, yc = k !== 0 ? y0 + c0 / k : 0;
          for (let j = 1; j <= nSub; j++) {
            let c2, s2, x2, y2;
            if (k !== 0) { c2 = c * pr.cd - s * pr.sd; s2 = s * pr.cd + c * pr.sd; x2 = xc + s2 / k; y2 = yc - c2 / k; }
            else { c2 = c; s2 = s; x2 = x0 + d * ds * j * c; y2 = y0 + d * ds * j * s; }
            if (choca(x2, y2, c2, s2)) break;
            c = c2; s = s2; x = x2; y = y2; jLibre = j;
            if (hayCerca) {
              const th = th0 + d * k * ds * j;
              for (let q = 0; q < dianas.length; q++) {
                const dx = dianas[q].x - x, dy = dianas[q].y - y, dd = dx * dx + dy * dy;
                if (dd <= tol2) {
                  const da = Math.abs(normAng(dianas[q].th - th));
                  // también el centro de la carrocería tiene que quedar dentro de la tolerancia
                  const ex = dx + cOff * (Math.cos(dianas[q].th) - c), ey = dy + cOff * (Math.sin(dianas[q].th) - s);
                  if (da <= tolAng && ex * ex + ey * ey <= tol2) { const e = Math.sqrt(dd) / tolPos + da / tolAng; if (e < eTol) { eTol = e; jTol = j; qTol = q; } }
                }
              }
            }
          }
          if (jTol > 0) {
            const largo = ds * jTol, cT = g + largo * w + (cambio ? wC : 0) + SESGO + (atras ? extraAtras(run0, largo) : 0);
            if (cT < mejor - 1e-6) { mejor = cT; sol = { id, cola: [{ marcha: d, curv: k, largo }], diana: qTol, exacto: false }; tMejora = ahora(); }
          }
          if (topes && fino0 && (topes === 2 || cambio || marcha === 0)) {
            // el final exacto del arco: si el paso ha chocado a medias, entre el último punto libre y el siguiente;
            // si no, se sigue mirando hasta MAX_TOPE metros
            let ja = jLibre;   // último subpaso libre antes del choque (-1: no hay choque a la vista)
            if (jLibre === nSub) {
              const jMax = Math.ceil(MAX_TOPE / ds);
              ja = -1;
              for (let j = nSub + 1; j <= jMax; j++) if (!libreEn(x0, y0, th0, d, k, j * ds)) { ja = j - 1; break; }
            }
            if (ja >= 0) {
              let lo = ja * ds, hi = lo + ds;
              for (let b = 0; b < 5; b++) { const md = 0.5 * (lo + hi); if (libreEn(x0, y0, th0, d, k, md)) lo = md; else hi = md; }
              if (lo > 0.01) { libreEn(x0, y0, th0, d, k, lo); ponTope(id, pr, lo, gBase, w, atras, run0); }
              if (jLibre < nSub) continue;   // el tope exacto hace las veces del nodo "hasta el tope"
            }
          }
          if (jLibre === 0) continue;
          // si el paso choca a medias, se guarda el punto hasta donde llega ("hasta el tope")
          const largo = ds * jLibre, gN = gBase + largo * w + (atras ? extraAtras(run0, largo) : 0);
          if (gN >= mejor) continue;
          let th = th0 + d * k * largo; if (th < 0) th += DOSPI; else if (th >= DOSPI) th -= DOSPI;
          let ix = ((x - minX) * invCelda) | 0, iy = ((y - minY) * invCelda) | 0;
          if (ix >= nx) ix = nx - 1; if (iy >= ny) iy = ny - 1;
          const c2 = iy * nx + ix;
          let codN = casilla(x, y, th, d > 0 ? 0 : 1, c2, claro[c2] < UMBRAL);
          if (codN === SIN) continue;
          if (gN >= kArr[kOff] - 1e-4) {
            // un tope que no sale de la casilla de su padre se guarda igualmente (una sola vez por rama)
            if (jLibre < nSub && cod !== -1 && codN === cod && d === marcha) codN = -1;
            else continue;
          }
          const hN = heur(x, y, th, c2, d);
          if (hN === Infinity || gN + hN >= mejor) continue;
          if (codN !== -1) kArr[kOff] = gN;
          if (nNodos === cap) crece();
          const nid = nNodos++;
          NX[nid] = x; NY[nid] = y; NT[nid] = th; NG[nid] = gN; NL[nid] = largo; NP[nid] = id; NM[nid] = d; NK[nid] = pr.ik; NC[nid] = codN; NR[nid] = atras ? run0 + largo : 0;
          abierta.push(gN + hN, nid);
        }
      }
      if (abierta.n === 0 && !out.sinTiempo) out.agotada = true;
      out.nodos = nodos;
      if (!sol) return out;

      // reconstrucción (en el sentido de la búsqueda)
      let tr = [], raiz = sol.id;
      for (let id = sol.id; NP[id] >= 0; id = NP[id]) { tr.push({ marcha: NM[id], curv: curvs[NK[id]], largo: NL[id] }); raiz = NP[id]; }
      tr.reverse();
      out.directo = tr.length === 0 && sol.exacto;   // curva sin obstáculos de punta a punta
      tr = tr.concat(sol.cola);
      if (inverso) {
        // el mismo camino recorrido al revés: orden inverso y marcha contraria
        tr.reverse();
        for (const t of tr) t.marcha = -t.marcha;
        const q = raices[raiz];
        out.sol = { tramos: fusiona(tr), exacto: q.exacto, meta: metas[q.meta] };
      } else out.sol = { tramos: fusiona(tr), exacto: sol.exacto, meta: metas[sol.diana] };
      if (hayTope && out.directo && atrasSeguido(out.sol.tramos) > aMax) out.directo = false;   // la curva directa recula de más: se sigue buscando
      return out;
    }

    return busca;
  }

  // raíces de la búsqueda inversa: cada meta exacta y, con una pequeña pena, poses vecinas dentro de la tolerancia
  const raicesMeta = [];
  metas.forEach((g, iMeta) => {
    raicesMeta.push({ x: g.x, y: g.y, th: g.th, g0: 0, exacto: true, meta: iMeta });
    if (p.soloExacto) return;
    // la tolerancia de posición vale a la vez para el eje trasero y para el centro de la carrocería:
    // se gira sobre el punto medio entre los dos y se desplaza lo que quede de tolerancia
    const c = Math.cos(g.th), s = Math.sin(g.th), mx = g.x + 0.5 * cOff * c, my = g.y + 0.5 * cOff * s;
    for (const e of [0, 1, -1]) {
      if (e && !tolAng) continue;
      const da = e * tolAng * 0.98, t = tolPos * 0.98 - 0.5 * cOff * 2 * Math.abs(Math.sin(da / 2));
      if (t < 0) continue;
      const th = g.th + da, c2 = Math.cos(th), s2 = Math.sin(th), d = t * Math.SQRT1_2;
      for (const [a, b] of [[0, 0], [t, 0], [-t, 0], [0, t], [0, -t], [d, d], [d, -d], [-d, d], [-d, -d]]) {
        if (!a && !b && !e) continue;
        if ((a || b) && t < 1e-4) continue;
        const q = { x: mx - 0.5 * cOff * c2 + a * c - b * s, y: my - 0.5 * cOff * s2 + a * s + b * c, th: normAng(th), g0: SESGO * ((a || b ? 0.5 : 0) + (e ? 0.5 : 0)), exacto: false, meta: iMeta };
        if (!choca(q.x, q.y, c2, s2)) raicesMeta.push(q);
      }
    }
  });

  // ---------- mejora: atajos de Reeds-Shepp entre puntos del camino ----------
  function atajos(tramos, exacto, meta, tTope) {
    let costeAct = coste(tramos) + (exacto ? 0 : SESGO) + PEN_TRAMO * tramos.length;
    let mejoro = true, rondas = 0;
    while (mejoro && ahora() < tTope && rondas++ < 200) {
      mejoro = false;
      // nudos: cada ~0,5 m y en cada unión de tramos; el último es la meta exacta
      const nudos = [];
      let x = ini.x, y = ini.y, th = ini.th;
      for (let i = 0; i < tramos.length; i++) {
        const t = tramos[i], n = Math.max(1, Math.ceil(t.largo / 0.5));
        for (let j = 0; j < n; j++) {
          const off = t.largo * j / n;
          avanza(x, y, th, t.marcha, t.curv, off);
          nudos.push({ x: eX, y: eY, th: eTh, i, off });
        }
        avanza(x, y, th, t.marcha, t.curv, t.largo); x = eX; y = eY; th = eTh;
      }
      nudos.push({ x: meta.x, y: meta.y, th: meta.th, i: tramos.length, off: 0, fin: true });
      const N = nudos.length;
      busca: for (let salto = N - 1; salto >= 2; salto--) {
        if (ahora() > tTope) break;
        for (let a = 0; a + salto < N; a++) {
          const A = nudos[a], B = nudos[a + salto];
          const pre = tramos.slice(0, A.i);
          if (A.off > 0) pre.push({ marcha: tramos[A.i].marcha, curv: tramos[A.i].curv, largo: A.off });
          const suf = [];
          if (!B.fin) {
            const t = tramos[B.i];
            suf.push({ marcha: t.marcha, curv: t.curv, largo: t.largo - B.off });
            for (let i = B.i + 1; i < tramos.length; i++) suf.push(tramos[i]);
          }
          const sesgo = (exacto || B.fin) ? 0 : SESGO;
          if (coste(pre) + coste(suf) + sesgo + Math.hypot(B.x - A.x, B.y - A.y) >= costeAct - 1e-3) continue;
          const lista = rsEntre(A.x, A.y, A.th, B.x, B.y, B.th);
          const cands = [];
          for (const cd of lista) {
            const nuevo = fusiona(pre.concat(rsATramos(cd), suf));
            const c = coste(nuevo) + sesgo + PEN_TRAMO * nuevo.length;
            if (c < costeAct - 1e-3) cands.push({ c, cd, nuevo });
          }
          if (!cands.length) continue;
          cands.sort((p1, p2) => p1.c - p2.c);
          for (const k of cands) {
            if (tramosLibres(A.x, A.y, A.th, rsATramos(k.cd))) {
              tramos = k.nuevo; costeAct = k.c; if (B.fin) exacto = true;
              mejoro = true;
              break busca;
            }
          }
        }
      }
    }
    return { tramos, exacto, meta, coste: coste(tramos) + (exacto ? 0 : SESGO) };
  }

  // ---------- se busca desde el extremo más encajonado; si se agota sin camino se afina (dos veces) y, por
  // último, se prueba un rato desde el otro extremo ----------
  const ESCALAS = [1, 0.5, 0.25], niveles = [];
  const nivel = (i) => niveles[i] || (niveles[i] = hazNivel(ESCALAS[i]));
  let inverso = p.modo === "inverso" ? true : p.modo === "directo" ? false
    : Math.min(...metas.map(libertad)) < libertad(ini) - 1e-6;
  const nNiv = p.unNivel ? 1 : ESCALAS.length;
  // primera pasada: rápida, para tener cuanto antes un camino
  let r = null, niv = 0, agotadaRaiz = false;
  for (let n = 0; n < nNiv; n++) {
    if (r && ahora() > t0 + tiempoMs * 0.7) break;
    r = nivel(n)(inverso, true, Infinity, tFin - 5);
    res.nodos += r.nodos; niv = n;
    if (r.sol || !r.agotada) break;   // hay camino, o se cortó por tiempo
  }
  if (!r.sol && r.agotada && !p.modo) {
    // desde el extremo encajonado no se sale a ninguna resolución: casi seguro que no hay camino
    agotadaRaiz = true;
    const r2 = nivel(0)(!inverso, true, Infinity, Math.min(tFin - 5, ahora() + 0.3 * tiempoMs));
    res.nodos += r2.nodos;
    if (r2.sol) { r = r2; niv = 0; inverso = !inverso; }
  }
  if (!r.sol) return acaba(r.sinTiempo && !agotadaRaiz ? "tiempo" : "sin_camino");
  if (!r.sol) return acaba(r.sinTiempo ? "tiempo" : "sin_camino");
  let s1 = atajos(r.sol.tramos, r.sol.exacto, r.sol.meta, Math.min(tFin - 15, ahora() + 0.1 * tiempoMs));
  // segunda pasada: sin descartar nada que pueda ser mejor, y solo en busca de algo que mejore lo que hay
  let agotada = r.directo;
  const mejoraCon = (n) => {
    const rb = nivel(n)(inverso, false, s1.coste, tFin);
    res.nodos += rb.nodos; agotada = rb.agotada;
    if (rb.sol) {
      const s2 = atajos(rb.sol.tramos, rb.sol.exacto, rb.sol.meta, Math.min(tFin - 15, ahora() + 0.1 * tiempoMs));
      if (s2.coste < s1.coste) s1 = s2;
    }
  };
  const cambios = (tr) => { let n = 0; for (let i = 1; i < tr.length; i++) if (tr[i].marcha !== tr[i - 1].marcha) n++; return n; };
  // (si la curva sin obstáculos ha valido tal cual, no hay nada que rascar)
  if (p.unaPasada !== true && !r.directo) {
    if (ahora() < t0 + tiempoMs * 0.7) mejoraCon(niv);
    // con tres maniobras o más suele ser un sitio justo: se mira si afinando salen menos
    for (let n = niv + 1; n < nNiv && cambios(s1.tramos) >= 2 && ahora() < t0 + tiempoMs * 0.6; n++) mejoraCon(n);
  }
  // ---------- pasada de topes: si han salido vaivenes cortos, se busca otra manera con menos y más largos ----------
  // maniobras (tramos seguidos con la misma marcha) de un camino: [{ marcha, largo }]
  const maniobrasDe = (tr) => { const l = []; for (const t of tr) { const u = l[l.length - 1]; if (u && u.marcha === t.marcha) u.largo += t.largo; else l.push({ marcha: t.marcha, largo: t.largo }); } return l; };
  const hayVaivenes = (tr) => { const l = maniobrasDe(tr); return l.length >= 3 && l.filter(q => q.largo < CORTO).length >= 2; };
  // lo que se tarda, a ritmo de maniobra
  const vAd = p.velAdelante ?? 2, vAt = p.velAtras ?? 1, sCambio = p.segCambio ?? 3;
  const tarda = (tr) => { let s = 0; for (const t of tr) s += t.largo / (t.marcha > 0 ? vAd : vAt); return s + Math.max(0, maniobrasDe(tr).length - 1) * sCambio; };
  // holgura real de un camino, muestreada cada 2 cm (la pasada de topes apura: no se acepta una ruta que pase más cerca de lo pedido)
  const holguraDe = (tr) => { let h0 = hIni, x = ini.x, y = ini.y, th = ini.th; for (const t of tr) { const n = Math.max(1, Math.ceil(t.largo / 0.02)); for (let j = 1; j <= n; j++) { avanza(x, y, th, t.marcha, t.curv, t.largo * j / n); const h = holgura(eX, eY, Math.cos(eTh), Math.sin(eTh)); if (h < h0) h0 = h; } avanza(x, y, th, t.marcha, t.curv, t.largo); x = eX; y = eY; th = eTh; } return h0; };
  if (p.topes !== false && p.unaPasada !== true && !r.directo && hayVaivenes(s1.tramos)) {
    const nAntes = maniobrasDe(s1.tramos).length;
    // primero mirando el tope solo al cambiar de marcha (rápida); después, un rato corto, mirándolo siempre
    for (let modo = 1; modo <= 2; modo++) {
      const ya = ahora();
      if (ya > t0 + tiempoMs * 0.6 || !hayVaivenes(s1.tramos)) break;
      finTopes = ya + tiempoMs * (modo === 1 ? 0.4 : 0.15);
      const rb = nivel(0)(inverso, false, s1.coste, tFin, modo);
      res.nodos += rb.nodos;
      if (!rb.sol) continue;
      const s2 = atajos(rb.sol.tramos, rb.sol.exacto, rb.sol.meta, Math.min(tFin - 15, ahora() + 0.1 * tiempoMs));
      // solo vale si trae menos maniobras, no tarda más y no recula más seguido de lo que ya se reculaba (o del tope)
      const n1 = maniobrasDe(s1.tramos).length, n2 = maniobrasDe(s2.tramos).length;
      if (s2.coste < s1.coste && n2 < n1 && tarda(s2.tramos) <= tarda(s1.tramos) + 1e-6
        && atrasSeguido(s2.tramos) <= Math.max(aMax, atrasSeguido(s1.tramos)) + 1e-6
        && holguraDe(s2.tramos) >= Math.min(res.margenUsado, holguraDe(s1.tramos)) - 1e-3) { s1 = s2; agotada = rb.agotada; }
    }
    const nDespues = maniobrasDe(s1.tramos).length;
    if (nDespues !== nAntes) res.vaivenes = { antes: nAntes, despues: nDespues };
  }
  const tramos = s1.tramos, exacto = s1.exacto, meta = s1.meta;

  // ---------- resultado ----------
  const puntos = muestrea(tramos, ini, 0.10);
  const ult = puntos[puntos.length - 1];
  if (exacto && Math.hypot(ult.x - meta.x, ult.y - meta.y) < 1e-6 && Math.abs(normAng(ult.th - meta.th)) < 1e-6) { ult.x = meta.x; ult.y = meta.y; ult.th = meta.th; }
  // holgura real, muestreada cada 2 cm
  let hMin = hIni;
  {
    let x = ini.x, y = ini.y, th = ini.th;
    for (const t of tramos) {
      const n = Math.max(1, Math.ceil(t.largo / 0.02));
      for (let j = 1; j <= n; j++) {
        avanza(x, y, th, t.marcha, t.curv, t.largo * j / n);
        const h = holgura(eX, eY, Math.cos(eTh), Math.sin(eTh));
        if (h < hMin) hMin = h;
      }
      avanza(x, y, th, t.marcha, t.curv, t.largo); x = eX; y = eY; th = eTh;
    }
  }
  let maniobras = 0, largo = 0, g = 0;
  for (const t of tramos) { if (t.marcha !== g) { maniobras++; g = t.marcha; } largo += t.largo; }
  res.ok = true;
  res.tramos = tramos; res.puntos = puntos; res.maniobras = maniobras; res.largo = largo; res.holguraMin = hMin;
  // extras
  res.coste = coste(tramos);          // con los pesos pedidos
  res.atrasSeguido = atrasSeguido(tramos);   // el tramo de marcha atrás más largo, en metros
  { let ad = 0, at = 0; for (const t of tramos) { if (t.marcha > 0) ad += t.largo; else at += t.largo; } res.adelante = ad; res.atras = at; }
  res.meta = { x: meta.x, y: meta.y, th: meta.th };   // pose del eje trasero a la que se ha llegado
  res.exacto = exacto;                // false: el final queda dentro de la tolerancia, no clavado
  res.agotada = agotada;              // true: la última pasada terminó entera (no hay nada mejor a esa resolución)
  res.inverso = inverso;              // true: se buscó desde la meta hacia el inicio
  return acaba("");
}

// dentro de un Worker: un mensaje con los parámetros, una respuesta con el resultado
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  self.onmessage = (e) => self.postMessage(planifica(e.data));
}
