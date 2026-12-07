import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { THEME_COLORS } from '../src/config/constants.js';

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('src/styles/theme.css', 'utf8');
const head = html.slice(0, html.indexOf('</head>'));

const bgOf = (selector) => {
  const block = css.slice(css.indexOf(`${selector} {`));
  return block.match(/--bg-primary-value:\s*(#[0-9a-f]{6})/i)[1].toLowerCase();
};

test('cor da barra do navegador = fundo de cada tema', () => {
  assert.equal(bgOf(':root'), THEME_COLORS.dark);
  assert.equal(bgOf('.light-theme'), THEME_COLORS.light);
  assert.match(html, new RegExp(`<meta name="theme-color" content="${THEME_COLORS.dark}"`));
});

test('o tema salvo é aplicado no <head>, antes da primeira pintura', () => {
  assert.match(head, /localStorage\.getItem\('theme'\)/);
  assert.match(head, /light-theme/);
  assert.ok(head.includes(THEME_COLORS.light), 'script do head usa a cor do tema claro');
  // o script vem depois da meta theme-color, que ele atualiza
  assert.ok(head.indexOf('name="theme-color"') < head.indexOf("localStorage.getItem('theme')"));
});

test('o navegador sabe qual tema está ativo (color-scheme)', () => {
  assert.match(css, /:root\s*{[^}]*color-scheme:\s*dark/);
  assert.match(css, /\.light-theme\s*{[^}]*color-scheme:\s*light/);
});
