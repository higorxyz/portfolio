# Portfólio — Higor Batista

Portfólio pessoal em [higorxyz.vercel.app](https://higorxyz.vercel.app): estudos de caso dos
projetos, a trajetória profissional, os repositórios do GitHub ao vivo e o currículo em PDF
(PT e EN), num visual de "blueprint": fundo azul-escuro, JetBrains Mono, laranja e verde-água.

React 19 · Vite 7 · Tailwind CSS 4 · React Router 7 · Vercel

## O que tem no site

- **Estudos de caso** (`/projetos/:slug`) de AlertaSP, TelaViva, Ford Vision, CleverBudget e
  EcoTrack: problema, decisões técnicas, diagrama de arquitetura e aprendizados. Cada página
  ganha um HTML próprio no build, para a prévia de link (Open Graph) funcionar.
- **Playground da CleverBudget API**: os endpoints simulados no navegador, com JWT, validação
  e paginação, para testar sem backend.
- **Trajetória** com a linha que se desenha na rolagem, **barra lateral de seções** e um card
  "build-log" no topo que digita os papéis e anima um diagrama web → api → data.
- **Repositórios do GitHub ao vivo**, com busca, filtro por linguagem e tópico, modal de detalhes e o
  README de cada repositório.
- **Gráfico de contribuições** no formato do GitHub.
- **Visualizador de currículo** feito com pdf.js: texto selecionável, links clicáveis e zoom.
- **Formulário de contato** (EmailJS), tema claro e escuro, português e inglês.
- Respeita `prefers-reduced-motion`: com ele, as animações aparecem no estado final.

## Como os dados do GitHub chegam

O navegador não chama `api.github.com` direto: o limite é de 60 requisições por hora **por
IP**, e numa rede compartilhada (faculdade, empresa) todo mundo divide o mesmo IP. As funções
serverless em `api/` fazem o papel de proxy com cache na CDN da Vercel:

| Rota | O que faz | Cache |
|---|---|---|
| `GET /api/github-stats` | perfil e repositórios | 5 min (+1 min stale-while-revalidate) |
| `GET /api/github-readme?repo=nome` | README de um repositório | 10 min (+2 min) |
| `GET /api/github-events` | eventos públicos (reserva do gráfico de contribuições) | 5 min (+1 min) |

Com um `GITHUB_TOKEN` (opcional) o limite sobe para 5.000 por hora, sem o token ir para o
bundle do navegador. `npm run dev` não serve `/api`; para testar as funções localmente, use
`vercel dev`.

## Rodando localmente

```bash
git clone https://github.com/higorxyz/portfolio.git
cd portfolio
npm install
npm run dev      # front-end (sem /api)
npm test         # testes (node --test)
npm run lint
npm run build    # build + HTML das páginas de estudo de caso
```

Variáveis de ambiente (veja `.env.example`):

```bash
VITE_EMAILJS_SERVICE_ID=     # formulário de contato (client-side)
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
GITHUB_TOKEN=                # só nas funções de /api; opcional
GITHUB_USERNAME=higorxyz     # usado pelas funções de /api
```

## Estrutura

```
api/                      funções serverless (proxy e cache da API do GitHub)
cv/                       fontes LaTeX do currículo (PT e EN)
public/cv/                PDFs gerados a partir delas
scripts/                  HTML das páginas de estudo de caso, gerado no build
src/
  components/
    case-study/           diagrama de arquitetura, galeria de capturas
    common/               cabeçalho de seção, rodapé, texto que acende na rolagem
    modals/               projeto, README e currículo
    navigation/           menu, barra lateral de seções, tema e idioma
    sections/             hero, sobre, trajetória, projetos, habilidades, contato
  config/                 seções, trajetória, estudos de caso e traduções
  features/
    api-playground/       simulação da CleverBudget API
    cv-viewer/            layout e seleção de texto do PDF
  hooks/                  dados do GitHub, rolagem, modais, filtros
  utils/                  funções puras (movimento, semestre, repositórios)
  styles/                 tokens do tema (theme.css) e estilos globais
tests/                    testes das funções puras e do conteúdo
```

## Personalizando

- **Usuário do GitHub:** `GITHUB_USERNAME` em `src/config/constants.js` e a variável de
  ambiente usada por `api/`.
- **Cores:** os tokens ficam em `src/styles/theme.css` (`--color-accent-signal`, laranja,
  e `--color-accent-trace`, verde-água; fundo e texto mudam por tema).
- **Textos:** `src/config/translations.js`, com as mesmas chaves em `pt` e `en` (há teste
  para isso). Estudos de caso em `src/config/caseStudies.js` e `caseStudyContent.js`;
  trajetória em `src/config/timeline.js`.
- **Currículo:** editar `cv/*.tex`, gerar os PDFs e trocar os arquivos de `public/cv/`.

## Contato

[dev.higorxyz@gmail.com](mailto:dev.higorxyz@gmail.com) ·
[LinkedIn](https://www.linkedin.com/in/higorbatista) ·
[GitHub](https://github.com/higorxyz)
