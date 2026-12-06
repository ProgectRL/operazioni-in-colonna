// Test di fumo: la pagina si apre senza errori e ogni operazione arriva al risultato giusto.
const { test, expect } = require('@playwright/test');

function raccogliErrori(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push(m.text()); });
  return errori;
}

async function finoAllaFine(page) {
  const avanti = page.getByRole('button', { name: 'Passo successivo' });
  for (let i = 0; i < 80 && (await avanti.isEnabled()); i++) await avanti.click();
  await expect(avanti).toBeDisabled();
}

const casi = [
  ['addizione', ['3758', '1469'], '5227'],
  ['sottrazione', ['5003', '1768'], '3235'],
  ['moltiplicazione', ['356', '47'], '16.732'],
  ['divisione', ['784', '3'], '261 con resto 1'],
];

for (const [op, numeri, atteso] of casi) {
  test(`${op}: ${numeri.join(' e ')}`, async ({ page }) => {
    const errori = raccogliErrori(page);
    await page.goto('/');
    await page.getByRole('tab', { name: new RegExp(op, 'i') }).click();
    const campi = page.locator('#campi input');
    for (let i = 0; i < numeri.length; i++) await campi.nth(i).fill(numeri[i]);
    await page.getByRole('button', { name: 'Mostra i passi' }).click();
    await expect(page.locator('#contatore')).toHaveText(/^Passo 1 di \d+$/);
    await finoAllaFine(page);
    await expect(page.locator('#testo')).toContainText(atteso);
    await expect(page.locator('#prova')).toBeVisible();
    expect(errori).toEqual([]);
  });
}

test('divisione lunga dal link e tasti freccia', async ({ page }) => {
  const errori = raccogliErrori(page);
  await page.goto('/#divisione/9876/23/lunga');
  await expect(page.getByRole('tab', { name: /divisione/i })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#estesa')).toBeChecked();
  await page.locator('#foglioBox').focus();
  await page.keyboard.press('End');
  await expect(page.locator('#testo')).toContainText('429 con resto 9');
  await page.keyboard.press('Home');
  await expect(page.locator('#contatore')).toHaveText(/^Passo 1 di/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#contatore')).toHaveText(/^Passo 2 di/);
  expect(errori).toEqual([]);
});

test('errori di inserimento', async ({ page }) => {
  await page.goto('/#sottrazione/12/30');
  await expect(page.locator('#errore')).toContainText('minuendo');
  await page.goto('/#divisione/12/0');
  await expect(page.locator('#errore')).toContainText('zero');
});

test('esempio a caso per ogni operazione', async ({ page }) => {
  const errori = raccogliErrori(page);
  await page.goto('/');
  for (const op of ['addizione', 'sottrazione', 'moltiplicazione', 'divisione']) {
    await page.getByRole('tab', { name: new RegExp(op, 'i') }).click();
    for (let k = 0; k < 3; k++) {
      await page.getByRole('button', { name: /Esempio a caso/ }).click();
      await expect(page.locator('#errore')).toBeHidden();
      await finoAllaFine(page);
      await expect(page.locator('#testo')).toContainText(op === 'divisione' ? 'finita' : 'Fatto!');
    }
  }
  expect(errori).toEqual([]);
});

test('addendi: se ne possono aggiungere fino a quattro', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '+ Aggiungi un addendo' }).click();
  await page.locator('#campi input').nth(2).fill('999');
  await page.getByRole('button', { name: 'Mostra i passi' }).click();
  await finoAllaFine(page);
  await expect(page.locator('#testo')).toContainText('3758 + 1469 + 999 = 6226');
});
