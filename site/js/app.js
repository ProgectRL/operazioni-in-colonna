// app.js: interfaccia. Legge i numeri, chiede i passi ad algoritmi.js e li disegna sul foglio a quadretti.
import { addizione, sottrazione, moltiplicazione, divisione, ErroreInput } from './algoritmi.js';

const caso = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const conCifre = (n) => caso(10 ** (n - 1), 10 ** n - 1);

const OPERAZIONI = {
  addizione: {
    intro: 'L\'addizione in colonna serve a sommare due o più numeri. Si scrivono uno sotto l\'altro e si sommano colonna per colonna, da destra, con i riporti.',
    campi: ['1° addendo', '2° addendo'],
    variabili: true,
    max: [9, 9, 9, 9],
    esempio: [3758, 1469],
    caso: () => { const n = caso(3, 4); return [conCifre(n), conCifre(caso(2, n))]; },
    calcola: (v) => addizione(v),
    regole: [
      'Scrivi i numeri uno sotto l\'altro, <strong>incolonnati a destra</strong>: unità sotto unità, decine sotto decine, centinaia sotto centinaia.',
      'Comincia dalla colonna delle <strong>unità</strong>, a destra.',
      'Somma le cifre della colonna. Se il risultato è 10 o più, scrivi sotto la riga solo le unità e <strong>riporta</strong> le decine in cima alla colonna a sinistra.',
      'Passa alla colonna successiva e somma le sue cifre insieme al riporto.',
      'Vai avanti così fino all\'ultima colonna a sinistra.',
    ],
    parole: [
      ['Addendi', 'i numeri che si sommano.'],
      ['Somma (o totale)', 'il risultato dell\'addizione.'],
      ['Riporto', 'le decine di una colonna che passano alla colonna successiva: 10 unità fanno 1 decina, 10 decine fanno 1 centinaio.'],
    ],
  },
  sottrazione: {
    intro: 'La sottrazione in colonna serve a togliere un numero da un altro. Si lavora colonna per colonna, da destra; quando la cifra sopra è troppo piccola si chiede un prestito alla colonna di sinistra.',
    campi: ['Minuendo', 'Sottraendo'],
    max: [9, 9],
    esempio: [5003, 1768],
    caso: () => {
      const n = caso(3, 5);
      const cifre = String(conCifre(n)).split('');
      // A volte mettiamo uno o due zeri in mezzo, per vedere il prestito che salta gli zeri.
      if (Math.random() < 0.5) for (let k = 1; k < n - 1 && k < 3; k++) cifre[k] = '0';
      const a = Number(cifre.join(''));
      return [a, caso(Math.floor(a / 10), a - 1)];
    },
    calcola: (v) => sottrazione(v[0], v[1]),
    regole: [
      'Scrivi sopra il <strong>minuendo</strong> e sotto il <strong>sottraendo</strong>, incolonnati a destra.',
      'Comincia dalla colonna delle unità e togli la cifra di sotto da quella di sopra.',
      'Se la cifra di sopra è più piccola, <strong>chiedi un prestito</strong> alla colonna di sinistra: quella cifra diminuisce di 1 (la barri e scrivi sopra il nuovo valore) e la tua aumenta di 10.',
      'Se a sinistra c\'è uno 0, il prestito va chiesto ancora più a sinistra: ogni 0 in mezzo diventa 9.',
      'Gli zeri all\'inizio del risultato non si scrivono.',
    ],
    parole: [
      ['Minuendo', 'il numero da cui si toglie (sta sopra).'],
      ['Sottraendo', 'il numero che si toglie (sta sotto).'],
      ['Differenza (o resto)', 'il risultato della sottrazione.'],
      ['Prestito', '1 decina presa dalla colonna di sinistra, che diventa 10 unità nella colonna di destra. Alcuni lo chiamano «cambio».'],
    ],
  },
  moltiplicazione: {
    intro: 'La moltiplicazione in colonna si fa moltiplicando il primo fattore per ogni cifra del secondo, una riga alla volta, e poi sommando le righe. Servono le tabelline!',
    campi: ['1° fattore', '2° fattore'],
    max: [6, 4],
    esempio: [356, 47],
    caso: () => [conCifre(caso(2, 4)), conCifre(caso(1, 3))],
    calcola: (v) => moltiplicazione(v[0], v[1]),
    regole: [
      'Scrivi i due fattori incolonnati a destra. Di solito sotto si mette il numero con meno cifre.',
      'Moltiplica la cifra delle <strong>unità</strong> del secondo fattore per ogni cifra del primo, da destra. Se ottieni 10 o più, scrivi le unità e <strong>riporta</strong> le decine sopra la cifra successiva.',
      'Passa alla cifra delle <strong>decine</strong> del secondo fattore: la nuova riga si scrive <strong>spostata di un posto a sinistra</strong> (al posto vuoto si mette un trattino o uno 0).',
      'Fai lo stesso per ogni cifra del secondo fattore, spostandoti ogni volta di un posto in più.',
      'Alla fine <strong>somma in colonna</strong> tutti i prodotti parziali.',
    ],
    parole: [
      ['Fattori', 'i numeri che si moltiplicano (il primo si chiama anche moltiplicando, il secondo moltiplicatore).'],
      ['Prodotto', 'il risultato della moltiplicazione.'],
      ['Prodotti parziali', 'i risultati delle righe intermedie, una per ogni cifra del secondo fattore.'],
    ],
  },
  divisione: {
    intro: 'La divisione in colonna si fa come nella scuola italiana: il dividendo a sinistra, il divisore a destra e il quoziente sotto il divisore. Si trova una cifra del quoziente alla volta, poi si sottrae e si «abbassa» la cifra successiva.',
    campi: ['Dividendo', 'Divisore'],
    max: [8, 4],
    esempio: [784, 3],
    estesa: true,
    caso: () => {
      const d = Math.random() < 0.6 ? caso(2, 9) : caso(11, Math.random() < 0.85 ? 99 : 250);
      return [caso(d * 10, d < 10 ? 99999 : 999999), d];
    },
    calcola: (v, opz) => divisione(v[0], v[1], opz),
    regole: [
      'Scrivi il <strong>dividendo</strong> a sinistra e il <strong>divisore</strong> a destra, separati da una riga verticale; sotto il divisore traccia una riga orizzontale per il quoziente.',
      'Prendi dal dividendo tante cifre quante ne ha il divisore. Se il numero che ottieni è più piccolo del divisore, <strong>prendine una in più</strong>.',
      'Chiediti <strong>quante volte</strong> il divisore ci sta: quella è la prima cifra del quoziente.',
      'Moltiplica la cifra trovata per il divisore e <strong>sottrai</strong>: scrivi il resto sotto (a mente oppure scrivendo anche la moltiplicazione, nella versione lunga).',
      '<strong>Abbassa</strong> la cifra successiva del dividendo accanto al resto e ripeti dal punto 3. Se il divisore non ci sta, scrivi 0 nel quoziente e abbassa un\'altra cifra.',
      'Quando non ci sono più cifre da abbassare hai finito: l\'ultimo numero in basso è il <strong>resto</strong>, che deve essere sempre più piccolo del divisore.',
    ],
    parole: [
      ['Dividendo', 'il numero che si divide.'],
      ['Divisore', 'il numero per cui si divide (non può essere 0).'],
      ['Quoziente', 'il risultato della divisione.'],
      ['Resto', 'quello che avanza alla fine. Se è 0 la divisione è «esatta».'],
    ],
  },
};

