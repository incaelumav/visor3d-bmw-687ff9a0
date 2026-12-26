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
#refPanel .cats { display: flex; flex-wrap: wrap; gap: 5px; padding-bottom: 6px; }
#refPanel, #refFicha { resize: both; min-width: 230px; min-height: 60px; max-width: calc(100vw - 16px); }
#refPanel .cab, #refFicha .cab { cursor: move; touch-action: none; user-select: none; }
#refPanel .cats::-webkit-scrollbar { display: none; }
#refPanel .cats button { flex: none; border-radius: 999px; min-height: 30px; padding: 3px 10px; }
#refPanel .lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 5px; margin-top: 4px; }
#refPanel .lista button { text-align: left; display: flex; flex-direction: column; gap: 1px; line-height: 1.15; }
#refPanel .lista small, #refPanel .fila small { color: var(--tenue); font-size: 11px; }
#refPanel h3 { font: 500 12px var(--cuerpo); color: var(--tenue); text-transform: uppercase; letter-spacing: 0.06em; margin: 12px 0 5px; }
#refPanel .fila { display: flex; align-items: center; gap: 5px; padding: 2px 0; }
#refPanel .fila .nom { flex: 1; min-width: 0; text-align: left; overflow: hidden; white-space: nowrap; }
#refPanel .fila .nom > span { display: inline-block; white-space: nowrap; }
#refPanel .fila input.nomG { flex: 1; min-width: 0; font: 600 13px var(--cuerpo); color: var(--texto); background: rgba(0,0,0,0.35); border: 1px solid var(--acento); border-radius: 8px; padding: 6px 8px; }
#refPanel .fila.cabG .mini { width: 30px; }
#refPanel .fila input.colG { width: 26px; height: 30px; flex: none; padding: 0; border-radius: 6px; }
#refPanel .fila { border-radius: 4px; padding-left: 5px; }
#refPanel .fila .mini, #refPanel .grupo .mini { width: 34px; padding: 0; flex: none; display: inline-flex; align-items: center; justify-content: center; }
#refPanel button:disabled { opacity: 0.35; cursor: default; }
#refPanel button.quita, .refV button.quita { color: #ff8f85; border-color: rgba(255, 96, 84, 0.55); background: rgba(150, 30, 24, 0.22); }
#refPanel output.num, .refV output.num, #refFicha output.num { cursor: text; border-bottom: 1px dashed rgba(232, 237, 242, 0.3); }
#refPanel output.num input, .refV output.num input, #refFicha output.num input { width: 64px; font: inherit; color: var(--texto); background: rgba(0, 0, 0, 0.4); border: 1px solid var(--acento); border-radius: 6px; padding: 2px 4px; }
#refPanel details.pleg { margin: 4px 0; } #refPanel details.pleg > summary { cursor: pointer; color: var(--tenue); padding: 4px 0; font-size: 13px; }
#refPanel .lista button.conMini { display: grid; grid-template-columns: 40px 1fr; column-gap: 7px; align-items: center; padding-left: 6px; }
#refPanel .lista button.conMini img { width: 40px; height: 40px; grid-row: 1 / span 2; object-fit: contain; }
#refPanel .lista button.conMini span { align-self: end; } #refPanel .lista button.conMini small { align-self: start; }
#refPanel.plegada > :not(.cab), .refV.plegada > :not(.cab) { display: none !important; }
#refPanel.plegada, .refV.plegada { min-height: 0; resize: none; width: auto; } .plegada .cab { margin-bottom: 0 !important; }
.cab .tri { margin-left: auto; width: 34px; padding: 0; }
.refV .punto { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; margin: -5px 3px -5px -1px; vertical-align: middle; cursor: pointer; border-radius: 6px; }
.refV .punto::before { content: ""; width: 7px; height: 7px; border-radius: 50%; border: 1.5px solid var(--tenue); box-sizing: border-box; }
.refV .punto:hover { background: rgba(255, 255, 255, 0.08); } .refV .punto:hover::before { border-color: var(--texto); }
.refV .punto.si::before { background: var(--acento); border-color: var(--acento); box-shadow: 0 0 6px rgba(255, 178, 36, 0.6); }
.refV details > summary { cursor: pointer; padding: 3px 0; } .refV details.apagado > summary { color: var(--tenue); } .refV details.apagado > .grupo { opacity: 0.55; }
#refEdit { width: 330px; left: 470px; } #refEdit select { max-width: 190px; }
@media (max-width: 760px) { #refEdit { left: 8px; width: min(360px, calc(100vw - 16px)); } } #refEdit canvas { width: 100%; height: auto; border: 1px solid var(--linea); border-radius: 10px; margin-top: 6px; touch-action: none; cursor: crosshair; }
#refEdit h3 { font: 600 12px var(--cuerpo); letter-spacing: 0.06em; text-transform: uppercase; color: var(--tenue); margin: 10px 0 4px; }
#refPanel .fila.dentro { padding-left: 14px; } #refPanel .fila.cabG .nom { font-weight: 600; }
#refPanel .fila input[type=checkbox] { width: 18px; height: 18px; flex: none; accent-color: var(--acento); margin: 0; }
#refPanel input[type=color] { width: 44px; height: 30px; padding: 1px; background: rgba(0,0,0,0.35); border: 1px solid var(--linea); border-radius: 6px; }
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
.refEtq.choca { background: #b3261e; color: #fff; border-color: #ff8a80; }
.refEtq.cota { border-color: var(--acento); color: var(--acento); font-variant-numeric: tabular-nums; }
.refEtq.fina { font-size: 11px; padding: 1px 6px; background: rgba(20, 23, 26, 0.72); border-color: rgba(255, 178, 36, 0.55); }
.refEtq.grados { border: none; background: none; padding: 0; color: var(--acento); font: 600 12px var(--cuerpo); text-shadow: 0 0 4px #000, 0 0 2px #000; }
#vistas button[data-vista] { display: none !important; }          /* frontal, lateral, trasera y desde arriba se eligen ya en la bola de vista */
#refMenu { position: fixed; z-index: 60; display: flex; flex-direction: column; gap: 2px; min-width: 190px; padding: 6px; background: rgba(20, 23, 26, 0.97); border: 1px solid var(--linea); border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); }
#refMenu[hidden] { display: none; } #refMenu b { font: 600 12px var(--cuerpo); color: var(--tenue); padding: 2px 8px 4px; }
#refMenu button { min-height: 30px; padding: 4px 8px; text-align: left; font: 500 13px var(--cuerpo); border: none; border-radius: 8px; background: none; color: var(--texto); cursor: pointer; }
#refMenu button:hover { background: rgba(255, 255, 255, 0.08); } #refMenu button.quita { color: #ff8a80; }
.refPalo { position: absolute; left: 0; top: 0; height: 1px; background: rgba(255, 178, 36, 0.75); transform-origin: 0 50%; pointer-events: none; } .refPalo[hidden] { display: none; }
.refEtq.elegida { border-color: var(--acento); }
.refMas { position: absolute; left: 0; top: 0; width: 26px; height: 26px; padding: 0; border-radius: 50%; border: 1.5px solid var(--acento); background: rgba(20, 23, 26, 0.92); color: var(--acento); font: 700 18px/1 var(--cuerpo); cursor: pointer; pointer-events: auto; }
.refMas:hover { background: var(--acento); color: #14171a; }
#refBola { position: fixed; right: 12px; top: 44px; z-index: 13; width: 136px; height: 136px; touch-action: none; user-select: none; -webkit-user-select: none; }
#refBola canvas { width: 100%; height: 100%; display: block; cursor: grab; touch-action: none; }
#refBola .cab { position: absolute; left: 0; top: 0; width: 22px; height: 22px; line-height: 22px; text-align: center; font-size: 13px; color: rgba(232, 237, 242, 0.4); cursor: move; border-radius: 6px; }
#refBola .cab:hover { color: var(--acento); background: rgba(255, 255, 255, 0.08); }
body.caminando #refBola { display: none; }
#refPlano { position: absolute; right: 0; top: calc(100% + 6px); width: 100%; aspect-ratio: 600 / 420; transition: width 0.18s ease; }
#refPlano[hidden] { display: none; }
#refPlano.fijo, #refPlano.arr, #refPlano.tira { width: var(--plano, 560px); max-width: calc(100vw - 16px); } #refPlano.tira { transition: none; }
#refPlano .asaT { position: absolute; left: 0; bottom: 0; width: 20px; height: 20px; display: none; cursor: nesw-resize; touch-action: none; }
#refPlano .asaT::before { content: ""; position: absolute; left: 4px; bottom: 4px; width: 8px; height: 8px; border-left: 2px solid rgba(232, 237, 242, 0.5); border-bottom: 2px solid rgba(232, 237, 242, 0.5); border-radius: 0 0 0 5px; }
#refPlano .asaT:hover::before, #refPlano.tira .asaT::before { border-color: var(--acento); } #refPlano.fijo .asaT, #refPlano.tira .asaT { display: block; }
@media (hover: hover) { #refPlano:hover { width: var(--plano, 560px); max-width: calc(100vw - 16px); } #refPlano:hover .herr { display: flex; } #refPlano:hover .asaT { display: block; } }
#refBola #refPlano canvas { width: 100%; height: 100%; display: block; box-sizing: border-box; border: 1px solid var(--linea); border-radius: 10px; background: rgba(20, 23, 26, 0.92); cursor: crosshair; touch-action: none; }
#refPlano .herr { position: absolute; left: 26px; bottom: 6px; display: none; gap: 4px; } #refPlano.fijo .herr { display: flex; }
#refPlano .herr button { min-height: 26px; height: 26px; padding: 0 8px; font: 500 12px var(--cuerpo); border-radius: 8px; background: rgba(20, 23, 26, 0.85); }
#refPlano .herr button[aria-pressed="true"] { border-color: var(--acento); color: var(--acento); }
#refBola .verP { position: absolute; left: 0; bottom: 0; width: 22px; height: 22px; line-height: 22px; text-align: center; font-size: 13px; color: rgba(232, 237, 242, 0.4); cursor: pointer; border-radius: 6px; }
#refBola .verP.si, #refBola .verP:hover { color: var(--acento); }
#refBola .mano { position: absolute; right: 0; bottom: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; color: rgba(232, 237, 242, 0.45); cursor: pointer; border-radius: 7px; }
#refBola .mano:hover { color: var(--acento); } #refBola .mano.si { color: #14171a; background: var(--acento); }
@media (pointer: coarse) { #refBola .mano { width: 30px; height: 30px; right: -6px; bottom: -6px; color: rgba(232, 237, 242, 0.7); background: rgba(20, 23, 26, 0.7); } }
#refPanel, #refFicha, .refV { padding-top: 0 !important; overflow-x: hidden; scrollbar-width: thin; scrollbar-color: rgba(232, 237, 242, 0.22) transparent; }
#refPanel .cab, #refFicha .cab, .refV .cab { position: sticky; top: 0; z-index: 3; margin: 0 -6px 5px; padding: 6px 6px 4px; gap: 2px; background: rgba(20, 23, 26, 0.97); }
#refPanel .cab h2, #refFicha .cab h2, .refV .cab h2 { flex: 1; font-size: 14px; color: var(--tenue); }
#refPanel .cab button, #refFicha .cab button, .refV .cab button { flex: none; width: 20px; min-width: 0; height: 20px; min-height: 0; margin: 0; padding: 0; border: none; background: none; color: rgba(232, 237, 242, 0.4); font-size: 12px; line-height: 20px; border-radius: 6px; }
#refPanel .cab button:hover, #refFicha .cab button:hover, .refV .cab button:hover { color: var(--acento); background: rgba(255, 255, 255, 0.08); }
@media (max-width: 560px) { #refPanel .cab button, #refFicha .cab button, .refV .cab button { width: 30px; height: 30px; line-height: 30px; font-size: 14px; } }
#refTira { position: fixed; z-index: 12; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
#refTira[hidden] { display: none; }
#refTira button { display: flex; align-items: center; gap: 6px; min-height: 34px; height: 34px; padding: 0 10px 0 8px; border: 1px solid var(--linea); border-left: none; border-radius: 0 13px 13px 0; background: rgba(20, 23, 26, 0.9); color: var(--tenue); font: 500 12.5px var(--cuerpo); cursor: pointer; }
#refTira button span { display: none; white-space: nowrap; } #refTira button:hover span, #refTira button[aria-pressed="true"] span { display: inline; }
#refTira button:hover { color: var(--texto); } #refTira button[aria-pressed="true"] { background: var(--acento); border-color: var(--acento); color: #14171a; }
#refTira .mas { position: relative; } #refTira .mas > button { border-radius: 0 13px 13px 0; }
#refTira .abanico { display: none; position: absolute; left: 100%; top: 50%; width: var(--r); height: calc(var(--r) * 2); transform: translateY(-50%); }
#refTira .mas.ve .abanico { display: block; } #refTira .mas.ve > button { color: var(--texto); }
#refTira .abanico .bola { transition: left 0.16s, right 0.16s, top 0.16s, transform 0.16s, opacity 0.16s; }
#refTira .abanico.conSub .bola:not(.act) { transform: scale(0.72); opacity: 0.8; } #refTira .abanico.conSub .bola span { display: none !important; }
#refTira .abanico .bola.act { background: var(--acento); border-color: var(--acento); color: #14171a; }
#refTira .sub { position: absolute; z-index: 2; transform: translateY(-50%); padding: 7px 8px 8px; background: rgba(20, 23, 26, 0.96); border: 1px solid var(--linea); border-radius: 14px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); }
#refTira .sub b { display: block; height: 30px; margin: 0 2px 5px; font: 600 12px/15px var(--cuerpo); color: var(--texto); overflow: hidden; }
#refTira .sub .red { display: grid; grid-template-columns: repeat(var(--col), 46px); gap: 5px; }
#refTira .sub .red button, #refTira.izq .sub .red button { width: 46px; height: 46px; min-height: 0; padding: 0; justify-content: center; border: 1px solid var(--linea); border-radius: 50%; background: rgba(255, 255, 255, 0.04); overflow: hidden; font-size: 11px; }
#refTira .sub .red button img { width: 38px; height: 38px; object-fit: contain; pointer-events: none; }
#refTira .sub .red button:hover { border-color: var(--acento); background: rgba(255, 178, 36, 0.14); }
#refPanel small.credito { display: block; margin: -2px 0 6px; color: var(--tenue); font-size: 11px; line-height: 1.3; }
.refAli svg { display: block; width: 100%; max-width: 270px; margin: 2px auto 0; }
.refAli .ca { fill: rgba(159, 182, 208, 0.16); stroke: #9fb6d0; stroke-width: 1.4; } .refAli .lu { fill: rgba(159, 182, 208, 0.22); stroke: none; } .refAli .ru { fill: #4b545c; }
.refAli .ej { fill: none; stroke: rgba(214, 222, 228, 0.4); stroke-width: 1; stroke-dasharray: 3 3; } .refAli .fl { fill: none; stroke: rgba(214, 222, 228, 0.6); stroke-width: 1.4; stroke-linecap: round; }
.refAli .pa { cursor: pointer; } .refAli .pv { fill: #14171a; stroke: var(--acento); stroke-width: 1.8; } .refAli .pa:hover .pv { fill: var(--acento); }
.refAli p.nota { margin: 4px 0 6px; min-height: 2.5em; text-align: center; }
.refEtq.previa { border-style: dashed; opacity: 0.92; }
#refTira .abanico .bola { position: absolute; left: calc(var(--x) - 17px); top: calc(50% + var(--y) - 17px); width: 34px; height: 34px; padding: 0; justify-content: center; border: 1px solid var(--linea); border-radius: 50%; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45); }
#refTira .abanico .bola span { position: absolute; left: 40px; padding: 2px 8px; border-radius: 8px; background: rgba(20, 23, 26, 0.95); color: var(--texto); border: 1px solid var(--linea); }
#refTira .abanico .bola[aria-pressed="true"] span { display: none; } #refTira .abanico .bola:hover span { display: inline; }
#refTira.izq .abanico { left: auto; right: 100%; } #refTira.izq .abanico .bola { left: auto; right: calc(var(--x) - 17px); } #refTira.izq .abanico .bola span { left: auto; right: 40px; }
#refTira.izq .mas > button { border-radius: 13px 0 0 13px; }
#refTira.izq { align-items: flex-end; } #refTira.izq button { flex-direction: row-reverse; border-left: 1px solid var(--linea); border-right: none; border-radius: 13px 0 0 13px; padding: 0 8px 0 10px; }
#refTira.arriba { flex-direction: row; align-items: flex-end; overflow-x: auto; scrollbar-width: none; z-index: 30; } #refTira.arriba button { flex: none; border: 1px solid var(--linea); border-bottom: none; border-radius: 13px 13px 0 0; }
#refFicha { position: fixed; right: 12px; top: 292px; width: 292px; max-height: calc(100% - 292px - 160px); overflow-y: auto; scrollbar-width: thin; box-sizing: border-box; z-index: 11; background: rgba(20, 23, 26, 0.9); border: 1px solid var(--linea); border-radius: 14px; padding: 10px 12px; font-size: 13px; }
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
#refFicha .grupo > span { color: var(--tenue); align-self: center; } #refFicha .grupo output { color: var(--acento); align-self: center; font-variant-numeric: tabular-nums; }
#refFicha .grupo input[type=range] { flex: 1; min-width: 90px; accent-color: var(--acento); }
#refFicha .info { color: var(--texto); margin: 6px 0 0; line-height: 1.3; }
.refV { position: fixed; left: 12px; top: 96px; width: 300px; max-height: calc(100% - 96px - 112px); overflow-y: auto; scrollbar-width: thin; box-sizing: border-box; z-index: 12; resize: both; min-width: 230px; min-height: 60px;
  background: rgba(20, 23, 26, 0.9); border: 1px solid var(--linea); border-radius: 14px; padding: 10px 12px; font-size: 13px; }
.refV[hidden] { display: none; }
.refV h2 { font: 600 16px var(--titulo); margin: 0; } .refV .cab { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; cursor: move; touch-action: none; user-select: none; }
.refV .cab button { min-height: 30px; width: 34px; padding: 0; border-radius: 8px; } .refV .nota { color: var(--tenue); font-size: 12px; margin: 0 0 6px; line-height: 1.3; }
.refV .grupo { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; } .refV .grupo button { min-height: 34px; padding: 4px 9px; font-size: 13px; border-radius: 8px; }
.refV .grupo > span { color: var(--tenue); } .refV .grupo output { color: var(--acento); font-variant-numeric: tabular-nums; } .refV input[type=range] { flex: 1; min-width: 90px; accent-color: var(--acento); } .refV .info { margin: 6px 0 0; line-height: 1.3; }
.refV select, .refV input[type=color] { background: rgba(0,0,0,0.35); color: var(--texto); border: 1px solid var(--linea); border-radius: 6px; padding: 3px 5px; font: 500 13px var(--cuerpo); } .refV input[type=color] { width: 44px; height: 28px; padding: 1px; }
.refV .grupo { margin: 4px 0; } .refV details.ajustes { width: 100%; margin-top: 4px; } .refV details.ajustes summary { cursor: pointer; color: var(--tenue); padding: 4px 0; } .refV details.ajustes .grupo > span { flex: 1; }
.refV input[type=number] { width: 70px; font: 500 13px var(--cuerpo); color: var(--texto); background: rgba(0,0,0,0.35); border: 1px solid var(--linea); border-radius: 6px; padding: 5px; } #refCuad { left: auto; right: 12px; top: auto; bottom: 124px; width: 290px; max-height: 60%; } #refCuad .grupo > span { min-width: 74px; }
#refFicha details.ajustes { margin-top: 6px; } #refFicha details.ajustes summary { cursor: pointer; color: var(--tenue); } #refFicha details.ajustes .grupo > span { min-width: 74px; }
#refFicha select, #refFicha input[type=color] { background: rgba(0,0,0,0.35); color: var(--texto); border: 1px solid var(--linea); border-radius: 6px; padding: 3px 5px; font: 500 13px var(--cuerpo); } #refFicha input[type=color] { width: 44px; height: 28px; padding: 1px; }
body.caminando .refV { display: none; }
#refPista { position: fixed; left: 50%; bottom: 128px; transform: translateX(-50%); z-index: 13; background: rgba(20, 23, 26, 0.92); border: 1px solid var(--acento); border-radius: 999px; padding: 7px 14px; font-size: 13px; color: var(--texto); pointer-events: none; max-width: 92vw; text-align: center; transition: opacity 0.4s; }
#refPista[hidden] { display: none; }
#refFicha .grupo button { min-height: 32px; padding: 4px 9px; font-size: 13px; border-radius: 8px; }
#refFicha label { display: flex; align-items: center; gap: 6px; margin-top: 6px; color: var(--tenue); }
#refFicha p { color: var(--tenue); font-size: 11.5px; margin: 6px 0 0; line-height: 1.3; }
body.caminando #refPanel { display: none; }
@media (max-width: 560px) {
  #refPanel { left: 0; right: 0; top: auto; bottom: 0; width: auto; max-height: 46%; border-radius: 14px 14px 0 0; z-index: 30; padding-bottom: max(12px, env(safe-area-inset-bottom)); }
  #refFicha { top: 250px; right: 8px; width: 206px; font-size: 12px; padding: 8px 10px; max-height: calc(100% - 250px - 120px); }
  #refPlano.fijo, #refPlano.arr { width: min(300px, calc(100vw - 16px)); }
  #refBola { width: 84px; height: 84px; top: 94px; right: 6px; }
  .refV, #refEdit { width: min(300px, calc(100vw - 108px)); left: 8px; top: 134px; max-height: calc(100% - 134px - 120px); }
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
  #refBola { width: 92px; height: 92px; top: 40px; right: 6px; }
}`;

const CATS = [["personas", "Personas", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="4.6" r="2.2"/><path d="M9 7v7.2M5 10h8M9 14.2l-3.2 6M9 14.2l3.2 6"/><circle cx="18" cy="10.4" r="1.6"/><path d="M18 12.2v4.4M15.4 14h5.2M18 16.6l-2 3.6M18 16.6l2 3.6"/></svg>'],
  ["vehiculos", "Vehículos", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.7 15.6H3v-3.3l2.6-.8 2.2-3.6h7l3.2 3.6 3 1v3.1h-2"/><path d="M8.7 15.6h6.3"/><circle cx="6.7" cy="15.8" r="2"/><circle cx="17" cy="15.8" r="2"/></svg>'],
  ["perros", "Perros", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.3" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M12 11.5c-3 0-5.2 2.6-5.2 5 0 1.6 1.2 2.6 2.7 2.6 1 0 1.6-.5 2.5-.5s1.5.5 2.5.5c1.5 0 2.7-1 2.7-2.6 0-2.4-2.2-5-5.2-5z"/></svg>'],
  ["maletas", "Maletas", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="11" rx="2"/><path d="M9 8V5.5h6V8M9 12v3M15 12v3"/></svg>'],
  ["bebe", "Bebé", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11a7 7 0 0 1 7-7v7z"/><path d="M5 11h13.5a6.6 6.6 0 0 1-6.7 5A6.6 6.6 0 0 1 5 11zM18.5 11L21 6.5"/><circle cx="8.5" cy="19" r="1.5"/><circle cx="15.5" cy="19" r="1.5"/></svg>'],
  ["calle", "Calle", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21V7.5A4.5 4.5 0 0 1 13.5 3H15M6.5 21h5"/><path d="M15 3h4.5l-.9 3.2h-2.7z"/></svg>'],
  ["varios", "Cosas", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/></svg>'],
  ["medida", "A medida", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16.5L16.5 3 21 7.5 7.5 21zM7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/></svg>']];
const JUNTA = { ninos: "personas", coches: "vehiculos" };      // categorías del catálogo que se enseñan dentro de otra
const OJO_SI = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
const CANDADO_SI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const CANDADO_NO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>';
const OJO_NO = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><path d="M4 4l16 16"/></svg>';
const num = (x, d = 2) => x.toFixed(d).replace(".", ",");
const cm = (m) => Math.round(m * 100) + " cm";
const mOcm = (m) => (m >= 1 ? num(m) + " m" : cm(m));

export async function iniciaReferencias(v) {
  const { THREE, escena, camara, mandos, lienzo, pide, MOVIL } = v;
  const M = v.metro, OBJ = v.objeto, ESCOCHE = OBJ.tipo === "coche";
  const YS = v.ySuelo || 0;                                       // altura (en metros) a la que la página pinta su suelo: lo que va "en el suelo" tiene que ir justo encima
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
    let g = new THREE.Group(); const H = o.alto, tipo = o.tipo || "neutro", m = o.color || { hombre: "#7f9fc4", mujer: "#d59a8a", nino: "#8fc0a0", neutro: "#c9ced3" }[tipo];
    const cabezas = Math.min(7.5, Math.max(4.5, 4.2 + (H - 0.75) * 3.4)), hc = H / cabezas;            // alto de la cabeza
    const pierna = H * (0.33 + 0.14 * Math.min(1, Math.max(0, (H - 0.8) / 0.9)));
    const adulto = Math.min(1, Math.max(0, (H - 1.2) / 0.45));
    const hom = (tipo === "mujer" ? 0.118 : tipo === "hombre" ? 0.132 : 0.124) * H * (0.9 + 0.1 * adulto);    // medio ancho de hombros
    const cad = (tipo === "mujer" ? 0.104 : 0.094) * H, cin = (tipo === "mujer" ? 0.074 : 0.086) * H;
    const yHom = H - hc - 0.03 * H, fondo = 0.062 * H;
    // Sentada: las caderas bajan a la altura de las rodillas, los muslos van hacia delante y las piernas caen desde la rodilla
    const todo = g, sent = !!o.sentada, yRod = pierna * 0.52, muslo = pierna * 0.48; { const sup = new THREE.Group(); if (sent) sup.position.y = -muslo; todo.add(sup); g = sup; }
    g.add(torso([[pierna - 0.035 * H, cad * 0.72, fondo * 0.8], [pierna + 0.035 * H, cad, fondo * 1.08], [pierna + 0.13 * H, cin, fondo * 0.92],
      [yHom - 0.085 * H, hom * 0.84, fondo * (tipo === "mujer" ? 1.16 : 1.1)], [yHom - 0.022 * H, hom * 0.93, fondo * 0.86], [yHom + 0.008 * H, hom * 0.55, fondo * 0.62], [yHom + 0.02 * H, 0.03 * H, 0.03 * H]], m));
    g.add(cil(0.029 * H, 0.027 * H, 0.06 * H, m, 0, yHom, 0, 14));
    g.add(elip(0, H - hc * 0.5, 0.004 * H, hc * 0.385, hc * 0.5, hc * 0.44, m));
    for (const s of [-1, 1]) {
      const h0 = V3(s * (hom - 0.018 * H), yHom - 0.032 * H, 0), codo = V3(s * (hom + 0.012 * H), yHom - 0.2 * H, -0.004 * H), mano = V3(s * (hom + 0.02 * H), yHom - 0.355 * H, 0.03 * H);
      g.add(tubo(h0, codo, 0.031 * H, 0.025 * H, m), tubo(codo, mano, 0.024 * H, 0.019 * H, m), elip(mano.x, mano.y - 0.042 * H, mano.z + 0.004 * H, 0.016 * H, 0.05 * H, 0.026 * H, m));
      const c0 = sent ? V3(s * cad * 0.56, yRod + 0.01 * H, 0) : V3(s * cad * 0.56, pierna + 0.01 * H, 0), rod = sent ? V3(s * cad * 0.6, yRod + 0.01 * H, muslo) : V3(s * cad * 0.6, pierna * 0.52, 0.006 * H), tob = V3(s * cad * 0.62, 0.045 * H, (sent ? muslo : 0) - 0.008 * H);
      todo.add(tubo(c0, rod, 0.056 * H, 0.036 * H, m), tubo(rod, tob, 0.035 * H, 0.023 * H, m), elip(tob.x, 0.022 * H, tob.z + 0.045 * H, 0.03 * H, 0.022 * H, 0.076 * H, m));
    }
    return todo;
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
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)) + Math.PI, c = cs[Math.max(0, Math.min(5, Math.floor(a / (Math.PI * 2) * 6 - 1e-6)))]; col.push(c.r, c.g, c.b); }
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
    const g = new THREE.Group(), w = o.ancho, d = o.fondo, t = 0.1, bl = new THREE.MeshBasicMaterial({ color: "#eef1f3" }), y = YS + 0.006;
    const raya = (ww, dd, x, z, m = bl) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(ww, dd), m); r.rotation.x = -Math.PI / 2; r.position.set(x, y, z); g.add(r); };
    raya(t, d, -w / 2, 0); raya(t, d, w / 2, 0); if (!o.abierta) raya(w + t, t, 0, -d / 2);      // una U: se entra por el lado sin raya. La «abierta» solo lleva las dos de los lados
    if (o.pasillo) { const az = new THREE.MeshBasicMaterial({ color: "#3f7fd0" }); raya(t, d, w / 2 + o.pasillo, 0); raya(o.pasillo, t, w / 2 + o.pasillo / 2, -d / 2); for (let i = 0; i < 9; i++) raya(o.pasillo - 0.25, 0.08, w / 2 + o.pasillo / 2, -d / 2 + 0.5 + i * (d - 0.6) / 9, az); }
    return g;
  }
  // Medida libre: una cinta métrica tendida entre dos puntos. Raya, marcas en los extremos (cota, flechas, regla con sus rayitas o puntos) y la cifra siempre de cara a quien mira.
  const MARCAS_MED = [["cota", "Cota"], ["flecha", "Flechas"], ["regla", "Regla"], ["punto", "Puntos"]]; let estiloMed = "cota", colorMed = "#ffd24a";
  function cintaDePie(o) {                                          // la cinta puesta de pie: mide alturas (un poste fino con su tope arriba y abajo y la cifra a media altura)
    const g = new THREE.Group(), L = Math.max(0.02, o.ancho), col = o.color || "#ffd24a", est = o.estiloM || "cota", mat = new THREE.MeshBasicMaterial({ color: col }), osc = new THREE.MeshBasicMaterial({ color: "#14181c" });
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(est === "regla" ? 0.022 : 0.012, est === "regla" ? 0.022 : 0.012, L, 10), mat); poste.position.y = YS + L / 2; g.add(poste);
    for (const yy of [YS + 0.006, YS + L]) { const tope = new THREE.Mesh(est === "punto" ? new THREE.SphereGeometry(0.06, 14, 10) : new THREE.CylinderGeometry(0.16, 0.16, 0.012, 24), mat); tope.position.y = yy; g.add(tope); }
    if (est === "regla") for (let i = 1; i * 0.1 < L - 1e-6; i++) { const d = i * 0.1, metro = Math.abs(d - Math.round(d)) < 1e-6, medio = Math.abs(d * 2 - Math.round(d * 2)) < 1e-6; if (L > 6 && !medio) continue; const an = new THREE.Mesh(new THREE.CylinderGeometry(metro ? 0.05 : medio ? 0.038 : 0.028, metro ? 0.05 : medio ? 0.038 : 0.028, metro ? 0.014 : 0.008, 10), osc); an.position.y = YS + d; g.add(an); }
    const coge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, L, 8), new THREE.MeshBasicMaterial({ visible: false })); coge.position.y = YS + L / 2; coge.userData.coge = true; g.add(coge);
    const tx = num(L, 2) + " m", cv = document.createElement("canvas"), fuente = "600 46px 'Barlow Condensed', Barlow, system-ui, sans-serif"; let x2 = cv.getContext("2d"); x2.font = fuente;
    cv.width = Math.ceil(x2.measureText(tx).width) + 44; cv.height = 76; x2 = cv.getContext("2d"); x2.font = fuente; x2.textAlign = "center"; x2.textBaseline = "middle";
    x2.fillStyle = "rgba(20, 24, 28, 0.9)"; x2.strokeStyle = col; x2.lineWidth = 4; x2.beginPath(); x2.roundRect(3, 3, cv.width - 6, cv.height - 6, 16); x2.fill(); x2.stroke(); x2.fillStyle = "#ffffff"; x2.fillText(tx, cv.width / 2, cv.height / 2 + 3);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const rot = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false })); rot.scale.set(0.036 * cv.width / cv.height / M, 0.036 / M, 1); rot.position.set(0, YS + L / 2, 0); rot.renderOrder = 60; rot.raycast = () => {}; g.add(rot);
    return g;
  }
  function cinta(o) {
    if (o.dePie) return cintaDePie(o);
    const g = new THREE.Group(), L = Math.max(0.02, o.ancho), col = o.color || "#ffd24a", est = o.estiloM || "cota", y = YS + 0.012;
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }), osc = new THREE.MeshBasicMaterial({ color: "#14181c", side: THREE.DoubleSide });
    const raya = (ww, dd, x, z, m = mat, sube = 0) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(ww, dd), m); r.rotation.x = -Math.PI / 2; r.position.set(x, y + sube, z); g.add(r); return r; };
    raya(L, est === "regla" ? 0.08 : 0.03, 0, 0);
    if (est === "cota") { raya(0.03, 0.4, -L / 2, 0); raya(0.03, 0.4, L / 2, 0); }
    else if (est === "flecha") { const a = Math.min(0.3, L / 2), ps = []; for (const s of [-1, 1]) ps.push(s * L / 2, y, 0, s * (L / 2 - a), y, 0.11, s * (L / 2 - a), y, -0.11); const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3)); g.add(new THREE.Mesh(ge, mat)); }
    else if (est === "punto") { for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), mat); p.rotation.x = -Math.PI / 2; p.position.set(s * L / 2, y, 0); g.add(p); } }
    else {                                                          // regla: una rayita cada 10 cm, más larga cada medio metro y de lado a lado cada metro (en una sola malla)
      const paso = L > 12 ? 0.5 : 0.1, ps = [], idx = []; let k = 0;
      for (let i = 0; i * paso <= L + 1e-6; i++) { const d = i * paso, x = -L / 2 + d, metro = Math.abs(d - Math.round(d)) < 1e-6, medio = Math.abs(d * 2 - Math.round(d * 2)) < 1e-6, w = metro ? 0.014 : 0.008, h = metro ? 0.04 : medio ? 0.028 : 0.018;
        ps.push(x - w, y + 0.002, -0.04, x + w, y + 0.002, -0.04, x + w, y + 0.002, -0.04 + 2 * h, x - w, y + 0.002, -0.04 + 2 * h); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; }
      const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3)); ge.setIndex(idx); g.add(new THREE.Mesh(ge, osc));
    }
    const coge = raya(L + 0.2, 0.34, 0, 0, new THREE.MeshBasicMaterial({ visible: false }), -0.004); coge.userData.coge = true;      // no se ve: es por donde se coge, más ancha que la raya
    const tx = num(L, 2) + " m", cv = document.createElement("canvas"), fuente = "600 46px 'Barlow Condensed', Barlow, system-ui, sans-serif"; let x2 = cv.getContext("2d"); x2.font = fuente;
    cv.width = Math.ceil(x2.measureText(tx).width) + 44; cv.height = 76; x2 = cv.getContext("2d"); x2.font = fuente; x2.textAlign = "center"; x2.textBaseline = "middle";
    x2.fillStyle = "rgba(20, 24, 28, 0.9)"; x2.strokeStyle = col; x2.lineWidth = 4; x2.beginPath(); x2.roundRect(3, 3, cv.width - 6, cv.height - 6, 16); x2.fill(); x2.stroke(); x2.fillStyle = "#ffffff"; x2.fillText(tx, cv.width / 2, cv.height / 2 + 3);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const rot = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false })); rot.scale.set(0.036 * cv.width / cv.height / M, 0.036 / M, 1); rot.position.set(0, y + 0.03, 0); rot.renderOrder = 60; rot.raycast = () => {}; g.add(rot);      // el rótulo no se coge (un rayo sin cámara fallaría contra él): la cinta se coge por su franja
    return g;
  }
  const FIGURAS = [["caja", "Caja"], ["cuna", "Cuña"], ["tejado", "Triángulo"], ["cilindro", "Cilindro"], ["bola", "Bola"]];
  // El techo es una sola pieza con tres maneras de ser: plano, a un agua (una cuña) o a dos aguas (un triángulo). El "Tejado" suelto ya no sale en los menús.
  const TECHOS = [["plano", "Plano"], ["agua", "Un agua"], ["aguas", "Dos aguas"]], esTecho = (c) => c.def.id === "techo" || c.def.id === "tejado", tipoTecho = (o) => o.figura === "tejado" ? "aguas" : o.figura === "cuna" ? "agua" : "plano";
  function ponTecho(c, k) {
    const o = c.opt; o.figura = k === "aguas" ? "tejado" : k === "agua" ? "cuna" : "caja";
    if (k === "plano") { o.alto = 0.15; if (o.textura === "clay_roof_tiles") o.textura = ""; } else { if (o.alto < 0.4) o.alto = k === "agua" ? 0.8 : 1.2; if (!o.textura) { o.textura = "clay_roof_tiles"; o.macizo = true; } }
    construye(c); situa(c); etiquetaDe(c); pintaPlano();
  }
  // Texturas libres (Poly Haven, CC0), reducidas a 512 px: [archivo, nombre, metros que cubre una repetición]
  const TEX = [["", "Sin textura", 1], ["red_brick_03", "Ladrillo rojo", 1], ["brick_wall_001", "Ladrillo viejo", 3], ["white_plaster_02", "Enlucido blanco", 1], ["grey_plaster", "Enlucido gris", 1], ["concrete_wall_004", "Hormigón", 2], ["concrete_floor_02", "Suelo de hormigón", 2],
    ["garage_floor", "Suelo de garaje", 1.89], ["floor_tiles_06", "Baldosa", 3], ["asphalt_02", "Asfalto", 3], ["rectangular_paving", "Adoquín", 2], ["wood_floor_deck", "Madera", 1.8], ["clay_roof_tiles", "Teja", 4], ["corrugated_iron", "Chapa ondulada", 1.12], ["wooden_garage_door", "Puerta de garaje", 1.98], ["grass_ground", "Césped", 2.51]];
  const texHechas = new Map(), dirTex = new URL("../flycase/texturas/", import.meta.url).href;
  function textura(id) { if (!texHechas.has(id)) { const tx = new THREE.TextureLoader().load(dirTex + id + ".jpg", () => pide(3)); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; texHechas.set(id, tx); } return texHechas.get(id); }
  function uvEnMetros(geo, T) {                                     // la textura se repite cada T metros, se mida la pieza lo que se mida
    const g2 = geo.index ? geo.toNonIndexed() : geo; g2.computeVertexNormals(); const p = g2.attributes.position, n = g2.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ay >= ax && ay >= az) { uv[2 * i] = p.getX(i) / T; uv[2 * i + 1] = p.getZ(i) / T; } else if (ax >= az) { uv[2 * i] = p.getZ(i) / T; uv[2 * i + 1] = p.getY(i) / T; } else { uv[2 * i] = p.getX(i) / T; uv[2 * i + 1] = p.getY(i) / T; } }
    g2.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g2;
  }
  function contenedorISO(o) {                                      // contenedor marítimo: suelo, paredes y techo que dejan ver dentro, y las puertas abiertas en +x
    const g = new THREE.Group(), L = o.largo, W = o.ancho, H = o.alto, t2 = 0.045, col = o.color || "#2f6f9f", piso = 0.17;
    g.add(malla(new THREE.BoxGeometry(L, piso, W), mat("#5a4a3a", 0.6)).translateY(piso / 2));
    for (const s of [-1, 1]) g.add(malla(new THREE.BoxGeometry(L, H - piso, t2), mat(col, 0.42)).translateY(piso + (H - piso) / 2).translateZ(s * (W / 2 - t2 / 2)));
    g.add(malla(new THREE.BoxGeometry(t2, H - piso, W), mat(col, 0.42)).translateY(piso + (H - piso) / 2).translateX(-L / 2 + t2 / 2), malla(new THREE.BoxGeometry(L, t2, W), mat(col, 0.22)).translateY(H - t2 / 2));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(caja(0.12, H, 0.12, col, sx * (L / 2 - 0.06), 0, sz * (W / 2 - 0.06)));
    for (const s of [-1, 1]) g.add(caja(W / 2, H - piso, t2, col, L / 2 + W / 4, piso, s * (W / 2 + t2)));      // puertas abiertas
    g.traverse((m) => { if (m.isMesh && m.material.transparent) { m.userData.orden = m.renderOrder = -20; } });      // las paredes se pintan antes que el escaneo, para que lo de dentro se vea
    return g;
  }
  function mueble(o) {                                            // bulto a medida: caja, cuña (rampa), triángulo, cilindro o bola; hueco (se ve por dentro) o macizo
    const g = new THREE.Group(), w = o.ancho / 2, f = o.fondo / 2, h = o.alto, color = o.color || "#ffb224"; let geo;
    if (o.figura === "cilindro") { geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 36); geo.scale(o.ancho, h, o.fondo); geo.translate(0, h / 2, 0); }
    else if (o.figura === "bola") { geo = new THREE.SphereGeometry(0.5, 28, 18); geo.scale(o.ancho, h, o.fondo); geo.translate(0, h / 2, 0); }
    else if (o.figura === "cuna" || o.figura === "tejado") {
      const zc = o.figura === "cuna" ? f : 0, A = [-w, 0, -f], B = [w, 0, -f], C = [w, 0, f], D = [-w, 0, f], E = [-w, h, zc], F = [w, h, zc];
      const caras = [A, B, C, A, C, D, A, E, F, A, F, B, D, C, F, D, F, E, A, D, E, B, F, C];
      geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(caras.flat(), 3)); geo.computeVertexNormals();
    } else { geo = new THREE.BoxGeometry(o.ancho, h, o.fondo); geo.translate(0, h / 2, 0); }
    const tex = o.textura ? TEX.find((q) => q[0] === o.textura) : null; if (tex) geo = uvEnMetros(geo, tex[2]);
    const m = tex ? new THREE.MeshMatcapMaterial({ color: "#ffffff", matcap: MATCAP, map: textura(tex[0]), side: THREE.DoubleSide })
      : new THREE.MeshMatcapMaterial({ color, matcap: MATCAP, transparent: !o.macizo, opacity: o.macizo ? 1 : 0.3, depthWrite: !!o.macizo, side: THREE.DoubleSide }), c = new THREE.Mesh(geo, m); g.add(c);
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: o.macizo || tex ? "#14171a" : color })); g.add(l); return g;
  }
  // Coche de comparación: silueta lateral (capó, parabrisas, techo, zaga) a partir de las medidas de la ficha, con sus ruedas. Mira hacia +x.
  function vehiculo(o) {                                          // motos, furgonetas, autobús y camiones, hechos por código con su medida: miran hacia +x
    const g = new THREE.Group(), L = o.largo, W = o.ancho, H = o.alto, osc = "#23272b", luna = "#1b2630", m = o.color || "#c9ced3", claro = "#e4e7ea";
    if (o.tipo === "moto" || o.tipo === "scooter") {
      const R = o.tipo === "moto" ? 0.31 : 0.24, bt2 = L / 2 - R, yM = H - 0.08;
      g.add(rueda(R, 0.13, osc, bt2, R, 0), rueda(R, 0.15, osc, -bt2, R, 0));
      if (o.tipo === "moto") { g.add(cajaR(L * 0.3, 0.3, 0.26, 0.06, "#3a4046", 0, R * 0.7, 0), cajaR(L * 0.3, 0.24, 0.3, 0.09, m, L * 0.1, R + 0.3, 0), cajaR(L * 0.36, 0.09, 0.26, 0.04, osc, -L * 0.2, R + 0.42, 0)); g.add(tubo(V3(-bt2, R, 0), V3(-L * 0.05, R + 0.3, 0), 0.03, 0.03, "#8f979e")); }
      else { g.add(cajaR(L * 0.5, 0.36, 0.38, 0.1, m, -L * 0.15, R * 0.7, 0), cajaR(L * 0.42, 0.09, 0.3, 0.04, osc, -L * 0.17, R * 0.7 + 0.38, 0), caja(L * 0.32, 0.06, 0.36, m, L * 0.1, R * 0.75, 0), cajaR(0.12, H * 0.6, W * 0.62, 0.05, m, bt2 - 0.17, R * 0.9, 0)); }
      g.add(tubo(V3(bt2, R, 0), V3(bt2 - 0.24, yM, 0), 0.03, 0.03, "#8f979e"), tubo(V3(bt2 - 0.24, yM, -W / 2), V3(bt2 - 0.24, yM, W / 2), 0.016, 0.016, osc)); return g;
    }
    const R = (o.rueda || 0.8) / 2, an = o.tipo === "furgoneta" ? 0.22 : 0.3;
    const eje = (x, doble) => { for (const s of [-1, 1]) g.add(rueda(R, doble ? an * 1.9 : an, osc, x, R, s * (W / 2 - (doble ? an * 0.95 : an / 2) - 0.03))); };
    if (o.tipo === "furgoneta") {
      const lib = 0.2, hc = H - lib, cap = L * 0.2;                 // caja hasta el parabrisas y morro corto delante
      g.add(cajaR(L - cap, hc, W, 0.1, m, -cap / 2, lib, 0), cajaR(cap + 0.2, hc * 0.52, W * 0.98, 0.1, m, L / 2 - cap / 2 - 0.1, lib, 0));
      g.add(caja(0.03, hc * 0.36, W * 0.86, luna, L / 2 - cap + 0.005, lib + hc * 0.55, 0)); for (const s of [-1, 1]) g.add(caja(L * 0.16, hc * 0.3, 0.03, luna, L / 2 - cap - L * 0.09, lib + hc * 0.58, s * W / 2));
      eje(L / 2 - L * 0.17); eje(-L / 2 + L * 0.2); return g;
    }
    if (o.tipo === "autobus") {
      const lib = 0.3, hc = H - lib; g.add(cajaR(L, hc, W, 0.14, m, 0, lib, 0));
      for (const s of [-1, 1]) g.add(caja(L * 0.9, hc * 0.36, 0.03, luna, 0, lib + hc * 0.46, s * W / 2)); g.add(caja(0.03, hc * 0.5, W * 0.9, luna, L / 2, lib + hc * 0.36, 0), caja(0.03, hc * 0.3, W * 0.8, luna, -L / 2, lib + hc * 0.5, 0));
      g.add(caja(L * 0.5, 0.2, W * 0.7, claro, 0, H, 0)); eje(L / 2 - 2.7); eje(-L / 2 + 3.4, true); return g;
    }
    // camión y tráiler: cabina delante, bastidor y caja de carga
    const tra = o.tipo === "trailer", cab = tra ? 2.3 : 1.9, hCab = tra ? 3.0 : 2.5, lib = 0.5, suelo = tra ? 1.2 : 1.05, xCab = L / 2 - cab / 2, hueco = tra ? 0.6 : 0.25, carga = L - cab - hueco;
    g.add(cajaR(cab, hCab, W * 0.97, 0.12, m, xCab, lib, 0), caja(0.03, hCab * 0.34, W * 0.86, luna, L / 2, lib + hCab * 0.5, 0)); for (const s of [-1, 1]) g.add(caja(cab * 0.5, hCab * 0.28, 0.03, luna, xCab + cab * 0.1, lib + hCab * 0.54, s * W * 0.485));
    g.add(caja(L - 0.4, 0.22, W * 0.36, osc, -0.1, suelo - 0.3, 0), caja(carga, H - suelo, W, claro, -L / 2 + carga / 2, suelo, 0));
    eje(L / 2 - 1.35); if (tra) { eje(L / 2 - 4.9, true); for (const d of [2.1, 3.4, 4.7]) eje(-L / 2 + d); } else eje(-L / 2 + 2.3, true);
    return g;
  }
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
  // Coches con modelo 3D de verdad (GLB a escala, hechos por otros autores con licencia CC BY): se cargan una vez y se copian.
  const glbs = new Map(), glbListos = new Map(); let lucesModelo = false;
  const luces = (donde) => { const h = new THREE.HemisphereLight(0xffffff, 0x4a525c, 1.5), d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(3, 6, 4); donde.add(h, d); };      // solo alumbran a estos modelos: lo demás va con colores planos
  function modelo(o) {
    const g = new THREE.Group(), hueco = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([V3(-o.largo / 2, 0, -o.ancho / 2), V3(o.largo / 2, o.alto, o.ancho / 2)]), new THREE.LineBasicMaterial({ visible: false })); hueco.raycast = () => {}; g.add(hueco);      // guarda el sitio y el tamaño mientras llega el modelo
    if (!lucesModelo) { lucesModelo = true; luces(escena); }
    const pone = (esc) => { const m = esc.clone(true), c = hueco.userData.cosa; if (o.vuelta) m.rotation.y = Math.PI; m.traverse((q) => { q.userData.cosa = c; }); g.add(m); if (c && cosas.includes(c)) { estilo(c); pintaPlano(); } pide(); };
    if (glbListos.has(o.archivo)) { pone(glbListos.get(o.archivo)); return g; }
    if (!glbs.has(o.archivo)) glbs.set(o.archivo, import("three/addons/loaders/GLTFLoader.js").then((m) => new m.GLTFLoader().loadAsync(new URL("../flycase/coches/" + o.archivo, import.meta.url).href)).then((r) => {
      r.scene.traverse((q) => { if (!q.isMesh) return; const a = q.material, b = new THREE.MeshLambertMaterial({ color: a.color ? a.color.clone() : 0xffffff, map: a.map || null, transparent: !!a.transparent, opacity: a.opacity == null ? 1 : a.opacity, alphaTest: a.alphaTest || 0, side: a.side }); if (!b.map && Math.max(b.color.r, b.color.g, b.color.b) < 0.03) b.color.set(0x24272b); if (a.emissive && a.emissiveMap) { b.emissive = a.emissive.clone(); b.emissiveMap = a.emissiveMap; } q.material = b; });
      glbListos.set(o.archivo, r.scene); for (const d of CATALOGO) if (d.opt && d.opt.archivo === o.archivo) minis.delete(d.id); setTimeout(() => { if (!previaC) pintaPanel(); }, 0); return r.scene; }));
    glbs.get(o.archivo).then(pone).catch((err) => console.warn("No se pudo cargar el modelo", o.archivo, err));
    return g;
  }
  const HACE = { modelo, contenedorISO, vehiculo, persona, perro, maleta, mochila, sillaInfantil, portabebe, carrito, buzon, banco, papelera, bolardo, senal, farola, contenedor, parquimetro, bici, patinete, carroCompra, pale, cajaCarton, bombona, packAgua, nevera, balon, sombrilla, plaza, mueble, coche, cinta };

  // ---------- Catálogo ----------
  const CATALOGO = [];
  for (const p of PERSONAS) CATALOGO.push({ id: p.id, cat: p.cat, nombre: p.nombre, medida: p.ajustable ? "estatura a elegir" : num(p.alto) + " m", forma: "persona", opt: { alto: p.alto, tipo: p.tipo }, ajustable: !!p.ajustable, nota: p.nota });
  for (const c of COSAS) CATALOGO.push({ id: c.id, cat: c.cat, nombre: c.nombre, medida: c.medida, forma: c.forma, opt: c.opt, nota: c.nota, aMedida: !!c.aMedida, suelo: !!c.suelo, vehiculo: !!c.vehiculo, contenedor: !!c.contenedor, alza: c.alza || 0, real: !!c.real });
  for (const c of COCHES) CATALOGO.push({ id: c.id, cat: "coches", nombre: c.nombre, medida: num(c.largo) + " × " + num(c.ancho) + " × " + num(c.alto) + " m", forma: "coche", opt: c, nota: c.nota, esCoche: true, cocheMedida: !!c.aMedida });

  // ---------- Lo que hay en escena ----------
  const cosas = []; let elegida = null, cuenta = 0;
  let sel = [], giroSel = 0, cuentaG = 0;                          // sel: las elegidas (una o varias); los grupos son cosas con el mismo "gid"
  const pose = { x: 0, z: 0, g: 0 };                               // dónde está el coche del visor cuando una maniobra lo mueve
  const imgCen = v.cenital ? Object.assign(new Image(), { src: v.cenital.url }) : null; if (imgCen) imgCen.onload = () => pintaPlano();      // foto del objeto visto desde arriba, para el plano
  const etqs = Object.assign(document.createElement("div"), { id: "refEtqs" }); v.lienzo.after(etqs);                // justo encima del 3D y por debajo de botones y paneles: un rótulo nunca tapa un botón
  function construye(c) {
    if (c.grupo) { raiz.remove(c.grupo); c.grupo.traverse((o) => { if (o.isSprite) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } else if (o.geometry) o.geometry.dispose(); }); }
    const g0 = HACE[c.def.forma](c.opt), g = new THREE.Group(); g.add(g0); g.userData = g0.userData;
    if (c.tumbada) {                                               // tumbada sobre su espalda, como va una maleta en el maletero
      g0.rotation.x = -Math.PI / 2; g.updateMatrixWorld(true); const b0 = new THREE.Box3().setFromObject(g0); g0.position.y = -b0.min.y; g0.position.z = -(b0.min.z + b0.max.z) / 2;
    }
    g.updateMatrixWorld(true); c.caja = new THREE.Box3().setFromObject(g);                       // en metros, sin girar ni mover
    c.grupo = g; raiz.add(g); c.lineas = null;
    g.traverse((o) => { o.userData.cosa = c; });
    if (c.def.suelo || c.def.id === "suelo_pieza" || c.def.forma === "cinta") g.traverse((o) => { if (o.material && !o.isSprite) { o.material.polygonOffset = true; o.material.polygonOffsetFactor = -4; o.material.polygonOffsetUnits = -4; } });      // lo pintado en el suelo gana al mapa aéreo, que va casi a la misma altura
    estilo(c); situa(c);
  }
  function estilo(c) {                                             // cómo se pinta: normal, a través del coche, o (coches) sólido, transparente o de líneas
    const g = c.grupo; if (c.lineas) { for (const l of c.lineas) l.parent.remove(l); c.lineas = null; }
    const modo = c.def.esCoche ? c.estilo : (c.rayosX ? "encima" : "solido");
    g.traverse((o) => {
      if (!o.isMesh) return; if (!o.userData.mat0) o.userData.mat0 = o.material;
      const m0 = o.userData.mat0; o.visible = modo !== "lineas";
      if (modo === "solido") { o.material = m0; o.renderOrder = o.userData.orden || 0; }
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
    if (g.userData.repuesto) g.userData.repuesto.visible = !!c.verRepuesto;
    pide();
  }
  // ---------- Suelo con alturas: suelos elevados y rampas ----------
  // Un «Suelo» con alto (o levantado) y una rampa son sitios por los que se anda: lo que se pone encima se apoya en ellos y el coche del visor sube y se inclina.
  const esPintura = (c) => c.def.id === "suelo_pieza" && c.opt.alto <= 0.012 && !c.opt.textura;
  const puedeSerPiso = (c) => c.def.forma === "mueble" && (c.def.id === "suelo_pieza" || c.opt.figura === "cuna");
  const esPiso = (c) => !c.previa && !c.oculta && !c.enMaletero && puedeSerPiso(c) && !esPintura(c) && !esTecho(c);
  const SIN_APOYO = ["pared", "bordillo", "columna", "techo", "tejado", "cinta"];
  const apoyable = (c) => !c.enMaletero && !SIN_APOYO.includes(c.def.id) && (!puedeSerPiso(c) || esPintura(c));
  const yDe = (c) => c.y + (c.base || 0);                           // a qué altura queda de verdad (lo que se le ha subido a mano más el suelo que tiene debajo)
  const PASO_MAX = 0.16, LIM_APOYO = 1.2;                           // el escalón que una rueda sube de golpe, y hasta qué altura se busca suelo debajo de algo que se acaba de poner
  function alturaEn(x, z, yRef, sin) {                              // altura del suelo en un punto; con yRef (dónde estaba la rueda) solo vale lo que se alcanza desde ahí
    let y = 0, pieza = null, tope = null;
    for (const c of cosas) {
      if (c === sin || !esPiso(c)) continue;
      const dx = x - c.x, dz = z - c.z, cg = Math.cos(c.giro), sg = Math.sin(c.giro), lx = dx * cg - dz * sg, lz = dx * sg + dz * cg, b = c.caja;
      if (lx < b.min.x || lx > b.max.x || lz < b.min.z || lz > b.max.z) continue;
      const tp = c.y + (c.opt.figura === "cuna" ? c.opt.alto * (lz - b.min.z) / Math.max(1e-6, b.max.z - b.min.z) : c.opt.alto);
      if (yRef == null ? tp <= LIM_APOYO : tp <= yRef + PASO_MAX) { if (tp > y) { y = tp; pieza = c; } } else if (yRef != null && c.y < yRef + 0.3) tope = c;
    }
    return { y, pieza, tope };
  }
  const bajosDe = new Map();                                        // por qué estorba cada pieza al coche (se dice en el aviso)
  function alturasCoche(x, z, g, ref) {                             // cómo queda el coche del visor en ese sitio: altura, cabeceo, balanceo y lo que roza por abajo
    const F = OBJ.ficha || {}; if (!F.batalla || !cosas.some(esPiso)) return { y: 0, cab: 0, bal: 0, yF: 0, yR: 0, rozan: [] };
    const xr = OBJ.largo / 2 - F.volDel - F.batalla, xd = xr + F.batalla, vd = F.viaDel / 2, vt = (F.viaTras || F.viaDel) / 2, cg = Math.cos(g), sg = Math.sin(g), rozan = [];
    const P = (lx, lz) => [x + lx * cg + lz * sg, z - lx * sg + lz * cg];
    const rueda = (lx, lz, yRef) => { const p = P(lx, lz), a = alturaEn(p[0], p[1], ref ? yRef || 0 : null); if (a.tope && !rozan.includes(a.tope)) { rozan.push(a.tope); bajosDe.set(a.tope, "escalón demasiado alto"); } return a.y; };
    const dD = rueda(xd, vd, ref && ref.yF), dI = rueda(xd, -vd, ref && ref.yF), tD = rueda(xr, vt, ref && ref.yR), tI = rueda(xr, -vt, ref && ref.yR);
    const yF = (dD + dI) / 2, yR = (tD + tI) / 2, cab = Math.atan2(yF - yR, F.batalla), bal = -Math.atan2((dD + tD) / 2 - (dI + tI) / 2, vd + vt), y = yR + (yF - yR) * (-xr) / F.batalla;
    // Los bajos: una plancha a la altura libre del coche entre los ejes, que sube hasta vez y media en los parachoques (aproximado: la ficha no da la altura de los parachoques).
    const libre = F.libre || 0.14, volT = OBJ.largo - F.volDel - F.batalla, alto = Math.max(yF, yR);
    for (let i = 0; i <= 16; i++) {
      const s = -OBJ.largo / 2 + OBJ.largo * i / 16, raya = yR + (yF - yR) * (s - xr) / F.batalla, hueco = libre * (s > xd ? 1 + 0.5 * (s - xd) / F.volDel : s < xr ? 1 + 0.5 * (xr - s) / volT : 1), p = P(s, 0), a = alturaEn(p[0], p[1], ref ? alto : null);
      if (a.pieza && a.y - raya > hueco + 0.004 && !rozan.includes(a.pieza)) { rozan.push(a.pieza); bajosDe.set(a.pieza, "roza por abajo"); }
    }
    return { y, cab, bal, yF, yR, rozan };
  }
  // Para calcular cómo aparcar: por dónde NO se puede pasar de un nivel a otro. Se recorre el borde de cada suelo elevado y de cada rampa
  // y, donde el escalón con lo de al lado es mayor del que sube una rueda, se pone una barrera fina (como un bordillo). Donde la rampa
  // empalma con el suelo de arriba o arranca del de abajo no hay escalón, así que por ahí se pasa. Una rampa demasiado empinada es toda ella un obstáculo.
  function barrerasPiso() {
    const out = [], empinada = admiteCoche();
    for (const c of cosas) {
      if (!esPiso(c) || c.y > LIM_APOYO) continue; const b = c.caja, cg = Math.cos(c.giro), sg = Math.sin(c.giro), aMundo = (lx, lz) => [c.x + lx * cg + lz * sg, c.z - lx * sg + lz * cg];
      if (c.opt.figura === "cuna" && empinada && c.opt.alto / Math.max(0.01, c.opt.fondo) > empinada + 0.005) { const r = rectDe(c); out.push({ cx: r.cx, cy: r.cy, hx: r.hx, hy: r.hy, ang: -r.g, de: c }); continue; }
      for (const [x0, z0, x1, z1, nx, nz] of [[b.min.x, b.min.z, b.max.x, b.min.z, 0, -1], [b.min.x, b.max.z, b.max.x, b.max.z, 0, 1], [b.min.x, b.min.z, b.min.x, b.max.z, -1, 0], [b.max.x, b.min.z, b.max.x, b.max.z, 1, 0]]) {
        const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 0.2)); let ini = -1;
        const cierra = (k) => { if (ini < 0) return; const s0 = ini / n, s1 = k / n, A = aMundo(x0 + (x1 - x0) * s0, z0 + (z1 - z0) * s0), B = aMundo(x0 + (x1 - x0) * s1, z0 + (z1 - z0) * s1);
          out.push({ cx: (A[0] + B[0]) / 2, cy: (A[1] + B[1]) / 2, hx: Math.hypot(B[0] - A[0], B[1] - A[1]) / 2, hy: 0.03, ang: Math.atan2(B[1] - A[1], B[0] - A[0]), de: c }); ini = -1; };
        for (let k = 0; k < n; k++) { const s = (k + 0.5) / n, lx = x0 + (x1 - x0) * s, lz = z0 + (z1 - z0) * s, pi = aMundo(lx - nx * 0.03, lz - nz * 0.03), po = aMundo(lx + nx * 0.06, lz + nz * 0.06);
          const salto = Math.abs(alturaEn(pi[0], pi[1], null).y - alturaEn(po[0], po[1], null, c).y) > PASO_MAX; if (salto) { if (ini < 0) ini = k; } else cierra(k); }
        cierra(n);
      }
    }
    return out;
  }
  const admiteCoche = () => { const F = OBJ.ficha || {}; if (!F.batalla || !F.libre || !F.volDel) return 0; return Math.min(1.5 * F.libre / F.volDel, 4 * F.libre / F.batalla, 1.5 * F.libre / (OBJ.largo - F.volDel - F.batalla)); };      // la pendiente que sube sin rozar: al entrar, al coronar y al dejar atrás el llano
  let asientaCoche = null;
  function reasienta(sin) {                                         // al cambiar un suelo o una rampa, lo que tiene encima sube o baja con él
    for (const o of cosas) if (o !== sin && apoyable(o)) { const b = alturaEn(o.x, o.z, null).y; if (Math.abs(b - (o.base || 0)) > 1e-4) { o.base = b; o.grupo.position.y = o.y + b; } }
    if (asientaCoche) asientaCoche();
  }
  function situa(c) { c.base = apoyable(c) ? alturaEn(c.x, c.z, null).y : 0; c.grupo.position.set(c.x, c.y + c.base, c.z); c.grupo.rotation.y = c.giro; c.grupo.visible = !c.oculta; if (!c.previa && puedeSerPiso(c)) reasienta(c); pide(); pintaPlano(); }
  function pon(id, donde, previa) {
    const def = CATALOGO.find((d) => d.id === id); if (!def) return null;
    const c = { def, n: ++cuenta, opt: Object.assign({}, def.opt), x: 0, y: 0, z: 0, giro: 0, estilo: "solido", rayosX: false, oculta: false, previa: !!previa, etq: Object.assign(document.createElement("div"), { className: "refEtq" }) };
    etqs.appendChild(c.etq); cosas.push(c); construye(c);
    if ((def.esCoche || def.vehiculo) && !donde) {
      const otros = cosas.filter((o) => (o.def.esCoche || o.def.vehiculo) && o !== c && !o.deEscena), s0 = camara.position.z >= 0 ? 1 : -1, s = otros.length % 2 === 0 ? s0 : -s0;
      let borde = OBJ.ancho / 2; for (const o of otros) if (Math.sign(o.z) === s) borde = Math.max(borde, Math.abs(o.z) + o.opt.ancho / 2);
      c.giro = 0; c.x = OBJ.largo / 2 - def.opt.largo / 2; c.z = s * (borde + 0.6 + def.opt.ancho / 2); c.y = 0; situa(c);
    }
    else if (def.esCoche) { c.giro = 0; lleva(c, donde); }
    else if (def.suelo) { c.x = 0; c.z = 0; c.giro = Math.PI / 2; situa(c); }                     // la plaza de aparcamiento va debajo del coche
    else {
      const k = cosas.filter((o) => !o.def.esCoche && !o.def.suelo).length - 1, lado = camara.position.z >= 0 ? 1 : -1, fondo = c.caja.max.z - c.caja.min.z, ancho = c.caja.max.x - c.caja.min.x;
      c.x = OBJ.largo > 2.5 ? OBJ.largo / 2 - 0.45 - (k % 6) * Math.max(0.75, OBJ.largo / 6) : 0.95 - (k % 4) * 0.7; c.z = lado * (OBJ.ancho / 2 + 0.45 + Math.max(fondo, ancho) / 2 + Math.floor(k / (OBJ.largo > 2.5 ? 6 : 4)) * 0.9);
      c.giro = def.forma === "persona" ? (lado > 0 ? 0 : Math.PI) : (["perro", "bici", "patinete"].includes(def.forma) ? 0 : (lado > 0 ? 0 : Math.PI)); situa(c);
    }
    if (def.alza) { c.y = def.alza; situa(c); }
    if (previa) return c;
    elige(c); if (!callado && !document.body.classList.contains("demo")) pista(MOVIL ? "Arrástrala con el dedo para moverla. El punto del aro la gira." : "Arrástrala para moverla. El punto del aro la gira.");
    return c;
  }
  // Aviso corto, abajo, que se va solo
  let mapa = null;                                                    // la foto aérea de fondo, si hay
  let cocheSel = false, cocheListo = false, clicCoche = null;         // el coche del visor elegido como una pieza más (se arrastra y se gira)
  let callado = false, pistaT = 0; const pistaEl = Object.assign(document.createElement("div"), { id: "refPista", hidden: true }); document.body.appendChild(pistaEl);
  function pista(texto) { pistaEl.textContent = texto; pistaEl.hidden = false; clearTimeout(pistaT); pistaT = setTimeout(() => { pistaEl.hidden = true; }, 5200); }
  function quita(c) { raiz.remove(c.grupo); c.etq.remove(); cosas.splice(cosas.indexOf(c), 1); sel = sel.filter((o) => o !== c); if (elegida === c) elegida = sel[0] || null; if (puedeSerPiso(c)) reasienta(); pide(); pintaPanel(); pintaPlano(); }
  let previaC = null, previaT = 0, sinPrevia = null;                  // la figura de muestra, la espera antes de enseñarla y la que se acaba de añadir (no se enseña otra hasta mover el cursor)
  function quitaPrevia() { clearTimeout(previaT); const c = previaC; if (!c) return; previaC = null; raiz.remove(c.grupo); c.etq.remove(); const i = cosas.indexOf(c); if (i >= 0) cosas.splice(i, 1); if (c.n === cuenta) cuenta--; pide(); pintaPlano(); }
  function ponPrevia(d) { if (previaC && previaC.def === d) return; clearTimeout(previaT); previaT = setTimeout(() => { quitaPrevia(); previaC = pon(d.id, undefined, true); }, 110); }
  function fijaPrevia() { const c = previaC; clearTimeout(previaT); previaC = null; c.previa = false; elige(c); return c; }      // un clic deja puesta la que se estaba viendo, donde se estaba viendo
  // elige(c): esa (y, si va en un grupo, su grupo entero); elige(c, true): la añade o la quita de la selección; elige(c, false): solo esa aunque vaya en grupo
  let anclaSel = null;                                              // desde cuál se cuenta el tramo de Mayús+clic
  const ordenFilas = () => { const o = [], hechos = new Set(); for (const c of cosas) { if (c.deEscena) continue; if (!c.gid) { o.push(c); continue; } if (hechos.has(c.gid)) continue; hechos.add(c.gid); for (const m of cosas) if (m.gid === c.gid) o.push(m); } return o; };
  function clicFila(c, e) {
    const orden = ordenFilas();
    if (e && e.shiftKey && anclaSel && orden.includes(anclaSel)) { const i = orden.indexOf(anclaSel), j = orden.indexOf(c); sel = orden.slice(Math.min(i, j), Math.max(i, j) + 1); elegida = c; firmaSel = null; pintaPanel(); pintaPlano(); pide(); return; }
    anclaSel = c;
    if (e && (e.ctrlKey || e.metaKey)) { elige(c, true); return; }
    if (sel.length === 1 && sel[0] === c) { elige(null); return; }  // tocar la única elegida la suelta
    elige(c, false);
  }
  function elige(c, mas) {
    if (c && cocheSel) eligeCoche(false);
    if (!c) { sel = []; elegida = null; }
    else if (mas === true) { const i = sel.indexOf(c); if (i >= 0) { sel.splice(i, 1); elegida = sel[sel.length - 1] || null; } else { sel.push(c); elegida = c; } }
    else if (mas === false || !c.gid) { sel = [c]; elegida = c; }
    else { sel = cosas.filter((o) => o.gid === c.gid); elegida = c; }
    firmaSel = null; pintaPanel(); pintaPlano(); pide();
  }
  const centroSel = () => { let x = 0, z = 0; for (const o of sel) { x += o.x; z += o.z; } return [x / sel.length, z / sel.length]; };
  // Punto de giro. De cada figura (c.pivote): su centro, su parte de delante o la de atrás. De varias a la vez (pivoteSel):
  // "grupo" (todas juntas alrededor del centro del grupo), "cada" (cada una sobre su propio punto) o "visor" (alrededor del objeto del visor).
  let pivoteSel = "grupo";
  const PIVOTES = [["centro", "Centro"], ["delante", "Delante"], ["detras", "Detrás"]];
  function giraUna(c, d) {
    if (!c || c.fija) return; const px = c.pivote === "delante" ? c.caja.max.x : c.pivote === "detras" ? c.caja.min.x : 0;
    const Px = c.x + px * Math.cos(c.giro), Pz = c.z - px * Math.sin(c.giro); c.giro += d; c.x = Px - px * Math.cos(c.giro); c.z = Pz + px * Math.sin(c.giro); situa(c);
  }
  const centroGiro = () => (pivoteSel === "visor" ? [pose.x, pose.z] : centroSel());
  let firmaSel = null, vivoGiro = null;
  const mismoGrupo = () => sel.length > 1 && sel[0].gid && sel.every((o) => o.gid === sel[0].gid);
  function sincGiro() {                                            // al cambiar lo elegido: el giro de un grupo es el que llevaba; el de una selección suelta empieza en 0
    const fs = sel.length > 1 ? sel.map((o) => o.n).join() : ""; if (fs !== firmaSel) { firmaSel = fs; giroSel = mismoGrupo() ? sel[0].ggiro || 0 : 0; }
    if (vivoGiro && vivoGiro.r.isConnected && document.activeElement !== vivoGiro.r && !vivoGiro.o.querySelector("input")) { const x = vivoGiro.lee(); if (+vivoGiro.r.value !== x) { vivoGiro.r.value = x; vivoGiro.o.textContent = x + "°"; } }
  }
  const grados360 = (g) => ((Math.round(g * 180 / Math.PI) % 360) + 360) % 360;
  const guardaGiroGrupo = () => { if (mismoGrupo()) for (const o of cosas) if (o.gid === sel[0].gid) o.ggiro = giroSel; };
  // Imán de giro por cuartos (0, 90, 180 y 270 grados): al pasar por un cuarto, lo que se gira se queda enganchado en él; si se sigue moviendo se suelta
  // y ese cuarto ya no vuelve a enganchar en este gesto (así se afina el ángulo que se quiera cerca de él). Los otros cuartos enganchan igual, una vez cada uno.
  // Al soltar y volver a coger, los cuatro vuelven a estar armados. a: el gesto; d: lo que pide el dedo; ahora: el giro que tiene lo que se gira. Devuelve cuánto girar.
  function imanCuartos(a, d, ahora, libreDeIman) {
    const Q = Math.PI / 2, m4 = (q) => ((q % 4) + 4) % 4;
    if (a.libre == null) { a.libre = ahora; a.usados = new Set(); const q = Math.round(ahora / Q); a.pegado = Math.abs(ahora - q * Q) < 0.01 ? q : null; }
    a.libre += d; if (libreDeIman) { a.pegado = null; return a.libre - ahora; }
    let meta = a.libre; const q = Math.round(a.libre / Q);
    if (a.pegado != null) { if (Math.abs(a.libre - a.pegado * Q) > 0.16) { a.usados.add(m4(a.pegado)); a.pegado = null; } else meta = a.pegado * Q; }
    else if (Math.abs(a.libre - q * Q) < 0.1 && !a.usados.has(m4(q))) { a.pegado = q; meta = q * Q; }
    return meta - ahora;
  }
  function giraSel(d) {                                            // gira lo elegido
    if (sel.length < 2) { giraUna(sel[0] || elegida, d); return; }
    sincGiro(); if (pivoteSel === "cada") { for (const o of sel) giraUna(o, d); giroSel += d; guardaGiroGrupo(); return; }
    const [cx, cz] = centroGiro(), co = Math.cos(d), si = Math.sin(d);
    for (const o of sel) { if (o.fija) continue; const dx = o.x - cx, dz = o.z - cz; o.x = cx + dx * co + dz * si; o.z = cz - dx * si + dz * co; o.giro += d; situa(o); } giroSel += d; guardaGiroGrupo();
  }
  // Las flechas de mover: "→" lleva la figura hacia la derecha de como se está mirando (redondeado a la línea de la cuadrícula más cercana),
  // o, si se cambia el botón, siempre por los ejes de la cuadrícula (→ hacia el frente del objeto del visor).
  let flechasVista = true, preguntaFijas = false, renombrando = 0; const plegados = new Set();
  function flecha(dr, du, paso) {
    let R = [1, 0], U = [0, -1];
    if (flechasVista) { const m = camara.matrixWorld.elements, rx = m[0], rz = m[2], fx = -m[8], fz = -m[10];
      R = Math.abs(rx) >= Math.abs(rz) ? [Math.sign(rx) || 1, 0] : [0, Math.sign(rz) || 1]; U = R[0] ? [0, Math.sign(fz) || -1] : [Math.sign(fx) || 1, 0]; }
    mueveSel((dr * R[0] + du * U[0]) * paso, (dr * R[1] + du * U[1]) * paso);
  }
  const botonVista = () => Object.assign(bt(flechasVista ? "según mi vista" : "según la cuadrícula", () => { flechasVista = !flechasVista; pintaPanel(); }), { title: "Cambia hacia dónde mueven las flechas: según desde dónde miras, o siempre por los ejes de la cuadrícula" });
  function mueveSel(dx, dz) { for (const o of (sel.length ? sel : [elegida])) { if (o.fija) continue; o.x += dx; o.z += dz; situa(o); } }
  // Colores para distinguir: cada grupo nace con uno (se puede cambiar) y cada figura suelta puede llevar su marca. El aro del suelo, el plano y la lista lo siguen.
  const PALETA = ["#4fd08a", "#5aa9ff", "#ff7eb6", "#b58cff", "#3fd6d0", "#ff9f43", "#e6e04f"];
  const colorDe = (c) => (c ? (c.gid ? c.gcolor : c.marca) || null : null);
  function agrupa(lista, nombre) { const gid = ++cuentaG; for (const o of lista) { o.gid = gid; o.gnom = nombre || "Grupo " + gid; o.gcolor = PALETA[(gid - 1) % PALETA.length]; } return gid; }
  // Sitios a los que llevar una cosa con un toque (tercera manera de colocar)
  const SITIOS = ESCOCHE ? [["lado", "Al lado"], ["otro", "Otro lado"], ["delante", "Delante"], ["detras", "Detrás"], ["capo", "Capó"], ["maletero", "Maletero"], ["techo", "Techo"]]
    : [["lado", "Al lado"], ["otro", "Otro lado"], ["delante", "A un extremo"], ["detras", "Al otro"], ["techo", "Encima"]];
  function lleva(c, sitio) {
    const f = OBJ.ficha || {}, ancho = c.caja.max.z - c.caja.min.z, largo = c.caja.max.x - c.caja.min.x, hol = c.def.esCoche || c.def.vehiculo ? 0.6 : 0.35, girado = Math.abs(Math.sin(c.giro)) > 0.7;
    const dz = (girado ? largo : ancho) / 2, dx = (girado ? ancho : largo) / 2; c.rayosX = false; c.enMaletero = false; if (c.asa0 && sitio !== "maletero") { c.opt.asa = c.asa0; c.asa0 = 0; construye(c); }
    if (sitio === "lado" || sitio === "otro") { const s = (sitio === "lado") === (camara.position.z >= 0) ? 1 : -1; c.x = c.def.esCoche || c.def.vehiculo ? OBJ.largo / 2 - largo / 2 : 0; c.z = s * (OBJ.ancho / 2 + hol + dz); c.y = 0; }
    else if (sitio === "delante") { c.x = OBJ.largo / 2 + hol + dx; c.z = 0; c.y = 0; }
    else if (sitio === "detras") { c.x = -OBJ.largo / 2 - hol - dx; c.z = 0; c.y = 0; }
    else if (sitio === "capo") { c.x = OBJ.largo / 2 - (f.volDel || OBJ.largo * 0.18) - 0.15; c.z = 0; c.y = f.altoCapo || OBJ.alto * 0.62; }
    else if (sitio === "maletero") {                                // solo si se conoce el hueco del maletero: se reparte dentro con lo que ya hubiera
      if (!MAL) return false;
      if (c.opt.asa) { c.asa0 = c.opt.asa; c.opt.asa = 0; construye(c); }                    // al maletero va con el asa recogida
      if (!llenaMaletero(c)) { if (c.asa0) { c.opt.asa = c.asa0; c.asa0 = 0; construye(c); } pista("No cabe en el maletero" + (cosas.some((o) => o.enMaletero) ? " con lo que ya hay dentro" : "")); return false; }
      const dentro = cosas.filter((o) => o.enMaletero), litros = dentro.reduce((s, o) => s + (o.caja.max.x - o.caja.min.x) * (o.caja.max.y - o.caja.min.y) * (o.caja.max.z - o.caja.min.z), 0) * 1000;
      if (!document.body.classList.contains("demo")) pista("Maletero: " + dentro.length + (dentro.length > 1 ? " bultos, " : " bulto, ") + Math.round(litros) + " litros de caja" + (f.maletero ? " en un hueco de " + f.maletero + " litros" : ""));
      pintaPanel(); return true;
    }
    else if (sitio === "techo") { c.x = ESCOCHE ? -OBJ.largo * 0.06 : 0; c.z = 0; c.y = OBJ.alto; }
    else if (sitio === "encima") { c.x = 0; c.z = 0; c.y = 0; c.giro = 0; }                                      // coches: superpuesto al del visor
    estilo(c); situa(c); pintaPanel();
  }
  // Hueco del maletero (una caja): solo existe si la ficha trae su fondo, su ancho y su alto. Los bultos se reparten dentro por sus cajas:
  // primero los grandes, cada uno de pie o tumbado y a lo largo o a lo ancho, en el primer sitio libre (pegado al fondo, al suelo y a un lado).
  const FO = OBJ.ficha || {}, MAL = ESCOCHE && FO.fondoMaletero && FO.anchoMaletero && FO.altoMaletero ? { x0: -OBJ.largo / 2 + 0.12, y0: FO.sueloMaletero || 0.5, z0: -FO.anchoMaletero / 2, s: [FO.fondoMaletero, FO.altoMaletero, FO.anchoMaletero] } : null;
  function llenaMaletero(nueva) {
    const lista = cosas.filter((o) => o.enMaletero && o !== nueva).concat(nueva), ext = (o) => [o.caja.max.x - o.caja.min.x, o.caja.max.y - o.caja.min.y, o.caja.max.z - o.caja.min.z];
    lista.sort((a, b) => { const x = ext(a), y = ext(b); return y[0] * y[1] * y[2] - x[0] * x[1] * x[2]; });
    const puestos = [], plan = []; let cand = [[0, 0, 0]];
    for (const o of lista) {
      const [X, Y, Z] = ext(o), ops = [{ t: 0, g: 0, s: [X, Y, Z] }, { t: 0, g: 1, s: [Z, Y, X] }, { t: 1, g: 0, s: [X, Z, Y] }, { t: 1, g: 1, s: [Y, Z, X] }].sort((a, b) => a.s[1] - b.s[1]);
      cand.sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2]); let hecho = null;
      for (const p of cand) { for (const op of ops) {
        if (p[0] + op.s[0] > MAL.s[0] + 1e-6 || p[1] + op.s[1] > MAL.s[1] + 1e-6 || p[2] + op.s[2] > MAL.s[2] + 1e-6) continue;
        if (puestos.some((q) => p[0] < q.p[0] + q.s[0] - 1e-6 && q.p[0] < p[0] + op.s[0] - 1e-6 && p[1] < q.p[1] + q.s[1] - 1e-6 && q.p[1] < p[1] + op.s[1] - 1e-6 && p[2] < q.p[2] + q.s[2] - 1e-6 && q.p[2] < p[2] + op.s[2] - 1e-6)) continue;
        hecho = { o, p, s: op.s, t: op.t, g: op.g }; break; } if (hecho) break; }
      if (!hecho) return false;
      puestos.push(hecho); plan.push(hecho); const { p, s } = hecho; cand = cand.filter((q) => q !== p); cand.push([p[0] + s[0], p[1], p[2]], [p[0], p[1] + s[1], p[2]], [p[0], p[1], p[2] + s[2]]);
    }
    for (const h of plan) { const o = h.o;
      if (h.t) { o.tumbada = !o.tumbada; construye(o); } o.giro = h.g ? Math.PI / 2 : 0; const b = o.caja;
      o.x = MAL.x0 + h.p[0] - (h.g ? b.min.z : b.min.x); o.z = MAL.z0 + h.p[2] - (h.g ? -b.max.x : b.min.z); o.y = MAL.y0 + h.p[1] - b.min.y; o.rayosX = true; o.enMaletero = true; estilo(o); situa(o); }
    return true;
  }
  // Puntos de un vehículo a lo largo (en metros desde su centro, morro hacia delante): con la batalla y el voladizo delantero se sabe dónde va cada eje.
  function puntosDe(L, o) { const p = { morro: L / 2, centro: 0, trasera: -L / 2 }; if (o && o.volDel && o.batalla) { p.ejeDel = L / 2 - o.volDel; p.ejeTras = p.ejeDel - o.batalla; p.batalla = p.ejeDel - o.batalla / 2; } return p; }
  const NOMBRE_ALI = { morro: "Morros a la par", ejeDel: "Ejes delanteros a la par", batalla: "Mitad de la batalla (entre ejes) a la par", centro: "Centros a la par", ejeTras: "Ejes traseros a la par", trasera: "Traseras a la par", izq: "Lados izquierdos a ras", dcha: "Lados derechos a ras" };
  function alinea(c, como) {                                       // vehículos: ese punto del vehículo se pone a la altura del mismo punto del objeto del visor, esté donde esté
    const cg = Math.cos(pose.g), sg = Math.sin(pose.g), dx = c.x - pose.x, dz = c.z - pose.z; let lx = dx * cg - dz * sg, lz = dx * sg + dz * cg;
    const A = puntosDe(OBJ.largo, OBJ.ficha), B = puntosDe(c.opt.largo || c.caja.max.x - c.caja.min.x, c.opt), wo = OBJ.ancho, wc = c.opt.anchoCaja || c.opt.ancho || c.caja.max.z - c.caja.min.z;
    if (como === "eje") como = "ejeDel";
    if (como === "izq") lz = -(wo - wc) / 2; else if (como === "dcha") lz = (wo - wc) / 2; else if (como === "medio") lz = 0; else if (como === "encima") { lx = 0; lz = 0; }
    else if (A[como] != null && B[como] != null) lx = A[como] - B[como]; else return;
    c.giro = pose.g; c.y = 0; c.x = pose.x + lx * cg + lz * sg; c.z = pose.z - lx * sg + lz * cg; situa(c); pintaPanel();
  }
  function dibujoAlinear(c) {                                      // el vehículo visto desde arriba con sus puntos: se toca uno y se alinea por ahí
    const L = c.opt.largo || c.caja.max.x - c.caja.min.x, A = puntosDe(OBJ.largo, OBJ.ficha), B = puntosDe(L, c.opt), s = 192 / L, X = (x) => (120 + x * s).toFixed(1), caja = el("div", { className: "refAli" });
    const pie = el("p", { className: "nota", textContent: "Toca un punto y ese punto queda a la par del mismo punto del " + (ESCOCHE ? "coche" : "objeto") + " del visor." });
    const punto = (k, x, y) => (A[k] == null && !["izq", "dcha"].includes(k) ? "" : '<g class="pa" data-a="' + k + '"><title>' + NOMBRE_ALI[k] + '</title><circle cx="' + x + '" cy="' + y + '" r="11" fill="transparent" stroke="none"/><circle class="pv" cx="' + x + '" cy="' + y + '" r="5.5"/></g>');
    let h = '<svg viewBox="0 0 240 104" role="img" aria-label="Puntos para alinear"><rect x="24" y="26" width="192" height="44" rx="13" class="ca"/><path d="M' + X(L * 0.2) + ' 31 L' + X(L * 0.07) + ' 35 V61 L' + X(L * 0.2) + ' 65 Z M' + X(-L * 0.34) + ' 32 L' + X(-L * 0.24) + ' 36 V60 L' + X(-L * 0.34) + ' 64 Z" class="lu"/><path d="M24 48 H216" class="ej"/><path d="M222 48 l8 0 m-4 -4 l4 4 l-4 4" class="fl"/>';
    if (B.ejeDel != null) { for (const k of ["ejeDel", "ejeTras"]) h += '<rect x="' + (120 + B[k] * s - 9).toFixed(1) + '" y="20" width="18" height="7" rx="2" class="ru"/><rect x="' + (120 + B[k] * s - 9).toFixed(1) + '" y="69" width="18" height="7" rx="2" class="ru"/>';
      if (A.batalla != null) h += '<path d="M' + X(B.ejeTras) + ' 80 V90 H' + X(B.ejeDel) + ' V80" class="ej"/>' + punto("batalla", X(B.batalla), 90); }
    h += punto("trasera", 24, 48) + punto("centro", X(0), 48) + punto("morro", 216, 48) + (B.ejeDel != null ? punto("ejeDel", X(B.ejeDel), 48) + punto("ejeTras", X(B.ejeTras), 48) : "") + punto("izq", X(0), 26) + punto("dcha", X(0), 70) + "</svg>";
    const dib = el("div"); dib.innerHTML = h;
    for (const q of dib.querySelectorAll("[data-a]")) { const k = q.dataset.a; q.addEventListener("click", () => alinea(c, k)); q.addEventListener("pointerenter", () => { pie.textContent = NOMBRE_ALI[k]; }); q.addEventListener("pointerleave", () => { pie.textContent = "Toca un punto y ese punto queda a la par del mismo punto del " + (ESCOCHE ? "coche" : "objeto") + " del visor."; }); }
    caja.append(dib, pie, el("div", { className: "grupo" }, bt("Superponer", () => alinea(c, "encima")), bt("Centrar a lo ancho", () => alinea(c, "medio")), bt("Al lado", () => lleva(c, "lado")), bt("Al otro lado", () => lleva(c, "otro"))));
    return caja;
  }

  // ---------- Panel ----------
  const panel = Object.assign(document.createElement("div"), { id: "refPanel", hidden: true }); document.body.appendChild(panel);
  const panelEd = Object.assign(document.createElement("div"), { id: "refEdit", className: "refV", hidden: true }); document.body.appendChild(panelEd); movible(panelEd);      // ventana de edición del entorno
  // Las categorías: pestañas con su icono que sobresalen del menú, como las de una agenda
  const tira = Object.assign(document.createElement("div"), { id: "refTira", hidden: true }); document.body.appendChild(tira);
  const SVG_MAS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="12" r="2.2"/><circle cx="17.5" cy="5.5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="17.5" cy="18.5" r="2"/><path d="M8 11l7.6-4.6M8.2 12H17M8 13l7.6 4.6"/></svg>';
  let cabenTira = 99;                                               // cuántas pestañas caben a lo alto del menú
  function pestana(k, tx, svg, pulsa) { const b = Object.assign(document.createElement("button"), { type: "button", innerHTML: svg, title: tx }); b.append(Object.assign(document.createElement("span"), { textContent: tx })); b.setAttribute("aria-pressed", String(cat === k)); b.addEventListener("click", pulsa || (() => { cat = k; pintaPanel(); })); return b; }
  let masEl = null, masVe = false, masFija = false, masT = 0, subCat = null, subPos = null, ultSub = { x: -99, y: -99 };      // el abanico: si se ve (cursor encima o fijado con un toque) y qué categoría enseña sus figuras
  function abreSub(k, p) { if (subCat === k) return; subCat = k; subPos = { x: parseFloat(p.style.getPropertyValue("--x")), y: parseFloat(p.style.getPropertyValue("--y")) }; pintaMas(); }
  function pintaMas() {
    const mas = masEl; if (!mas) return; const ab = mas.querySelector(".abanico"), abierta = masVe || masFija; mas.classList.toggle("ve", abierta); if (!abierta) subCat = null;
    const viejo = ab.querySelector(".sub"); if (viejo) viejo.remove();
    const bolas = [...ab.querySelectorAll(".bola")], n = bolas.length, act = subCat ? bolas.find((p) => p.dataset.k === subCat) : null; ab.classList.toggle("conSub", !!act);
    bolas.forEach((p, i) => { let x = p._x, y = p._y; p.classList.toggle("act", p === act); p.style.setProperty("--x", x + "px"); p.style.setProperty("--y", y + "px"); });      // las demás se recogen pequeñas en una columna; la elegida se queda donde está el cursor
    if (!act) return;
    const nomCat = CATS.find((q) => q[0] === subCat)[1], lista = CATALOGO.filter((d) => (JUNTA[d.cat] || d.cat) === subCat).sort((a, b) => (b.real ? 2 : b.esCoche ? 1 : 0) - (a.real ? 2 : a.esCoche ? 1 : 0));
    const sub = Object.assign(document.createElement("div"), { className: "sub" }), tit = Object.assign(document.createElement("b"), { textContent: nomCat }), red = Object.assign(document.createElement("div"), { className: "red" }); red.style.setProperty("--col", lista.length > 6 ? 4 : 3);
    for (const d of lista) { const b = Object.assign(document.createElement("button"), { type: "button" }), mini = miniatura(d); deCatalogo(b, d, mini); if (mini) b.append(Object.assign(document.createElement("img"), { src: mini, alt: d.nombre })); else b.textContent = d.nombre.slice(0, 3);
      b.addEventListener("pointerenter", () => { tit.textContent = d.nombre + " · " + d.medida; }); b.addEventListener("pointerleave", () => { tit.textContent = nomCat; }); red.append(b); }
    sub.append(tit, red); ab.append(sub); sub.style[tira.classList.contains("izq") ? "right" : "left"] = Math.max(...bolas.map((p) => p._x)) + 32 + "px";      // las figuras salen por fuera del círculo, que se queda como está sub.style.top = "calc(50% + " + subPos.y + "px)";
    const r = sub.getBoundingClientRect(); let dy = 0; if (r.bottom > innerHeight - 8) dy = innerHeight - 8 - r.bottom; if (r.top + dy < 8) dy = 8 - r.top; if (dy) sub.style.top = "calc(50% + " + (subPos.y + dy) + "px)";
  }
  function pintaTira() {
    tira.textContent = ""; let ven = CATS.slice(), resto = []; masEl = null;
    if (cabenTira === 0) { ven = []; resto = CATS.slice(); }       // menú plegado: todo va en el abanico
    else if (cabenTira < CATS.length) { const n = Math.max(1, cabenTira - 1); ven = CATS.slice(0, n); resto = CATS.slice(n); const ia = resto.findIndex((q) => q[0] === cat); if (ia >= 0) { const act = resto.splice(ia, 1)[0]; resto.unshift(ven.pop()); ven.push(act); } }      // la elegida no se esconde nunca
    for (const [k, tx, svg] of ven) tira.append(pestana(k, tx, svg));
    if (resto.length) {
      const mas = Object.assign(document.createElement("div"), { className: "mas" }), b = Object.assign(document.createElement("button"), { type: "button", innerHTML: SVG_MAS, title: "Más" }), ab = Object.assign(document.createElement("div"), { className: "abanico" });
      const n = resto.length, R = n > 6 ? Math.max(60, (n - 1) * 12) : Math.max(56, n * 17), a0 = n > 6 ? -1.5 : n > 1 ? -0.35 : 0.3, a1 = n > 6 ? 1.5 : Math.min(1.3, a0 + 0.42 * (n - 1));      // el abanico se abre hacia abajo y hacia fuera, donde no hay pestañas
      resto.forEach(([k, tx, svg], i2) => { const a = n > 1 ? a0 + (i2 / (n - 1)) * (a1 - a0) : a0, p = pestana(k, tx, svg, () => { if (panel.classList.contains("plegada")) { masFija = true; subCat = null; abreSub(k, p); } else { cat = k; pintaPanel(); } });
        p.classList.add("bola"); p.dataset.k = k; p._x = +(R * Math.cos(a)).toFixed(1); p._y = +(R * Math.sin(a)).toFixed(1); p.style.setProperty("--x", p._x + "px"); p.style.setProperty("--y", p._y + "px"); ab.append(p); });
      ab.style.setProperty("--r", R + 44 + "px"); b.addEventListener("click", () => { masFija = !masFija; if (!masFija) { masVe = false; subCat = null; } pintaMas(); }); mas.append(b, ab); tira.append(mas); masEl = mas; if (subCat && !resto.some((q) => q[0] === subCat)) subCat = null; pintaMas();
    }
    ponTira(true);
  }
  addEventListener("pointermove", (e) => {                           // el abanico se abre al pasar el cursor y, al pasar por una categoría, enseña sus figuras
    if (e.pointerType === "touch" || !masEl) return; let dentro = masEl.contains(e.target);
    if (!dentro && subCat) { const s = masEl.querySelector(".sub"), a = masEl.querySelector(".bola.act");      // el camino entre la burbuja y sus figuras también cuenta
      if (s && a) { const r1 = s.getBoundingClientRect(), r2 = a.getBoundingClientRect(); dentro = e.clientX > Math.min(r1.left, r2.left) - 6 && e.clientX < Math.max(r1.right, r2.right) + 6 && e.clientY > Math.min(r1.top, r2.top) - 6 && e.clientY < Math.max(r1.bottom, r2.bottom) + 6; } }
    if (dentro) { clearTimeout(masT); masT = 0; if (!masVe) { masVe = true; pintaMas(); }
      const p = e.target.closest ? e.target.closest(".bola") : null; if (p && p.dataset.k !== subCat && Math.hypot(e.clientX - ultSub.x, e.clientY - ultSub.y) > 4) { ultSub = { x: e.clientX, y: e.clientY }; abreSub(p.dataset.k, p); } }
    else if (masVe && !masT) masT = setTimeout(() => { masT = 0; masVe = false; if (!masFija) subCat = null; quitaPrevia(); pintaMas(); }, 380);
  });
  addEventListener("pointerdown", (e) => { if (masFija && masEl && !masEl.contains(e.target)) { masFija = false; masVe = false; subCat = null; pintaMas(); } }, true);
  function ponTira(yaPintada) {
    const r = panel.getBoundingClientRect(), movil = matchMedia("(max-width: 560px)").matches, plegado = panel.classList.contains("plegada"), ve = !panel.hidden && r.width > 0 && !(plegado && movil); tira.hidden = !ve; if (!ve) return;
    const caben = movil ? 99 : plegado ? 0 : Math.max(2, Math.floor((r.height - 34 - 10) / 38));
    if (caben !== cabenTira && yaPintada !== true) { cabenTira = caben; pintaTira(); return; } cabenTira = caben;
    if (movil) { tira.className = "arriba"; Object.assign(tira.style, { left: r.left + 8 + "px", right: "8px", top: "auto", bottom: innerHeight - r.top - 1 + "px" }); }
    else { const izq = r.right + 130 > innerWidth; tira.className = izq ? "izq" : ""; Object.assign(tira.style, { bottom: "auto", top: (plegado ? r.top + (r.height - 34) / 2 : Math.max(4, r.top + 34)) + "px", left: izq ? "auto" : r.right - 1 + "px", right: izq ? innerWidth - r.left - 1 + "px" : "auto" }); }
  }
  new MutationObserver(() => ponTira()).observe(panel, { attributes: true, attributeFilter: ["style", "hidden", "class"] }); new MutationObserver(() => ponTira()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  new ResizeObserver(() => ponTira()).observe(panel); addEventListener("resize", () => ponTira());
  const cajaMontados = document.createElement("div");               // los sitios ya montados (aparcamientos, entrada): viven en la ventana de edición
  function triangulo(caja) {                                         // botón de plegar y desplegar una ventana, para su cabecera
    const b = Object.assign(document.createElement("button"), { type: "button", className: "cierra tri", textContent: caja.classList.contains("plegada") ? "▸" : "▾", title: "Plegar o desplegar" });
    b.addEventListener("click", () => { const p = caja.classList.toggle("plegada"); b.textContent = p ? "▸" : "▾"; if (p) { caja.dataset.alto = caja.style.height || ""; caja.style.height = "auto"; } else caja.style.height = caja.dataset.alto || ""; }); return b;
  }
  // Las ventanas (esta y la ficha) se mueven arrastrando su cabecera y se estiran por su esquina de abajo a la derecha
  function movible(caja) {
    let a = null;
    caja.addEventListener("pointerdown", (e) => {
      const r = caja.getBoundingClientRect();
      if (e.clientX > r.right - 20 && e.clientY > r.bottom - 20) { caja.style.maxHeight = "calc(100% - 12px)"; caja.style.height = r.height + "px"; return; }     // va a estirarla: se le quita el tope de alto
      if (!e.target.closest(".cab") || e.target.closest("button")) return;
      a = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top }; try { caja.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } e.preventDefault();
    });
    caja.addEventListener("pointermove", (e) => { if (!a || e.pointerId !== a.id) return; const r = caja.getBoundingClientRect();
      caja.style.left = Math.max(4 - r.width + 60, Math.min(innerWidth - 60, e.clientX - a.dx)) + "px"; caja.style.top = Math.max(4, Math.min(innerHeight - 40, e.clientY - a.dy)) + "px"; caja.style.right = "auto"; caja.style.bottom = "auto"; });
    const fin = (e) => { if (a && e.pointerId === a.id) a = null; }; caja.addEventListener("pointerup", fin); caja.addEventListener("pointercancel", fin);
  }
  movible(panel);
  let cat = "personas", conPlano = true, planoFoto = true, planoForma = true;
  const boton = Object.assign(document.createElement("button"), { type: "button", id: "refBoton", textContent: "Referencias" }); boton.setAttribute("aria-pressed", "false");
  const botonMed = Object.assign(document.createElement("button"), { type: "button", id: "refMedidas", textContent: "Medidas" }); botonMed.setAttribute("aria-pressed", "false");
  v.botones.append(boton, botonMed);
  boton.addEventListener("click", () => abre(panel.hidden));
  function abre(si) { panel.hidden = !si; boton.setAttribute("aria-pressed", String(si)); if (si) { cuadriculaPrimeraVez(); pintaPanel(); } pide(); }
  const el = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props || {}); for (const h of hijos) if (h != null) e.append(h); return e; };
  const bt = (texto, hace, pulsado) => { const b = el("button", { type: "button", textContent: texto }); if (pulsado != null) b.setAttribute("aria-pressed", String(!!pulsado)); b.addEventListener("click", hace); return b; };
  function deslizador(min, max, paso, valor, alCambiar, texto, maxEscrito) {       // maxEscrito: hasta dónde se puede llegar escribiendo el número (por defecto, el tope del deslizador)
    const o = el("output", { textContent: texto(valor), title: "Tocar para escribir el número", className: "num" }), r = el("input", { type: "range", min, max, step: paso, value: valor });
    r.addEventListener("input", () => { o.textContent = texto(+r.value); alCambiar(+r.value); });
    o.addEventListener("click", () => {                              // tocar el número: se escribe a mano (Intro lo pone, Esc lo deja)
      if (o.querySelector("input")) return; const i = el("input", { type: "number", min, max, step: "any", value: +r.value }); o.textContent = ""; o.append(i); i.focus(); i.select(); let hecho = false;
      const pone = (vale) => { if (hecho) return; hecho = true; let x = +r.value; if (vale && i.value !== "" && isFinite(+i.value)) { x = Math.max(min, Math.min(maxEscrito || max, +i.value)); r.value = x; } if (o.isConnected) o.textContent = texto(x); if (vale) alCambiar(x); };
      i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") pone(true); else if (e.key === "Escape") pone(false); }); i.addEventListener("blur", () => pone(true));
    });
    return [r, o];
  }
  const lienzoPlano = el("canvas", { width: 600, height: 420 });
  const cajaPlano = el("div", { id: "refPlano" }), herrPlano = el("div", { className: "herr" }), botonPlano = el("div", { className: "verP", textContent: "▦", title: "Ver u ocultar el plano" }), asaPlano = el("div", { className: "asaT", title: "Estirar el plano. El tamaño se recuerda" }); let planoFijo = false, planoAncho = 560;
  try { const s = JSON.parse(localStorage.getItem("visor3d.plano") || "{}"); if (s.w > 0) planoAncho = s.w; planoFijo = !!s.fijo && !MOVIL; } catch (err) { /* sin memoria del navegador */ }
  const guardaPlano = () => { try { localStorage.setItem("visor3d.plano", JSON.stringify({ w: planoAncho, fijo: planoFijo })); } catch (err) { /* sin memoria del navegador */ } };
  cajaPlano.append(lienzoPlano, herrPlano, asaPlano);
  { let tira = false;                                               // la esquina de abajo a la izquierda estira el plano
    asaPlano.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); tira = true; cajaPlano.classList.add("tira"); try { asaPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } });
    asaPlano.addEventListener("pointermove", (e) => { if (!tira) return; const r = cajaPlano.getBoundingClientRect(), tope = Math.min(innerWidth - 16, (innerHeight - r.top - 8) / 0.7, 1200); planoAncho = Math.round(Math.max(220, Math.min(tope, r.right - e.clientX + 8))); cajaPlano.style.setProperty("--plano", planoAncho + "px"); });
    const fin = () => { if (!tira) return; tira = false; cajaPlano.classList.remove("tira"); planoFijo = true; guardaPlano(); ponCajaPlano(); pintaPlano(); };
    asaPlano.addEventListener("pointerup", fin); asaPlano.addEventListener("pointercancel", fin); }
  function ponCajaPlano() {
    cajaPlano.hidden = !conPlano; cajaPlano.classList.toggle("fijo", planoFijo || !!dibuja); botonPlano.classList.toggle("si", conPlano);
    cajaPlano.style.setProperty("--plano", planoAncho + "px"); { const wI = Math.max(600, Math.round(planoAncho)); if (lienzoPlano.width !== wI) { lienzoPlano.width = wI; lienzoPlano.height = Math.round(wI * 0.7); } }
    herrPlano.replaceChildren(...[imgCen ? Object.assign(bt(planoFoto ? "Dibujo" : "Foto", () => { planoFoto = !planoFoto; ponCajaPlano(); pintaPlano(); }), { title: "Cambiar entre la foto de arriba y el dibujo" }) : null,
      Object.assign(bt("Sigue", () => { planoSigue = !planoSigue; try { localStorage.setItem("visor3d-plano-sigue", planoSigue ? "1" : "0"); } catch (err) { /* sin memoria */ } ponCajaPlano(); pintaPlano(); }, planoSigue), { title: "El plano sigue a la bola: con la vista de lado enseña el alzado. Quitado, se queda siempre desde arriba" }),
      Object.assign(bt("Formas", () => { planoForma = !planoForma; ponCajaPlano(); pintaPlano(); }, planoForma), { title: "Ver cada cosa con su forma de verdad vista desde arriba, o solo su contorno" }),
      Object.assign(bt("−", () => { planoZoom = Math.max(0.08, planoZoom / 1.4); pintaPlano(); }), { title: "Alejar el plano" }), Object.assign(bt("+", () => { planoZoom = Math.min(4, planoZoom * 1.4); pintaPlano(); }), { title: "Acercar el plano" }),
      Object.assign(bt("⤢", () => { planoFijo = !planoFijo; guardaPlano(); ponCajaPlano(); }, planoFijo), { title: "Dejarlo grande o pequeño" })].filter(Boolean));
  }
  botonPlano.addEventListener("click", () => { conPlano = !conPlano; ponCajaPlano(); pintaPlano(); });
  cajaPlano.addEventListener("pointerdown", (e) => {                 // con el dedo no hay cursor que pase por encima: el primer toque lo agranda
    if (e.pointerType === "touch" && !planoFijo && !dibuja) { planoFijo = true; ponCajaPlano(); e.stopPropagation(); e.preventDefault(); } else if (e.target === lienzoPlano) cajaPlano.classList.add("arr");
  }, true);
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => cajaPlano.classList.remove("arr"));
  // Un dibujito de cada cosa del catálogo: se pinta la propia figura, pequeña, la primera vez que hace falta, y se guarda.
  let pintorMini = null; const minis = new Map();
  function miniatura(d) {
    if (minis.has(d.id)) return minis.get(d.id); let url = "";
    try {
      if (!pintorMini) { pintorMini = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pintorMini.setPixelRatio(1); pintorMini.setSize(96, 96, false); }
      if (d.forma === "modelo") { url = new URL("../flycase/coches/mini/" + d.opt.archivo.replace(/\.glb$/, ".png"), import.meta.url).href; minis.set(d.id, url); return url; }      // los modelos 3D traen su miniatura ya pintada: el menú no tiene que bajarse el modelo
      const esc = new THREE.Scene(), g = HACE[d.forma](Object.assign({}, d.opt)); esc.add(g); if (d.forma === "modelo") luces(esc); g.updateMatrixWorld(true);
      const cj = new THREE.Box3().setFromObject(g), ctr = cj.getCenter(new THREE.Vector3()), tam = cj.getSize(new THREE.Vector3()), r = Math.max(tam.x, tam.y, tam.z, 0.05) * 0.6;
      const cam = new THREE.OrthographicCamera(-r, r, r, -r, 0.01, 200), dir = d.suelo ? V3(0.35, 1, 0.5) : V3(0.9, 0.5, 1); cam.position.copy(ctr).add(dir.normalize().multiplyScalar(r * 4 + 3)); cam.lookAt(ctr);
      pintorMini.render(esc, cam); url = pintorMini.domElement.toDataURL("image/png"); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    } catch (err) { url = ""; }
    minis.set(d.id, url); return url;
  }
  // Añadir del catálogo: dos toques seguidos la ponen en su sitio de siempre; arrastrarla la suelta donde se deje (en el 3D o en el plano).
  // Un solo toque no añade nada, y si se suelta otra vez dentro del panel, tampoco.
  let ultToque = { id: "", t: 0 };
  function deCatalogo(b, d, mini) {
    let a = null, fantasma = null;
    b.addEventListener("click", (e) => { if (a === false) { a = null; return; } const ah = performance.now(); if (ultToque.id === d.id && ah - ultToque.t < 500) return; ultToque = { id: d.id, t: ah }; sinPrevia = { id: d.id, x: e.clientX, y: e.clientY }; if (previaC && previaC.def === d) fijaPrevia(); else { quitaPrevia(); pon(d.id); } });
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "touch" || a || (sinPrevia && sinPrevia.id === d.id)) return; ponPrevia(d); });
    b.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || a || !sinPrevia || sinPrevia.id !== d.id || Math.hypot(e.clientX - sinPrevia.x, e.clientY - sinPrevia.y) < 10) return; sinPrevia = null; ponPrevia(d); });
    b.addEventListener("pointerleave", () => { if (!a) quitaPrevia(); });
    b.addEventListener("pointerdown", (e) => { if (e.button > 0 || e.pointerType === "touch") return; a = { id: e.pointerId, x: e.clientX, y: e.clientY, va: false }; try { b.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } });
    b.addEventListener("pointermove", (e) => {
      if (!a || e.pointerId !== a.id) return; if (!a.va && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 8) return;
      if (!a.va) { a.va = true; quitaPrevia(); fantasma = mini ? el("img", { src: mini, alt: "" }) : el("div", { textContent: d.nombre }); Object.assign(fantasma.style, { position: "fixed", zIndex: 99, width: "64px", pointerEvents: "none", opacity: "0.9", transform: "translate(-50%, -50%)", color: "#fff", font: "600 12px system-ui" }); document.body.appendChild(fantasma); }
      fantasma.style.left = e.clientX + "px"; fantasma.style.top = e.clientY + "px";
    });
    const fin = (e) => {
      if (!a || e.pointerId !== a.id) return; const iba = a.va; a = iba ? false : null; if (fantasma) { fantasma.remove(); fantasma = null; } if (!iba || e.type !== "pointerup") return;
      const bajo = document.elementFromPoint(e.clientX, e.clientY); let sitio = null;
      if (bajo === lienzoPlano) { const [x, z] = aPlano(e); sitio = { x, z }; }
      else if (bajo && !panel.contains(bajo) && !bajo.closest("button, .refV, #refFicha, #refBola")) { apunta(e); sitio = enSuelo(0); }
      if (!sitio) return;                                           // soltada dentro del panel (o fuera del suelo): no se añade
      const antes = callado; callado = true; const c = pon(d.id); callado = antes; if (!c) return; c.x = sitio.x; c.z = sitio.z; c.y = 0; situa(c); elige(c); pide();
    };
    b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin);
  }
  const abiertos = { llevar: false, mover: true, alinear: true };                   // qué desplegables de la figura están abiertos
  addEventListener("keydown", (e) => {
    if (e.key !== "Delete" && e.key !== "Backspace") return; const a = document.activeElement; if (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== "range" && a.type !== "checkbox" || a.isContentEditable)) return;
    const van = sel.filter((o) => !o.fija && !o.deEscena); if (!van.length) return; e.preventDefault(); for (const o of van) quita(o);
  });
  // Deshacer (Ctrl+Z) y rehacer (Ctrl+Mayús+Z o Ctrl+Y): después de cada gesto se guarda cómo queda todo lo puesto; se recuerdan 50 pasos.
  const PASOS = 50, hist = []; let histPos = -1, reponiendo = false, histT = 0;
  const fichaDe = (c) => { const o = { id: c.def.id, opt: c.opt }; for (const k in c) { const x = c[k]; if (k !== "previa" && k !== "toca" && (x === null || ["number", "string", "boolean"].includes(typeof x))) o[k] = x; } return o; };
  const deHist = (c) => !c.previa && !c.deEscena;
  // También se recuerdan la cuadrícula (puesta o no, y sus ajustes) y las cotas (a la vista, de qué lado, lo opacas que van y cuáles están escondidas).
  const fotoCuad = () => { try { const o = {}; for (const k in CUAD) if (["number", "string", "boolean"].includes(typeof CUAD[k])) o[k] = CUAD[k]; return [conCuadro, o]; } catch (err) { return null; } };
  const fotoCotas = () => { try { return [conMedidas, ladoCotas, opacoCotas, [...cotasOcultas].sort()]; } catch (err) { return null; } };
  function fotoEstado() { return JSON.stringify({ c: cosas.filter(deHist).map(fichaDe), p: !maniobra || maniobra.tipo === "colocado" ? [pose.x, pose.z, pose.g] : null, q: fotoCuad(), m: fotoCotas() }); }
  function anota() { if (reponiendo || previaC || arr || arrPlano) return; const s = fotoEstado(); if (s === hist[histPos]) return; hist.length = histPos + 1; hist.push(s); while (hist.length > PASOS + 1) hist.shift(); histPos = hist.length - 1; }
  function repone(s) {
    reponiendo = true;
    try {
      const E = JSON.parse(s), vivos = new Map(cosas.filter(deHist).map((c) => [c.n, c])), orden = new Map();
      E.c.forEach((d, i) => { orden.set(d.n, i); let c = vivos.get(d.n); if (c && c.def.id !== d.id) c = null;
        if (c) { vivos.delete(d.n); if (JSON.stringify(fichaDe(c)) === JSON.stringify(d)) return; for (const k in c) { const x = c[k]; if (!(k in d) && k !== "previa" && (x === null || ["number", "string", "boolean"].includes(typeof x))) delete c[k]; } Object.assign(c, d, { opt: d.opt }); delete c.id; c.planta = null; construye(c); return; }
        const def = CATALOGO.find((q) => q.id === d.id); if (!def) return; c = Object.assign({ def, etq: Object.assign(document.createElement("div"), { className: "refEtq" }) }, d); delete c.id; etqs.appendChild(c.etq); cosas.push(c); construye(c); cuenta = Math.max(cuenta, c.n); if (c.gid) cuentaG = Math.max(cuentaG, c.gid); });
      for (const c of vivos.values()) { raiz.remove(c.grupo); c.etq.remove(); cosas.splice(cosas.indexOf(c), 1); }
      cosas.sort((a, b) => (orden.has(a.n) ? orden.get(a.n) : 1e9) - (orden.has(b.n) ? orden.get(b.n) : 1e9));
      sel = sel.filter((o) => cosas.includes(o)); if (!cosas.includes(elegida)) elegida = sel[0] || null; firmaSel = null;
      if (E.p && (Math.abs(E.p[0] - pose.x) > 1e-6 || Math.abs(E.p[1] - pose.z) > 1e-6 || Math.abs(E.p[2] - pose.g) > 1e-6)) { if (!E.p[0] && !E.p[1] && !E.p[2] && maniobra && maniobra.tipo === "colocado") quitaManiobra(); else if (puedeManiobrar && !(maniobra && maniobra.paso)) colocaCoche(E.p[0], E.p[1], E.p[2] * 180 / Math.PI); }
      if (E.q && JSON.stringify(E.q) !== JSON.stringify(fotoCuad())) { Object.assign(CUAD, E.q[1]); if (cuadro || E.q[0]) haceCuadro(); ponCuadricula(E.q[0]); if (panelCuad.children.length > 1) panelCuad.lastChild.replaceWith(ajustesCuadro()); }
      if (E.m && JSON.stringify(E.m) !== JSON.stringify(fotoCotas())) { ladoCotas = E.m[1]; opacoCotas = E.m[2]; cotasOcultas.clear(); for (const n of E.m[3]) cotasOcultas.add(n); if (E.m[0] !== conMedidas) medidas(E.m[0]); if (montadas) rehaceCotas(); }
      for (const c of cosas) situa(c); pintaPanel(); pintaPlano(); pide();
    } finally { reponiendo = false; }
  }
  function deshace(d) { clearTimeout(histT); anota(); const i = histPos + d; if (i < 0 || i >= hist.length) { pista(d < 0 ? "No hay nada más que deshacer" : "No hay nada más que rehacer"); return; } histPos = i; repone(hist[i]); pista((d < 0 ? "Deshecho" : "Rehecho") + " · paso " + histPos + " de " + (hist.length - 1)); }
  for (const tipo of ["pointerup", "keyup", "click", "change"]) addEventListener(tipo, () => { clearTimeout(histT); histT = setTimeout(anota, 220); }, true);
  for (const tipo of ["pointerdown", "keydown"]) addEventListener(tipo, () => { if (histPos < 0) anota(); }, true);
  addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.key.toLowerCase(); if (k !== "z" && k !== "y") return;
    const a = document.activeElement; if (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) && !["range", "checkbox", "color"].includes(a.type) || a.isContentEditable)) return;      // en una casilla de texto, Ctrl+Z es el de escribir
    e.preventDefault(); deshace(k === "y" || e.shiftKey ? 1 : -1);
  });
  const CONSTRUIDO = ["pared", "bordillo", "columna", "rampa", "mueble", "techo", "tejado", "suelo_pieza"];
  function pintaEd() {                                               // la ventana de edición: trazar, añadir piezas, sitios ya montados y el plano
    ponCajaPlano(); if (panelEd.hidden) return; const y0 = panelEd.scrollTop; panelEd.textContent = "";
    const fila = (tx, ...h) => el("div", { className: "grupo" }, tx ? el("span", { textContent: tx }) : null, ...h);
    panelEd.append(el("div", { className: "cab" }, el("h2", { textContent: "Edición del entorno" }), triangulo(panelEd), Object.assign(bt("✕", () => abreEd(false)), { className: "cierra", ariaLabel: "Cerrar" })));
    const gd = fila("Trazar"); for (const tz of TRAZOS) gd.append(bt(tz[0], () => { dibuja = dibuja === tz ? null : tz; pintaEd(); }, dibuja === tz)); panelEd.append(gd);
    if (dibuja && dibuja[2] === "suelo") { const st = el("select"); for (const q of TEX) if (q[0]) st.append(el("option", { value: q[0], textContent: q[1], selected: texSueloEd === q[0] })); st.addEventListener("change", () => { texSueloEd = st.value; }); panelEd.append(fila("Textura", st)); }
    else if (dibuja) panelEd.append(fila("Alto", ...deslizador(0.05, 6, 0.05, dibuja[1], (x) => { dibuja[1] = x; }, (x) => num(x, 2) + " m")));
    if (dibuja) panelEd.append(el("p", { className: "info", textContent: dibuja[2] ? "Arrastra en el plano de esquina a esquina." : "Arrastra en el plano de un extremo al otro." }));
    panelEd.append(fila("Imán", bt(iman ? "Puesto" : "Quitado", () => { iman = !iman; pintaEd(); }, iman)), fila("Borrar", Object.assign(bt("Goma", () => empiezaGoma(), false), { title: "Clic en lo que sobra, o pasar por encima con el botón pulsado" })));
    const ga = fila("Piezas"); for (const [id, tx] of [["columna", "Columna"], ["rampa", "Rampa"], ["mueble", "Bulto"], ["techo", "Techo"], ["plaza", "Plaza"]]) ga.append(bt(tx, () => { pon(id); })); panelEd.append(ga);

    const c = sel.length === 1 ? elegida : null;
    { const gm = fila("Medir"); for (const [k, tx] of MARCAS_MED) gm.append(bt(tx, () => usa({ tipo: "trazo", nombre: "Medida", tz: TZ_MED, estiloM: k }), false)); gm.append(bt("Altura", () => usa({ tipo: "pieza", nombre: "Medir altura", id: "cinta", dePie: true }), false)); panelEd.append(gm); }
    if (c && c.def.forma === "cinta" && !c.fija) {                     // la medida elegida: largo, marca, color, altura y giro
      const o = c.opt, re = () => { construye(c); situa(c); etiquetaDe(c); pintaPlano(); };
      panelEd.append(el("h3", { textContent: "Medida · " + medidaDe(c) }));
      { const cmL = Math.round(o.ancho * 100), tope = Math.min(3000, Math.max(200, Math.ceil(cmL * 2 / 100) * 100)); const [r, sal] = deslizador(1, tope, 1, cmL, (x) => { o.ancho = Math.min(30, Math.max(0.02, x / 100)); re(); }, (x) => x + " cm", 3000); r.addEventListener("change", () => pintaPanel()); panelEd.append(fila(o.dePie ? "Alto" : "Largo", r, sal)); }
      panelEd.append(fila("Mide", bt("A lo largo", () => { delete o.dePie; re(); pintaPanel(); }, !o.dePie), bt("De pie (alturas)", () => { o.dePie = true; re(); alturaCinta(c); pintaPanel(); }, !!o.dePie)));
      const fm = fila("Marca"); for (const [k, tx] of MARCAS_MED) fm.append(bt(tx, () => { o.estiloM = estiloMed = k; re(); pintaPanel(); }, (o.estiloM || "cota") === k));
      const col = el("input", { type: "color", value: o.color || "#ffd24a" }); col.addEventListener("input", () => { o.color = colorMed = col.value; re(); });
      panelEd.append(fm, fila("Color", col),
        fila("Del suelo", ...deslizador(0, 600, 5, Math.round(c.y * 100), (x) => { c.y = x / 100; situa(c); }, (x) => x + " cm")),
        fila("Girar", ...deslizador(0, 360, 1, grados360(c.giro), (x) => { giraUna(c, x * Math.PI / 180 - c.giro); pintaPlano(); }, (x) => x + "°")), fila("", bt("Otra igual", () => { const n = copiaDe(c, 0.4, 0.4); elige(n, false); }), bt("Quitar", () => quita(c))));
    }
    if (c && c.def.aMedida && !c.fija) {                             // la pieza elegida: sus medidas y su giro
      panelEd.append(el("h3", { textContent: c.def.nombre + " · " + medidaDe(c) }));
      for (const [k, tx] of [["ancho", "Largo"], ["fondo", "Grosor"], ["alto", "Alto"]]) { const cm = Math.round(c.opt[k] * 100), tope = Math.min(3000, Math.max(200, Math.ceil(cm * 2 / 100) * 100));
        const [r, sal] = deslizador(1, tope, 1, cm, (x) => { c.opt[k] = Math.min(30, Math.max(0.01, x / 100)); construye(c); situa(c); etiquetaDe(c); pintaPlano(); }, (x) => x + " cm", 3000); r.addEventListener("change", () => pintaPanel()); panelEd.append(fila(tx, r, sal)); }
      const o = c.opt, col = el("input", { type: "color", value: o.color || "#ffb224" }), selT = el("select"); col.addEventListener("input", () => { o.color = col.value; o.textura = ""; selT.value = ""; construye(c); situa(c); });
      for (const q of TEX) selT.append(el("option", { value: q[0], textContent: q[1], selected: (o.textura || "") === q[0] })); selT.addEventListener("change", () => { o.textura = selT.value; if (o.textura) o.macizo = true; construye(c); situa(c); pide(3); });
      const fg = fila(esTecho(c) ? "Techo" : "Forma"); if (esTecho(c)) { for (const [k, tx] of TECHOS) fg.append(bt(tx, () => { ponTecho(c, k); pintaPanel(); }, tipoTecho(o) === k)); fg.append(bt("Ajustar a las paredes", () => { ajustaTecho(c); pintaPanel(); })); } else for (const [k, tx] of FIGURAS) fg.append(bt(tx, () => { o.figura = k; construye(c); situa(c); pintaPanel(); }, (o.figura || "caja") === k));
      panelEd.append(fg, fila("Color", col, bt("Macizo", () => { o.macizo = !o.macizo; construye(c); situa(c); pintaPanel(); }, !!o.macizo)), fila("Textura", selT),
        fila("Del suelo", ...deslizador(0, 600, 5, Math.round(c.y * 100), (x) => { c.y = x / 100; situa(c); }, (x) => x + " cm")),
        fila("Girar", ...deslizador(0, 360, 1, grados360(c.giro), (x) => { giraUna(c, x * Math.PI / 180 - c.giro); pintaPlano(); }, (x) => x + "°")), fila("", bt("Quitar", () => quita(c))));
      if (o.figura === "cuna" && !esTecho(c)) { const pd = o.alto / o.fondo, ad = ESCOCHE ? admiteCoche() : 0;      // la rampa: su pendiente y la que admite el coche del visor
        panelEd.append(el("p", { className: "info", textContent: "Rampa del " + Math.round(pd * 100) + " % (" + num(Math.atan(pd) * 180 / Math.PI, 1) + "°). " + (ad ? "Este coche sube hasta un " + Math.round(ad * 100) + " % sin rozar por abajo (aproximado)" + (pd > ad ? ": con esta roza. Hazla más larga o más baja." : ": con esta no roza.") : "") })); }
      else if (c.def.id === "suelo_pieza" && !esPintura(c) && yDe(c) + o.alto > 0.05) panelEd.append(el("p", { className: "info", textContent: "Suelo elevado a " + Math.round((c.y + o.alto) * 100) + " cm: lo que pongas encima (plazas, líneas, personas, coches) se apoya en él. El coche sube un escalón de hasta " + Math.round(PASO_MAX * 100) + " cm; para más, ponle una rampa." }));
    }
    panelEd.append(el("p", { className: "info", textContent: MOVIL ? "Más rápido: mantén el dedo en el suelo (o toca «+») y sale la ruleta para añadir ahí mismo." : "Más rápido: clic derecho en la escena y sale la ruleta para añadir ahí mismo (sobre una pieza: duplicar, girar, borrar…). Arrastrar con el derecho sigue desplazando." }));
    panelEd.append(cajaMapa());
    if (puedeManiobrar) { pintaBotonesMan(); panelEd.append(el("h3", { textContent: "Sitios ya montados" }), cajaMontados); }
    if (cosas.some((o) => CONSTRUIDO.includes(o.def.id) && !o.fija)) panelEd.append(fila("", bt("Quitar lo construido", () => { for (const o of cosas.filter((o) => CONSTRUIDO.includes(o.def.id) && !o.fija)) quita(o); })));
    for (const b of panelEd.querySelectorAll("button")) if (/^Quitar/.test(b.textContent)) b.classList.add("quita");
    pintaPlano(); panelEd.scrollTop = y0;
  }
  function abreEd(si) { panelEd.hidden = !si; botonEd.setAttribute("aria-pressed", String(si)); if (si) { conPlano = true; cuadriculaPrimeraVez(); } else dibuja = null; pintaEd(); pintaPanel(); pide(); }
  const botonEd = Object.assign(document.createElement("button"), { type: "button", id: "refEdicion", textContent: "Edición" }); botonEd.setAttribute("aria-pressed", "false"); botonEd.addEventListener("click", () => abreEd(panelEd.hidden));
  function pintaPanel() {
    quitaPrevia();
    pintaEd(); if (panel.hidden) return; sincGiro(); vivoGiro = null;
    const y0 = panel.scrollTop; panel.textContent = "";
    panel.append(el("div", { className: "cab" }, el("h2", { textContent: "Referencias de tamaño" }), triangulo(panel), Object.assign(bt("✕", () => abre(false)), { className: "cierra", ariaLabel: "Cerrar" })));
    pintaTira();
    const lista = el("div", { className: "lista" });
    for (const d of CATALOGO.filter((d) => (JUNTA[d.cat] || d.cat) === cat).sort((a, b) => (b.real ? 2 : b.esCoche ? 1 : 0) - (a.real ? 2 : a.esCoche ? 1 : 0))) { const b = bt("", () => {}), mini = miniatura(d); b.title = d.nota || ""; deCatalogo(b, d, mini); if (mini) { b.className = "conMini"; b.append(el("img", { src: mini, alt: "" })); } b.append(el("span", { textContent: d.nombre }), el("small", { textContent: d.medida })); lista.append(b); }
    panel.append(lista);
    if (cosas.length) {
      panel.append(el("h3", { textContent: "En escena" }));
      const ojo = (oculta, hace) => Object.assign(bt("", hace), { className: "mini", title: oculta ? "Está oculto: tocar para verlo" : "Se ve: tocar para ocultarlo", innerHTML: oculta ? OJO_NO : OJO_SI });
      const fila = (c) => { const ch = el("input", { type: "checkbox", checked: sel.includes(c), title: "Añadir a la selección (con el botón pulsado se marcan varias de una pasada)" }); ch.dataset.n = c.n;
        ch.addEventListener("change", () => { if (performance.now() - ultPasada < 600) { ch.checked = sel.includes(c); return; } anclaSel = c; elige(c, true); });
        ch.addEventListener("pointerdown", (e) => { anclaSel = c; empiezaPasada(e, "sel", !sel.includes(c), c); });
        const fl = el("div", { className: "fila" + (c.gid ? " dentro" : "") }); if (colorDe(c)) fl.style.boxShadow = "inset 3px 0 0 " + colorDe(c);
        fl.append(ch, nomB(c.def.nombre + (cosas.filter((o) => o.def === c.def).length > 1 ? " " + c.n : ""), (e) => clicFila(c, e), sel.includes(c)),
          Object.assign(ojo(c.oculta, () => { if (performance.now() - ultPasada < 600) return; c.oculta = !c.oculta; situa(c); pintaPanel(); }), { onpointerdown: (e) => empiezaPasada(e, "ver", !c.oculta, c) }),
          Object.assign(bt("", () => { if (performance.now() - ultPasada < 600) return; c.fija = !c.fija; pintaPanel(); }, !!c.fija), { className: "mini", innerHTML: c.fija ? CANDADO_SI : CANDADO_NO, title: c.fija ? "Bloqueada: no se mueve ni se coge al tocarla (se elige desde esta lista). Tocar para soltarla" : "Bloquearla donde está", onpointerdown: (e) => empiezaPasada(e, "fija", !c.fija, c) }),
          Object.assign(bt("✕", () => { if (!c.fija) quita(c); }), { className: "mini", title: c.fija ? "Bloqueada: suéltala antes de quitarla" : "Quitar", disabled: !!c.fija })); return fl; };
      const nomB = (texto, hace, pulsado) => { const b = bt("", hace, pulsado); b.className = "nom"; b.append(el("span", { textContent: texto })); return b; };
      const hechos = new Set();
      for (const c of cosas) {
        if (c.deEscena) continue;
        if (!c.gid) { panel.append(fila(c)); continue; }
        if (hechos.has(c.gid)) continue; hechos.add(c.gid); const ms = cosas.filter((o) => o.gid === c.gid), todas = ms.every((o) => o.oculta);
        const plegado = plegados.has(c.gid), gid = c.gid, cab = el("div", { className: "fila cabG" }, Object.assign(bt(plegado ? "▸" : "▾", () => { if (plegado) plegados.delete(gid); else plegados.add(gid); pintaPanel(); }), { className: "mini", title: plegado ? "Desplegar el grupo" : "Plegar el grupo" }));
        if (renombrando === gid) { const inp = el("input", { type: "text", value: c.gnom, maxLength: 30, className: "nomG" }), pone = () => { const n = inp.value.trim(); if (n) for (const o of ms) o.gnom = n; renombrando = 0; pintaPanel(); };
          inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") pone(); else if (e.key === "Escape") { renombrando = 0; pintaPanel(); } }); inp.addEventListener("blur", () => { if (renombrando === gid) pone(); }); cab.append(inp); setTimeout(() => { inp.focus(); inp.select(); }, 0); }
        else cab.append(nomB(c.gnom + " · " + ms.length, () => elige(ms[0]), sel.length === ms.length && ms.every((o) => sel.includes(o))), Object.assign(bt("✎", () => { renombrando = gid; pintaPanel(); }), { className: "mini", title: "Cambiar el nombre del grupo" }));
        { const col = el("input", { type: "color", value: c.gcolor || PALETA[0], title: "Color del grupo", className: "colG" }); col.addEventListener("input", () => { for (const o of ms) o.gcolor = col.value; pintaPlano(); pide(); }); col.addEventListener("change", () => pintaPanel()); cab.append(col); cab.style.boxShadow = "inset 3px 0 0 " + (c.gcolor || PALETA[0]); }
        cab.append(ojo(todas, () => { for (const o of ms) { o.oculta = !todas; situa(o); } pintaPanel(); }), Object.assign(bt("⛓", () => { for (const o of ms) { o.gid = 0; } pintaPanel(); }), { className: "mini", title: "Deshacer el grupo" }));
        panel.append(cab);
        if (!plegado) for (const o of ms) panel.append(fila(o));
      }
      // Sin botones de elegir todo, soltar o quitar todo: se elige como en el explorador de archivos (clic, Ctrl+clic, Mayús+clic), se suelta tocando un hueco y se quita con Suprimir.
      if (preguntaFijas && cosas.length) panel.append(el("div", { className: "grupo" }, el("span", { textContent: "¿Borrar también lo bloqueado?" }), Object.assign(bt("Sí", () => { preguntaFijas = false; while (cosas.length) quita(cosas[0]); }), { className: "quita" }), bt("No", () => { preguntaFijas = false; pintaPanel(); })));
    }
    if (sel.length > 1) {                                           // varias elegidas: los mismos mandos, para todas a la vez
      const paso = OBJ.largo > 2.5 ? 0.1 : 0.05, unGrupo = sel[0].gid && sel.every((o) => o.gid === sel[0].gid) && cosas.filter((o) => o.gid === sel[0].gid).length === sel.length, ocultas = sel.every((o) => o.oculta), tras = sel.every((o) => o.rayosX);
      panel.append(el("h3", { textContent: (unGrupo ? sel[0].gnom : "Selección") + " · " + sel.length + " cosas" }));
      panel.append(el("div", { className: "grupo" }, unGrupo ? bt("Deshacer grupo", () => { for (const o of sel) o.gid = 0; pintaPanel(); }) : bt("Hacer grupo", () => { agrupa(sel); pintaPanel(); }),
        Object.assign(bt("", () => { for (const o of sel) { o.oculta = !ocultas; situa(o); } pintaPanel(); }), { className: "mini", innerHTML: ocultas ? OJO_NO : OJO_SI, title: "Ver u ocultar" }),
        bt("Ver a través", () => { for (const o of sel) if (!o.def.esCoche) { o.rayosX = !tras; estilo(o); } pintaPanel(); }, tras), bt(sel.every((o) => o.fija) ? "Soltar" : "Bloquear", () => { const f2 = !sel.every((o) => o.fija); for (const o of sel) o.fija = f2; pintaPanel(); }, sel.every((o) => o.fija)), bt("Quitar", () => { for (const o of [...sel]) if (!o.fija) quita(o); })));
      panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Mover" }), bt("←", () => flecha(-1, 0, paso)), bt("→", () => flecha(1, 0, paso)), bt("↑", () => flecha(0, 1, paso)), bt("↓", () => flecha(0, -1, paso)), botonVista()));
      { const [r, o] = deslizador(0, 360, 1, grados360(giroSel), (x) => giraSel(x * Math.PI / 180 - giroSel), (x) => x + "°"); vivoGiro = { r, o, lee: () => grados360(giroSel) }; panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Girar" }), r, o)); }
      { const pv = el("div", { className: "grupo" }, el("span", { textContent: "Giran" })); for (const [k, tx] of [["grupo", "Juntas"], ["cada", "Cada una"], ["visor", ESCOCHE ? "Sobre el coche" : "Sobre el objeto"]]) pv.append(bt(tx, () => { pivoteSel = k; firmaSel = null; pintaPanel(); pide(); }, pivoteSel === k)); panel.append(pv);
        if (pivoteSel === "cada") { const p2 = el("div", { className: "grupo" }, el("span", { textContent: "Cada una sobre" })); for (const [k, tx] of PIVOTES) p2.append(bt(tx, () => { for (const o of sel) o.pivote = k; pintaPanel(); }, sel.every((o) => (o.pivote || "centro") === k))); panel.append(p2); } }
      const y0s = Math.min(...sel.map((o) => o.y)); let yAnt = y0s;
      panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Del suelo" }), ...deslizador(0, 250, 1, Math.round(y0s * 100), (x) => { const d = x / 100 - yAnt; yAnt = x / 100; for (const o of sel) { if (o.fija) continue; o.y = Math.max(0, o.y + d); situa(o); } }, (x) => x + " cm")));
    }
    const c = sel.length > 1 ? null : elegida;
    if (c && c.fija) { panel.append(el("h3", { textContent: c.def.nombre + " · " + medidaDe(c) }), el("div", { className: "grupo" }, bt("Bloqueada · soltar", () => { c.fija = false; pintaPanel(); }, true))); }
    else if (c) {
      panel.append(el("h3", { textContent: c.def.nombre + " · " + medidaDe(c) })); if (c.def.real && c.def.nota) panel.append(el("small", { textContent: "Modelo 3D: " + c.def.nota, className: "credito" }));
      if (c.def.contenedor) { const d = c.opt.dentro, pu = c.opt.puerta, an = (OBJ.ficha && OBJ.ficha.anchoEspejos) || OBJ.ancho, cabe = OBJ.largo <= d[0] && an <= pu[0] && OBJ.alto <= pu[1], cm = (x) => Math.round(x * 100) + " cm";
        panel.append(el("div", { className: "grupo" }, bt("Poner alrededor del " + (ESCOCHE ? "coche" : "objeto"), () => { c.x = pose.x; c.z = pose.z; c.giro = pose.g; c.y = 0; situa(c); pintaPanel(); })),
          el("p", { className: "nota", textContent: "Por dentro " + num(d[0]) + " × " + num(d[1]) + " × " + num(d[2]) + " m; puerta de " + num(pu[0]) + " × " + num(pu[1]) + " m. " + (cabe ? "Cabe: sobran " + cm(d[0] - OBJ.largo) + " de largo, " + cm(pu[0] - an) + " de ancho en la puerta" + (ESCOCHE ? " (con retrovisores)" : "") + " y " + cm(pu[1] - OBJ.alto) + " de alto." : "No cabe: " + [OBJ.largo > d[0] ? "faltan " + cm(OBJ.largo - d[0]) + " de largo" : "", an > pu[0] ? "faltan " + cm(an - pu[0]) + " de ancho" : "", OBJ.alto > pu[1] ? "faltan " + cm(OBJ.alto - pu[1]) + " de alto" : ""].filter(Boolean).join(", ") + ".") })); }
      if (c.def.ajustable) panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Estatura" }), ...deslizador(50, 300, 1, Math.round(c.opt.alto * 100), (x) => { c.opt.alto = x / 100; construye(c); etiquetaDe(c); }, (x) => x + " cm")));
      if (c.def.aMedida) {
        const bulto = c.def.forma === "mueble", o = c.opt;
        if (bulto) { const fg = el("div", { className: "grupo" }, el("span", { textContent: esTecho(c) ? "Techo" : "Forma" })); if (esTecho(c)) { for (const [k, tx] of TECHOS) fg.append(bt(tx, () => { ponTecho(c, k); pintaPanel(); }, tipoTecho(o) === k)); fg.append(bt("Ajustar a las paredes", () => { ajustaTecho(c); pintaPanel(); })); } else for (const [k, tx] of FIGURAS) fg.append(bt(tx, () => { o.figura = k; construye(c); pintaPanel(); }, (o.figura || "caja") === k)); panel.append(fg); }
        for (const [k, tx] of [["ancho", "Ancho"], ["fondo", "Fondo"], ["alto", "Alto"]]) { const cm = Math.round(o[k] * 100), tope = Math.min(3000, Math.max(200, Math.ceil(cm * 2 / 100) * 100));
          const [r, sal] = deslizador(1, tope, 1, cm, (x) => { o[k] = Math.min(30, Math.max(0.01, x / 100)); construye(c); situa(c); etiquetaDe(c); }, (x) => x + " cm", 3000); r.addEventListener("change", () => pintaPanel()); sal.addEventListener("focusout", () => setTimeout(pintaPanel, 0));
          panel.append(el("div", { className: "grupo" }, el("span", { textContent: tx }), r, sal)); }
        if (bulto) { const col = el("input", { type: "color", value: o.color || "#ffb224" }); col.addEventListener("input", () => { o.color = col.value; construye(c); });
          panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Color" }), col, bt("Macizo", () => { o.macizo = !o.macizo; construye(c); pintaPanel(); }, !!o.macizo))); }
        const vol = o.ancho * o.fondo * o.alto * ({ cuna: 0.5, tejado: 0.5, cilindro: Math.PI / 4, bola: Math.PI / 6 }[o.figura] || 1);
        panel.append(el("p", { className: "nota", textContent: "ancho × fondo × alto · " + (vol >= 1 ? num(vol, 2) + " m³" : num(vol * 1000, 0) + " litros") + (o.figura === "cuna" ? " · pendiente " + Math.round(o.alto / o.fondo * 100) + " % (" + num(Math.atan(o.alto / o.fondo) * 180 / Math.PI, 1) + "°)" + (ESCOCHE && admiteCoche() && !esTecho(c) ? " · este coche sube hasta un " + Math.round(admiteCoche() * 100) + " % sin rozar (aprox.)" + (o.alto / o.fondo > admiteCoche() ? ": con esta roza" : "") : "") : "") }));
      }
      let dl = null; const pleg = (clave, titulo) => { const d = el("details", { className: "pleg" }, el("summary", { textContent: titulo })); d.open = abiertos[clave]; d.addEventListener("toggle", () => { abiertos[clave] = d.open; }); panel.append(d); return d; };
      if (!c.def.suelo) { dl = pleg("llevar", "Llevar a"); const g = el("div", { className: "grupo" }); for (const [k, t] of SITIOS) if ((!(c.def.esCoche || c.def.vehiculo) || ["lado", "otro", "delante", "detras"].includes(k)) && (k !== "maletero" || (MAL && !["persona", "perro"].includes(c.def.forma)))) g.append(bt(t, () => lleva(c, k))); if (c.def.esCoche) g.append(bt("Superponer", () => lleva(c, "encima"))); dl.append(g);
        if ((c.def.esCoche || c.def.vehiculo) && !c.def.contenedor) pleg("alinear", "Alinear con el " + (ESCOCHE ? "coche" : "objeto")).append(dibujoAlinear(c)); }
      if (c.def.esCoche) {
        if (c.def.cocheMedida) { const o = c.opt, P0 = c.def.opt.perfil, H0 = c.def.opt.alto;
          for (const [k, tx, mn, mx] of [["largo", "Largo", 250, 700], ["ancho", "Ancho", 140, 260], ["alto", "Alto", 110, 300], ["batalla", "Batalla", 160, 450]]) { const [r, sal] = deslizador(mn, mx, 1, Math.round(o[k] * 100), (x) => {
            o[k] = x / 100; o.batalla = Math.min(o.batalla, o.largo - 0.9); o.viaDel = o.viaTras = o.ancho - 0.26; o.volDel = (o.largo - o.batalla) * 0.46; o.perfil = Object.fromEntries(Object.entries(P0).map(([n, p]) => [n, [p[0], p[1] * o.alto / H0]]));
            construye(c); situa(c); etiquetaDe(c); }, (x) => x + " cm"); r.addEventListener("change", () => pintaPanel()); panel.append(el("div", { className: "grupo" }, el("span", { textContent: tx }), r, sal)); } }
        const s = el("div", { className: "grupo" }, el("span", { textContent: "Verlo" })); for (const [k, t] of [["solido", "Sólido"], ["cristal", "Transparente"], ["lineas", "Líneas"]]) s.append(bt(t, () => { c.estilo = k; estilo(c); pintaPanel(); }, c.estilo === k));
        if (c.grupo.userData.repuesto) s.append(bt("Rueda de repuesto", () => { c.verRepuesto = !c.verRepuesto; estilo(c); pintaPanel(); }, !!c.verRepuesto)); panel.append(s);
        const o = c.opt, dif = (a, b, mas, menos) => { const d = Math.round((a - b) * 100); return d === 0 ? "igual de " + mas.split(" ")[1] : Math.abs(d) + " cm " + (d > 0 ? mas : menos); };
        panel.append(el("p", { className: "nota", textContent: "Batalla " + num(o.batalla) + " m" + (o.maletero ? " · maletero " + o.maletero + " litros" : "") + (o.neumatico ? " · " + o.neumatico : "") + (o.anchoEspejos ? " · con retrovisores " + num(o.anchoEspejos) + " m" : "") + "." }));
        if (ESCOCHE) panel.append(el("p", { className: "nota", textContent: "Frente al " + OBJ.nombre.split(" (")[0] + ": " + dif(o.largo, OBJ.largo, "más largo", "más corto") + ", " + dif(o.ancho, OBJ.ancho, "más ancho", "más estrecho") + " y " + dif(o.alto, OBJ.alto, "más alto", "más bajo") + "." }));
      } else if (dl) dl.append(el("div", { className: "grupo" }, c.def.forma === "persona" ? bt("Sentar", () => { c.opt.sentada = !c.opt.sentada; construye(c); pintaPanel(); }, !!c.opt.sentada) : null, c.def.vehiculo || c.def.esCoche ? null : bt("Tumbar", () => { c.tumbada = !c.tumbada; construye(c); pintaPanel(); }, !!c.tumbada), bt("Ver a través", () => { c.rayosX = !c.rayosX; estilo(c); pintaPanel(); }, c.rayosX)));
      const paso = OBJ.largo > 2.5 ? 0.1 : 0.05, dm = pleg("mover", "Mover y girar");
      dm.append(el("div", { className: "grupo" }, el("span", { textContent: "Mover" }), bt("←", () => flecha(-1, 0, paso)), bt("→", () => flecha(1, 0, paso)), bt("↑", () => flecha(0, 1, paso)), bt("↓", () => flecha(0, -1, paso)), botonVista()));
      { const [r, o] = deslizador(0, 360, 1, grados360(c.giro), (x) => giraUna(c, x * Math.PI / 180 - c.giro), (x) => x + "°"); vivoGiro = { r, o, lee: () => grados360(c.giro) };
        dm.append(el("div", { className: "grupo" }, el("span", { textContent: "Girar" }), r, o, bt("⟲", () => giraUna(c, Math.PI / 12)), bt("⟳", () => giraUna(c, -Math.PI / 12)))); }
      { const pv = el("div", { className: "grupo" }, el("span", { textContent: "Gira sobre" })); for (const [k, tx] of PIVOTES) pv.append(bt(tx, () => { c.pivote = k; pintaPanel(); }, (c.pivote || "centro") === k)); dm.append(pv); }
      if (!c.def.suelo && !c.def.esCoche && !c.def.vehiculo) dm.append(el("div", { className: "grupo" }, el("span", { textContent: "Del suelo" }), ...deslizador(0, 250, 1, Math.round(c.y * 100), (x) => { c.y = x / 100; situa(c); }, (x) => x + " cm")));
      if (!c.gid) { const col = el("input", { type: "color", value: c.marca || "#ffb224", title: "Color de su marca" }); col.addEventListener("input", () => { c.marca = col.value; pintaPlano(); pide(); }); col.addEventListener("change", () => pintaPanel());
        panel.append(el("div", { className: "grupo" }, el("span", { textContent: "Marca" }), col, c.marca ? bt("sin marca", () => { c.marca = null; pintaPanel(); pide(); }) : null)); }
    }
    pintaPlano();
    // Los nombres que no caben van pasando, todos a la vez: los cortos esperan a que acabe el más largo y vuelven a empezar juntos.
    { const noms = [...panel.querySelectorAll(".nom > span")], sobra = noms.map((s) => s.offsetWidth - (s.parentElement.clientWidth - 18)), mx = Math.max(0, ...sobra);
      if (mx > 2) noms.forEach((s, i) => { if (sobra[i] <= 2) return; const fin = "translateX(" + (-sobra[i]) + "px)";
        const a = s.animate([{ transform: "translateX(0)", offset: 0 }, { transform: "translateX(0)", offset: 0.2 }, { transform: fin, offset: 0.2 + 0.58 * sobra[i] / mx }, { transform: fin, offset: 1 }], { duration: 3200 + mx * 30, iterations: Infinity }); a.startTime = 0; }); }
    for (const b of panel.querySelectorAll("button")) if (/^Quitar/.test(b.title) || /^Quitar/.test(b.textContent)) b.classList.add("quita");      // lo que quita, en rojo
    panel.scrollTop = y0;
  }
  function medidaDe(c) {
    if (c.def.cocheMedida) return num(c.opt.largo) + " × " + num(c.opt.ancho) + " × " + num(c.opt.alto) + " m";
    const o = c.opt; if (c.def.forma === "persona") return num(o.alto) + " m"; if (c.def.forma === "cinta") return num(o.ancho, 2) + " m";
    if (c.def.esCoche) return num(o.largo) + " × " + num(o.ancho) + " × " + num(o.alto) + " m";
    if (c.def.aMedida) return cm(o.ancho).replace(" cm", "") + " × " + cm(o.fondo).replace(" cm", "") + " × " + cm(o.alto);
    return c.def.medida;
  }
  function etiquetaDe(c) { c.etq.textContent = c.def.forma === "cinta" ? "" : c.def.nombre + " · " + medidaDe(c); }      // la cinta ya lleva su cifra pintada

  // ---------- Plano: segunda manera de colocar ----------
  let planoEsc = 40, planoC = [0, 0], planoZoom = 1, planoDes = [0, 0];      // planoDes: cuánto se ha corrido el plano a mano, en metros              // planoZoom: menos de 1 aleja (se ve más suelo alrededor)
  // La pared elegida enseña en el plano sus dos extremos: se coge uno y el otro se queda quieto (cambia el largo y el giro)
  const paredElegida = () => { const c = elegida; return c && sel.length === 1 && (c.def.id === "pared" || c.def.id === "bordillo") && !c.fija && !c.oculta ? c : null; };
  const puntas = (w) => { const h = w.opt.ancho / 2, cg = Math.cos(w.giro), sg = Math.sin(w.giro); return [[w.x + h * cg, w.z - h * sg], [w.x - h * cg, w.z + h * sg]]; };
  // El plano sigue a la bola: con la vista de lado (de frente, por detrás, derecha o izquierda) enseña el alzado, con las líneas del color de esa cara.
  // Con «Sigue» quitado se queda siempre desde arriba. En el alzado solo se mira y se elige; mover y dibujar se hace desde arriba.
  let planoSigue = true, alzP = null, geoAlzP = null, alzClave = ""; try { planoSigue = localStorage.getItem("visor3d-plano-sigue") !== "0"; } catch (err) { /* sin memoria */ }
  const CARAS_ALZ = () => { const FR = (v.frente ?? (window.__visor && window.__visor.MODELO && window.__visor.MODELO.frente) ?? 90) * Math.PI / 180, x = Math.sin(FR), z = Math.cos(FR); return [["de frente", x, z, "#ffb224"], ["trasero", -x, -z, "#b48cff"], ["derecho", -z, x, "#ff6b6b"], ["izquierdo", z, -x, "#3fd6d0"]]; };
  function vistaAlzP() {
    if (!planoSigue || !conPlano || dibuja || (arrPlano && !alzP)) return null; const d = camara.position.clone().sub(mandos.target), r = d.length() || 1, az = Math.atan2(d.x, d.z), pol = Math.acos(Math.max(-1, Math.min(1, d.y / r)));
    if (Math.abs(pol - Math.PI / 2) > 0.14) return null; const q = Math.round(az / (Math.PI / 2)); if (Math.abs(az - q * Math.PI / 2) > 0.16) return null;
    const a = q * Math.PI / 2, cara = CARAS_ALZ().map((c) => [c, c[1] * Math.sin(az) + c[2] * Math.cos(az)]).sort((p, q2) => q2[1] - p[1])[0][0]; return { co: Math.round(Math.cos(a)), si: Math.round(Math.sin(a)), nombre: cara[0], tinte: cara[3] };
  }
  const claveAlz = () => { const a = vistaAlzP(); return a ? a.nombre : ""; };
  function pintaAlzadoP() {
    alzP = vistaAlzP(); if (!alzP) { geoAlzP = null; cajaPlano.style.borderColor = ""; return false; }
    const g = lienzoPlano.getContext("2d"), W = lienzoPlano.width, H = lienzoPlano.height, A = alzP, tinte = A.tinte; g.clearRect(0, 0, W, H); cajaPlano.style.borderColor = tinte;
    const cajaDe = (c) => { const co = Math.cos(c.giro), si = Math.sin(c.giro), b = c.caja; let a = 1e9, z = -1e9;
      for (const [lx, lw] of [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z]]) { const u = (c.x + lx * co + lw * si) * A.co - (c.z - lx * si + lw * co) * A.si; a = Math.min(a, u); z = Math.max(z, u); }
      const y0 = yDe(c) + Math.min(0, b.min.y); return { u0: a, u1: z, y0, y1: Math.max(y0 + 0.02, yDe(c) + b.max.y), d: c.x * A.si + c.z * A.co, cae: si * A.co - co * A.si }; };
    const altoO = OBJ.alto || 1.45, dO = Math.hypot(OBJ.largo, OBJ.ancho) / 2, uO = pose.x * A.co - pose.z * A.si, yO = pose.y || 0; let u0 = uO - dO, u1 = uO + dO, alto = Math.max(3, yO + altoO + 0.5);
    const cajas = cosas.filter((c) => !c.oculta && !c.previa && !c.def.suelo && !esPintura(c)).map((c) => [c, cajaDe(c)]); for (const [, b] of cajas) { u0 = Math.min(u0, b.u0); u1 = Math.max(u1, b.u1); alto = Math.max(alto, b.y1 + 0.5); }
    const quieto = arrAlz && geoAlzP, suelo = H - 46, e2 = quieto ? geoAlzP.e2 : Math.min((W - 90) / (u1 - u0 + 1), (suelo - 50) / alto), cu = quieto ? geoAlzP.cu : (u0 + u1) / 2, U = (u) => W / 2 + (u - cu) * e2, Vy = (y) => suelo - y * e2; geoAlzP = { U, Vy, cajas, e2, cu };      // mientras se arrastra no se reencuadra
    g.save(); g.strokeStyle = tinte; g.fillStyle = tinte; g.globalAlpha = 0.95; g.lineWidth = 3; g.beginPath(); g.moveTo(0, suelo); g.lineTo(W, suelo); g.stroke();
    g.font = "600 17px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.globalAlpha = 0.5; g.lineWidth = 1.5; g.beginPath(); for (let y = 1; y < 60 && e2 > 0 && Vy(y) > 40; y++) { g.moveTo(0, Vy(y)); g.lineTo(W, Vy(y)); g.fillText(y + " m", 8, Vy(y) - 5); } g.stroke(); g.globalAlpha = 1;
    { const co = Math.cos(pose.g), si = Math.sin(pose.g), wO = (Math.abs(co * A.co + si * A.si) * OBJ.largo + Math.abs(si * A.co - co * A.si) * OBJ.ancho) * e2;      // el objeto escaneado
      g.fillStyle = "rgba(233,238,242,0.16)"; g.strokeStyle = "#e9eef2"; g.lineWidth = 2.5; g.beginPath(); g.roundRect(U(uO) - wO / 2, Vy(yO + altoO), wO, altoO * e2 - 2, Math.min(16, wO / 4)); g.fill(); g.stroke(); }
    for (const [c, b] of cajas.slice().sort((p, q) => p[1].d - q[1].d)) {
      const es = sel.includes(c), col = "#7f9fc4", X0 = U(b.u0), X1 = U(b.u1), Y0 = Vy(b.y0), Y1 = Vy(b.y1), fig = c.opt.figura; g.beginPath();
      if (fig === "cuna" && Math.abs(b.cae) > 0.5) { g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.lineTo(b.cae > 0 ? X1 : X0, Y1); g.closePath(); }
      else if (fig === "tejado" && Math.abs(b.cae) > 0.5) { g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.lineTo((X0 + X1) / 2, Y1); g.closePath(); }
      else g.rect(X0, Y1, Math.max(X1 - X0, 4), Math.max(Y0 - Y1, 4));
      g.fillStyle = col; g.globalAlpha = 0.33; g.fill(); g.globalAlpha = 1; g.strokeStyle = es ? "#ffffff" : col; g.lineWidth = es ? 4 : 2; g.stroke();
      if (es && sel.length === 1 && estiraAlz(c)) { g.fillStyle = "#ffb224"; g.beginPath(); g.roundRect((X0 + X1) / 2 - 26, Y1 - 6, 52, 12, 6); g.fill(); }      // la barra de la altura
    }
    const c1 = sel.length === 1 ? sel[0] : null, b1 = c1 && cajas.find((q) => q[0] === c1), m = (x) => x >= 1 ? num(x, 2) + " m" : Math.round(x * 100) + " cm";
    const tx = "Alzado " + A.nombre + (b1 ? " · " + c1.def.nombre + " · alto " + m(b1[1].y1 - b1[1].y0) + (b1[1].y0 > 0.005 ? " · a " + m(b1[1].y0) + " del suelo" : "") + (estiraAlz(c1) ? " · la barra naranja estira la altura" : "") : " · clic para elegir, arrastrar para mover");
    g.font = "700 22px system-ui, sans-serif"; { const an = g.measureText(tx).width; if (an > W - 24) g.font = "700 " + Math.max(13, Math.floor(22 * (W - 24) / an)) + "px system-ui, sans-serif"; }      // que el rótulo quepa entero
    g.textAlign = "left"; g.textBaseline = "top"; g.lineWidth = 5; g.strokeStyle = "rgba(20,23,26,0.9)"; g.strokeText(tx, 12, 12); g.fillStyle = tinte; g.fillText(tx, 12, 12); g.restore();
    return true;
  }
  // En el alzado: un clic elige; arrastrar de lado mueve a lo largo; arrastrar hacia arriba sube del suelo (lo que es a medida); la barra naranja estira la altura.
  let arrAlz = null;
  const estiraAlz = (c) => !c.fija && (c.def.aMedida || ["pared", "bordillo", "columna", "rampa", "suelo_pieza"].includes(c.def.id)) && typeof c.opt.ancho === "number" && typeof c.opt.alto === "number";
  const enAlz = (e) => { const r = lienzoPlano.getBoundingClientRect(), k = lienzoPlano.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  function tocaAlzadoP(e) {
    const G = geoAlzP; if (!G) return; const [u, w] = enAlz(e), mg = 10, c1 = sel.length === 1 ? sel[0] : null; let mejor = null, am = 1e12;
    const coge = () => { try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } };
    if (c1 && estiraAlz(c1)) { const b = (G.cajas.find((q) => q[0] === c1) || [])[1]; if (b && Math.abs(u - (G.U(b.u0) + G.U(b.u1)) / 2) < 42 && Math.abs(w - G.Vy(b.y1)) < 22) { arrAlz = { tipo: "alto", c: c1, h0: c1.opt.alto, w0: w }; coge(); return; } }
    for (const [c, b] of G.cajas) { const X0 = G.U(b.u0) - mg, X1 = G.U(b.u1) + mg, Y1 = G.Vy(b.y1) - mg, Y0 = G.Vy(b.y0) + mg; if (u < X0 || u > X1 || w < Y1 || w > Y0) continue; const a = (X1 - X0) * (Y0 - Y1); if (a < am) { am = a; mejor = c; } }
    elige(mejor, e.shiftKey || e.ctrlKey); pintaPlano(); if (!mejor || mejor.fija || e.shiftKey || e.ctrlKey) return;
    arrAlz = { tipo: "mueve", c: mejor, u0: u, w0: w, x0: mejor.x, z0: mejor.z, y0: mejor.y, eje: "" }; coge();
  }
  function mueveAlzadoP(e) {
    const a = arrAlz, G = geoAlzP, A = alzP; if (!a || !G || !A) return; const [u, w] = enAlz(e), c = a.c, r5 = (x) => e.altKey || !iman ? Math.round(x * 100) / 100 : Math.round(x * 20) / 20;
    if (a.tipo === "alto") { const h = Math.max(0.05, Math.min(12, r5(a.h0 + (a.w0 - w) / G.e2))); if (h !== c.opt.alto) { c.opt.alto = h; construye(c); situa(c); etiquetaDe(c); } pintaPlano(); pide(); return; }
    if (!a.eje) { if (Math.hypot(u - a.u0, w - a.w0) < 8) return; a.eje = Math.abs(u - a.u0) >= Math.abs(w - a.w0) || !c.def.aMedida ? "u" : "y"; }      // se queda con la primera dirección: de lado o hacia arriba
    if (a.eje === "u") { const du = r5((u - a.u0) / G.e2); c.x = a.x0 + du * A.co; c.z = a.z0 - du * A.si; } else c.y = Math.max(0, r5(a.y0 + (a.w0 - w) / G.e2));
    situa(c); pintaPlano(); pide();
  }
  function pintaPlano() {
    if (pintaAlzadoP()) return;
    pintaPlano0();
    if (conPlano && anguloPlano && performance.now() - anguloPlano.t < 2600) {      // el ángulo de la pared que se está girando sobre su unión, también en el plano
      const q = anguloPlano, g = lienzoPlano.getContext("2d"), X = lienzoPlano.width / 2 + (q.x - planoC[0]) * planoEsc, Y = lienzoPlano.height / 2 + (q.z - planoC[1]) * planoEsc, R = 44, am = q.a2 + q.dif / 2;
      g.save(); g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, q.a2, q.a2 + q.dif, q.dif < 0); g.closePath(); g.fillStyle = "rgba(255,178,36,0.25)"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#ffb224"; g.stroke();
      g.font = "700 22px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 5; g.strokeStyle = "rgba(20,23,26,0.9)"; const tx = q.gr + "°", TX = X + (R + 26) * Math.cos(am), TY = Y + (R + 26) * Math.sin(am); g.strokeText(tx, TX, TY); g.fillStyle = "#ffb224"; g.fillText(tx, TX, TY); g.restore();
    }
    const w = paredElegida(); if (!w || !conPlano) return;
    const g = lienzoPlano.getContext("2d"), W = lienzoPlano.width, Hh = lienzoPlano.height, px = (x) => W / 2 + (x - planoC[0]) * planoEsc, pz = (z) => Hh / 2 + (z - planoC[1]) * planoEsc, ex = puntas(w);
    g.save(); for (const p of ex) { g.beginPath(); g.arc(px(p[0]), pz(p[1]), 8, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#ffb224"; g.stroke(); }
    g.font = "600 20px system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(20, 23, 26, 0.9)"; const tx = num(w.opt.ancho, 2) + " m", mx = (px(ex[0][0]) + px(ex[1][0])) / 2, mz = (pz(ex[0][1]) + pz(ex[1][1])) / 2 - 14; g.strokeText(tx, mx, mz); g.fillStyle = "#ffffff"; g.fillText(tx, mx, mz); g.restore();
  }
  function pintaPlano0() {
    if (!conPlano) return;
    const g = lienzoPlano.getContext("2d"), W = lienzoPlano.width, Hh = lienzoPlano.height; g.clearRect(0, 0, W, Hh);
    let x0 = -OBJ.largo / 2 - 1, x1 = OBJ.largo / 2 + 1, z0 = -OBJ.ancho / 2 - 1, z1 = OBJ.ancho / 2 + 1;
    { const rr = Math.hypot(OBJ.largo, OBJ.ancho) / 2 + 0.6; x0 = Math.min(x0, pose.x - rr); x1 = Math.max(x1, pose.x + rr); z0 = Math.min(z0, pose.z - rr); z1 = Math.max(z1, pose.z + rr); }      // el objeto, esté donde esté, cabe siempre en el plano
    for (const c of cosas) { const r = radioDe(c); x0 = Math.min(x0, c.x - r - 0.3); x1 = Math.max(x1, c.x + r + 0.3); z0 = Math.min(z0, c.z - r - 0.3); z1 = Math.max(z1, c.z + r + 0.3); }
    if (!arrPlano) { planoEsc = Math.min(W / (x1 - x0), Hh / (z1 - z0)) * planoZoom; planoC = [(x0 + x1) / 2 + planoDes[0], (z0 + z1) / 2 + planoDes[1]]; }
    const px = (x) => W / 2 + (x - planoC[0]) * planoEsc, pz = (z) => Hh / 2 + (z - planoC[1]) * planoEsc, paso = (OBJ.largo > 2.5 ? 1 : 0.5) * (planoEsc < 9 ? 5 : 1);
    if (mapa) { const d = mapaDatos, L = d.lado * planoEsc; g.save(); g.globalAlpha = d.op / 100; g.translate(px(d.x), pz(d.z)); g.rotate(-d.giro * Math.PI / 180); g.drawImage(mapa.img, -L / 2, -L / 2, L, L); g.restore(); }      // la foto aérea, debajo de todo
    g.strokeStyle = "rgba(214,222,228,0.12)"; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil((planoC[0] - W / 2 / planoEsc) / paso) * paso; px(x) < W; x += paso) { g.moveTo(px(x), 0); g.lineTo(px(x), Hh); }
    for (let z = Math.ceil((planoC[1] - Hh / 2 / planoEsc) / paso) * paso; pz(z) < Hh; z += paso) { g.moveTo(0, pz(z)); g.lineTo(W, pz(z)); } g.stroke();
    g.fillStyle = "rgba(154,167,177,0.8)"; g.font = "20px Barlow, sans-serif"; g.fillText("cuadro = " + (paso >= 1 ? paso + " m" : "50 cm"), 10, Hh - 10);
    g.save(); g.translate(px(pose.x), pz(pose.z)); g.rotate(-pose.g);           // el objeto del visor, donde esté ahora
    if (planoFoto && imgCen && imgCen.complete && imgCen.naturalWidth) { const mg = v.cenital.margen || 0; g.drawImage(imgCen, (-OBJ.largo / 2 - mg) * planoEsc, (-OBJ.ancho / 2 - mg) * planoEsc, (OBJ.largo + 2 * mg) * planoEsc, (OBJ.ancho + 2 * mg) * planoEsc); }
    else if (ESCOCHE) { g.fillStyle = "rgba(233,238,242,0.16)"; g.strokeStyle = "#e9eef2"; g.lineWidth = 2; cocheEnPlano(g, OBJ.largo * planoEsc, OBJ.ancho * planoEsc); }
    else { g.fillStyle = "rgba(233,238,242,0.16)"; g.strokeStyle = "#e9eef2"; g.lineWidth = 2; g.beginPath(); g.roundRect(-OBJ.largo / 2 * planoEsc, -OBJ.ancho / 2 * planoEsc, OBJ.largo * planoEsc, OBJ.ancho * planoEsc, Math.min(OBJ.ancho * 0.25, 0.25) * planoEsc); g.fill(); g.stroke(); }
    g.restore();
    if (cocheSel && !drv) { const r = (Math.hypot(OBJ.largo, OBJ.ancho) / 2 + 0.12) * planoEsc; g.save(); g.translate(px(pose.x), pz(pose.z)); g.strokeStyle = "#ffb224"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(r * Math.cos(pose.g), -r * Math.sin(pose.g), 8, 0, 7); g.fillStyle = "#ffb224"; g.fill(); g.restore(); }
    for (const c of cosas) {
      if (c.oculta) continue; const b = c.caja, esSel = sel.includes(c);
      g.save(); g.translate(px(c.x), pz(c.z)); g.rotate(-c.giro); const cl = colorDe(c); g.fillStyle = cl ? cl + (esSel ? "88" : "44") : esSel ? "rgba(255,178,36,0.35)" : "rgba(127,159,196,0.35)"; g.strokeStyle = cl || (esSel ? "#ffb224" : "#9fb6d0"); g.lineWidth = esSel ? 4 : 2;
      { const pl = c.def.forma !== "cinta" && ((b.max.x - b.min.x) * planoEsc > 12 || (b.max.z - b.min.z) * planoEsc > 12) ? plantaDe(c) : null;      // con su forma de verdad, si se ve lo bastante grande
        if (pl) { g.drawImage(pl, b.min.x * planoEsc, b.min.z * planoEsc, (b.max.x - b.min.x) * planoEsc, (b.max.z - b.min.z) * planoEsc);
          if (esSel || cl) { g.lineWidth = esSel ? 3 : 1.5; g.beginPath(); g.roundRect(b.min.x * planoEsc - 4, b.min.z * planoEsc - 4, (b.max.x - b.min.x) * planoEsc + 8, (b.max.z - b.min.z) * planoEsc + 8, 7); g.stroke(); } g.restore(); continue; } }
      if (c.def.esCoche) { cocheEnPlano(g, c.opt.largo * planoEsc, c.opt.ancho * planoEsc); g.restore(); continue; }
      if (c.def.forma === "cinta" && c.opt.dePie) { const cc = c.opt.color || "#ffd24a"; g.strokeStyle = cc; g.fillStyle = cc; g.lineWidth = esSel ? 3 : 2; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 2.5, 0, Math.PI * 2); g.fill(); }
      else if (c.def.forma === "cinta") { const L2 = c.opt.ancho / 2 * planoEsc, cc = c.opt.color || "#ffd24a"; g.strokeStyle = cc; g.lineWidth = esSel ? 3 : 2; g.beginPath(); g.moveTo(-L2, 0); g.lineTo(L2, 0); g.moveTo(-L2, -5); g.lineTo(-L2, 5); g.moveTo(L2, -5); g.lineTo(L2, 5); g.stroke();
        if (L2 > 16) { g.rotate(c.giro); g.font = "600 10px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; const tx = num(c.opt.ancho, 2) + " m", wt = g.measureText(tx).width + 6; g.fillStyle = "rgba(20,24,28,0.85)"; g.fillRect(-wt / 2, -7, wt, 14); g.fillStyle = "#fff"; g.fillText(tx, 0, 0.5); } g.restore(); continue; }
      const w = (b.max.x - b.min.x) * planoEsc, d = (b.max.z - b.min.z) * planoEsc; g.beginPath();
      if (c.def.forma === "persona" || ["cilindro", "bola"].includes(c.opt.figura) || Math.abs(w - d) < 0.12 * Math.max(w, d) && !c.def.aMedida && !c.def.suelo) g.ellipse((b.max.x + b.min.x) / 2 * planoEsc, (b.max.z + b.min.z) / 2 * planoEsc, Math.max(w / 2, 5), Math.max(d / 2, 5), 0, 0, 7);
      else g.roundRect(b.min.x * planoEsc, b.min.z * planoEsc, w, d, Math.min(8, w / 4, d / 4));
      if (!c.def.suelo) g.fill(); g.stroke();
      if (c.def.forma === "persona") { g.beginPath(); g.arc((b.max.x + b.min.x) / 2 * planoEsc, (b.max.z + b.min.z) / 2 * planoEsc, Math.max(3, Math.min(w, d) * 0.34), 0, 7); g.fillStyle = g.strokeStyle; g.fill(); }
      if (c.def.forma === "perro" || c.def.forma === "bici") { g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(b.max.x * planoEsc - 4, -8); g.lineTo(b.max.x * planoEsc + 10, 0); g.lineTo(b.max.x * planoEsc - 4, 8); g.fill(); }
      g.restore();
    }
  }
  // Cada cosa vista desde arriba, para el plano: se pinta la propia figura una vez (con su color y su postura) y se guarda hasta que cambie.
  const SIN_PLANTA = ["techo", "tejado", "suelo_pieza"];              // lo que taparía todo lo de debajo sigue yendo como contorno
  function plantaDe(c) {
    if (!planoForma || c.previa || c.def.suelo || SIN_PLANTA.includes(c.def.id) || !c.grupo) return null;
    const clave = c.def.id + JSON.stringify(c.opt) + (c.tumbada ? "t" : "") + c.estilo + (colorDe(c) || "") + (c.def.forma === "modelo" ? glbListos.has(c.opt.archivo) : "");
    if (c.planta && c.planta.clave === clave) return c.planta.lienzo;
    let lz = null;
    try {
      const b = c.caja, w = b.max.x - b.min.x, d = b.max.z - b.min.z; if (!(w > 0.01 && d > 0.01)) return null;
      if (!pintorMini) { pintorMini = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pintorMini.setPixelRatio(1); pintorMini.setSize(96, 96, false); }
      const k = Math.max(24 / Math.max(w, d), Math.min(90, 384 / Math.max(w, d))), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(d * k)); pintorMini.setSize(W, H, false);
      const esc = new THREE.Scene(), g = c.grupo, pos = g.position.clone(), rot = g.rotation.y, vis = g.visible; esc.add(g); g.position.set(0, 0, 0); g.rotation.y = 0; g.visible = true; if (c.def.forma === "modelo") luces(esc); g.updateMatrixWorld(true);
      const cam = new THREE.OrthographicCamera(b.min.x, b.max.x, -b.min.z, -b.max.z, 0.01, 200); cam.position.set(0, b.max.y + 5, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
      try { pintorMini.render(esc, cam); lz = document.createElement("canvas"); lz.width = W; lz.height = H; lz.getContext("2d").drawImage(pintorMini.domElement, 0, 0); }
      finally { raiz.add(g); g.position.copy(pos); g.rotation.y = rot; g.visible = vis; g.updateMatrixWorld(true); pintorMini.setSize(96, 96, false); }
    } catch (err) { lz = null; }
    c.planta = { clave, lienzo: lz }; return lz;
  }
  function cocheEnPlano(g, L, W) {                                  // coche visto desde arriba, centrado y mirando a la derecha: carrocería, lunas y retrovisores
    const p = new Path2D(), r1 = W * 0.34, r2 = W * 0.2; p.moveTo(-L / 2 + r2, -W / 2); p.lineTo(L / 2 - r1, -W / 2); p.quadraticCurveTo(L / 2, -W / 2, L / 2, -W / 2 + r1); p.lineTo(L / 2, W / 2 - r1); p.quadraticCurveTo(L / 2, W / 2, L / 2 - r1, W / 2);
    p.lineTo(-L / 2 + r2, W / 2); p.quadraticCurveTo(-L / 2, W / 2, -L / 2, W / 2 - r2); p.lineTo(-L / 2, -W / 2 + r2); p.quadraticCurveTo(-L / 2, -W / 2, -L / 2 + r2, -W / 2); g.fill(p); g.stroke(p);
    const luna = (xa, wa, xb, wb) => { g.beginPath(); g.moveTo(xa, -wa / 2); g.lineTo(xb, -wb / 2); g.lineTo(xb, wb / 2); g.lineTo(xa, wa / 2); g.closePath(); g.fill(); g.stroke(); };
    const lw = g.lineWidth; g.lineWidth = Math.max(1, lw * 0.6); luna(L * 0.2, W * 0.84, L * 0.06, W * 0.7); luna(-L * 0.33, W * 0.8, -L * 0.22, W * 0.68); g.strokeRect(-L * 0.22, -W * 0.35, L * 0.28, W * 0.7);
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(L * 0.14, s * (W / 2 + W * 0.045), W * 0.035, W * 0.05, 0, 0, 7); g.fill(); g.stroke(); } g.lineWidth = lw;
  }
  const radioDe = (c) => Math.hypot(Math.max(Math.abs(c.caja.min.x), c.caja.max.x), Math.max(Math.abs(c.caja.min.z), c.caja.max.z));
  let arrPlano = null, dibuja = null;                               // dibuja: qué se está trazando en el plano (pared, muro o bordillo), o nada
  const TZ_MED = ["Medida", 0.01, "medida"];                          // la cinta métrica se traza como una línea
  const TRAZOS = [["Pared", 2.5], ["Muro bajo", 1], ["Bordillo", 0.14], ["Habitación", 2.5, "rect"], ["Suelo", 0.02, "suelo"]];      // el tercer dato: lo que se traza es un rectángulo
  let iman = true, texSueloEd = "floor_tiles_06", cuentaHab = 0;   // imán: los trazos y las piezas se acoplan a los extremos de otras paredes, a la cuadrícula y a los ángulos de 45°
  const extremos = (sin) => { const ps = []; for (const c of cosas) if ((c.def.id === "pared" || c.def.id === "bordillo") && !(sin && sin.includes(c))) { const h = c.opt.ancho / 2, cg = Math.cos(c.giro), sg = Math.sin(c.giro); ps.push([c.x + h * cg, c.z - h * sg], [c.x - h * cg, c.z + h * sg]); } return ps; };
  const esMuro = (c) => c.def.id === "pared" || c.def.id === "bordillo";
  const medios = (sin) => { const ps = []; for (const c of cosas) if (esMuro(c) && !(sin && sin.includes(c))) ps.push([c.x, c.z]); return ps; };      // la mitad de cada pared: para sacar otra en T
  const puntasDe = (o) => { const h = o.opt.ancho / 2, cg = Math.cos(o.giro), sg = Math.sin(o.giro); return [[o.x + h * cg, o.z - h * sg], [o.x - h * cg, o.z + h * sg]]; };
  // Una pared unida por una punta a otra (a su esquina o a su mitad) gira sobre ese punto, como una puerta sobre su bisagra, y se ve el ángulo que forman.
  // Lo mismo vale para lo demás que se hace a medida (un bulto, una columna, una rampa): si una esquina suya coincide con la punta o la mitad de una pared, o con la esquina de otra pieza, gira sobre ella.
  const esCajaGiro = (c) => !esMuro(c) && !!c.def.aMedida && c.def.id !== "techo" && c.def.id !== "tejado" && c.def.id !== "suelo_pieza" && !c.def.suelo && c.def.forma !== "cinta" && !c.tumbada;
  const esquinasDe = (c) => { const b = c.caja, cg = Math.cos(c.giro), sg = Math.sin(c.giro); return [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z]].map(([lx, lz]) => [c.x + lx * cg + lz * sg, c.z - lx * sg + lz * cg]); };
  const puntosGiro = (c, propios) => (esMuro(c) ? (propios ? puntasDe(c) : [...puntasDe(c), [c.x, c.z]]) : esCajaGiro(c) ? esquinasDe(c) : []);
  function pivoteDe(o) {
    if (!o || !(esMuro(o) || esCajaGiro(o))) return null;
    for (const m of puntosGiro(o, true)) for (const c of cosas) { if (c === o || c.oculta || c.previa) continue; const ps = puntosGiro(c, false); for (let i = 0; i < ps.length; i++) if (Math.hypot(ps[i][0] - m[0], ps[i][1] - m[1]) < 0.03) return { x: m[0], z: m[1], con: c, medio: esMuro(c) && i === 2 }; }
    return null;
  }
  // El techo se ajusta solo a las paredes que tiene debajo: coge su tamaño (con 15 cm de vuelo), se apoya en lo alto de ellas y,
  // si las de un lado son más altas que las del otro, se queda a un agua cayendo hacia las bajas.
  function ajustaTecho(c, callado) {                                 // callado: es el imán, mientras se arrastra el techo; solo actúa si lo tiene encima de las paredes
    const cg = Math.cos(c.giro), sg = Math.sin(c.giro), loc = (x, z) => { const dx = x - c.x, dz = z - c.z; return [dx * cg - dz * sg, dx * sg + dz * cg]; }, b = c.caja, mg = callado ? 0.45 : 1.2;
    const muros = cosas.filter((o) => o.def.id === "pared" && !o.oculta && !o.previa && puntasDe(o).some((p) => { const [lx, lz] = loc(p[0], p[1]); return lx > b.min.x - mg && lx < b.max.x + mg && lz > b.min.z - mg && lz < b.max.z + mg; }));
    if (muros.length < 2) { if (!callado) pista("Pon el techo encima de las paredes (hacen falta dos al menos) y vuelve a pulsar."); else c.pegado = false; return false; }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const o of muros) for (const p of puntasDe(o)) { const [lx, lz] = loc(p[0], p[1]); x0 = Math.min(x0, lx); x1 = Math.max(x1, lx); z0 = Math.min(z0, lz); z1 = Math.max(z1, lz); }
    const cen = muros.map((o) => { const [lx, lz] = loc(o.x, o.z); return [lx, lz, o.y + o.opt.alto]; }), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, media = (l) => (l.length ? l.reduce((s, q) => s + q[2], 0) / l.length : null);
    const zA = media(cen.filter((q) => q[1] < mz - (z1 - z0) * 0.25)), zB = media(cen.filter((q) => q[1] > mz + (z1 - z0) * 0.25)), xA = media(cen.filter((q) => q[0] < mx - (x1 - x0) * 0.25)), xB = media(cen.filter((q) => q[0] > mx + (x1 - x0) * 0.25));
    const tops = cen.map((q) => q[2]), alta = Math.max(...tops), baja = Math.min(...tops), vuelo = 0.15; let ancho = x1 - x0 + 2 * vuelo, fondo = z1 - z0 + 2 * vuelo, giro = c.giro, sube = 0;
    if (zA != null && zB != null && Math.abs(zB - zA) > 0.05) { sube = Math.abs(zB - zA); if (zA > zB) giro += Math.PI; }
    else if (xA != null && xB != null && Math.abs(xB - xA) > 0.05) { sube = Math.abs(xB - xA); [ancho, fondo] = [fondo, ancho]; giro += xB > xA ? Math.PI / 2 : -Math.PI / 2; }
    const o = c.opt, antes = [o.ancho, o.fondo, o.alto, o.figura].join(), eraPegado = c.pegado;
    c.x = c.x + mx * cg + mz * sg; c.z = c.z - mx * sg + mz * cg; c.giro = giro; o.ancho = Math.round(ancho * 100) / 100; o.fondo = Math.round(fondo * 100) / 100; c.y = sube ? baja : alta; c.pegado = true;
    if (sube) { o.figura = "cuna"; o.alto = Math.round(sube * 100) / 100; if (!o.textura) { o.textura = "clay_roof_tiles"; o.macizo = true; } } else if (o.figura !== "tejado") { o.figura = "caja"; o.alto = 0.15; if (o.textura === "clay_roof_tiles") o.textura = ""; }      // el de dos aguas se queda como está, apoyado en lo alto
    if ([o.ancho, o.fondo, o.alto, o.figura].join() !== antes) { construye(c); etiquetaDe(c); } situa(c); pintaPlano();
    if (callado && eraPegado) return true;
    pista(sube ? "Techo a un agua: de " + num(baja, 2) + " a " + num(alta, 2) + " m, apoyado en " + muros.length + " paredes." : "Techo apoyado a " + num(alta, 2) + " m sobre " + muros.length + " paredes."); return true;
  }
  let arcoGiro = null, arcoT = 0, anguloPlano = null;
  function giraSobre(o, P, d) {
    const dx = o.x - P.x, dz = o.z - P.z, co = Math.cos(d), si = Math.sin(d); o.x = P.x + dx * co + dz * si; o.z = P.z - dx * si + dz * co; o.giro += d; situa(o);
    const eje = (c) => { let ax = Math.cos(c.giro), az = -Math.sin(c.giro); if ((c.x - P.x) * ax + (c.z - P.z) * az < 0) { ax = -ax; az = -az; } return Math.atan2(az, ax); }, a1 = eje(o);      // hacia dónde se aleja de la unión el lado largo de cada una
    let a2 = eje(P.con), dif = Math.atan2(Math.sin(a1 - a2), Math.cos(a1 - a2));
    if (P.medio && Math.abs(dif) > Math.PI / 2) { a2 += Math.PI; dif = Math.atan2(Math.sin(a1 - a2), Math.cos(a1 - a2)); }      // en una T se da el ángulo con el lado más cercano
    const pts = [V3(P.x, YS + 0.03, P.z)]; for (let i = 0; i <= 24; i++) { const a = a2 + dif * i / 24; pts.push(V3(P.x + 0.7 * Math.cos(a), YS + 0.03, P.z + 0.7 * Math.sin(a))); } pts.push(V3(P.x, YS + 0.03, P.z));
    if (!arcoGiro) { arcoGiro = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffb224, depthTest: false, transparent: true })); arcoGiro.renderOrder = 999; arcoGiro.raycast = () => {}; arcoGiro.frustumCulled = false; raiz.add(arcoGiro); }
    arcoGiro.geometry.setFromPoints(pts); arcoGiro.visible = true; clearTimeout(arcoT); arcoT = setTimeout(() => { arcoGiro.visible = false; anguloPlano = null; pide(); pintaPlano(); }, 2500);
    const gr = Math.round(Math.abs(dif) * 180 / Math.PI); anguloPlano = { x: P.x, z: P.z, a2, dif, gr, t: performance.now() }; pintaPlano(); pista("Ángulo con " + (esMuro(P.con) ? "la otra pared" : P.con.def.nombre.toLowerCase()) + ": " + gr + "°"); pide(); return gr;
  }
  const encaja = (x, z, desde, sin) => {
    if (!iman) return [Math.round(x * 100) / 100, Math.round(z * 100) / 100];
    for (const p of extremos(sin)) if (Math.hypot(p[0] - x, p[1] - z) < 0.3) return p;
    for (const p of medios(sin)) if (Math.hypot(p[0] - x, p[1] - z) < 0.3) return p;
    if (desde) { const dx = x - desde[0], dz = z - desde[1], L = Math.hypot(dx, dz), a = Math.atan2(dz, dx), a45 = Math.round(a / (Math.PI / 4)) * Math.PI / 4;      // casi recto o casi a 45°: se endereza
      if (L > 0.3 && Math.abs(a - a45) < 0.12) { const L2 = Math.round(L * 10) / 10; return [Math.round((desde[0] + L2 * Math.cos(a45)) * 100) / 100, Math.round((desde[1] + L2 * Math.sin(a45)) * 100) / 100]; } }
    return [Math.round(x * 10) / 10, Math.round(z * 10) / 10]; };
  function alturaCinta(o) {                                         // la cinta de pie coge la altura de lo que tiene al lado (a menos de medio metro): una pared, un techo, un vehículo, el coche escaneado
    let mejor = null, dm = 0.5;
    for (const c of cosas) { if (c === o || c.previa || c.oculta || c.def.suelo || c.def.forma === "cinta" || esPintura(c)) continue; const cg = Math.cos(c.giro), sg = Math.sin(c.giro), dx = o.x - c.x, dz = o.z - c.z, lx = dx * cg - dz * sg, lz = dx * sg + dz * cg, b = c.caja;
      const d = Math.hypot(Math.max(b.min.x - lx, 0, lx - b.max.x), Math.max(b.min.z - lz, 0, lz - b.max.z)); if (d < dm) { dm = d; mejor = [yDe(c) + b.max.y, c.def.nombre]; } }
    { const cg = Math.cos(pose.g), sg = Math.sin(pose.g), dx = o.x - pose.x, dz = o.z - pose.z, lx = dx * cg - dz * sg, lz = dx * sg + dz * cg, d = Math.hypot(Math.max(Math.abs(lx) - OBJ.largo / 2, 0), Math.max(Math.abs(lz) - OBJ.ancho / 2, 0)); if (d < dm) { dm = d; mejor = [(pose.y || 0) + OBJ.alto, OBJ.nombre]; } }
    if (!mejor || mejor[0] - o.y < 0.03) return false; const h = Math.round((mejor[0] - o.y) * 100) / 100; if (Math.abs(h - o.opt.ancho) > 0.004) { o.opt.ancho = h; construye(o); situa(o); pintaPlano(); } pista("Altura de " + mejor[1] + ": " + num(h, 2) + " m"); return true;
  }
  function acopla(o) {                                              // al mover una pared, sus extremos se pegan a los de las otras si quedan cerca
    if (iman && esTecho(o)) { ajustaTecho(o, true); return; }
    if (iman && o.def.forma === "cinta" && o.opt.dePie) { alturaCinta(o); return; }      // el techo se pega a las paredes que tenga debajo: coge su tamaño, su altura y su pendiente
    if (!iman || (o.def.id !== "pared" && o.def.id !== "bordillo")) return; const h = o.opt.ancho / 2, cg = Math.cos(o.giro), sg = Math.sin(o.giro), otros = extremos([o]).concat(medios([o])); let mejor = null;
    for (const m of [[o.x + h * cg, o.z - h * sg], [o.x - h * cg, o.z + h * sg]]) for (const p of otros) { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < 0.35 && (!mejor || d < mejor[0])) mejor = [d, p[0] - m[0], p[1] - m[1]]; }
    if (mejor) { o.x += mejor[1]; o.z += mejor[2]; }
  }      // al extremo de otra pared si está cerca; si no, a los 10 cm
  function pintaTrazo() {
    pintaPlano(); const a = arrPlano; if (!a || !a.traza) return; const g = lienzoPlano.getContext("2d"), W = lienzoPlano.width, Hh = lienzoPlano.height, px = (x) => W / 2 + (x - planoC[0]) * planoEsc, pz = (z) => Hh / 2 + (z - planoC[1]) * planoEsc;
    if (dibuja && dibuja[2]) { const x0 = px(a.traza[0]), z0 = pz(a.traza[1]), x1 = px(a.fin[0]), z1 = pz(a.fin[1]); g.save(); g.strokeStyle = "#ffb224"; g.lineWidth = dibuja[2] === "rect" ? Math.max(3, 0.15 * planoEsc) : 2; g.fillStyle = "rgba(255, 178, 36, 0.14)"; g.fillRect(x0, z0, x1 - x0, z1 - z0); g.strokeRect(x0, z0, x1 - x0, z1 - z0);
      g.font = "600 22px system-ui, sans-serif"; g.fillStyle = "#ffffff"; g.textAlign = "center"; g.fillText(num(Math.abs(a.fin[0] - a.traza[0]), 2) + " × " + num(Math.abs(a.fin[1] - a.traza[1]), 2) + " m", (x0 + x1) / 2, (z0 + z1) / 2 + 8); g.restore(); return; }
    g.save(); g.strokeStyle = "#ffb224"; g.lineWidth = Math.max(3, 0.15 * planoEsc); g.lineCap = "round"; g.beginPath(); g.moveTo(px(a.traza[0]), pz(a.traza[1])); g.lineTo(px(a.fin[0]), pz(a.fin[1])); g.stroke();
    const largo = Math.hypot(a.fin[0] - a.traza[0], a.fin[1] - a.traza[1]); g.font = "600 22px system-ui, sans-serif"; g.fillStyle = "#ffffff"; g.textAlign = "center"; g.fillText(num(largo, 2) + " m", (px(a.traza[0]) + px(a.fin[0])) / 2, (pz(a.traza[1]) + pz(a.fin[1])) / 2 - 12); g.restore();
  }
  const aPlano = (e) => { const r = lienzoPlano.getBoundingClientRect(), k = lienzoPlano.width / r.width; return [planoC[0] + ((e.clientX - r.left) * k - lienzoPlano.width / 2) / planoEsc, planoC[1] + ((e.clientY - r.top) * k - lienzoPlano.height / 2) / planoEsc]; };
  lienzoPlano.addEventListener("pointerdown", (e) => {
    if (alzP) { e.preventDefault(); if (e.button === 0) tocaAlzadoP(e); return; }
    const corre = () => { e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } arrPlano = { ini: [], pan: { x: e.clientX, y: e.clientY, c: planoC.slice(), d: planoDes.slice() } }; lienzoPlano.style.cursor = "grabbing"; };
    if (e.button === 1) { corre(); return; }                        // con el botón central se recorre el plano, haya lo que haya debajo
    if (e.button > 0) return;                                       // el botón derecho no coge ni mueve nada
    const [x, z] = aPlano(e); let mejor = null, dm = Infinity;
    if (dibuja) { e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } const p = encaja(x, z); arrPlano = { x0: x, z0: z, ini: [], traza: p, fin: p }; return; }
    { const w = paredElegida(); if (w) { const ex = puntas(w), tol = 16 / planoEsc; for (let i = 0; i < 2; i++) if (Math.hypot(ex[i][0] - x, ex[i][1] - z) < tol) { e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } arrPlano = { x0: x, z0: z, ini: [], extremo: { o: w, fijo: ex[1 - i] } }; return; } } }
    if (cocheSel && puedeCoche()) { const r = Math.hypot(OBJ.largo, OBJ.ancho) / 2 + 0.12; if (Math.hypot(pose.x + r * Math.cos(pose.g) - x, pose.z - r * Math.sin(pose.g) - z) < 16 / planoEsc) { e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } arrPlano = { x0: x, z0: z, ini: [], giraCoche: true }; return; } }
    for (const c of cosas) { if (c.oculta || c.fija) continue; const d = Math.hypot(c.x - x, c.z - z), cg = Math.cos(c.giro), sg = Math.sin(c.giro), lx = (x - c.x) * cg - (z - c.z) * sg, lz = (x - c.x) * sg + (z - c.z) * cg, tol = 5 / planoEsc, b = c.caja;      // dentro de su caja girada (no de un círculo), con un margen de 5 píxeles; lo muy pequeño, a 12 píxeles de su centro
      const dentro = (lx > b.min.x - tol && lx < b.max.x + tol && lz > b.min.z - tol && lz < b.max.z + tol) || d < 12 / planoEsc; if (dentro && d - (c === elegida ? 0.05 : 0) < dm && !(c.def.suelo && mejor)) { mejor = c; dm = d; } }
    if ((!mejor || mejor.def.suelo) && puedeManiobrar && !drv && !repro && !(maniobra && maniobra.paso)) {      // sin figura debajo (una plaza o un suelo no cuentan): si se toca el coche del visor, se elige y se mueve él
      const cg = Math.cos(pose.g), sg = Math.sin(pose.g), lx = (x - pose.x) * cg - (z - pose.z) * sg, lz = (x - pose.x) * sg + (z - pose.z) * cg;
      if (Math.abs(lx) < OBJ.largo / 2 && Math.abs(lz) < OBJ.ancho / 2) { e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } arrPlano = { x0: x, z0: z, ini: [], coche: [pose.x, pose.z] }; eligeCoche(true); return; }
    }
    if (!mejor) { corre(); return; }                                // en el fondo, sin nada debajo: se recorre el plano
    if (cocheSel) eligeCoche(false);
    e.preventDefault(); try { lienzoPlano.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    if (e.ctrlKey || e.shiftKey || e.metaKey) {                     // con Ctrl o Mayús: se suma a la selección, o se quita de ella
      const i = sel.indexOf(mejor); if (i >= 0) { sel.splice(i, 1); elegida = sel[sel.length - 1] || null; } else { sel.push(mejor); elegida = mejor; } firmaSel = null; arrPlano = { x0: x, z0: z, ini: [] }; pintaPlano(); pide(); return;
    }
    if (!sel.includes(mejor)) { sel = mejor.gid ? cosas.filter((o) => o.gid === mejor.gid) : [mejor]; firmaSel = null; } elegida = mejor; pintaPlano(); pide();
    arrPlano = { x0: x, z0: z, ini: sel.filter((o) => !o.fija).map((o) => [o, o.x, o.z]) };
  });
  lienzoPlano.addEventListener("mousedown", (e) => { if (e.button === 1) e.preventDefault(); });
  lienzoPlano.addEventListener("pointermove", (e) => { if (arrAlz) { mueveAlzadoP(e); return; } if (!arrPlano) return;
    if (arrPlano.pan) { const p = arrPlano.pan, r = lienzoPlano.getBoundingClientRect(), k = lienzoPlano.width / r.width / planoEsc, dx = (e.clientX - p.x) * k, dz = (e.clientY - p.y) * k; planoC = [p.c[0] - dx, p.c[1] - dz]; planoDes = [p.d[0] - dx, p.d[1] - dz]; pintaPlano(); return; }
    const [x, z] = aPlano(e); if (arrPlano.traza) { arrPlano.fin = encaja(x, z, dibuja && !dibuja[2] ? arrPlano.traza : null); pintaTrazo(); return; } if (arrPlano.extremo) { const { o, fijo } = arrPlano.extremo, p = encaja(x, z, fijo, [o]), L = Math.hypot(p[0] - fijo[0], p[1] - fijo[1]); if (L >= 0.2) { o.opt.ancho = L; o.x = (p[0] + fijo[0]) / 2; o.z = (p[1] + fijo[1]) / 2; o.giro = Math.atan2(-(p[1] - fijo[1]), p[0] - fijo[0]); construye(o); situa(o); etiquetaDe(o); } return; }
    if (arrPlano.giraCoche) { if (Math.hypot(x - pose.x, z - pose.z) > 0.05) { const G = arrPlano; let d = Math.atan2(-(z - pose.z), x - pose.x) - (G.libre == null ? pose.g : G.libre); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; colocaCoche(pose.x, pose.z, Math.round((pose.g + imanCuartos(G, d, pose.g, e.altKey)) * 180 / Math.PI), true); } return; }
    if (arrPlano.coche) { colocaCoche(arrPlano.coche[0] + x - arrPlano.x0, arrPlano.coche[1] + z - arrPlano.z0, pose.g * 180 / Math.PI); return; } for (const [o, x0, z0] of arrPlano.ini) { o.x = x0 + x - arrPlano.x0; o.z = z0 + z - arrPlano.z0; if (arrPlano.ini.length === 1) acopla(o); situa(o); } });
  lienzoPlano.addEventListener("wheel", (e) => { e.preventDefault(); if (alzP) return; planoZoom = Math.max(0.08, Math.min(4, planoZoom * (e.deltaY > 0 ? 1 / 1.2 : 1.2))); pintaPlano(); }, { passive: false });      // la rueda sobre el plano lo acerca y lo aleja
  function viajaA(x, z) {                                           // la vista se va a ese punto del suelo sin cambiar de ángulo ni de distancia
    const d = V3(x * M - mandos.target.x, 0, z * M - mandos.target.z), t0 = mandos.target.clone(), c0 = camara.position.clone(), ini = performance.now();
    (function paso() { const u = Math.min(1, (performance.now() - ini) / 450), k = u * u * (3 - 2 * u); mandos.target.copy(t0).addScaledVector(d, k); camara.position.copy(c0).addScaledVector(d, k); mandos.update(); pide(); if (u < 1) requestAnimationFrame(paso); })();
  }
  const sueltaPlano = (e) => {
    if (arrAlz) { arrAlz = null; pintaPanel(); pintaPlano(); return; }
    if (arrPlano && arrPlano.pan && e && e.type === "pointerup" && e.button === 0 && Math.hypot(e.clientX - arrPlano.pan.x, e.clientY - arrPlano.pan.y) < 5) { const [x, z] = aPlano(e); viajaA(x, z); }
    if (arrPlano && arrPlano.traza && dibuja) {                     // al soltar, el trazo se vuelve una pared de verdad
      const a = arrPlano.traza, b = arrPlano.fin, largo = Math.hypot(b[0] - a[0], b[1] - a[1]), antes0 = callado, dx = Math.abs(b[0] - a[0]), dz = Math.abs(b[1] - a[1]), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
      if (dibuja[2] === "rect") { if (dx >= 0.5 && dz >= 0.5) { callado = true; const hechas = [];
          for (const [x, z, L, g] of [[cx, Math.min(a[1], b[1]), dx, 0], [cx, Math.max(a[1], b[1]), dx, 0], [Math.min(a[0], b[0]), cz, dz, Math.PI / 2], [Math.max(a[0], b[0]), cz, dz, Math.PI / 2]]) { const c = pon("pared"); c.opt.ancho = L + (g ? 0.15 : 0); c.opt.fondo = 0.15; c.opt.alto = dibuja[1]; construye(c); c.x = x; c.z = z; c.y = 0; c.giro = g; situa(c); hechas.push(c); }
          agrupa(hechas, "Habitación " + (++cuentaHab)); callado = antes0; dibuja = null; elige(null); for (const c of hechas) elige(c, true); } }
      else if (dibuja[2] === "suelo") { if (dx >= 0.3 && dz >= 0.3) { callado = true; const c = pon("suelo_pieza"); c.opt.ancho = dx; c.opt.fondo = dz; c.opt.textura = texSueloEd; construye(c); c.x = cx; c.z = cz; c.y = 0.004; c.giro = 0; situa(c); callado = antes0; dibuja = null; elige(c); } }
      else if (largo >= 0.2) { const antes = callado; callado = true; const c = pon("pared"); c.opt.ancho = largo; c.opt.fondo = 0.15; c.opt.alto = dibuja[1]; construye(c); c.x = (a[0] + b[0]) / 2; c.z = (a[1] + b[1]) / 2; c.y = 0; c.giro = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); situa(c); callado = antes; dibuja = null; elige(c); }
    }
    lienzoPlano.style.cursor = ""; if (arrPlano) { const pan = arrPlano.pan; arrPlano = null; if (pan) pintaPlano(); else pintaPanel(); } };
  lienzoPlano.addEventListener("pointerup", sueltaPlano); lienzoPlano.addEventListener("pointercancel", sueltaPlano);
  const menuPlano = Object.assign(document.createElement("div"), { id: "refMenu", hidden: true }); document.body.appendChild(menuPlano);
  addEventListener("pointerdown", (e) => { if (!menuPlano.hidden && !menuPlano.contains(e.target)) menuPlano.hidden = true; }, true); addEventListener("keydown", (e) => { if (e.key === "Escape") menuPlano.hidden = true; });
  lienzoPlano.addEventListener("contextmenu", (e) => {               // botón derecho en el plano: girar o devolver a su sitio lo que hay debajo (el objeto escaneado, si no hay otra cosa)
    e.preventDefault(); e.stopPropagation(); if (alzP) return; const [x, z] = aPlano(e); let c = null, dm = Infinity;
    for (const o of cosas) { if (o.oculta || o.def.suelo || o.deEscena) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < radioDe(o) + 0.15 && d < dm) { dm = d; c = o; } }
    const op = [], nom = c ? c.def.nombre : (ESCOCHE ? "El coche" : "El objeto");
    const gira = (d) => { if (c) { giraUna(c, d * Math.PI / 180); situa(c); pintaPanel(); } else colocaCoche(pose.x, pose.z, pose.g * 180 / Math.PI + d); };
    if (c ? !c.fija : puedeManiobrar) op.push(["Girar 15° a la izquierda", () => gira(15), true], ["Girar 15° a la derecha", () => gira(-15), true], ["Girar 90°", () => gira(-90), true]);
    if (!c && puedeManiobrar) op.push(["Volver a su sitio", () => { quitaManiobra(); pintaPlano(); }]);
    if (c && !c.fija) op.push(["Ponerlo junto al " + (ESCOCHE ? "coche" : "objeto"), () => lleva(c, "lado")], ["Quitar", () => quita(c)]);
    op.push(["Centrar el plano", () => { planoZoom = 1; planoDes = [0, 0]; pintaPlano(); }]);
    menuPlano.textContent = ""; menuPlano.append(Object.assign(document.createElement("b"), { textContent: nom }));
    for (const [tx, hace, sigue] of op) { const b = Object.assign(document.createElement("button"), { type: "button", textContent: tx }); if (tx === "Quitar") b.className = "quita"; b.addEventListener("click", () => { hace(); if (!sigue) menuPlano.hidden = true; }); menuPlano.append(b); }
    menuPlano.hidden = false; const r = menuPlano.getBoundingClientRect(); menuPlano.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, e.clientX - r.width + 10)) + "px"; menuPlano.style.top = Math.max(6, Math.min(innerHeight - r.height - 6, e.clientY + 6)) + "px";
  });

  // ---------- Arrastrar en el 3D: primera manera de colocar ----------
  const rayo = new THREE.Raycaster(), ndc = new THREE.Vector2(), planoSuelo = new THREE.Plane(), pto = new THREE.Vector3(); let arr = null;
  rayo.params.Line.threshold = 0.04 * M; rayo.params.Points.threshold = 0.04 * M;      // las aristas de las piezas se tocan solo si se apunta a ellas: de fábrica vale 1 (más de un metro alrededor de cada pared)
  function apunta(e) { const r = lienzo.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rayo.setFromCamera(ndc, camara); }
  function enSuelo(y) { planoSuelo.set(V3(0, 1, 0), -y * M); return rayo.ray.intersectPlane(planoSuelo, pto) ? pto.clone().divideScalar(M) : null; }
  // Aro de agarre bajo la figura elegida: enseña que se puede arrastrar; su punto, al arrastrarlo, la gira.
  const aroSel = new THREE.Group(); aroSel.visible = false; raiz.add(aroSel);
  const matAro = new THREE.MeshBasicMaterial({ color: "#ffb224", transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const aroM = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96), matAro); aroM.rotation.x = -Math.PI / 2; aroM.renderOrder = 60; let aroFino = 0.03;
  const pomoM = new THREE.Group(); pomoM.rotation.x = -Math.PI / 2; aroSel.add(aroM, pomoM);
  const cruzSel = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([V3(-1, 0, 0), V3(1, 0, 0), V3(0, 0, -1), V3(0, 0, 1)]), new THREE.LineBasicMaterial({ color: "#ffb224", transparent: true, opacity: 0.9, depthTest: false })); cruzSel.renderOrder = 61; cruzSel.visible = false; aroSel.add(cruzSel);
  { const fuera = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: "#ffb224", depthWrite: false, depthTest: false, transparent: true })); fuera.renderOrder = 61;
    const dentro = new THREE.Mesh(new THREE.CircleGeometry(0.58, 32), new THREE.MeshBasicMaterial({ color: "#14171a", depthWrite: false, depthTest: false, transparent: true })); dentro.position.z = 0.0005; dentro.renderOrder = 62; pomoM.add(fuera, dentro); }
  function grosores(a) {                                           // grosor de la línea del aro y radio del pomo, en metros, según lo lejos que esté la cámara
    const d = camara.position.distanceTo(pto.set(a.x * M, a.y * M, a.z * M)) / M; return [Math.max(0.003, Math.min(0.1, d * 0.0028)), Math.max(0.012, Math.min(0.4, d * 0.0095))];
  }
  const radioAro = (c) => radioDe(c) + (OBJ.largo > 2.5 ? 0.12 : 0.06), radioPomo = (c) => Math.max(OBJ.largo > 2.5 ? 0.09 : 0.035, radioAro(c) * 0.13);
  function aroDe() {                                              // dónde va el aro: bajo la figura elegida o, si hay varias, alrededor de todas
    if (cocheSel && !sel.length) { const a = { x: pose.x, z: pose.z, y: 0, r: Math.hypot(OBJ.largo, OBJ.ancho) / 2 + 0.12, g: pose.g }; [a.t, a.rp] = grosores(a); return a; }
    if (sel.length > 1) { const [x, z] = centroGiro(); let r = 0, y = Infinity; for (const o of sel) { r = Math.max(r, Math.hypot(o.x - x, o.z - z) + radioDe(o)); y = Math.min(y, o.y); }
      r += OBJ.largo > 2.5 ? 0.12 : 0.06; const a = { x, z, y, r, g: giroSel }; [a.t, a.rp] = grosores(a); return a; }
    const c = elegida, a = { x: c.x, z: c.z, y: yDe(c), r: radioAro(c), g: c.giro }; [a.t, a.rp] = grosores(a); return a;
  }
  // Tiradores: tres bolitas en una figura a medida (ancho, fondo y alto). Arrastrarlas la estira, como en un programa de modelado.
  const tiradores = new THREE.Group(); tiradores.visible = false; raiz.add(tiradores);
  for (const col of ["#ff6b5e", "#4fd08a", "#5aa9ff"]) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: col, depthTest: false, transparent: true })); m.renderOrder = 70; tiradores.add(m); }
  const conTiradores = () => { const c = elegida; return c && sel.length === 1 && (c.def.aMedida || (c.def.forma === "cinta" && !c.opt.dePie)) && !c.fija && !c.tumbada && !c.oculta ? c : null; };
  function ponTiradores() {
    const c = conTiradores(); tiradores.visible = !!c; if (!c) return;
    const cg = Math.cos(c.giro), sg = Math.sin(c.giro), h = c.caja.max.y, P = (lx, y, lz) => V3(c.x + lx * cg + lz * sg, yDe(c) + y + YS, c.z - lx * sg + lz * cg);
    const esCinta = c.def.forma === "cinta", ps = esCinta ? [P(c.opt.ancho / 2, 0.02, 0), P(-c.opt.ancho / 2, 0.02, 0), P(0, 0.02, 0)] : [P(c.caja.max.x, h / 2, 0), P(0, h / 2, c.caja.max.z), P(0, h, 0)];
    tiradores.children[2].visible = !esCinta;                        // la cinta solo tiene sus dos extremos
    ps.forEach((p, i) => { const m = tiradores.children[i]; m.position.copy(p); m.scale.setScalar(Math.max(0.008, camara.position.distanceTo(p.clone().multiplyScalar(M)) / M * 0.0072)); });      // bolas pequeñas: no se cogen sin querer
  }
  function tiradorEn(e) {                                           // ¿cae el puntero sobre un tirador? (por cercanía en pantalla)
    if (!tiradores.visible) return -1; const r = lienzo.getBoundingClientRect(), cerca = e.pointerType === "touch" ? 18 : 8; let m = -1, dm = cerca;
    tiradores.children.forEach((t2, i) => { if (!t2.visible) return; const p = t2.getWorldPosition(new THREE.Vector3()).project(camara), d = Math.hypot((p.x + 1) / 2 * r.width + r.left - e.clientX, (1 - p.y) / 2 * r.height + r.top - e.clientY); if (p.z < 1 && d < dm) { dm = d; m = i; } });
    return m;
  }
  function ponAro() {
    ponTiradores();
    sincGiro(); if (drv || repro) { aroSel.visible = false; cruzSel.visible = false; return; }
    const c = elegida, soloCoche = cocheSel && !sel.length; if (soloCoche ? !!(drv || repro || (maniobra && maniobra.paso)) : (!c || (sel.length < 2 && (c.oculta || c.def.suelo)) || (maniobra && maniobra.paso && !c.deEscena && c.def.esCoche))) { aroSel.visible = false; return; }
    const col = soloCoche ? "#ffb224" : ((sel.length > 1 ? (sel.every((o) => colorDe(o) === colorDe(sel[0])) ? colorDe(sel[0]) : null) : colorDe(c))) || "#ffb224"; if (matAro.userData.col !== col) { matAro.userData.col = col; matAro.color.set(col); pomoM.children[0].material.color.set(col); }
    const a = aroDe(); aroSel.visible = true; aroSel.position.set(a.x, a.y + YS + 0.012, a.z); aroM.scale.setScalar(a.r);
    cruzSel.visible = soloCoche || (sel.length < 2 && !!c && !!(c.def.vehiculo || c.def.esCoche)); if (cruzSel.visible) { cruzSel.scale.setScalar(Math.max(0.12, a.rp * 1.6)); cruzSel.rotation.y = a.g; } pomoM.scale.setScalar(a.rp); pomoM.position.set(a.r * Math.cos(a.g), 0.002, -a.r * Math.sin(a.g));      // en los vehículos, una cruz fina marca su centro
    const fino = Math.min(0.5, a.t / a.r); if (Math.abs(fino - aroFino) > aroFino * 0.08) { aroFino = fino; aroM.geometry.dispose(); aroM.geometry = new THREE.RingGeometry(1 - fino, 1, 96); }
  }
  const puedeArrastrar = () => cosas.length && !document.pointerLockElement && (!v.libre || v.libre() || (v.caminando && v.caminando()));
  function cosaEn(e) {                                             // la figura que hay bajo el puntero: la que se toca o, si no, aquella en cuyo aro cae el punto del suelo
    apunta(e); const visibles = cosas.filter((c) => !c.oculta && !c.def.suelo && !c.fija).map((c) => c.grupo), toca = rayo.intersectObjects(visibles, true).find((t) => t.object.visible && t.object.userData.cosa);
    if (toca) return toca.object.userData.cosa;
    const p = enSuelo(0); if (!p) return null; const mas = e.pointerType === "touch" ? 0.22 : 0.08; let mejor = null, dm = Infinity;
    for (const c of cosas) { if (c.oculta || c.fija || c.def.suelo || c.def.esCoche || c.def.vehiculo || c.y > 0.3 || radioDe(c) > 0.9) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < radioAro(c) + mas && d < dm) { mejor = c; dm = d; } }
    if (!mejor && document.body.classList.contains("refSim") && !(cocheListo && puedeManiobrar && cocheEn())) for (const c of cosas) {      // las plazas pintadas: por sus rayas, o por dentro si ya está elegida
      if (c.oculta || c.fija || c.def.forma !== "plaza") continue; const r = rectDe(c), cg = Math.cos(r.g), sg = Math.sin(r.g), dx = p.x - r.cx, dz = p.z - r.cy, lx = Math.abs(dx * cg - dz * sg), lz = Math.abs(dx * sg + dz * cg), fuera = mas + 0.1;
      if (lx > r.hx + fuera || lz > r.hy + fuera) continue; const borde = Math.min(Math.abs(lx - r.hx), Math.abs(lz - r.hy)), d = Math.hypot(dx, dz);
      if ((c === elegida || sel.includes(c) || borde < 0.2 + mas) && d < dm) { mejor = c; dm = d; }
    }
    return mejor;
  }
  let recienArrastrado = 0;
  let vacioSel = null;
  lienzo.addEventListener("pointerdown", (e) => {
    if (e.button > 0) { if (e.button === 2 && puedeArrastrar() && cosaEn(e)) e.stopImmediatePropagation(); return; }      // el botón derecho no coge ni mueve nada; encima de una figura tampoco desplaza la vista
    if (!puedeArrastrar() && !puedeCoche()) return;
    apunta(e);
    { const k = tiradorEn(e); if (k >= 0) { e.stopImmediatePropagation(); e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
        const c = elegida; arr = { c, tira: k, y: yDe(c) + c.caja.max.y / 2, id: e.pointerId, mandos: mandos.enabled, movido: false }; mandos.enabled = false; return; } }
    if ((elegida || cocheSel) && aroSel.visible) {                               // ¿se coge el punto de girar?
      const a = aroDe(), p = enSuelo(a.y), px = a.x + a.r * Math.cos(a.g), pz = a.z - a.r * Math.sin(a.g);
      if (p && Math.hypot(p.x - px, p.z - pz) < a.rp * (e.pointerType === "touch" ? 3.2 : 2)) {
        e.stopImmediatePropagation(); e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
        arr = { c: elegida, coche: cocheSel && !sel.length, gira: true, cx: a.x, cz: a.z, y: a.y, ang: a.g, id: e.pointerId, mandos: mandos.enabled, movido: false }; mandos.enabled = false;
        if (!arr.coche && sel.length < 2) { const P = pivoteDe(elegida); if (P) { arr.pivote = P; arr.cx = P.x; arr.cz = P.z; } }      // unida a otra pared: gira sobre la unión
        return;
      }
    }
    const c = cosas.length ? cosaEn(e) : null; if (!c) {
      if (puedeCoche() && cocheEn()) {                              // el coche del visor: un clic lo elige; ya elegido, arrastrarlo lo mueve
        if (cocheSel) { const p = enSuelo(0); if (p) { e.stopImmediatePropagation(); e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
          arr = { coche: true, y: 0, px: p.x, pz: p.z, x0: pose.x, z0: pose.z, ini: [], id: e.pointerId, mandos: mandos.enabled, movido: false }; mandos.enabled = false; } return; }
        clicCoche = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (sel.length) vacioSel = { x: e.clientX, y: e.clientY, id: e.pointerId }; return;
      }
      if (sel.length || cocheSel) vacioSel = { x: e.clientX, y: e.clientY, id: e.pointerId }; return; }
    const p = enSuelo(yDe(c)); if (!p) return;
    if (c.fija) { if (!sel.includes(c)) elige(c); return; }         // bloqueada: se elige, pero no se mueve (y la cámara sigue a lo suyo)
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.shiftKey || e.ctrlKey || e.metaKey) { elige(c, true); recienArrastrado = performance.now(); return; }      // con Mayús o Ctrl: se suma a la selección (o se quita)
    try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    if (!sel.includes(c)) elige(c); else if (elegida !== c) { elegida = c; pintaPanel(); }
    let cc = c;
    if (e.altKey) { const de = sel.filter((o) => !o.fija), hechas = de.map((o) => copiaDe(o, 0, 0)); cc = hechas[de.indexOf(c)] || hechas[0] || c; if (hechas.length) { elige(null); for (const o of hechas) elige(o, true); elegida = cc; pintaPanel(); pista(hechas.length > 1 ? "Copias: suéltalas donde quieras" : "Copia: suéltala donde quieras"); } }      // con Alt: el original se queda y lo que se arrastra es una copia
    arr = { c: cc, y: yDe(cc), px: p.x, pz: p.z, ini: sel.filter((o) => !o.fija).map((o) => [o, o.x, o.z]), id: e.pointerId, mandos: mandos.enabled, movido: false }; mandos.enabled = false;
  }, true);
  window.addEventListener("pointermove", (e) => {
    if (!arr || e.pointerId !== arr.id) return; apunta(e);
    if (arr.tira != null && arr.c.def.forma === "cinta") {            // un extremo de la cinta: el otro se queda quieto y cambian largo, giro y sitio (con imán; Alt lo suelta)
      const c = arr.c, p0 = enSuelo(yDe(c)); if (!p0) return;
      if (!arr.fijo) { const cg = Math.cos(c.giro), sg = Math.sin(c.giro), s = arr.tira === 0 ? -1 : 1, L2 = c.opt.ancho / 2; arr.fijo = [c.x + s * L2 * cg, c.z - s * L2 * sg]; }
      const q = e.altKey ? [p0.x, p0.z] : encaja(p0.x, p0.z, arr.fijo, [c]), a = arr.tira === 0 ? arr.fijo : q, b = arr.tira === 0 ? q : arr.fijo, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.02) return;
      c.opt.ancho = Math.round(L * 1000) / 1000; c.x = (a[0] + b[0]) / 2; c.z = (a[1] + b[1]) / 2; c.giro = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); arr.movido = true; construye(c); situa(c); etiquetaDe(c); return;
    }
    if (arr.tira === 2) {                                           // el de arriba: sube y baja el alto, sobre un plano vertical de cara a quien mira
      const c = arr.c, n = camara.getWorldDirection(new THREE.Vector3()); n.y = 0; if (n.lengthSq() < 1e-6) return; n.normalize();
      const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, V3(c.x * M, 0, c.z * M)), q = rayo.ray.intersectPlane(pl, new THREE.Vector3()); if (!q) return;
      c.opt.alto = Math.max(0.01, Math.min(30, Math.round((q.y / M - yDe(c) - YS) * 100) / 100)); arr.movido = true; construye(c); situa(c); etiquetaDe(c); return;
    }
    const p = enSuelo(arr.y); if (!p) return;
    if (arr.tira != null) {                                         // los de los lados: ancho y fondo (crece por igual a los dos lados)
      const c = arr.c, cg = Math.cos(c.giro), sg = Math.sin(c.giro), lx = (p.x - c.x) * cg - (p.z - c.z) * sg, lz = (p.x - c.x) * sg + (p.z - c.z) * cg;
      c.opt[arr.tira === 0 ? "ancho" : "fondo"] = Math.max(0.02, Math.min(30, Math.round(2 * Math.abs(arr.tira === 0 ? lx : lz) * 100) / 100)); arr.movido = true; construye(c); situa(c); etiquetaDe(c); return;
    }
    if (arr.gira) { if (Math.hypot(p.x - arr.cx, p.z - arr.cz) > 0.02) { const ang = Math.atan2(-(p.z - arr.cz), p.x - arr.cx); let d = ang - arr.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; arr.ang = ang; arr.movido = true; d = imanCuartos(arr, d, arr.coche ? pose.g : sel.length > 1 ? giroSel : (sel[0] || elegida || { giro: 0 }).giro, e.altKey); if (Math.abs(d) < 1e-9) return; if (arr.coche) colocaCoche(pose.x, pose.z, (pose.g + d) * 180 / Math.PI, true); else if (arr.pivote) giraSobre(sel[0] || elegida, arr.pivote, d); else giraSel(d); } return; }
    if (arr.coche) { arr.movido = true; colocaCoche(arr.x0 + p.x - arr.px, arr.z0 + p.z - arr.pz, pose.g * 180 / Math.PI, true); return; }
    const lim = Math.max(OBJ.largo, 6) * 4, dx = p.x - arr.px, dz = p.z - arr.pz; arr.movido = true;
    for (const [o, x0, z0] of arr.ini) { o.enMaletero = false; o.x = Math.max(-lim, Math.min(lim, x0 + dx)); o.z = Math.max(-lim, Math.min(lim, z0 + dz)); if (arr.ini.length === 1) acopla(o); situa(o); }
  }, true);
  const suelta = (e) => { if (!arr || e.pointerId !== arr.id) return; mandos.enabled = arr.mandos; if (arr.movido) recienArrastrado = performance.now(); arr = null; pintaPanel(); };
  lienzo.addEventListener("click", (e) => { if (performance.now() - recienArrastrado < 350) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);      // tras arrastrar una figura, ese clic no es para la página
  // La rueda del ratón nunca gira las figuras: siempre acerca y aleja. Para girar: el punto del aro o el deslizador.
  window.addEventListener("pointerup", suelta, true); window.addEventListener("pointercancel", suelta, true);
  window.addEventListener("pointerup", (e) => { const q = vacioSel; if (!q || e.pointerId !== q.id) return; vacioSel = null; if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 5) { if (sel.length) elige(null); if (cocheSel && !clicCoche) eligeCoche(false); } }, true);
  window.addEventListener("pointerup", (e) => { const q = clicCoche; if (!q || e.pointerId !== q.id) return; clicCoche = null; if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 5) eligeCoche(true); }, true);      // un clic (sin arrastrar) fuera de las figuras suelta la selección
  let pasada = null, ultPasada = 0;                                  // pasada: se está arrastrando por las casillas de "En escena" para marcarlas (o desmarcarlas) todas
  // Con el botón pulsado, pasar por las casillas, los ojos o los candados de "En escena" los va poniendo todos como el primero.
  function aplicaPasada(c) { const P = pasada; if (P.tipo === "sel") { if (sel.includes(c) !== P.pone) { const p = sel.indexOf(c); if (p >= 0) sel.splice(p, 1); else sel.push(c); } } else if (P.tipo === "ver") { if (!!c.oculta !== P.pone) { c.oculta = P.pone; situa(c); } } else if (!!c.fija !== P.pone) c.fija = P.pone; }
  function pintaPasada() { if (pasada.tipo === "sel") { elegida = sel[sel.length - 1] || null; firmaSel = null; } pintaPanel(); pintaPlano(); pide(); }
  function empiezaPasada(e, tipo, pone, c) { if (e.button) return; e.preventDefault(); pasada = { tipo, pone, ult: c.n }; ultPasada = performance.now(); aplicaPasada(c); pintaPasada(); }
  addEventListener("pointermove", (e) => {
    if (!pasada) return; if (!(e.buttons & 1)) { pasada = null; return; }
    const q = document.elementFromPoint(e.clientX, e.clientY), fl = q && q.closest ? q.closest(".fila") : null, ch = fl && panel.contains(fl) ? fl.querySelector("input[data-n]") : null; if (!ch) return;
    const n = +ch.dataset.n; if (n === pasada.ult) return; ultPasada = performance.now();
    const todas = [...panel.querySelectorAll(".fila input[data-n]")].map((q) => +q.dataset.n), i = todas.indexOf(pasada.ult), j = todas.indexOf(n), tramo = i < 0 ? [n] : todas.slice(Math.min(i, j), Math.max(i, j) + 1); pasada.ult = n;      // si el cursor va deprisa y se salta filas, las de en medio también cuentan
    for (const k of tramo) { const c = cosas.find((o) => o.n === k); if (c) aplicaPasada(c); }
    pintaPasada();
  });
  addEventListener("pointerup", () => { if (pasada) { ultPasada = performance.now(); pasada = null; } }, true);
  panel.addEventListener("click", (e) => { if (performance.now() - ultPasada < 500) return; if (sel.length && (e.target === panel || e.target.matches("h3, .fila, .lista"))) elige(null); });

  // ---------- Modo medidas ----------
  const med = new THREE.Group(); med.visible = false; raiz.add(med); const cotas = [];
  const ficha = Object.assign(document.createElement("div"), { id: "refFicha", hidden: true }); document.body.appendChild(ficha); if (innerWidth < 700) ficha.classList.add("plegada"); movible(ficha);
  let conMedidas = false, conCuadro = false, cuadroAuto = false, cuadro = null, montadas = false, ladoCotas = 1, opacoCotas = 1;
  const cotasOcultas = new Set(), listaCotas = document.createElement("div");      // las cotas que no se quieren ver (por su nombre), y su lista en la ficha
  function apagaCota(c) {                                           // se oscurece deprisa hasta desaparecer
    if (c.oculta) return; c.oculta = true; cotasOcultas.add(c.nom); const o0 = c.l.material.opacity, t0 = performance.now(); c.e.style.transition = "opacity 0.4s"; c.e.style.opacity = "0";
    (function paso() { const u = Math.min(1, (performance.now() - t0) / 400); c.l.material.opacity = o0 * (1 - u); pide(); if (u < 1) requestAnimationFrame(paso); else { c.l.visible = false; c.e.style.transition = ""; pintaListaCotas(); } })();
  }
  function pintaListaCotas() {
    listaCotas.textContent = ""; if (!cotas.length) return; const noms = [...new Set(cotas.map((c) => c.nom))];
    const d = el("details", { className: "ajustes" }, el("summary", { textContent: "Qué cotas se ven" + (cotasOcultas.size ? " · " + cotasOcultas.size + " apagadas" : "") })); d.open = !!listaCotas._abierta; d.addEventListener("toggle", () => { listaCotas._abierta = d.open; });
    const g = el("div", { className: "grupo" }); for (const n of noms) g.append(bt(n, () => { if (cotasOcultas.has(n)) cotasOcultas.delete(n); else cotasOcultas.add(n); rehaceCotas(); }, !cotasOcultas.has(n)));
    if (cotasOcultas.size) g.append(bt("Mostrar todas", () => { cotasOcultas.clear(); rehaceCotas(); })); d.append(g); listaCotas.append(d);
  }
  window.addEventListener("contextmenu", (e) => {                   // el menú del navegador (atrás, recargar, imprimir…) no sale sobre la escena, el plano ni la ruleta: ahí el clic derecho es del visor
    const o = e.target; if (o === lienzo || (o && o.tagName === "CANVAS") || (o && o.closest && o.closest("#refRuleta, #refHerr, #refTrazoEtq")) || document.getElementById("refRuleta").hidden === false) e.preventDefault();
  }, true);
  window.addEventListener("contextmenu", (e) => {                   // clic derecho sobre el rótulo de una cota: se apaga
    if (!conMedidas) return; for (const c of cotas) { if (c.oculta || c.e.hidden) continue; const r = c.e.getBoundingClientRect(); if (e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4) { e.preventDefault(); e.stopPropagation(); apagaCota(c); return; } }
  }, true);
  function cota(a, b, texto, raya) {                               // línea de medida entre dos puntos, con sus topes y su cifra
    const d = b.clone().sub(a).normalize(), up = Math.abs(d.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0), t = d.clone().cross(up).normalize().multiplyScalar(0.06), t2 = up.clone().multiplyScalar(0.06);
    const pts = [a, b, a.clone().add(t), a.clone().sub(t), b.clone().add(t), b.clone().sub(t), a.clone().add(t2), a.clone().sub(t2), b.clone().add(t2), b.clone().sub(t2)];
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), linea("#ffb224", raya)); if (raya) l.computeLineDistances(); l.material.opacity = opacoCotas; l.renderOrder = 70; med.add(l);
    const e = Object.assign(document.createElement("div"), { className: "refEtq cota", textContent: texto }); e.style.opacity = String(Math.max(0.3, opacoCotas)); etqs.appendChild(e);
    const nom = texto.replace(/[\s:]*[\d.,]+\s*(m|cm|mm)?\s*$/, "") || texto, oc = cotasOcultas.has(nom); l.visible = !oc; cotas.push({ e, l, nom, oculta: oc, p: a.clone().add(b).multiplyScalar(0.5) });
  }
  function montaCotas() {
    const f = OBJ.ficha || {}, L = OBJ.largo, W = OBJ.ancho, H = OBJ.alto, s = L > 2.5 ? 1 : 0.35, y = 0.01, k = ladoCotas, zL = k * (W / 2 + 0.45 * s), xF = L / 2;
    cota(V3(-L / 2, y, zL), V3(L / 2, y, zL), "Largo " + mOcm(f.largo || L));
    cota(V3(xF + 0.4 * s, y, -W / 2), V3(xF + 0.4 * s, y, W / 2), "Ancho " + mOcm(f.ancho || W));
    cota(V3(-L / 2 - 0.3 * s, 0, zL - k * 0.2 * s), V3(-L / 2 - 0.3 * s, H, zL - k * 0.2 * s), "Alto " + mOcm(f.alto || H));
    if (f.batalla) {
      const xd = xF - f.volDel, xt = xd - f.batalla, z2 = k * (W / 2 + 0.15);
      cota(V3(xt, y, z2), V3(xd, y, z2), "Batalla " + num(f.batalla) + " m"); cota(V3(xd, y, z2), V3(xF, y, z2), "Voladizo " + cm(f.volDel), 0.05); cota(V3(-L / 2, y, z2), V3(xt, y, z2), "Voladizo " + cm(L - f.volDel - f.batalla), 0.05);
      if (f.viaDel) cota(V3(xd, y, -f.viaDel / 2), V3(xd, y, f.viaDel / 2), "Vía del. " + num(f.viaDel) + " m", 0.05);
      if (f.viaTras) cota(V3(xt, y, -f.viaTras / 2), V3(xt, y, f.viaTras / 2), "Vía tras. " + num(f.viaTras) + " m", 0.05);
      if (f.anchoEspejos) cota(V3(xF - L * 0.36, H * 0.66, -f.anchoEspejos / 2), V3(xF - L * 0.36, H * 0.66, f.anchoEspejos / 2), "Con retrovisores " + num(f.anchoEspejos) + " m", 0.05);
    }
  }
  function rehaceCotas() { for (const l of [...med.children]) { med.remove(l); l.geometry.dispose(); l.material.dispose(); } for (const c of cotas) c.e.remove(); cotas.length = 0; montaCotas(); pintaListaCotas(); pide(); }
  // Cuadrícula en el suelo: cada cuadro, 50 cm (coche; línea gruesa cada metro) o 10 cm (objetos pequeños). Sale con las medidas y también
  // cuando hay figuras en escena, para moverlas (y caminar) con la referencia de los cuadros.
  // Ajustes de la cuadrícula (se cambian en la ficha): color, transparencia, tamaño del cuadro, hasta dónde llega, suelo de color y paredes verticales
  const GR = OBJ.largo > 2.5;                                       // objeto grande (coche) o pequeño (caja)
  const CUAD = { color: "#aeb6bd", color2: "#ffb224", final: "transparente", conDegradado: true, conSuelo: false, conParedes: false, degrada: 0.7, opaco: 0.5, paso: GR ? 1 : 0.1, radio: GR ? 20 : 1.6, suelo: 0.6, colorSuelo: "#3d444b", texSuelo: "",
    fondo: true, lateral: false, zFondo: -(OBJ.ancho / 2 + (GR ? 0.6 : 0.15)), xLateral: -(OBJ.largo / 2 + (GR ? 0.6 : 0.15)), maciza: 1, conMaciza: true, colorPared: "#59626b", alto: GR ? 2.5 : 1.2 };
  function haceCuadro() {
    if (cuadro) { raiz.remove(cuadro); cuadro.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material) { if (q.material.map) q.material.map.dispose(); q.material.dispose(); } }); }
    const L = OBJ.largo, W = OBJ.ancho, paso = CUAD.paso, n = Math.ceil((Math.max(L, W) / 2 + CUAD.radio) / paso), R = n * paso, gruesa = paso >= 0.5 ? 2 : paso >= 0.25 ? 4 : 5, y = YS + 0.004;
    // Cada raya va en trocitos para que el degradado sea redondo: del color primero al segundo y, si se pide, perdiéndose hacia el borde.
    const pos = [], col = [], c1 = new THREE.Color(CUAD.color), pierde = CUAD.final !== "color", c2 = CUAD.final === "transparente" ? c1 : new THREE.Color(CUAD.color2), f0 = Math.min(0.97, CUAD.degrada), liso = !CUAD.conDegradado || f0 >= 0.97, trozos = liso ? 1 : Math.max(2, Math.min(2 * n, 48));
    const tono = (x, z, peso) => { const tt = liso ? 0 : Math.max(0, Math.min(1, (Math.hypot(x, z) / R - f0) / (1 - f0))), k = tt * tt * (3 - 2 * tt); return [c1.r + (c2.r - c1.r) * k, c1.g + (c2.g - c1.g) * k, c1.b + (c2.b - c1.b) * k, peso * (pierde ? 1 - k : 1)]; };
    const raya = (ax, ay, az, bx, by, bz, peso) => { for (let i = 0; i < trozos; i++) { const u = i / trozos, w = (i + 1) / trozos, p = [ax + (bx - ax) * u, ay + (by - ay) * u, az + (bz - az) * u], q = [ax + (bx - ax) * w, ay + (by - ay) * w, az + (bz - az) * w], cp = tono(p[0], p[2], peso), cq = tono(q[0], q[2], peso);
      if (cp[3] < 0.012 && cq[3] < 0.012) continue; pos.push(...p, ...q); col.push(...cp, ...cq); } };
    const peso = (i) => (i % gruesa === 0 ? CUAD.opaco : CUAD.opaco * 0.45);
    for (let i = -n; i <= n; i++) { raya(i * paso, y, -R, i * paso, y, R, peso(i)); raya(-R, y, i * paso, R, y, i * paso, peso(i)); }
    const m = Math.ceil(CUAD.alto / paso), H = m * paso;
    const pared = (fijo, eje) => { for (let i = -n; i <= n; i++) { const a = i * paso; if (eje === "z") raya(a, 0, fijo, a, H, fijo, peso(i)); else raya(fijo, 0, a, fijo, H, a, peso(i)); }
      for (let k = 0; k <= m; k++) { if (eje === "z") raya(-R, k * paso, fijo, R, k * paso, fijo, peso(k)); else raya(fijo, k * paso, -R, fijo, k * paso, R, peso(k)); } };
    if (CUAD.conParedes && CUAD.fondo) pared(CUAD.zFondo, "z"); if (CUAD.conParedes && CUAD.lateral) pared(CUAD.xLateral, "x");
    cuadro = new THREE.Group(); const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gl.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    cuadro.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true })));
    if (CUAD.conSuelo && CUAD.suelo > 0) {                                            // suelo macizo: del color elegido, también con su degradado hacia el borde
      const lz = document.createElement("canvas"); lz.width = lz.height = 256; const g2 = lz.getContext("2d"), gd = g2.createRadialGradient(128, 128, 0, 128, 128, 128), cs = new THREE.Color(CUAD.colorSuelo), rgb = "rgba(" + [cs.r, cs.g, cs.b].map((x) => Math.round(Math.pow(x, 1 / 2.2) * 255)).join(",") + ",";
      gd.addColorStop(0, rgb + CUAD.suelo + ")"); gd.addColorStop(liso || !pierde ? 0.999 : f0, rgb + CUAD.suelo + ")"); gd.addColorStop(1, rgb + (liso || !pierde ? CUAD.suelo : 0) + ")"); g2.fillStyle = gd; g2.fillRect(0, 0, 256, 256);
      const tq = CUAD.texSuelo ? TEX.find((q) => q[0] === CUAD.texSuelo) : null; let tx;
      if (tq) { tx = textura(tq[0]).clone(); tx.repeat.set(2 * R / tq[2], 2 * R / tq[2]); tx.needsUpdate = true; } else { tx = new THREE.CanvasTexture(lz); tx.colorSpace = THREE.SRGBColorSpace; }
      const s = new THREE.Mesh(liso || !pierde || tq ? new THREE.PlaneGeometry(2 * R, 2 * R) : new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: tq ? CUAD.suelo : 1, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = y - 0.001; s.renderOrder = -20; cuadro.add(s); }
    if (CUAD.conParedes && CUAD.conMaciza && CUAD.maciza > 0) {                                           // paredes macizas detrás de su cuadrícula
      const mat = () => new THREE.MeshBasicMaterial({ color: CUAD.colorPared, transparent: CUAD.maciza < 0.99, opacity: CUAD.maciza, side: THREE.DoubleSide, depthWrite: CUAD.maciza >= 0.99 });
      if (CUAD.fondo) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, H), mat()); p.position.set(0, H / 2, CUAD.zFondo - 0.004); p.renderOrder = -20; cuadro.add(p); }
      if (CUAD.lateral) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, H), mat()); p.rotation.y = Math.PI / 2; p.position.set(CUAD.xLateral - 0.004, H / 2, 0); p.renderOrder = -20; cuadro.add(p); } }
    raiz.add(cuadro); pide();
  }
  function ajustesCuadro() {                                      // los mandos de la cuadrícula
    const d = el("div"), fila = (t, ...h) => el("div", { className: "grupo" }, el("span", { textContent: t }), ...h), re = () => haceCuadro();
    const colorDeMando = (clave) => { const c = el("input", { type: "color", value: CUAD[clave] }); c.addEventListener("input", () => { CUAD[clave] = c.value; re(); }); return c; };
    const pulsa = (texto, clave) => bt(texto, (e) => { CUAD[clave] = !CUAD[clave]; e.currentTarget.setAttribute("aria-pressed", String(CUAD[clave])); re(); }, CUAD[clave]);
    const tam = el("select"); for (const [v2, tx] of [[0.05, "5 cm"], [0.1, "10 cm"], [0.25, "25 cm"], [0.5, "50 cm"], [1, "1 m"]]) tam.append(el("option", { value: v2, textContent: tx, selected: Math.abs(v2 - CUAD.paso) < 1e-6 })); tam.addEventListener("change", () => { CUAD.paso = +tam.value; if (CUAD.radio / CUAD.paso > 160) CUAD.radio = CUAD.paso * 160; re(); });
    const rMax = GR ? 100 : 30, rPaso = GR ? 0.5 : 0.1;
    // Cada apartado se pliega con su triangulito y se enciende o apaga con su punto: apagado no se ve, pero guarda sus valores.
    const seccion = (titulo, clave, ...hijos) => { const punto = el("span", { className: "punto" + (CUAD[clave] ? " si" : ""), title: "Encender o apagar" }), dd = el("details", { className: CUAD[clave] ? "" : "apagado" }, el("summary", {}, punto, el("span", { textContent: titulo })), ...hijos);
      punto.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); CUAD[clave] = !CUAD[clave]; punto.classList.toggle("si", CUAD[clave]); dd.classList.toggle("apagado", !CUAD[clave]); re(); }); for (const n of ["pointerdown", "mousedown", "dblclick"]) punto.addEventListener(n, (e) => e.stopPropagation()); return dd; };
    const selSuelo = el("select"); for (const q of TEX) selSuelo.append(el("option", { value: q[0], textContent: q[1], selected: CUAD.texSuelo === q[0] })); selSuelo.addEventListener("change", () => { CUAD.texSuelo = selSuelo.value; re(); pide(3); });
    const col2 = colorDeMando("color2"), fin = el("select"); for (const [k, tx] of [["transparente", "Transparente"], ["color", "Otro color"], ["ambos", "Otro color y transparente"]]) fin.append(el("option", { value: k, textContent: tx, selected: CUAD.final === k }));
    col2.hidden = CUAD.final === "transparente"; fin.addEventListener("change", () => { CUAD.final = fin.value; col2.hidden = CUAD.final === "transparente"; re(); });
    d.append(fila("Color", colorDeMando("color")), fila("Cuadro de", tam), fila("Se ve", ...deslizador(5, 100, 5, Math.round(CUAD.opaco * 100), (x) => { CUAD.opaco = x / 100; re(); }, (x) => x + " %")),
      fila("Llega a", ...deslizador(GR ? 1 : 0.3, rMax, rPaso, CUAD.radio, (x) => { CUAD.radio = Math.min(x, CUAD.paso * 160); re(); }, (x) => num(x, 1) + " m")),
      seccion("Degradado hacia el borde", "conDegradado",
        fila("Empieza al", ...deslizador(0, 95, 5, Math.round(CUAD.degrada * 100), (x) => { CUAD.degrada = x / 100; re(); }, (x) => x + " %")),
        fila("Termina en", fin, col2)),
      seccion("Suelo macizo", "conSuelo",
        fila("Macizo", ...deslizador(5, 100, 5, Math.round(CUAD.suelo * 100), (x) => { CUAD.suelo = x / 100; re(); }, (x) => x + " %")), fila("Color", colorDeMando("colorSuelo")), fila("Textura", selSuelo)),
      seccion("Paredes", "conParedes",
        fila("Poner", pulsa("De fondo", "fondo"), pulsa("Lateral", "lateral")),
        fila("Fondo en", ...deslizador(-rMax, rMax, rPaso, CUAD.zFondo, (x) => { CUAD.zFondo = x; re(); }, (x) => num(x, 1) + " m")),
        fila("Lateral en", ...deslizador(-rMax, rMax, rPaso, CUAD.xLateral, (x) => { CUAD.xLateral = x; re(); }, (x) => num(x, 1) + " m")),
        fila("Alto", ...deslizador(0.5, 6, 0.5, CUAD.alto, (x) => { CUAD.alto = x; re(); }, (x) => num(x, 1) + " m")),
        fila("Macizas", pulsa("Sí", "conMaciza"), ...deslizador(5, 100, 5, Math.round(CUAD.maciza * 100), (x) => { CUAD.maciza = x / 100; re(); }, (x) => x + " %")), fila("Color", colorDeMando("colorPared"))));
    return d;
  }
  // La cuadrícula tiene su botón y su ventana de ajustes. Se enciende sola la primera vez que se abren las referencias o las medidas; después manda el botón.
  const panelCuad = Object.assign(document.createElement("div"), { id: "refCuad", className: "refV", hidden: true }); document.body.appendChild(panelCuad); movible(panelCuad);
  const botonCuad = Object.assign(document.createElement("button"), { type: "button", id: "refCuadricula", textContent: "Cuadrícula" }); botonCuad.setAttribute("aria-pressed", "false"); v.botones.append(botonCuad, botonEd);
  function ponCuadricula(si, ventana) { conCuadro = si; botonCuad.setAttribute("aria-pressed", String(si)); if (si && !cuadro) haceCuadro(); if (ventana != null) panelCuad.hidden = !ventana; pide(); }
  botonCuad.addEventListener("click", () => ponCuadricula(!conCuadro, !conCuadro));
  panelCuad.append(el("div", { className: "cab" }, el("h2", { textContent: "Cuadrícula" }), triangulo(panelCuad), Object.assign(bt("✕", () => { panelCuad.hidden = true; }), { className: "cierra", ariaLabel: "Cerrar" })), ajustesCuadro());
  const cuadriculaPrimeraVez = () => { if (!cuadroAuto) { cuadroAuto = true; ponCuadricula(true); } };
  function montaMedidas() {
    const f = OBJ.ficha || {}, L = OBJ.largo, W = OBJ.ancho, H = OBJ.alto; montadas = true;
    montaCotas();
    // ficha
    const filas = [["Largo", mOcm(f.largo || L)], ["Ancho", mOcm(f.ancho || W)], f.anchoEspejos && ["Ancho con retrovisores", num(f.anchoEspejos) + " m"], ["Alto", mOcm(f.alto || H)], f.batalla && ["Batalla (entre ejes)", num(f.batalla) + " m"],
      f.viaDel && ["Vía delantera / trasera", num(f.viaDel) + " / " + num(f.viaTras) + " m"], f.volDel && ["Voladizo delantero / trasero", cm(f.volDel).replace(" cm", "") + " / " + cm(L - f.volDel - f.batalla)], f.libre && ["Altura libre al suelo", cm(f.libre)],
      f.maletero && ["Maletero", f.maletero + " litros"], f.giro && ["Diámetro de giro (catálogo)", num(f.giro, 1) + " m"], f.giroMedido && ["Giro medido en prueba", f.giroMedido], f.ruedaDentro && ["Ruedas a tope", Math.round(f.ruedaDentro) + "° la de dentro, " + Math.round(f.ruedaFuera) + "° la de fuera"], f.volante && ["Volante, de tope a tope", num(f.volante, 1) + " vueltas"], f.frenada && ["Frenada de 100 a 0 km/h", f.frenada], f.rueda && ["Rueda (diámetro)", cm(f.rueda)], f.neumatico && ["Neumático", f.neumatico], f.repuesto && ["Rueda de repuesto", f.repuesto.hay ? "sí" : "no lleva"], ["Volumen que ocupa (caja)", num((f.largo || L) * (f.ancho || W) * (f.alto || H), L > 2.5 ? 1 : 2) + " m³"], ["Superficie en planta", num((f.largo || L) * (f.ancho || W), L > 2.5 ? 1 : 2) + " m²"]].filter(Boolean);
    const tb = el("table"); for (const [a, b] of filas) tb.append(el("tr", null, el("td", { textContent: a }), el("td", { textContent: b })));
    const ch = el("input", { type: "checkbox", checked: conCuadro }); ch.addEventListener("change", () => { conCuadro = ch.checked; pide(); });
    const pliega = bt(ficha.classList.contains("plegada") ? "▾" : "▴", () => { pliega.textContent = ficha.classList.toggle("plegada") ? "▾" : "▴"; }); pliega.title = "Plegar o desplegar la ficha";
    ficha.append(el("div", { className: "cab" }, el("h2", { textContent: OBJ.nombre }), pliega), tb, el("div", { className: "grupo" }, el("span", { textContent: "Cotas" }), bt("⇄ Al otro lado", () => { ladoCotas = -ladoCotas; rehaceCotas(); }), ...deslizador(10, 100, 5, 100, (x) => { opacoCotas = x / 100; rehaceCotas(); }, (x) => x + " %")), listaCotas);
    pintaListaCotas();
  }
  function medidas(si) {
    conMedidas = si; if (si) cuadriculaPrimeraVez(); if (si && !montadas) montaMedidas(); med.visible = si; ficha.hidden = !si; botonMed.setAttribute("aria-pressed", String(si));
    pide();
  }
  botonMed.addEventListener("click", () => medidas(!conMedidas));

  // ---------- Maniobras (solo coche): círculo de giro y aparcar en línea ----------
  // El coche del visor se mueve de verdad (la página da "mueve"); la trayectoria sale de la batalla y del diámetro de giro de la ficha.
  const man = new THREE.Group(); raiz.add(man); const etqMan = []; let maniobra = null, alcanceMan = 0;
  const FM = OBJ.ficha || {}, puedeManiobrar = ESCOCHE && !!v.mueve && !!FM.giro && !!FM.batalla;
  const xtM = puedeManiobrar ? OBJ.largo / 2 - FM.volDel - FM.batalla : 0;                             // eje trasero, medido desde el centro del coche
  const RrM = puedeManiobrar ? Math.sqrt(Math.pow(FM.giro / 2, 2) - FM.batalla * FM.batalla) - FM.viaDel / 2 : 0;     // radio que describe el centro del eje trasero
  // Dónde está el coche (lo siguen las cotas) y cuánto llevan giradas las ruedas (se saca de cómo cambia el rumbo al avanzar)
  const ejesG = new THREE.Group(); ejesG.visible = false; raiz.add(ejesG); let volante = 0; const ruedasL = [];
  const etqGrados = () => { const e = Object.assign(document.createElement("div"), { className: "refEtq grados", hidden: true }); etqs.appendChild(e); return e; };      // el numerito de grados de cada rueda
  if (puedeManiobrar) {
    const seg = (a, b, color, raya) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), linea(color, raya)); l.computeLineDistances(); l.renderOrder = 67; return l; };
    const xd = xtM + FM.batalla, vt = (FM.viaTras || FM.viaDel) / 2, vd = FM.viaDel / 2, y = 0.035;
    ejesG.add(seg(V3(xtM, y, -vt - 0.35), V3(xtM, y, vt + 0.35), "#aeb6bd", 0.08), seg(V3(xd, y, -vd - 0.35), V3(xd, y, vd + 0.35), "#aeb6bd", 0.08));        // los dos ejes
    for (const s of [1, -1]) { ejesG.add(seg(V3(xd - 0.2, y, s * vd), V3(xd + 1.5, y, s * vd), "#aeb6bd", 0.06));                                              // hacia dónde iría recta
      const g = new THREE.Group(); g.position.set(xd, 0, s * vd); g.add(seg(V3(-0.75, y, 0), V3(1.6, y, 0), "#ffb224", 0.1)); ejesG.add(g); ruedasL.push({ g, s, a: 0, e: etqGrados() }); }      // hacia dónde apunta la rueda
  }
  function mueveC(x, z, g) {
    const fx = Math.cos(pose.g), fz = -Math.sin(pose.g), s = (x - pose.x) * fx + (z - pose.z) * fz; let dg = g - pose.g; while (dg > Math.PI) dg -= 2 * Math.PI; while (dg < -Math.PI) dg += 2 * Math.PI;
    if (drv) volante = drv.vol; else if (Math.abs(s) > 1e-4 && Math.abs(s) < 0.6) { const f = Math.max(-1, Math.min(1, -(dg / s) * RrM)); volante += (f - volante) * 0.35; } else if (!x && !z && !g) volante = volanteFijo;
    const al = alturasCoche(x, z, g, Math.hypot(x - pose.x, z - pose.z) < 0.6 ? pose : null);      // si hay rampas o suelos elevados, el coche sube y se inclina
    pose.x = x; pose.z = z; pose.g = g; pose.y = al.y; pose.cab = al.cab; pose.bal = al.bal; pose.yF = al.yF; pose.yR = al.yR;
    med.position.set(x, al.y, z); med.rotation.set(al.bal, g, al.cab, "YZX"); ejesG.position.set(x, al.y, z); ejesG.rotation.set(al.bal, g, al.cab, "YZX");
    // ángulo de cada rueda delantera (la de dentro de la curva gira más): a la derecha, positivo
    const f = volante, R = Math.abs(f) > 0.03 ? RrM / Math.abs(f) : Infinity, ang = (s2) => (R === Infinity ? 0 : FM.ruedaDentro ? f * (Math.sign(f) * s2 > 0 ? FM.ruedaDentro : FM.ruedaFuera) * Math.PI / 180      // con los ángulos de fábrica si la ficha los trae
      : Math.sign(f) * Math.atan(FM.batalla / (R - Math.sign(f) * s2 * FM.viaDel / 2)));
    for (const r of ruedasL) { const a = ang(r.s); r.g.rotation.y = -a; r.a = a; const tx = Math.round(Math.abs(a) * 180 / Math.PI) + "°"; if (r.e.textContent !== tx) { r.e.textContent = tx; r.e._w = 0; } }
    v.mueve(x, z, g, drv ? volante : undefined, al.y, al.cab, al.bal); if (conPlano) pintaPlano(); roces();      // conduciendo, la página recibe también el volante (para las ruedas)
  }
  let volanteFijo = 0;                                               // dirección puesta a mano desde la página (mando "Dirección"), de -1 a 1
  function ponVolante(f) { volanteFijo = Math.max(-1, Math.min(1, f || 0)); if (!drv && !maniobra) mueveC(pose.x, pose.z, pose.g); pide(); }
  // ¿Toca el coche alguna figura? Se comparan los dos rectángulos vistos desde arriba (el del coche, con su largo y su ancho de carrocería).
  let rozando = [];
  const estorba = (c) => !(c.previa || c.oculta || c.def.suelo || c.def.forma === "cinta" || c.def.contenedor || c.def.id === "suelo_pieza" || c.enMaletero || c.y > 0.3 || c.opt.figura === "cuna");      // lo que cuenta como obstáculo para el coche
  const rectDe = (c) => { const b = c.caja, cg = Math.cos(c.giro), sg = Math.sin(c.giro), lx = (b.min.x + b.max.x) / 2, lz = (b.min.z + b.max.z) / 2; return { cx: c.x + lx * cg + lz * sg, cy: c.z - lx * sg + lz * cg, hx: (b.max.x - b.min.x) / 2, hy: (b.max.z - b.min.z) / 2, g: c.giro }; };
  function tocan(x, z, g, enOrigen) {                                // las figuras que pisaría el coche si estuviera ahí (rectángulos vistos desde arriba)
    const ejes = (q) => [[Math.cos(q), -Math.sin(q)], [Math.sin(q), Math.cos(q)]], A = { c: [x, z], h: [OBJ.largo / 2, OBJ.ancho / 2], e: ejes(g) }, lista = [];
    if (!enOrigen && !x && !z && !g) return lista;
    for (const c of cosas) {
      if (!estorba(c)) continue;
      const r = rectDe(c), B = { c: [r.cx, r.cy], h: [r.hx, r.hy], e: ejes(r.g) }, d = [B.c[0] - A.c[0], B.c[1] - A.c[1]]; let separa = false;
      for (const n of [...A.e, ...B.e]) { const ra = A.h[0] * Math.abs(n[0] * A.e[0][0] + n[1] * A.e[0][1]) + A.h[1] * Math.abs(n[0] * A.e[1][0] + n[1] * A.e[1][1]), rb = B.h[0] * Math.abs(n[0] * B.e[0][0] + n[1] * B.e[0][1]) + B.h[1] * Math.abs(n[0] * B.e[1][0] + n[1] * B.e[1][1]); if (Math.abs(d[0] * n[0] + d[1] * n[1]) > ra + rb) { separa = true; break; } }
      if (!separa) lista.push(c);
    }
    bajosDe.clear(); for (const c of alturasCoche(x, z, g, Math.hypot(x - pose.x, z - pose.z) < 0.6 ? pose : null).rozan) if (!lista.includes(c)) lista.push(c);      // rozar por abajo o dar con un escalón también es chocar
    return lista;
  }
  const nomToque = (c) => c.def.nombre + (bajosDe.has(c) ? " (" + bajosDe.get(c) + ")" : "");
  asientaCoche = () => { if (puedeManiobrar && typeof mueveC === "function") mueveC(pose.x, pose.z, pose.g); };
  function roces() {
    const lista = tocan(pose.x, pose.z, pose.g); for (const c of cosas) c.toca = false; for (const c of lista) c.toca = true;
    rozando = lista; if (infoRoce) { infoRoce.textContent = lista.length ? "Toca: " + lista.map(nomToque).join(", ") : ""; }
  }
  let infoRoce = null;
  const ladoManSigno = () => 1;
  let ladoMan = 1;                                                // 1: bordillo (o giro) a la derecha del coche; -1: lo mismo visto en espejo, al otro lado
  function poseEje(rx, rz, psi) { mueveC(rx - xtM * Math.cos(psi), ladoMan * (rz - xtM * Math.sin(psi)), -ladoMan * psi); }           // coloca el coche a partir de su eje trasero y su rumbo
  function circulo(cx, cz, r, raya, color = "#ffb224") { const p = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; p.push(V3(cx + Math.cos(a) * r, 0.012, cz + Math.sin(a) * r)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), linea(color, raya)); l.computeLineDistances(); l.renderOrder = 65; man.add(l); }
  function rotulo(x, y, z, texto) { const e = Object.assign(document.createElement("div"), { className: "refEtq cota fina", textContent: texto }), palo = Object.assign(document.createElement("div"), { className: "refPalo" }); etqs.append(palo, e); etqMan.push({ e, palo, p: V3(x, y, z) }); }
  let cajaP = null;                                                 // el recuadro que ocupa el objeto en pantalla, una vez por fotograma
  function cajaPantalla() {
    if (cajaP) return cajaP; const cg = Math.cos(pose.g), sg = Math.sin(pose.g); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const lx of [-OBJ.largo / 2, OBJ.largo / 2]) for (const lz of [-OBJ.ancho / 2, OBJ.ancho / 2]) for (const y of [0, OBJ.alto]) { pp.set((pose.x + lx * cg + lz * sg) * M, y * M, (pose.z - lx * sg + lz * cg) * M).project(camara); const sx = (pp.x + 1) / 2 * innerWidth, sy = (1 - pp.y) / 2 * innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    return (cajaP = [x0, y0, x1, y1]);
  }
  function ponRotulo(q) {                                           // el rótulo sale del objeto: arriba o abajo de su recuadro, con un palito hasta el punto del que habla
    pp.set(q.p.x * M, q.p.y * M, q.p.z * ladoMan * M).project(camara); if (pp.z > 1 || Math.abs(pp.x) > 1.15 || Math.abs(pp.y) > 1.15) { q.e.hidden = q.palo.hidden = true; return; }
    q.e.hidden = false; if (!q.e._w) q.e._w = q.e.offsetWidth; const ax = (pp.x + 1) / 2 * innerWidth, ay = (1 - pp.y) / 2 * innerHeight, w = (q.e._w || 120) / 2 + 3, c = cajaPantalla(), arriba = 104, abajo = innerHeight - 160;
    let sx = Math.max(w + 6, Math.min(innerWidth - w - 6, ax)), sy = ay - 44;
    if (sx + w > c[0] - 8 && sx - w < c[2] + 8 && sy + 12 > c[1] - 8 && sy - 12 < c[3] + 8) sy = (ay - c[1] < c[3] - ay || c[3] + 22 > abajo) && c[1] - 22 > arriba ? c[1] - 22 : c[3] + 22;      // caería sobre el objeto: por encima o por debajo de él
    sy = Math.max(arriba, Math.min(abajo, sy)); let n = 0; const dir = sy < ay ? -1 : 1;
    while (n++ < 10 && puestas.some((p) => Math.abs(p[0] - sx) < p[2] + w && Math.abs(p[1] - sy) < 23)) sy += 23 * dir;
    puestas.push([sx, sy, w]); q.e.style.transform = "translate(-50%, -50%) translate(" + sx.toFixed(1) + "px, " + sy.toFixed(1) + "px)";
    const dx = sx - ax, dy = sy - ay, L = Math.hypot(dx, dy); q.palo.hidden = L < 16; q.palo.style.width = L.toFixed(1) + "px"; q.palo.style.transform = "translate(" + ax.toFixed(1) + "px, " + ay.toFixed(1) + "px) rotate(" + Math.atan2(dy, dx).toFixed(4) + "rad)";
  }
  // Conducir a mano: el coche avanza o retrocede con el volante donde se ponga (hasta el tope real), y deja su rastro en el suelo.
  let drv = null, repro = null, calculando = null; const teclas = {};
  // ---------- El coche del visor como una pieza más: un clic lo elige; elegido, se arrastra, se gira con el pomo o con el teclado ----------
  function enUso() { return cosas.length > 0 || !panelEd.hidden || !panelMan.hidden || !panel.hidden; }      // solo mientras se monta algo: en el visor "a secas" arrastrar sobre el coche sigue girando la vista
  function puedeCoche() { return cocheListo && puedeManiobrar && !drv && !repro && !(maniobra && maniobra.paso) && !document.pointerLockElement && enUso() && (!v.libre || v.libre()); }
  function cocheEn() {                                              // ¿apunta el rayo (ya puesto con apunta) a la caja del coche del visor?
    const o = rayo.ray.origin, d = rayo.ray.direction, cg = Math.cos(pose.g), sg = Math.sin(pose.g);
    const L = (x, y, z) => [(x / M - pose.x) * cg - (z / M - pose.z) * sg, y / M, (x / M - pose.x) * sg + (z / M - pose.z) * cg];
    const a = L(o.x, o.y, o.z), b = L(o.x + d.x, o.y + d.y, o.z + d.z), dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const mn = [-OBJ.largo / 2, 0.04, -OBJ.ancho / 2], mx = [OBJ.largo / 2, OBJ.alto || 1.4, OBJ.ancho / 2]; let t0 = 0, t1 = Infinity;
    for (let i = 0; i < 3; i++) { if (Math.abs(dir[i]) < 1e-9) { if (a[i] < mn[i] || a[i] > mx[i]) return false; continue; } let u = (mn[i] - a[i]) / dir[i], w = (mx[i] - a[i]) / dir[i]; if (u > w) [u, w] = [w, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, w); if (t0 > t1) return false; }
    return true;
  }
  function eligeCoche(si) { si = !!si && puedeManiobrar; if (si === cocheSel) return; cocheSel = si; if (si && (sel.length || elegida)) { sel = []; elegida = null; firmaSel = null; pintaPanel(); } pintaBarraCoche(); pintaPlano(); pide(); }
  function ejesVista() {                                             // hacia dónde quedan "derecha" y "lejos" según se mira, redondeado a los ejes de la cuadrícula
    const m = camara.matrixWorld.elements, rx = m[0], rz = m[2], fx = -m[8], fz = -m[10], R = Math.abs(rx) >= Math.abs(rz) ? [Math.sign(rx) || 1, 0] : [0, Math.sign(rz) || 1], U = R[0] ? [0, Math.sign(fz) || -1] : [Math.sign(fx) || 1, 0]; return [R, U];
  }
  function empujaCoche(dr, du, paso) { const [R, U] = ejesVista(); colocaCoche(Math.round((pose.x + (dr * R[0] + du * U[0]) * paso) * 1000) / 1000, Math.round((pose.z + (dr * R[1] + du * U[1]) * paso) * 1000) / 1000, pose.g * 180 / Math.PI, true); }
  function giraCoche(grados) { colocaCoche(pose.x, pose.z, Math.round((pose.g * 180 / Math.PI + grados) * 10) / 10, true); }
  const barraC = el("div", { id: "refCoche", hidden: true }); document.body.appendChild(barraC);
  function pintaBarraCoche() {
    barraC.hidden = !cocheSel || !!drv || !!repro; barraC.textContent = ""; barraC._r = null; if (barraC.hidden) return;
    const mini = (tx, hace, tit) => Object.assign(bt(tx, hace), { className: "mini", title: tit });
    const gr = Math.round(pose.g * 180 / Math.PI), [r, o] = deslizador(-180, 180, 1, gr, (x) => colocaCoche(pose.x, pose.z, x, true), (x) => x + "°"); barraC._r = r; barraC._o = o;
    barraC.append(el("b", { textContent: "Coche" }),
      mini("←", (e) => empujaCoche(-1, 0, e.shiftKey ? 1 : 0.1), "Moverlo 10 cm a la izquierda de como lo miras (con Mayús, 1 m). También con las flechas del teclado"), mini("↑", (e) => empujaCoche(0, 1, e.shiftKey ? 1 : 0.1), "Alejarlo 10 cm"),
      mini("↓", (e) => empujaCoche(0, -1, e.shiftKey ? 1 : 0.1), "Acercarlo 10 cm"), mini("→", (e) => empujaCoche(1, 0, e.shiftKey ? 1 : 0.1), "Moverlo 10 cm a la derecha"),
      mini("↺", (e) => giraCoche(e.shiftKey ? 45 : 5), "Girarlo 5° a la izquierda (con Mayús, 45°). También con la tecla Q"), mini("↻", (e) => giraCoche(e.shiftKey ? -45 : -5), "Girarlo 5° a la derecha. También con la tecla E"), r, o,
      Object.assign(bt("A su sitio", () => { quitaManiobra(); pintaBarraCoche(); }), { title: "Devuelve el coche a donde se escaneó" }), Object.assign(bt("Conducir", () => conduce(true)), { title: "Llevarlo con el teclado, visto desde detrás" }));
  }
  // Con algo elegido (el coche o figuras): las flechas lo mueven según se mira y Q / E lo giran
  addEventListener("keydown", (e) => {
    if (drv || repro || e.ctrlKey || e.metaKey || e.altKey) return; const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; if (v.caminando && v.caminando()) return;
    const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], k = e.key.toLowerCase(), g = k === "q" ? 1 : k === "e" ? -1 : 0; if (!f && !g) return;
    const hay = sel.length ? sel : (elegida ? [elegida] : []); if (!cocheSel && !hay.length) return; e.preventDefault();
    const paso = (e.shiftKey ? 1 : 0.1) * (OBJ.largo > 2.5 ? 1 : 0.5);
    if (cocheSel) { if (f) empujaCoche(f[0], f[1], paso); else giraCoche(g * (e.shiftKey ? 45 : 5)); }
    else { if (f) flecha(f[0], f[1], paso); else giraSel(g * (e.shiftKey ? 45 : 5) * Math.PI / 180); pintaPanel(); }
  });

  // ---------- Rastros: el dibujo en el suelo de una maniobra ----------
  const matRastro = (color, op, raya) => (raya ? new THREE.LineDashedMaterial({ color, dashSize: raya, gapSize: raya * 0.8, transparent: true, opacity: op, depthTest: false }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, depthTest: false }));
  const rastros = new THREE.Group(); raiz.add(rastros);
  function haceRastro(pts, color) {                               // por dónde va el centro (a trazos, marcha atrás), por dónde barren las cuatro esquinas y cómo queda el coche en cada cambio de marcha y al final
    const g = new THREE.Group(), hl = OBJ.largo / 2, ha = OBJ.ancho / 2, y = 0.022;
    const esquina = (p, sx, sz) => { const cg = Math.cos(p[2]), sg = Math.sin(p[2]); return V3(p[0] + sx * hl * cg + sz * ha * sg, y, p[1] - sx * hl * sg + sz * ha * cg); };
    const lin = (ps, mat, orden) => { if (ps.length < 2) { mat.dispose(); return; } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ps), mat); if (mat.isLineDashedMaterial) l.computeLineDistances(); l.renderOrder = orden; g.add(l); };
    let tramo = [], marcha = 0; const cierra = () => lin(tramo, matRastro(color, 0.95, marcha < 0 ? 0.16 : 0), 66);
    for (const p of pts) { const m = p[3] || marcha || 1; if (tramo.length && m !== marcha) { cierra(); tramo = [tramo[tramo.length - 1]]; } marcha = m; tramo.push(V3(p[0], y, p[1])); }
    cierra();
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) lin(pts.map((p) => esquina(p, sx, sz)), matRastro(color, 0.3), 63);
    const caja = (p, op) => lin([esquina(p, 1, 1), esquina(p, 1, -1), esquina(p, -1, -1), esquina(p, -1, 1), esquina(p, 1, 1)], matRastro(color, op), 64);
    for (let i = 1; i < pts.length - 1; i++) if (pts[i][3] && pts[i + 1][3] && pts[i][3] !== pts[i + 1][3]) caja(pts[i], 0.6);
    if (pts.length > 1) caja(pts[pts.length - 1], 0.9);
    return g;
  }
  function quitaRastro(g) { rastros.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }

  // ---------- Memorias: las maniobras guardadas (se quedan en este navegador) ----------
  const CLAVE_MEM = "visor3d.maniobras:" + location.pathname.replace(/index\.html$/, ""), COL_MEM = ["#4fd08a", "#5aa9ff", "#ff6b5e", "#c58bff", "#ffd84d", "#59d8d0", "#ff9ecb"];
  let memorias = [], cuentaMem = 0, vivo = null; const dibujos = new Map();
  try { memorias = JSON.parse(localStorage.getItem(CLAVE_MEM) || "[]").filter((m) => m && Array.isArray(m.pts) && m.pts.length > 1); for (const m of memorias) m.ve = false; cuentaMem = memorias.reduce((a, m) => Math.max(a, m.n || 0), 0); } catch (err) { memorias = []; }
  function guardaMems() { try { localStorage.setItem(CLAVE_MEM, JSON.stringify(memorias)); } catch (err) { /* sin sitio en el navegador */ } }
  function pintaRastros() { for (const g of dibujos.values()) quitaRastro(g); dibujos.clear(); for (const m of memorias) if (m.ve) { const g = haceRastro(m.pts, m.color); rastros.add(g); dibujos.set(m.n, g); } pide(); }
  const datosDe = (r) => (r.maniobras || 0) + (r.maniobras === 1 ? " maniobra" : " maniobras") + " · " + num(r.largo || 0, 1) + " m" + (r.tiempo ? " · unos " + r.tiempo + " s" : "") + (r.toques ? " · " + r.toques + (r.toques === 1 ? " toque" : " toques") : "");
  function anotaMem(pts, extra) {
    const n = ++cuentaMem, m = Object.assign({ n, nombre: "Maniobra " + n, color: COL_MEM[(n - 1) % COL_MEM.length], ve: true, pts: pts.map((p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000, Math.round(p[2] * 1e4) / 1e4, p[3] || 0]) }, extra);
    memorias.push(m); guardaMems(); pintaRastros(); pintaBotonesMan(); return m;
  }

  // ---------- Conducir: flechas o W A S D, visto desde detrás, dejando rastro; lo que hay en la escena no se atraviesa ----------
  const CAMS = [["detras", "detrás"], ["arriba", "desde arriba"], ["libre", "libre"]]; let camCond = "detras", distCond = 7.5; const ptoCam = new THREE.Vector3();
  const hud = el("div", { id: "refHud", hidden: true }), pads = el("div", { id: "refPads", hidden: true }), hudTx = el("span", { className: "dato" }); document.body.append(hud, pads);
  const botonCam = Object.assign(bt("", () => { if (!drv) return; if (drv.cam === "detras" && drv.mano) drv.mano = false; else { drv.cam = CAMS[(CAMS.findIndex((c) => c[0] === drv.cam) + 1) % CAMS.length][0]; drv.mano = false; } ponCamCond(); pintaHud(true); }), { title: "Cambia desde dónde se ve: detrás del coche, desde arriba o libre. Arrastrando sobre la escena la giras a tu gusto sin dejar de conducir; este botón (o la tecla C) la devuelve detrás" });
  const botonReb = Object.assign(bt("↶ Rebobinar", () => {}), { title: "Mantenlo pulsado (o la tecla R): el coche desanda lo grabado. Sirve para volver a antes de un toque y seguir desde ahí, sin que el vaivén cuente" }); botonReb.style.touchAction = "none";
  botonReb.addEventListener("pointerdown", (e) => { e.preventDefault(); if (drv) drv.rebob = true; }); for (const n of ["pointerup", "pointercancel", "pointerleave"]) botonReb.addEventListener(n, () => { if (drv) drv.rebob = false; });
  function recuenta(r) {                                              // tras rebobinar: metros, cambios de marcha y toques de lo que queda grabado
    const antes = r.largo; let largo = 0, cambios = 0, g = 0; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; largo += Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[3]) { if (g && b[3] !== g) cambios++; g = b[3]; } }
    r.largo = largo; r.cambios = cambios; r.marcha = g; if (antes > 0.01) r.seg *= largo / antes; r.tq = (r.tq || []).filter((q) => q[0] <= largo + 1e-6); r.toques = r.tq.length; r.con = [...new Set(r.tq.flatMap((q) => q[1]))];
  }
  hud.append(el("b", { textContent: "Conduciendo" }), hudTx, botonCam, botonReb, Object.assign(bt("Guardar", () => guardaManiobra()), { title: "Guarda esta maniobra con su rastro y empieza otra desde aquí" }),
    Object.assign(bt("Empezar aquí", () => { if (drv) { nuevaGrabacion(); pista("La maniobra empieza a contar desde aquí"); } }), { title: "Borra el rastro de ahora: la maniobra empieza donde está el coche" }), Object.assign(bt("Salir", () => conduce(false)), { className: "quita", title: "Dejar de conducir (Esc). El coche se queda donde está" }));
  { const pad = (tx, pone, tit) => { const b = el("button", { type: "button", textContent: tx, title: tit }); b.style.touchAction = "none"; const fin = () => { if (drv) pone(0); b.classList.remove("on"); };
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); if (drv) pone(1); b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } }); b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin); b.addEventListener("contextmenu", (e) => e.preventDefault()); return b; };
    pads.append(el("div", {}, pad("◀", (s) => { drv.pad.izq = s; }, "Volante a la izquierda"), pad("▶", (s) => { drv.pad.der = s; }, "Volante a la derecha")), el("div", {}, pad("▼", (s) => { drv.pad.atras = s; }, "Marcha atrás"), pad("▲", (s) => { drv.pad.gas = s; }, "Avanzar"))); }
  const botonCond = Object.assign(document.createElement("button"), { type: "button", id: "refConducir", textContent: "Conducir", title: "Llevar el coche con el teclado (flechas o W A S D), visto desde detrás" }); botonCond.setAttribute("aria-pressed", "false"); botonCond.addEventListener("click", () => conduce(!drv));
  if (puedeManiobrar) { const cam = document.getElementById("caminar"); if (cam && cam.parentNode === v.botones) cam.after(botonCond); else v.botones.append(botonCond); }
  function ponCamCond() { if (!drv) return; mandos.enableRotate = drv.cam === "arriba" ? false : drv.giraAntes; mandos.enablePan = false; }
  // Conduciendo con la cámara de detrás, arrastrar la gira alrededor del coche: desde ahí va enganchada al coche (se mueve y gira con él) con el ángulo que le des.
  // Los mandos son siempre los del coche (adelante es el morro), se mire desde donde se mire.
  mandos.addEventListener("start", () => { if (drv && drv.cam === "detras" && !drv.mano) { drv.mano = true; drv.camG = pose.g; pintaHud(true); } });
  function pintaHud(todo) { if (!drv) return; const r = resumen(drv.rec); hudTx.textContent = "● Grabando · " + datosDe(r) + " · " + num(Math.abs(drv.vel) * 3.6, 0) + " km/h" + (drv.vel < -0.01 ? " atrás" : ""); if (todo) botonCam.textContent = "Cámara: " + (drv.cam === "detras" && drv.mano ? "girada ↩" : CAMS.find((c) => c[0] === drv.cam)[1]); }
  const resumen = (r) => ({ largo: r.largo, maniobras: r.largo > 0.05 ? r.cambios + 1 : 0, toques: r.toques, con: r.con ? r.con.slice() : [], seg: Math.round(r.seg) });
  function nuevaGrabacion() { if (vivo) { quitaRastro(vivo); vivo = null; } drv.rec = { pts: [[pose.x, pose.z, pose.g, 0]], largo: 0, cambios: 0, marcha: 0, toques: 0, seg: 0 }; pintaHud(); pide(); }
  function guardaManiobra(callada) {
    if (!drv || (drv.rec.largo < 0.5 && !drv.rec.toques)) { if (!callada) pista("Todavía no has movido el coche"); return null; }
    const m = anotaMem(drv.rec.pts, resumen(drv.rec)); if (!callada) pista("Guardada «" + m.nombre + "»: " + datosDe(m)); nuevaGrabacion(); return m;
  }
  function conduce(si) {
    if (repro) paraRepro(); if (drv) dejaDeConducir(); if (rul) cierraRuleta(); if (herr) dejaHerr(true);
    if (!si || !puedeManiobrar) { pintaBotonesMan(); return; }
    if (v.caminando && v.caminando()) { const b = document.getElementById("caminar"); if (b) b.click(); }
    if (maniobra && maniobra.tipo !== "colocado") quitaManiobra();
    eligeCoche(false); if (sel.length || elegida) elige(null);
    ladoMan = 1; man.scale.z = 1; maniobra = { tipo: "conducir", paso: null, queda: true, dur: 0, t0: 0 }; const psi = -pose.g;
    drv = { rx: pose.x + xtM * Math.cos(psi), rz: pose.z + xtM * Math.sin(psi), psi, vol: 0, vel: 0, pad: { gas: 0, atras: 0, izq: 0, der: 0 }, t: performance.now(), cam: camCond, dist: distCond, mano: false, camG: 0, giraAntes: mandos.enableRotate, panAntes: mandos.enablePan,
      ignora: new Set(tocan(pose.x, pose.z, pose.g, true)), rec: null, toqueT: 0, pintaT: 0, rebob: false };
    nuevaGrabacion(); alcanceMan = Math.max(alcanceMan, Math.hypot(pose.x, pose.z) + 14); if (v.amplia) v.amplia(alcanceMan);
    ponCamCond(); hud.hidden = false; pads.hidden = !(v.MOVIL || matchMedia("(pointer: coarse)").matches); botonCond.setAttribute("aria-pressed", "true"); v.botones.style.display = "none"; document.body.classList.add("refConduce");
    pintaHud(true); pintaBotonesMan(); pintaBarraCoche();
    pista(pads.hidden ? "Flechas o W A S D para conducir · Espacio frena · Mayús corre · arrastra para mirar alrededor · Esc sale" : "Izquierda: volante · Derecha: avanzar y marcha atrás");
    bucleConduce();
  }
  function dejaDeConducir() {
    if (!drv) return; const grabada = guardaManiobra(true); if (vivo) { quitaRastro(vivo); vivo = null; }
    if (grabada) { const pl = plazaMeta(), mt = pl && metaDe(pl), dentro = mt && Math.hypot(pose.x - mt.x, pose.z - mt.z) < 0.6 && Math.abs(Math.sin(pose.g - mt.g)) < 0.2;      // lo grabado: si chocó no vale, y con qué
      veredicto = { ok: !grabada.toques, texto: "Grabada «" + grabada.nombre + "»: " + grabada.maniobras + (grabada.maniobras === 1 ? " maniobra" : " maniobras") + ", " + num(grabada.largo, 1) + " m. " + (grabada.toques ? "Chocó " + grabada.toques + (grabada.toques === 1 ? " vez" : " veces") + (grabada.con && grabada.con.length ? " (" + grabada.con.join(", ") + ")" : "") + ": no vale." : "Sin tocar nada: vale.") + (pl ? (dentro ? " El coche ha quedado dentro de la plaza." : " El coche no ha quedado dentro de la plaza.") : "") };
      pista(veredicto.texto); }
    mandos.enableRotate = drv.giraAntes; mandos.enablePan = drv.panAntes; camCond = drv.cam; distCond = drv.dist; drv = null; for (const k in teclas) teclas[k] = false;
    if (maniobra && maniobra.tipo === "conducir") maniobra.tipo = "colocado"; hud.hidden = true; pads.hidden = true; botonCond.setAttribute("aria-pressed", "false"); v.botones.style.display = ""; document.body.classList.remove("refConduce");
    mueveC(pose.x, pose.z, pose.g); pintaBotonesMan(); pintaBarraCoche(); pide();
  }
  function tapaDetras(dist) {                                        // a cuántos metros por detrás del coche hay algo alto (pared, columna, furgoneta) que taparía la vista
    const ux = -Math.cos(pose.g), uz = Math.sin(pose.g); let cerca = Infinity;
    for (const c of cosas) {
      if (!estorba(c) || !c.caja || c.caja.max.y - c.caja.min.y < 1.7) continue; const r = rectDe(c), cg = Math.cos(r.g), sg = Math.sin(r.g), dx = pose.x - r.cx, dz = pose.z - r.cy;
      const o = [dx * cg - dz * sg, dx * sg + dz * cg], u = [ux * cg - uz * sg, ux * sg + uz * cg], h = [r.hx, r.hy]; let t0 = 0, t1 = dist, fuera = false;
      for (let i = 0; i < 2; i++) { if (Math.abs(u[i]) < 1e-9) { if (Math.abs(o[i]) > h[i]) { fuera = true; break; } continue; } let a = (-h[i] - o[i]) / u[i], b = (h[i] - o[i]) / u[i]; if (a > b) { const s = a; a = b; b = s; } t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) { fuera = true; break; } }
      if (!fuera && t0 > 0.05) cerca = Math.min(cerca, t0);
    }
    return cerca;
  }
  function bucleConduce() {
    if (!drv) return; requestAnimationFrame(bucleConduce); const d = drv, ahora = performance.now(), dt = Math.min(0.05, (ahora - d.t) / 1000); d.t = ahora;
    const a = document.activeElement, escribe = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== "range", T = (k) => (!escribe && teclas[k] ? 1 : 0);
    const gas = Math.sign(d.pad.gas - d.pad.atras + (T("arrowup") || T("w")) - (T("arrowdown") || T("s"))), giro = Math.sign(d.pad.der - d.pad.izq + (T("arrowright") || T("d")) - (T("arrowleft") || T("a")));
    if (giro) d.vol = Math.max(-1, Math.min(1, d.vol + giro * dt * 1.7)); else if (d.vol && Math.abs(d.vel) > 0.05) d.vol -= Math.sign(d.vol) * Math.min(Math.abs(d.vol), dt * 0.9);      // al soltar, el volante vuelve solo mientras el coche anda
    const tope = gas > 0 ? (T("shift") ? 5 : 2.2) : gas < 0 ? -1.6 : 0;
    if (T(" ")) d.vel -= Math.sign(d.vel) * Math.min(Math.abs(d.vel), dt * 9);
    else if (d.vel < tope) d.vel = Math.min(tope, d.vel + dt * (d.vel < 0 ? (gas > 0 ? 6 : 3) : 2.4)); else if (d.vel > tope) d.vel = Math.max(tope, d.vel - dt * (d.vel > 0 ? (gas < 0 ? 6 : 3) : 2.4));
    let movido = false;
    if (d.rebob || T("r")) {                                        // rebobinar: desanda lo grabado a 3 m/s; lo desandado (y sus toques) deja de contar
      d.vel = 0; d.vol = 0; const r = d.rec; let queda = dt * 3, algo = false;
      while (queda > 1e-9 && r.pts.length > 1) { const u = r.pts[r.pts.length - 1], a = r.pts[r.pts.length - 2], L = Math.hypot(u[0] - a[0], u[1] - a[1]);
        if (L <= queda) { r.pts.pop(); queda -= L; } else { const k = 1 - queda / L, dg = Math.atan2(Math.sin(u[2] - a[2]), Math.cos(u[2] - a[2])); u[0] = a[0] + (u[0] - a[0]) * k; u[1] = a[1] + (u[1] - a[1]) * k; u[2] = a[2] + dg * k; queda = 0; } algo = true; }
      if (algo) { const u = r.pts[r.pts.length - 1]; recuenta(r); d.psi = -u[2]; d.rx = u[0] + xtM * Math.cos(d.psi); d.rz = u[1] + xtM * Math.sin(d.psi); mueveC(u[0], u[1], u[2]); if (vivo) { quitaRastro(vivo); vivo = null; } if (r.pts.length > 1) { vivo = haceRastro(r.pts, "#ffb224"); rastros.add(vivo); } movido = true; }
    }
    else if (Math.abs(d.vel) > 0.01) {
      const ds = d.vel * dt, psi = d.psi + ds * d.vol / RrM, rx = d.rx + ds * Math.cos(psi), rz = d.rz + ds * Math.sin(psi), x = rx - xtM * Math.cos(psi), z = rz - xtM * Math.sin(psi), g = -psi;
      const ahi = tocan(x, z, g, true), choca = ahi.filter((c) => !d.ignora.has(c));
      if (choca.length) {                                           // no se atraviesa: el coche se para y cuenta como un toque
        if (ahora - d.toqueT > 700) { d.rec.toques++; d.rec.con = d.rec.con || []; for (const c of choca) if (!d.rec.con.includes(c.def.nombre)) d.rec.con.push(c.def.nombre); (d.rec.tq = d.rec.tq || []).push([d.rec.largo, choca.map((c) => c.def.nombre)]); pista("Toca: " + choca.map(nomToque).join(", ") + " · mantén R o «Rebobinar» para volver a antes del toque"); } d.toqueT = ahora; d.vel = 0; for (const c of choca) c.toca = true; movido = true;
      } else {
        d.psi = psi; d.rx = rx; d.rz = rz; mueveC(x, z, g); movido = true; if (d.ignora.size) for (const c of [...d.ignora]) if (!ahi.includes(c)) d.ignora.delete(c);
        const r = d.rec, m = Math.sign(ds), u = r.pts[r.pts.length - 1]; r.largo += Math.abs(ds); r.seg += dt; if (r.marcha && m !== r.marcha) r.cambios++; r.marcha = m;
        if (Math.hypot(u[0] - x, u[1] - z) > 0.08 || m !== u[3]) { r.pts.push([x, z, g, m]); if (r.pts.length > 3000) r.pts.splice(1, 1); if (vivo) quitaRastro(vivo); vivo = haceRastro(r.pts, "#ffb224"); rastros.add(vivo); }
        alcanceMan = Math.max(alcanceMan, Math.hypot(x, z) + 14); if (v.amplia) v.amplia(alcanceMan);
      }
    } else if (giro) { mueveC(pose.x, pose.z, pose.g); movido = true; }
    // la cámara
    const tx = pose.x * M, tz = pose.z * M; let quiero = null;
    if (d.cam === "detras" && d.mano) {                            // girada a mano: enganchada al coche, conserva el ángulo que le has dado
      const dg = pose.g - d.camG, ox = camara.position.x - mandos.target.x, oy = camara.position.y - mandos.target.y, oz = camara.position.z - mandos.target.z; d.camG = pose.g;
      if (dg || tx !== mandos.target.x || tz !== mandos.target.z) { const c = Math.cos(dg), s = Math.sin(dg); mandos.target.set(tx, mandos.target.y, tz); camara.position.set(tx + ox * c + oz * s, mandos.target.y + oy, tz - ox * s + oz * c); movido = true; }
    }
    else if (d.cam === "detras") {
      const alto = d.dist * 0.4 + 0.7, libre = Math.max(0.6, Math.min(d.dist, tapaDetras(d.dist) - 0.5)), sube = libre < d.dist ? Math.sqrt(Math.max(alto * alto, d.dist * d.dist + alto * alto - libre * libre)) : alto;      // con una pared detrás, la cámara se queda de este lado y mira desde más arriba
      quiero = ptoCam.set(tx - Math.cos(pose.g) * libre * M, sube * M, tz + Math.sin(pose.g) * libre * M); mandos.target.set(tx, 0.8 * M, tz); }
    else if (d.cam === "arriba") { quiero = ptoCam.set(tx - 0.03, d.dist * 2.4 * M, tz); mandos.target.set(tx, 0, tz); }
    else { const dx = tx - mandos.target.x, dz = tz - mandos.target.z; if (dx || dz) { mandos.target.x = tx; mandos.target.z = tz; camara.position.x += dx; camara.position.z += dz; movido = true; } }
    if (quiero && camara.position.distanceToSquared(quiero) > 1e-5) { camara.position.lerp(quiero, 1 - Math.exp(-dt * 4.5)); movido = true; }
    if (movido) { mandos.update(); pide(); }
    if (ahora - d.pintaT > 250) { d.pintaT = ahora; pintaHud(); }
  }
  lienzo.addEventListener("wheel", (e) => { if (!drv || drv.cam === "libre") return; e.preventDefault(); e.stopImmediatePropagation();
    if (drv.cam === "detras" && drv.mano) { const o = camara.position.clone().sub(mandos.target), L = o.length() / M, n = Math.max(2, Math.min(60, L * (e.deltaY > 0 ? 1.12 : 1 / 1.12))); camara.position.copy(mandos.target).addScaledVector(o, n / L); mandos.update(); pide(); return; }
    drv.dist = Math.max(3, Math.min(45, drv.dist * (e.deltaY > 0 ? 1.12 : 1 / 1.12))); }, { capture: true, passive: false });      // conduciendo, la rueda acerca y aleja la cámara que sigue al coche
  addEventListener("keydown", (e) => {
    if (!drv) return; const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== "range") return; const k = e.key.toLowerCase();
    if (k === "escape") { conduce(false); return; }
    if (k === "c" && !e.ctrlKey && !e.metaKey) { botonCam.click(); return; }
    if (/^(arrow(up|down|left|right)|[wasdr]| |shift)$/.test(k)) { teclas[k] = true; if (k !== "shift") e.preventDefault(); }
  }, true);
  addEventListener("keyup", (e) => { teclas[e.key.toLowerCase()] = false; }, true); addEventListener("blur", () => { for (const k in teclas) teclas[k] = false; });

  // ---------- Repetir una maniobra guardada: el coche la recorre ----------
  function paraRepro() { repro = null; pintaBotonesMan(); pintaBarraCoche(); }
  function reproduce(m) {
    if (drv) dejaDeConducir(); if (repro) paraRepro(); if (!puedeManiobrar || !m || m.pts.length < 2) return;
    if (maniobra && maniobra.tipo !== "colocado") quitaManiobra();
    if (!maniobra) { ladoMan = 1; man.scale.z = 1; maniobra = { tipo: "colocado", paso: null, queda: true, dur: 0, t0: 0 }; }
    eligeCoche(false); if (!m.ve) { m.ve = true; pintaRastros(); }
    const n = m.pts.length, ac = [0]; for (let i = 1; i < n; i++) ac.push(ac[i - 1] + Math.hypot(m.pts[i][0] - m.pts[i - 1][0], m.pts[i][1] - m.pts[i - 1][1]));
    const r = repro = { m, ac, s: 0, i: 1, t: performance.now(), espera: 0.5, hecho: {} }; ultRepro = m; mueveC(m.pts[0][0], m.pts[0][1], m.pts[0][2]);
    alcanceMan = Math.max(alcanceMan, ...m.pts.map((p) => Math.hypot(p[0], p[1]) + 10)); if (v.amplia) v.amplia(alcanceMan); pintaBotonesMan(); pintaBarraCoche();
    (function late() {
      if (repro !== r) return; requestAnimationFrame(late); const ahora = performance.now(), dt = Math.min(0.05, (ahora - r.t) / 1000); r.t = ahora;
      if (r.pausa) { /* parada a mano: se queda donde está */ }
      else if (r.espera > 0) r.espera -= dt;
      else { r.s += dt * ((m.pts[r.i][3] || 1) < 0 ? 1.2 : 2.0);      // marcha atrás, más despacio
        while (r.i < n - 1 && ac[r.i] <= r.s) { const cambia = m.pts[r.i][3] && m.pts[r.i + 1][3] && m.pts[r.i][3] !== m.pts[r.i + 1][3]; if (cambia && !r.hecho[r.i]) { r.hecho[r.i] = 1; r.s = ac[r.i]; r.espera = 0.7; break; } r.i++; } }      // en cada cambio de marcha se para un momento
      const a = m.pts[r.i - 1], b = m.pts[r.i], L = ac[r.i] - ac[r.i - 1], u = L > 1e-6 ? Math.max(0, Math.min(1, (r.s - ac[r.i - 1]) / L)) : 1; let dg = b[2] - a[2]; while (dg > Math.PI) dg -= 2 * Math.PI; while (dg < -Math.PI) dg += 2 * Math.PI;
      mueveC(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + dg * u);
      const dx = pose.x * M - mandos.target.x, dz = pose.z * M - mandos.target.z; mandos.target.x += dx; mandos.target.z += dz; camara.position.x += dx; camara.position.z += dz; mandos.update(); pide();      // la vista acompaña al coche
      if (r.s >= ac[n - 1] && !r.pausa) { if (bucleRepro) { r.s = 0; r.i = 1; r.espera = 0.8; r.hecho = {}; } else { paraRepro(); pista("«" + m.nombre + "»: " + datosDe(m)); } }
    })();
  }

  // ---------- Calcular la mejor manera de aparcar: de donde está el coche a una plaza, esquivando lo que hay ----------
  function metaDe(pl) { const o = pl.opt, largoZ = (o.fondo || 0) >= (o.ancho || 0), sale = o.abierta ? 0 : Math.max(0, (largoZ ? OBJ.largo : OBJ.ancho) / 2 + 0.2 - (o.fondo || 0) / 2); return { x: pl.x + sale * Math.sin(pl.giro), z: pl.z + sale * Math.cos(pl.giro), g: largoZ ? pl.giro - Math.PI / 2 : pl.giro }; }      // si el coche es más largo que la plaza, asoma por el lado abierto: nunca pisa la raya del fondo      // el coche, centrado en la plaza y a lo largo de ella
  function plazaMeta() {
    const pl = cosas.filter((c) => c.def.forma === "plaza" && !c.oculta && !c.previa); if (!pl.length) return null; if (elegida && pl.includes(elegida)) return elegida;
    const lejos = (c) => Math.hypot(c.x - pose.x, c.z - pose.z), libres = pl.filter((c) => { const m = metaDe(c); return lejos(c) > 1.2 && !tocan(m.x, m.z, m.g, true).length; });
    return (libres.length ? libres : pl).sort((a, b) => lejos(a) - lejos(b))[0];
  }
  let veredicto = null;                                              // lo que ha salido del último cálculo: si entra o no, y por qué
  // Reglas del cálculo (pedidas por Jonathan el 26/12): manda el tiempo, no el número de maniobras, y los tramos largos se hacen hacia delante.
  // Se cuenta a ritmo de maniobra: 2 m/s hacia delante, 1 m/s marcha atrás y 3 s por cada cambio de marcha; más de 10 m seguidos marcha atrás casi se prohíbe.
  const VEL_AD = 2, VEL_AT = 1, SEG_CAMBIO = 3, ATRAS_MAX = 10;
  const tiempoDe = (r) => (r.adelante || 0) / VEL_AD + (r.atras || 0) / VEL_AT + Math.max(0, (r.maniobras || 1) - 1) * SEG_CAMBIO;
  function calculaAparcar() {                                        // el botón: con lo que haya montado (paredes, columnas, vehículos…), ¿entra el coche en la plaza? ¿cómo?
    if (calculando || !puedeManiobrar) return; const pl = plazaMeta();
    for (const m of memorias.filter((m) => m.calc)) memorias.splice(memorias.indexOf(m), 1);      // lo calculado antes ya no vale: se cambia por lo nuevo
    if (!pl) { guardaMems(); pintaRastros(); veredicto = { ok: false, texto: "Falta el destino: pon una plaza de aparcamiento donde tiene que acabar el coche (clic derecho en el suelo → Plazas, o Edición → Piezas → Plaza)." }; pista(veredicto.texto); pintaBotonesMan(); return; }
    if (drv) dejaDeConducir(); if (repro) paraRepro();
    const mt = metaDe(pl), psi = -pose.g, rects = [], nombres = (l) => [...new Set(l.map((c) => c.def.nombre))].join(", "); let x0 = Math.min(pose.x, mt.x), x1 = Math.max(pose.x, mt.x), z0 = Math.min(pose.z, mt.z), z1 = Math.max(pose.z, mt.z);
    for (const c of cosas) { if (!estorba(c)) continue; const r = rectDe(c), R = Math.hypot(r.hx, r.hy); if (Math.min(Math.hypot(r.cx - pose.x, r.cy - pose.z), Math.hypot(r.cx - mt.x, r.cy - mt.z)) > 25 + R) continue;
      rects.push({ cx: r.cx, cy: r.cy, hx: r.hx, hy: r.hy, ang: -r.g }); x0 = Math.min(x0, r.cx - R); x1 = Math.max(x1, r.cx + R); z0 = Math.min(z0, r.cy - R); z1 = Math.max(z1, r.cy + R); }
    for (const q of barrerasPiso()) { if (Math.min(Math.hypot(q.cx - pose.x, q.cy - pose.z), Math.hypot(q.cx - mt.x, q.cy - mt.z)) > 25 + q.hx) continue; rects.push({ cx: q.cx, cy: q.cy, hx: q.hx, hy: q.hy, ang: q.ang }); x0 = Math.min(x0, q.cx - q.hx); x1 = Math.max(x1, q.cx + q.hx); z0 = Math.min(z0, q.cy - q.hx); z1 = Math.max(z1, q.cy + q.hx); }      // los escalones de suelos elevados y rampas: se sube solo por donde no hay escalón
    // Las rayas de la plaza de destino cuentan como un bordillo: el coche entra por el lado que no tiene raya y no las pisa (pedido por Jonathan el 26/12).
    // La plaza de dos rayas se puede cruzar de punta a punta. Si el coche ya está pisando una raya al empezar, no se tienen en cuenta (si no, no habría por dónde salir).
    { const o = pl.opt, w = o.ancho, d = o.fondo, cg = Math.cos(pl.giro), sg = Math.sin(pl.giro), aMundo = (lx, lz) => [pl.x + lx * cg + lz * sg, pl.z - lx * sg + lz * cg], G = 0.03, cp = Math.cos(pose.g), sp = Math.sin(pose.g);
      const enCoche = (x, z) => { const dx = x - pose.x, dz = z - pose.z; return Math.abs(dx * cp - dz * sp) < OBJ.largo / 2 + 0.2 && Math.abs(dx * sp + dz * cp) < OBJ.ancho / 2 + 0.2; };
      const rayas = d >= w ? [[-w / 2, 0, G, d / 2], [w / 2, 0, G, d / 2]] : []; if (!o.abierta) rayas.push([0, -d / 2, w / 2, G]);      // en línea (más ancha que honda) solo cuenta la raya del fondo: las de los extremos se pisan al maniobrar
      const pisa = rayas.some(([lx, lz, hx, hy]) => { for (let k = -10; k <= 10; k++) { const [x, z] = aMundo(lx + (hx > hy ? k * hx / 10 : 0), lz + (hy >= hx ? k * hy / 10 : 0)); if (enCoche(x, z)) return true; } return false; });
      if (!pisa && w > 0.5 && d > 0.5) for (const [lx, lz, hx, hy] of rayas) { const [x, z] = aMundo(lx, lz); rects.push({ cx: x, cy: z, hx, hy, ang: -pl.giro }); } }
    const mg = 7, base = { coche: { ancho: OBJ.ancho, batalla: FM.batalla, volDel: FM.volDel, volTras: OBJ.largo / 2 + xtM, radioMin: RrM }, inicio: { x: pose.x + xtM * Math.cos(psi), y: pose.z + xtM * Math.sin(psi), th: psi }, ambos: false,
      rects, circulos: [], limites: { minX: x0 - mg, maxX: x1 + mg, minY: z0 - mg, maxY: z1 + mg }, margen: 0.1, tolPos: 0.1, tolAng: 0.05, pesoMarchaAtras: 1.5, pesoCambio: 8, atrasMax: ATRAS_MAX, pesoAtrasLargo: 8, tiempoMs: 4000 };      // pesos de búsqueda: con estos salen las rutas más limpias; la mejor se elige luego por tiempo
    const metaSentido = (s) => { const th = -mt.g + (s ? Math.PI : 0); return { x: mt.x + xtM * Math.cos(th), y: mt.z + xtM * Math.sin(th), th }; };      // el coche puede acabar mirando a un lado o al otro de la plaza
    const corre = (p) => new Promise((ok) => { const aMano = () => import("./planifica.js").then((mod) => ok(mod.planifica(p))).catch(() => ok(null));
      try { const w = new Worker(new URL("./planifica.js", import.meta.url), { type: "module" }); w.onmessage = (e) => { w.terminate(); ok(e.data); }; w.onerror = () => { w.terminate(); aMano(); }; w.postMessage(p); } catch (err) { aMano(); } });
    const aPts = (r) => r.puntos.map((q) => [q.x - xtM * Math.cos(q.th), q.y - xtM * Math.sin(q.th), -q.th, q.marcha || 1]);
    const roza = (pts) => {                                          // repasa la ruta cada 4 cm: lo primero que tocaría el coche, o nada
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dg = Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2])), n = Math.max(1, Math.ceil(Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04, Math.abs(dg) / 0.02)));
        for (let k = 1; k <= n; k++) { const s = k / n, l = tocan(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + dg * s, true); if (l.length) return l; } }
      return null; };
    let rozaCon = "";
    const busca = async (p) => { const r = await corre(p); if (r && r.ok && r.puntos && r.puntos.length > 1) { r.pts = aPts(r); const l = roza(r.pts); if (l) { rozaCon = nombres(l); return { ok: false, motivo: "roza" }; } } return r; };      // una ruta que toca algo no vale, la diga quien la diga
    const avisa = (n) => { calculando.paso = n; pista("Calculando cómo aparcar… probando la manera " + n + " de 3"); pintaBotonesMan(); };
    calculando = { t: performance.now(), paso: 1 }; veredicto = null; pintaBotonesMan();
    (async () => {
      const salen = []; let motivo = "";
      for (let s = 0; s < 2; s++) {                                 // las dos maneras de quedar en la plaza; cada una, con 10 cm de holgura y, si no sale, rozando (3 cm)
        avisa(s + 1); const p = Object.assign({}, base, { meta: metaSentido(s) }); let r = await busca(p);
        if (r && !r.ok && r.motivo !== "tiempo") { const r2 = await busca(Object.assign({}, p, { margen: 0.03 })); if (r2 && r2.ok) { r2.justo = true; r = r2; } }
        if (r && r.ok && r.puntos && r.puntos.length > 1) { r.sentido = s; salen.push(r); } else if (r && r.ok) { r.sentido = s; r.yaEsta = true; salen.push(r); } else motivo = !r ? (motivo || "error") : r.motivo === "inicio_choca" || !motivo || motivo === "error" ? r.motivo : motivo;
      }
      for (const r of salen) r.tiempo = r.yaEsta ? 0 : tiempoDe(r);
      const orden = (a, b) => (a.tiempo - b.tiempo) || (a.maniobras - b.maniobras); salen.sort(orden);      // la mejor es la que menos tarda
      if (salen.length && !salen[0].yaEsta) {                      // de la mejor, además, la variante que busca menos metros aunque tenga más maniobras
        avisa(3); const m = salen[0], r = await busca(Object.assign({}, base, { meta: metaSentido(m.sentido), pesoCambio: 2, margen: m.justo ? 0.03 : 0.1 }));
        if (r && r.ok && r.puntos && r.puntos.length > 1 && r.largo < m.largo * 0.92) { r.sentido = m.sentido; r.justo = m.justo; r.tiempo = tiempoDe(r); if (r.tiempo < m.tiempo) salen[0] = r; else { r.corta = true; salen.push(r); } }
      }
      calculando = null;
      if (!salen.length) {
        const enMeta = tocan(mt.x, mt.z, mt.g, true), aqui = tocan(pose.x, pose.z, pose.g, true);
        veredicto = { ok: false, texto: motivo === "inicio_choca" ? (aqui.length ? "El coche ya toca algo donde está (" + nombres(aqui) + ")" : "El coche está pegado a algo (a menos de 3 cm)") + ": apártalo un poco y vuelve a calcular."
          : motivo === "roza" ? "No la doy por buena: la única manera que encuentro roza " + (rozaCon || "algo") + "."
          : motivo === "meta_choca" ? "No entra: en la plaza el coche " + (enMeta.length ? "toca " + nombres(enMeta) : "no deja ni 3 cm a los lados") + ". El coche mide " + num(OBJ.largo, 2) + " × " + num(OBJ.ancho, 2) + " m."
          : motivo === "tiempo" ? "No me ha dado tiempo a encontrar una manera de llegar. Prueba a acercar el coche a la plaza o a quitar obstáculos."
          : motivo === "error" ? "No he podido hacer el cálculo."
          : Math.abs(alturaEn(mt.x, mt.z, null).y - (pose.y || 0)) > PASO_MAX ? "No entra: la plaza está a otra altura (" + Math.round(Math.abs(alturaEn(mt.x, mt.z, null).y - (pose.y || 0)) * 100) + " cm de diferencia) y no encuentro por dónde llegar. Hace falta una rampa que empalme con ese suelo, con sitio para entrar y salir de ella y que este coche pueda subir (hasta un " + Math.round(admiteCoche() * 100) + " % de pendiente)."
          : "No entra: no encuentro manera de llegar a la plaza sin tocar nada, ni rozando. El paso es demasiado estrecho o no hay sitio para girar." };
        guardaMems(); pintaRastros(); pista(veredicto.texto); pintaBotonesMan(); return;
      }
      if (salen[0].yaEsta) { veredicto = { ok: true, texto: "El coche ya está en la plaza." }; guardaMems(); pintaRastros(); pista(veredicto.texto); pintaBotonesMan(); return; }
      const como0 = (r) => (r.corta ? "la más corta" : (r.puntos[r.puntos.length - 1].marcha || 1) < 0 ? "entrando marcha atrás" : "entrando de frente"), hechas = [];
      const como = (r) => como0(r) + (r !== salen[0] && !r.corta && como0(r) === como0(salen[0]) ? " y quedando mirando al otro lado" : "");
      for (const r of salen) { if (r.yaEsta) continue; const pts = r.pts || aPts(r);
        hechas.push([r, anotaMem(pts, { nombre: (hechas.length ? "Otra manera: " : "La mejor: ") + como(r), calc: true, ve: !hechas.length, maniobras: r.maniobras, largo: r.largo, tiempo: Math.round(r.tiempo), toques: 0, holgura: isFinite(r.holguraMin) ? r.holguraMin : null })]); }
      const [r0, m0] = hechas[0], dato = (r) => r.maniobras + (r.maniobras === 1 ? " maniobra" : " maniobras") + ", " + num(r.largo, 1) + " m, unos " + Math.round(r.tiempo) + " s";
      veredicto = { ok: true, texto: "Sí entra. Lo mejor, " + como(r0) + ": " + dato(r0) + (isFinite(r0.holguraMin) ? ", " + Math.round(r0.holguraMin * 100) + " cm de holgura mínima" : "") + "." + (r0.justo || r0.holguraMin < 0.08 ? " Muy justo: solo sale dejando menos de 10 cm." : "") + (r0.atrasSeguido > ATRAS_MAX + 0.5 ? " Ojo: obliga a ir " + Math.round(r0.atrasSeguido) + " m seguidos marcha atrás; no encuentro otra manera." : "") + (FM.anchoEspejos && r0.holguraMin < (FM.anchoEspejos - OBJ.ancho) / 2 ? " Ojo: va sin contar los retrovisores (con ellos abiertos mide " + num(FM.anchoEspejos, 2) + " m de ancho); habría que plegarlos." : "")
        + (hechas.length > 1 ? " También: " + hechas.slice(1).map(([r]) => como(r) + " (" + dato(r) + ")").join("; ") + "." : "") };
      guardaMems(); pintaRastros(); pista(veredicto.texto); pintaBotonesMan(); reproduce(m0);
    })();
  }
  const gruposMem = () => [...new Set(memorias.map((m) => m.grupo).filter(Boolean))], plegadosMem = new Set();
  function cajaMemorias() {                                          // lo que se ve en la ventana Maniobras: las guardadas y el cálculo
    const caja = el("div", { className: "mems" }); caja.append(el("h4", { textContent: "Mis maniobras" }));
    if (!memorias.length) caja.append(el("p", { className: "info", textContent: "Conduce el coche: cada recorrido se guarda aquí con su rastro, para repetirlo y compararlo con otros." }));
    const filaMem = (m) => {
      const f = el("div", { className: "mem" }), pt = el("input", { type: "color", className: "colMem", value: /^#[0-9a-f]{6}$/i.test(m.color) ? m.color : "#4fd08a", title: "Cambiar el color de su rastro" });
      pt.addEventListener("input", () => { m.color = pt.value; pintaRastros(); pide(); }); pt.addEventListener("change", () => { m.color = pt.value; guardaMems(); pintaRastros(); pide(); });
      const nom = Object.assign(bt(m.nombre, () => {}), { className: "nom", title: "Dos toques para cambiarle el nombre" });
      nom.addEventListener("dblclick", () => { const i = el("input", { type: "text", value: m.nombre, maxLength: 40 }); let hecho = false; nom.replaceWith(i); i.focus(); i.select();
        const pone = (si) => { if (hecho) return; hecho = true; if (si && i.value.trim()) { m.nombre = i.value.trim(); guardaMems(); } pintaBotonesMan(); };
        i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") pone(true); else if (e.key === "Escape") pone(false); }); i.addEventListener("blur", () => pone(true)); });
      const suena = repro && repro.m === m, sg = el("select", { className: "grMem", title: "Meterla en un grupo" });
      sg.append(el("option", { value: "", textContent: m.grupo ? "Sacar del grupo" : "Grupo…" }), ...gruposMem().map((g) => el("option", { value: g, textContent: g })), el("option", { value: "+", textContent: "Grupo nuevo" })); sg.value = m.grupo || "";
      sg.addEventListener("change", () => { if (sg.value === "+") { let n = 1; while (gruposMem().includes("Grupo " + n)) n++; m.grupo = "Grupo " + n; } else if (sg.value) m.grupo = sg.value; else delete m.grupo; guardaMems(); pintaBotonesMan(); });
      f.append(pt, nom, sg, el("small", { className: m.toques ? "mal" : "", textContent: datosDe(m) + (m.toques ? " · no vale: chocó" + (m.con && m.con.length ? " con " + m.con.join(", ") : "") : m.calc ? "" : " · sin choques") + (m.holgura != null && isFinite(m.holgura) ? " · holgura " + Math.round(m.holgura * 100) + " cm" : "") }),
        Object.assign(bt(suena ? "■" : "▶", () => (suena ? paraRepro() : reproduce(m)), suena), { className: "mini", title: suena ? "Parar" : "Repetirla: el coche la recorre" }),
        Object.assign(bt("", () => { m.ve = !m.ve; guardaMems(); pintaRastros(); pintaBotonesMan(); }), { className: "mini", innerHTML: m.ve ? OJO_SI : OJO_NO, title: m.ve ? "Su rastro se ve: tocar para esconderlo" : "Su rastro está escondido: tocar para verlo" }),
        Object.assign(bt("✕", () => { if (repro && repro.m === m) paraRepro(); memorias.splice(memorias.indexOf(m), 1); guardaMems(); pintaRastros(); pintaBotonesMan(); }), { className: "mini quita", title: "Borrarla" }));
      return f;
    };
    for (const m of memorias) if (!m.grupo) caja.append(filaMem(m));
    for (const g of gruposMem()) {                                    // los grupos: se pliegan, se ven o se esconden enteros, se pintan de un color y se renombran, como los de Referencias
      const las = memorias.filter((m) => m.grupo === g), ven = las.some((m) => m.ve), pleg = plegadosMem.has(g), cab = el("div", { className: "mem cabMem" });
      const pt = el("input", { type: "color", className: "colMem", value: /^#[0-9a-f]{6}$/i.test(las[0].color) ? las[0].color : "#4fd08a", title: "Un color para todo el grupo" });
      pt.addEventListener("input", () => { for (const m of las) m.color = pt.value; pintaRastros(); pide(); }); pt.addEventListener("change", () => { for (const m of las) m.color = pt.value; guardaMems(); pintaBotonesMan(); });
      const nom = Object.assign(bt((pleg ? "▸ " : "▾ ") + g + " · " + las.length, () => { if (pleg) plegadosMem.delete(g); else plegadosMem.add(g); pintaBotonesMan(); }), { className: "nom", title: pleg ? "Desplegar el grupo" : "Plegar el grupo" });
      const renombra = () => { const i = el("input", { type: "text", value: g, maxLength: 30 }); let hecho = false; nom.replaceWith(i); i.focus(); i.select();
        const pone = (si) => { if (hecho) return; hecho = true; const n = i.value.trim(); if (si && n && n !== g) { for (const m of las) m.grupo = n; if (pleg) { plegadosMem.delete(g); plegadosMem.add(n); } guardaMems(); } pintaBotonesMan(); };
        i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") pone(true); else if (e.key === "Escape") pone(false); }); i.addEventListener("blur", () => pone(true)); };
      cab.append(pt, nom, Object.assign(bt("✎", renombra), { className: "mini", title: "Cambiarle el nombre al grupo" }),
        Object.assign(bt("", () => { for (const m of las) m.ve = !ven; guardaMems(); pintaRastros(); pintaBotonesMan(); }), { className: "mini", innerHTML: ven ? OJO_SI : OJO_NO, title: ven ? "Esconder los rastros del grupo" : "Ver los rastros del grupo" }),
        Object.assign(bt("⤫", () => { for (const m of las) delete m.grupo; plegadosMem.delete(g); guardaMems(); pintaBotonesMan(); }), { className: "mini", title: "Deshacer el grupo (las maniobras se quedan)" }));
      caja.append(cab); if (!pleg) for (const m of las) { const f = filaMem(m); f.classList.add("enGrupo"); caja.append(f); }
    }
    const pl = plazaMeta();
    caja.append(el("div", { className: "grupo" }, calculando ? el("span", { textContent: "Calculando cómo aparcar… (" + calculando.paso + " de 3)" }) : Object.assign(bt("Calcular cómo aparcar", () => calculaAparcar()), { title: "Con lo que hay montado: dice si el coche entra en la plaza y cuál es la mejor manera, sin tocar nada" }),
      calculando ? null : Object.assign(bt("● Grabar conduciendo", () => conduce(true)), { title: "Lleva tú el coche (flechas o W A S D): se guardan todos los movimientos y si ha chocado con algo" })));
    if (veredicto && !calculando) caja.append(el("p", { className: "vered " + (veredicto.ok ? "si" : "no"), textContent: veredicto.texto }));
    caja.append(el("p", { className: "info", textContent: pl ? "Monta el sitio (paredes, columnas, vehículos…), deja el coche donde empieza y pulsa. El destino es la plaza elegida o la libre más cercana; todo lo demás son obstáculos." : "Para calcular hace falta una plaza de aparcamiento en la escena (Edición → Piezas → Plaza): ahí es donde tiene que acabar el coche." }));
    return caja;
  }
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
#refCoche, #refHud { position: fixed; left: 50%; transform: translateX(-50%); z-index: 13; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; max-width: calc(100vw - 16px); box-sizing: border-box; padding: 6px 10px; background: rgba(20, 23, 26, 0.92); border: 1px solid rgba(255, 178, 36, 0.55); border-radius: 14px; font: 12px/1.2 system-ui, sans-serif; color: var(--texto, #e9eef2); }
#refCoche { bottom: 172px; } #refHud { bottom: 18px; }
#refCoche[hidden], #refHud[hidden], #refPads[hidden] { display: none; }
#refCoche button, #refHud button { font: inherit; color: inherit; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 8px; padding: 5px 9px; cursor: pointer; }
#refCoche button:hover, #refHud button:hover { background: rgba(255, 255, 255, 0.13); }
#refCoche button.mini { min-width: 28px; padding: 5px 6px; } #refCoche input[type=range] { width: 110px; accent-color: var(--acento, #ffb224); }
#refCoche output { min-width: 34px; text-align: right; cursor: text; border-bottom: 1px dashed rgba(232, 237, 242, 0.3); } #refCoche output input { width: 56px; font: inherit; color: inherit; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--acento, #ffb224); border-radius: 5px; }
#refHud b, #refCoche b { color: var(--acento, #ffb224); font-weight: 600; } #refHud .dato { min-width: 190px; text-align: center; font-variant-numeric: tabular-nums; }
#refHud button.quita { color: #ff8f85; border-color: rgba(255, 96, 84, 0.55); }
#refPads { position: fixed; left: 0; right: 0; bottom: max(14px, env(safe-area-inset-bottom)); z-index: 14; display: flex; justify-content: space-between; padding: 0 14px; pointer-events: none; }
#refPads > div { display: flex; gap: 12px; pointer-events: auto; }
#refPads button { width: 68px; height: 68px; border-radius: 50%; font-size: 24px; color: #e9eef2; background: rgba(20, 23, 26, 0.72); border: 1.5px solid rgba(255, 255, 255, 0.35); -webkit-user-select: none; user-select: none; touch-action: none; }
#refPads button.on { background: rgba(255, 178, 36, 0.85); color: #14171a; border-color: #ffb224; }
body.refConduce #refPista { bottom: 100px; }
@media (pointer: coarse), (max-width: 700px) { #refHud { bottom: auto; top: max(48px, env(safe-area-inset-top)); } #refHud .dato { min-width: 0; } #refCoche { bottom: auto; top: 48px; } }
.refV .mems { flex-basis: 100%; width: 100%; margin-top: 4px; } .refV .mems h4 { margin: 6px 0 4px; font-size: 12px; font-weight: 600; color: var(--tenue, #9aa4ad); text-transform: uppercase; letter-spacing: 0.04em; }
.refV .mem { display: flex; align-items: center; gap: 6px; margin: 3px 0; } .refV .mem i { flex: none; width: 10px; height: 10px; border-radius: 50%; }
.refV .mem input.colMem { flex: none; width: 16px; height: 16px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; appearance: none; -webkit-appearance: none; overflow: hidden; }
.refV .mem input.colMem::-webkit-color-swatch-wrapper { padding: 0; } .refV .mem input.colMem::-webkit-color-swatch { border: 0; border-radius: 50%; } .refV .mem input.colMem::-moz-color-swatch { border: 0; border-radius: 50%; }
.refV .mem .nom { flex: 1 1 auto; min-width: 0; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .refV .mem small { flex: none; color: var(--tenue, #9aa4ad); font-size: 11px; } .refV .mem input { flex: 1 1 auto; min-width: 0; font: inherit; }
.refV .mem button.mini { flex: none; padding: 3px 5px; min-width: 26px; line-height: 0; } .refV .mem button.mini svg { width: 16px; height: 16px; } .refV .mem button.mini:not(:has(svg)) { line-height: 1.2; }
` }));
  // ---------- Mapa de fondo: la foto aérea de un sitio real (ortofoto PNOA del IGN), a escala, para trazar encima paredes, bordillos y plazas ----------
  const CLAVE_MAPA = "visor3d.mapa"; let mapaEstado = "", mapaOpc = null;      // mapaOpc: los sitios entre los que elegir cuando la dirección puede ser varias
  const mapaDatos = Object.assign({ texto: "", lat: null, lon: null, lado: 60, giro: 0, op: 100, x: 0, z: 0 }, (() => { try { return JSON.parse(localStorage.getItem(CLAVE_MAPA) || "null") || {}; } catch (err) { return {}; } })());
  const credMapa = el("div", { id: "refMapaCred", hidden: true, textContent: "Ortofoto PNOA © Instituto Geográfico Nacional (CC BY 4.0)" }); document.body.appendChild(credMapa);
  function leeSitio(tx) {                                           // unas coordenadas escritas ("40.4169, -3.7022") o las que lleva un enlace de Google Maps
    const m = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(tx) || /@(-?\d+\.\d+),\s*(-?\d+\.\d+)/.exec(tx) || /[?&](?:q|ll|query)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/.exec(tx) || /^\s*(-?\d+\.\d+)\s*[,; ]\s*(-?\d+\.\d+)\s*$/.exec(tx);
    if (!m) return null; const lat = +m[1], lon = +m[2]; return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [lat, lon] : null;
  }
  const guardaMapa = () => { try { const d = mapaDatos; localStorage.setItem(CLAVE_MAPA, JSON.stringify({ texto: d.texto, lat: d.lat, lon: d.lon, lado: d.lado, giro: d.giro, op: d.op, x: d.x, z: d.z })); } catch (err) { /* sin sitio */ } };
  async function buscaMapa() {
    mapaOpc = null; const tx = mapaDatos.texto.trim(); if (!tx) { mapaEstado = "Escribe una dirección, unas coordenadas o pega un enlace de Google Maps."; pintaEd(); return; }
    let ll = leeSitio(tx);
    try {
      if (!ll) {
        if (/goo\.gl|maps\.app/.test(tx)) { mapaEstado = "Ese enlace corto no lleva las coordenadas. En Google Maps, botón derecho sobre el sitio y toca los números que salen arriba para copiarlos; pégalos aquí."; pintaEd(); return; }
        mapaEstado = "Buscando la dirección…"; pintaEd();
        const lista = ((await (await fetch("https://www.cartociudad.es/geocoder/api/geocoder/candidates?q=" + encodeURIComponent(tx) + "&limit=8")).json()) || []).filter((c) => c && c.address); if (!lista.length) throw new Error("sin resultado");
        if (lista.length > 1) { mapaOpc = lista; mapaEstado = "Hay varios sitios con ese nombre: toca el tuyo."; pintaEd(); return; }      // el buscador da varios parecidos: que elija la persona, no el primero
        await eligeSitio(lista[0]); return;
      }
      mapaDatos.lat = ll[0]; mapaDatos.lon = ll[1]; mapaDatos.x = 0; mapaDatos.z = 0; mapaDatos.giro = 0; await cargaMapa();
    } catch (err) { mapaEstado = "No he encontrado ese sitio. Prueba con calle, número y pueblo, o con las coordenadas."; pintaEd(); }
  }
  async function eligeSitio(c) {                                     // uno de los sitios que ha dado el buscador: se le piden las coordenadas y se carga
    mapaOpc = null; mapaEstado = "Buscando la dirección…"; pintaEd();
    try {
      let lat = +c.lat, lon = +c.lng;
      if (!lat || !lon) { const j = await (await fetch("https://www.cartociudad.es/geocoder/api/geocoder/find?q=" + encodeURIComponent(c.address) + "&type=" + encodeURIComponent(c.type || "") + (c.tip_via ? "&tip_via=" + encodeURIComponent(c.tip_via) : "") + (c.portalNumber ? "&portal=" + encodeURIComponent(c.portalNumber) : "") + "&id=" + encodeURIComponent(c.id || ""))).json(); if (!j || !+j.lat) throw new Error("sin resultado"); lat = +j.lat; lon = +j.lng; }
      mapaDatos.lat = lat; mapaDatos.lon = lon; mapaDatos.x = 0; mapaDatos.z = 0; mapaDatos.giro = 0; await cargaMapa();
    } catch (err) { mapaEstado = "No he podido situar ese sitio. Prueba con las coordenadas."; pintaEd(); }
  }
  function cargaMapa() {
    const d = mapaDatos; if (d.lat == null) return Promise.resolve(); mapaEstado = "Cargando la foto aérea…"; pintaEd();
    const R = 6378137, mx = d.lon * Math.PI / 180 * R, my = Math.log(Math.tan(Math.PI / 4 + d.lat * Math.PI / 360)) * R, h = d.lado / 2 / Math.cos(d.lat * Math.PI / 180), lado = Math.max(128, Math.min(2048, Math.round(d.lado / 0.25)));      // la foto tiene unos 25 cm por punto: pedirla más fina solo la devuelve a cuadros; así la suaviza la tarjeta gráfica      // en la proyección del mapa, un metro de verdad mide 1/cos(latitud)
    const url = "https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:3857&BBOX=" + [mx - h, my - h, mx + h, my + h].map((q) => q.toFixed(2)).join(",") + "&WIDTH=" + lado + "&HEIGHT=" + lado + "&FORMAT=image/jpeg";
    return new Promise((ok) => { const img = new Image(); img.crossOrigin = "anonymous";
      img.onload = () => { ponMapa(img); mapaEstado = ""; guardaMapa(); pintaEd(); ok(); };
      img.onerror = () => { mapaEstado = "No he podido bajar la foto aérea (¿sin conexión, o un sitio de fuera de España?)."; pintaEd(); ok(); }; img.src = url; });
  }
  function ponMapa(img) {
    quitaMapa(true); const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.rotation.x = -Math.PI / 2; m.renderOrder = -5;      // se pinta antes que el coche, para no taparlo
    const g = new THREE.Group(); g.add(m); raiz.add(g); mapa = { img, g, m }; credMapa.hidden = false; colocaMapa();
    alcanceMan = Math.max(alcanceMan, mapaDatos.lado / 2); if (v.amplia) v.amplia(alcanceMan);       // con el mapa puesto, la vista puede recorrerlo entero
  }
  function colocaMapa() { if (!mapa) return; const d = mapaDatos; mapa.g.position.set(d.x, YS + 0.002, d.z); mapa.g.rotation.y = d.giro * Math.PI / 180; mapa.m.scale.set(d.lado, d.lado, 1); { const mt = mapa.m.material, tr = d.op < 100; if (mt.transparent !== tr) { mt.transparent = tr; mt.depthWrite = !tr; mt.needsUpdate = true; } mt.opacity = d.op / 100; } guardaMapa(); pide(); pintaPlano(); }
  function quitaMapa(calla) { if (mapa) { raiz.remove(mapa.g); mapa.m.material.map.dispose(); mapa.m.material.dispose(); mapa.m.geometry.dispose(); mapa = null; } credMapa.hidden = true; if (!calla) { pide(); pintaPlano(); pintaEd(); } }
  function cajaMapa() {                                              // el apartado del mapa en la ventana de edición
    const d = mapaDatos, de = el("details", { className: "ajustes" }, el("summary", { textContent: "Mapa de fondo (foto aérea real)" })); de.open = !!cajaMapa.abierta || !!mapa; de.addEventListener("toggle", () => { cajaMapa.abierta = de.open; });
    const fila = (tx, ...h) => el("div", { className: "grupo" }, tx ? el("span", { textContent: tx }) : null, ...h);
    const i = el("input", { type: "text", value: d.texto, placeholder: "Dirección, coordenadas o enlace de Google Maps", className: "sitio" }); i.addEventListener("input", () => { d.texto = i.value; }); i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") buscaMapa(); });
    const [rl, ol] = deslizador(20, 200, 10, d.lado, (x) => { d.lado = x; }, (x) => x + " m"); rl.addEventListener("change", () => { if (mapa) cargaMapa(); });
    de.append(el("div", { className: "grupo" }, i, bt("Buscar", buscaMapa)), fila("Lado que se ve", rl, ol));
    if (mapa) de.append(fila("Girar", ...deslizador(-180, 180, 1, d.giro, (x) => { d.giro = x; colocaMapa(); }, (x) => x + "°")), fila("Mover a lo largo", ...deslizador(-d.lado / 2, d.lado / 2, 0.1, d.x, (x) => { d.x = x; colocaMapa(); }, (x) => num(x, 1) + " m")),
      fila("Mover a lo ancho", ...deslizador(-d.lado / 2, d.lado / 2, 0.1, d.z, (x) => { d.z = x; colocaMapa(); }, (x) => num(x, 1) + " m")), fila("Se ve", ...deslizador(10, 100, 5, d.op, (x) => { d.op = x; colocaMapa(); }, (x) => x + " %")), fila("", bt("Quitar el mapa", () => quitaMapa())));
    else if (d.lat != null) de.append(fila("", bt("Volver a poner el último", () => cargaMapa())));
    if (mapaOpc) { const lis = el("div", { className: "sitios" }); for (const c of mapaOpc) lis.append(bt(c.address + (c.province && !String(c.address).includes(c.province) ? " (" + c.province + ")" : ""), () => eligeSitio(c))); de.append(lis); }
    de.append(el("p", { className: "info", textContent: mapaEstado || (mapa ? "Está a escala real y con el norte hacia arriba en el plano. Traza encima paredes, bordillos y plazas, y lleva el coche a su sitio (tócalo y arrástralo)." : "Foto aérea del Instituto Geográfico Nacional (solo España). Si escribes una dirección, se busca en su servicio CartoCiudad.") }));
    return de;
  }
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
.refV .sitios { display: flex; flex-direction: column; gap: 4px; margin: 4px 0; } .refV .sitios button { text-align: left; font-weight: 500; white-space: normal; }
#refMapaCred { position: fixed; left: 8px; bottom: 3px; z-index: 5; font: 10px/1.2 system-ui, sans-serif; color: rgba(255, 255, 255, 0.62); pointer-events: none; text-shadow: 0 1px 2px #000; } #refMapaCred[hidden] { display: none; }
.refV input.sitio { flex: 1 1 150px; min-width: 0; font: inherit; color: var(--texto, #e9eef2); background: rgba(0, 0, 0, 0.35); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 7px; padding: 5px 7px; }
#refCoche button, #refHud button { min-height: 0; min-width: 0; }
.refV .mem { flex-wrap: wrap; } .refV .mem small { order: 9; flex-basis: 100%; padding-left: 16px; margin-top: -2px; }
` }));
  // ---------- Móvil: una palanca para recorrer el mundo (no solo girar alrededor del coche) y botones de acercar y alejar ----------
  if (MOVIL) {
    const pal = el("div", { id: "refPalanca", title: "Arrastra para moverte por el suelo" }, el("i")), zoomB = el("div", { id: "refZoom" }); document.body.append(pal, zoomB);
    let pv = null;
    const paso = () => {
      if (!pv) return; requestAnimationFrame(paso); const ahora = performance.now(), dt = Math.min(0.05, (ahora - pv.t) / 1000); pv.t = ahora; if (!pv.x && !pv.y) return;
      const m = camara.matrixWorld.elements, rx = m[0], rz = m[2]; let fx = -m[8], fz = -m[10]; if (Math.hypot(fx, fz) < 0.05) { fx = m[4]; fz = m[6]; }      // mirando en picado, "adelante" es hacia arriba de la pantalla
      const nf = Math.hypot(fx, fz) || 1, nr = Math.hypot(rx, rz) || 1, vel = Math.max(1.5, camara.position.distanceTo(mandos.target) * 0.6) * dt, dx = (rx / nr * pv.x - fx / nf * pv.y) * vel, dz = (rz / nr * pv.x - fz / nf * pv.y) * vel;
      mandos.target.x += dx; mandos.target.z += dz; camara.position.x += dx; camara.position.z += dz;
      const lejos = Math.hypot(mandos.target.x, mandos.target.z) / M + 4; if (lejos > alcanceMan) { alcanceMan = lejos; if (v.amplia) v.amplia(alcanceMan); }
      mandos.update(); pide();
    };
    const lee = (e) => { const r = pal.getBoundingClientRect(), R = r.width / 2 - 14; let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); const L = Math.hypot(x, y); if (L > R) { x *= R / L; y *= R / L; } pv.x = x / R; pv.y = y / R; pal.firstChild.style.transform = "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px)"; };
    pal.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); try { pal.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } pv = { id: e.pointerId, x: 0, y: 0, t: performance.now() }; lee(e); paso(); });
    pal.addEventListener("pointermove", (e) => { if (pv && e.pointerId === pv.id) lee(e); });
    const fin = (e) => { if (pv && e.pointerId === pv.id) { pv = null; pal.firstChild.style.transform = ""; } }; pal.addEventListener("pointerup", fin); pal.addEventListener("pointercancel", fin);
    for (const [tx, s, tit] of [["+", -1, "Acercar"], ["−", 1, "Alejar"]]) { const b = el("button", { type: "button", textContent: tx, title: tit }); let z = null; b.style.touchAction = "none";
      const gira = () => { if (!z) return; requestAnimationFrame(gira); const ahora = performance.now(), dt = Math.min(0.05, (ahora - z) / 1000); z = ahora; camara.position.sub(mandos.target).multiplyScalar(Math.exp(s * dt * 1.4)).add(mandos.target); mandos.update(); pide(); };
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } z = performance.now(); gira(); }); const para = () => { z = null; }; b.addEventListener("pointerup", para); b.addEventListener("pointercancel", para); b.addEventListener("contextmenu", (e) => e.preventDefault()); zoomB.append(b); }
    let hoja = null; setInterval(() => { const h = panel.hidden ? 0 : Math.round(innerHeight - panel.getBoundingClientRect().top + 46); if (h !== hoja) { hoja = h; document.body.style.setProperty("--refHoja", h + "px"); } }, 400);      // con el menú de referencias abierto abajo, la palanca sube para no quedar debajo
  }
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
#refPalanca { position: fixed; left: 12px; bottom: max(108px, var(--refHoja, 0px)); z-index: 12; width: 92px; height: 92px; border-radius: 50%; background: rgba(20, 23, 26, 0.5); border: 1.5px solid rgba(255, 255, 255, 0.28); touch-action: none; -webkit-user-select: none; user-select: none; }
#refPalanca i { position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: rgba(255, 178, 36, 0.9); box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5); pointer-events: none; }
#refZoom { position: fixed; right: 12px; bottom: max(108px, var(--refHoja, 0px)); z-index: 12; display: flex; flex-direction: column; gap: 8px; }
#refZoom button { width: 44px; height: 44px; border-radius: 50%; font-size: 22px; line-height: 1; color: #e9eef2; background: rgba(20, 23, 26, 0.6); border: 1.5px solid rgba(255, 255, 255, 0.28); padding: 0; min-height: 0; touch-action: none; }
body.refConduce #refPalanca, body.refConduce #refZoom, body.caminando #refPalanca, body.caminando #refZoom, body.refConduce #direccion { display: none; }
#refBola .hist { position: absolute; left: -30px; top: 2px; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: rgba(232, 237, 242, 0.55); cursor: pointer; border-radius: 7px; }
#refBola .hist.dos { top: 30px; } #refBola .hist:hover { color: var(--acento, #ffb224); background: rgba(255, 255, 255, 0.06); }
@media (pointer: coarse) { #refBola .hist { width: 32px; height: 32px; left: -38px; top: -2px; font-size: 19px; color: rgba(232, 237, 242, 0.8); background: rgba(20, 23, 26, 0.7); } #refBola .hist.dos { top: 36px; } }
@media (pointer: coarse), (max-width: 700px) {
  #refCoche { top: auto; bottom: max(208px, calc(var(--refHoja, 0px) + 100px)); } #refCoche button.mini:nth-of-type(-n+4), #refCoche input[type=range] { display: none; }
  #refHud { top: 96px; left: 8px; right: 104px; transform: none; max-width: none; justify-content: flex-start; } #refHud b { display: none; } #refHud .dato { flex-basis: 100%; text-align: left; }
}
` }));
  // Montar una entrada o un garaje con paredes a medida (un grupo de figuras "Pared": luego se pueden mover, girar o cambiar una a una)
  const ENT = { calle: 6, puerta: 2.5, fondo: 5, ancho: 3, alto: 2.2 };
  function montaEntrada() {
    for (const c of cosas.filter((c) => c.gnom === "Mi entrada")) quita(c);
    const antes = callado; callado = true; const hechas = [], g = 0.15, z0 = OBJ.ancho / 2 + 0.6, xP = OBJ.largo / 2 + 2.5;       // la calle va a lo largo del coche; la puerta queda a su derecha, un poco por delante
    const pared = (x, z, largo, giro, alto) => { const c = pon("pared"); c.opt.ancho = largo; c.opt.fondo = g; c.opt.alto = alto || ENT.alto; construye(c); c.x = x; c.z = z; c.giro = giro; situa(c); hechas.push(c); };
    const lado = 4;                                                  // metros de fachada a cada lado de la puerta
    pared(xP - ENT.puerta / 2 - lado / 2, z0, lado, 0); pared(xP + ENT.puerta / 2 + lado / 2, z0, lado, 0);                     // fachada, con el hueco de la puerta
    pared(xP - ENT.ancho / 2, z0 + ENT.fondo / 2, ENT.fondo, Math.PI / 2); pared(xP + ENT.ancho / 2, z0 + ENT.fondo / 2, ENT.fondo, Math.PI / 2); pared(xP, z0 + ENT.fondo, ENT.ancho + g, 0);      // el garaje por dentro
    pared(xP, z0 - ENT.calle, ENT.puerta + 2 * lado, 0, 0.14);                                                               // el bordillo de enfrente
    agrupa(hechas, "Mi entrada"); callado = antes; elige(null); alcanceMan = Math.max(alcanceMan, 14); if (v.amplia) v.amplia(alcanceMan); pintaPanel(); pintaBotonesMan(); pide();
  }
  // ---------- Mover el coche escaneado y aparcamientos ya montados ----------
  function colocaCoche(x, z, grados, sinMirar) {                     // lleva el coche del visor a otro sitio (metros y grados), para encajarlo
    if (!puedeManiobrar) return; if (maniobra && maniobra.tipo !== "colocado") quitaManiobra();
    if (!maniobra) { ladoMan = 1; man.scale.z = 1; maniobra = { tipo: "colocado", paso: null, queda: true, dur: 0, t0: 0 }; alcanceMan = Math.max(alcanceMan, 14); if (v.amplia) v.amplia(alcanceMan); }
    mueveC(x, z, grados * Math.PI / 180); if (!sinMirar) { mandos.target.set(x * M, mandos.target.y, z * M); mandos.update(); } pide();
    if (cocheSel && barraC._r && document.activeElement !== barraC._r) { const gr = Math.round(pose.g * 180 / Math.PI); barraC._r.value = gr; barraC._o.textContent = gr + "°"; }
  }
  const APARCA = [["bateria", "En batería"], ["linea", "En línea"], ["espiga", "En espiga"], ["garaje", "Plaza de garaje"]];
  function montaAparcamiento(tipo) {                                 // plazas pintadas, coches vecinos y bordillos alrededor del coche del visor
    for (const c of cosas.filter((c) => c.gnom === "Aparcamiento")) quita(c);
    if (tipo) {
      const antes = callado; callado = true; const hechas = [], Q = Math.PI / 2;
      const pz = (x, z, ancho, fondo, giro) => { const c = pon("plaza"); c.opt.ancho = ancho; c.opt.fondo = fondo; construye(c); c.x = x; c.z = z; c.giro = giro == null ? Q : giro; situa(c); hechas.push(c); };      // la plaza es una U: el lado sin raya mira al pasillo
      const pared = (x, z, largo, giro, alto) => { const c = pon("pared"); c.opt.ancho = largo; c.opt.fondo = 0.15; c.opt.alto = alto; construye(c); c.x = x; c.z = z; c.giro = giro; situa(c); hechas.push(c); };
      const veh = (id, x, z) => { const c = pon(id); c.x = x; c.z = z; c.giro = 0; c.y = 0; situa(c); hechas.push(c); };
      if (tipo === "bateria") { const a = 2.5, fo = 5; for (let k = -2; k <= 2; k++) pz(0, k * a, a, fo); veh("seat_ibiza", 0, -a); veh("vw_golf", 0, a); veh("seat_ibiza", 0, 2 * a); pared(-fo / 2 - 0.1, 0, 5 * a, Q, 0.14); pared(fo / 2 + 5.1, 0, 5 * a, Q, 0.14); }
      else if (tipo === "linea") { const a = 2.2, fo = 5; for (let k = -1; k <= 1; k++) pz(k * fo, 0, fo, a, Math.PI); veh("vw_golf", fo, 0); veh("seat_ibiza", -fo, 0); pared(0, a / 2 + 0.1, 3 * fo, 0, 0.14); }
      else if (tipo === "espiga") { const a = 2.5, fo = 4.8, s = a / Math.sin(Math.PI / 3), dx = s * 0.5, dz = a; for (let k = -2; k <= 2; k++) pz(k * dx, k * dz, a, fo); veh("seat_ibiza", -dx, -dz); veh("vw_golf", dx, dz); veh("seat_ibiza", 2 * dx, 2 * dz); pared(-fo / 2 - 0.15, 0, 5 * s, -Math.PI / 3, 0.14); }
      else { const a = 2.25, fo = 4.5; for (let k = -1; k <= 1; k++) pz(0, k * a, a, fo); veh("seat_ibiza", 0, -a); veh("vw_golf", 0, a); pared(-fo / 2 - 0.1, 0, 3 * a + 0.6, Q, 2.2); pared(fo / 2 + 5.1, 0, 3 * a + 4, Q, 2.2);
        for (const s of [-1, 1]) { const c = pon("columna"); c.x = fo / 2 - 0.5; c.z = s * a / 2; c.y = 0; situa(c); hechas.push(c); } }
      const gid = agrupa(hechas, "Aparcamiento"); plegados.add(gid); callado = antes; elige(null); alcanceMan = Math.max(alcanceMan, 14); if (v.amplia) v.amplia(alcanceMan);
    }
    pintaPanel(); pintaBotonesMan(); pide();
  }
  function quitaManiobra() {
    if (maniobra && maniobra.tipo === "colocado") { mandos.target.set(0, mandos.target.y, 0); mandos.update(); }
    if (drv) dejaDeConducir(); if (repro) paraRepro(); ultRepro = null; for (const c of cosas) c.toca = false; rozando = [];
    maniobra = null; alcanceMan = mapa ? mapaDatos.lado / 2 : 0; if (puedeManiobrar) mueveC(0, 0, 0); if (v.amplia) v.amplia(alcanceMan); edificios.length = 0;
    for (const c of cosas.filter((c) => c.deEscena)) quita(c);
    while (man.children.length) { const o = man.children[0]; man.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material) for (const m of [].concat(q.material)) if (m.map) { m.map.dispose(); m.dispose(); } }); }
    for (const q of etqMan) { q.e.remove(); q.palo.remove(); } etqMan.length = 0; med.visible = conMedidas; pide(); pintaBotonesMan();
  }
  const suave = (u) => u * u * (3 - 2 * u);
  // --- Cambio de sentido en una calle: ¿da la vuelta de una vez?, ¿en cuántas maniobras? ---
  // Anchos de calzada (de bordillo a bordillo) con medidas corrientes en ciudad: carril de 3 m (3,5 el ancho), banda de aparcamiento en línea de 2,2 m.
  const CALLES = [[6, "2 carriles"], [7, "2 carriles anchos"], [10.4, "2 carriles y aparcamiento"], [12, "4 carriles"]]; let anchoCalle = 6, infoCalle = ""; const edificios = [];
  let fachada = null;
  function matFachada(color, w, h) {                               // pared con ventanas: un dibujo de una ventana que se repite cada 3 m
    if (!fachada) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#3b4550"; g.fillRect(36, 24, 56, 74); g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, 121, 128, 7);
      fachada = new THREE.CanvasTexture(c); fachada.colorSpace = THREE.SRGBColorSpace; fachada.wrapS = fachada.wrapT = THREE.RepeatWrapping; }
    const t = fachada.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3))); return new THREE.MeshBasicMaterial({ color, map: t });
  }
  function simulaVuelta(zR, zL) {                                  // el coche gira a tope a la izquierda; cuando una rueda llegaría al bordillo, cambia de marcha y sigue girando
    const bR = FM.viaDel / 2 + 0.11, esq = [[FM.batalla, bR], [FM.batalla, -bR], [0, bR], [0, -bR]], ds = 0.02, z0 = zR - 0.3 - OBJ.ancho / 2;
    const cabe = (z, psi) => esq.every(([a, b]) => { const zz = z + a * Math.sin(psi) + b * Math.cos(psi); return zz <= zR - 0.05 + 1e-9 && zz >= zL + 0.05 - 1e-9; });
    let x = xtM, z = z0, psi = 0, marcha = 1, fases = 1, psiFase = 0, n = 0, minZ = 0; const cam = [[x, z, psi, 1]];
    while (psi > -Math.PI && n++ < 100000) {
      const p2 = psi - ds / RrM, x2 = x + marcha * Math.cos(p2) * ds, z2 = z + marcha * Math.sin(p2) * ds;
      if (cabe(z2, p2)) { x = x2; z = z2; psi = p2; cam.push([x, z, psi, marcha]); }
      else { if (psiFase - psi < 0.03 || fases >= 9) return { n: 0, cam, z0 }; marcha = -marcha; fases++; psiFase = psi; }
    }
    // ancho que haría falta para darla de una vez (ruedas dentro de la calzada, saliendo a 30 cm del bordillo)
    { let x1 = 0, z1 = 0, p1 = 0; while (p1 > -Math.PI) { p1 -= ds / RrM; x1 += Math.cos(p1) * ds; z1 += Math.sin(p1) * ds; for (const [a, b] of esq) minZ = Math.min(minZ, z1 + a * Math.sin(p1) + b * Math.cos(p1)); } }
    return { n: fases, cam, z0, deUna: 0.3 + OBJ.ancho / 2 - minZ + 0.05 };
  }
  function haceCalle() {
    const C = anchoCalle, tipo = C >= 11.5 ? 4 : C >= 9.5 ? 3 : 2, a = tipo === 3 ? (C - 4.4) / 2 : tipo === 4 ? C / 4 : C / 2, zR = tipo === 3 ? a / 2 + 2.2 : a / 2, zL = zR - C, zc = (zR + zL) / 2;
    const Ls = 36, xc = xtM + 1.5, ac = 2.6, x0 = xc - Ls / 2, blanco = "#e4e8eb", r = simulaVuelta(zR, zL);
    man.add(caja(Ls, 0.008, C, "#2b2f34", xc, YS - 0.005, zc));                                                       // calzada
    for (const s of [1, -1]) { const zk = s > 0 ? zR : zL; man.add(caja(Ls, 0.12, ac, "#7b8288", xc, 0, zk + s * ac / 2), caja(Ls, 0.124, 0.16, "#a9afb4", xc, 0, zk + s * 0.08)); }     // aceras y bordillos
    const discontinua = (z) => { for (let x = x0 + 1; x < x0 + Ls - 2; x += 7.5) man.add(caja(2, 0.003, 0.1, blanco, x + 1, YS + 0.003, z)); }, continua = (z) => man.add(caja(Ls, 0.003, 0.1, blanco, xc, YS + 0.003, z));
    discontinua(zc); if (tipo === 3) { continua(zR - 2.2); continua(zL + 2.2); } if (tipo === 4) { discontinua(zc + a); discontinua(zc - a); }
    // edificios a los dos lados (los del lado desde el que se mira se esconden para no tapar)
    const anchos = [9, 7, 11, 9], altos = [12, 15, 9, 13], colores = ["#b9ad9c", "#9da7b1", "#c4b39a", "#a3a8a0"], techo = new THREE.MeshBasicMaterial({ color: "#4a4f55" });
    for (const s of [1, -1]) { const g = new THREE.Group(); let x = x0, i = s > 0 ? 0 : 2;
      while (x < x0 + Ls - 0.1) { const w = Math.min(anchos[i % 4], x0 + Ls - x), h = altos[i % 4], p = matFachada(colores[i % 4], w, h), q = matFachada(colores[i % 4], 7, h);
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 7), [q, q, techo, techo, p, p]); b.position.set(x + w / 2, h / 2 + 0.12, (s > 0 ? zR : zL) + s * (ac + 3.5)); g.add(b); x += w; i++; }
      man.add(g); edificios.push({ g, lado: s * ladoMan, z: ladoMan * ((s > 0 ? zR : zL) + s * ac) }); }
    // mobiliario de calle a escala, en las aceras (son referencias normales: se pueden arrastrar y quitar)
    callado = true;
    const pone = (id, x, z, giro) => { const c = pon(id); if (!c) return; c.deEscena = true; c.x = x; c.z = ladoMan * z; c.y = 0.12; c.giro = giro || 0; situa(c); };
    pone("farola", xc - 9, zR + 0.45); pone("farola", xc + 8, zR + 0.45); pone("senal", xc + 3.2, zR + 0.4); pone("papelera", xc - 4, zR + 0.5); pone("banco", xc + 11, zR + 1.9, Math.PI); pone("buzon", xc - 12, zR + 1.8, Math.PI);
    pone("farola", xc - 1, zL - 0.45); pone("bolardo", xc + 5, zL - 0.3); pone("bolardo", xc + 6.5, zL - 0.3); pone("bolardo", xc + 8, zL - 0.3); pone("parquimetro", xc - 7, zL - 0.5); pone("contenedor", xc + 13, zL - 1.3, Math.PI / 2); pone("hombre", xc - 5, zL - 1.4, Math.PI / 2); pone("mujer", xc + 5.5, zR + 1.6, -Math.PI / 2);
    elige(null); callado = false;
    // trayectoria del eje trasero: naranja hacia delante, azul marcha atrás
    let tramo = [], marcha = 1; const cierra = () => { if (tramo.length > 1) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(tramo), linea(marcha > 0 ? "#ffb224" : "#6cc4ff", 0.14)); l.computeLineDistances(); l.renderOrder = 65; man.add(l); } };
    for (const [x, z, , m] of r.cam) { if (m !== marcha) { cierra(); tramo = tramo.slice(-1); marcha = m; } tramo.push(V3(x, 0.02, z)); } cierra();
    // cota del ancho de la calle y rótulos
    { const xq = xc - 7.5, p = [V3(xq, 0.03, zL), V3(xq, 0.03, zR), V3(xq - 0.25, 0.03, zL), V3(xq + 0.25, 0.03, zL), V3(xq - 0.25, 0.03, zR), V3(xq + 0.25, 0.03, zR)]; const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p), linea("#ffb224")); l.renderOrder = 66; man.add(l);
      const nombre = (CALLES.find((q) => Math.abs(q[0] - C) < 0.01) || [0, "calle"])[1];
      rotulo(xq, 0.05, zc, (nombre === "calle" ? "Calle" : "Calle de " + nombre) + ": " + num(C, 1) + " m entre bordillos");
      const res = r.n === 1 ? "Da la vuelta de una vez" : r.n ? "Da la vuelta en " + r.n + " maniobras" : "No consigue dar la vuelta: calle demasiado estrecha";
      rotulo(xc + 7.5, 0.05, zc, res); if (r.deUna) rotulo(xc + 7.5, 0.05, zc + (zR - zc) * 0.55, "De una vez necesita " + num(r.deUna, 1) + " m");
      infoCalle = (nombre === "calle" ? "Calle" : "Calle de " + nombre) + " de " + num(C, 1) + " m entre bordillos: " + res.charAt(0).toLowerCase() + res.slice(1) + "." + (r.deUna ? " Para darla de una vez hacen falta " + num(r.deUna, 1) + " m (sin subir las ruedas a la acera; el morro vuela sobre el bordillo)." : ""); }
    alcanceMan = Ls / 2 + 3; if (v.amplia) v.amplia(alcanceMan);
    // tiempos: llega recto, hace la maniobra (con una pausa en cada cambio de marcha) y se va recto
    const T = [0], P = [[xtM - 7, r.z0, 0]]; let t = 7 / 3.2; T.push(t); P.push([xtM, r.z0, 0]); let antes = 1;
    for (let i = 1; i < r.cam.length; i++) { const [x, z, psi, m] = r.cam[i]; if (m !== antes) { t += 0.8; T.push(t); P.push(P[P.length - 1]); antes = m; } t += 0.02 / 1.5; T.push(t); P.push([x, z, psi]); }
    if (r.n) { const u = P[P.length - 1]; t += 7 / 3.2; T.push(t); P.push([u[0] + 7 * Math.cos(u[2]), u[1] + 7 * Math.sin(u[2]), u[2]]); }
    let k = 0; const dur = (t + 0.6) * 1000;
    maniobra = { t0: performance.now(), dur, queda: true, vueltas: r.n, paso: (u) => { const tt = Math.min(t, u * dur / 1000); if (tt < T[k]) k = 0; while (k < T.length - 2 && T[k + 1] < tt) k++;
      const f = T[k + 1] > T[k] ? (tt - T[k]) / (T[k + 1] - T[k]) : 0, A = P[k], B = P[k + 1]; poseEje(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f); } };
  }
  function haceManiobra(tipo, ancho, lado) {
    const repite = !!maniobra && maniobra.tipo === tipo, real = v.ladoBordillo ? v.ladoBordillo() : 0;      // en un entorno de verdad (la calle real del coche) el bordillo está donde está
    quitaManiobra(); if (!puedeManiobrar) return; if (lado) ladoMan = lado > 0 ? 1 : -1; else if (real && !repite && tipo === "linea") ladoMan = real; man.scale.z = ladoMan;
    if (tipo === "calle") { if (ancho) anchoCalle = Math.max(4.5, Math.min(16, ancho)); haceCalle(); }
    else if (tipo === "giro") {
      const Rext = FM.giro / 2, dentro = FM.ruedaDentro || Math.atan(FM.batalla / (RrM - FM.viaDel / 2)) * 180 / Math.PI, fuera = FM.ruedaFuera || Math.atan(FM.batalla / (RrM + FM.viaDel / 2)) * 180 / Math.PI;   // si la ficha trae los ángulos de fábrica se usan esos
      circulo(xtM, RrM, Rext, 0.18); circulo(xtM, RrM, Math.max(0.2, RrM - OBJ.ancho / 2), 0.08, "#aeb6bd");
      if (FM.giroParedes) circulo(xtM, RrM, FM.giroParedes / 2, 0.05, "#aeb6bd");
      rotulo(xtM, 0.02, RrM + Rext, "Diámetro de giro " + num(FM.giro, 1) + " m"); rotulo(xtM, 0.02, RrM, "Ruedas a tope: " + Math.round(dentro) + "° la de dentro, " + Math.round(fuera) + "° la de fuera");
      alcanceMan = Math.hypot(xtM, RrM) + Rext; if (v.amplia) v.amplia(alcanceMan);             // deja mirar al centro de la maniobra, no solo al coche
      maniobra = { t0: performance.now(), dur: 14000, bucle: true, paso: (u) => { const a = (maniobra && maniobra.bucle ? u : suave(u)) * Math.PI * 2; poseEje(xtM + RrM * Math.sin(a), RrM - RrM * Math.cos(a), a); } };
    } else {
      // Aparcar en línea, con el bordillo a la derecha: el coche sale del hueco y vuelve a entrar marcha atrás con dos giros a tope.
      const hueco = 0.75, del = COCHES.find((q) => q.id === "vw_golf"), tras = COCHES.find((q) => q.id === "seat_ibiza"), L = OBJ.largo, W = OBJ.ancho;
      const d = (W + del.ancho) / 2 + 0.5, alfa = Math.acos(1 - d / (2 * RrM)), Ln = 2 * RrM * Math.sin(alfa), zb = W / 2 + 0.3;
      const c1 = coche(del); c1.position.set(L / 2 + hueco + del.largo / 2, 0, (W - del.ancho) / 2); const c2 = coche(tras); c2.position.set(-L / 2 - hueco - tras.largo / 2, 0, (W - tras.ancho) / 2); man.add(c1, c2);
      const largoB = L + del.largo + tras.largo + 4; if (!(real && ladoMan === real)) man.add(caja(largoB, 0.12, 0.3, "#8d949a", (del.largo - tras.largo) / 2, 0, zb + 0.15), caja(largoB, 0.11, 1.6, "#5d646a", (del.largo - tras.largo) / 2, 0, zb + 1.1));
      const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, fi = (u < 0.5 ? 2 * u : 2 - 2 * u) * alfa; pts.push(u < 0.5 ? V3(xtM + Ln - RrM * Math.sin(fi), 0.012, -d + RrM - RrM * Math.cos(fi)) : V3(xtM + RrM * Math.sin(fi), 0.012, -RrM + RrM * Math.cos(fi))); }
      const tr = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), linea("#ffb224", 0.12)); tr.computeLineDistances(); tr.renderOrder = 65; man.add(tr);
      rotulo(0, 0.02, zb + 0.9, "Hueco de " + num(L + 2 * hueco) + " m: el coche y " + cm(2 * hueco) + " más"); rotulo(xtM + Ln / 2, 0.02, -d - 0.5, "Marcha atrás: dos giros a tope de " + Math.round(alfa * 180 / Math.PI) + "°");
      alcanceMan = Math.hypot(L / 2 + hueco + del.largo, d + 1.5); if (v.amplia) v.amplia(alcanceMan);
      const entra = (u) => { const fi = (u < 0.5 ? 2 * u : 2 - 2 * u) * alfa; if (u < 0.5) poseEje(xtM + Ln - RrM * Math.sin(fi), -d + RrM - RrM * Math.cos(fi), -fi); else poseEje(xtM + RrM * Math.sin(fi), -RrM + RrM * Math.cos(fi), -fi); };
      maniobra = { t0: performance.now(), dur: 17000, paso: (u) => { if (u < 0.36) entra(1 - suave(u / 0.36)); else if (u < 0.46) entra(0); else entra(suave((u - 0.46) / 0.54)); } };     // sale, espera y vuelve a entrar
    }
    maniobra.tipo = tipo; maniobra.paso0 = maniobra.paso; pintaBotonesMan(); lateMan();
  }
  let latiendo = false;
  function lateMan() { if (latiendo) return; latiendo = true; (function late() { if (maniobra && maniobra.paso && maniobra.pausaU == null) { pide(3); requestAnimationFrame(late); } else latiendo = false; })(); }      // mientras dura, se pide pintar en cada fotograma (si no, el coche no se mueve)
  function pasoManiobra() {
    if (!maniobra || !maniobra.paso) return; let u = maniobra.pausaU != null ? maniobra.pausaU : Math.min(1, (performance.now() - maniobra.t0) / maniobra.dur);
    if (u >= 1 && maniobra.bucle && maniobra.pausaU == null) { maniobra.t0 = performance.now(); u = 0; }      // sin fin: al acabar la vuelta empieza otra, hasta que se pare a mano
    maniobra.paso(u);
    if (u >= 1) { maniobra.paso = null; if (!maniobra.queda) mueveC(0, 0, 0); pintaBotonesMan(); }                              // en la calle se queda donde acaba; en las otras vuelve a su sitio                                                // acaba donde empezó; el dibujo se queda hasta que se quite
  }
  let ultRepro = null, bucleRepro = false;
  function estadoMan() {
    if (repro) return { hay: 1, viva: repro.pausa ? 0 : 1, pausa: repro.pausa ? 1 : 0, bucle: bucleRepro ? 1 : 0, u: repro.s / (repro.ac[repro.ac.length - 1] || 1), nombre: repro.m.nombre || "", tipo: "guardada" };
    if (maniobra && maniobra.paso0) { const m = maniobra; return { hay: 1, viva: m.paso && m.pausaU == null ? 1 : 0, pausa: m.pausaU != null ? 1 : 0, bucle: m.bucle ? 1 : 0, u: !m.paso ? 1 : m.pausaU != null ? m.pausaU : Math.min(1, (performance.now() - m.t0) / m.dur), nombre: "", tipo: m.tipo }; }
    if (ultRepro && memorias.includes(ultRepro)) return { hay: 1, viva: 0, pausa: 0, bucle: bucleRepro ? 1 : 0, u: 1, nombre: ultRepro.nombre || "", tipo: "guardada" };
    return { hay: 0, viva: 0, pausa: 0, bucle: 0, u: 0, nombre: "", tipo: "" };
  }
  function controlMan(op) {
    if (repro) {
      const r = repro, fin = r.ac[r.ac.length - 1], va = (s) => { r.s = Math.max(0, Math.min(fin - 0.01, s)); r.i = 1; while (r.i < r.ac.length - 1 && r.ac[r.i] <= r.s) r.i++; r.espera = 0; };
      if (op === "pausa") r.pausa = !r.pausa; else if (op === "inicio") { va(0); r.pausa = true; } else if (op === "repite") { va(0); r.pausa = false; } else if (op === "avanza") va(r.s + Math.max(1, fin * 0.1)); else if (op === "retro") va(r.s - Math.max(1, fin * 0.1)); else if (op === "bucle") bucleRepro = !bucleRepro;
      pintaBotonesMan(); return;
    }
    if (maniobra && maniobra.paso0) {
      const m = maniobra, uAhora = !m.paso ? 1 : m.pausaU != null ? m.pausaU : Math.min(1, (performance.now() - m.t0) / m.dur);
      const pon = (u, pausa) => { u = Math.max(0, Math.min(0.999, u)); m.paso = m.paso0; m.t0 = performance.now() - u * m.dur; m.pausaU = pausa ? u : null; m.paso(u); pide(3); lateMan(); };
      if (op === "pausa") { if (!m.paso) pon(0, false); else pon(uAhora, m.pausaU == null); } else if (op === "inicio") pon(0, true); else if (op === "repite") pon(0, false); else if (op === "avanza") pon(uAhora + 0.1, m.pausaU != null); else if (op === "retro") pon(uAhora - 0.1, m.pausaU != null); else if (op === "bucle") m.bucle = !m.bucle;
      pintaBotonesMan(); return;
    }
    if (ultRepro && memorias.includes(ultRepro)) { if (op === "bucle") bucleRepro = !bucleRepro; else if (op === "pausa" || op === "repite" || op === "inicio") { reproduce(ultRepro); if (op === "inicio" && repro) repro.pausa = true; } }
  }
  const botonesMan = el("div", { className: "grupo" });
  const panelMan = Object.assign(document.createElement("div"), { id: "refMan", className: "refV", hidden: true }); document.body.appendChild(panelMan); movible(panelMan);
  const botonMan = Object.assign(document.createElement("button"), { type: "button", id: "refManiobras", textContent: "Maniobras" }); botonMan.setAttribute("aria-pressed", "false");
  function abreMan(si) { panelMan.hidden = !si; botonMan.setAttribute("aria-pressed", String(si)); if (si) pintaBotonesMan(); }
  if (puedeManiobrar) {
    v.botones.append(botonMan); botonMan.addEventListener("click", () => abreMan(panelMan.hidden));
    panelMan.append(el("div", { className: "cab" }, el("h2", { textContent: "Maniobras" }), triangulo(panelMan), Object.assign(bt("✕", () => abreMan(false)), { className: "cierra", ariaLabel: "Cerrar" })),
      botonesMan);
  }
  function pintaBotonesMan() {
    botonesMan.textContent = ""; if (!puedeManiobrar) return;
    botonesMan.append(bt("Círculo de giro", () => (maniobra && maniobra.tipo === "giro" ? quitaManiobra() : haceManiobra("giro")), !!maniobra && maniobra.tipo === "giro"),
      bt("Aparcar en línea", () => (maniobra && maniobra.tipo === "linea" ? quitaManiobra() : haceManiobra("linea")), !!maniobra && maniobra.tipo === "linea"));
    if (maniobra) botonesMan.append(bt("↻ Repetir", () => haceManiobra(maniobra.tipo)), bt("⇄ Cambiar de lado", () => haceManiobra(maniobra.tipo, 0, -ladoMan)));
    const enCalle = !!maniobra && maniobra.tipo === "calle";
    botonesMan.append(bt("Dar la vuelta en una calle", () => (enCalle ? quitaManiobra() : haceManiobra("calle")), enCalle), bt("Conducir", () => conduce(!drv), !!drv));
    infoRoce = null; botonesMan.append(cajaMemorias());
    const de = el("details", { className: "ajustes" }, el("summary", { textContent: "Montar mi entrada o garaje" })); de.open = !!botonesMan._entrada; de.addEventListener("toggle", () => { botonesMan._entrada = de.open; });
    for (const [k, tx] of [["calle", "Ancho de la calle"], ["puerta", "Ancho de la puerta"], ["ancho", "Ancho por dentro"], ["fondo", "Fondo"], ["alto", "Alto de las paredes"]]) {
      const i = el("input", { type: "number", min: 0.5, max: 30, step: 0.05, value: ENT[k] }); i.addEventListener("change", () => { ENT[k] = Math.max(0.5, Math.min(30, +i.value || ENT[k])); }); de.append(el("div", { className: "grupo" }, el("span", { textContent: tx + " (m)" }), i)); }
    de.append(el("div", { className: "grupo" }, bt("Montar", montaEntrada), cosas.some((c) => c.gnom === "Mi entrada") ? bt("Quitar", () => { for (const c of cosas.filter((c) => c.gnom === "Mi entrada")) quita(c); pintaBotonesMan(); }) : null));
    cajaMontados.textContent = ""; cajaMontados.append(de);
    { const dm = el("details", { className: "ajustes" }, el("summary", { textContent: "Mover el coche" })); dm.open = !!botonesMan._mover; dm.addEventListener("toggle", () => { botonesMan._mover = dm.open; });
      const gr = () => Math.round(pose.g * 180 / Math.PI), fila = (tx, ...h) => el("div", { className: "grupo" }, el("span", { textContent: tx }), ...h);
      dm.append(fila("Adelante", ...deslizador(-15, 15, 0.05, pose.x, (x) => colocaCoche(x, pose.z, gr()), (x) => num(x, 2) + " m")), fila("A un lado", ...deslizador(-15, 15, 0.05, pose.z, (x) => colocaCoche(pose.x, x, gr()), (x) => num(x, 2) + " m")),
        fila("Giro", ...deslizador(-180, 180, 1, gr(), (x) => colocaCoche(pose.x, pose.z, x), (x) => x + "°")), fila("", bt("Volver al sitio", () => { quitaManiobra(); pintaBotonesMan(); })));
      botonesMan.append(dm);
      const da = el("details", { className: "ajustes" }, el("summary", { textContent: "Aparcamientos ya montados" })); da.open = !!botonesMan._aparca; da.addEventListener("toggle", () => { botonesMan._aparca = da.open; });
      const fa = el("div", { className: "grupo" }); for (const [k, tx] of APARCA) fa.append(bt(tx, () => montaAparcamiento(k))); if (cosas.some((c) => c.gnom === "Aparcamiento")) fa.append(bt("Quitar", () => montaAparcamiento(null))); da.append(fa); cajaMontados.append(da); }
    if (enCalle) {
      for (const [w, tx] of CALLES) botonesMan.append(bt(tx + " · " + num(w, 1) + " m", () => haceManiobra("calle", w), Math.abs(anchoCalle - w) < 0.01));
      const [r, o] = deslizador(5, 15, 0.1, anchoCalle, () => {}, (x) => num(x, 1) + " m"); r.addEventListener("change", () => haceManiobra("calle", +r.value));
      botonesMan.append(el("span", { textContent: "Ancho" }), r, o, el("p", { textContent: infoCalle, className: "info" }));
    }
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
    const porCuadro = conCuadro ? CUAD.radio + Math.max(OBJ.largo, OBJ.ancho) / 2 : 0;       // con la cuadrícula puesta se puede alejar hasta verla entera
    if (!cosas.length && !alcanceMan && !porCuadro) { if (maxAntes != null) { mandos.maxDistance = maxAntes; maxAntes = null; } return; }
    let a = Math.max(alcanceMan, porCuadro); for (const c of cosas) a = Math.max(a, Math.hypot(c.x, c.z) + radioDe(c));
    if (v.amplia && cosas.length && a + 6 > alcanceMan) { alcanceMan = a + 6; v.amplia(alcanceMan); }      // la vista puede desplazarse hasta donde haya cosas puestas, y un poco más
    const medio = camara.fov * Math.PI / 360, mh = Math.min(medio, Math.atan(Math.tan(medio) * camara.aspect));
    if (maxAntes == null || mandos.maxDistance < maxAntes) maxAntes = mandos.maxDistance;
    mandos.maxDistance = Math.max(maxAntes, Math.min((a * 1.25 * M) / Math.tan(mh), Math.max(Math.max(OBJ.largo, 4) * M * 6, mapa ? Math.min(190, mapaDatos.lado * M * 1.3) : 0)));      // con un mapa puesto se puede subir hasta verlo entero
  }
  // ---------- Bola de vista (arriba a la derecha) ----------
  // Una esfera que gira con la cámara y lleva dentro la escena en pequeño: el objeto, los coches y las figuras. Arrastrarla gira la vista;
  // sus cinco puntos (frente, trasera, derecha, izquierda, arriba) llevan la vista justo a ese eje. Se mueve de sitio por la esquina.
  const bola = el("div", { id: "refBola" }), lzB = el("canvas"), asaB = el("div", { className: "cab", textContent: "⠿", title: "Mover la bola de sitio" });
  const manoB = el("div", { className: "mano", innerHTML: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>', title: "Desplazarse: con un dedo (o arrastrando) se recorre el suelo en vez de girar" });
  let desplaza = false; const giro0 = { uno: mandos.touches.ONE, izq: mandos.mouseButtons.LEFT, pant: mandos.screenSpacePanning };
  manoB.addEventListener("click", () => { desplaza = !desplaza; manoB.classList.toggle("si", desplaza); mandos.touches.ONE = desplaza ? THREE.TOUCH.PAN : giro0.uno; mandos.mouseButtons.LEFT = desplaza ? THREE.MOUSE.PAN : giro0.izq; mandos.screenSpacePanning = desplaza ? false : giro0.pant;
    if (!document.body.classList.contains("demo")) pista(desplaza ? "Desplazar: arrastra con un dedo para recorrer el suelo. Toca otra vez el botón para volver a girar." : "Girar: un dedo gira, dos acercan y desplazan."); });
  const atrasB = el("div", { className: "hist", textContent: "↶", title: "Deshacer (Ctrl+Z)" }), adelanteB = el("div", { className: "hist dos", textContent: "↷", title: "Rehacer (Ctrl+Mayús+Z)" });
  for (const [b, d] of [[atrasB, -1], [adelanteB, 1]]) { b.addEventListener("pointerdown", (e) => e.stopPropagation()); b.addEventListener("click", () => deshace(d)); }
  bola.append(lzB, asaB, botonPlano, manoB, atrasB, adelanteB, cajaPlano); document.body.appendChild(bola); movible(bola); ponCajaPlano(); pintaPlano();
  const FRB = (v.frente ?? (window.__visor && window.__visor.MODELO && window.__visor.MODELO.frente) ?? 90) * Math.PI / 180, fX = Math.sin(FRB), fZ = Math.cos(FRB);      // hacia dónde mira el frente
  const EJESB = [["F", fX, 0, fZ, "#ffb224", "De frente"], ["T", -fX, 0, -fZ, "#b48cff", "Por detrás"], ["D", -fZ, 0, fX, "#ff6b6b", "Lado derecho"], ["I", fZ, 0, -fX, "#3fd6d0", "Lado izquierdo"], ["A", 0, 1, 0, "#e8edf2", "Desde arriba"]];
  let pomosB = [], sobreB = -1, arB = null, vueloB = 0;
  const esfB = () => { const d = camara.position.clone().sub(mandos.target), r = d.length() || 1; return { r, az: Math.atan2(d.x, d.z), pol: Math.acos(Math.max(-1, Math.min(1, d.y / r))) }; };
  const ponEsfB = (r, az, pol) => { const s = Math.sin(pol); camara.position.set(mandos.target.x + r * s * Math.sin(az), mandos.target.y + r * Math.cos(pol), mandos.target.z + r * s * Math.cos(az)); mandos.update(); pide(); };
  const libreB = () => (!v.libre || v.libre()) && !(v.enZona && v.enZona());
  let orillaB = 0;                                                  // sobre qué mitad de la bola está el cursor cuando no está sobre un punto
  function cuartoB(lado) {                                          // gira hasta la siguiente vista recta (frente, lado, trasera, lado) hacia ese lado
    const a = esfB(), q = Math.PI / 2, n = a.az / q, az1 = (Math.abs(n - Math.round(n)) < 0.04 ? Math.round(n) + lado : (lado > 0 ? Math.ceil(n) : Math.floor(n))) * q, da = az1 - a.az, t0 = performance.now(), id = ++vueloB;
    (function paso() { if (id !== vueloB) return; const u = Math.min(1, (performance.now() - t0) / 520), k = u * u * (3 - 2 * u); ponEsfB(a.r, a.az + da * k, a.pol); if (u < 1) requestAnimationFrame(paso); })();
  }
  let ladoB = 1;                                                    // en qué mitad del punto está el cursor: -1 izquierda, 1 derecha
  function vuelaB(i, lado = 1) {                                     // lleva la vista a un eje, con un giro suave
    const [, dx, dy, dz] = EJESB[i], a = esfB(); let az1 = dy ? a.az : Math.atan2(dx, dz), pol1 = dy ? 0.02 : Math.PI / 2;
    if (dy) mandos.minPolarAngle = Math.min(mandos.minPolarAngle, 0.02); else mandos.maxPolarAngle = Math.max(mandos.maxPolarAngle, Math.PI / 2); pol1 = Math.max(mandos.minPolarAngle, Math.min(mandos.maxPolarAngle, pol1));
    let da = az1 - a.az; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    if (Math.abs(da) < 0.05 && Math.abs(pol1 - a.pol) < 0.06) da = lado * Math.PI / 2;      // ya se está en esa vista: otro toque da un cuarto de vuelta, hacia el lado del punto en que se toca
    const t0 = performance.now(), id = ++vueloB;
    (function paso() { if (id !== vueloB) return; const u = Math.min(1, (performance.now() - t0) / 520), k = u * u * (3 - 2 * u); ponEsfB(a.r, a.az + da * k, a.pol + (pol1 - a.pol) * k); if (u < 1) requestAnimationFrame(paso); })();
  }
  const enBola = (e) => { const r = lzB.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let m = -1; for (const p of pomosB) if (Math.hypot(p.x - x, p.y - y) < p.r + 3) { m = p.i; ladoB = x < p.x ? -1 : 1; } return m; };
  lzB.addEventListener("pointerdown", (e) => { if (e.button > 0 || !libreB()) return; e.preventDefault(); e.stopPropagation(); vueloB++; arB = { id: e.pointerId, x: e.clientX, y: e.clientY, mov: 0, pomo: enBola(e) }; lzB.style.cursor = "grabbing"; try { lzB.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ } });
  lzB.addEventListener("pointermove", (e) => {
    if (!arB) { const l0 = ladoB, o0 = orillaB, m = enBola(e), rb = lzB.getBoundingClientRect(); orillaB = m >= 0 || e.pointerType === "touch" ? 0 : (e.clientX < rb.left + rb.width / 2 ? -1 : 1); if (m !== sobreB || (m >= 0 && l0 !== ladoB) || o0 !== orillaB) { sobreB = m; lzB.title = m >= 0 ? EJESB[m][5] : "Un clic gira un cuarto hacia ese lado. Arrastra para girar libre"; lzB.style.cursor = m >= 0 ? "pointer" : "grab"; pintaBola(); } return; }
    if (e.pointerId !== arB.id) return; const dx = e.clientX - arB.x, dy = e.clientY - arB.y; arB.x = e.clientX; arB.y = e.clientY; arB.mov += Math.abs(dx) + Math.abs(dy);
    if (arB.mov > 4) { const a = esfB(); ponEsfB(a.r, a.az - dx * 0.014, Math.max(mandos.minPolarAngle, Math.min(mandos.maxPolarAngle, a.pol - dy * 0.014))); }
  });
  const sueltaB = (e) => { if (!arB || e.pointerId !== arB.id) return; if (arB.mov <= 4 && e.type === "pointerup") { if (arB.pomo >= 0) { enBola(e); vuelaB(arB.pomo, ladoB); } else { const r = lzB.getBoundingClientRect(); cuartoB(e.clientX < r.left + r.width / 2 ? -1 : 1); } } arB = null; lzB.style.cursor = "grab"; };
  lzB.addEventListener("pointerup", sueltaB); lzB.addEventListener("pointercancel", sueltaB); lzB.addEventListener("pointerleave", () => { if (!arB && (sobreB >= 0 || orillaB)) { sobreB = -1; orillaB = 0; pintaBola(); } });
  function pintaBola() {
    const zona = !!(v.enZona && v.enZona()); if (bola.hidden !== zona) bola.hidden = zona; if (zona) return;
    const css = bola.clientWidth || 136, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(css * dpr); if (lzB.width !== W) { lzB.width = W; lzB.height = W; }
    const g = lzB.getContext("2d"), e = camara.matrixWorld.elements, cx = W / 2, cy = W / 2, R = W * 0.37;
    const pr = (x, y, z) => [cx + (x * e[0] + y * e[1] + z * e[2]) * R, cy - (x * e[4] + y * e[5] + z * e[6]) * R, x * e[8] + y * e[9] + z * e[10]];      // el tercero: cuánto se acerca a quien mira
    g.clearRect(0, 0, W, W);
    const fondo = g.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R * 1.05); fondo.addColorStop(0, "rgba(70, 80, 92, 0.55)"); fondo.addColorStop(1, "rgba(14, 17, 20, 0.72)");
    g.beginPath(); g.arc(cx, cy, R * 1.04, 0, Math.PI * 2); g.fillStyle = fondo; g.fill(); g.lineWidth = dpr; g.strokeStyle = "rgba(232, 237, 242, 0.28)"; g.stroke();
    // el suelo y las líneas de la esfera: más vivas las de delante
    g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, p = pr(Math.cos(a), 0, Math.sin(a)); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.fillStyle = "rgba(232, 237, 242, 0.06)"; g.fill();
    const aro = (f) => { for (let i = 0; i < 48; i++) { const a = f(i / 48 * Math.PI * 2), b = f((i + 1) / 48 * Math.PI * 2), p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.strokeStyle = "rgba(232, 237, 242, " + (p[2] + q[2] > 0 ? 0.34 : 0.1) + ")"; g.stroke(); } };
    g.lineWidth = dpr * 0.8; aro((a) => [Math.cos(a), 0, Math.sin(a)]); aro((a) => [fX * Math.cos(a), Math.sin(a), fZ * Math.cos(a)]); aro((a) => [-fZ * Math.cos(a), Math.sin(a), fX * Math.cos(a)]);
    // la escena en pequeño
    let alc = Math.max(3, OBJ.largo * 0.6); for (const c of cosas) if (!c.oculta && !c.def.suelo && !c.deEscena) alc = Math.max(alc, Math.hypot(c.x - pose.x, c.z - pose.z) + radioDe(c));      // todo se mide desde el objeto, que es el centro de la bola
    const k = 0.9 / Math.min(alc, 14);
    const caja3 = (x, z, gi, x0, x1, z0, z1, alto, color, ancho) => { const cg = Math.cos(gi), sg = Math.sin(gi), P = (lx, y, lz) => pr((x - pose.x + lx * cg + lz * sg) * k, y * k, (z - pose.z - lx * sg + lz * cg) * k);
      const es = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ab = es.map((q) => P(q[0], 0, q[1])), ar = es.map((q) => P(q[0], alto, q[1]));
      g.strokeStyle = color; g.lineWidth = dpr * ancho; g.beginPath(); for (const cara of [ab, ar]) { g.moveTo(cara[3][0], cara[3][1]); for (const p of cara) g.lineTo(p[0], p[1]); } for (let i = 0; i < 4; i++) { g.moveTo(ab[i][0], ab[i][1]); g.lineTo(ar[i][0], ar[i][1]); } g.stroke();
      g.beginPath(); g.moveTo(ab[3][0], ab[3][1]); for (const p of ab) g.lineTo(p[0], p[1]); g.fillStyle = color; g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1; };
    for (const c of cosas) { if (c.oculta || c.def.suelo || c.deEscena) continue; const eleg = sel.includes(c), col = colorDe(c) || (eleg ? "#ffffff" : "#9fb6d0");      // con su color de grupo o de marca; lo elegido, más grueso
      if (c.def.esCoche || radioDe(c) > 0.7) caja3(c.x, c.z, c.giro, c.caja.min.x, c.caja.max.x, c.caja.min.z, c.caja.max.z, c.caja.max.y, col, eleg ? 1.8 : 0.9);
      else { const a = pr((c.x - pose.x) * k, c.y * k, (c.z - pose.z) * k), b = pr((c.x - pose.x) * k, (c.y + c.caja.max.y) * k, (c.z - pose.z) * k); g.strokeStyle = col; g.lineWidth = dpr * (eleg ? 2.2 : 1.2); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.beginPath(); g.arc(b[0], b[1], dpr * (eleg ? 3 : 2.1), 0, Math.PI * 2); g.fillStyle = col; g.fill(); } }
    caja3(pose.x, pose.z, pose.g, -OBJ.largo / 2, OBJ.largo / 2, -OBJ.ancho / 2, OBJ.ancho / 2, OBJ.alto, "#ffb224", 1.3);
    { const cg = Math.cos(pose.g), sg = Math.sin(pose.g), p = pr((OBJ.largo * 0.5 * fX * cg) * k, OBJ.alto * 0.5 * k, (OBJ.largo * 0.5 * fZ) * k); if (!pose.g) { g.beginPath(); g.arc(p[0], p[1], dpr * 2.4, 0, Math.PI * 2); g.fillStyle = "#ffb224"; g.fill(); } }      // un punto en el frente del objeto
    // los cinco puntos de los ejes: primero los de detrás
    const ps = EJESB.map((q, i) => ({ i, p: pr(q[1], q[2], q[3]) })).sort((a, b) => a.p[2] - b.p[2]); pomosB = [];
    for (const { i, p } of ps) { const cerca = p[2] > -0.15, r = W * (cerca ? 0.072 : 0.056) * (i === sobreB ? 1.18 : 1), col = EJESB[i][4];
      g.globalAlpha = cerca ? 0.5 : 0.22; g.strokeStyle = col; g.lineWidth = dpr; g.beginPath(); g.moveTo(cx, cy); g.lineTo(p[0], p[1]); g.stroke();
      g.globalAlpha = cerca ? 1 : 0.5; g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fillStyle = cerca ? col : "rgba(20, 23, 26, 0.9)"; g.fill(); g.lineWidth = dpr * 1.2; g.strokeStyle = col; g.stroke();
      g.fillStyle = cerca ? "#14171a" : col; g.font = "700 " + Math.round(r * 1.15) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(EJESB[i][0], p[0], p[1] + r * 0.06); g.globalAlpha = 1;
      if (p[2] > 0.93) for (const s of [-1, 1]) { const x = p[0] + s * (r + 5 * dpr), h = 3.4 * dpr; g.globalAlpha = i === sobreB && s === ladoB ? 1 : 0.4; g.strokeStyle = i === sobreB && s === ladoB ? "#ffffff" : col; g.lineWidth = dpr * 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x - s * h * 0.5, p[1] - h); g.lineTo(x + s * h * 0.5, p[1]); g.lineTo(x - s * h * 0.5, p[1] + h); g.stroke(); g.globalAlpha = 1; }      // en la vista en la que se está: dos flechitas, una a cada lado, para dar el cuarto de vuelta
      pomosB.push({ i, x: p[0] / dpr, y: p[1] / dpr, r: r / dpr }); }
    if (orillaB) { const x = cx + orillaB * W * 0.462, h = 5 * dpr; g.strokeStyle = "rgba(255, 255, 255, 0.9)"; g.lineWidth = dpr * 1.8; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x - orillaB * h * 0.5, cy - h); g.lineTo(x + orillaB * h * 0.5, cy); g.lineTo(x - orillaB * h * 0.5, cy + h); g.stroke(); }      // la flecha del lado hacia el que giraría un clic
  }
  function coloca() {
    pintaBola(); { const k = claveAlz(); if (k !== alzClave) { alzClave = k; pintaPlano(); } }      // al ponerse de lado (o dejar de estarlo), el plano cambia a alzado (o vuelve)
    pasoManiobra(); alcanceCamara(); puestas.length = 0; cajaP = null; ponAro();
    if (cuadro) cuadro.visible = conCuadro;
    if (edificios.length) { const cz = camara.position.z / M, alto = camara.position.y / M > 22; for (const e of edificios) e.g.visible = alto || (e.lado > 0 ? cz < e.z : cz > e.z); }
    for (const c of cosas) { const ver = !c.oculta && (c === elegida || c.previa || c.toca || (conMedidas && !c.deEscena)) && !c.def.suelo && c.def.forma !== "cinta"; c.etq.classList.toggle("choca", !!c.toca); c.etq.classList.toggle("previa", !!c.previa); if (ver) { const tx = (c.toca ? "Toca · " : "") + c.def.nombre + " · " + medidaDe(c); if (c.etq.textContent !== tx) { c.etq.textContent = tx; c.etq._w = 0; } } c.etq.classList.toggle("elegida", c === elegida); ponEtq(c.etq, c.x, c.y + c.caja.max.y + (OBJ.largo > 2.5 ? 0.14 : 0.07), c.z, ver); }
    ponMasPared();
    const cg = Math.cos(pose.g), sg = Math.sin(pose.g);          // las cotas van con el coche cuando se mueve
    for (const c of cotas) { if (conMedidas && !(c.oculta && c.e.style.opacity !== "0")) ponEtq(c.e, pose.x + c.p.x * cg + c.p.z * sg, c.p.y, pose.z - c.p.x * sg + c.p.z * cg, !c.oculta || !c.l || c.l.visible); else c.e.hidden = true; }
    const verEjes = (!!maniobra && maniobra.tipo !== "colocado") || (conMedidas && Math.abs(volante) > 0.03); ejesG.visible = verEjes;
    for (const r of ruedasL) { if (!verEjes || Math.abs(r.a) < 0.012) { r.e.hidden = true; continue; } const lx = xtM + FM.batalla + 1.78 * Math.cos(r.a), lz = r.s * FM.viaDel / 2 + 1.78 * Math.sin(r.a); ponEtq(r.e, pose.x + lx * cg + lz * sg, 0.04, pose.z - lx * sg + lz * cg, true); }
    for (const c of etqMan) ponRotulo(c);
  }
  // ---------- Ruleta: el menú redondo que sale donde se clica, y las herramientas que se usan en la propia vista 3D ----------
  // Se abre con un clic derecho corto (arrastrar con el derecho sigue desplazando la vista) o, más rápido, con Alt + botón derecho: pulsar, tirar hacia el sector y soltar.
  // Sobre el suelo sale la de añadir; sobre una figura, la de acciones; sobre el coche del visor, la suya. En el móvil: mantener el dedo, o el botón "+".
  const RR = MOVIL ? 104 : 96, R_CENTRO = 26, R_PASA = RR - 18;      // R_PASA: con el ratón, llegar a esta distancia del centro ya elige el sector
  const ruleta = el("div", { id: "refRuleta", hidden: true }); document.body.appendChild(ruleta);
  const chipHerr = el("div", { id: "refHerr", hidden: true }), etqHerr = el("div", { id: "refTrazoEtq", hidden: true }), barraFila = el("div", { id: "refFila", className: "refFlota", hidden: true }); document.body.append(chipHerr, etqHerr, barraFila);
  let rul = null, herr = null, ultimaRul = null, fila = null, cuentaFilas = 0, dcho = null, encimaLienzo = false, largoT = null;
  const prevG = new THREE.Group(); prevG.visible = false; raiz.add(prevG);
  const cajaPrev = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffb224, transparent: true, opacity: 0.42, depthWrite: false })), lineasPrev = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffb224 })); prevG.add(cajaPrev, lineasPrev);
  const ANG_FILA = [[90, "en batería"], [60, "en espiga 60°"], [45, "en espiga 45°"], [0, "en línea"]];
  const puedeRuleta = () => document.body.classList.contains("refSim") && !drv && !repro && !document.pointerLockElement && !(v.caminando && v.caminando()) && (!v.libre || v.libre()) && !document.body.classList.contains("demo");
  const trazoDe = (n) => TRAZOS.find((q) => q[0] === n);
  const ICO_RUL = {                                                 // dibujitos de la ruleta (trazo, 24 × 24)
    pared: '<rect x="3" y="6" width="18" height="12"/><path d="M3 10h18M3 14h18M9 6v4M15 6v4M6 10v4M12 10v4M18 10v4M9 14v4M15 14v4"/>',
    habitacion: '<path d="M14 20h6V4H4v16h3"/><path d="M7 20a7 7 0 0 1 7-7v7"/>',
    bordillo: '<path d="M3 16h8v-4h10"/><path d="M3 20h18"/>',
    piezas: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>',
    plazas: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M10 17V8h3.2a2.6 2.6 0 0 1 0 5.2H10"/>',
    techos: '<path d="M2.5 12.5L12 5l9.5 7.5"/><path d="M5.5 10.5V19h13v-8.5"/>',
    suelo: '<path d="M6.5 7h11L21 18H3z"/><path d="M12 7v11M4.8 12.3h14.4"/>',
    repetir: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 3.8v4.6h4.6"/>',
    columna: '<path d="M7 4h10M7 20h10M9.5 4v16M14.5 4v16"/>',
    rampa: '<path d="M3 19h18V8z"/><path d="M9 14.5l4-2.1"/>',
    bulto: '<rect x="5" y="7" width="14" height="12" rx="1.5"/><path d="M5 11h14M10.5 14h3"/>',
    murobajo: '<rect x="3" y="11" width="18" height="7"/><path d="M3 14.5h18M9 11v3.5M15 11v3.5M12 14.5V18"/>',
    fila: '<path d="M3 6h18M3 6v12M9 6v12M15 6v12M21 6v12"/>',
    plaza: '<path d="M7 19V5h10v14"/><path d="M10.5 15.5v-6h2a1.8 1.8 0 0 1 0 3.6h-2"/>',
    linea: '<path d="M3 21l5-5" /><path d="M11 13l3-3"/><path d="M17 7l4-4"/>',
    medir: '<path d="M3 16.5L16.5 3 21 7.5 7.5 21z"/><path d="M7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>',
    techo: '<path d="M2.5 8h19M5 8v11M19 8v11"/>',
    duplicar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    medidas: '<path d="M3 16.5L16.5 3 21 7.5 7.5 21zM7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>',
    girar: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3.8v4.6h-4.6"/>',
    bloquear: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    borrar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    ocultar: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><path d="M4 4l16 16"/>',
    mover: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
    otro: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M12 8v8M8 12h8"/>',
    conducir: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M3.8 10.5H10M14 10.5h6.2M12 14v6.3"/>',
    calcular: '<circle cx="5" cy="18.5" r="2"/><path d="M7 18.5h6.5a4 4 0 0 0 0-8H11a3 3 0 0 1 0-6h7"/><path d="M15.5 2l3 2.5-3 2.5"/>',
    sitio: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h4.2v-5.2h3.6v5.2H18V10"/>',
    maniobras: '<path d="M4 6h10M4 12h7M4 18h10"/><path d="M16 9l5 3-5 3z"/>' };
  const icoRul = (k) => (ICO_RUL[k] ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICO_RUL[k] + "</svg>" : "");
  // -- qué lleva cada ruleta (ocho sitios: arriba y, de ahí, en el sentido del reloj)
  function itemsSuelo() {
    const ICT = { "Pared": "pared", "Habitación": "habitacion", "Bordillo": "bordillo", "Suelo": "suelo", "Muro bajo": "murobajo", "Línea pintada": "linea", "Fila de plazas": "fila" }, ICP = { columna: "columna", rampa: "rampa", mueble: "bulto", plaza: "plaza", techo: "techo", tejado: "techos" };
    const T = (n, extra) => ({ t: n, i: ICT[n], h: (p) => usa(Object.assign({ tipo: "trazo", nombre: n, tz: trazoDe(n) }, extra), p) });
    const P = (id, t) => ({ t, i: ICP[id], h: (p) => usa({ tipo: "pieza", nombre: t, id }, p) });
    const medir = (k, tx) => ({ t: tx, i: "medir", h: (p) => usa({ tipo: "trazo", nombre: "Medida", tz: TZ_MED, estiloM: k }, p) });
    return [T("Pared"), T("Habitación"), { t: "Medir", i: "medir", sub: MARCAS_MED.map(([k, tx]) => medir(k, tx)).concat([{ t: "Altura", i: "medir", h: (p) => usa({ tipo: "pieza", nombre: "Medir altura", id: "cinta", dePie: true }, p) }]) },
      { t: "Piezas", i: "piezas", sub: [P("columna", "Columna"), P("rampa", "Rampa"), P("mueble", "Bulto"), T("Muro bajo"), T("Bordillo")] },
      { t: "Plazas", i: "plazas", sub: [{ t: "Fila de plazas", i: "fila", sub: ANG_FILA.map(([ang, tx]) => ({ t: tx[0].toUpperCase() + tx.slice(1), i: "fila", h: (p) => usa({ tipo: "fila", nombre: "Fila " + tx, ang }, p) })) }, P("plaza", "Plaza suelta"), P("plaza_paso", "Plaza de dos rayas"), { t: "Línea pintada", i: "linea", h: (p) => usa({ tipo: "trazo", nombre: "Línea pintada", tz: ["Línea pintada", 0.01, "pintura"] }, p) }] },
      { t: "Techo", i: "techos", sub: [P("techo", "Plano"), { t: "Un agua", i: "techos", h: (p) => usa({ tipo: "pieza", nombre: "Techo a un agua", id: "techo", techo: "agua" }, p) }, { t: "Dos aguas", i: "techos", h: (p) => usa({ tipo: "pieza", nombre: "Techo a dos aguas", id: "techo", techo: "aguas" }, p) }] },
      T("Suelo"),
      ultimaRul ? { t: "Otra: " + ultimaRul.nombre, i: "repetir", h: (p) => usa(Object.assign({}, ultimaRul), p) } : { t: "Repetir lo último", i: "repetir", apagado: true }];
  }
  function itemsCosa(c) {
    const las = () => (sel.includes(c) && sel.length > 1 ? sel.filter((o) => !o.fija) : [c]);
    return [
      { t: "Duplicar", i: "duplicar", h: () => { const hechas = las().map((o) => copiaDe(o, 0.6, 0.6)); elige(null); for (const o of hechas) elige(o, true); } },
      { t: "Medidas", i: "medidas", h: () => { elige(c, false); if (CONSTRUIDO.includes(c.def.id) || c.def.forma === "cinta") abreEd(true); else abre(true); } },
      { t: "Girar 90°", i: "girar", h: () => { for (const o of las()) giraUna(o, Math.PI / 2); pintaPlano(); pintaPanel(); } },
      { t: "Bloquear", i: "bloquear", h: () => { for (const o of las()) o.fija = true; elige(null); pintaPanel(); pista("Bloqueada: ya no se coge al tocarla. Se suelta con su candado, en la lista de Referencias."); } },
      { t: "Borrar", i: "borrar", rojo: true, h: () => { for (const o of las()) quita(o); } },
      { t: "Ocultar", i: "ocultar", h: () => { for (const o of las()) { o.oculta = true; situa(o); } elige(null); pintaPanel(); pista("Oculta: se vuelve a ver con su ojo, en la lista de Referencias."); } },
      { t: "Mover", i: "mover", h: () => empiezaMueve(las(), c) },
      c.def.forma === "cinta" ? { t: "Otra marca", i: "medir", h: () => { const i = MARCAS_MED.findIndex((q) => q[0] === (c.opt.estiloM || "cota")); c.opt.estiloM = estiloMed = MARCAS_MED[(i + 1) % MARCAS_MED.length][0]; construye(c); situa(c); pintaPanel(); } } :
      c.def.id === "pared" ? { t: "Seguir pared", i: "pared", h: (p) => siguePared(c, p) } : { t: "Otro igual", i: "otro", h: () => { const n = copiaDe(c, 0, 0); elige(n, false); empiezaMueve([n], n, true); } }];
  }
  const masPared = [0, 1].map((i) => { const b = el("button", { type: "button", className: "refMas", textContent: "+", title: "Sacar otra pared de esta punta", hidden: true }); b.addEventListener("pointerdown", (e) => e.stopPropagation()); b.addEventListener("click", (e) => { e.stopPropagation(); const c = b._c; if (!c || !cosas.includes(c)) return; const q = puntasDe(c)[i]; siguePared(c, { x: q[0], z: q[1] }); }); etqs.appendChild(b); return b; });
  function ponMasPared() {                                          // una pared elegida, sola y sin herramienta: un «+» más allá de cada punta
    const c = sel.length === 1 && sel[0].def.id === "pared" && !sel[0].fija && !sel[0].oculta && !herr && !arr && !rul && document.body.classList.contains("refSim") ? sel[0] : null;
    if (!c) { for (const b of masPared) b.hidden = true; return; }
    const ps = puntasDe(c), d = 0.32; masPared.forEach((b, i) => { const q = ps[i], o = ps[1 - i], L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; b._c = c; ponEtq(b, q[0] + (q[0] - o[0]) / L * d, yDe(c) + 0.25, q[1] + (q[1] - o[1]) / L * d, true); });
  }
  function siguePared(c, p) {                                         // otra pared que sale de la esquina de esta (la más cercana a donde se abrió la ruleta); el imán la encaja como a las demás
    const L = (c.opt.ancho || 1) / 2, cg = Math.cos(c.giro), sg = Math.sin(c.giro), e1 = [c.x + cg * L, c.z - sg * L], e2 = [c.x - cg * L, c.z + sg * L], a = !p || Math.hypot(p.x - e1[0], p.z - e1[1]) <= Math.hypot(p.x - e2[0], p.z - e2[1]) ? e1 : e2;
    elige(null); dejaHerr(); herr = { tipo: "trazo", nombre: "Pared", tz: ["Pared", c.opt.alto || 2.5], a: [a[0], a[1]], b: [a[0], a[1]], ang: 90, lado: 1, ancho: 2.5, largo: 5 }; ultimaRul = { tipo: "trazo", nombre: "Pared", tz: herr.tz };
    previa(); pintaHerr(); pista("La pared sale de esa esquina: llévala hasta donde acaba y haz clic");
  }
  function itemsCoche() {
    return [{ t: "Conducir", i: "conducir", h: () => conduce(true) }, { t: "Calcular cómo aparcar", i: "calcular", h: () => { abreMan(true); calculaAparcar(); } }, { t: "Girar 90°", i: "girar", h: () => { mueveC(pose.x, pose.z, pose.g + Math.PI / 2); pintaBarraCoche(); } }, null,
      { t: "A su sitio", i: "sitio", h: () => { quitaManiobra(); pintaBarraCoche(); } }, null, { t: "Mover", i: "mover", h: () => { eligeCoche(true); dejaHerr(); herr = { tipo: "mueve", nombre: "Mover el coche", coche: true, x0: pose.x, z0: pose.z, g0: pose.g }; pintaHerr(); } }, { t: "Maniobras", i: "maniobras", h: () => abreMan(true) }];
  }
  function copiaDe(c, dx, dz) { const antes = callado; callado = true; const n = pon(c.def.id); callado = antes; Object.assign(n.opt, JSON.parse(JSON.stringify(c.opt))); construye(n); n.x = c.x + dx; n.z = c.z + dz; n.y = c.y; n.giro = c.giro; situa(n); etiquetaDe(n); return n; }
  // -- abrir, pintar y elegir
  function abreRuleta(e, gesto, forzada) {
    cierraRuleta(); if (!puedeRuleta()) return;
    let items = forzada, titulo = "Añadir aquí", p = null;
    if (!items) {
      let c = cosas.length ? cosaEn(e) : null; if (c && c.def.id === "suelo_pieza") c = null; apunta(e); const s = enSuelo(0); p = s ? { x: s.x, z: s.z } : null;      // sobre un suelo trazado se sigue añadiendo, como sobre el suelo de verdad
      if (c) { items = itemsCosa(c); titulo = c.def.nombre; if (!sel.includes(c)) elige(c, false); }
      else if (cocheListo && puedeManiobrar && cocheEn()) { items = itemsCoche(); titulo = "El coche"; }
      else { if (!p) return; items = itemsSuelo(); }
    }
    const x = Math.max(RR + 96, Math.min(innerWidth - RR - 96, e.clientX)), y = Math.max(RR + 46, Math.min(innerHeight - RR - 46, e.clientY));      // cerca de un borde se aparta lo justo para caber
    rul = { x, y, p, items, pila: [], titulo, gesto: !!gesto, id: e.pointerId, sobre: -1, t: performance.now(), armada: Math.hypot(e.clientX - x, e.clientY - y) < R_CENTRO + 6 }; pintaRuleta();
  }
  function pintaRuleta(sinAnimar) {
    if (!rul) { ruleta.hidden = true; return; } ruleta.textContent = ""; ruleta.classList.toggle("sale", !sinAnimar); rul.nodos = []; ruleta.hidden = false; ruleta.style.left = rul.x + "px"; ruleta.style.top = rul.y + "px";
    ruleta.append(el("div", { className: "fondo" }), el("div", { className: "aro" }), el("div", { className: "c", textContent: rul.pila.length ? "‹" : "✕" }), el("div", { className: "tit", textContent: rul.titulo }));
    rul.items.forEach((it, i) => { if (!it) return; const a = -Math.PI / 2 + i * Math.PI / 4, cx = Math.cos(a), b = el("div", { className: "s" + (it.apagado ? " apagado" : "") + (it.rojo ? " rojo" : "") + (i === rul.sobre ? " on" : "") }); b.innerHTML = icoRul(it.i); b.append(it.t + (it.sub ? " ▸" : ""));
      b.style.left = (RR * cx).toFixed(1) + "px"; b.style.top = (RR * Math.sin(a)).toFixed(1) + "px"; b.style.transform = "translate(" + (cx > 0.3 ? "-14px" : cx < -0.3 ? "calc(-100% + 14px)" : "-50%") + ", -50%)"; ruleta.append(b); rul.nodos[i] = b; });
  }
  function marcaSector(i) { if (!rul || i === rul.sobre) return; const a = rul.nodos && rul.nodos[rul.sobre], b = rul.nodos && rul.nodos[i]; if (a) a.classList.remove("on"); if (b) b.classList.add("on"); rul.sobre = i; }
  function cierraRuleta() { if (!rul) return; rul = null; ruleta.hidden = true; }
  function sectorEn(e) { if (!rul) return -1; const dx = e.clientX - rul.x, dy = e.clientY - rul.y; if (Math.hypot(dx, dy) < R_CENTRO) return -1; const i = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 2) % 8 + 8) % 8, it = rul.items[i]; return it && !it.apagado ? i : -1; }
  function eligeSector(i) {
    const it = rul && rul.items[i]; if (!it) return;
    if (it.sub) { rul.pila.push([rul.items, rul.titulo]); rul.items = it.sub; rul.titulo = it.t; rul.sobre = -1; rul.gesto = false; pintaRuleta(); return; }
    const p = rul.p; cierraRuleta(); it.h(p);
  }
  function atrasRuleta() { if (!rul) return; if (rul.pila.length) { const [items, titulo] = rul.pila.pop(); rul.items = items; rul.titulo = titulo; rul.sobre = -1; pintaRuleta(); } else cierraRuleta(); }
  // -- las herramientas: trazar, pintar una fila de plazas, mover lo que se lleva en el cursor. Siguen puestas hasta Esc o un clic derecho.
  function usa(h, p) {
    ultimaRul = { tipo: h.tipo, nombre: h.nombre, tz: h.tz, id: h.id, ang: h.ang, estiloM: h.estiloM, dePie: h.dePie, techo: h.techo };
    if (h.tipo === "pieza") { const antes = callado; callado = true; const c = pon(h.id); if (h.techo) ponTecho(c, h.techo); if (h.dePie) { c.opt.dePie = true; c.opt.estiloM = estiloMed; c.opt.color = colorMed; construye(c); } callado = antes; if (p) { c.x = Math.round(p.x * 20) / 20; c.z = Math.round(p.z * 20) / 20; situa(c); } elige(c, false); empiezaMueve([c], c, true); herr.nombre = h.nombre; pintaHerr(); return; }      // la pieza va con el cursor: un clic la planta, Esc la quita
    dejaHerr(); herr = { tipo: h.tipo, nombre: h.nombre, tz: h.tz, estiloM: h.estiloM, a: null, b: null, ang: h.ang != null ? h.ang : fila ? fila.ang : 90, lado: 1, ancho: fila ? fila.ancho : 2.5, largo: fila ? fila.largo : 5 };
    if (p) { herr.cur = puntoHerr(p); previa(); }      // desde la ruleta no se planta nada: la muestra va con el cursor y el primer clic izquierdo marca dónde empieza
    pintaHerr();
  }
  function empiezaMueve(lista, ref, nueva) { dejaHerr(); herr = { tipo: "mueve", nombre: "Mover", lista: lista.map((o) => [o, o.x, o.z]), ref, rx: ref.x, rz: ref.z, nueva: !!nueva }; pintaHerr(); }
  function empiezaGoma() { dejaHerr(); elige(null); herr = { tipo: "goma", nombre: "Goma", n: 0 }; pintaHerr(); pista("Goma: clic en lo que sobra. Ctrl+Z devuelve lo borrado."); }
  function gomaEn(e, borra) {
    const c = cosaEn(e), vale = !!c && !c.fija && !c.previa; etqHerr.hidden = !vale; if (!vale) return;
    etqHerr.textContent = "Borrar: " + c.def.nombre + " · " + medidaDe(c); etqHerr.style.left = (e.clientX + 16) + "px"; etqHerr.style.top = (e.clientY + 18) + "px";
    if (borra) { quita(c); etqHerr.hidden = true; herr.n++; pista(herr.n + (herr.n === 1 ? " cosa borrada" : " cosas borradas") + " · Ctrl+Z las devuelve"); }
  }
  function dejaHerr(cancela) {
    if (!herr) return; const h = herr; herr = null;
    if (h.tipo === "mueve" && cancela) { if (h.coche) mueveC(h.x0, h.z0, h.g0); else if (h.nueva) for (const [o] of h.lista) quita(o); else for (const [o, x, z] of h.lista) { o.x = x; o.z = z; situa(o); } }
    if (h.mandos != null) mandos.enabled = h.mandos; prevG.visible = false; etqHerr.hidden = true; pintaHerr(); pide();
  }
  function pintaHerr() {
    chipHerr.textContent = ""; chipHerr.hidden = !herr; lienzo.style.cursor = herr ? "crosshair" : ""; if (!herr) return;
    const como = herr.tipo === "goma" ? "clic en lo que quieras borrar, o pasa por encima con el botón pulsado" : herr.tipo === "mueve" ? "muévelo y haz clic para soltarlo" : herr.tipo === "fila" ? "arrastra la línea donde van (la rueda cambia el ángulo)" : herr.tz && herr.tz[2] && herr.tz[2] !== "pintura" ? "clic en una esquina y clic en la otra (o arrastra)" : herr.a ? "llévala hasta donde acaba y haz clic, o escribe la medida y pulsa Intro" : "clic donde empieza y clic donde acaba (o arrastra)";
    chipHerr.append(el("b", { textContent: herr.nombre }), el("span", { textContent: " · " + como + " · Esc o clic derecho para dejarla" }), Object.assign(bt("✕", () => dejaHerr(true)), { className: "mini", title: "Dejar la herramienta" }));
  }
  const puntoHerr = (p) => encaja(p.x, p.z, herr && herr.a && (herr.tipo === "fila" || (herr.tz && (!herr.tz[2] || herr.tz[2] === "pintura" || herr.tz[2] === "medida"))) ? herr.a : null);
  function plazasDe(f) {                                              // dónde cae cada plaza de una fila: [x, z, giro, ancho, fondo]
    const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz), out = []; if (L < 0.5) return out;
    const ux = dx / L, uz = dz / L, nx = -uz * f.lado, nz = ux * f.lado, g = Math.atan2(-uz, ux), th = f.ang * Math.PI / 180, vu = f.lado < 0 ? Math.PI : 0;      // vu: la raya del fondo cae siempre en la línea que se traza, y el lado abierto, al otro lado
    if (f.ang === 0) { const n = Math.floor(L / f.largo + 1e-6); for (let i = 0; i < n; i++) { const s = (i + 0.5) * f.largo; out.push([f.a[0] + ux * s + nx * f.ancho / 2, f.a[1] + uz * s + nz * f.ancho / 2, g + vu, f.largo, f.ancho]); } return out; }
    const paso = f.ancho / Math.sin(th), cola = f.largo * Math.cos(th), fondo = f.largo * Math.sin(th) + f.ancho * Math.cos(th), n = Math.floor((L - cola) / paso + 1e-6);
    for (let i = 0; i < n; i++) { const s = i * paso + (paso + cola) / 2; out.push([f.a[0] + ux * s + nx * fondo / 2, f.a[1] + uz * s + nz * fondo / 2, g + f.lado * (Math.PI / 2 - th) + vu, f.ancho, f.largo]); }
    return out;
  }
  const textoFila = (f, n) => n + (n === 1 ? " plaza" : " plazas") + " " + ANG_FILA.find((q) => q[0] === f.ang)[1] + " · " + num(Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), 1) + " m";
  // Escribir la medida: con el trazo empezado se teclea el largo (4,5) y Intro lo deja hecho; en habitaciones y suelos, ancho x fondo (4x3).
  function aplicaTecla() {
    const h = herr; if (!h || !h.a || !h.tecla) return false; const rect = h.tz && (h.tz[2] === "rect" || h.tz[2] === "suelo"), b = h.b || h.a, nn = h.tecla.split("x").map((s) => parseFloat(s.replace(",", ".")));
    if (rect) { const w = nn[0], d = nn.length > 1 && nn[1] > 0 ? nn[1] : null, sx = b[0] < h.a[0] ? -1 : 1, sz = b[1] < h.a[1] ? -1 : 1; if (!(w > 0)) return false; h.b = [h.a[0] + sx * w, d ? h.a[1] + sz * d : (Math.abs(b[1] - h.a[1]) > 0.05 ? b[1] : h.a[1] + sz * w)]; return true; }
    const L = nn[0]; if (!(L > 0)) return false; let dx = b[0] - h.a[0], dz = b[1] - h.a[1], D = Math.hypot(dx, dz); if (D < 0.01) { dx = 1; dz = 0; D = 1; } h.b = [h.a[0] + dx / D * L, h.a[1] + dz / D * L]; return true;
  }
  function teclaHerr(e) {                                           // devuelve si la tecla era para la medida
    const h = herr; if (!h || !h.a || h.tipo === "mueve" || e.ctrlKey || e.metaKey || e.altKey) return false; const a = document.activeElement; if (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)) return false;
    const rect = h.tz && (h.tz[2] === "rect" || h.tz[2] === "suelo"), k = e.key; let s = h.tecla || "";
    if (/^[0-9]$/.test(k)) s += k; else if ((k === "," || k === ".") && !/[,.]/.test(s.split("x").pop())) s += ","; else if ((k === "x" || k === "X" || k === "*") && rect && s && !s.includes("x")) s += "x"; else if (k === "Backspace" && s) s = s.slice(0, -1);
    else if (k === "Enter" && s) { if (aplicaTecla()) { h.abajo = null; acabaHerr(); } return true; } else return false;
    if (s.length > 12) return true; h.tecla = s; aplicaTecla(); previa(); return true;
  }
  function previa(e) {
    let h = herr; if (!h || h.tipo === "mueve" || (!h.a && !h.cur)) { prevG.visible = false; etqHerr.hidden = true; return; }
    const muestra = !h.a;                                             // sin empezar: una muestra de lo que se va a poner, pegada al cursor
    if (muestra) { const q = h.cur, m = h.tipo === "fila" ? [5.2, 0] : h.tz[2] === "rect" ? [3, 2.4] : h.tz[2] === "suelo" ? [2, 2] : h.tz[2] === "pintura" ? [1.5, 0] : h.tz[2] === "medida" ? [2, 0] : [1.2, 0]; h = Object.assign({}, h, { a: q, b: [q[0] + m[0], q[1] + m[1]] }); }
    const a = h.a, b = h.b || a, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), pts = []; let texto = "";
    const marco = (x, z, g, w, f) => { const q = [[-w / 2, -f / 2], [w / 2, -f / 2], [w / 2, f / 2], [-w / 2, f / 2]].map(([lx, lz]) => V3(x + lx * Math.cos(g) + lz * Math.sin(g), YS + 0.03, z - lx * Math.sin(g) + lz * Math.cos(g))); for (let i = 0; i < 4; i++) pts.push(q[i], q[(i + 1) % 4]); };
    cajaPrev.visible = false;
    if (h.tipo === "fila") { const ps = plazasDe(h); for (const q of ps) marco(...q); pts.push(V3(a[0], YS + 0.03, a[1]), V3(b[0], YS + 0.03, b[1])); texto = textoFila(h, ps.length); }
    else if (h.tz[2] === "rect" || h.tz[2] === "suelo") { marco((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, Math.abs(dx), Math.abs(dz)); texto = num(Math.abs(dx), 2) + " × " + num(Math.abs(dz), 2) + " m"; }
    else { const fino = h.tz[2] === "pintura" || h.tz[2] === "medida", alto = fino ? 0.02 : h.tz[1]; cajaPrev.visible = L > 0.01; cajaPrev.scale.set(Math.max(L, 0.01), alto, h.tz[2] === "medida" ? 0.05 : fino ? 0.12 : 0.15); cajaPrev.position.set((a[0] + b[0]) / 2, YS + alto / 2, (a[1] + b[1]) / 2); cajaPrev.rotation.y = Math.atan2(-dz, dx); texto = num(L, 2) + " m"; }
    lineasPrev.geometry.dispose(); lineasPrev.geometry = new THREE.BufferGeometry().setFromPoints(pts); prevG.visible = true;
    etqHerr.textContent = muestra ? h.nombre + " · clic para empezar" : texto + (herr.tecla ? "  ⌨ " + herr.tecla.replace("x", " × ") + " · Intro" : ""); etqHerr.hidden = false; if (e) { etqHerr.style.left = (e.clientX + 16) + "px"; etqHerr.style.top = (e.clientY + 18) + "px"; } pide();
  }
  function acabaHerr() {                                              // el trazo se vuelve piezas de verdad y la herramienta se deja: para otra, clic derecho y tirar hacia su sector
    const h = herr; if (!h || !h.a || !h.b) return; const a = h.a, b = h.b, dx = Math.abs(b[0] - a[0]), dz = Math.abs(b[1] - a[1]), largo = Math.hypot(dx, dz), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, antes = callado; callado = true; let hecho = false;
    const pared = (x, z, L, g, alto) => { const c = pon("pared"); c.opt.ancho = L; c.opt.fondo = 0.15; c.opt.alto = alto; construye(c); c.x = x; c.z = z; c.y = 0; c.giro = g; situa(c); etiquetaDe(c); return c; };
    if (h.tipo === "fila") { const ps = plazasDe(h); if (ps.length) { fila = { a, b, lado: h.lado, ang: h.ang, ancho: h.ancho, largo: h.largo, cosas: [], n: ++cuentaFilas }; haceFila(); hecho = true; } }
    else if (h.tz[2] === "rect") { if (dx >= 0.5 && dz >= 0.5) { const hechas = [[cx, Math.min(a[1], b[1]), dx, 0], [cx, Math.max(a[1], b[1]), dx, 0], [Math.min(a[0], b[0]), cz, dz, Math.PI / 2], [Math.max(a[0], b[0]), cz, dz, Math.PI / 2]].map(([x, z, L, g]) => pared(x, z, L + (g ? 0.15 : 0), g, h.tz[1])); agrupa(hechas, "Habitación " + (++cuentaHab)); elige(null); for (const c of hechas) elige(c, true); hecho = true; } }
    else if (h.tz[2] === "suelo") { if (dx >= 0.3 && dz >= 0.3) { const c = pon("suelo_pieza"); c.opt.ancho = dx; c.opt.fondo = dz; c.opt.textura = texSueloEd; construye(c); c.x = cx; c.z = cz; c.y = 0.004; c.giro = 0; situa(c); elige(c, false); hecho = true; } }
    else if (h.tz[2] === "medida") { if (largo >= 0.05) { if (h.estiloM) estiloMed = h.estiloM; const c = pon("cinta"); c.opt.ancho = Math.round(largo * 1000) / 1000; c.opt.estiloM = estiloMed; c.opt.color = colorMed; construye(c); c.x = cx; c.z = cz; c.y = 0; c.giro = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); situa(c); etiquetaDe(c); elige(c, false); hecho = true; } }
    else if (h.tz[2] === "pintura") { if (largo >= 0.2) { const c = pon("suelo_pieza"); c.opt.ancho = largo; c.opt.fondo = 0.12; c.opt.alto = 0.01; c.opt.textura = ""; c.opt.color = "#f4f4f0"; construye(c); c.x = cx; c.z = cz; c.y = 0.006; c.giro = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); situa(c); etiquetaDe(c); elige(c, false); hecho = true; } }
    else if (largo >= 0.2) { const c = pared(cx, cz, largo, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), h.tz[1]); elige(c, false); hecho = true; }
    callado = antes; h.a = null; h.b = null; h.cur = null; prevG.visible = false; etqHerr.hidden = true; if (hecho) { herr = null; if (h.mandos != null) mandos.enabled = h.mandos; pintaHerr(); pintaPanel(); } pintaBarraFila(); pide();
  }
  // Lo mismo, pedido desde el mando del móvil: allí se marcan los dos puntos en el plano y aquí se construye.
  const TZ_MANDO = { pared: ["Pared", 2.5], muro: ["Muro bajo", 1], bordillo: ["Bordillo", 0.14], habitacion: ["Habitación", 2.5, "rect"], suelo: ["Suelo", 0.02, "suelo"], linea: ["Línea pintada", 0.01, "pintura"], medida: TZ_MED };
  function trazaDesde(que, a, b) {
    const tz = TZ_MANDO[que]; if (!tz && que !== "fila") return false; dejaHerr();
    herr = { tipo: que === "fila" ? "fila" : "trazo", nombre: tz ? tz[0] : "Fila en batería", tz, a: [a[0], a[1]], b: [b[0], b[1]], ang: 90, lado: 1, ancho: 2.5, largo: 5 };
    acabaHerr(); const hecho = !herr; if (herr) dejaHerr(); return hecho;
  }
  function haceFila() {                                               // pone (o rehace) las plazas de la fila que se está retocando
    if (!fila) return; const antes = callado; callado = true; for (const c of fila.cosas) if (cosas.includes(c)) quita(c); fila.cosas = [];
    for (const [x, z, g, w, f] of plazasDe(fila)) { const c = pon("plaza"); c.opt.ancho = w; c.opt.fondo = f; construye(c); c.x = x; c.z = z; c.giro = g; situa(c); etiquetaDe(c); fila.cosas.push(c); }
    if (fila.cosas.length) agrupa(fila.cosas, "Fila de plazas " + fila.n); callado = antes; elige(null); pintaPanel(); pintaBarraFila(); pide();
  }
  function pintaBarraFila() {
    barraFila.textContent = ""; if (fila) fila.cosas = fila.cosas.filter((c) => cosas.includes(c)); if (!fila || !fila.cosas.length) { fila = fila && fila.cosas.length ? fila : null; barraFila.hidden = true; return; } barraFila.hidden = false;
    const f = fila, ia = ANG_FILA.findIndex((q) => q[0] === f.ang), [ra, oa] = deslizador(2, 3.6, 0.05, f.ancho, (x) => { f.ancho = x; }, (x) => num(x, 2) + " m"), [rl, ol] = deslizador(4, 7, 0.1, f.largo, (x) => { f.largo = x; }, (x) => num(x, 1) + " m");
    ra.addEventListener("change", haceFila); rl.addEventListener("change", haceFila);
    barraFila.append(el("b", { textContent: textoFila(f, f.cosas.length) }),
      Object.assign(bt("⇄ Lado", () => { f.lado = -f.lado; haceFila(); }), { title: "Pasar las plazas al otro lado de la línea" }),
      Object.assign(bt("Ángulo", () => { f.ang = ANG_FILA[(ia + 1) % ANG_FILA.length][0]; haceFila(); }), { title: "Batería, espiga a 60°, espiga a 45° o en línea" }),
      el("span", { textContent: "Ancho" }), ra, oa, el("span", { textContent: "Largo" }), rl, ol,
      Object.assign(bt("Otra enfrente", () => { const th = f.ang * Math.PI / 180, fondo = f.ang === 0 ? f.ancho : f.largo * Math.sin(th) + f.ancho * Math.cos(th), pasillo = f.ang === 90 ? 5.5 : f.ang === 0 ? 3.5 : 4.5, dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz), nx = -dz / L * f.lado, nz = dx / L * f.lado, d = 2 * fondo + pasillo;
        fila = { a: [f.a[0] + nx * d, f.a[1] + nz * d], b: [f.b[0] + nx * d, f.b[1] + nz * d], lado: -f.lado, ang: f.ang, ancho: f.ancho, largo: f.largo, cosas: [], n: ++cuentaFilas }; haceFila(); }), { title: "Otra fila igual al otro lado de un pasillo" }),
      Object.assign(bt("✓", () => { fila = null; pintaBarraFila(); }), { className: "mini", title: "Hecho: dejar la fila así" }));
  }
  // -- ratón, dedo y teclado
  const sueloDe = (e) => { apunta(e); const s = enSuelo(0); return s ? { x: s.x, z: s.z } : null; };
  lienzo.addEventListener("pointerenter", () => { encimaLienzo = true; }); lienzo.addEventListener("pointerleave", () => { encimaLienzo = false; });
  window.addEventListener("pointerdown", (e) => {
    if (rul) {                                                      // con la ruleta abierta, cualquier pulsación es suya
      if (rul.gesto && e.pointerId === rul.id) return; e.stopImmediatePropagation(); e.preventDefault();
      if (e.button === 2) { cierraRuleta(); return; }
      const d = Math.hypot(e.clientX - rul.x, e.clientY - rul.y), i = sectorEn(e); if (d < R_CENTRO) atrasRuleta(); else if (i >= 0 && d < RR + 150) eligeSector(i); else cierraRuleta(); return;
    }
    if (e.target !== lienzo) return;
    if (e.button === 2) {
      dcho = { x: e.clientX, y: e.clientY, id: e.pointerId, alt: e.altKey };
      if (e.altKey && puedeRuleta() && !herr) { e.stopImmediatePropagation(); e.preventDefault(); abreRuleta(e, true); }      // vía rápida: sale ya, se tira hacia el sector y se suelta
      return;
    }
    if (e.button !== 0) return;
    if (e.pointerType === "touch" && !herr && e.isPrimary && puedeRuleta()) { clearTimeout(largoT && largoT.t); const q = { x: e.clientX, y: e.clientY, id: e.pointerId, pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY };      // en el móvil, mantener el dedo quieto abre la ruleta
      q.t = setTimeout(() => { if (largoT !== q || arr) return; largoT = null; abreRuleta(q, true); if (rul) { rul.mandos = mandos.enabled; mandos.enabled = false; if (navigator.vibrate) navigator.vibrate(12); } }, 480); largoT = q; }
    if (!herr) return;
    if (herr.tipo === "goma") { e.stopImmediatePropagation(); e.preventDefault(); herr.pid = e.pointerId; herr.mandos = mandos.enabled; mandos.enabled = false; herr.borra = true; gomaEn(e, true); return; }      // la goma: un clic borra lo que hay debajo; con el botón pulsado, todo lo que se pisa
    const p = sueloDe(e); if (!p) return; e.stopImmediatePropagation(); e.preventDefault();
    if (herr.tipo === "mueve") { const h = herr; herr = null; pintaHerr(); if (!h.coche) { for (const [o] of h.lista) acopla(o); pintaPanel(); } return; }      // un clic suelta lo que se llevaba
    herr.pid = e.pointerId; herr.mandos = mandos.enabled; mandos.enabled = false; try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* puntero de prueba */ }
    const q = puntoHerr(p); if (!herr.a) { herr.a = q; herr.b = q; herr.abajo = { x: e.clientX, y: e.clientY }; previa(e); } else { herr.b = q; herr.abajo = null; acabaHerr(); }
  }, true);
  window.addEventListener("pointermove", (e) => {
    if (largoT && e.pointerId === largoT.id && Math.hypot(e.clientX - largoT.x, e.clientY - largoT.y) > 8) { clearTimeout(largoT.t); largoT = null; }
    if (rul) {
      const i = sectorEn(e); marcaSector(i);
      if (!rul.gesto && e.pointerType === "mouse" && !e.buttons) {      // con el ratón basta mover: sale la ruleta, se tira hacia un sector y al llegar al rótulo se elige, sin otro clic; un submenú se abre ahí mismo, para seguir tirando
        const d = Math.hypot(e.clientX - rul.x, e.clientY - rul.y);
        if (d < R_CENTRO + 6) rul.armada = true;                       // (si la ruleta salió apartada del borde, primero hay que pasar por el centro)
        else if (rul.armada && i >= 0 && d >= R_PASA && !rul.items[i].rojo) {      // lo que borra pide su clic
          if (rul.items[i].sub) { rul.x = Math.max(RR + 96, Math.min(innerWidth - RR - 96, e.clientX)); rul.y = Math.max(RR + 46, Math.min(innerHeight - RR - 46, e.clientY)); rul.armada = Math.hypot(e.clientX - rul.x, e.clientY - rul.y) < R_CENTRO + 6; }
          eligeSector(i);
        }
      }
      return;
    }
    if (!herr || (e.target !== lienzo && e.pointerId !== herr.pid)) return;
    if (herr.tipo === "goma") { gomaEn(e, !!herr.borra && e.buttons === 1); return; }
    const p = sueloDe(e); if (!p) return;
    if (herr.tipo === "mueve") { const x = Math.round(p.x * 20) / 20, z = Math.round(p.z * 20) / 20; if (herr.coche) mueveC(x, z, pose.g); else for (const [o, x0, z0] of herr.lista) { o.x = x0 + x - herr.rx; o.z = z0 + z - herr.rz; situa(o); } return; }
    if (herr.a) { herr.b = puntoHerr(p); if (herr.tecla) aplicaTecla(); previa(e); } else { herr.cur = puntoHerr(p); previa(e); }      // con una medida tecleada, el cursor solo da la dirección
  }, true);
  window.addEventListener("pointerup", (e) => {
    if (largoT && e.pointerId === largoT.id) { clearTimeout(largoT.t); largoT = null; }
    if (rul && rul.gesto && (e.pointerId === rul.id || e.button === 2)) {                        // se suelta el gesto: en un sector se elige; en el centro la ruleta se queda abierta para elegir con un clic
      if (rul.mandos != null) { mandos.enabled = rul.mandos; rul.mandos = null; } rul.gesto = false; const i = sectorEn(e); if (i >= 0) eligeSector(i); dcho = null; return;
    }
    if (e.button === 2 && dcho && e.pointerId === dcho.id) { const d = dcho; dcho = null; if (d.alt || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return;      // arrastró: era desplazar la vista, como siempre
      if (herr) { dejaHerr(true); pista("Herramienta dejada"); return; } if (puedeRuleta()) abreRuleta(e, false); return; }
    if (!herr || e.pointerId !== herr.pid) return; herr.pid = null; herr.borra = false; if (herr.mandos != null) { mandos.enabled = herr.mandos; herr.mandos = null; }
    if (herr.a && herr.abajo && Math.hypot(e.clientX - herr.abajo.x, e.clientY - herr.abajo.y) > 8) acabaHerr(); else if (herr) herr.abajo = null;      // arrastrando, al soltar se acaba; con un clic, se espera al segundo clic
  }, true);
  lienzo.addEventListener("wheel", (e) => { if (!herr || herr.tipo !== "fila" || !herr.a) return; e.preventDefault(); e.stopImmediatePropagation(); const i = ANG_FILA.findIndex((q) => q[0] === herr.ang); herr.ang = ANG_FILA[(i + (e.deltaY > 0 ? 1 : ANG_FILA.length - 1)) % ANG_FILA.length][0]; herr.nombre = "Fila " + ANG_FILA.find((q) => q[0] === herr.ang)[1]; pintaHerr(); previa(e); }, { capture: true, passive: false });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Alt" && (encimaLienzo || rul)) { e.preventDefault(); return; }      // que Alt no se lleve el foco al menú del navegador
    if (!rul && teclaHerr(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; }      // con un trazo empezado, los números son su medida
    if (e.key !== "Escape") return;
    if (rul) { e.stopImmediatePropagation(); atrasRuleta(); } else if (herr) { e.stopImmediatePropagation(); if (herr.a && herr.tipo !== "mueve") { herr.a = null; herr.b = null; herr.tecla = ""; previa(); } else dejaHerr(true); }
  }, true);
  window.addEventListener("keyup", (e) => { if (e.key === "Alt" && (encimaLienzo || rul)) e.preventDefault(); }, true);
  if (MOVIL) { const mas = Object.assign(bt("+", () => { const c = sel.length === 1 && !sel[0].fija ? sel[0] : null, q = { clientX: innerWidth / 2, clientY: innerHeight * 0.45, pointerId: -1 };      // en el móvil, un botón a la vista abre la misma ruleta
      abreRuleta(q, false, c ? itemsCosa(c) : itemsSuelo()); if (rul) { rul.titulo = c ? c.def.nombre : "Añadir"; rul.p = c ? null : { x: mandos.target.x / M, z: mandos.target.z / M }; pintaRuleta(); } }), { className: "mas", title: "Añadir cosas (o acciones sobre lo elegido)" });
    const z = document.getElementById("refZoom"); if (z) z.prepend(mas); }
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
#refRuleta { position: fixed; z-index: 60; width: 0; height: 0; user-select: none; -webkit-user-select: none; touch-action: none; font-family: inherit; }
#refRuleta[hidden] { display: none; }
#refRuleta .fondo { position: fixed; inset: 0; }
#refRuleta .aro { position: absolute; left: -${RR}px; top: -${RR}px; width: ${2 * RR}px; height: ${2 * RR}px; border-radius: 50%; border: 1px dashed rgba(255, 255, 255, 0.2); background: radial-gradient(circle, rgba(16, 19, 22, 0.55) 0, rgba(16, 19, 22, 0.25) 70%, rgba(16, 19, 22, 0) 100%); pointer-events: none; }
#refRuleta.sale .aro, #refRuleta.sale .s { animation: refRulSale 0.1s ease-out; }
#refRuleta .c { position: absolute; left: -22px; top: -22px; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #14171a; border: 2px solid var(--acento, #ffb224); color: var(--acento, #ffb224); font-size: 16px; pointer-events: none; }
#refRuleta .tit { position: absolute; left: -90px; top: 28px; width: 180px; text-align: center; font-size: 11px; color: rgba(232, 237, 242, 0.75); pointer-events: none; text-shadow: 0 1px 2px #000; }
#refRuleta .s svg { width: 17px; height: 17px; flex: none; opacity: 0.92; }
#refRuleta .s { position: absolute; display: flex; align-items: center; gap: 6px; white-space: nowrap; padding: 7px 13px 7px 10px; border-radius: 18px; background: rgba(24, 28, 32, 0.97); border: 1.5px solid rgba(255, 255, 255, 0.24); color: #e9eef2; font-size: 14px; font-weight: 600; line-height: 1.1; pointer-events: none; box-shadow: 0 3px 12px rgba(0, 0, 0, 0.5); }
#refRuleta .s.on { background: var(--acento, #ffb224); border-color: var(--acento, #ffb224); color: #14171a; }
#refRuleta .s.rojo { border-color: rgba(255, 99, 99, 0.7); } #refRuleta .s.rojo.on { background: #ff6363; border-color: #ff6363; }
#refRuleta .s.apagado { opacity: 0.35; }
@keyframes refRulSale { from { opacity: 0.3; scale: 0.8; } }
#refHerr { position: fixed; left: 50%; top: 96px; transform: translateX(-50%); z-index: 14; max-width: calc(100vw - 24px); display: flex; align-items: center; gap: 6px; padding: 5px 6px 5px 12px; border-radius: 16px; background: rgba(20, 23, 26, 0.9); border: 1px solid var(--acento, #ffb224); color: #e9eef2; font-size: 12.5px; }
#refHerr[hidden], #refTrazoEtq[hidden], #refFila[hidden] { display: none; } #refHerr b { color: var(--acento, #ffb224); white-space: nowrap; } #refHerr button { min-height: 0; min-width: 0; padding: 2px 8px; }
#refTrazoEtq { position: fixed; z-index: 15; padding: 3px 8px; border-radius: 9px; background: var(--acento, #ffb224); color: #14171a; font-size: 12.5px; font-weight: 700; pointer-events: none; white-space: nowrap; }
#refFila { position: fixed; left: 50%; bottom: 172px; transform: translateX(-50%); z-index: 14; max-width: calc(100vw - 16px); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; padding: 7px 10px; border-radius: 14px; background: rgba(20, 23, 26, 0.92); border: 1px solid var(--acento, #ffb224); color: #e9eef2; font-size: 12.5px; }
#refFila b { color: var(--acento, #ffb224); } #refFila button { min-height: 0; min-width: 0; padding: 4px 9px; } #refFila input[type=range] { width: 74px; margin: 0; accent-color: var(--acento, #ffb224); } #refFila output { min-width: 5ch; }
#refZoom button.mas { background: var(--acento, #ffb224); color: #14171a; border-color: var(--acento, #ffb224); font-weight: 700; }
body.refConduce #refHerr, body.refConduce #refFila { display: none; }
.refV p.vered { margin: 6px 0; padding: 7px 9px; border-radius: 9px; font-size: 12.5px; line-height: 1.35; } .refV p.vered.si { background: rgba(79, 208, 138, 0.14); border: 1px solid rgba(79, 208, 138, 0.6); } .refV p.vered.no { background: rgba(255, 99, 99, 0.12); border: 1px solid rgba(255, 99, 99, 0.6); }
@media (pointer: coarse), (max-width: 700px) { #refFila { bottom: max(208px, calc(var(--refHoja, 0px) + 100px)); } #refHerr { top: 140px; } }
` }));
  function desplazaVista(dx, dz) {                                    // mueve por el suelo el punto que se mira y la cámara con él (unidades del modelo)
    mandos.target.x += dx; mandos.target.z += dz; camara.position.x += dx; camara.position.z += dz;
    const lejos = Math.hypot(mandos.target.x, mandos.target.z) / M + 4; if (lejos > alcanceMan) { alcanceMan = lejos; if (v.amplia) v.amplia(alcanceMan); }
    mandos.update(); pide();
  }
  // En el móvil, dentro de Simulación: un dedo en la mitad izquierda desplaza la vista y en la derecha la gira (dos dedos siguen acercando).
  if (MOVIL && mandos.touches && THREE.TOUCH) window.addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch" || e.target !== lienzo) return; const sim = document.body.classList.contains("refSim");
    mandos.touches.ONE = sim && e.clientX < innerWidth / 2 ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; if (sim && alcanceMan < 14) { alcanceMan = 14; if (v.amplia) v.amplia(alcanceMan); } }, true);
  // ---------- Simulación: lo de montar, medir, conducir y el móvil va dentro; fuera queda el visor de siempre ----------
  const botonSim = Object.assign(document.createElement("button"), { type: "button", id: "refSim", textContent: "Simulación", title: "Montar un sitio (paredes, plazas, vehículos, personas…), conducir el coche y calcular si cabe" });
  const botonSale = Object.assign(document.createElement("button"), { type: "button", id: "refSimSale", textContent: "‹ Salir", title: "Volver al visor; lo montado se queda en la escena" });
  v.botones.append(botonSim); v.botones.prepend(botonSale);
  function simulacion(si) {
    if (si === document.body.classList.contains("refSim")) return; document.body.classList.toggle("refSim", si);
    if (si) { cuadriculaPrimeraVez(); pista(MOVIL ? "Simulación: un dedo a la izquierda desplaza, a la derecha gira. Mantén el dedo (o toca «+») para añadir." : "Simulación: clic derecho en el suelo para añadir cosas ahí mismo; sobre una pieza, para cambiarla."); }
    else { cierraRuleta(); dejaHerr(true); fila = null; pintaBarraFila(); if (!panel.hidden) abre(false); if (!panelEd.hidden) abreEd(false); if (botonMan && botonMan.getAttribute("aria-pressed") === "true") abreMan(false); elige(null); }
    pide();
  }
  botonSim.addEventListener("click", () => simulacion(true)); botonSale.addEventListener("click", () => simulacion(false));
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
.refEtq:empty { display: none !important; }
body.refSim #zonas, body.refSim #fotoPuntos { display: none !important; }      /* en Simulación los puntos de interés se apagan solos; al salir vuelven como estaban */
body:not(.refSim) :is(#refBoton, #refMedidas, #refCuadricula, #refEdicion, #refConducir, #refManiobras, #mandoBoton, #refSimSale), body:not(.refSim) #refZoom .mas { display: none !important; }
body.refSim #vistas > :not(#refBoton, #refMedidas, #refCuadricula, #refEdicion, #refConducir, #refManiobras, #mandoBoton, #refSimSale) { display: none !important; }
#refSim { border-color: var(--acento, #ffb224); } #refSimSale { color: var(--acento, #ffb224); }
.refV .mem small.mal { color: #ff8a8a; }
.refV .mem select.grMem { flex: none; width: 74px; padding: 2px 2px; font: 500 11px var(--cuerpo); color: var(--tenue, #9aa4ad); background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 6px; }
.refV .mem select.grMem option { color: #14171a; }
.refV .mem.cabMem { margin-top: 7px; padding-top: 5px; border-top: 1px solid rgba(255, 255, 255, 0.1); } .refV .mem.cabMem .nom { font-weight: 600; }
.refV .mem.enGrupo { margin-left: 14px; } .refV .mem.enGrupo select.grMem { width: 58px; }
.refV .mems .mem .nom { flex: 1 1 40px; }
@media (orientation: landscape) and (max-height: 520px) {
  #abajo { left: 0 !important; right: 0 !important; top: auto !important; bottom: 0 !important; padding: 0 58px 6px 112px !important; justify-content: flex-end !important; pointer-events: none; }
  #abajo > * { pointer-events: auto; }
  #vistas { flex-direction: row !important; flex-wrap: wrap !important; justify-content: center; gap: 5px !important; }
  #vistas button { min-height: 34px !important; padding: 5px 10px !important; font-size: 13px; }
  #refPalanca { bottom: 8px; left: 10px; }
  #refZoom { bottom: 8px; right: 8px; gap: 5px; } #refZoom button { width: 38px; height: 38px; }
}
` }));
  { const q = new URLSearchParams(location.search); if (q.has("sim") || q.has("medidas") || q.has("ref") || q.has("mandolocal")) simulacion(true); }
  if (new URLSearchParams(location.search).has("medidas")) medidas(true);
  const pre = new URLSearchParams(location.search).get("ref");     // ?ref=hombre,mujer,maleta_cabina pone esas referencias al cargar
  if (pre != null) { abre(true); for (const id of pre.split(",")) if (id) pon(id); }
  cocheListo = true;
  return { goma: empiezaGoma, reproduciendo: () => !!repro, pose: () => pose, planoPant: (x, z) => { const r = lienzoPlano.getBoundingClientRect(), k = r.width / lienzoPlano.width; return [r.left + (lienzoPlano.width / 2 + (x - planoC[0]) * planoEsc) * k, r.top + (lienzoPlano.height / 2 + (z - planoC[1]) * planoEsc) * k]; }, mapaEn: (lat, lon, lado) => { Object.assign(mapaDatos, { lat, lon, lado: lado || 60, x: 0, z: 0, giro: 0, texto: lat + ", " + lon }); return cargaMapa(); }, quitaMapa: () => quitaMapa(true), hayMapa: () => !!mapa, simulacion, desplazaVista, deshace, duplica: (c) => copiaDe(c, 0.6, 0.6), abreRuleta: (x, y, gesto) => abreRuleta({ clientX: x, clientY: y, pointerId: -1 }, gesto), ruleta: () => rul, eligeSector, herramienta: () => herr, usa, filaDe: () => fila, veredicto: () => veredicto, calculando: () => calculando, conduce, eligeCoche, memorias: () => memorias, reproduce, calculaAparcar, guardaManiobra, coloca, pon, quita, lleva, alinea, elige, abre, abreMan, medidas, cotas: (lado, opaco) => { if (lado) ladoCotas = lado; if (opaco) opacoCotas = opaco; rehaceCotas(); }, agrupa, seleccion: () => sel, giraSel, cuadricula: (o) => { Object.assign(CUAD, o || {}); haceCuadro(); }, ponCuadricula, maniobra: haceManiobra, quitaManiobra, conduciendo: () => drv, volante: ponVolante, colocaCoche, aparcamiento: montaAparcamiento, abreEd, montaEntrada, ENT, rozando: () => rozando, maniobrando: () => !!(maniobra && maniobra.paso), controlMan, estadoMan, pivoteDe, giraSobre, alturaEn, alturasCoche, admiteCoche, trazaDesde, ponTecho, ajustaTecho, barrerasPiso, acopla, encaja, acopla, miniaturaDe: (id) => { const d = CATALOGO.find((q) => q.id === id); return d && d.forma !== "modelo" ? miniatura(d) : ""; }, listaCotas: () => [...new Set(cotas.map((c) => c.nom))].map((n) => ({ nom: n, oc: cotasOcultas.has(n) ? 1 : 0 })), ponCota: (nom, si) => { if (nom === "*") cotasOcultas.clear(); else if (si) cotasOcultas.delete(nom); else cotasOcultas.add(nom); rehaceCotas(); }, CUAD, duraManiobra: () => (maniobra ? maniobra.dur / 1000 : 0), infoCalle: () => infoCalle, pista, cosas, CATALOGO, FUENTES, estilo, situa, construye, raiz };
}
