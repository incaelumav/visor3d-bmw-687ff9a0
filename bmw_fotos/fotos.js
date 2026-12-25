// Fotos reales dentro del visor 3D.
//
// De cada foto se sabe desde dónde se hizo, hacia dónde miraba y con qué lente (fotos/fotos.json). Con eso la foto se cuelga
// en el espacio como un cartel plano delante de su cámara: vista desde el punto exacto donde estuvo la cámara, casa con el 3D
// en cualquier dirección y con cualquier zoom. Todo lo demás son maneras distintas de llevar al usuario hasta ese punto:
//
//   iman    te mueves en el 3D; al parar cerca de una foto, la vista se desliza hasta ella y el render se funde con la foto
//   saltos  al tocar el círculo de una zona entras en sus fotos y, arrastrando o con las flechas, saltas de una a la vecina
//   puntos  salen puntitos donde hubo cámara; al tocar uno se vuela hasta esa foto
//   lupa    sigues libre en el 3D; tocas una parte y dentro de un círculo se ve la foto real deformada para tu punto de vista
//   combo   imán y saltos juntos (la opción recomendada): el círculo de la zona lleva a su foto y las flechas saltan entre todas
//   burbuja   al tocar el círculo de una zona se sigue en el 3D y a un lado sale una burbuja: la pieza en el centro y un punto por
//             cada foto, colocado desde donde se hizo. Se gira arrastrando, se elige un punto y "Ver esta foto" pone la foto real
//   burbujon  lo mismo, pero la burbuja se dibuja grande alrededor de la propia pieza
//             (en los dos, sin ninguna zona abierta la burbuja es la del objeto entero, con todas sus fotos alrededor; el panel
//             se cambia de sitio arrastrándolo por el título)
//
// El botón "Ver puntos" esconde de golpe todos los puntos (círculos de las zonas y cámaras) o los enseña todos.
//
// En la dirección de la página, ?fotos=iman (o saltos, puntos, lupa, combo) abre ya con esa manera puesta.
//
// Al entrar por el círculo de un punto, la foto llega ya ampliada y centrada en ese punto (si es una foto general, hecha de
// lejos, el punto ocuparía solo un trocito); al saltar a la foto vecina se sigue mirando al mismo punto.
// Con una foto puesta: la rueda o el pellizco amplían la foto (sin mover la cámara) hasta su resolución completa; ampliada,
// arrastrar la recorre. El fondo de la foto se quita con la silueta del objeto, así sigue viéndose el escenario elegido.
//
// Los puntos de interés que el visor no tiene como zona (el interior, la tapa por dentro, la bola...) vienen en la lista con
// "circulo": este módulo les pone su círculo mientras "Fotos reales" está encendido.

const NOMBRES = { iman: "1 · Imán", saltos: "2 · Saltos", puntos: "3 · Puntos", lupa: "4 · Lupa", combo: "5 · Imán + saltos", burbuja: "6 · Burbuja", burbujon: "7 · Burbuja grande" };
const PISTAS = {
  iman: "Acércate a una zona y para: la vista se encaja sola en la foto real más cercana. Rueda o pellizco amplían la foto; al girar vuelve el 3D.",
  saltos: "Toca el círculo de una zona para entrar en sus fotos reales. Arrastra o usa las flechas para saltar de una foto a la vecina.",
  puntos: "Cada punto blanco es una foto real. Tócalo para verla desde donde se hizo.",
  lupa: "Toca cualquier parte del flycase: dentro del círculo se ve la foto real de esa parte.",
  combo: "Toca el círculo de una zona, o acércate y para: la vista se encaja en la foto real. Con las flechas saltas a las fotos vecinas.",
  burbuja: "La burbuja tiene un punto por cada foto real, puesto desde donde se hizo. Arrástrala para girar, toca un punto y pulsa Ver esta foto. El círculo de una zona abre la burbuja de esa pieza.",
  burbujon: "La burbuja rodea el objeto: cada punto es una foto real. Gira la vista, toca un punto y pulsa Ver esta foto. El círculo de una zona abre la burbuja de esa pieza."
};
const ESTILO = `
#fotosBarra { position: fixed; top: 96px; left: 0; right: 0; display: flex; gap: 6px; padding: 0 16px; overflow-x: auto; justify-content: safe center; scrollbar-width: none; pointer-events: none; }
#fotosBarra::-webkit-scrollbar { display: none; }
#fotosBarra button { pointer-events: auto; min-height: 36px; padding: 4px 12px; font-size: 13px; white-space: nowrap; border-radius: 999px; flex: none; }
body.conFotos #volver { top: 146px; }
body.caminando #fotosBarra, body.caminando #fotosBoton, body.caminando #fotoHud { display: none !important; }
#fotoHud { position: fixed; left: 50%; bottom: 150px; transform: translateX(-50%); display: flex; align-items: center; gap: 6px; padding: 6px 8px; border: 1px solid var(--linea); border-radius: 14px; background: var(--panel); max-width: calc(100vw - 16px); }
#fotoHud button { min-height: 40px; min-width: 40px; padding: 4px 10px; font-size: 15px; white-space: nowrap; flex: none; }
@media (max-width: 480px) { #fotoHud { gap: 4px; padding: 5px; } #fotoHud button { min-width: 36px; padding: 4px 7px; font-size: 14px; } #fotoHud span { font-size: 12px; padding: 0 2px; } }
#fotoHud span { font-size: 13px; color: var(--tenue); white-space: nowrap; padding: 0 4px; font-variant-numeric: tabular-nums; flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
#fotoPuntos { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
.camarita { position: absolute; left: 0; top: 0; width: 34px; height: 34px; min-height: 0; margin: -17px 0 0 -17px; padding: 0; border: 0; border-radius: 50%; background: none; pointer-events: auto; }
.camarita::after { content: ""; position: absolute; inset: 11px; border-radius: 50%; background: #fff; border: 2px solid rgba(20, 23, 26, 0.85); }
.camarita:hover::after, .camarita:focus-visible::after { background: var(--acento); }
#fotoAro { position: fixed; left: 0; top: 0; border: 2px solid var(--acento); border-radius: 50%; pointer-events: none; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5); }
.zona.conFoto::after { background: rgba(255, 178, 36, 0.45); }
#fotoBurbuja { position: fixed; right: 12px; bottom: 96px; width: 218px; padding: 8px 10px 10px; border: 1px solid var(--linea); border-radius: 16px; background: var(--panel); box-sizing: border-box; }
#fotoBurbuja .titulo { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--tenue); margin: 0 0 2px 2px; cursor: move; touch-action: none; user-select: none; -webkit-user-select: none; }
#fotoBurbuja .titulo span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#fotoBurbuja .cierra { min-height: 28px; min-width: 28px; padding: 0; font-size: 13px; border-radius: 50%; flex: none; }
#fotoBurbuja canvas { display: block; width: 196px; height: 196px; touch-action: none; cursor: grab; }
#fotoBurbuja.grande canvas { display: none; }
#fotoBurbuja .ficha { display: flex; gap: 10px; align-items: center; margin-top: 4px; font-size: 13px; line-height: 1.35; }
#fotoBurbuja .ficha img { width: 64px; height: 64px; border-radius: 10px; object-fit: cover; border: 1px solid var(--linea); background: #000; flex: none; }
#fotoBurbuja .ficha small { color: var(--tenue); font-size: 12px; }
#fotoBurbuja .botones { display: flex; gap: 6px; margin-top: 8px; }
#fotoBurbuja .botones button { flex: 1; min-height: 40px; padding: 4px 6px; font-size: 14px; }
#fotoBurbujon { position: fixed; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
body.caminando #fotoBurbuja, body.caminando #fotoBurbujon, body.caminando #puntosBoton { display: none !important; }
body.sinPuntos #zonas, body.sinPuntos #fotoPuntos { display: none !important; }
@media (max-width: 560px) { #fotoBurbuja { width: 146px; right: 6px; padding: 4px 7px 7px; border-radius: 14px; } #fotoBurbuja canvas { width: 130px; height: 130px; } #fotoBurbuja .titulo { font-size: 12px; } #fotoBurbuja .ficha { font-size: 12px; margin-top: 0; } #fotoBurbuja .ficha img { display: none; } #fotoBurbuja .botones { flex-direction: column; gap: 4px; margin-top: 5px; } #fotoBurbuja .botones button { font-size: 13px; min-height: 32px; } }
@media (orientation: landscape) and (max-height: 520px) { #fotoBurbuja { width: 150px; padding: 5px 7px 7px; } #fotoBurbuja canvas { width: 134px; height: 134px; } #fotoBurbuja .ficha img { display: none; } #fotoBurbuja .ficha { font-size: 12px; margin-top: 0; } #fotoBurbuja .botones { margin-top: 4px; flex-direction: column; gap: 4px; } #fotoBurbuja .botones button { min-height: 32px; font-size: 13px; } }
@media (orientation: landscape) and (max-height: 520px) {
  #fotosBarra { top: 88px; }
}
`;

