"""Disegna le icone dell'app (SVG e PNG) con i quattro segni + − × ÷ su un foglio a quadretti.

Uso:  python3 tools/icone.py      (serve Pillow: pip install pillow)
"""
import math
import pathlib

from PIL import Image, ImageDraw

CARTELLA = pathlib.Path(__file__).resolve().parent.parent / "site" / "icone"
BLU = "#1f4e79"
CARTA = "#fffef9"
QUADRETTO = "#c9d8ea"
ROSSO = "#c0392b"


def forme(lato, margine):
    """Restituisce le forme in coordinate 0..lato: ('rect', x, y, w, h, colore, rx), ('poly', punti, colore), ('cerchio', cx, cy, r, colore)."""
    f = []
    m = margine
    carta = lato - 2 * m
    f.append(("rect", m, m, carta, carta, CARTA, carta * 0.1))
    passo = carta / 8
    for k in range(1, 8):
        f.append(("rect", m + k * passo - 0.75, m + carta * 0.04, 1.5, carta * 0.92, QUADRETTO, 0))
        f.append(("rect", m + carta * 0.04, m + k * passo - 0.75, carta * 0.92, 1.5, QUADRETTO, 0))
    cella = carta / 2
    s = cella * 0.46          # lunghezza del segno
    t = cella * 0.12          # spessore
    centri = [(m + cella * (i + 0.5), m + cella * (j + 0.5)) for j in range(2) for i in range(2)]
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = centri
    # +
    f.append(("rect", x1 - s / 2, y1 - t / 2, s, t, BLU, t / 2))
    f.append(("rect", x1 - t / 2, y1 - s / 2, t, s, BLU, t / 2))
    # −
    f.append(("rect", x2 - s / 2, y2 - t / 2, s, t, ROSSO, t / 2))
    # × (due rettangoli ruotati)
    for ang in (45, -45):
        a = math.radians(ang)
        ca, sa = math.cos(a), math.sin(a)
        pts = []
        for dx, dy in ((-s / 2, -t / 2), (s / 2, -t / 2), (s / 2, t / 2), (-s / 2, t / 2)):
            pts.append((x3 + dx * ca - dy * sa, y3 + dx * sa + dy * ca))
        f.append(("poly", pts, ROSSO))
    # ÷
    f.append(("rect", x4 - s / 2, y4 - t / 2, s, t, BLU, t / 2))
    f.append(("cerchio", x4, y4 - s * 0.36, t * 0.75, BLU))
    f.append(("cerchio", x4, y4 + s * 0.36, t * 0.75, BLU))
    return f


def svg(lato=512, margine=56, sfondo=True):
    parti = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {lato} {lato}">']
    if sfondo:
        parti.append(f'<rect width="{lato}" height="{lato}" rx="{lato * 0.2:.1f}" fill="{BLU}"/>')
    for x in forme(lato, margine):
        if x[0] == "rect":
            _, a, b, w, h, col, rx = x
            parti.append(f'<rect x="{a:.1f}" y="{b:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{col}"/>')
        elif x[0] == "poly":
            pts = " ".join(f"{a:.1f},{b:.1f}" for a, b in x[1])
            parti.append(f'<polygon points="{pts}" fill="{x[2]}"/>')
        else:
            _, cx, cy, r, col = x
            parti.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{col}"/>')
    parti.append("</svg>")
    return "\n".join(parti) + "\n"


def png(lato, margine_frazione, angoli=True):
    k = 4  # disegno più grande e poi rimpicciolisco, per bordi lisci
    L = lato * k
    img = Image.new("RGBA", (L, L), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if angoli:
        d.rounded_rectangle((0, 0, L - 1, L - 1), radius=int(L * 0.2), fill=BLU)
    else:
        d.rectangle((0, 0, L, L), fill=BLU)
    for x in forme(L, L * margine_frazione):
        if x[0] == "rect":
            _, a, b, w, h, col, rx = x
            d.rounded_rectangle((a, b, a + w, b + h), radius=int(rx), fill=col)
        elif x[0] == "poly":
            d.polygon(x[1], fill=x[2])
        else:
            _, cx, cy, r, col = x
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    return img.resize((lato, lato), Image.LANCZOS)


if __name__ == "__main__":
    CARTELLA.mkdir(parents=True, exist_ok=True)
    (CARTELLA / "icona.svg").write_text(svg(), encoding="utf-8")
    png(192, 0.11).save(CARTELLA / "icona-192.png")
    png(512, 0.11).save(CARTELLA / "icona-512.png")
    png(512, 0.2, angoli=False).save(CARTELLA / "icona-maskable-512.png")
    png(180, 0.11, angoli=False).save(CARTELLA / "apple-touch-icon.png")
    png(32, 0.06).save(CARTELLA / "favicon-32.png")
    print("Icone salvate in", CARTELLA)