// ---------------------------------------------------------------- elementi

const $ = (id) => document.getElementById(id);
const el = {
  schede: document.querySelectorAll('.schede [role="tab"]'),
  pannello: $('pannello'), intro: $('intro'), form: $('dati'), campi: $('campi'),
  errore: $('errore'), opzEstesa: $('opzEstesa'), estesa: $('estesa'),
  box: $('foglioBox'), foglio: $('foglio'), contatore: $('contatore'), barra: $('barra'),
  testo: $('testo'), prova: $('prova'), regole: $('regole'), parole: $('parole'),
  bRicomincia: $('bRicomincia'), bIndietro: $('bIndietro'), bAvanti: $('bAvanti'),
  bPlay: $('bPlay'), velocita: $('velocita'), bCaso: $('bCaso'),
};

const stato = { op: 'addizione', valori: [], estesa: false, lavoro: null, i: 0, timer: null };

// ------------------------------------------------------------------ campi

function disegnaCampi(valori) {
  const cfg = OPERAZIONI[stato.op];
  el.campi.innerHTML = '';
  valori.forEach((v, j) => {
    const label = document.createElement('label');
    label.className = 'campo';
    const nome = cfg.variabili ? `${j + 1}° addendo` : cfg.campi[j];
    label.innerHTML = `<span>${nome}</span>`;
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.maxLength = cfg.max[j] ?? 9;
    input.value = v;
    input.name = `n${j}`;
    input.setAttribute('aria-label', nome);
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
    label.append(input);
    if (cfg.variabili && valori.length > 2) {
      const togli = document.createElement('button');
      togli.type = 'button';
      togli.className = 'togli';
      togli.textContent = '✕';
      togli.title = 'Togli questo addendo';
      togli.setAttribute('aria-label', `Togli il ${nome}`);
      togli.addEventListener('click', () => { const v2 = leggiCampi(); v2.splice(j, 1); disegnaCampi(v2); });
      label.append(togli);
    }
    el.campi.append(label);
    if (j < valori.length - 1) {
      const s = document.createElement('span');
      s.className = 'segno-op';
      s.textContent = { addizione: '+', sottrazione: '−', moltiplicazione: '×', divisione: '÷' }[stato.op];
      s.setAttribute('aria-hidden', 'true');
      el.campi.append(s);
    }
  });
  if (cfg.variabili && valori.length < 4) {
    const piu = document.createElement('button');
    piu.type = 'button';
    piu.className = 'aggiungi';
    piu.textContent = '+ Aggiungi un addendo';
    piu.addEventListener('click', () => disegnaCampi([...leggiCampi(), '']));
    el.campi.append(piu);
  }
}

