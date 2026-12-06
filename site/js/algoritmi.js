// algoritmi.js: le quattro operazioni in colonna, come si fanno a mano.
//
// Ogni funzione restituisce l'elenco dei passi. Ogni passo è una "fotografia"
// del foglio a quadretti (le cifre scritte fino a quel momento, le righe,
// le caselle da evidenziare) con la spiegazione di quello che è appena successo.
// Il file non usa il browser: si può provare anche con Node (vedi tests/).

export const ORDINI = [
  'unità', 'decine', 'centinaia', 'migliaia', 'decine di migliaia',
  'centinaia di migliaia', 'milioni', 'decine di milioni', 'centinaia di milioni', 'miliardi',
];
const SINGOLARE = [
  'unità', 'decina', 'centinaio', 'migliaio', 'decina di migliaia',
  'centinaio di migliaia', 'milione', 'decina di milioni', 'centinaio di milioni', 'miliardo',
];
export const SIGLE = ['u', 'da', 'h', 'uk', 'dak', 'hk', 'um', 'dam', 'hm', 'ug'];

export class ErroreInput extends Error {}

/** "delle unità", "delle decine", ..., "dei milioni". */
export function delle(i) {
  return (/^(milioni|miliardi)/.test(ORDINI[i]) ? 'dei ' : 'delle ') + ORDINI[i];
}

// Articoli davanti ai numeri: "il 7" ma "l'8" e "lo 0", "nel 5" ma "nell'11".
const conApostrofo = (n) => /^(8|1$|11$)/.test(String(n));
export const il = (n) => (String(n) === '0' ? 'lo 0' : conApostrofo(n) ? `l'${n}` : `il ${n}`);
export const nel = (n) => (String(n) === '0' ? 'nello 0' : conApostrofo(n) ? `nell'${n}` : `nel ${n}`);
const sopraIl = (n) => `sopra ${il(n)}`;
const volte = (n) => (n === 1 ? 'volta' : 'volte');

/** Formato italiano per i risultati: 12345 → "12.345". */
export const fmt = (n) => Number(n).toLocaleString('it-IT');

/** Cifre di un numero dalla destra: 357 → [7, 5, 3]. */
const cifreDaDestra = (n) => String(n).split('').reverse().map(Number);

export class Foglio {
  constructor() {
    this.celle = new Map();
    this.linee = [];
    this.passi = [];
  }

  static k(r, c) { return `${r},${c}`; }

  /** Scrive un testo (di solito una cifra) nella casella riga r, colonna c. */
  scrivi(r, c, t, cls = '') {
    const cella = { r, c, t: String(t), cls, nota: '', pre: '' };
    this.celle.set(Foglio.k(r, c), cella);
    return [r, c];
  }

  /** Scrive un numero con l'ultima cifra nella colonna cFine; restituisce le caselle usate. */
  scriviNumero(r, cFine, n, cls = '') {
    const s = String(n);
    const usate = [];
    for (let i = 0; i < s.length; i++) usate.push(this.scrivi(r, cFine - s.length + 1 + i, s[i], cls));
    return usate;
  }

  cella(r, c) { return this.celle.get(Foglio.k(r, c)); }

  /** Cambia alcune proprietà di una casella (la crea vuota se non c'è). */
  aggiorna(r, c, props) {
    if (!this.cella(r, c)) this.scrivi(r, c, '');
    Object.assign(this.cella(r, c), props);
    return [r, c];
  }

  aggiungiClasse(r, c, cls) {
    const x = this.cella(r, c);
    if (x && !x.cls.split(' ').includes(cls)) x.cls = (x.cls + ' ' + cls).trim();
  }

  /** Cancella tutte le caselle di una riga; dice se ce n'erano. */
  svuotaRiga(r) {
    let cera = false;
    for (const [k, x] of this.celle) if (x.r === r) { this.celle.delete(k); cera = true; }
    return cera;
  }

  /** Riga orizzontale sotto la riga r, dalla colonna c1 alla c2. */
  riga(r, c1, c2) {
    const l = { tipo: 'o', r, c1, c2 };
    this.linee.push(l);
    return l;
  }

