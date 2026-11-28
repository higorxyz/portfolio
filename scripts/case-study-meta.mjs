// Troca os metadados de prévia de link (título, descrição, canonical,
// Open Graph e Twitter) do index.html pelos de um estudo de caso.
// Usado por generate-case-study-html.mjs depois do `vite build`.

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * @param {string} baseHtml  conteúdo de dist/index.html
 * @param {{ slug: string, title: string, tagline: { pt: string } }} study
 * @param {string} siteUrl   ex.: https://higorxyz.vercel.app (sem barra final)
 * @returns {string} HTML com os metadados do projeto
 * @throws se alguma das tags esperadas não existir — protege contra o
 *   index.html mudar e o script deixar de trocar algo sem avisar.
 */
export const renderCaseStudyHtml = (baseHtml, study, siteUrl) => {
  const title = escapeHtml(`${study.title} — Higor Batista`);
  const description = escapeHtml(study.tagline.pt);
  const url = `${siteUrl}/projetos/${study.slug}`;
  const image = `${siteUrl}/projects/${study.slug}/og.jpg`;

  // [nome legível, regex da tag com o valor no grupo 2, valor novo]
  const replacements = [
    ['description', /(<meta name="description" content=")([^"]*)(")/, description],
    ['canonical', /(<link rel="canonical" href=")([^"]*)(")/, url],
    ['og:url', /(<meta property="og:url" content=")([^"]*)(")/, url],
    ['og:title', /(<meta property="og:title" content=")([^"]*)(")/, title],
    ['og:description', /(<meta property="og:description" content=")([^"]*)(")/, description],
    ['og:image', /(<meta property="og:image" content=")([^"]*)(")/, image],
    ['twitter:title', /(<meta name="twitter:title" content=")([^"]*)(")/, title],
    ['twitter:description', /(<meta name="twitter:description" content=")([^"]*)(")/, description],
    ['twitter:image', /(<meta name="twitter:image" content=")([^"]*)(")/, image],
    ['title', /(<title>)([^<]*)(<\/title>)/, title]
  ];

  return replacements.reduce((html, [name, pattern, value]) => {
    if (!pattern.test(html)) {
      throw new Error(`Tag "${name}" não encontrada no index.html — atualize scripts/case-study-meta.mjs`);
    }
    return html.replace(pattern, (_, before, _old, after) => `${before}${value}${after}`);
  }, baseHtml);
};
