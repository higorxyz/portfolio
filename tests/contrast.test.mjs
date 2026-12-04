import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Contraste WCAG entre duas cores hex (#rrggbb).
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const css = fs.readFileSync('src/styles/theme.css', 'utf8');
const block = (selector) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)));
const token = (selector, name) => block(selector).match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const SIGNAL = css.match(/--color-accent-signal:\s*(#[0-9a-fA-F]{6})/)[1];

test('texto sobre o laranja (botões primários, filtro ativo) passa AA nos dois temas', () => {
  for (const selector of [':root', '.light-theme']) {
    const ratio = contrast(token(selector, 'on-accent-value'), SIGNAL);
    assert.ok(ratio >= 4.5, `${selector}: ${ratio.toFixed(2)}:1`);
  }
});

test('textos de acento passam AA sobre o fundo de cada tema', () => {
  for (const selector of [':root', '.light-theme']) {
    const bg = token(selector, 'bg-primary-value');
    for (const name of ['accent-signal-text-value', 'accent-trace-text-value', 'text-secondary-value']) {
      const ratio = contrast(token(selector, name), bg);
      assert.ok(ratio >= 4.5, `${selector} ${name}: ${ratio.toFixed(2)}:1`);
    }
  }
});
