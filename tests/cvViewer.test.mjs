import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  safeLinkHref,
  linkBoxes,
  linkLabel,
  fitScale,
  defaultScale,
  READABLE_SCALE,
  canvasPixelRatio,
  MIN_SCALE,
  MAX_SCALE,
  MAX_CANVAS_PIXELS
} from '../src/features/cv-viewer/pdfLayout.js';
import { CV_FILES } from '../src/config/constants.js';

test('safeLinkHref aceita https, http e mailto', () => {
  assert.equal(safeLinkHref('https://github.com/higorxyz'), 'https://github.com/higorxyz');
  assert.equal(safeLinkHref('http://example.com/a'), 'http://example.com/a');
  assert.equal(safeLinkHref('mailto:alguem@example.com'), 'mailto:alguem@example.com');
});

test('safeLinkHref rejeita javascript:, data:, relativo e não-string', () => {
  for (const url of [
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'data:text/html,<b>x</b>',
    '/cv/outro.pdf',
    'github.com/higorxyz',
    'file:///C:/x',
    '',
    null,
    undefined,
    42
  ]) {
    assert.equal(safeLinkHref(url), null, String(url));
  }
});

// Viewport falso: escala 2, y invertido como no PDF (origem embaixo).
const fakeViewport = {
  convertToViewportRectangle: ([x1, y1, x2, y2]) => [x1 * 2, (100 - y1) * 2, x2 * 2, (100 - y2) * 2]
};

test('linkBoxes converte o retângulo do PDF em caixa CSS normalizada', () => {
  const boxes = linkBoxes(
    [{ subtype: 'Link', url: 'https://github.com/higorxyz', rect: [10, 80, 40, 90] }],
    fakeViewport
  );
  assert.deepEqual(boxes, [
    { href: 'https://github.com/higorxyz', label: 'github.com/higorxyz', left: 20, top: 20, width: 60, height: 20 }
  ]);
});

test('linkBoxes ignora links inseguros, sem url e anotações que não são Link', () => {
  const boxes = linkBoxes(
    [
      { subtype: 'Link', url: 'javascript:alert(1)', rect: [0, 0, 1, 1] },
      { subtype: 'Link', dest: 'secao', rect: [0, 0, 1, 1] },
      { subtype: 'Text', url: 'https://example.com', rect: [0, 0, 1, 1] },
      { subtype: 'Link', url: 'mailto:a@b.co', rect: [0, 0, 5, 5] }
    ],
    fakeViewport
  );
  assert.deepEqual(boxes.map((b) => b.href), ['mailto:a@b.co']);
});

test('linkLabel mostra o endereço do e-mail e host + caminho dos links web', () => {
  assert.equal(linkLabel('mailto:a@b.co'), 'a@b.co');
  assert.equal(linkLabel('https://higorxyz.vercel.app/'), 'higorxyz.vercel.app');
  assert.equal(linkLabel('https://linkedin.com/in/higorbatista'), 'linkedin.com/in/higorbatista');
});

test('fitScale ajusta à largura dentro dos limites', () => {
  assert.equal(fitScale(1190, 595), 2);
  assert.equal(fitScale(595, 595), 1);
  assert.equal(fitScale(5000, 595), MAX_SCALE);
  assert.equal(fitScale(100, 595), MIN_SCALE);
  assert.equal(fitScale(0, 595), MIN_SCALE);
  assert.equal(fitScale(800, 0), 1);
  // Arredonda para baixo: 900 / 595 = 1.5126… → 1.51 (nunca passa da largura).
  assert.equal(fitScale(900, 595), 1.51);
});

test('canvasPixelRatio fica entre 1 e 3', () => {
  assert.equal(canvasPixelRatio(undefined), 1);
  assert.equal(canvasPixelRatio(0.5), 1);
  assert.equal(canvasPixelRatio(2), 2);
  assert.equal(canvasPixelRatio(5), 3);
});

test('canvasPixelRatio não passa do limite de área do canvas do Safari (2^24 px)', () => {
  // A4 em zoom 2 = 1190.55 × 1683.78 CSS px; no iPhone (DPR 3) daria ~18 MP.
  const [w, h] = [1190.55, 1683.78];
  const ratio = canvasPixelRatio(3, w, h);
  assert.ok(ratio < 3, `ratio ${ratio}`);
  assert.ok(Math.floor(w * ratio) * Math.floor(h * ratio) <= MAX_CANVAS_PIXELS);
  // Abaixo do limite, a densidade da tela é respeitada.
  assert.equal(canvasPixelRatio(3, 363, 513), 3);
  // Nunca abaixo de 1, mesmo numa página enorme.
  assert.equal(canvasPixelRatio(2, 10000, 10000), 1);
});

test('os links de projeto dos currículos apontam para estudos de caso e repositórios que existem', async () => {
  const { CASE_STUDIES } = await import('../src/config/caseStudies.js');
  const slugs = new Set(CASE_STUDIES.map((study) => study.slug));
  const repos = new Set(CASE_STUDIES.map((study) => study.github.toLowerCase()));
  const pdfjs = await import(pathToFileURL(`${process.cwd()}/node_modules/pdfjs-dist/legacy/build/pdf.mjs`).href);
  for (const { path } of Object.values(CV_FILES)) {
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(`public${path}`)), verbosity: 0 }).promise;
    const urls = (await (await pdf.getPage(1)).getAnnotations()).map((a) => a.url).filter(Boolean);
    const caseLinks = urls.filter((url) => url.includes('/projetos/'));
    const repoLinks = urls.filter((url) => /^https:\/\/github\.com\/higorxyz\/.+/.test(url));
    assert.equal(caseLinks.length, 4, `${path}: estudos de caso`);
    for (const url of caseLinks) {
      assert.ok(slugs.has(url.split('/projetos/')[1]), `${path}: ${url}`);
    }
    assert.equal(repoLinks.length, 4, `${path}: repositórios`);
    for (const url of repoLinks) {
      assert.ok(repos.has(url.toLowerCase()), `${path}: ${url}`);
    }
    await pdf.destroy();
  }
});

test('os dois currículos reais têm 12 links seguros, todos dentro da página', async () => {
  const pdfjs = await import(pathToFileURL(`${process.cwd()}/node_modules/pdfjs-dist/legacy/build/pdf.mjs`).href);
  for (const { path } of Object.values(CV_FILES)) {
    const data = new Uint8Array(fs.readFileSync(`public${path}`));
    const pdf = await pdfjs.getDocument({ data, verbosity: 0 }).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1.5 });
    const boxes = linkBoxes(await page.getAnnotations(), viewport);
    assert.equal(boxes.length, 12, path);
    for (const box of boxes) {
      assert.ok(safeLinkHref(box.href), box.href);
      assert.ok(box.left >= 0 && box.top >= 0 && box.width > 0 && box.height > 0, `${path}: ${box.href}`);
      assert.ok(box.left + box.width <= viewport.width + 1 && box.top + box.height <= viewport.height + 1);
    }
    await pdf.destroy();
  }
});

test('defaultScale: no celular abre legível (100%), no desktop ajusta à largura', () => {
  // 390px de tela → a página A4 (595pt) caberia a ~0.6: texto de 6px, ilegível.
  assert.equal(defaultScale(0.6), READABLE_SCALE);
  assert.equal(READABLE_SCALE, 1);
  // Com espaço de sobra, segue a largura.
  assert.equal(defaultScale(1.4), 1.4);
  assert.equal(defaultScale(0.85), 0.85);
});