const leggiCampi = () => [...el.campi.querySelectorAll('input')].map((x) => x.value);

// ------------------------------------------------------------- operazione

function scegliOperazione(op, valori, { estesa = false, aggiornaIndirizzo = true } = {}) {
  stato.op = op;
  const cfg = OPERAZIONI[op];
  el.schede.forEach((b) => {
    const on = b.dataset.op === op;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  el.pannello.setAttribute('aria-labelledby', `tab-${op}`);
  document.body.dataset.op = op;
  el.intro.textContent = cfg.intro;
  el.regole.innerHTML = cfg.regole.map((r) => `<li>${r}</li>`).join('');
  el.parole.innerHTML = cfg.parole.map(([p, d]) => `<dt>${p}</dt><dd>${d}</dd>`).join('');
  el.opzEstesa.hidden = !cfg.estesa;
  el.estesa.checked = estesa;
  disegnaCampi((valori ?? cfg.esempio).map(String));
  calcola(aggiornaIndirizzo);
}

function calcola(aggiornaIndirizzo = true) {
  const cfg = OPERAZIONI[stato.op];
  const testi = leggiCampi();
  el.errore.textContent = '';
  if (testi.some((x) => x === '')) { el.errore.textContent = 'Scrivi un numero in ogni casella.'; return; }
  const valori = testi.map((x) => Number(x));
  const estesa = !!cfg.estesa && el.estesa.checked;
  let lavoro;
  try {
    lavoro = cfg.calcola(valori, { estesa });
  } catch (e) {
    if (e instanceof ErroreInput) { el.errore.textContent = e.message; return; }
    throw e;
  }
  stato.valori = valori;
  stato.estesa = estesa;
  stato.lavoro = lavoro;
  el.foglio.setAttribute('aria-label', `Operazione in colonna: ${lavoro.testoRisultato}`);
  if (aggiornaIndirizzo) {
    const h = `#${stato.op}/${valori.join('/')}${estesa ? '/lunga' : ''}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  ferma();
  vai(0, false);
}

// ---------------------------------------------------------------- disegno

let ultimoDisegnato = null;

function misuraQuadretto() {
  const { colonne } = stato.lavoro;
  const largo = el.box.clientWidth - 8;
  return Math.max(22, Math.min(52, Math.floor(largo / (colonne + 2))));
}

function disegna(animare) {
  const { lavoro, i } = stato;
  const passo = lavoro.passi[i];
  const q = misuraQuadretto();
  el.foglio.style.setProperty('--q', `${q}px`);
  el.foglio.style.width = `${(lavoro.colonne + 2) * q}px`;
  el.foglio.style.height = `${(lavoro.righe + 2) * q}px`;

  const prima = new Map();
  if (animare && ultimoDisegnato) for (const x of ultimoDisegnato.celle) prima.set(`${x.r},${x.c}`, x);
  const evid = new Set(passo.evid);
  const frammento = document.createDocumentFragment();

  for (const l of passo.linee) {
    const d = document.createElement('div');
    d.className = `linea ${l.tipo === 'o' ? 'orizzontale' : 'verticale'}`;
    if (l.tipo === 'o') {
      d.style.left = `${(l.c1 + 1) * q}px`;
      d.style.top = `${(l.r + 2) * q}px`;
      d.style.width = `${(l.c2 - l.c1 + 1) * q}px`;
    } else {
      d.style.left = `${(l.c + 1) * q}px`;
      d.style.top = `${(l.r1 + 1) * q}px`;
      d.style.height = `${(l.r2 - l.r1 + 1) * q}px`;
    }
    frammento.append(d);
  }

  for (const x of passo.celle) {
    const k = `${x.r},${x.c}`;
    const d = document.createElement('div');
    const cls = ['casella', ...x.cls.split(' ').filter(Boolean)];
    if (evid.has(k)) cls.push('evid');
    const p = prima.get(k);
    if (animare && (!p || p.t !== x.t || p.nota !== x.nota || p.pre !== x.pre || p.cls !== x.cls)) cls.push('nuovo');
    d.className = cls.join(' ');
    d.style.left = `${(x.c + 1) * q}px`;
    d.style.top = `${(x.r + 1) * q}px`;
    if (x.pre) { const s = document.createElement('span'); s.className = 'pre'; s.textContent = x.pre; d.append(s); }
    d.append(document.createTextNode(x.t));
    if (x.nota) { const s = document.createElement('span'); s.className = 'nota'; s.textContent = x.nota; d.append(s); }
    frammento.append(d);
  }
  // Caselle evidenziate ma vuote (ad esempio dove andrà un riporto).
  for (const k of evid) {
    if (passo.celle.some((x) => `${x.r},${x.c}` === k)) continue;
    const [r, c] = k.split(',').map(Number);
    const d = document.createElement('div');
    d.className = 'casella evid';
    d.style.left = `${(c + 1) * q}px`;
    d.style.top = `${(r + 1) * q}px`;
    frammento.append(d);
  }

  el.foglio.replaceChildren(frammento);
  ultimoDisegnato = passo;

  const n = lavoro.passi.length;
  el.testo.textContent = passo.testo;
  el.prova.hidden = !passo.prova;
  el.prova.textContent = passo.prova ?? '';
  el.contatore.textContent = `Passo ${i + 1} di ${n}`;
  el.barra.style.width = `${((i + 1) / n) * 100}%`;
  el.bIndietro.disabled = i === 0;
  el.bRicomincia.disabled = i === 0;
  el.bAvanti.disabled = i === n - 1;
}

function vai(i, animare = true) {
  if (!stato.lavoro) return;
  stato.i = Math.max(0, Math.min(stato.lavoro.passi.length - 1, i));
  disegna(animare);
}

const avanti = () => vai(stato.i + 1);
const indietro = () => { ferma(); vai(stato.i - 1); };

function riproduci() {
  if (stato.timer) { ferma(); return; }
  if (stato.i === stato.lavoro.passi.length - 1) vai(0, false);
  el.bPlay.textContent = '⏸ Pausa';
  const giro = () => {
    if (stato.i >= stato.lavoro.passi.length - 1) { ferma(); return; }
    avanti();
    stato.timer = setTimeout(giro, durata());
  };
  stato.timer = setTimeout(giro, durata());
}

// Più testo c'è da leggere, più tempo resta sul passo.
function durata() {
  const parole = stato.lavoro.passi[stato.i].testo.split(' ').length;
  return (1400 + parole * 190) / Number(el.velocita.value);
}

function ferma() {
  clearTimeout(stato.timer);
  stato.timer = null;
  el.bPlay.textContent = '⏵ Riproduci';
}

// ------------------------------------------------------------- comandi

el.schede.forEach((b) => b.addEventListener('click', () => scegliOperazione(b.dataset.op)));
document.querySelector('.schede').addEventListener('keydown', (e) => {
  const tutte = [...el.schede];
  const i = tutte.findIndex((b) => b.dataset.op === stato.op);
  let j = null;
  if (e.key === 'ArrowRight') j = (i + 1) % tutte.length;
  if (e.key === 'ArrowLeft') j = (i - 1 + tutte.length) % tutte.length;
  if (j === null) return;
  e.preventDefault();
  scegliOperazione(tutte[j].dataset.op);
  tutte[j].focus();
});

el.form.addEventListener('submit', (e) => { e.preventDefault(); calcola(); el.box.focus({ preventScroll: true }); });
el.estesa.addEventListener('change', () => calcola());
el.bCaso.addEventListener('click', () => { disegnaCampi(OPERAZIONI[stato.op].caso().map(String)); calcola(); });
el.bAvanti.addEventListener('click', avanti);
el.bIndietro.addEventListener('click', indietro);
el.bRicomincia.addEventListener('click', () => { ferma(); vai(0, false); });
el.bPlay.addEventListener('click', riproduci);

document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select, [role="tab"]')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); ferma(); avanti(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); indietro(); }
  else if (e.key === 'Home') { e.preventDefault(); ferma(); vai(0, false); }
  else if (e.key === 'End') { e.preventDefault(); ferma(); vai(Infinity, false); }
  else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); riproduci(); }
});

// Tocco sul foglio: avanti; scorrimento a destra o a sinistra: cambio passo.
let tocco = null;
el.box.addEventListener('pointerdown', (e) => { tocco = { x: e.clientX, y: e.clientY }; });
el.box.addEventListener('pointerup', (e) => {
  if (!tocco) return;
  const dx = e.clientX - tocco.x, dy = e.clientY - tocco.y;
  tocco = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { ferma(); if (dx < 0) avanti(); else indietro(); }
  else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) { ferma(); avanti(); }
});

let ridimensiona = null;
window.addEventListener('resize', () => {
  clearTimeout(ridimensiona);
  ridimensiona = setTimeout(() => stato.lavoro && disegna(false), 120);
});

// ------------------------------------------------------------------ avvio

function daIndirizzo() {
  const [op, ...resto] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (!OPERAZIONI[op]) return false;
  const estesa = resto.at(-1) === 'lunga';
  const numeri = resto.filter((x) => /^\d{1,9}$/.test(x));
  scegliOperazione(op, numeri.length >= 2 ? numeri.slice(0, op === 'addizione' ? 4 : 2) : undefined, { estesa, aggiornaIndirizzo: false });
  return true;
}

window.addEventListener('hashchange', daIndirizzo);
if (!daIndirizzo()) scegliOperazione('addizione', undefined, { aggiornaIndirizzo: false });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
