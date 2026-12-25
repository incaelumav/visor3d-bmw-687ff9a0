// Ruedas que ruedan y giran, sin partir el archivo del coche.
//
// El coche escaneado es una nube de puntos (splats) de una pieza. Aquí no se separa nada en disco: a cada malla del coche se le
// cuelga un "modificador" de Spark (dyno, corre en la tarjeta gráfica) que, punto a punto, mira si su centro cae dentro del cilindro
// de una rueda y, si cae, lo gira alrededor del eje de esa rueda (rodar) y, en las delanteras, alrededor de la vertical que pasa
// por su centro (dirección). Se gira el centro del punto y también su orientación. Lo que no cae en un cilindro no se toca.
//
// Dentro del cilindro hay tres clases de puntos:
//   - llanta y radios: ruedan y giran con la dirección;
//   - lo que queda dentro de la llanta por detrás de los radios (disco y pinza de freno): solo gira con la dirección, no rueda;
//   - el neumático: gira con la dirección y, salvo que se pida (neumatico: true), NO rueda. Es un aro negro igual en toda la vuelta,
//     así que no se nota que esté quieto, y en cambio al rodarlo se ve dar vueltas todo lo que el escaneo no tiene redondo: el
//     corte plano de abajo (donde se quitó el suelo), restos claros de suelo pegados y los brillos.
//
// Todo se da en metros y en el sistema del coche (largo sobre X con el frontal hacia +X, suelo en y = 0, derecha del coche +Z).
// "aCoche" es la matriz que lleva los puntos de la malla a ese sistema (en unidades del modelo) y "metro" cuántas unidades es un metro.
//
// Uso:
//   const ruedas = iniciaRuedas({ THREE, dyno, pide, metro: 0.9, ficha, aCoche: colocar, mallas: () => [...] , ruedas: [medidas de cada rueda] });
//   ruedas.avanza(0.05);        // el coche avanza 5 cm: las ruedas giran lo que toca (negativo = marcha atrás)
//   ruedas.direccion(20);       // dirección 20° a la derecha (negativo = izquierda; null = como se escaneó)
//   ruedas.rueda(Math.PI / 2);  // pone el ángulo de rodadura a mano
//   ruedas.sigue(x, z, giro);   // para las maniobras: se le da dónde está el coche en cada paso (lo mismo que a mueveCoche) y él solo
//                               // saca cuánto ha avanzado (ruedan) y cuánto curva (giran). Con (0, 0, 0) vuelve a como estaba.
//   ruedas.activa(false);       // deja el coche como se escaneó, sin tocar

