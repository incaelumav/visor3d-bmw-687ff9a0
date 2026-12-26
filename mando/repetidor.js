// repetidor.js — el "recadero" para cuando el móvil y la pantalla están en redes distintas y no pueden conectar directamente.
//
// Servicio: Open Relay, de Metered (https://www.metered.ca/tools/openrelay/). Hace falta una cuenta gratuita, que crea Jonathan.
// En el panel de Metered salen dos datos:
//   app    el nombre de la aplicación: lo que va delante de ".metered.live" (por ejemplo "visor3d")
//   clave  la clave de la API de TURN (API Key). Va a la vista en la web: es una clave pensada para eso, pero quien la copie gasta del cupo gratuito.
// Con los dos vacíos no se usa ningún repetidor y todo funciona como hasta ahora (solo enlaza en la misma red o si los routers lo permiten).
// Lo que pasa por el repetidor va cifrado de un aparato al otro: el repetidor lo lleva sin poder leerlo.
export const REPETIDOR = { app: "", clave: "" };
