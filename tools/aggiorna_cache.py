"""Aggiorna l'elenco dei file salvati per l'uso offline in site/sw.js.

Uso:  python3 tools/aggiorna_cache.py [--nuova-versione]
Lancialo dopo aver aggiunto, cambiato o rinominato file in site/.
Con --nuova-versione aumenta anche VERSIONE, così i telefoni scaricano la copia nuova.
"""
import pathlib
import re
import sys

SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
SW = SITE / "sw.js"
ESCLUSI = {"sw.js"}

file = sorted(
    p.relative_to(SITE).as_posix()
    for p in SITE.rglob("*")
    if p.is_file() and p.name not in ESCLUSI and not p.name.startswith(".")
)
elenco = "const FILE = [\n  './',\n" + "".join(f"  '{f}',\n" for f in file) + "];"
testo = SW.read_text(encoding="utf-8")
testo = re.sub(r"const FILE = \[.*?\];", lambda _: elenco, testo, flags=re.S)

if "--nuova-versione" in sys.argv:
    testo = re.sub(r"const VERSIONE = 'v(\d+)';", lambda m: f"const VERSIONE = 'v{int(m.group(1)) + 1}';", testo)

SW.write_text(testo, encoding="utf-8")
print(f"{len(file)} file in cache")
