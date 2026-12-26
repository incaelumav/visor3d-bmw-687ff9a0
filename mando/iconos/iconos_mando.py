# Dibuja los iconos de la aplicación del mando (la bola de vista, con sus puntos) sin bibliotecas de fuera: numpy + zlib.
import sys, zlib, struct, os
import numpy as np

def png(ruta, a):                                   # a: alto x ancho x 4, uint8
    h, w, _ = a.shape
    crudo = b"".join(b"\x00" + a[y].tobytes() for y in range(h))
    def trozo(tipo, datos): return struct.pack(">I", len(datos)) + tipo + datos + struct.pack(">I", zlib.crc32(tipo + datos) & 0xffffffff)
    with open(ruta, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + trozo(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + trozo(b"IDAT", zlib.compress(crudo, 9)) + trozo(b"IEND", b""))

def color(h): h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255

def dibuja(n, esquina, escala, transparente):
    S = 4; N = n * S
    v = (np.arange(N, dtype=np.float32) + 0.5) / N
    X, Y = np.meshgrid(v, v)
    img = np.zeros((N, N, 3), np.float32); alfa = np.ones((N, N), np.float32)
    # fondo: oscuro, un poco más claro arriba
    arriba, abajo = color("#2a3138"), color("#171b1f")
    img[:] = arriba + (abajo - arriba) * Y[..., None]
    if transparente:                                # cuadrado de esquinas redondas
        qx = np.abs(X - 0.5) - (0.5 - esquina); qy = np.abs(Y - 0.5) - (0.5 - esquina)
        d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - esquina
        alfa = (d <= 0).astype(np.float32)
    def pinta(masc, col, op=1.0):
        m = (masc.astype(np.float32) * op)[..., None]; img[:] = img * (1 - m) + color(col) * m
    x = (X - 0.5) / escala; y = (Y - 0.5) / escala; R = 0.33
    r = np.hypot(x, y)
    # la esfera: más clara arriba a la izquierda
    luz = np.clip(1 - np.hypot(x + R * 0.35, y + R * 0.45) / (R * 1.5), 0, 1)
    dentro = r <= R
    esfera = color("#14181c") + (color("#4a5562") - color("#14181c")) * luz[..., None]
    img[dentro] = esfera[dentro]
    def anillo(rx, ry, grosor):                     # elipse centrada, trazo de grosor dado
        f = np.sqrt((x / rx) ** 2 + (y / ry) ** 2); g = np.hypot(x / rx ** 2, y / ry ** 2) / np.maximum(f, 1e-6)
        return np.abs(f - 1) / np.maximum(g, 1e-6) <= grosor / 2
    pinta(anillo(R * 0.36, R, 0.016) & dentro, "#e9eef2", 0.32)      # meridiano
    pinta(anillo(R, R * 0.34, 0.018) & dentro, "#e9eef2", 0.5)       # ecuador
    pinta(np.abs(r - R) <= 0.011, "#e9eef2", 0.6)                    # contorno
    def punto(cx, cy, rad, col, borde="#14171a"):
        d = np.hypot(x - cx, y - cy); pinta(d <= rad + 0.014, borde); pinta(d <= rad, col)
    punto(0, -R, 0.062, "#e8edf2")                                   # arriba
    punto(-R * 0.70, R * 0.34 * 0.70, 0.07, "#3fd6d0")               # un lado
    punto(R * 0.62, R * 0.34 * 0.80, 0.095, "#ffb224")               # el frente, el naranja del visor
    rgba = np.dstack([img, alfa])
    rgba = rgba.reshape(n, S, n, S, 4).mean(axis=(1, 3))
    if transparente:                                # color sin premultiplicar donde el borde es medio transparente
        a = rgba[..., 3:4]; rgba[..., :3] = np.where(a > 0, img.reshape(n, S, n, S, 3).mean(axis=(1, 3)), 0)
    return (np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8)

dest = sys.argv[1]
png(os.path.join(dest, "mando-192.png"), dibuja(192, 0.2, 1.0, True))
png(os.path.join(dest, "mando-512.png"), dibuja(512, 0.2, 1.0, True))
png(os.path.join(dest, "mando-512-mascara.png"), dibuja(512, 0, 0.78, False))   # "maskable": el dibujo cabe en el círculo central del 80 %
png(os.path.join(dest, "mando-180.png"), dibuja(180, 0, 0.92, False))           # iPhone: sin transparencia, el sistema redondea
for f in sorted(os.listdir(dest)): print(f, os.path.getsize(os.path.join(dest, f)))
