# Visualizador do currículo — design curto

Data: 2026-11-28 · Status: aprovado pelo Higor ("pode fazer tudo")

## Intenção

O "Ver currículo" mostra o PDF como imagem: links mortos, texto que não se
copia, borrado em tela de alta densidade, pequeno ao abrir e, no celular,
baixa o arquivo sem aviso. O recrutador precisa conseguir clicar no e-mail,
LinkedIn e GitHub e copiar texto sem sair do site.

## Decidido pelo Higor

- Manter o modal com pdf.js (não abrir o PDF em outra aba).
- Fazer as cinco melhorias: links clicáveis, texto selecionável, nitidez,
  ajuste à largura e visualização no celular.
- O conteúdo do PDF (AlertaSP, TelaViva, link do "Portfólio Web") fica para
  quando houver o arquivo de origem — fora deste trabalho.

## Abordagens

- **A (escolhida):** camadas do próprio pdf.js por cima do canvas — `TextLayer`
  para o texto e `<a>` posicionados a partir das anotações `Link` do PDF.
  Nenhuma dependência nova; pdf.js já é carregado só ao abrir.
- B: `AnnotationLayer` completo do pdf.js — exige `linkService` e o CSS do
  visualizador inteiro para um PDF que só tem links. Descartado.
- C: abrir o PDF numa aba nova — o Higor quer manter no site.

## Design

- Links: só anotações `Link` com `url` de protocolo `http:`, `https:` ou
  `mailto:` (qualquer outro é ignorado — o PDF é dado, não confiança cega).
  Abrem em nova aba com `rel="noopener noreferrer"`; foco visível; rótulo
  acessível com o destino.
- Texto: `TextLayer` do pdf.js com as regras `.textLayer` copiadas do
  `pdf_viewer.css` (não o arquivo inteiro).
- Nitidez: canvas em `devicePixelRatio` (limite 3), tamanho CSS no da página.
- Escala: abre ajustada à largura do painel (entre 0,4 e 2); zoom manual
  continua; ao redimensionar a janela, reajusta enquanto o usuário não tiver
  dado zoom.
- Celular: o botão abre o modal (sem download direto); modal ocupa a tela
  inteira abaixo de `sm`.

## Fora do escopo

- Conteúdo do PDF; busca no texto; várias páginas com navegação (o layout já
  empilha páginas se o currículo crescer).