  /** Riga verticale sul bordo sinistro della colonna c, dalla riga r1 alla r2. */
  verticale(c, r1, r2) {
    const l = { tipo: 'v', c, r1, r2 };
    this.linee.push(l);
    return l;
  }

  /** Salva una fotografia del foglio con la spiegazione del passo. */
  passo(testo, evid = [], extra = {}) {
    this.passi.push({
      testo,
      celle: [...this.celle.values()].map((x) => ({ ...x })),
      linee: this.linee.map((l) => ({ ...l })),
      evid: evid.filter(Boolean).map(([r, c]) => Foglio.k(r, c)),
      ...extra,
    });
  }

  /** Chiude il lavoro: dimensioni del foglio e passi. */
  fine(info) {
    let righe = 1, colonne = 1;
    for (const p of this.passi) {
      for (const x of p.celle) { righe = Math.max(righe, x.r + 1); colonne = Math.max(colonne, x.c + 1); }
      for (const l of p.linee) {
        if (l.tipo === 'o') { righe = Math.max(righe, l.r + 1); colonne = Math.max(colonne, l.c2 + 1); }
        else { righe = Math.max(righe, l.r2 + 1); colonne = Math.max(colonne, l.c + 1); }
      }
    }
    return { passi: this.passi, righe, colonne, ...info };
  }
}

/** Le sigle delle colonne (u, da, h, ...) nella riga r. */
function intestazioni(f, r, quante, col) {
  for (let i = 0; i < quante; i++) f.scrivi(r, col(i), SIGLE[i] ?? '', 'intesta');
}

/**
 * Somma in colonna delle righe indicate, da destra verso sinistra, con i riporti.
 * Usata dall'addizione e per sommare i prodotti parziali della moltiplicazione.
 */
function sommaInColonna(f, { righe, rigaRis, ncol, col, scriviRiporto }) {
  let riporto = 0;
  let cellaRiporto = null;
  for (let i = 0; i < ncol; i++) {
    const c = col(i);
    const presenti = righe.map((r) => f.cella(r, c)).filter((x) => x && /^\d$/.test(x.t));
    const trattini = righe.some((r) => f.cella(r, c)?.t === '–');
    const valori = presenti.map((x) => Number(x.t));
    const s = valori.reduce((a, b) => a + b, 0) + riporto;
    const evid = [...presenti.map((x) => [x.r, x.c]), cellaRiporto, [rigaRis, c]];

    let t = `Colonna ${delle(i)}: `;
    const addendi = [...(riporto ? [riporto] : []), ...valori];
    if (addendi.length === 1) {
      t += riporto ? `c'è solo il riporto ${riporto}` : `c'è solo ${il(valori[0])}`;
    } else {
      t += `${addendi.join(' + ')} = ${s}`;
      if (riporto) t += ` (parto dal riporto ${riporto})`;
    }
    if (trattini) t += '; i trattini valgono 0';

    if (s >= 10) {
      f.scrivi(rigaRis, c, s % 10, 'risultato');
      riporto = Math.floor(s / 10);
      cellaRiporto = scriviRiporto(i + 1, riporto);
      t += `. Scrivo ${s % 10} sotto la riga e riporto ${riporto} in cima alla colonna ${delle(i + 1)}.`;
      evid.push(cellaRiporto);
    } else {
      f.scrivi(rigaRis, c, s, 'risultato');
      t += `. Scrivo ${s} sotto la riga.`;
      riporto = 0;
      cellaRiporto = null;
    }
    f.passo(t, evid);
  }
}

// ---------------------------------------------------------------- addizione

