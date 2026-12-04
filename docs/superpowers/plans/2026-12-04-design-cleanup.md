# Limpeza de design (traços de IA e partes que destoam) — plano

Origem: auditoria Impeccable de 2026-12-03 (`.impeccable/critique/…higorxyz-vercel-app.md`,
nota 21/32). O Higor escolheu: começar pela camada do GitHub, manter a grade de
repositórios redesenhada e fazer **tudo**, incluindo o que mais aparecer no caminho.

Referência visual: as páginas de estudo de caso (`/projetos/:slug`), que já são a
melhor versão da identidade (títulos em mono, "NN /", sem ícone decorativo, cantos
de 2–8 px, laranja e verde-água como únicos acentos).

## 1. Camada do GitHub
- **RepoCard** (novo, sai do ProjectsSection): etiqueta mono `● Linguagem` em
  neutro (sem logo colorido, sem cor de marca), selo `LIVE`/`REPO` de canto reto,
  título em mono, descrição com no máximo 3 linhas, tópicos sem repetir a
  linguagem, **duas ações** (README e site/código). Sem levantar no hover.
- Filtros: chips mono de canto reto, sem ícones nem cores de linguagem.
- Busca: canto `rounded-lg`, sem sombras inexistentes, sem o popup de dicas,
  botão de limpar com rótulo, "nenhum resultado" sem amarelo.
- **ProjectModal**: cabeçalho mono `PROJETO / Nome` igual ao do currículo;
  descrição em vez do trecho cru do README; linha de metadados em mono;
  estrelas/forks só quando > 0 (watchers sai); prévia do site sem os pontinhos de
  Mac; README abre o modal de README.
- **ReadmeModal** (controlado, substitui ReadmeViewer): cabeçalho mono
  `README / Nome`, botão de fechar com aria-label, sem `prose`, cores por token.
- Sai `languageColors.js`/`languageIcons.js` se ninguém mais usar.
- Funções puras em `src/utils/repo.js` (link principal, estatísticas visíveis,
  tópicos sem a linguagem), testadas.

## 2. Esqueleto da home
- **SectionHeader** comum (número, título em mono, subtítulo) em Sobre,
  Trajetória, Projetos, Habilidades e Contato; "Em destaque" sem o ícone.
- Sobre: barra do console com `~/higor/about.js` no lugar dos pontinhos; sem
  levantar/sombra; saem os dois cards "FIAP"/"Web" (repetem Trajetória e Habilidades).
- Stats: sem um ícone por número; `rounded-lg`.
- Contato: alinhado ao cabeçalho; sem placeholders repetindo rótulos; "Resposta
  em até 24h" vira "Disponibilidade: aberto a estágio ou vaga júnior"; email
  clicável; uma única linha de status (sucesso / erro com o email como saída);
  botão sem levantar/sombra; some a fileira de redes (já estão no hero e no rodapé).
- Voltar ao topo: botão quadrado no estilo dos links do rodapé, escondido a
  partir de 1320 px (a barra lateral cobre) e perto do fim da página.
- Hero: saem os dois halos desfocados; o card não desliza mais sobre a faixa.

## 3. Detalhes
- Legendas de 10 px → 11 px; `text-wrap: pretty` nos parágrafos.
- Menu: ícone do "Ver Currículo" (não é download); item ativo do menu do
  celular sem borda lateral grossa.
- Gráfico de contribuições: sem `shadow-lg`; abre rolado nos meses recentes.
- Rodapé: sem "Todos os direitos reservados"; link para o código deste site;
  o mesmo rodapé nas páginas de estudo de caso.
- 404 com texto próprio (vale para endereço inexistente e projeto inexistente).
- Skeletons com cantos e estrutura dos cards novos, sem degradê.
- README.md deste repositório sem emojis e com os fatos atuais.

## Verificação
`npm test`, `npm run lint`, `npm run build`; navegador com os dados reais do
GitHub (as rotas `/api/*` do preview local respondem com os dados de produção via
interceptação no Playwright): desktop, celular, tema claro, modais. Revisão final
separada.
