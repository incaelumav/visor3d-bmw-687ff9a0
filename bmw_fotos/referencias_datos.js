// referencias_datos.js — Las medidas de las referencias de tamaño (en metros) y de dónde salen.
// Para corregir una medida basta con cambiarla aquí: el dibujo se rehace solo. "nota" sale en el panel al elegir la figura.

// De dónde sale cada grupo de medidas (el informe completo, con todas las direcciones, está en Visor3D_trabajo\\referencias\\datos_personas_objetos.md).
export const FUENTES = {
  estaturas: "Adultos: NCD-RisC (Lancet 2020), talla a los 19 años en España en 2019: 176,1 y 162,0 cm; Estudio transversal español de crecimiento 2008 (Carrascosa): 177,3 y 164,0 cm de 18 a 24 años. Se dibuja 1,76 y 1,63.",
  ninos: "Estudio transversal español de crecimiento 2008 (Carrascosa), media de niños y niñas por edad; coincide con las curvas de la Fundación Orbegozo.",
  maletas: "Medidas máximas que publican Ryanair y Vueling (37 % de los pasajeros de los aeropuertos españoles, Aena 2024) para el bolso y la maleta de cabina. Las facturadas no tienen medida fija: mediana típica y grande al límite de 158 cm de suma de Vueling, Iberia y Air Europa.",
  perros: "No hay estadística oficial de razas. Encuestas (Rover 2025, Tiendanimal 2019): el más común es el mestizo, y de raza el Yorkshire; después maltés y labrador. Alturas de los estándares de la FCI.",
  bebe: "Maxi-Cosi CabrioFix i-Size, Cybex Solution T i-Fix y Bugaboo Fox 5 (fichas de fabricante o tienda), como ejemplos muy extendidos.",
  calle: "Plazas: Plan General de Madrid (2,50 × 4,50 y 2,50 × 5,00) y Orden TMA/851/2021 (movilidad reducida). Buzón: pliego de Correos de 2019. Banco, bolardo, contenedor, parquímetro: fichas de fabricante (Benito, ESE, Flowbird). Señal: 60 cm de disco con el borde a 2,20 m.",
  varios: "Fichas de fabricante o tienda (EPAL, IKEA, Repsol, Xiaomi, Campingaz, Decathlon, Intex); el pack de botellas y la altura de la sombrilla son cifras típicas sin fuente.",
};

// Personas: estatura media en España. tipo = hombre | mujer | nino | neutro.
export const PERSONAS = [
  { id: "hombre", cat: "personas", nombre: "Hombre", tipo: "hombre", alto: 1.76, nota: "Estatura media del hombre adulto joven en España: 1,76 m (NCD-RisC 2019; estudio español de 2008: 1,77). La media contando a los mayores es algo más baja." },
  { id: "mujer", cat: "personas", nombre: "Mujer", tipo: "mujer", alto: 1.63, nota: "Estatura media de la mujer adulta joven en España: 1,63 m (NCD-RisC 2019: 1,62; estudio español de 2008: 1,64)." },
  { id: "figura", cat: "personas", nombre: "Figura ajustable", tipo: "neutro", alto: 1.70, ajustable: true, nota: "Figura sin sexo: mueve la estatura entre 50 y 210 cm." },
  { id: "nino2", cat: "ninos", nombre: "2 años", tipo: "nino", alto: 0.875, nota: "Media en España a los 2 años: 88 cm los niños, 87 las niñas." },
  { id: "nino4", cat: "ninos", nombre: "4 años", tipo: "nino", alto: 1.03, nota: "Media en España a los 4 años: 104 cm los niños, 103 las niñas." },
  { id: "nino6", cat: "ninos", nombre: "6 años", tipo: "nino", alto: 1.165, nota: "Media en España a los 6 años: 116,5 cm." },
  { id: "nino8", cat: "ninos", nombre: "8 años", tipo: "nino", alto: 1.29, nota: "Media en España a los 8 años: 129 cm los niños, 128 las niñas." },
  { id: "nino10", cat: "ninos", nombre: "10 años", tipo: "nino", alto: 1.395, nota: "Media en España a los 10 años: 139,5 cm." },
  { id: "nino12", cat: "ninos", nombre: "12 años", tipo: "nino", alto: 1.515, nota: "Media en España a los 12 años: 151,5 cm." },
];

