import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CASE_STUDIES, getCaseStudy } from '../src/config/caseStudies.js';
import { CASE_STUDY_CONTENT, getFullCaseStudy } from '../src/config/caseStudyContent.js';

const FULL = CASE_STUDIES.map((study) => getFullCaseStudy(study.slug));

const isLocalized = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).sort().join(',') === 'en,pt';

// Percorre o objeto e devolve o caminho de cada campo { pt, en } com algum
// idioma vazio — é isso que apareceria como texto faltando ao trocar idioma.
const findEmptyTranslations = (value, path = '') => {
  if (isLocalized(value)) {
    return ['pt', 'en']
      .filter((lang) => typeof value[lang] !== 'string' || !value[lang].trim())
      .map((lang) => `${path}.${lang}`);
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findEmptyTranslations(item, `${path}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => findEmptyTranslations(item, `${path}.${key}`));
  }
  return [];
};

test('slugs são exatamente os 5, na ordem alertasp, telaviva, ford-vision, cleverbudget, ecotrack', () => {
  assert.deepEqual(
    CASE_STUDIES.map((study) => study.slug),
    ['alertasp', 'telaviva', 'ford-vision', 'cleverbudget', 'ecotrack']
  );
});

test('todo campo L tem pt e en não vazios', () => {
  for (const study of FULL) {
    assert.deepEqual(findEmptyTranslations(study, study.slug), []);
    for (const key of ['tagline', 'context', 'problem']) {
      assert.ok(isLocalized(study[key]), `${study.slug}.${key} precisa ser { pt, en }`);
    }
  }
});

test('decisions tem 3 a 4 itens e learnings 2 a 3, todos com draft: true', () => {
  for (const study of FULL) {
    assert.ok(study.decisions.length >= 3 && study.decisions.length <= 4, `${study.slug}.decisions`);
    assert.ok(study.learnings.length >= 2 && study.learnings.length <= 3, `${study.slug}.learnings`);
    for (const learning of study.learnings) {
      assert.equal(learning.draft, true, `${study.slug}: aprendizado sem draft: true`);
    }
  }
});

test('todo screenshot.src existe em public/ e cover existe quando não é null', () => {
  for (const study of FULL) {
    for (const shot of study.screenshots) {
      assert.ok(fs.existsSync(`public${shot.src}`), `${study.slug}: falta ${shot.src}`);
      assert.ok(shot.width > 0 && shot.height > 0, `${study.slug}: ${shot.src} sem dimensões`);
      assert.ok(['desktop', 'mobile'].includes(shot.device));
    }
    if (study.cover !== null) {
      assert.ok(fs.existsSync(`public${study.cover}`), `${study.slug}: falta capa ${study.cover}`);
    }
  }
});

test('diagrama tem ao menos 2 camadas, cada uma com nós', () => {
  for (const study of FULL) {
    assert.ok(study.architecture.layers.length >= 2, study.slug);
    for (const layer of study.architecture.layers) {
      assert.ok(layer.nodes.length > 0, `${study.slug}: camada vazia`);
    }
  }
});

test('todo projeto do resumo tem conteúdo e vice-versa', () => {
  assert.deepEqual(Object.keys(CASE_STUDY_CONTENT), CASE_STUDIES.map((study) => study.slug));
  assert.ok(FULL.every(Boolean));
  assert.equal(getFullCaseStudy('xyz'), undefined);
});

test('getCaseStudy acha por slug e devolve undefined para slug desconhecido', () => {
  assert.equal(getCaseStudy('xyz'), undefined);
  assert.equal(getCaseStudy('telaviva').title, 'TelaViva');
});

test('nomes dos nós do diagrama em inglês não ficam em português', async () => {
  const { localizeText } = await import('../src/config/caseStudies.js');
  // Palavras/acentos que denunciam português num rótulo que deveria estar em inglês.
  const PORTUGUESE = /[ãõçáéíóúâêô]|Bibliotec|Auditori/i;
  for (const study of FULL) {
    for (const layer of study.architecture.layers) {
      for (const node of layer.nodes) {
        const name = localizeText(node.name, 'en');
        assert.equal(typeof name, 'string', `${study.slug}: nome de nó inválido`);
        assert.doesNotMatch(name, PORTUGUESE, `${study.slug}: "${name}" em inglês`);
      }
    }
  }
});

test('diagrama da CleverBudget explica que as setas são fluxo e as dependências apontam para o Core', () => {
  const { architecture } = getFullCaseStudy('cleverbudget');
  assert.ok(architecture.caption, 'falta legenda');
  assert.match(architecture.caption.pt, /Core/);
  assert.match(architecture.caption.en, /Core/);
});

test('destaques são os 5 estudos de caso, AlertaSP primeiro e EcoTrack por último', async () => {
  const { FEATURED_STUDIES } = await import('../src/config/caseStudies.js');
  assert.deepEqual(
    FEATURED_STUDIES.map((s) => s.slug),
    ['alertasp', 'telaviva', 'ford-vision', 'cleverbudget', 'ecotrack']
  );
});

test('featuredRepoNames() inclui alertasp e ecotrack (não se repetem na grade)', async () => {
  const { featuredRepoNames } = await import('../src/config/caseStudies.js');
  const names = featuredRepoNames();
  assert.ok(names.has('alertasp'));
  assert.ok(names.has('ecotrack'));
});

test('isWideFeatured: só o último card é largo, e só quando o total é ímpar', async () => {
  const { isWideFeatured } = await import('../src/config/caseStudies.js');
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => isWideFeatured(i, 5)), [false, false, false, false, true]);
  assert.deepEqual([0, 1, 2, 3].map((i) => isWideFeatured(i, 4)), [false, false, false, false]);
  assert.equal(isWideFeatured(0, 1), true);
});

test('EcoTrack não repete afirmações que o código não sustenta', () => {
  const text = JSON.stringify(getFullCaseStudy('ecotrack'));
  // O vite.config do EcoTrack põe o Chart.js num chunk carregado já no login.
  assert.doesNotMatch(text, /Chart\.js fora do pacote|Chart\.js out of the initial bundle/);
  // Sem Firebase, o app mostra o login desativado e a escolha da demonstração;
  // não "abre direto" nela.
  assert.doesNotMatch(text, /abre direto na demonstração|opens straight into the demo/);
  // A tela mostra hoje e os últimos 30 dias, não o mês.
  assert.doesNotMatch(text, /consumo de hoje e do mês|today’s and the month’s/);
});

test('EcoTrack mostra a v2: capturas da demonstração, painel do síndico como capa', () => {
  const eco = getFullCaseStudy('ecotrack');
  assert.equal(eco.cover, '/projects/ecotrack/sindico.jpg');
  assert.deepEqual(eco.context, { pt: 'FIAP · 2024, reconstruído em 2026', en: 'FIAP · 2024, rebuilt in 2026' });
  assert.deepEqual(eco.tech, ['React 18', 'Vite', 'Firebase', 'Chart.js', 'Tailwind CSS', 'Vitest']);
  assert.deepEqual(eco.screenshots.map((s) => s.src), [
    '/projects/ecotrack/sindico.jpg',
    '/projects/ecotrack/morador.jpg',
    '/projects/ecotrack/apartamento.jpg',
    '/projects/ecotrack/celular.jpg'
  ]);
  assert.equal(eco.screensSecondary, undefined);
  assert.equal(eco.featured, undefined);
  // Capturas da v1 (só a tela de login) saíram do projeto.
  for (const old of ['desktop-home.jpg', 'mobile-home.jpg']) {
    assert.ok(!fs.existsSync(`public/projects/ecotrack/${old}`), old);
  }
});

test('contexto dos projetos da FIAP mostra só onde e quando, sem aviso de autoria', () => {
  assert.deepEqual(getCaseStudy('alertasp').context, {
    pt: 'FIAP Global Solution · 2026',
    en: 'FIAP Global Solution · 2026'
  });
  // O Higor achou "repositório feito por mim" arrogante: nada de aviso de
  // autoria nem de "projeto em grupo" em nenhum texto dos estudos de caso.
  const AUTHORSHIP = /feito por mim|built by me|projeto em grupo|team project/i;
  for (const study of FULL) {
    assert.doesNotMatch(JSON.stringify(study), AUTHORSHIP, study.slug);
  }
});

test('AlertaSP tem vídeo do YouTube e não tem demo', () => {
  const study = getCaseStudy('alertasp');
  assert.equal(study.video, 'https://youtu.be/afiyWpdN1nY');
  assert.equal(study.demo, null);
});

test('nenhum texto do AlertaSP chama o Risco Cidadão de IA', () => {
  const texts = [];
  const collect = (value) => {
    if (typeof value === 'string') texts.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(getFullCaseStudy('alertasp'));
  for (const text of texts) {
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      if (/Risco Cidadão|Citizen Risk/i.test(sentence)) {
        assert.doesNotMatch(sentence, /\bIA\b|\bAI\b|intelig[êe]ncia artificial|artificial intelligence|machine learning/i, sentence);
      }
    }
  }
});

test('Ford Vision mostra as telas internas, com o globo como capa e sem Leads/Motor de IA', () => {
  const ford = getFullCaseStudy('ford-vision');
  assert.equal(ford.cover, '/projects/ford-vision/command.jpg');
  const srcs = ford.screenshots.map((s) => s.src);
  assert.deepEqual(srcs, [
    '/projects/ford-vision/command.jpg',
    '/projects/ford-vision/app.jpg',
    '/projects/ford-vision/admin-users.jpg',
    '/projects/ford-vision/admin-audit.jpg',
    '/projects/ford-vision/mobile-home.jpg'
  ]);
  // Leads e Motor de IA exibem "ML" com dados fictícios: ficam de fora.
  assert.ok(srcs.every((src) => !/leads|motor/.test(src)));
});