export function addizione(addendi) {
  const nums = addendi.map(Number);
  if (nums.length < 2) throw new ErroreInput('Servono almeno due addendi.');
  const somma = nums.reduce((a, b) => a + b, 0);
  const L = String(somma).length;
  const W = L + 1;
  const col = (i) => W - 1 - i;
  const f = new Foglio();
  const R_RIP = 1, rAdd = (j) => 2 + j, R_RIS = 2 + nums.length;

  intestazioni(f, 0, L, col);
  const scritte = nums.flatMap((n, j) => f.scriviNumero(rAdd(j), W - 1, n));
  f.scrivi(rAdd(nums.length - 1), 0, '+', 'segno');
  f.riga(rAdd(nums.length - 1), 0, W - 1);
  f.passo(
    'Scrivo gli addendi uno sotto l\'altro, incolonnati a destra: unità sotto unità, decine sotto decine, centinaia sotto centinaia. ' +
    'Le lettere in alto ricordano il nome di ogni colonna. Metto il segno + e traccio una riga.',
    scritte,
  );
  f.passo('Si comincia sempre dalla colonna delle unità, cioè da destra, e si va verso sinistra.', nums.map((_, j) => [rAdd(j), col(0)]));

  sommaInColonna(f, {
    righe: nums.map((_, j) => rAdd(j)), rigaRis: R_RIS, ncol: L, col,
    scriviRiporto: (i, v) => f.scrivi(R_RIP, col(i), v, 'riporto'),
  });

  const ris = [];
  for (let i = 0; i < L; i++) ris.push([R_RIS, col(i)]);
  f.passo(`Fatto! ${nums.map(fmt).join(' + ')} = ${fmt(somma)}.`, ris, {
    prova: `Prova: rifai l'addizione cambiando l'ordine degli addendi (proprietà commutativa), ` +
      `oppure togli dalla somma uno degli addendi: ${fmt(somma)} − ${fmt(nums[nums.length - 1])} = ${fmt(somma - nums[nums.length - 1])}, che è la somma degli altri.`,
  });
  return f.fine({ risultato: somma, testoRisultato: `${nums.join(' + ')} = ${somma}` });
}

// -------------------------------------------------------------- sottrazione

export function sottrazione(a, b) {
  a = Number(a); b = Number(b);
  if (b > a) {
    throw new ErroreInput('Il primo numero (minuendo) deve essere maggiore o uguale al secondo (sottraendo): con i numeri naturali non si può togliere più di quello che c\'è.');
  }
  const L = String(a).length;
  const W = L + 1;
  const col = (i) => W - 1 - i;
  const R_PREST = 1, R_MIN = 2, R_SOT = 3, R_RIS = 4;
  const da = cifreDaDestra(a), db = cifreDaDestra(b);
  const eff = [...da];
  const diff = a - b;
  const Ld = String(diff).length;
  const f = new Foglio();

  intestazioni(f, 0, L, col);
  const scritte = [...f.scriviNumero(R_MIN, W - 1, a), ...f.scriviNumero(R_SOT, W - 1, b)];
  f.scrivi(R_SOT, 0, '−', 'segno');
  f.riga(R_SOT, 0, W - 1);
  f.passo(
    'Scrivo sopra il minuendo (il numero da cui tolgo) e sotto il sottraendo (il numero che tolgo), incolonnati a destra: unità sotto unità, decine sotto decine. ' +
    'Metto il segno − e traccio una riga. Si parte dalle unità, a destra.',
    scritte,
  );

  // Casella che mostra il valore attuale di una colonna del minuendo.
  const cellaValore = (i) => (f.cella(R_PREST, col(i)) ? [R_PREST, col(i)] : [R_MIN, col(i)]);

  for (let i = 0; i < L; i++) {
    const c = col(i);
    const y = i < db.length ? db[i] : null;
    const yv = y ?? 0;
    let x = eff[i];

    if (x < yv) {
      let j = i + 1;
      while (eff[j] === 0) j++;
      const vecchio = eff[j];
      const evid = [cellaValore(i), [R_SOT, c]];
      eff[j] -= 1;
      f.aggiungiClasse(R_MIN, col(j), 'barrato');
      f.scrivi(R_PREST, col(j), eff[j], 'prestito');
      evid.push([R_MIN, col(j)], [R_PREST, col(j)]);
      for (let k = j - 1; k > i; k--) {
        eff[k] = 9;
        f.aggiungiClasse(R_MIN, col(k), 'barrato');
        f.scrivi(R_PREST, col(k), 9, 'prestito');
        evid.push([R_MIN, col(k)], [R_PREST, col(k)]);
      }
      eff[i] += 10;
      if (f.cella(R_PREST, c)) f.cella(R_PREST, c).t = String(eff[i]);
      else f.aggiorna(R_MIN, c, { pre: '1' });

      let t = `Colonna ${delle(i)}: ${x} − ${yv} non si può fare, perché ${x} è più piccolo di ${yv}. `;
      if (j === i + 1) {
        t += `Chiedo un prestito alla colonna ${delle(j)}: ${il(vecchio)} diventa ${vecchio - 1} (lo barro e scrivo ${vecchio - 1} sopra) ` +
          `e ${il(x)} diventa ${x + 10}, perché 1 ${SINGOLARE[j]} vale 10 ${ORDINI[i]}.`;
      } else {
        t += `La cifra a sinistra è 0 e non ha niente da prestare, quindi vado ancora più a sinistra, fino alla colonna ${delle(j)}: ` +
          `${il(vecchio)} diventa ${vecchio - 1}. Ogni 0 che c'è in mezzo diventa 10, presta 1 alla colonna alla sua destra e resta 9. ` +
          `Alla fine ${il(x)} diventa ${x + 10}.`;
      }
      f.passo(t, evid);
      x = eff[i];
    }

    const r = x - yv;
    const evid = [cellaValore(i), y !== null ? [R_SOT, c] : null];
    let t = `Colonna ${delle(i)}: `;
    t += y === null ? `nel sottraendo non c'è nessuna cifra, è come togliere 0: ${x} − 0 = ${x}` : `${x} − ${yv} = ${r}`;
    if (i >= Ld) {
      t += '. È uno zero all\'inizio del numero: non si scrive.';
    } else {
      f.scrivi(R_RIS, c, r, 'risultato');
      evid.push([R_RIS, c]);
      t += `. Scrivo ${r} sotto la riga.`;
    }
    f.passo(t, evid);
  }

  const ris = [];
  for (let i = 0; i < Ld; i++) ris.push([R_RIS, col(i)]);
  f.passo(`Fatto! ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.`, ris, {
    prova: `Prova: aggiungi al risultato il sottraendo e devi ritrovare il minuendo: ${fmt(diff)} + ${fmt(b)} = ${fmt(a)}.`,
  });
  return f.fine({ risultato: diff, testoRisultato: `${a} − ${b} = ${diff}` });
}

