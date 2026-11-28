// Roda depois do `vite build` (ver "build" no package.json).
//
// O LinkedIn, o WhatsApp e afins não executam JavaScript ao montar a
// prévia de um link. Como o site é uma SPA, /projetos/<slug> mostraria a
// prévia genérica do portfólio. Este script grava dist/projetos/<slug>.html
// — o mesmo index.html, só com os metadados do projeto — e o vercel.json
// reescreve /projetos/:slug para esse arquivo. O React assume a partir daí.

import fs from 'node:fs';
import path from 'node:path';
import { CASE_STUDIES } from '../src/config/caseStudies.js';
import { renderCaseStudyHtml } from './case-study-meta.mjs';

const SITE_URL = 'https://higorxyz.vercel.app';
const DIST = path.resolve('dist');

const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const outDir = path.join(DIST, 'projetos');
fs.mkdirSync(outDir, { recursive: true });

for (const study of CASE_STUDIES) {
  const file = path.join(outDir, `${study.slug}.html`);
  fs.writeFileSync(file, renderCaseStudyHtml(baseHtml, study, SITE_URL));
  console.log(`case study html: ${path.relative(process.cwd(), file)}`);
}