// Cosas: forma = qué dibujo usa (ver referencias.js); opt = sus medidas en metros; medida = el texto que se enseña.
export const COSAS = [
  // Perros (cruz = altura a la cruz, largo = del pecho a la grupa)
  { id: "perro_yorkshire", cat: "perros", nombre: "Yorkshire", medida: "22 cm a la cruz", forma: "perro", opt: { cruz: 0.22, largo: 0.27, robusto: 0.95, orejas: "tiesas", cola: "arriba", hocico: 0.7, color: "#a98a5f" }, nota: "La raza más común en España según las encuestas. Hasta 3,2 kg (estándar FCI)." },
  { id: "perro_mestizo", cat: "perros", nombre: "Mestizo mediano", medida: "47 cm a la cruz", forma: "perro", opt: { cruz: 0.47, largo: 0.57, robusto: 1, orejas: "caidas", cola: "arriba", color: "#b99363" }, nota: "El perro más común en España es el mestizo. Tamaño mediano típico, 15 a 20 kg (cifra típica, sin fuente)." },
  { id: "perro_labrador", cat: "perros", nombre: "Labrador", medida: "56 cm a la cruz", forma: "perro", opt: { cruz: 0.56, largo: 0.63, robusto: 1.08, orejas: "caidas", color: "#d2b074" }, nota: "Estándar FCI: 56-57 cm el macho, 54-56 la hembra; 25 a 36 kg." },
  { id: "perro_pastor", cat: "perros", nombre: "Pastor alemán", medida: "62 cm a la cruz", forma: "perro", opt: { cruz: 0.62, largo: 0.7, robusto: 1, orejas: "tiesas", hocico: 1.15, color: "#8d6b45" }, nota: "Estándar FCI: 60-65 cm el macho, 55-60 la hembra; 22 a 40 kg." },
  // Maletas
  { id: "bolso_asiento", cat: "maletas", nombre: "Mochila bajo el asiento", medida: "40 × 30 × 20 cm", forma: "mochila", opt: { alto: 0.4, ancho: 0.3, fondo: 0.2 }, nota: "El bulto gratis de Ryanair, Vueling y Jet2 (Iberia y Air Europa: 40 × 30 × 15)." },
  { id: "maleta_cabina", cat: "maletas", nombre: "Maleta de cabina", medida: "55 × 40 × 20 cm", forma: "maleta", opt: { alto: 0.55, ancho: 0.4, fondo: 0.2, ruedas: true, asa: 0.45, color: "#4c6a8a" }, nota: "Máximo de Ryanair y Vueling (10 kg); cabe en casi todas las aerolíneas (Iberia admite 56 × 40 × 25)." },
  { id: "maleta_mediana", cat: "maletas", nombre: "Maleta mediana facturada", medida: "67 × 45 × 26 cm", forma: "maleta", opt: { alto: 0.67, ancho: 0.45, fondo: 0.26, ruedas: true, asa: 0.38, color: "#7a5a8a" }, nota: "Talla M habitual, 65-70 litros (cifra típica: las aerolíneas no fijan la medida, sí el peso: 20-23 kg)." },
  { id: "maleta_medida", cat: "maletas", nombre: "Maleta a medida", medida: "pon tú las medidas", forma: "maleta", aMedida: true, opt: { alto: 0.65, ancho: 0.42, fondo: 0.26, ruedas: true, asa: 0.3, color: "#4c7a6a" }, nota: "Escribe el ancho, el fondo y el alto de tu maleta; debajo sale cuántos litros hace." },
  { id: "maleta_grande", cat: "maletas", nombre: "Maleta grande facturada", medida: "77 × 50 × 31 cm", forma: "maleta", opt: { alto: 0.77, ancho: 0.5, fondo: 0.31, ruedas: true, asa: 0.32, color: "#8a5a4c" }, nota: "Unos 100 litros: el límite de 158 cm de suma de Vueling, Iberia y Air Europa." },
  // Bebé y niños en el coche
  { id: "portabebe", cat: "bebe", nombre: "Silla de bebé (huevo)", medida: "44 × 72 × 57 cm", forma: "portabebe", opt: { ancho: 0.44, fondo: 0.72, alto: 0.57 }, nota: "Maxi-Cosi CabrioFix i-Size (medidas de tienda)." },
  { id: "silla_infantil", cat: "bebe", nombre: "Silla infantil 100-150 cm", medida: "50 × 39 × 70 cm", forma: "sillaInfantil", opt: { ancho: 0.505, fondo: 0.39, alto: 0.7 }, nota: "Cybex Solution T i-Fix: 50,5 de ancho, 39 de fondo y de 62,5 a 80 de alto según el reposacabezas." },
  { id: "carrito", cat: "bebe", nombre: "Carrito de bebé", medida: "60 × 93 × 105 cm", forma: "carrito", opt: { ancho: 0.6, fondo: 0.93, alto: 1.05 }, nota: "Bugaboo Fox 5 desplegado." },
  // Calle
  { id: "plaza", cat: "calle", nombre: "Plaza de aparcamiento", medida: "2,50 × 4,50 m", forma: "plaza", suelo: true, opt: { ancho: 2.5, fondo: 4.5 }, nota: "Plaza de garaje para coche mediano (Plan General de Madrid). En la calle, en batería, el mínimo es 2,40 × 4,50." },
  { id: "plaza_grande", cat: "calle", nombre: "Plaza grande", medida: "2,50 × 5,00 m", forma: "plaza", suelo: true, opt: { ancho: 2.5, fondo: 5.0 }, nota: "Plaza de garaje para coche grande (Plan General de Madrid)." },
  { id: "plaza_linea", cat: "calle", nombre: "Plaza en línea", medida: "2,20 × 5,00 m", forma: "plaza", suelo: true, opt: { ancho: 2.2, fondo: 5.0 }, nota: "Aparcamiento en línea en la calle (mínimo habitual 2,20 × 4,50)." },
  { id: "plaza_pmr", cat: "calle", nombre: "Plaza movilidad reducida", medida: "2,20 + 1,50 × 5,00 m", forma: "plaza", suelo: true, opt: { ancho: 2.2, fondo: 5.0, pasillo: 1.5 }, nota: "Orden TMA/851/2021: 5,00 × 2,20 m más una franja lateral de 1,50 m." },
  // Vehículos grandes y motos: medidas típicas de cada clase (no de un modelo concreto) y máximos legales de ancho y largo
  { id: "scooter", cat: "vehiculos", nombre: "Scooter 125", medida: "1,94 × 0,74 × 1,11 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "scooter", largo: 1.94, ancho: 0.74, alto: 1.11, color: "#c9ced3" } },
  // Coches con modelo 3D de otros autores (Sketchfab, CC BY 4.0), puestos a su largo real; ancho y alto son los del modelo, con retrovisores. anchoCaja (sin retrovisores), volDel y batalla están medidos sobre el propio modelo (dónde pisan sus ruedas), para alinear por ejes.
  { id: "glb_megane2", cat: "vehiculos", nombre: "Renault Mégane II", medida: "4,21 × 2,08 × 1,41 m", forma: "modelo", vehiculo: true, real: true, nota: "«Renault Megane 2», de bicep (Sketchfab), CC BY 4.0", opt: { archivo: "megane2.glb", largo: 4.209, ancho: 2.075, alto: 1.414, anchoCaja: 1.80, volDel: 0.769, batalla: 2.588 } },
  { id: "glb_bmw_e90", cat: "vehiculos", nombre: "BMW Serie 3 E90", medida: "4,52 × 2,02 × 1,43 m", forma: "modelo", vehiculo: true, real: true, nota: "«BMW 320i E90 Low Polly», de rifdanzz (Sketchfab), CC BY 4.0", opt: { archivo: "bmw_e90.glb", largo: 4.52, ancho: 2.016, alto: 1.43, anchoCaja: 1.80, volDel: 0.742, batalla: 2.784 } },
  { id: "glb_golf_r32", cat: "vehiculos", nombre: "Volkswagen Golf R32", medida: "4,18 × 1,96 × 1,36 m", forma: "modelo", vehiculo: true, real: true, nota: "«Golf R32», de Nick Broad (Sketchfab), CC BY 4.0", opt: { archivo: "golf_r32.glb", largo: 4.176, ancho: 1.96, alto: 1.362, anchoCaja: 1.75, volDel: 0.873, batalla: 2.512 } },
  { id: "glb_ibiza_1996", cat: "vehiculos", nombre: "Seat Ibiza de 1996", medida: "3,81 × 1,82 × 1,27 m", forma: "modelo", vehiculo: true, real: true, nota: "«1996 Seat Ibiza (Free Download)», de Ricy (Sketchfab), CC BY 4.0", opt: { archivo: "ibiza_1996.glb", largo: 3.813, ancho: 1.817, alto: 1.272, anchoCaja: 1.625, volDel: 0.782, batalla: 2.449 } },
  { id: "moto", cat: "vehiculos", nombre: "Moto media", medida: "2,09 × 0,78 × 1,10 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "moto", largo: 2.09, ancho: 0.78, alto: 1.1, color: "#2f5f8f" } },
  { id: "furgoneta", cat: "vehiculos", nombre: "Furgoneta pequeña", medida: "4,40 × 1,85 × 1,80 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "furgoneta", largo: 4.4, ancho: 1.85, alto: 1.8, rueda: 0.65, color: "#e4e7ea" } },
  { id: "furgon", cat: "vehiculos", nombre: "Furgón de reparto", medida: "5,93 × 2,02 × 2,62 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "furgoneta", largo: 5.93, ancho: 2.02, alto: 2.62, rueda: 0.7, color: "#e4e7ea" } },
  { id: "autobus", cat: "vehiculos", nombre: "Autobús urbano", medida: "12,00 × 2,55 × 3,00 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "autobus", largo: 12, ancho: 2.55, alto: 3.0, rueda: 0.96, color: "#c8372d" } },
  { id: "camion", cat: "vehiculos", nombre: "Camión de reparto", medida: "8,00 × 2,50 × 3,50 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "camion", largo: 8, ancho: 2.5, alto: 3.5, rueda: 0.9, color: "#3a6ea5" } },
  { id: "trailer", cat: "vehiculos", nombre: "Tráiler", medida: "16,50 × 2,55 × 4,00 m", forma: "vehiculo", vehiculo: true, opt: { tipo: "trailer", largo: 16.5, ancho: 2.55, alto: 4.0, rueda: 1.0, color: "#b23a32" } },
  // Contenedores marítimos ISO: medidas de fuera, de dentro y de la puerta (las de la norma; cada fabricante varía unos milímetros)
  { id: "cont20", cat: "vehiculos", nombre: "Contenedor 20 pies", medida: "6,06 × 2,44 × 2,59 m", forma: "contenedorISO", vehiculo: true, contenedor: true, opt: { largo: 6.058, ancho: 2.438, alto: 2.591, dentro: [5.898, 2.352, 2.393], puerta: [2.34, 2.28], color: "#2f6f9f" } },
  { id: "cont40", cat: "vehiculos", nombre: "Contenedor 40 pies", medida: "12,19 × 2,44 × 2,59 m", forma: "contenedorISO", vehiculo: true, contenedor: true, opt: { largo: 12.192, ancho: 2.438, alto: 2.591, dentro: [12.032, 2.352, 2.393], puerta: [2.34, 2.28], color: "#a8452f" } },
  { id: "cont40hc", cat: "vehiculos", nombre: "Contenedor 40 pies alto", medida: "12,19 × 2,44 × 2,90 m", forma: "contenedorISO", vehiculo: true, contenedor: true, opt: { largo: 12.192, ancho: 2.438, alto: 2.896, dentro: [12.032, 2.352, 2.698], puerta: [2.34, 2.585], color: "#3f7d4e" } },
  { id: "buzon", cat: "calle", nombre: "Buzón de Correos", medida: "1,63 m de alto", forma: "buzon", opt: { ancho: 0.5, alto: 1.63 }, nota: "Buzón amarillo de columna: 163 cm de alto y 50 de diámetro (pliego de Correos de 2019)." },
  { id: "banco", cat: "calle", nombre: "Banco de calle", medida: "1,80 m de largo", forma: "banco", opt: { ancho: 1.8, fondo: 0.72, alto: 0.835 }, nota: "Banco de listones tipo NeoBarcino: 180 × 72 × 83,5 cm, asiento a unos 45 cm." },
  { id: "papelera", cat: "calle", nombre: "Papelera", medida: "1,05 m de alto", forma: "papelera", opt: { ancho: 0.36, alto: 1.05 }, nota: "Papelera urbana de poste: boca entre 70 y 90 cm (Orden TMA)." },
  { id: "bolardo", cat: "calle", nombre: "Bolardo", medida: "1,00 m de alto", forma: "bolardo", opt: { ancho: 0.1, alto: 1.0 }, nota: "La norma pide entre 75 y 100 cm de alto y al menos 10 de diámetro." },
  { id: "senal", cat: "calle", nombre: "Señal de tráfico", medida: "2,80 m (disco de 60 cm)", forma: "senal", opt: { alto: 2.8, disco: 0.6 }, nota: "En ciudad, disco de 60 cm con el borde inferior a 2,20 m del suelo como mínimo." },
  { id: "farola", cat: "calle", nombre: "Farola baja", medida: "4 m de alto", forma: "farola", opt: { alto: 4 }, nota: "Las de acera miden de 3 a 5 m; las de calzada, de 8 a 12." },
  { id: "contenedor", cat: "calle", nombre: "Contenedor 1.100 L", medida: "1,38 × 1,08 × 1,37 m", forma: "contenedor", opt: { ancho: 1.375, fondo: 1.075, alto: 1.37 }, nota: "Contenedor de cuatro ruedas de 1.100 litros (ficha de ESE)." },
  { id: "parquimetro", cat: "calle", nombre: "Parquímetro", medida: "1,67 m de alto", forma: "parquimetro", opt: { ancho: 0.475, fondo: 0.38, alto: 1.674 }, nota: "Flowbird Strada: 167 × 47,5 × 38 cm." },
  { id: "bici", cat: "calle", nombre: "Bicicleta", medida: "1,90 m de largo", forma: "bici", opt: { largo: 1.9, ancho: 0.6, alto: 1.1, rueda: 0.7, sillin: 0.95 }, nota: "Bicicleta urbana de adulto: 190 × 60 × 110 cm (manual del IDAE)." },
  { id: "patinete", cat: "calle", nombre: "Patinete eléctrico", medida: "1,14 m de largo", forma: "patinete", opt: { largo: 1.144, ancho: 0.48, alto: 1.178 }, nota: "Xiaomi Electric Scooter 4: 114 de largo y 118 de alto." },
  // Cosas de todos los días
  { id: "carro_compra", cat: "varios", nombre: "Carro del súper", medida: "61 × 100 × 104 cm", forma: "carroCompra", opt: { ancho: 0.61, fondo: 1.0, alto: 1.035 }, nota: "Carro de supermercado de 180 litros." },
  { id: "pale", cat: "varios", nombre: "Palé europeo", medida: "120 × 80 × 14,4 cm", forma: "pale", opt: { ancho: 1.2, fondo: 0.8, alto: 0.144 }, nota: "Medida oficial EPAL." },
  { id: "caja_mudanza", cat: "varios", nombre: "Caja de mudanza", medida: "64 × 34 × 40 cm", forma: "cajaCarton", opt: { ancho: 0.64, fondo: 0.34, alto: 0.4 }, nota: "Caja de mudanza grande de IKEA." },
  { id: "bombona", cat: "varios", nombre: "Bombona de butano", medida: "30 × 57 cm", forma: "bombona", opt: { ancho: 0.3, alto: 0.57 }, nota: "Bombona naranja de 12,5 kg: 30 cm de diámetro y 47,5 de alto sin la válvula (Repsol); con el collarín, unos 57." },
  { id: "pack_agua", cat: "varios", nombre: "Pack de 6 botellas", medida: "27 × 18 × 32 cm", forma: "packAgua", opt: { ancho: 0.27, fondo: 0.18, alto: 0.32 }, nota: "Seis botellas de 1,5 litros (cifra típica, sin fuente)." },
  { id: "nevera", cat: "varios", nombre: "Nevera de playa", medida: "42 × 31 × 41 cm", forma: "nevera", opt: { ancho: 0.424, fondo: 0.313, alto: 0.407 }, nota: "Campingaz Icetime Plus de 26 litros." },
  { id: "balon", cat: "varios", nombre: "Balón de playa", medida: "40 cm", forma: "balon", opt: { alto: 0.4 }, nota: "El de 51 cm de etiqueta mide unos 40 hinchado." },
  { id: "sombrilla", cat: "varios", nombre: "Sombrilla", medida: "1,60 m de ancho, 1,95 de alto", forma: "sombrilla", opt: { alto: 1.95, ancho: 1.6 }, nota: "Sombrilla de playa de 160 cm de diámetro (Decathlon); la altura es una cifra típica." },
  // A medida
  { id: "mueble", cat: "medida", nombre: "Bulto a medida", medida: "caja, cuña, cilindro…", forma: "mueble", aMedida: true, opt: { ancho: 0.8, fondo: 0.4, alto: 0.9 } },
  { id: "suelo_pieza", cat: "medida", nombre: "Suelo", medida: "4 × 4 m", forma: "mueble", aMedida: true, opt: { ancho: 4, fondo: 4, alto: 0.02, color: "#8f979e", macizo: true, textura: "floor_tiles_06" } },
  { id: "techo", cat: "medida", nombre: "Techo plano", medida: "4 × 4 m, a 2,5 m", forma: "mueble", aMedida: true, alza: 2.5, opt: { ancho: 4, fondo: 4, alto: 0.15, color: "#aab2b9", macizo: true } },
  { id: "tejado", cat: "medida", nombre: "Tejado a dos aguas", medida: "4 × 4 m, sube 1,2 m", forma: "mueble", aMedida: true, alza: 2.5, opt: { ancho: 4, fondo: 4, alto: 1.2, figura: "tejado", color: "#b5654a", macizo: true, textura: "clay_roof_tiles" } },
  { id: "pared", cat: "medida", nombre: "Pared", medida: "3 m × 15 cm × 2,5 m", forma: "mueble", aMedida: true, opt: { ancho: 3, fondo: 0.15, alto: 2.5, color: "#9aa3ab", macizo: true } },
  { id: "bordillo", cat: "medida", nombre: "Bordillo", medida: "3 m × 15 × 14 cm", forma: "mueble", aMedida: true, opt: { ancho: 3, fondo: 0.15, alto: 0.14, color: "#8d949a", macizo: true } },
  { id: "rampa", cat: "medida", nombre: "Rampa", medida: "2,5 × 4 m, sube 64 cm", forma: "mueble", aMedida: true, opt: { ancho: 2.5, fondo: 4, alto: 0.64, figura: "cuna", color: "#7b848c", macizo: true } },
  { id: "columna", cat: "medida", nombre: "Columna", medida: "40 cm × 2,5 m", forma: "mueble", aMedida: true, opt: { ancho: 0.4, fondo: 0.4, alto: 2.5, figura: "cilindro", color: "#9aa3ab", macizo: true } },
];

// Coches de comparación: los cinco modelos que más circulan en España (estudios de CARFAX de 2024 a 2026 sobre el parque; la DGT no publica
// una tabla por modelo), cada uno en su generación más abundante y en la actual, más el BMW del visor. Medidas de ficha (km77) en metros.
// perfil: la silueta de lado, cada punto como [fracción del largo desde el morro, altura en metros]: capo = borde delantero del capó,
// base = base del parabrisas, techo1 = donde empieza el techo, cima = punto más alto, techo2 = donde acaba, luneta = fin de la luneta,
// cola = fin de la tapa del maletero (solo berlinas). El del Golf V está medido sobre una foto de perfil; los demás son estimados (±5 cm).
// repuesto: dibuja = se pinta de puntos dónde va; y = altura de su centro sobre el suelo.
const P_IBIZA = { capo: [0.05, 0.74], base: [0.27, 0.965], techo1: [0.47, 1.39], cima: [0.6, 1.441], techo2: [0.89, 1.39], luneta: [0.965, 0.99] };
const P_GOLF = { capo: [0.05, 0.77], base: [0.27, 1.0], techo1: [0.47, 1.42], cima: [0.66, 1.485], techo2: [0.9, 1.427], luneta: [0.975, 1.0] };
const P_LEON = { capo: [0.05, 0.72], base: [0.29, 0.985], techo1: [0.49, 1.41], cima: [0.6, 1.459], techo2: [0.9, 1.4], luneta: [0.965, 1.01] };
const P_CLIO = { capo: [0.05, 0.73], base: [0.27, 0.975], techo1: [0.48, 1.4], cima: [0.57, 1.448], techo2: [0.91, 1.37], luneta: [0.97, 1.03] };
const P_MEGANE = { capo: [0.05, 0.74], base: [0.26, 0.99], techo1: [0.47, 1.41], cima: [0.58, 1.457], techo2: [0.865, 1.4], luneta: [0.905, 1.04], cola: [0.985, 1.0] };
const P_E90 = { capo: [0.03, 0.7], base: [0.3, 0.96], techo1: [0.46, 1.385], cima: [0.55, 1.421], techo2: [0.74, 1.37], luneta: [0.87, 1.09], cola: [0.99, 1.08] };
const sube = (p, alto) => { const k = alto / p.cima[1], q = {}; for (const n in p) q[n] = [p[n][0], p[n][1] * (n === "capo" || n === "base" || n === "luneta" || n === "cola" ? 1 : k)]; return q; };   // misma silueta, otro alto
export const COCHES = [
  { id: "seat_ibiza", nombre: "Seat Ibiza 2002-08", puesto: 1, largo: 3.953, ancho: 1.698, alto: 1.441, batalla: 2.46, viaDel: 1.419, viaTras: 1.408, volDel: 0.831, rueda: 0.578, neumatico: "185/60 R14", maletero: 267, perfil: P_IBIZA, color: "#b9c0c6",
    repuesto: { dibuja: true, y: 0.36, texto: "de serie y de tamaño normal, bajo el piso del maletero (manual de SEAT)." },
    nota: "El coche que más circula en España (3 % del parque, unas 780.000 unidades). Generación más abundante: la tercera (6L)." },
  { id: "vw_golf", nombre: "VW Golf V 2003-08", puesto: 2, largo: 4.204, ancho: 1.759, anchoEspejos: 2.01, alto: 1.485, batalla: 2.578, viaDel: 1.54, viaTras: 1.518, volDel: 0.88, rueda: 0.635, neumatico: "195/65 R15", maletero: 350, perfil: P_GOLF, color: "#aeb8c4",
    repuesto: { dibuja: true, y: 0.37, texto: "de emergencia de serie (la normal era opción); bajo el piso del maletero, que es lo habitual (sin fuente que lo confirme)." },
    nota: "Segundo en el parque (3 %, unas 770.000 unidades). Su silueta está medida sobre una foto de perfil." },
  { id: "seat_leon", nombre: "Seat León 2012-20", puesto: 3, largo: 4.263, ancho: 1.816, anchoEspejos: 1.975, alto: 1.459, batalla: 2.636, viaDel: 1.544, viaTras: 1.514, volDel: 0.853, rueda: 0.632, libre: 0.154, neumatico: "205/55 R16", maletero: 380, perfil: P_LEON, color: "#c4bdb4",
    repuesto: { dibuja: true, opcional: true, y: 0.37, texto: "de serie lleva kit antipinchazos; la rueda pequeña era una opción (50 €) y va bajo el piso del maletero (lo habitual, sin fuente)." },
    nota: "Tercero en el parque (unas 550.000 unidades). Generación más abundante: la tercera (5F)." },
  { id: "renault_clio", nombre: "Renault Clio 2012-19", puesto: 4, largo: 4.062, ancho: 1.732, anchoEspejos: 1.945, alto: 1.448, batalla: 2.589, viaDel: 1.506, viaTras: 1.506, volDel: 0.851, rueda: 0.622, libre: 0.12, neumatico: "185/65 R15", maletero: 300, perfil: P_CLIO, color: "#c9b9b4",
    repuesto: { dibuja: true, opcional: true, y: 0.25, texto: "de serie lleva kit antipinchazos; la de emergencia era opción (100 €) y va por fuera, bajo el coche, junto al escape." },
    nota: "Cuarto en el parque (2 %, en torno a 500.000). Generación tomada: la cuarta (es la deducción menos segura)." },
  { id: "renault_megane", nombre: "Renault Mégane 2002-09", puesto: 5, largo: 4.209, ancho: 1.777, alto: 1.457, batalla: 2.625, viaDel: 1.51, viaTras: 1.506, volDel: 0.842, rueda: 0.632, libre: 0.12, neumatico: "205/55 R16", maletero: 330, perfil: P_MEGANE, color: "#b4c2bd",
    repuesto: { dibuja: true, y: 0.37, texto: "no hay dato de ficha; lo habitual en este coche es llevarla bajo el piso del maletero." },
    nota: "Quinto en el parque (2 %, en torno a 500.000), reñido con el Ford Focus. Generación más abundante: la segunda." },
  { id: "bmw_e90", nombre: "BMW Serie 3 2005-08", largo: 4.52, ancho: 1.817, anchoEspejos: 2.013, alto: 1.421, batalla: 2.76, viaDel: 1.5, viaTras: 1.513, volDel: 0.755, rueda: 0.632, libre: 0.142, neumatico: "205/55 R16", maletero: 460, perfil: P_E90, color: "#8f979e",
    repuesto: { dibuja: false, texto: "no lleva: monta de serie neumáticos que ruedan pinchados (runflat)." },
    nota: "El coche del visor de ejemplo (E90 berlina), para ponerlo junto a otros objetos." },
  { id: "seat_ibiza_hoy", nombre: "Seat Ibiza actual", largo: 4.07, ancho: 1.78, anchoEspejos: 1.942, alto: 1.447, batalla: 2.564, viaDel: 1.521, viaTras: 1.505, volDel: 0.8, rueda: 0.621, maletero: 355, perfil: sube(P_IBIZA, 1.447), color: "#b9c0c6",
    repuesto: { dibuja: false, texto: "sin dato en la ficha de 2026." }, nota: "Modelo de 2026 (ficha provisional). Silueta: la del Ibiza anterior ajustada a sus medidas." },
  { id: "vw_golf_hoy", nombre: "VW Golf actual", largo: 4.282, ancho: 1.789, anchoEspejos: 2.073, alto: 1.483, batalla: 2.62, viaDel: 1.55, viaTras: 1.518, volDel: 0.88, rueda: 0.632, libre: 0.134, neumatico: "205/55 R16", maletero: 381, perfil: sube(P_GOLF, 1.483), color: "#aeb8c4",
    repuesto: { dibuja: true, opcional: true, y: 0.37, texto: "de serie lleva kit antipinchazos; la de emergencia es opción (149 €), bajo el piso del maletero." }, nota: "Golf VIII (2024). Silueta: la del Golf V ajustada a sus medidas." },
  { id: "seat_leon_hoy", nombre: "Seat León actual", largo: 4.368, ancho: 1.8, anchoEspejos: 1.991, alto: 1.456, batalla: 2.686, viaDel: 1.545, viaTras: 1.516, volDel: 0.888, rueda: 0.632, neumatico: "205/55 R16", maletero: 380, perfil: sube(P_LEON, 1.456), color: "#c4bdb4",
    repuesto: { dibuja: true, opcional: true, y: 0.37, texto: "de serie lleva kit antipinchazos; la de emergencia es opción (104 €), bajo el piso del maletero." }, nota: "León IV. Silueta: la del León anterior ajustada a sus medidas." },
  { id: "renault_clio_hoy", nombre: "Renault Clio actual", largo: 4.116, ancho: 1.768, anchoEspejos: 2.006, alto: 1.451, batalla: 2.591, viaDel: 1.503, viaTras: 1.503, volDel: 0.859, rueda: 0.64, libre: 0.142, neumatico: "195/60 R16", maletero: 309, perfil: sube(P_CLIO, 1.451), color: "#c9b9b4",
    repuesto: { dibuja: true, opcional: true, y: 0.37, texto: "de serie lleva kit antipinchazos; la rueda normal es opción (200 €)." }, nota: "Clio VI (2026). Silueta: la del Clio IV ajustada a sus medidas." },
  { id: "coche_medida", nombre: "Coche a medida", puesto: 99, aMedida: true, largo: 4.3, ancho: 1.8, alto: 1.48, batalla: 2.62, viaDel: 1.54, viaTras: 1.54, volDel: 0.86, rueda: 0.63, maletero: 0, perfil: P_GOLF, color: "#d7b46a",
    nota: "Un compacto corriente de partida: ponle tú el largo, el ancho, el alto y la batalla." },
];