// ---------------------------------------------------------- moltiplicazione

export function moltiplicazione(a, b) {
  a = Number(a); b = Number(b);
  const P = a * b;
  const sa = String(a), sb = String(b), sp = String(P);
  const da = cifreDaDestra(a), db = cifreDaDestra(b);
  const m = sb.length;
  const L = Math.max(sp.length, sa.length, sb.length);
  const W = L + 1;
  const col = (i) => W - 1 - i;
  const R_RIP = 1, R_A = 2, R_B = 3;
  const rPar = (j) => (m > 1 ? 4 + j : 4);
  const R_RIS = m > 1 ? 4 + m : 4;
  const f = new Foglio();

  intestazioni(f, 0, L, col);
  const scritte = [...f.scriviNumero(R_A, W - 1, a), ...f.scriviNumero(R_B, W - 1, b)];
  f.scrivi(R_B, 0, '×', 'segno');
  f.riga(R_B, 0, W - 1);
  let t = 'Scrivo i due fattori uno sotto l\'altro, incolonnati a destra, metto il segno × e traccio una riga.';
  if (sb.length > sa.length) t += ' (Di solito si mette sotto il numero con meno cifre: così ci sono meno righe da scrivere. Il risultato non cambia.)';
  f.passo(t, scritte);

  if (a === 0 || b === 0) {
    f.scrivi(R_RIS, col(0), 0, 'risultato');
    f.passo('Qualsiasi numero moltiplicato per 0 fa 0: il prodotto è 0.', [[R_RIS, col(0)]], { prova: 'Lo 0 è l\'elemento assorbente della moltiplicazione.' });
    return f.fine({ risultato: 0, testoRisultato: `${a} × ${b} = 0` });
  }

  for (let j = 0; j < m; j++) {
    const bj = db[j];
    const r = rPar(j);
    const cancellati = f.svuotaRiga(R_RIP);
    const evid = [[R_B, col(j)]];
    if (m === 1) {
      t = `Moltiplico ${il(bj)} per ogni cifra del primo fattore, cominciando dalle unità (da destra).`;
    } else {
      t = `${j === 0 ? 'Comincio' : 'Ora continuo'} con la cifra ${delle(j)} del secondo fattore: ${il(bj)}. Lo moltiplico per ogni cifra del primo fattore, da destra.`;
    }
    if (j > 0) {
      for (let k = 0; k < j; k++) evid.push(f.scrivi(r, col(k), '–', 'segnaposto'));
      t += ` Poiché sono ${ORDINI[j]}, questa riga si scrive spostata di ${j} ${j === 1 ? 'posto' : 'posti'} verso sinistra: ` +
        `${j === 1 ? 'nel posto vuoto a destra metto un trattino' : 'nei posti vuoti a destra metto dei trattini'} (–). C'è anche chi scrive 0: è la stessa cosa.`;
    }
    if (cancellati) t += ' I riporti della riga di prima non servono più: li cancello.';
    f.passo(t, evid);

    if (bj === 0) {
      const zeri = f.scriviNumero(r, col(j), '0'.repeat(sa.length), 'parziale');
      f.passo(`Qualsiasi numero moltiplicato per 0 fa 0: scrivo una riga di zeri, uno per ogni cifra del primo fattore.`, [[R_B, col(j)], ...zeri]);
      continue;
    }

    let rip = 0;
    let cellaRip = null;
    for (let i = 0; i < sa.length; i++) {
      const ai = da[i];
      const p = ai * bj;
      const s = p + rip;
      const c = col(i + j);
      const ev = [[R_A, col(i)], [R_B, col(j)], cellaRip];
      t = `${ai} × ${bj} = ${p}`;
      if (rip) t += `, più il riporto ${rip} fa ${s}`;
      if (i === sa.length - 1) {
        ev.push(...f.scriviNumero(r, c, s, 'parziale'));
        t += s >= 10 ? `. È l'ultima cifra: scrivo ${s} per intero.` : `. Scrivo ${s}.`;
      } else if (s >= 10) {
        ev.push(f.scrivi(r, c, s % 10, 'parziale'));
        rip = Math.floor(s / 10);
        cellaRip = f.scrivi(R_RIP, col(i + 1), rip, 'riporto');
        ev.push(cellaRip);
        t += `. Scrivo ${s % 10} e riporto ${rip}, che scrivo piccolo ${sopraIl(da[i + 1])}.`;
      } else {
        ev.push(f.scrivi(r, c, s, 'parziale'));
        rip = 0;
        cellaRip = null;
        t += `. Scrivo ${s}.`;
      }
      f.passo(t, ev);
    }
  }

  if (m > 1) {
    f.svuotaRiga(R_RIP);
    f.riga(rPar(m - 1), 0, W - 1);
    f.scrivi(rPar(m - 1), 0, '+', 'segno');
    const righe = [];
    for (let j = 0; j < m; j++) righe.push(rPar(j));
    f.passo(
      'Ho scritto tutti i prodotti parziali. Traccio una riga e li sommo in colonna, proprio come in un\'addizione. I riporti li scrivo piccoli in cima alla colonna.',
      righe.flatMap((r) => [...f.celle.values()].filter((x) => x.r === r).map((x) => [x.r, x.c])),
    );
    sommaInColonna(f, {
      righe, rigaRis: R_RIS, ncol: sp.length, col,
      scriviRiporto: (i, v) => f.aggiorna(rPar(0), col(i), { nota: String(v) }),
    });
  }

  const ris = [];
  for (let i = 0; i < sp.length; i++) ris.push([R_RIS, col(i)]);
  for (const x of f.celle.values()) if (x.r === R_RIS) x.cls = 'risultato';
  f.passo(`Fatto! ${fmt(a)} × ${fmt(b)} = ${fmt(P)}.`, ris, {
    prova: `Prova: scambia i fattori e rifai la moltiplicazione (proprietà commutativa): ${fmt(b)} × ${fmt(a)} deve dare ancora ${fmt(P)}. ` +
      `Oppure dividi il prodotto per uno dei fattori: ${fmt(P)} ÷ ${fmt(b)} = ${fmt(a)}.`,
  });
  return f.fine({ risultato: P, testoRisultato: `${a} × ${b} = ${P}` });
}

