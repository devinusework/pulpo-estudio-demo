import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const base = new URL(process.env.SITE_URL || 'http://127.0.0.1:8000/');
const evidence = process.env.SCREENSHOT_DIR;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jB1sAAAAASUVORK5CYII=', 'base64');

test('Pulpo: navegación, precio, WhatsApp, visualizador, folios y enlaces', async (t) => {
  const executablePath = process.env.CHROME_PATH || execFileSync('which', ['google-chrome'], { encoding: 'utf8' }).trim();
  const browser = await chromium.launch({ executablePath });
  t.after(() => browser.close());
  if (evidence) await mkdir(evidence, { recursive: true });
  const errors = [];
  const pages = [];
  for (const width of [375, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    pages.push(page);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('requestfailed', request => errors.push(`${request.url()}: ${request.failure().errorText}`));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    const expectNoOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    await page.goto(base.href);
    assert.equal(await expectNoOverflow(), true, `Inicio ${width}px`);
    if (evidence) await page.screenshot({ path: `${evidence}/inicio-${width}.png` });
    if (width === 375) {
      const menu = page.getByRole('button', { name: 'Menú' });
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await menu.click();
      await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Servicios' }).click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      assert.equal(await page.locator('#servicios').evaluate(node => node === document.activeElement), true);
    }
    const target = await page.getByRole('link', { name: 'Propuesta web' }).getAttribute('href');
    await page.goto(new URL(target, base).href);
    assert.equal(await expectNoOverflow(), true, `Propuesta ${width}px`);
    assert.equal(await page.locator('#planes .card').count(), 3);
    if (evidence) await page.screenshot({ path: `${evidence}/propuesta-${width}.png` });
    await page.getByRole('link', { name: 'Volver a la demo' }).click();
    assert.equal(page.url(), base.href);
  }

  const [page] = pages;
  const quote = page.locator('#quote-link');
  assert.equal(await page.locator('#total').textContent(), '$2,318.00');
  await page.locator('#quantity').fill('49');
  const previous = await page.locator('#total').textContent();
  await page.locator('#quantity').fill('50');
  const numericPrice = value => Number(value.replace(/[^0-9.]/g, ''));
  assert.ok(numericPrice(await page.locator('#total').textContent()) > numericPrice(previous));
  await page.locator('#item').selectOption('tote');
  await page.locator('#inks').selectOption('2');
  await page.locator('#placement').selectOption('both');
  await page.locator('#urgency').selectOption('rush');
  assert.equal(await page.locator('#total').textContent(), '$6,424.38');
  const whatsapp = new URL(await quote.getAttribute('href'));
  assert.equal(whatsapp.origin + whatsapp.pathname, 'https://wa.me/522281498873');
  const summary = whatsapp.searchParams.get('text');
  for (const detail of ['Bolsa de tela', 'Cantidad: 50', 'Tintas por ubicación: 2', 'Frente y espalda', 'Urgente', '$6,424.38 MXN']) assert.ok(summary.includes(detail), detail);
  assert.match(await page.locator('.floating').getAttribute('href'), /^https:\/\/wa\.me\/522281498873\?text=/);
  await page.route('https://wa.me/**', route => route.fulfill({ body: 'WhatsApp · navegación simulada para no enviar mensajes' }));
  await quote.click();
  assert.equal(page.url(), whatsapp.href);
  await page.goBack();
  await page.locator('#quantity').fill('11');
  assert.equal(await quote.getAttribute('href'), null);
  assert.equal(await page.locator('#total').textContent(), '—');
  await page.locator('#quantity').fill('50');

  await page.locator('#art-file').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await page.getByText('Tu imagen está en la vista previa', { exact: false }).waitFor();
  assert.match(await page.locator('#art-preview').getAttribute('src'), /^blob:/);
  await page.locator('#art-color').selectOption('#566482');
  await page.locator('#art-position').selectOption('chest');
  assert.equal(await page.locator('#mock-shirt').getAttribute('fill'), '#566482');
  assert.equal(await page.locator('#mock-canvas').getAttribute('data-position'), 'chest');
  if (evidence) await page.locator('#visualizador').screenshot({ path: `${evidence}/visualizador-375.png` });
  await page.getByRole('button', { name: 'Quitar imagen' }).click();
  assert.equal(await page.locator('#art-preview').getAttribute('src'), 'assets/pulpo.svg');
  await page.locator('#art-file').setInputFiles({ name: 'logo.txt', mimeType: 'text/plain', buffer: Buffer.from('texto') });
  assert.match(await page.locator('#art-status').textContent(), /Elige un PNG/);
  await page.locator('#art-file').setInputFiles({ name: 'invalido.png', mimeType: 'image/png', buffer: Buffer.from('no es una imagen') });
  await page.getByText('No se pudo leer la imagen.', { exact: false }).waitFor();

  for (const [folio, status] of [['pulpo-001', /En impresión/], ['PULPO-002', /Listo para recolección/], ['PULPO-XYZ', /No encontramos/]]) {
    await page.locator('#folio').fill(folio);
    await page.getByRole('button', { name: 'Consultar folio' }).click();
    assert.match(await page.locator('#track-status').textContent(), status);
  }
  await page.getByText('¿Hay pedido mínimo?', { exact: true }).click();
  assert.equal(await page.locator('details').first().getAttribute('open'), '');

  for (const path of ['', 'propuesta.html']) {
    await page.goto(new URL(path, base).href);
    const links = await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href));
    for (const href of new Set(links)) {
      const url = new URL(href);
      if (url.origin !== base.origin) continue;
      if (url.pathname === new URL(path, base).pathname && url.hash) {
        assert.equal(await page.locator(url.hash).count(), 1, href);
      } else {
        const response = await page.request.get(href);
        assert.equal(response.ok(), true, href);
      }
    }
  }
  assert.deepEqual(errors, []);
  t.diagnostic('375px y 1440px; las dos páginas, interacciones y enlaces internos verificados; sin errores de consola.');
});
