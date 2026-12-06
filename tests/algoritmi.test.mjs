// Test dei calcoli: per molti numeri a caso, quello che è scritto sul foglio
// all'ultimo passo deve essere il risultato giusto.  Uso: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addizione, sottrazione, moltiplicazione, divisione, stima, ErroreInput } from '../site/js/algoritmi.js';

const caso = (max) => Math.floor(Math.random() * max);

/** Legge il numero scritto con una certa classe nell'ultimo passo. */
function leggi(lavoro, filtro) {
  const ultimo = lavoro.passi.at(-1);
  const celle = ultimo.celle.filter(filtro).sort((a, b) => a.c - b.c);
  return Number(celle.map((x) => x.t).join(''));
}
const classe = (nome) => (x) => x.cls.split(' ').includes(nome);

function controllaPassi(lavoro) {
  assert.ok(lavoro.passi.length >= 2);
  for (const p of lavoro.passi) {
    assert.ok(p.testo.length > 10, 'ogni passo ha una spiegazione');
    assert.doesNotMatch(p.testo, /undefined|NaN|null/);
    for (const x of p.celle) {
      assert.ok(x.r >= 0 && x.c >= 0 && x.r < lavoro.righe && x.c < lavoro.colonne, 'casella dentro il foglio');
    }
  }
  // Nessuna casella del risultato viene sovrascritta da un'altra cosa.
  const chiavi = new Set();
  for (const x of lavoro.passi.at(-1).celle) {
    const k = `${x.r},${x.c}`;
    assert.ok(!chiavi.has(k));
    chiavi.add(k);
  }
}

test('addizione: esempi a caso', () => {
  for (let i = 0; i < 400; i++) {
    const n = 2 + caso(3);
    const v = Array.from({ length: n }, () => caso(10 ** (1 + caso(8))));
    const l = addizione(v);
    controllaPassi(l);
    assert.equal(leggi(l, classe('risultato')), v.reduce((a, b) => a + b, 0), v.join('+'));
  }
});

test('sottrazione: esempi a caso, anche con gli zeri', () => {
  for (let i = 0; i < 400; i++) {
    let a = caso(10 ** (1 + caso(8)));
    if (i % 3 === 0) a = Number(String(a).replace(/\d(?!$)/g, (x) => (Math.random() < 0.5 ? '0' : x)).replace(/^0+(?=\d)/, '1'));
    const b = caso(a + 1);
    const l = sottrazione(a, b);
    controllaPassi(l);
    assert.equal(leggi(l, classe('risultato')), a - b, `${a}-${b}`);
  }
  assert.equal(leggi(sottrazione(1000, 1), classe('risultato')), 999);
  assert.equal(leggi(sottrazione(500, 500), classe('risultato')), 0);
  assert.throws(() => sottrazione(3, 5), ErroreInput);
});

test('moltiplicazione: esempi a caso, anche con gli zeri', () => {
  for (let i = 0; i < 400; i++) {
    const a = caso(10 ** (1 + caso(6)));
    let b = caso(10 ** (1 + caso(4)));
    if (i % 4 === 0) b = Number(String(b).replace(/\d(?!$)/, '0').replace(/^0+(?=\d)/, '2'));
    const l = moltiplicazione(a, b);
    controllaPassi(l);
    assert.equal(leggi(l, classe('risultato')), a * b, `${a}x${b}`);
  }
});

test('divisione: esempi a caso, breve e lunga', () => {
  for (let i = 0; i < 600; i++) {
    const D = caso(10 ** (1 + caso(8)));
    const d = 1 + caso(10 ** (1 + caso(4)) - 1);
    for (const estesa of [false, true]) {
      const l = divisione(D, d, { estesa });
      controllaPassi(l);
      assert.equal(leggi(l, classe('quoziente')), Math.floor(D / d), `${D}:${d}`);
      assert.equal(l.resto, D % d);
      // L'ultimo numero scritto a sinistra della riga verticale è il resto.
      const cL = Math.min(...l.passi.at(-1).celle.filter(classe('divisore')).map((x) => x.c));
      const riga = Math.max(...l.passi.at(-1).celle.filter((x) => x.c < cL && x.t !== '−').map((x) => x.r));
      assert.equal(leggi(l, (x) => x.r === riga && x.c < cL && x.t !== '−'), D % d, `resto ${D}:${d}`);
    }
  }
  assert.throws(() => divisione(5, 0), ErroreInput);
});

test('stima della cifra del quoziente', () => {
  for (let i = 0; i < 2000; i++) {
    const d = 1 + caso(9999);
    const p = d + caso(9 * d);
    assert.equal(stima(p, d).cifra, Math.floor(p / d), `${p}:${d}`);
  }
  assert.match(stima(67, 23).testo, /troppo/);
});

test('italiano: articoli davanti ai numeri', () => {
  const t = divisione(84, 8).passi.map((p) => p.testo).join(' ');
  assert.match(t, /l'8/);
  assert.doesNotMatch(t, /il 8|il 0/);
});