// ---------------------------------------------------------------- divisione

/** Trova la cifra del quoziente come si fa a mano: stima e verifica. */
export function stima(p, d) {
  if (p < d) return { cifra: 0, testo: `${p} è più piccolo di ${d}: ${il(d)} ci sta 0 volte. Scrivo 0 nel quoziente.` };
  const sd = String(d);
  if (sd.length === 1) {
    const c = Math.floor(p / d);
    let t = `Quante volte ${il(d)} sta ${nel(p)}? ${c} ${volte(c)}, perché ${d} × ${c} = ${d * c}`;
    if (c < 9) t += ` e ${d} × ${c + 1} = ${d * (c + 1)} è già più di ${p}`;
    t += `. Scrivo ${c} nel quoziente.`;
    return { cifra: c, testo: t };
  }
  const d0 = Number(sd[0]);
  const sp = String(p);
  const lead = Number(sp.slice(0, sp.length > sd.length ? 2 : 1));
  const st = Math.floor(lead / d0);
  let c = Math.min(9, st);
  let t = `Quante volte ${d} sta in ${p}? Per stimarlo guardo solo la prima cifra del divisore: ${il(d0)} ${nel(lead)} ci sta ${st} ${volte(st)}`;
  t += st > 9 ? ', ma nel quoziente si scrive una cifra alla volta, quindi provo con 9. ' : '. ';
  let primo = true;
  while (c * d > p) {
    t += `${primo ? 'Verifico' : 'Provo con ' + c}: ${d} × ${c} = ${c * d}, è più di ${p}: troppo! `;
    primo = false;
    c--;
  }
  t += `${primo ? 'Verifico' : 'Provo con ' + c}: ${d} × ${c} = ${c * d}, non supera ${p}: va bene. Scrivo ${c} nel quoziente.`;
  return { cifra: c, testo: t };
}