export async function iniciaFotos(v) {
  const T = v.THREE, { camara, mandos, lienzo, escena } = v;
  let datos;
  try {
    const r = await fetch("fotos/fotos.json");
    if (!r.ok) return null;
    datos = await r.json();
  } catch (err) { return null; }                 // esta página no trae fotos: no se enseña nada
  if (!datos.zonas || !datos.zonas.length) return null;

  // ---------- Estado ----------
  let modoF = "no";
  let actual = null;                // foto puesta: { mont, zona, k, f, prof, mira }  (mira = el punto de interés al que se entró, o null)
  let vuelo = null;                 // movimiento en curso hacia una foto
  let pedido = null;                // foto que se está bajando para volar a ella
  let zoom = 1;                     // ampliación de la foto (1 = campo de visión normal del visor)
  let guinada = 0, cabeceo = 0;     // hacia dónde se mira con la foto ampliada
  let base = null;                  // en fotos hechas muy desde arriba (o abajo): la orientación de la propia foto; guinada y cabeceo se cuentan desde ella
  let enderezando = false;          // al salir de una de esas fotos, el horizonte vuelve a su sitio poco a poco
  let armado = false;               // el imán solo salta después de que el usuario haya movido la vista
  let vetada = null;                // la foto de la que se acaba de salir: el imán no vuelve a ella hasta que uno se aleja
  let sinIman = false;              // se salió a propósito ("Seguir en 3D"): el imán no coge ninguna foto hasta alejarse de esa
  let ultimoCambio = 0;
  let lupa = null;                  // { P, mont, f, pedida, t }
  let burbuja = null;               // la burbuja abierta: { entera, tapa, nombre, P, cam: [{ k, f, dir, dist, zona, kz }], elegida, pant, clave }
  let sinBurbuja = false;           // se cerró a propósito la burbuja del objeto entero: no vuelve sola
  let posB = null;                  // sitio del panel de la burbuja si se ha movido a mano
  let viaje = null;                 // movimiento de la cámara por el 3D (llegar a la pieza, girar hasta un punto de la burbuja)
  let verPuntos = null;             // botón "Ver puntos": null = como siempre, false = todos escondidos, true = todos a la vista (cámaras incluidas)
  const esBurbuja = () => modoF === "burbuja" || modoF === "burbujon";
  const punteros = new Map();
  const uLupa = { value: new T.Vector4(0, 0, 1, 0) };
  const ARRIBA = new T.Vector3(0, 1, 0), tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const EJE_Z = new T.Vector3(0, 0, 1), qTmp = new T.Quaternion(), eTmp = new T.Euler();
  // Una foto hecha mirando muy hacia abajo no tiene horizonte: si la cámara del visor se empeña en llevarlo derecho, la foto sale
  // girada en pantalla. En esas fotos la cámara coge el giro de la propia foto, y se ve tal como se encuadró.
  function alabeoDe(f) {
    const w = T.MathUtils.smoothstep(Math.abs(f.fre.y), 0.5, 0.8);
    if (w === 0) return 0;
    qTmp.setFromRotationMatrix(new T.Matrix4().lookAt(f.Cw, tmp.copy(f.Cw).add(f.fre), ARRIBA));
    const up0 = new T.Vector3(0, 1, 0).applyQuaternion(qTmp), der0 = new T.Vector3(1, 0, 0).applyQuaternion(qTmp);
    return w * Math.atan2(f.aba.dot(der0), -f.aba.dot(up0));          // el "arriba" de la foto es -aba
  }
  function direccion() {             // de la dirección de la cámara a guinada y cabeceo (desde la foto, si lleva su propio giro)
    camara.getWorldDirection(tmp);
    if (base) tmp.applyQuaternion(qTmp.copy(base).invert());
    guinada = Math.atan2(-tmp.x, -tmp.z); cabeceo = Math.asin(limita(tmp.y, -1, 1));
  }
  const limita = T.MathUtils.clamp;
  const TALLA = v.talla || 1;       // las distancias de abajo están pensadas para un objeto de un metro; en uno mayor se estiran
  const zonasDe = (tapa) => datos.zonas.filter((z) => z.tapa === tapa);

  // ---------- Botones ----------
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: ESTILO }));
  const crea = (etiqueta, props, padre) => { const e = Object.assign(document.createElement(etiqueta), props); (padre || document.body).appendChild(e); return e; };
  const boton = crea("button", { type: "button", id: "fotosBoton", textContent: "Fotos reales" }, document.getElementById("vistas"));
  boton.setAttribute("aria-pressed", "false");
  const barra = crea("div", { id: "fotosBarra", hidden: true });
  barra.setAttribute("role", "group"); barra.setAttribute("aria-label", "Manera de ver las fotos reales");
  const pildoras = {};
  for (const m in NOMBRES) { pildoras[m] = crea("button", { type: "button", textContent: NOMBRES[m] }, barra); pildoras[m].dataset.modo = m; pildoras[m].setAttribute("aria-pressed", "false"); }
  const hud = crea("div", { id: "fotoHud", hidden: true });
  const flechas = {};
  for (const [d, signo, nombre] of [["izq", "◀", "Foto de la izquierda"], ["arr", "▲", "Foto de arriba"], ["aba", "▼", "Foto de abajo"], ["der", "▶", "Foto de la derecha"]]) {
    flechas[d] = crea("button", { type: "button", textContent: signo }, hud); flechas[d].setAttribute("aria-label", nombre); flechas[d].dataset.salto = d;
  }
  const textoHud = crea("span", {}, hud);
  const botonSalir = crea("button", { type: "button", textContent: "Seguir en 3D" }, hud);
  const capaPuntos = crea("div", { id: "fotoPuntos" });
  const capaZonas = document.getElementById("zonas");
  if (capaZonas) capaZonas.after(capaPuntos);          // debajo de los botones, como los círculos del visor
  const aro = crea("div", { id: "fotoAro", hidden: true });
  const botonPuntos = crea("button", { type: "button", id: "puntosBoton", textContent: "Ver puntos" }, document.getElementById("vistas"));
  botonPuntos.setAttribute("aria-pressed", "true");
  const lienzoG = crea("canvas", { id: "fotoBurbujon", hidden: true });          // la burbuja grande, alrededor de la pieza
  capaPuntos.after(lienzoG);
  const panelB = crea("div", { id: "fotoBurbuja", hidden: true });
  const tituloB = crea("div", { className: "titulo" }, panelB), nombreB = crea("span", {}, tituloB);
  tituloB.title = "Arrastra para mover la burbuja";
  const cierraB = crea("button", { type: "button", className: "cierra", textContent: "✕" }, tituloB);
  cierraB.setAttribute("aria-label", "Cerrar la burbuja");
  const lienzoB = crea("canvas", {}, panelB);                                   // la burbuja de un lado
  lienzoB.setAttribute("aria-label", "Burbuja: arrastra para girar la vista, toca un punto para elegir una foto");
  const fichaB = crea("div", { className: "ficha" }, panelB), miniB = crea("img", { alt: "" }, fichaB), textoB = crea("div", {}, fichaB);
  const botonesB = crea("div", { className: "botones" }, panelB);
  const verB = crea("button", { type: "button", textContent: "Ver esta foto" }, botonesB), seguirB = crea("button", { type: "button", textContent: "Seguir en 3D" }, botonesB);
  verB.setAttribute("aria-pressed", "true");
  const ACENTO = getComputedStyle(document.body).getPropertyValue("--acento").trim() || "#ffb224";
  for (const z of datos.zonas) if (v.ZONAS[z.indice]) v.ZONAS[z.indice].boton.classList.add("conFoto");

  // ---------- Círculos de los puntos que solo existen como foto ----------
  const circulos = [];
  for (const zona of datos.zonas) if (zona.circulo) {
    const b = crea("button", { type: "button", className: "zona conFoto", hidden: true }, capaPuntos);
    b.setAttribute("aria-label", "Foto real de " + zona.nombre);
    b.addEventListener("click", () => { if (esBurbuja()) abreBurbuja(zona); else vuelaA(zona, 0, puntoDe(zona)); });
    circulos.push({ zona, b, p: new T.Vector3(...zona.p), n: new T.Vector3(...zona.n), x: 0, y: 0 });
  }

  // ---------- La cámara de cada foto, en metros del visor ----------
  function foto(id) {
    const d = datos.fotos[id];
    if (d.listo) return d;
    const g = d.tapa === "abierta" ? v.grupoZonasAb : v.grupoZonas;
    g.updateWorldMatrix(true, false);
    const M = g.matrixWorld;
    d.id = id;
    d.Cw = new T.Vector3(...d.C).applyMatrix4(M);
    d.der = new T.Vector3(d.R[0], d.R[1], d.R[2]).transformDirection(M);
    d.aba = new T.Vector3(d.R[3], d.R[4], d.R[5]).transformDirection(M);
    d.fre = new T.Vector3(d.R[6], d.R[7], d.R[8]).transformDirection(M);
    d.escala = M.getMaxScaleOnAxis();
    d.listo = true;
    return d;
  }
  // El cartel: un rectángulo de la foto (en píxeles de la foto) colocado a "prof" metros delante de su cámara.
  function geometria(f, rect, prof) {
    const [ox, oy, w, h] = rect, pos = [], uv = [], uv1 = [];
    for (const [u, vv] of [[ox, oy], [ox + w, oy], [ox, oy + h], [ox + w, oy + h]]) {
      tmp.copy(f.Cw).addScaledVector(f.der, prof * (u - f.cx) / f.fx).addScaledVector(f.aba, prof * (vv - f.cy) / f.fy).addScaledVector(f.fre, prof);
      pos.push(tmp.x, tmp.y, tmp.z); uv.push((u - ox) / w, 1 - (vv - oy) / h); uv1.push(u / f.W, 1 - vv / f.H);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setAttribute("uv1", new T.Float32BufferAttribute(uv1, 2));      // la silueta cubre la foto entera
    g.setIndex([0, 2, 1, 1, 2, 3]);
    return g;
  }
  // Para la lupa: un trozo de la foto ("ventana", en píxeles) tendido sobre la cara tocada del objeto (plano por P con normal n).
  // Así la foto casa con el 3D desde cualquier punto de vista, siempre que esa cara sea plana. Va en rejilla porque el estirado no es uniforme.
  function parche(f, ventana, rect, plano) {
    const N = 20, pos = [], uv = [], uv1 = [], idx = [], d = new T.Vector3();
    const t0 = plano.n.dot(tmp.copy(plano.P).sub(f.Cw));
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const u = ventana[0] + (ventana[2] - ventana[0]) * i / N, w = ventana[1] + (ventana[3] - ventana[1]) * j / N;
      d.copy(f.fre).addScaledVector(f.der, (u - f.cx) / f.fx).addScaledVector(f.aba, (w - f.cy) / f.fy);
      let k = t0 / plano.n.dot(d);
      if (!(k > 0) || k > plano.z * 6) k = plano.z * 6;            // rayos que no llegan a tocar la cara: lejos, fuera del círculo
      pos.push(f.Cw.x + d.x * k, f.Cw.y + d.y * k, f.Cw.z + d.z * k);
      uv.push((u - rect[0]) / rect[2], 1 - (w - rect[1]) / rect[3]); uv1.push(u / f.W, 1 - w / f.H);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setAttribute("uv1", new T.Float32BufferAttribute(uv1, 2));
    g.setIndex(idx);
    return g;
  }
  function material(tex, silueta) {
    const m = new T.MeshBasicMaterial({ map: tex, alphaMap: silueta, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide });
    m.onBeforeCompile = (sh) => {          // la lupa: fuera de un círculo de la pantalla la foto no se pinta
      sh.uniforms.lupa = uLupa;
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 lupa;")
        .replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\n\tif (lupa.w > 0.5) diffuseColor.a *= 1.0 - smoothstep(lupa.z * 0.9, lupa.z, distance(gl_FragCoord.xy, lupa.xy));");
    };
    return m;
  }
  // Texturas: se guardan unas pocas y se sueltan las más viejas (en móvil, menos).
  const cargador = new T.TextureLoader(), guardadas = new Map();
  function textura(url, color) {
    let e = guardadas.get(url);
    if (!e) {
      e = { uso: 0, t: null };
      e.p = cargador.loadAsync("fotos/" + url).then((t) => {
        if (color) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, v.renderer.capabilities.getMaxAnisotropy()); } else t.channel = 1;
        e.t = t; return t;
      });
      e.p.catch(() => guardadas.delete(url));
      guardadas.set(url, e);
    }
    e.uso = performance.now();
    return e.p;
  }
  function sueltaTexturas() {
    const tope = v.MOVIL ? 7 : 24;
    if (guardadas.size <= tope) return;
    const enUso = new Set();
    for (const m of [actual && actual.mont, vuelo && vuelo.entra, lupa && lupa.mont]) if (m) for (const u of m.urls) enUso.add(u);
    const viejas = [...guardadas].filter(([u, e]) => e.t && !enUso.has(u)).sort((a, b) => a[1].uso - b[1].uso);
    while (guardadas.size > tope && viejas.length) { const [u, e] = viejas.shift(); e.t.dispose(); guardadas.delete(u); }
  }
  // Monta una foto en la escena: la foto entera a un tercio y, encima, el recorte a resolución completa cuando llega.
  async function monta(f, entrada, prof, plano) {
    const [tc, tm] = await Promise.all([textura(f.c, true), textura(f.m, false)]);
    const grupo = new T.Group(), tinte = v.tinte();
    const mc = new T.Mesh(plano ? parche(f, plano.ventana, [0, 0, f.W, f.H], plano) : geometria(f, [0, 0, f.W, f.H], prof), material(tc, tm));
    mc.renderOrder = 20; mc.frustumCulled = false; mc.material.color.setRGB(tinte[0], tinte[1], tinte[2]);
    grupo.add(mc); grupo.visible = false; escena.add(grupo);
    const mont = { f, entrada, grupo, mats: [mc.material], op: 0, urls: [f.c, f.m], muerto: false, fino: false };
    let trozo = null;                               // en la lupa, la parte de la ventana que cae dentro del recorte fino
    if (entrada && plano) {
      const r = entrada.rect, w = plano.ventana;
      trozo = [Math.max(w[0], r[0]), Math.max(w[1], r[1]), Math.min(w[2], r[0] + r[2]), Math.min(w[3], r[1] + r[3])];
      if (trozo[2] - trozo[0] < 8 || trozo[3] - trozo[1] < 8) entrada = null;
    }
    if (entrada) {
      mont.urls.push(entrada.d);
      textura(entrada.d, true).then((td) => {
        if (mont.muerto) return;
        const md = new T.Mesh(plano ? parche(f, trozo, entrada.rect, plano) : geometria(f, entrada.rect, prof), material(td, tm));
        md.renderOrder = 21; md.frustumCulled = false; md.material.opacity = mont.op; md.material.color.copy(mc.material.color);
        grupo.add(md); mont.mats.push(md.material); mont.fino = true; refresca(); v.pide();
      }).catch(() => {});
    }
    return mont;
  }
  function ponOpacidad(mont, o) { mont.op = o; for (const m of mont.mats) m.opacity = o; mont.grupo.visible = o > 0.003; }
  function desmonta(mont) {
    mont.muerto = true; escena.remove(mont.grupo);
    for (const h of mont.grupo.children) { h.geometry.dispose(); h.material.dispose(); }
    sueltaTexturas();
  }

  // ---------- Ir a una foto y salir de ella ----------
  const puntoDe = (zona) => (zona.p ? new T.Vector3(...zona.p) : null);
  // ¿Sale ese punto en la foto, sin pegarse al borde?
  function saleEn(f, P) {
    const pc = tmp2.copy(P).sub(f.Cw), z = pc.dot(f.fre);
    if (z <= 0) return false;
    const u = f.fx * pc.dot(f.der) / z + f.cx, w = f.fy * pc.dot(f.aba) / z + f.cy;
    return u > 0.05 * f.W && u < 0.95 * f.W && w > 0.05 * f.H && w < 0.95 * f.H;
  }
  function vuelaA(zona, k, mira = null) {
    const ent = zona.fotos[k], f = foto(ent.foto), prof = ent.z * f.escala, ficha = (pedido = {});
    v.estado.textContent = "bajando la foto real…";
    monta(f, ent, prof).then((mont) => {
      if (pedido !== ficha || modoF === "no" || modoF === "lupa") { desmonta(mont); return; }       // llegó tarde
      pedido = null; viaje = null;
      if (vuelo) desmonta(vuelo.entra);
      v.suelta();                                 // fuera los topes de la zona: desde aquí manda la foto
      mandos.enabled = false;
      // Con un punto de interés: se llega mirándolo y con la ampliación justa para que en pantalla quepa medio metro alrededor
      // (una foto de cerca ya lo trae así y se queda entera).
      let hacia = tmp.copy(f.Cw).add(f.fre), z1 = 1;
      if (mira && saleEn(f, mira)) {
        const fondo = tmp2.copy(mira).sub(f.Cw).dot(f.fre), cabe = 2 * fondo * Math.tan(T.MathUtils.degToRad(camara.fov / 2)) * Math.min(1, camara.aspect);
        z1 = limita(cabe / (0.5 * TALLA), 1, zoomMaximoDe(f));
        if (z1 > 1.15) hacia = mira; else z1 = 1;
      } else mira = null;
      const q1 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(f.Cw, hacia, ARRIBA));
      const al = alabeoDe(f);
      if (al) q1.multiply(qTmp.setFromAxisAngle(EJE_Z, al));
      const lejos = camara.position.distanceTo(f.Cw) / TALLA;
      vuelo = { t0: performance.now(), dur: v.quieto ? 1 : limita(350 + lejos * 900, 450, 900), p0: camara.position.clone(), q0: camara.quaternion.clone(), p1: f.Cw, q1, z0: zoom, z1, mira, sale: actual ? actual.mont : null, entra: mont, zona, k, f, prof };
      v.pide();
    }).catch(() => { if (pedido === ficha) { pedido = null; v.estado.textContent = "no se ha podido bajar la foto"; } });
  }
  function encaja() {
    const { f, prof } = actual;
    const al = alabeoDe(f);
    enderezando = false;
    if (al) {
      base = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(f.Cw, tmp.copy(f.Cw).add(f.fre), ARRIBA)).multiply(qTmp.setFromAxisAngle(EJE_Z, al));
      camara.up.set(0, 1, 0).applyQuaternion(camara.quaternion);       // el mando de girar respeta el giro con el que se llegó
    } else { base = null; camara.up.copy(ARRIBA); }
    if (zoom > 1) mandos.target.copy(f.Cw).add(camara.getWorldDirection(tmp).multiplyScalar(prof));     // se llegó mirando a un punto, no al centro de la foto
    else mandos.target.copy(f.Cw).addScaledVector(f.fre, prof);
    mandos.minPolarAngle = 0.02; mandos.maxPolarAngle = Math.PI - 0.02;
    mandos.minAzimuthAngle = -Infinity; mandos.maxAzimuthAngle = Infinity;
    v.cabe(mandos.target, prof * 0.5);
    mandos.maxDistance = Math.max(mandos.maxDistance, prof * 1.2);
    mandos.enableZoom = false; mandos.enablePan = false;          // con la foto puesta, rueda y pellizco amplían la foto
    mandos.enabled = modoF !== "saltos";
    mandos.update();
    if (zoom > 1) {                                                // ampliada: la vista la lleva este módulo (arrastrar recorre la foto)
      direccion();
      mandos.enabled = false; orienta();
    }
    refresca();
  }
  // Devuelve el mando de siempre. Si la cámara quedó fuera de los ángulos normales, se le deja seguir desde ahí.
  function restaura() {
    mandos.enabled = true; mandos.enableZoom = true; mandos.enablePan = true;
    tmp.copy(camara.position).sub(mandos.target);
    const polar = Math.acos(limita(tmp.y / Math.max(tmp.length(), 1e-6), -1, 1));
    mandos.minPolarAngle = Math.min(0.25, polar); mandos.maxPolarAngle = Math.max(1.5, polar);
  }
  function sal(recoloca = true, aProposito = false) {
    pedido = null;
    if (aProposito && actual) sinIman = true;
    if (vuelo) { desmonta(vuelo.entra); vuelo = null; if (!actual) { restaura(); recoloca = true; } }
    if (zoom !== 1) { zoom = 1; camara.zoom = 1; camara.updateProjectionMatrix(); recoloca = true; }
    if (actual) {
      vetada = actual.f;
      if (base) { base = null; enderezando = true; }
      if (recoloca) mandos.target.copy(camara.position).add(camara.getWorldDirection(tmp).multiplyScalar(actual.prof));
      restaura();
      if (recoloca) mandos.update();
      desmonta(actual.mont); actual = null;
    }
    refresca(); v.pide();
  }
  function orienta() {
    if (base) camara.quaternion.copy(base).multiply(qTmp.setFromEuler(eTmp.set(cabeceo, guinada, 0, "YXZ")));
    else camara.rotation.set(cabeceo, guinada, 0, "YXZ");
  }
  // Ampliar la foto: se estrecha el campo de visión, la cámara no se mueve. Lo que hay bajo el cursor se queda bajo el cursor.
  function zoomMaximoDe(f) { return Math.max(2, 1.5 * f.fy * Math.tan(T.MathUtils.degToRad(camara.fov / 2)) * 2 / lienzo.height); }
  function zoomMaximo() { return actual ? zoomMaximoDe(actual.f) : 1; }
  function ponZoom(z, sx, sy) {
    if (!actual || vuelo) return;
    z = limita(z, 1, zoomMaximo());
    if (z === zoom) return;
    if (zoom === 1) {                                              // a partir de aquí la vista la lleva este módulo
      direccion();
      mandos.enabled = false;
    }
    if (sx !== undefined) {
      const th = Math.tan(T.MathUtils.degToRad(camara.fov / 2)), nx = (sx / window.innerWidth * 2 - 1) * camara.aspect, ny = 1 - sy / window.innerHeight * 2;
      guinada -= Math.atan(nx * th / zoom) - Math.atan(nx * th / z);
      cabeceo = limita(cabeceo + Math.atan(ny * th / zoom) - Math.atan(ny * th / z), -1.5, 1.5);
    }
    zoom = z; camara.zoom = z; camara.updateProjectionMatrix();
    orienta();
    if (z === 1) {                                                 // de vuelta al tamaño normal: se puede volver a girar
      if (base) camara.up.set(0, 1, 0).applyQuaternion(camara.quaternion);
      mandos.target.copy(camara.position).add(camara.getWorldDirection(tmp).multiplyScalar(actual.prof));
      mandos.enabled = modoF !== "saltos";
      if (mandos.enabled) mandos.update();
    }
    refresca(); v.pide();
  }
  // La foto vecina hacia un lado, vista desde la foto actual.
  function vecina(dir) {
    if (!actual) return null;
    const s = { izq: [-1, 0], der: [1, 0], arr: [0, 1], aba: [0, -1] }[dir];
    const R = tmp.setFromMatrixColumn(camara.matrixWorld, 0).clone(), U = tmp.setFromMatrixColumn(camara.matrixWorld, 1).clone();
    let mejor = null, puntos = Infinity;
    const lista = modoF === "saltos" ? actual.zona.fotos.map((ent, k) => ({ zona: actual.zona, k, id: ent.foto })) : todas(actual.f.tapa);
    for (const o of lista) {
      if (o.id === actual.f.id) continue;
      const dl = tmp2.copy(foto(o.id).Cw).sub(actual.f.Cw), a = dl.dot(R), b = dl.dot(U), n = Math.hypot(a, b);
      if (n < 1e-4) continue;
      const c = (a * s[0] + b * s[1]) / n;
      if (c < 0.5) continue;
      const p = dl.length() / c;
      if (p < puntos) { puntos = p; mejor = o; }
    }
    return mejor;
  }
  // Todas las fotos de una tapa, cada una una sola vez (en la zona donde mejor puesto tiene).
  const listas = {};
  function todas(tapa) {
    if (!listas[tapa]) {
      const m = new Map();
      for (const zona of zonasDe(tapa)) zona.fotos.forEach((ent, k) => { const o = m.get(ent.foto); if (!o || k < o.k) m.set(ent.foto, { zona, k, id: ent.foto }); });
      listas[tapa] = [...m.values()];
    }
    return listas[tapa];
  }
  function salta(dir) {
    const o = vecina(dir);
    if (!o || vuelo) return;
    // se sigue mirando al mismo punto si sale en la foto nueva; si no, al punto de la zona de esa foto
    const mira = actual.mira ? (saleEn(foto(o.id), actual.mira) ? actual.mira : puntoDe(o.zona)) : null;
    vuelaA(o.zona, o.k, mira);
  }
  const conFlechas = () => modoF === "saltos" || modoF === "combo";
  function refresca() {
    hud.hidden = !actual || vuelo !== null && !actual || burbuja !== null;
    if (actual) {
      hud.style.bottom = Math.round(window.innerHeight - document.getElementById("vistas").getBoundingClientRect().top + 8) + "px";    // justo encima de los botones de abajo
      for (const d in flechas) { flechas[d].hidden = !conFlechas(); if (conFlechas()) flechas[d].disabled = vecina(d) === null; }
      const n = actual.zona.fotos.length;
      textoHud.textContent = (modoF === "combo" ? actual.zona.nombre : "Foto " + (actual.k + 1) + " de " + n) + (zoom > 1.01 ? " · ×" + zoom.toFixed(1).replace(".", ",") : "");
      v.estado.textContent = "foto real · " + actual.zona.nombre + (actual.mont.fino ? "" : " · afinando");
    } else if (!pedido && !(lupa && modoF === "lupa")) v.estado.textContent = v.etiqueta();
  }

  // ---------- Imán ----------
  function candidata() {
    const tapa = v.tapa();
    if (!tapa || sinIman) return null;
    const dir = camara.getWorldDirection(tmp2);
    let mejor = null;
    for (const zona of zonasDe(tapa)) zona.fotos.forEach((ent, k) => {
      const f = foto(ent.foto), dist = camara.position.distanceTo(f.Cw), ang = dir.angleTo(f.fre);
      if (f === vetada || dist > 0.32 * TALLA || ang > 0.6) return;
      const p = dist + 0.25 * ang;
      if (!mejor || p < mejor.p) mejor = { zona, k, p };
    });
    return mejor;
  }
  mandos.addEventListener("start", () => { armado = true; });
  mandos.addEventListener("change", () => { ultimoCambio = performance.now(); if (burbuja && punteros.size && !viaje) burbuja.elegida = null; });

  // ---------- Puntos ----------
  let marcas = null;
  function creaMarcas() {
    marcas = [];
    for (const zona of datos.zonas) zona.fotos.forEach((ent, k) => {
      const b = crea("button", { type: "button", className: "camarita", hidden: true }, capaPuntos);
      b.setAttribute("aria-label", "Foto real de " + zona.nombre);
      b.addEventListener("click", () => { if (esBurbuja()) abreBurbuja(zona, false); vuelaA(zona, k); });
      marcas.push({ zona, k, b, f: foto(ent.foto) });
    });
  }

  // ---------- Lupa ----------
  function quitaLupa() { if (lupa && lupa.mont) desmonta(lupa.mont); lupa = null; aro.hidden = true; uLupa.value.w = modoF === "lupa" ? 1 : 0; v.pide(); }
  // Radio del círculo de la lupa, en píxeles de pantalla, y lo que eso mide sobre el objeto.
  const radioLupa = () => Math.min(window.innerWidth, window.innerHeight) * 0.2;
  function eligeLupa() {
    const tapa = v.tapa();
    if (!lupa || !tapa) return;
    lupa.t = performance.now();
    const aCam = tmp.copy(camara.position).sub(lupa.P).normalize().clone();
    let mejor = null;
    for (const o of todas(tapa)) {
      const f = foto(o.id), pc = tmp2.copy(lupa.P).sub(f.Cw), z = pc.dot(f.fre);
      if (z < 0.03) continue;
      const u = f.fx * pc.dot(f.der) / z + f.cx, w = f.fy * pc.dot(f.aba) / z + f.cy;
      if (u < 0.03 * f.W || u > 0.97 * f.W || w < 0.03 * f.H || w > 0.97 * f.H) continue;
      if (f.kef * Math.abs(f.escala / z - 1 / f.zf) > 8) continue;                    // ese punto sale desenfocado en esta foto
      const aFoto = pc.multiplyScalar(-1).normalize();
      if (aFoto.dot(lupa.n) < 0.2) continue;                                          // la foto ve esa cara de canto o por detrás
      const ang = aCam.angleTo(aFoto);
      if (ang > 1.0) continue;
      // de todas las fotos de esa tapa, cuál tiene recorte fino en ese punto
      let entrada = null;
      for (const zona of zonasDe(tapa)) for (const ent of zona.fotos) if (ent.foto === o.id && u > ent.rect[0] && u < ent.rect[0] + ent.rect[2] && w > ent.rect[1] && w < ent.rect[1] + ent.rect[3]) entrada = ent;
      // se prefiere la que mira parecido, pero pesa que sea de cerca y que tenga el recorte a resolución completa
      const p = ang - (entrada ? 0.3 : 0) - 0.15 * Math.log2(Math.max(f.fx / z / 5000, 0.5)) - (f === lupa.f ? 0.07 : 0);
      if (!mejor || p < mejor.p) mejor = { f, p, z, u, w, entrada };
    }
    if (!mejor) { if (lupa.mont) { desmonta(lupa.mont); lupa.mont = null; lupa.f = null; } lupa.pedida = null; v.estado.textContent = "lupa · no hay foto nítida de este punto"; v.pide(); return; }
    // tamaño del trozo de foto que hace falta para llenar el círculo (con margen), en píxeles de la foto
    const enObjeto = radioLupa() / window.innerHeight * 2 * Math.tan(T.MathUtils.degToRad(camara.fov / 2)) / camara.zoom * camara.position.distanceTo(lupa.P);
    const lado = Math.max(160, 3 * mejor.f.fx * enObjeto / mejor.z);
    if (mejor.f === lupa.pedida) return;
    if (mejor.f === lupa.f && lado <= lupa.lado && lado > lupa.lado / 5) return;       // la foto puesta sigue valiendo
    const f = mejor.f, ventana = [Math.max(0, mejor.u - lado), Math.max(0, mejor.w - lado), Math.min(f.W, mejor.u + lado), Math.min(f.H, mejor.w + lado)];
    const esta = lupa; esta.pedida = f;
    monta(f, mejor.entrada, mejor.z, { P: lupa.P, n: lupa.n, z: mejor.z, ventana }).then((mont) => {
      if (lupa !== esta || esta.pedida !== f) { desmonta(mont); return; }
      if (esta.mont) desmonta(esta.mont);
      esta.mont = mont; esta.f = f; esta.lado = lado * 1.5; esta.pedida = null;
      ponOpacidad(mont, 1); v.estado.textContent = "lupa · foto real" + (mejor.entrada ? "" : " (a un tercio)"); v.pide();
    }).catch(() => { if (lupa === esta) esta.pedida = null; });
  }
  // La cara tocada: se mira dónde caen doce puntos en corro alrededor del toque y se saca el plano que mejor los recoge
  // (un punto suelto mal medido casi no lo tuerce). En una caja casi todas las caras siguen los ejes, así que si el plano
  // queda cerca de un eje se endereza del todo.
  function caraEn(x, y, P) {
    const corro = [], n = new T.Vector3(), centro = new T.Vector3(), radio = Math.max(24, radioLupa() * 0.3);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, p = v.puntoTocado(x + radio * Math.cos(a), y + radio * Math.sin(a)); if (p) corro.push(p); }
    if (corro.length >= 6) {
      for (const p of corro) centro.add(p);
      centro.multiplyScalar(1 / corro.length);
      for (let i = 0; i < corro.length; i++) n.add(tmp.copy(corro[i]).sub(centro).cross(tmp2.copy(corro[(i + 1) % corro.length]).sub(centro)));
    }
    if (n.lengthSq() < 1e-14) n.copy(camara.position).sub(P);
    n.normalize();
    if (n.dot(tmp.copy(camara.position).sub(P)) < 0) n.negate();
    // con la tapa cerrada el flycase es una caja: si el punto está pegado a una de sus caras, vale la cara (es lo más fiable)
    const caja = v.caja();
    if (caja) {
      // de las caras que pasan a menos de 4 cm del punto (en un canto son dos), la que se está mirando más de frente
      const haciaCamara = tmp.copy(camara.position).sub(P).normalize();
      let frente = 0.15, cara = null;
      for (const eje of ["x", "y", "z"]) for (const [borde, signo] of [[caja.min[eje], -1], [caja.max[eje], 1]]) {
        if (Math.abs(P[eje] - borde) < 0.04 && haciaCamara[eje] * signo > frente) { frente = haciaCamara[eje] * signo; cara = [eje, signo]; }
      }
      if (cara) { n.set(0, 0, 0); n[cara[0]] = cara[1]; return n; }
    }
    for (const eje of ["x", "y", "z"]) if (Math.abs(n[eje]) > 0.8) { const signo = Math.sign(n[eje]); n.set(0, 0, 0); n[eje] = signo; }
    return n;
  }
  function tocaLupa(x, y) {
    const P = v.puntoTocado(x, y);
    if (!P) { quitaLupa(); v.estado.textContent = v.etiqueta(); return; }
    if (lupa && lupa.mont) desmonta(lupa.mont);
    lupa = { P, n: caraEn(x, y, P), mont: null, f: null, pedida: null, t: 0, lado: 0 };
    uLupa.value.w = 1;
    eligeLupa(); v.pide();
  }

  // ---------- Burbuja ----------
  // Un punto de interés con sus fotos, visto como una esfera: la pieza en el centro y un punto por cada foto, en la dirección
  // desde la que se hizo. La esfera gira con la vista, así que el punto más cercano al centro es la foto más parecida a lo que
  // se está viendo. Se sigue en el 3D hasta pulsar "Ver esta foto".
  const esf = new T.Spherical(), qId = new T.Quaternion(), dTmp = new T.Vector3();
  let tMini = 0, agarre = null;
  function vaA(p1, o1, dur) {
    viaje = { t0: performance.now(), dur: v.quieto ? 1 : dur, o0: mandos.target.clone(), o1: o1.clone(), d0: camara.position.clone().sub(mandos.target), d1: p1.clone().sub(o1) };
    mandos.enabled = false; v.pide();
  }
  function abreBurbuja(zona, llegar = true) {
    if (actual || vuelo || pedido) sal();
    const P = puntoDe(zona);
    const cam = zona.fotos.map((ent, k) => { const f = foto(ent.foto), d = f.Cw.clone().sub(P), dist = d.length(); return { k, f, dir: d.normalize(), dist, zona, kz: k }; });
    burbuja = { entera: false, tapa: zona.tapa, nombre: zona.nombre, P, cam, elegida: null, pant: [], clave: "" };
    if (!llegar) return;
    v.suelta();
    v.cabe(P, 0.12 * TALLA);
    // se llega mirando la pieza de frente, algo más lejos que sus fotos
    const ds = cam.map((o) => o.dist).sort((a, b) => a - b), lejos = limita(ds[ds.length >> 1] * 1.5, 0.4 * TALLA, 0.85 * TALLA);
    esf.setFromVector3(tmp.set(...zona.n)); esf.phi = limita(esf.phi, 0.35, 1.42); esf.radius = lejos;
    vaA(new T.Vector3().setFromSpherical(esf).add(P), P, 700);
  }
  // La burbuja del objeto entero: todas las fotos de esa tapa alrededor de su centro. Es la que hay cuando no se ha abierto ninguna zona.
  function abreEntera() {
    const tapa = v.tapa();
    if (!tapa) return;
    const caja = new T.Box3();
    for (const z of zonasDe(tapa)) caja.expandByPoint(tmp.set(...z.p));
    const P = caja.getCenter(new T.Vector3());
    const cam = todas(tapa).map((o, k) => { const f = foto(o.id), d = f.Cw.clone().sub(P), dist = d.length(); return { k, f, dir: d.normalize(), dist, zona: o.zona, kz: o.k }; });
    const ds = cam.map((o) => o.dist).sort((x, y) => x - y);
    burbuja = { entera: true, tapa, nombre: "Entero", P, cam, elegida: null, pant: [], clave: "", lejos: (ds[ds.length >> 1] || 1) * 1.5 };      // desde más cerca que eso no se ve el objeto entero
    v.pide();
  }
  // Cerrar: la de una zona deja la del objeto entero; la del objeto entero se quita (vuelve al pulsar otra vez el modo).
  function cierraBurbuja(deltodo = false) {
    if (!burbuja) return;
    const eraZona = !burbuja.entera;
    burbuja = null; viaje = null; agarre = null;
    if (!actual && !vuelo) mandos.enabled = true;
    if (!deltodo && eraZona && esBurbuja()) abreEntera(); else if (!deltodo) sinBurbuja = true;
    if (!burbuja) { panelB.hidden = true; lienzoG.hidden = true; }
    refresca(); v.pide();
  }
  const viendoB = () => (actual ? burbuja.cam.findIndex((o) => o.f === actual.f) : -1);
  function ponFoto(k) { const o = burbuja.cam[k]; vuelaA(o.zona, o.kz, burbuja.entera ? puntoDe(o.zona) : burbuja.P); }
  // La foto marcada: la que se está viendo, la que se tocó, o la más parecida a la vista actual.
  function marcadaB() {
    const viendo = viendoB();
    if (viendo >= 0) return viendo;
    if (burbuja.elegida !== null) return burbuja.elegida;
    const d = dTmp.copy(camara.position).sub(burbuja.P).normalize();
    let m = 0, mejor = -2;
    for (const o of burbuja.cam) { const p = o.dir.dot(d); if (p > mejor) { mejor = p; m = o.k; } }
    return m;
  }
  function giraBurbuja(dth, dph) {
    if (!burbuja) return;
    if (actual || vuelo || pedido) sal(true, true);
    viaje = null; mandos.enabled = true;
    esf.setFromVector3(tmp.copy(camara.position).sub(burbuja.P));
    esf.theta -= dth; esf.phi = limita(esf.phi - dph, mandos.minPolarAngle, mandos.maxPolarAngle);
    if (burbuja.entera && esf.radius < burbuja.lejos * 0.85) esf.radius += (burbuja.lejos - esf.radius) * 0.2;      // se venía de una foto de cerca: al girar el objeto entero la vista se aleja
    camara.position.copy(burbuja.P).add(tmp.setFromSpherical(esf));
    mandos.target.copy(burbuja.P); camara.lookAt(burbuja.P); mandos.update();
    burbuja.elegida = null; v.pide();
  }
  function tocaPunto(k) {
    if (!burbuja) return;
    const viendo = viendoB();
    if (viendo >= 0 || vuelo || pedido) { if (!(viendo === k && !vuelo)) ponFoto(k); return; }     // con una foto puesta se salta directamente a la otra
    if (burbuja.elegida === k) { ponFoto(k); return; }                                             // segundo toque en el mismo punto: se pone la foto
    burbuja.elegida = k;
    // el 3D gira hasta mirar la pieza desde donde se hizo esa foto, sin acercarse: así se ve antes de decidir
    esf.setFromVector3(tmp.copy(burbuja.cam[k].dir)); esf.phi = limita(esf.phi, mandos.minPolarAngle, mandos.maxPolarAngle); esf.radius = Math.max(camara.position.distanceTo(burbuja.P), burbuja.entera ? burbuja.lejos : 0);
    vaA(new T.Vector3().setFromSpherical(esf).add(burbuja.P), burbuja.P, 500);
  }
  function puntoEn(x, y) {
    let mejor = -1, d = Infinity;
    const holgura = burbuja.cam.length > 20 ? 12 : 18;
    for (const o of burbuja.pant) { const r = Math.hypot(o.x - x, o.y - y) - (o.delante ? 6 : 0); if (r < Math.max(o.r + 6, holgura) && r < d) { d = r; mejor = o.k; } }
    return mejor;
  }
  function pintaBurbuja() {
    if (!burbuja) { if (!panelB.hidden) { panelB.hidden = true; lienzoG.hidden = true; } return; }
    const grande = modoF === "burbujon" && !actual && !vuelo, w = window.innerWidth, h = window.innerHeight, n = burbuja.cam.length, pr = window.devicePixelRatio || 1;
    panelB.hidden = false; panelB.classList.toggle("grande", grande); lienzoG.hidden = !grande;
    if (!posB) panelB.style.bottom = Math.round(h - document.getElementById("vistas").getBoundingClientRect().top + 8) + "px";
    const marcada = marcadaB(), viendo = viendoB(), muchas = n > 20;
    if (viendo >= 0) burbuja.elegida = viendo;            // al volver al 3D sigue marcada la foto que se estaba viendo
    const clave = marcada + "|" + viendo + "|" + n;
    if (clave !== burbuja.clave) {
      burbuja.clave = clave;
      const o = burbuja.cam[marcada], lejos = o.dist >= 1 ? o.dist.toFixed(1).replace(".", ",") + " m" : Math.round(o.dist * 100) + " cm";
      nombreB.textContent = burbuja.nombre + " · " + n + (n === 1 ? " foto" : " fotos");
      textoB.textContent = (viendo >= 0 ? "Viendo la foto " : "Foto ") + (marcada + 1) + " de " + n;
      textoB.appendChild(document.createElement("br"));
      textoB.appendChild(Object.assign(document.createElement("small"), { textContent: (burbuja.entera ? o.zona.nombre + " · a " : "hecha a ") + lejos }));
      verB.hidden = viendo >= 0; seguirB.textContent = viendo >= 0 ? "Volver al 3D" : "Seguir en 3D";
      clearTimeout(tMini);
      tMini = setTimeout(() => { if (burbuja && burbuja.cam[marcada]) miniB.src = "fotos/" + burbuja.cam[marcada].f.c; }, 160);       // la miniatura no se baja mientras se va girando
    }
    // dónde se dibuja
    enPantalla.copy(burbuja.P).project(camara);
    const px = (enPantalla.x + 1) / 2 * w, py = (1 - enPantalla.y) / 2 * h, detras = enPantalla.z >= 1;
    let lz, cx, cy, R;
    if (grande) {
      lz = lienzoG;
      if (lz.width !== Math.round(w * pr) || lz.height !== Math.round(h * pr)) { lz.width = Math.round(w * pr); lz.height = Math.round(h * pr); }
      cx = px; cy = py; R = limita(Math.min(w, h) * 0.27, 100, 230);
    } else {
      lz = lienzoB;
      const lado = lz.clientWidth || 196;
      if (lz.width !== Math.round(lado * pr)) { lz.width = lz.height = Math.round(lado * pr); }
      cx = cy = lado / 2; R = lado / 2 - 11;
    }
    const ctx = lz.getContext("2d");
    ctx.setTransform(pr, 0, 0, pr, 0, 0); ctx.clearRect(0, 0, lz.width, lz.height);
    burbuja.pant = []; burbuja.enGrande = grande;
    if (grande && detras) return;
    const qi = qId.copy(camara.quaternion).invert();
    const luz = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.05, cx, cy, R);
    luz.addColorStop(0, grande ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.20)"); luz.addColorStop(0.65, "rgba(255,255,255,0.03)"); luz.addColorStop(1, "rgba(255,255,255,0.11)");
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fillStyle = luz; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.stroke();
    // en la burbuja de un lado, la pieza en el centro: un trozo de lo que se está viendo en el visor
    if (!grande) {
      const rc = R * 0.36, ladoV = Math.min(w, h) * (burbuja.entera ? 0.62 : 0.2), k = lienzo.width / w;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rc, 0, 2 * Math.PI); ctx.clip();
      ctx.fillStyle = "#14171a"; ctx.fillRect(cx - rc, cy - rc, 2 * rc, 2 * rc);
      if (!detras) try { ctx.drawImage(lienzo, (px - ladoV / 2) * k, (py - ladoV / 2) * k, ladoV * k, ladoV * k, cx - rc, cy - rc, 2 * rc, 2 * rc); } catch (err) { /* sin miniatura */ }
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, rc, 0, 2 * Math.PI); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.stroke();
    }
    // tres aros para que se note que es una esfera y hacia dónde está girada
    ctx.lineWidth = 1;
    for (const eje of [0, 1, 2]) for (let i = 0; i < 64; i++) {
      const a = i / 64 * 2 * Math.PI, b = (i + 1) / 64 * 2 * Math.PI, p = tmp, q = tmp2;
      if (eje === 0) { p.set(Math.cos(a), 0, Math.sin(a)); q.set(Math.cos(b), 0, Math.sin(b)); }
      else if (eje === 1) { p.set(Math.cos(a), Math.sin(a), 0); q.set(Math.cos(b), Math.sin(b), 0); }
      else { p.set(0, Math.sin(a), Math.cos(a)); q.set(0, Math.sin(b), Math.cos(b)); }
      p.applyQuaternion(qi); q.applyQuaternion(qi);
      const delante = p.z + q.z > 0;
      if (!delante && i % 2) continue;
      ctx.beginPath(); ctx.moveTo(cx + R * p.x, cy - R * p.y); ctx.lineTo(cx + R * q.x, cy - R * q.y);
      ctx.strokeStyle = delante ? "rgba(255,255,255,0.36)" : "rgba(255,255,255,0.15)"; ctx.stroke();
    }
    // los puntos: más grande el de la foto hecha más de cerca; los de la cara de atrás, apagados
    let dMin = Infinity, dMax = 0;
    for (const o of burbuja.cam) { dMin = Math.min(dMin, o.dist); dMax = Math.max(dMax, o.dist); }
    const pts = burbuja.cam.map((o) => {
      const d = dTmp.copy(o.dir).applyQuaternion(qi), delante = d.z > -0.05;
      const r = (grande ? (muchas ? 7 : 10) : (muchas ? 4.2 : 6.5)) * (0.8 + 0.4 * (1 - (o.dist - dMin) / (dMax - dMin + 1e-6))) * (delante ? 1 : 0.75);
      return { k: o.k, x: cx + R * d.x, y: cy - R * d.y, z: d.z, r, delante };
    }).sort((a, b) => a.z - b.z);
    const punto = (o) => {
      const es = o.k === marcada;
      if (es) { ctx.beginPath(); ctx.arc(o.x, o.y, o.r + (grande ? 6 : 4.5), 0, 2 * Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = ACENTO; ctx.stroke(); }
      ctx.globalAlpha = o.delante ? 1 : 0.42;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 2 * Math.PI); ctx.fillStyle = es ? ACENTO : "#fff"; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(20,23,26,0.9)"; ctx.stroke();
      if (grande && !muchas) { ctx.fillStyle = "rgba(20,23,26,0.9)"; ctx.font = "700 " + Math.round(o.r * 1.1) + "px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(o.k + 1), o.x, o.y + 0.5); }
      ctx.globalAlpha = 1;
    };
    for (const o of pts) if (!o.delante) punto(o);
    const m = pts.find((o) => o.k === marcada);
    if (m) { ctx.beginPath(); ctx.setLineDash([4, 3]); ctx.moveTo(cx, cy); ctx.lineTo(m.x, m.y); ctx.lineWidth = 1.5; ctx.strokeStyle = ACENTO; ctx.stroke(); ctx.setLineDash([]); }
    for (const o of pts) if (o.delante) punto(o);
    burbuja.pant = pts;
  }
  lienzoB.addEventListener("pointerdown", (ev) => {
    if (!burbuja) return;
    try { lienzoB.setPointerCapture(ev.pointerId); } catch (err) { /* sin captura también vale */ }
    ev.preventDefault();
    agarre = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: performance.now(), movido: false };
  });
  lienzoB.addEventListener("pointermove", (ev) => {
    if (!agarre || agarre.id !== ev.pointerId || !burbuja) return;
    if (!agarre.movido && Math.hypot(ev.clientX - agarre.x0, ev.clientY - agarre.y0) < 6) return;
    agarre.movido = true;
    const R = (lienzoB.clientWidth || 196) / 2 - 11;
    giraBurbuja((ev.clientX - agarre.x) / R, (ev.clientY - agarre.y) / R);        // como una bola: se arrastra y gira con el dedo
    agarre.x = ev.clientX; agarre.y = ev.clientY;
  });
  lienzoB.addEventListener("pointerup", (ev) => {
    const a = agarre; agarre = null;
    if (!a || a.id !== ev.pointerId || a.movido || !burbuja || burbuja.enGrande) return;
    const caja = lienzoB.getBoundingClientRect(), k = puntoEn(ev.clientX - caja.left, ev.clientY - caja.top);
    if (k >= 0) tocaPunto(k);
  });
  lienzoB.addEventListener("pointercancel", () => { agarre = null; });
  verB.addEventListener("click", () => { verB.blur(); if (burbuja) ponFoto(marcadaB()); });
  // El panel se cambia de sitio arrastrándolo por el título
  let mueve = null;
  tituloB.addEventListener("pointerdown", (ev) => {
    if (ev.target === cierraB) return;
    const caja = panelB.getBoundingClientRect();
    try { tituloB.setPointerCapture(ev.pointerId); } catch (err) { /* sin captura también vale */ }
    ev.preventDefault();
    mueve = { id: ev.pointerId, dx: ev.clientX - caja.left, dy: ev.clientY - caja.top, ancho: caja.width, alto: caja.height };
  });
  tituloB.addEventListener("pointermove", (ev) => {
    if (!mueve || mueve.id !== ev.pointerId) return;
    posB = { x: limita(ev.clientX - mueve.dx, 4, Math.max(4, window.innerWidth - mueve.ancho - 4)), y: limita(ev.clientY - mueve.dy, 4, Math.max(4, window.innerHeight - mueve.alto - 4)) };
    panelB.style.left = posB.x + "px"; panelB.style.top = posB.y + "px"; panelB.style.right = "auto"; panelB.style.bottom = "auto";
  });
  tituloB.addEventListener("pointerup", () => { mueve = null; });
  tituloB.addEventListener("pointercancel", () => { mueve = null; });
  seguirB.addEventListener("click", () => { seguirB.blur(); if (actual || vuelo || pedido) sal(true, true); else cierraBurbuja(); });
  cierraB.addEventListener("click", () => { if (actual || vuelo || pedido) sal(true, true); cierraBurbuja(); });
  window.addEventListener("resize", () => { if (posB) { posB = null; panelB.style.left = panelB.style.top = panelB.style.right = ""; v.pide(); } });
  // "Ver puntos": esconde todos los puntos (círculos de las zonas y cámaras) o los enseña todos
  botonPuntos.addEventListener("click", () => {
    botonPuntos.blur();
    verPuntos = verPuntos === false;                       // la primera pulsación los esconde; la siguiente los enseña todos
    botonPuntos.setAttribute("aria-pressed", String(verPuntos));
    document.body.classList.toggle("sinPuntos", !verPuntos);
    if (verPuntos && !marcas) creaMarcas();
    v.pide();
  });

  // ---------- Modo ----------
  function ponModo(m) {
    sal(); quitaLupa(); cierraBurbuja(true);
    modoF = m; vetada = null; sinIman = false; sinBurbuja = false;
    uLupa.value.w = m === "lupa" ? 1 : 0;
    armado = false;
    const hay = m !== "no";
    barra.hidden = !hay; boton.setAttribute("aria-pressed", String(hay));
    document.body.classList.toggle("conFotos", hay);
    for (const k in pildoras) pildoras[k].setAttribute("aria-pressed", String(k === m));
    v.ayuda(hay ? PISTAS[m].replace("del flycase", v.objeto || "del flycase") : null);
    if ((m === "puntos" || verPuntos) && !marcas) creaMarcas();
    if (esBurbuja()) abreEntera();
    v.estado.textContent = v.etiqueta();
    v.pide();
  }
  boton.addEventListener("click", () => { boton.blur(); ponModo(modoF === "no" ? "combo" : "no"); });
  barra.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b && b.dataset.modo !== modoF) ponModo(b.dataset.modo); else if (b && esBurbuja() && !burbuja) { sinBurbuja = false; abreEntera(); } });
  hud.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b) return; if (b === botonSalir) sal(true, true); else if (b.dataset.salto) salta(b.dataset.salto); });
  window.addEventListener("keydown", (ev) => {
    if (ev.code === "Escape" && burbuja && !actual && !vuelo) { cierraBurbuja(); return; }
    if (!actual || v.caminando() || ev.target instanceof HTMLInputElement) return;
    const d = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "arr", ArrowDown: "aba" }[ev.code];
    if (d && conFlechas()) { salta(d); ev.preventDefault(); } else if (ev.code === "Escape") sal(true, true);
  });

  // ---------- Dedos y ratón ----------
  lienzo.addEventListener("pointerdown", (ev) => { if (viaje) { viaje = null; mandos.enabled = true; } punteros.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: performance.now() }); });
  lienzo.addEventListener("pointermove", (ev) => {
    const p = punteros.get(ev.pointerId);
    if (!p) return;
    const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
    if (actual && !vuelo && punteros.size === 2) {                 // pellizco: amplía la foto
      const otro = [...punteros.entries()].find(([id]) => id !== ev.pointerId)[1];
      const antes = Math.hypot(p.x - otro.x, p.y - otro.y), ahora = Math.hypot(ev.clientX - otro.x, ev.clientY - otro.y);
      if (antes > 8) ponZoom(zoom * ahora / antes, (ev.clientX + otro.x) / 2, (ev.clientY + otro.y) / 2);
    } else if (actual && !vuelo && zoom > 1 && punteros.size === 1) {   // foto ampliada: arrastrar la recorre
      const k = 2 * Math.atan(Math.tan(T.MathUtils.degToRad(camara.fov / 2)) / zoom) / window.innerHeight;
      guinada += dx * k; cabeceo = limita(cabeceo + dy * k, -1.5, 1.5);
      orienta(); v.pide();
    }
    p.x = ev.clientX; p.y = ev.clientY;
  });
  function sueltaPuntero(ev) {
    const p = punteros.get(ev.pointerId);
    punteros.delete(ev.pointerId);
    if (!p || ev.type !== "pointerup" || punteros.size || v.caminando()) return;
    const dx = ev.clientX - p.x0, dy = ev.clientY - p.y0, lejos = Math.hypot(dx, dy), corto = performance.now() - p.t < 350 && lejos < 8;
    if (modoF === "lupa" && corto) tocaLupa(ev.clientX, ev.clientY);
    else if (modoF === "burbujon" && burbuja && burbuja.enGrande && corto) { const k = puntoEn(ev.clientX, ev.clientY); if (k >= 0) tocaPunto(k); }
    else if (modoF === "saltos" && actual && !vuelo && zoom === 1 && lejos > 40) {
      // arrastrar a la derecha gira el flycase a la derecha: la cámara pasa a la foto de la izquierda (igual que al girar el 3D)
      salta(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "izq" : "der") : (dy > 0 ? "arr" : "aba"));
    }
  }
  lienzo.addEventListener("pointerup", sueltaPuntero);
  lienzo.addEventListener("pointercancel", sueltaPuntero);
  lienzo.addEventListener("wheel", (ev) => {
    if (!actual || vuelo) return;
    ev.preventDefault();
    if (ev.deltaY > 0 && zoom === 1) { sal(true, true); return; }            // alejar con la foto sin ampliar: se vuelve al 3D
    ponZoom(zoom * Math.exp(-ev.deltaY * 0.0016), ev.clientX, ev.clientY);
  }, { passive: false });

  // ---------- Cada fotograma ----------
  const enPantalla = new T.Vector3();
  function paso() {
    const ahora = performance.now();
    if (enderezando && !actual && !vuelo) {                        // el horizonte vuelve a su sitio después de una foto hecha desde arriba
      camara.up.lerp(ARRIBA, 0.18).normalize();
      if (camara.up.angleTo(ARRIBA) < 0.01) { camara.up.copy(ARRIBA); enderezando = false; }
      if (mandos.enabled) mandos.update();
      v.pide();
    }
    if (modoF === "no") return false;
    if (burbuja && (v.caminando() || burbuja.tapa !== v.tapa())) cierraBurbuja(true);
    if (esBurbuja() && !burbuja && !sinBurbuja && !v.caminando() && v.tapa()) abreEntera();     // al cambiar de tapa, la burbuja del objeto entero de la nueva
    if (viaje && !vuelo) {                                         // la cámara va por el 3D hacia la pieza, o gira hasta un punto de la burbuja
      const k = Math.min(1, (ahora - viaje.t0) / viaje.dur), e = k * k * (3 - 2 * k), l0 = viaje.d0.length(), l1 = viaje.d1.length();
      const o = tmp.lerpVectors(viaje.o0, viaje.o1, e);
      qTmp.setFromUnitVectors(tmp2.copy(viaje.d0).normalize(), dTmp.copy(viaje.d1).normalize());
      qId.identity().slerp(qTmp, e);
      camara.position.copy(viaje.d0).normalize().applyQuaternion(qId).multiplyScalar(l0 + (l1 - l0) * e).add(o);
      mandos.target.copy(o); camara.lookAt(o);
      if (k >= 1) { viaje = null; mandos.enabled = true; mandos.update(); }
      v.pide();
      return true;
    }
    const tinte = v.tinte();               // la foto lleva la misma luz que el escenario (atardecer, noche)
    for (const m of [actual && actual.mont, vuelo && vuelo.entra, vuelo && vuelo.sale, lupa && lupa.mont]) if (m) for (const mat of m.mats) mat.color.setRGB(tinte[0], tinte[1], tinte[2]);
    if ((actual || vuelo || lupa) && (v.caminando() || (actual && actual.f.tapa !== v.tapa()) || (lupa && !v.tapa()))) { sal(); quitaLupa(); return false; }
    if (vuelo) {
      const k = Math.min(1, (ahora - vuelo.t0) / vuelo.dur), e = k * k * (3 - 2 * k);
      camara.position.lerpVectors(vuelo.p0, vuelo.p1, e);
      camara.quaternion.slerpQuaternions(vuelo.q0, vuelo.q1, e);
      if (vuelo.z0 !== vuelo.z1 || vuelo.z0 !== 1) { zoom = vuelo.z0 + (vuelo.z1 - vuelo.z0) * e; camara.zoom = zoom; camara.updateProjectionMatrix(); }
      if (vuelo.sale) ponOpacidad(vuelo.sale, Math.max(0, 1 - k / 0.35));
      ponOpacidad(vuelo.entra, limita((k - 0.5) / 0.5, 0, 1));
      if (k >= 1) {
        if (vuelo.sale) desmonta(vuelo.sale);
        zoom = vuelo.z1; camara.zoom = zoom; camara.updateProjectionMatrix();
        camara.position.copy(vuelo.p1); camara.quaternion.copy(vuelo.q1);
        actual = { mont: vuelo.entra, zona: vuelo.zona, k: vuelo.k, f: vuelo.f, prof: vuelo.prof, mira: vuelo.mira };
        vuelo = null;
        encaja();
      }
      v.pide();
      return true;
    }
    if (actual && zoom === 1 && mandos.enabled) {                  // al girar, la foto se apaga según la cámara se aleja de su sitio
      const o = 1 - T.MathUtils.smoothstep(camara.position.distanceTo(actual.f.Cw), 0.012 * actual.prof, 0.08 * actual.prof);
      if (Math.abs(o - actual.mont.op) > 0.004) { ponOpacidad(actual.mont, o); v.pide(); }
      if (o <= 0) sal(false);
    }
    if (vetada && camara.position.distanceTo(vetada.Cw) > 0.4 * TALLA) { vetada = null; sinIman = false; }
    if ((modoF === "iman" || modoF === "combo") && armado && !actual && !pedido && punteros.size === 0 && v.libre() && ahora - ultimoCambio > 650) {
      armado = false;
      const c = candidata();
      if (c) vuelaA(c.zona, c.k);
    }
    if (modoF === "lupa" && lupa && ahora - lupa.t > 250) eligeLupa();
    return false;
  }
  // Después de pintar: recoloca lo que va pegado a la pantalla (puntos y aro de la lupa).
  function coloca() {
    const w = window.innerWidth, h = window.innerHeight;
    if (circulos.length) {
      const tapa = (conFlechas() || esBurbuja()) && !actual && !vuelo && !pedido && !v.caminando() && v.libre() && !(v.dentro && v.dentro()) ? v.tapa() : null;
      const puestos = [];                                // para que dos círculos no salgan uno encima de otro
      if (tapa !== null) for (const z of v.ZONAS) if (z.boton && !z.boton.hidden && z.punto) { enPantalla.copy(z.punto).project(camara); puestos.push([(enPantalla.x + 1) / 2 * w, (1 - enPantalla.y) / 2 * h]); }
      for (const c of circulos) {
        let ver = tapa !== null && c.zona.tapa === tapa && enPantalla.copy(camara.position).sub(c.p).normalize().dot(c.n) > 0.2;
        if (ver) {
          enPantalla.copy(c.p).project(camara);
          ver = enPantalla.z < 1 && Math.abs(enPantalla.x) < 0.95 && Math.abs(enPantalla.y) < 0.95;
          if (ver) {
            const x = (enPantalla.x + 1) / 2 * w, y = (1 - enPantalla.y) / 2 * h;
            ver = !puestos.some((q) => Math.hypot(q[0] - x, q[1] - y) < 30);
            if (ver) { puestos.push([x, y]); c.b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; }
          }
        }
        if (c.b.hidden === ver) c.b.hidden = !ver;
      }
    }
    if (marcas) {
      const tapa = (modoF === "puntos" || (verPuntos && modoF !== "no" && modoF !== "lupa")) && !v.caminando() ? v.tapa() : null;
      for (const m of marcas) {
        let ver = tapa !== null && m.zona.tapa === tapa && !(actual && actual.zona === m.zona && actual.k === m.k) && camara.position.distanceTo(m.f.Cw) > 0.05 * TALLA;
        if (ver) {
          enPantalla.copy(m.f.Cw).project(camara);
          ver = enPantalla.z < 1 && Math.abs(enPantalla.x) < 0.97 && Math.abs(enPantalla.y) < 0.97;
          if (ver) m.b.style.transform = "translate(" + ((enPantalla.x + 1) / 2 * w).toFixed(1) + "px," + ((1 - enPantalla.y) / 2 * h).toFixed(1) + "px)";
        }
        if (m.b.hidden === ver) m.b.hidden = !ver;
      }
    }
    pintaBurbuja();
    if (lupa && modoF === "lupa") {
      enPantalla.copy(lupa.P).project(camara);
      const ver = enPantalla.z < 1, x = (enPantalla.x + 1) / 2 * w, y = (1 - enPantalla.y) / 2 * h, radio = radioLupa(), pr = lienzo.width / w;
      aro.hidden = !ver;
      if (ver) { aro.style.width = aro.style.height = (2 * radio).toFixed(0) + "px"; aro.style.transform = "translate(" + (x - radio).toFixed(1) + "px," + (y - radio).toFixed(1) + "px)"; }
      uLupa.value.set(x * pr, lienzo.height - y * pr, ver ? radio * pr : 0.001, 1);
    }
  }

  const pedida = new URLSearchParams(location.search).get("fotos");
  if (pedida !== null) ponModo(NOMBRES[pedida] ? pedida : "combo");

  return {
    paso, coloca, sal, ponModo, vuelaA, salta, ponZoom, tocaLupa,
    arma: () => { armado = true; ultimoCambio = performance.now(); },
    manda: () => vuelo !== null || viaje !== null || (actual !== null && !mandos.enabled),      // la cámara la lleva este módulo
    ocupa: () => actual !== null || vuelo !== null || pedido !== null,
    modo: () => modoF,
    interno: () => ({ actual, vuelo, lupa, marcas, circulos, burbuja, viaje, verPuntos }),            // para pruebas
    // en "saltos" y en la recomendada, tocar el círculo de una zona con fotos lleva directamente a su mejor foto
    entraZona: (indice) => { if (modoF !== "saltos" && modoF !== "combo" && !esBurbuja()) return false; const z = datos.zonas.find((o) => o.indice === indice && o.tapa === v.tapa()); if (!z) return false; if (esBurbuja()) abreBurbuja(z); else vuelaA(z, 0, puntoDe(z)); return true; },
    abreBurbuja, abreEntera, cierraBurbuja, tocaPunto, giraBurbuja,
    estado: () => ({ modo: modoF, foto: actual ? actual.f.id : null, k: actual ? actual.k : null, zona: actual ? actual.zona.indice : null, zoom, vuelo: !!vuelo, pedido: !!pedido, op: actual ? actual.mont.op : null, fino: actual ? actual.mont.fino : null, lupa: lupa ? { foto: lupa.f ? lupa.f.id : null } : null, texturas: guardadas.size }),
    datos
  };
}
