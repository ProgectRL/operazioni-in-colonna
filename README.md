# Operazioni in colonna

App web che mostra **passo passo** come si fanno a mano, con carta e penna, le quattro operazioni: **addizione, sottrazione, moltiplicazione e divisione in colonna**, con i metodi che si usano nella scuola italiana.

👉 **Apri l'app:** https://progectrl.github.io/operazioni-in-colonna/

## Cosa c'è

| Operazione | Metodo | Cosa si vede |
| --- | --- | --- |
| Addizione | In colonna, con i riporti | Da 2 a 4 addendi, riporti scritti in cima alla colonna |
| Sottrazione | In colonna, con il prestito (o «cambio») | Cifre barrate, prestito che salta gli zeri (es. 5003 − 1768) |
| Moltiplicazione | In colonna, con i prodotti parziali | Riporti, riga spostata con il trattino, somma finale |
| Divisione | Metodo italiano: divisore a destra, quoziente sotto | Primo gruppo di cifre, stima e verifica della cifra, cifre abbassate, resto |

Per la divisione c'è anche la **versione lunga**, che scrive le moltiplicazioni e le sottrazioni invece di farle a mente: utile a chi comincia.

Ogni passo ha la sua spiegazione in italiano semplice e, alla fine, la **prova** dell'operazione. Per ogni operazione ci sono anche le regole in breve e le parole giuste (addendi, minuendo, quoziente, resto...).

Si possono scrivere i propri numeri oppure chiedere un esempio a caso. Il link cambia con i numeri, quindi un esercizio si può condividere, per esempio:
`https://progectrl.github.io/operazioni-in-colonna/#divisione/9876/23/lunga`

## Comandi

- **Avanti / Indietro** oppure le frecce ← → della tastiera
- **Riproduci** (o barra spaziatrice) per vedere tutti i passi da soli, con la velocità regolabile
- Sul telefono: tocca il foglio per andare avanti, scorri a destra o a sinistra per cambiare passo

## Installarla sul telefono

- **Android (Chrome)**: apri il sito, menu ⋮ → *Installa app* (o *Aggiungi a schermata Home*).
- **iPhone/iPad (Safari)**: apri il sito, tasto Condividi → *Aggiungi alla schermata Home*.

Una volta installata si apre a schermo intero e funziona anche senza connessione.

## Come provarla sul tuo computer

È fatta solo di HTML, CSS e JavaScript, senza passaggi di build. Serve un piccolo server locale perché i file JavaScript sono moduli:

```bash
python3 -m http.server 8000 --directory site
```

Poi apri http://localhost:8000.

## Test

```bash
node --test tests/algoritmi.test.mjs     # i calcoli, su migliaia di numeri a caso
npm install
npx playwright install chromium
npx playwright test                      # la pagina nel browser
```

## Struttura

```
site/                       tutto ciò che viene pubblicato su GitHub Pages
  index.html, style.css     pagina e stile (tema chiaro e scuro)
  js/algoritmi.js           le quattro operazioni: produce l'elenco dei passi
  js/app.js                 interfaccia: campi, foglio a quadretti, comandi
  sw.js, manifest.webmanifest, icone/   app installabile e offline
tests/                      test dei calcoli (Node) e della pagina (Playwright)
tools/icone.py              disegna le icone
tools/aggiorna_cache.py     aggiorna i file salvati per l'uso offline
.github/workflows/          pubblicazione su Pages e test automatici
```

`algoritmi.js` non usa il browser: ogni operazione scrive su un "foglio" virtuale e salva una fotografia per ogni passo, con la spiegazione e le caselle da evidenziare. `app.js` disegna le fotografie.

Dopo aver cambiato file in `site/`, aggiorna la cache offline:

```bash
python3 tools/aggiorna_cache.py --nuova-versione
```

## Pubblicazione

Ogni push sul ramo `main` pubblica la cartella `site/` su GitHub Pages tramite `.github/workflows/deploy.yml`. In **Settings → Pages** la sorgente deve essere **GitHub Actions**.

## Licenze

Codice: [MIT](LICENSE). Testi: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it).