export function divisione(D, d, { estesa = false } = {}) {
  D = Number(D); d = Number(d);
  if (d === 0) throw new ErroreInput('Non si può dividere per zero.');
  const sD = String(D), sd = String(d), n = sD.length;
  const q = Math.floor(D / d), resto = D % d;
  const o = estesa ? 1 : 0;           // in quella estesa serve una colonna per il segno −
  const cD = (i) => o + i;            // colonna della cifra i del dividendo (da sinistra)
  const cL = o + n;                   // colonna dove inizia il divisore (la riga verticale è sul suo bordo)
  const f = new Foglio();

  const scritte = [...f.scriviNumero(0, cD(n - 1), D), ...f.scriviNumero(0, cL + sd.length - 1, d, 'divisore')];
  const vline = f.verticale(cL, 0, 1);
  f.riga(0, cL, cL + Math.max(sd.length, String(q).length) - 1);
  f.passo(
    'Scrivo a sinistra il dividendo e a destra il divisore, separati da una riga verticale. Sotto il divisore traccio una riga orizzontale: lì scriverò il quoziente, una cifra alla volta.',
    scritte,
  );

  const prova = `Prova: quoziente × divisore + resto = dividendo: ${fmt(q)} × ${fmt(d)} + ${fmt(resto)} = ${fmt(q * d + resto)}.`;
  const info = { risultato: q, resto, testoRisultato: `${D} ÷ ${d} = ${q}` + (resto ? ` con resto ${resto}` : '') };

  if (D < d) {
    const ev = [f.scrivi(1, cL, 0, 'quoziente'), ...f.scriviNumero(1, cD(n - 1), D, 'resto')];
    f.passo(`Il dividendo ${D} è più piccolo del divisore ${d}: ${il(d)} ci sta 0 volte. Il quoziente è 0 e il resto è ${D}.`, ev, { prova });
    return f.fine(info);
  }

  // Primo gruppo di cifre.
  let k = sd.length;
  let p = Number(sD.slice(0, k));
  let t;
  if (k === 1) t = `Il divisore ha una cifra sola, quindi parto dalla prima cifra del dividendo: ${p}. `;
  else t = `Il divisore ${d} ha ${k} cifre, quindi prendo le prime ${k} cifre del dividendo: ${p}. `;
  if (p < d) {
    k++;
    const p2 = Number(sD.slice(0, k));
    t += `Però ${p} è più piccolo di ${d}, quindi prendo una cifra in più: ${p2}.`;
    p = p2;
  } else {
    t += `${p} non è più piccolo di ${d}: va bene.`;
  }
  const gruppo = [];
  for (let i = 0; i < k; i++) { f.aggiungiClasse(0, cD(i), 'gruppo'); gruppo.push([0, cD(i)]); }
  f.passo(t + ' Lo segno con un archetto.', gruppo);

  let e = k - 1;          // ultima cifra del dividendo già usata
  let riga = 0;           // riga dove è scritto il numero che sto dividendo
  let inizio = cD(0);     // colonna dove comincia quel numero
  let qi = 0;             // posizione della cifra del quoziente
  const celleDi = (r, c1, c2) => { const v = []; for (let c = c1; c <= c2; c++) v.push([r, c]); return v; };
  const divisore = celleDi(0, cL, cL + sd.length - 1);

  for (;;) {
    const { cifra, testo } = stima(p, d);
    const cq = f.scrivi(1, cL + qi, cifra, 'quoziente');
    f.passo(testo, [...celleDi(riga, inizio, cD(e)), ...divisore, cq]);

    let r = p;
    if (cifra > 0) {
      const prod = cifra * d;
      r = p - prod;
      let rigaR;
      let ev;
      if (estesa) {
        const rp = riga + 1;
        const cp = f.scriviNumero(rp, cD(e), prod, 'prodotto');
        f.scrivi(rp, cD(e) - String(prod).length, '−', 'segno');
        f.riga(rp, Math.min(inizio, cD(e) - String(prod).length), cD(e));
        rigaR = riga + 2;
        ev = [...cp, ...f.scriviNumero(rigaR, cD(e), r, 'resto')];
        t = `Moltiplico la cifra del quoziente per il divisore: ${cifra} × ${d} = ${prod}. Lo scrivo sotto ${p}, allineato a destra, e sottraggo: ${p} − ${prod} = ${r}.`;
      } else {
        rigaR = riga + 1;
        ev = f.scriviNumero(rigaR, cD(e), r, 'resto');
        t = `Moltiplico e sottraggo a mente: ${cifra} × ${d} = ${prod} e ${p} − ${prod} = ${r}. Scrivo il resto ${r} sotto, allineato a destra.`;
      }
      if (r === 0) t += ' Il resto è 0: ci stava un numero esatto di volte.';
      riga = rigaR;
      inizio = cD(e) - String(r).length + 1;
      vline.r2 = Math.max(vline.r2, riga);
      f.passo(t, [cq, ...divisore, ...ev]);
    }

    if (e === n - 1) break;

    e++;
    const cifraAbb = Number(sD[e]);
    const scritta = f.scrivi(riga, cD(e), cifraAbb, 'abbassata');
    f.aggiungiClasse(0, cD(e), 'usata');
    p = r * 10 + cifraAbb;
    t = `Abbasso la cifra successiva del dividendo, ${il(cifraAbb)}, e la scrivo accanto al resto: ottengo ${p}.`;
    if (r === 0) t += ' (Lo 0 davanti non conta.)';
    if (cifra === 0) t = `Il resto è ancora ${r}. ` + t;
    vline.r2 = Math.max(vline.r2, riga);
    f.passo(t, [[0, cD(e)], scritta, ...celleDi(riga, inizio, cD(e))]);
    qi++;
  }

  const ris = celleDi(1, cL, cL + String(q).length - 1);
  t = `Non ci sono più cifre da abbassare: la divisione è finita. ${fmt(D)} ÷ ${fmt(d)} = ${fmt(q)}`;
  t += resto ? ` con resto ${fmt(resto)}.` : ' con resto 0: la divisione è esatta.';
  const ultimoResto = [...f.celle.values()].filter((x) => x.r === riga && x.c < cL).map((x) => [x.r, x.c]);
  f.passo(t, [...ris, ...ultimoResto], { prova });
  return f.fine(info);
}