export function iniciaRuedas({ THREE, dyno, pide = () => {}, metro = 0.9, ficha = {}, aCoche = null, mallas = () => [], ruedas: medidas = null,
  margen = 0.02,          // cuánto más grande que la rueda es el cilindro, en el radio (m)
  medioAncho = 0.135,     // medio ancho del cilindro (m): medio neumático más margen
  radioLlanta = 0.185,    // por dentro de este radio solo rueda lo que está por fuera de "fondo" (los radios); lo de detrás es freno
  fondo = 0.025,          // desde el plano medio del neumático hacia fuera (m): a partir de aquí son radios y tapa de la llanta
  bordeLlanta = 0.222,    // radio del borde de la llanta (m): de aquí hacia fuera es neumático
  neumatico = false       // true = el neumático también rueda
} = {}) {
  const GRAD = Math.PI / 180;
  const radio = (ficha.rueda || 0.632) / 2;
  const batalla = ficha.batalla || 2.76, viaDel = ficha.viaDel || 1.5, viaTras = ficha.viaTras || viaDel;
  const topeDentro = ficha.ruedaDentro || 40, topeFuera = ficha.ruedaFuera || 33;
  // Con la dirección girada la rueda de dentro gira más que la de fuera. Se usa la relación de los dos topes de la ficha:
  // cot(fuera) - cot(dentro) = k, que vale para todo el recorrido y da justo los dos ángulos reales con el volante a tope.
  const kAckermann = 1 / Math.tan(topeFuera * GRAD) - 1 / Math.tan(topeDentro * GRAD);

  // Las cuatro ruedas. Si no se dan medidas del escaneo se ponen las de la ficha, con el eje recto.
  const xDel = (ficha.largo || 4.52) / 2 - (ficha.volDel || 0.755), xTras = xDel - batalla;
  const DE_FICHA = [
    { nombre: "delantera derecha", c: [xDel, radio, viaDel / 2], eje: [0, 0, 1], lado: 1, delantera: true },
    { nombre: "delantera izquierda", c: [xDel, radio, -viaDel / 2], eje: [0, 0, 1], lado: -1, delantera: true },
    { nombre: "trasera derecha", c: [xTras, radio, viaTras / 2], eje: [0, 0, 1], lado: 1, delantera: false },
    { nombre: "trasera izquierda", c: [xTras, radio, -viaTras / 2], eje: [0, 0, 1], lado: -1, delantera: false }
  ];
  const RUEDAS = (medidas || DE_FICHA).map((r) => Object.assign({}, r));

  // Del sistema del coche (metros) al de la malla
  const aMalla = aCoche ? aCoche.clone().invert() : new THREE.Matrix4();
  const escala = aCoche ? aCoche.getMaxScaleOnAxis() : 1;       // unidades del coche por unidad de la malla
  const uni = metro / escala;                                   // unidades de la malla por metro
  const giroMalla = new THREE.Matrix3().setFromMatrix4(aMalla);
  const dirMalla = (v) => new THREE.Vector3(v[0], v[1], v[2]).applyMatrix3(giroMalla).normalize();
  const VERTICAL = dirMalla([0, 1, 0]);

  // Lo que recibe la tarjeta gráfica: por rueda, centro (y lado en w), eje, giro de dirección y giro completo (dirección + rodar)
  const uMedidas = dyno.dynoVec4(new THREE.Vector4(), "medidas");
  const uRodar = dyno.dynoFloat(0, "rodar");                    // radio hasta el que los puntos ruedan
  const U = RUEDAS.map((r, i) => ({
    c: dyno.dynoVec4(new THREE.Vector4(), "c" + i),
    e: dyno.dynoVec3(new THREE.Vector3(), "e" + i),
    g: dyno.dynoVec4(new THREE.Vector4(0, 0, 0, 1), "g" + i),
    t: dyno.dynoVec4(new THREE.Vector4(0, 0, 0, 1), "t" + i)
  }));
  function ponMedidas() {
    uMedidas.value.set((radio + margen) * uni, medioAncho * uni, radioLlanta * uni, fondo * uni);
    uRodar.value = (neumatico ? radio + margen : bordeLlanta) * uni;
    RUEDAS.forEach((r, i) => {
      const c = new THREE.Vector3(r.c[0] * metro, r.c[1] * metro, r.c[2] * metro).applyMatrix4(aMalla);
      U[i].c.value.set(c.x, c.y, c.z, r.lado);
      r.ejeMalla = dirMalla(r.eje);
      U[i].e.value.copy(r.ejeMalla);
      // ángulo de dirección con el que se escaneó esta rueda (+ a la derecha), sacado de su eje
      const n = new THREE.Vector3(r.eje[0], r.eje[1], r.eje[2]).normalize();
      r.escaneo = Math.atan2(-n.x, n.z) / GRAD;
    });
  }
  ponMedidas();

  const GLSL = dyno.unindent(`
    vec3 rdGira(vec4 q, vec3 v) {
      vec3 t = 2.0 * cross(q.xyz, v);
      return v + q.w * t + cross(q.xyz, t);
    }
    vec4 rdCuat(vec4 a, vec4 b) {
      return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz));
    }
    // m = (radio del cilindro, medio ancho, radio interior de la llanta, fondo de los radios); c.w = lado (+1 derecha, -1 izquierda)
    // rodar = radio hasta el que los puntos ruedan (más allá, el neumático, solo giran con la dirección)
    bool rdRueda(inout vec3 centro, inout vec4 cuat, vec4 c, vec3 eje, vec4 qGiro, vec4 qTodo, vec4 m, float rodar) {
      vec3 d = centro - c.xyz;
      float a = dot(d, eje);
      if (abs(a) > m.y) return false;
      float r2 = dot(d, d) - a * a;
      if (r2 > m.x * m.x) return false;
      vec4 q = (r2 < rodar * rodar && (r2 > m.z * m.z || a * c.w > m.w)) ? qTodo : qGiro;
      centro = c.xyz + rdGira(q, d);
      cuat = rdCuat(q, cuat);
      return true;
    }
  `);
  function modificador() {
    return dyno.dynoBlock({ gsplat: dyno.Gsplat }, { gsplat: dyno.Gsplat }, ({ gsplat }) => {
      const inTypes = { gsplat: dyno.Gsplat, medidas: "vec4", rodar: "float" }, inputs = { gsplat, medidas: uMedidas, rodar: uRodar };
      U.forEach((u, i) => {
        inTypes["c" + i] = "vec4"; inTypes["e" + i] = "vec3"; inTypes["g" + i] = "vec4"; inTypes["t" + i] = "vec4";
        inputs["c" + i] = u.c; inputs["e" + i] = u.e; inputs["g" + i] = u.g; inputs["t" + i] = u.t;
      });
      const paso = new dyno.Dyno({
        inTypes, outTypes: { gsplat: dyno.Gsplat }, inputs,
        globals: () => [dyno.defineGsplat, GLSL],
        statements: ({ inputs: e, outputs: s }) => {
          if (!s.gsplat || !e.gsplat) return [];
          const g = s.gsplat;
          const pruebas = U.map((u, i) => `rdRueda(${g}.center, ${g}.quaternion, ${e["c" + i]}, ${e["e" + i]}, ${e["g" + i]}, ${e["t" + i]}, ${e.medidas}, ${e.rodar})`);
          return [`${g} = ${e.gsplat};`, `if (isGsplatActive(${g}.flags)) {`, `  bool rdHecho = ${pruebas.join(" || ")};`, "}"];
        }
      });
      return { gsplat: paso.outputs.gsplat };
    });
  }

  // ---------- Estado ----------
  let activo = true;
  let angulo = 0;             // rodadura, en radianes (+ = el coche avanza)
  let grados = null;          // dirección pedida: ángulo de la rueda de dentro, + a la derecha; null = como se escaneó
  let pareja = null;          // ángulos de las dos delanteras [derecha, izquierda] cuando se piden por radio de giro o uno a uno
  let seguida = null;         // dirección sacada del movimiento del coche (maniobras); manda sobre la pedida mientras dura
  let poseAnt = null, volante = 0;
  // radio que describe el centro del eje trasero con el volante a tope (del diámetro de giro de la ficha, o de los ángulos de rueda)
  const radioTope = ficha.giro ? Math.sqrt(Math.max(0.01, Math.pow(ficha.giro / 2, 2) - batalla * batalla)) - viaDel / 2
    : batalla / Math.tan(topeDentro * GRAD) + viaDel / 2;
  const puestas = new Set();  // mallas que ya llevan el modificador
  const qG = new THREE.Quaternion(), qR = new THREE.Quaternion(), qT = new THREE.Quaternion();

  // Ángulo de cada delantera (+ a la derecha) para un ángulo pedido de la rueda de dentro
  function angulosDe(g) {
    const a = Math.min(Math.abs(g), topeDentro) * GRAD, s = Math.sign(g);
    if (a < 1e-6) return [0, 0];
    const fuera = Math.atan(1 / (1 / Math.tan(a) + kAckermann));
    return s > 0 ? [s * a / GRAD, s * fuera / GRAD] : [s * fuera / GRAD, s * a / GRAD];       // [derecha, izquierda]
  }
  function pon() {
    const par = seguida !== null ? angulosDe(seguida) : pareja || (grados === null ? null : angulosDe(grados));
    RUEDAS.forEach((r, i) => {
      // dirección: giro alrededor de la vertical, respecto a como se escaneó la rueda (+ a la derecha = giro negativo sobre Y)
      const quiere = !activo || !r.delantera || !par ? null : par[r.lado > 0 ? 0 : 1];
      if (quiere === null) qG.identity(); else qG.setFromAxisAngle(VERTICAL, -(quiere - r.escaneo) * GRAD);
      // rodar: alrededor del eje con el que se escaneó la rueda (avanzar = la parte de arriba va hacia delante)
      qR.setFromAxisAngle(r.ejeMalla, activo ? -angulo : 0);
      qT.multiplyQuaternions(qG, qR);
      U[i].g.value.set(qG.x, qG.y, qG.z, qG.w);
      U[i].t.value.set(qT.x, qT.y, qT.z, qT.w);
      r.ahora = quiere === null ? r.escaneo : quiere;
    });
    for (const m of puestas) m.updateVersion();
    pide();
  }
  // Cuelga el modificador de las mallas del coche que aún no lo llevan (las de "Más detalle" llegan más tarde)
  function revisa() {
    let nuevas = 0;
    for (const m of mallas()) {
      if (!m || puestas.has(m) || typeof m.updateGenerator !== "function") continue;
      m.objectModifiers = (m.objectModifiers || []).concat(modificador());
      m.updateGenerator();
      puestas.add(m); nuevas++;
    }
    for (const m of puestas) if (!m.parent) puestas.delete(m);      // las que se han quitado de la escena
    if (nuevas) pide();
    return nuevas;
  }
  revisa();

  const api = {
    RUEDAS, radio,
    revisa,
    // ángulo de rodadura a mano, en radianes (+ = hacia delante)
    rueda(angRad) { angulo = angRad % (2 * Math.PI); pon(); },
    // el coche avanza tantos metros (negativo = marcha atrás). "tope" (opcional, radianes) limita lo que gira en una sola llamada:
    // a velocidad de carretera la rueda da más de un radio de llanta por fotograma y, sin límite, parece ir despacio o hacia atrás.
    avanza(metros, tope = 0) {
      let a = metros / radio;
      if (tope > 0) a = tope * Math.tanh(a / tope);
      angulo = (angulo + a) % (2 * Math.PI);
      pon();
    },
    // dirección en grados de la rueda de dentro, + a la derecha, hasta el tope de la ficha; null = como se escaneó
    direccion(g) { pareja = null; grados = g === null || g === undefined ? null : Math.max(-topeDentro, Math.min(topeDentro, g)); pon(); return api.estado(); },
    // dirección para trazar un círculo de ese radio (m, medido al centro del eje trasero; + = a la derecha). 0 o Infinity = recto
    direccionRadio(r) {
      if (!r || !isFinite(r)) return api.direccion(0);
      const s = Math.sign(r), R = Math.max(Math.abs(r), viaDel / 2 + 0.5);
      const dentro = Math.min(Math.atan(batalla / (R - viaDel / 2)) / GRAD, topeDentro), fuera = Math.min(Math.atan(batalla / (R + viaDel / 2)) / GRAD, topeFuera);
      grados = s * dentro;
      pareja = s > 0 ? [dentro, fuera] : [-fuera, -dentro];
      pon(); return api.estado();
    },
    // dirección dando el ángulo de cada delantera (grados, + a la derecha), por si quien llama ya los tiene calculados
    direccionRuedas(derecha, izquierda) { pareja = [derecha, izquierda]; grados = Math.abs(derecha) > Math.abs(izquierda) ? derecha : izquierda; pon(); return api.estado(); },
    // Para las maniobras: se le da la posición del coche en cada paso (metros y radianes, lo mismo que recibe mueveCoche) y de un paso
    // al siguiente saca lo que ha avanzado (las ruedas ruedan eso, hacia delante o hacia atrás) y cuánto curva (dirección).
    // Con (0, 0, 0), el coche en su sitio, deja de seguir y la dirección vuelve a la que estaba puesta.
    // Si se da "vol" (volante de -1 a 1, + derecha: lo da quien conduce a mano), la dirección es esa en vez de deducirse de la curva.
    sigue(x, z, giro, vol) {
      if (!x && !z && !giro && vol === undefined) { if (poseAnt || seguida !== null) { poseAnt = null; seguida = null; volante = 0; pon(); } return; }
      if (poseAnt) {
        const s = (x - poseAnt.x) * Math.cos(poseAnt.giro) - (z - poseAnt.z) * Math.sin(poseAnt.giro);      // avance a lo largo del coche
        let dg = giro - poseAnt.giro; while (dg > Math.PI) dg -= 2 * Math.PI; while (dg < -Math.PI) dg += 2 * Math.PI;
        if (Math.abs(s) > 1e-4 && Math.abs(s) < 0.6) {
          const f = Math.max(-1, Math.min(1, -(dg / s) * radioTope));      // -1 a 1: cuánto volante pide esa curva (+ derecha)
          volante += (f - volante) * 0.35;                                 // suavizado, para que no dé latigazos
          angulo = (angulo + s / radio) % (2 * Math.PI);
        }
      }
      if (vol !== undefined) volante = vol;
      poseAnt = { x, z, giro };
      seguida = Math.abs(volante) < 0.02 ? 0 : volante * topeDentro;
      pon();
    },
    activa(si) { activo = !!si; pon(); },
    estado: () => ({ activo, rodadura: angulo, direccion: seguida !== null ? seguida : grados, siguiendo: seguida !== null, ruedas: RUEDAS.map((r) => ({ nombre: r.nombre, grados: r.ahora, escaneo: r.escaneo })), mallas: puestas.size }),
    // para calibrar: cambia medidas del cilindro o de una rueda sobre la marcha
    ajusta(cambios = {}) {
      if (cambios.margen !== undefined) margen = cambios.margen;
      if (cambios.medioAncho !== undefined) medioAncho = cambios.medioAncho;
      if (cambios.radioLlanta !== undefined) radioLlanta = cambios.radioLlanta;
      if (cambios.fondo !== undefined) fondo = cambios.fondo;
      if (cambios.bordeLlanta !== undefined) bordeLlanta = cambios.bordeLlanta;
      if (cambios.neumatico !== undefined) neumatico = !!cambios.neumatico;
      if (cambios.rueda !== undefined) Object.assign(RUEDAS[cambios.rueda], cambios.datos);
      ponMedidas(); pon();
      return { margen, medioAncho, radioLlanta, fondo, bordeLlanta, neumatico };
    }
  };
  pon();
  return api;
}
