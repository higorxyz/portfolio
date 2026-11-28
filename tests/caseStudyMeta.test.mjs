import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderCaseStudyHtml } from '../scripts/case-study-meta.mjs';
import { getCaseStudy } from '../src/config/caseStudies.js';

const SITE = 'https://higorxyz.vercel.app';

// Mesmo formato das tags do index.html real (atributos na mesma ordem).
const BASE_HTML = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta name="description" content="Descrição geral" />
    <link rel="canonical" href="https://higorxyz.vercel.app/" />
    <meta property="og:url" content="https://higorxyz.vercel.app/" />
    <meta property="og:title" content="Título geral" />
    <meta property="og:description" content="Descrição geral" />
    <meta property="og:image" content="https://higorxyz.vercel.app/og-image.png" />
    <meta name="twitter:title" content="Título geral" />
    <meta name="twitter:description" content="Descrição geral" />
    <meta name="twitter:image" content="https://higorxyz.vercel.app/og-image.png" />
    <title>Título geral</title>
  </head>
  <body><div id="root"></div></body>
</html>`;

const attr = (html, selector) => {
  const match = html.match(new RegExp(`<${selector}[^>]*?(?:content|href)="([^"]*)"`));
  return match && match[1];
};

test('troca título para "TelaViva — Higor Batista"', () => {
  const html = renderCaseStudyHtml(BASE_HTML, getCaseStudy('telaviva'), SITE);
  assert.match(html, /<title>TelaViva — Higor Batista<\/title>/);
  assert.equal(attr(html, 'meta property="og:title"'), 'TelaViva — Higor Batista');
  assert.equal(attr(html, 'meta name="twitter:title"'), 'TelaViva — Higor Batista');
});

test('og:image é https://higorxyz.vercel.app/projects/telaviva/og.jpg', () => {
  const html = renderCaseStudyHtml(BASE_HTML, getCaseStudy('telaviva'), SITE);
  assert.equal(attr(html, 'meta property="og:image"'), 'https://higorxyz.vercel.app/projects/telaviva/og.jpg');
  assert.equal(attr(html, 'meta name="twitter:image"'), 'https://higorxyz.vercel.app/projects/telaviva/og.jpg');
});

test('canonical e og:url são https://higorxyz.vercel.app/projetos/telaviva', () => {
  const html = renderCaseStudyHtml(BASE_HTML, getCaseStudy('telaviva'), SITE);
  assert.equal(attr(html, 'link rel="canonical"'), 'https://higorxyz.vercel.app/projetos/telaviva');
  assert.equal(attr(html, 'meta property="og:url"'), 'https://higorxyz.vercel.app/projetos/telaviva');
});

test('description usa tagline.pt', () => {
  const study = getCaseStudy('ford-vision');
  const html = renderCaseStudyHtml(BASE_HTML, study, SITE);
  for (const selector of ['meta name="description"', 'meta property="og:description"', 'meta name="twitter:description"']) {
    assert.equal(attr(html, selector), study.tagline.pt, selector);
  }
});

test('escapa aspas e & no texto', () => {
  const study = { ...getCaseStudy('telaviva'), title: 'A & B', tagline: { pt: 'A "x" & <y>', en: 'x' } };
  const html = renderCaseStudyHtml(BASE_HTML, study, SITE);
  assert.equal(attr(html, 'meta name="description"'), 'A &quot;x&quot; &amp; &lt;y&gt;');
  assert.match(html, /<title>A &amp; B — Higor Batista<\/title>/);
});

test('lança erro se alguma das 10 tags não existir no baseHtml', () => {
  const withoutOgImage = BASE_HTML.replace(/\s*<meta property="og:image"[^>]*>/, '');
  assert.throws(
    () => renderCaseStudyHtml(withoutOgImage, getCaseStudy('telaviva'), SITE),
    /og:image/
  );
});

test('vercel.json reescreve exatamente os slugs dos estudos de caso, antes do catch-all', async () => {
  const fs = await import('node:fs');
  const { CASE_STUDIES } = await import('../src/config/caseStudies.js');
  const { rewrites } = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const caseRule = rewrites.findIndex((rule) => rule.destination === '/projetos/:slug.html');
  const catchAll = rewrites.findIndex((rule) => rule.destination === '/index.html');
  assert.ok(caseRule >= 0 && caseRule < catchAll, 'regra de projetos precisa vir antes do catch-all');
  // Slug fora da lista cai no catch-all (SPA mostra "não encontrado") em vez
  // de virar um 404 da Vercel por apontar para um .html inexistente.
  const listed = rewrites[caseRule].source.match(/:slug\(([^)]+)\)/)[1].split('|');
  assert.deepEqual(listed.sort(), CASE_STUDIES.map((study) => study.slug).sort());
});

test('vercel.json fixa o buildCommand que gera os HTML de prévia', async () => {
  const fs = await import('node:fs');
  const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  // Se a Vercel rodar só "vite build", os rewrites de /projetos/* apontam
  // para arquivos que não existem e viram 404.
  assert.equal(config.buildCommand, 'npm run build');
  assert.match(pkg.scripts.build, /generate-case-study-html\.mjs/);
});
