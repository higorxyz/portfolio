// Descrições dos repositórios em português. No GitHub elas ficam em inglês
// (escolha do Higor); na versão em português do portfólio, a grade e o modal
// usam estas. Repositório sem entrada aqui mostra o texto do GitHub.
// Chave: nome do repositório em minúsculas.

export const REPO_DESCRIPTIONS_PT = {
  alertasp: 'Alertas de alagamento no trajeto diário, com um LLM que explica incidentes sem receber dados pessoais. ASP.NET Core 9.',
  telaviva: 'Filmes e séries com onde assistir no Brasil, acompanhamento de episódios e lista que funciona offline. Next.js + PostgreSQL.',
  fordcyber: 'Ford Vision: plataforma web e API com autenticação, autorização, auditoria e pipeline DevSecOps. Next.js + PostgreSQL.',
  ecotrack: 'Consumo de energia do condomínio em kWh e em reais, com demonstração sem cadastro. React, Firebase e Chart.js.',
  cleverbudget: 'API REST de finanças pessoais em ASP.NET Core 9, em camadas, com relatórios, metas, recorrência e backup.',
  portfolio: 'Meu portfólio: estudos de caso dos projetos, playground da CleverBudget API e visualizador de currículo. React + Vite.',
  reorbitaapi: 'REORBITA: API em ASP.NET Core para monitoramento preditivo de satélites e coordenação de reparos em órbita.',
  reorbitacyber: 'REORBITA: documentação de cybersecurity da API, com riscos, controles e resiliência operacional.',
  cervejariaapi: 'API REST em ASP.NET Core para o catálogo de uma cervejaria fictícia, com CRUD em memória e Swagger.',
  checkpoint01csharp: 'Calculadora de console em C# com as quatro operações básicas. Checkpoint 1, FIAP.',
  'checkpoint_06-ds': 'Clusterização com K-Means e DBSCAN no dataset Wholesale Customers (scikit-learn). Checkpoint 6 de Data Science, FIAP.',
  'cp5-datascience': 'Dataset de preços de imóveis (House Prices, Kaggle) do Checkpoint 5 de Data Science, FIAP.',
  'simulador-ocorrencias': 'Simulador de resposta a queimadas em Python, com fila, pilha e lista ligada. Global Solution de Dynamic Programming, FIAP.',
  'sprint03-dynamic': 'Controle de consumo de insumos com fila, pilha, busca binária, Merge Sort e Quick Sort em Python. Sprint 3, FIAP.',
  'sprint04-dynamic': 'Otimização do estoque de insumos de laboratório com programação dinâmica em Python. Sprint 4, FIAP.',
  'sql-analisespatologicas': 'Modelagem de banco de dados em PL/SQL para o desafio da DASA. Sprint 4 de Database Design, FIAP.',
  'nodered-weather': 'Dashboard no Node-RED com o clima de São Paulo e do Rio (OpenWeatherMap) e leitura de sensor ultrassônico via serial.',
  'projeto-gs---cauda': 'Protótipo em Arduino da cauda de um peixe-robô para coletar microplásticos no oceano. Global Solution, FIAP.',
  reactstart: 'Primeiros passos com React: componentes, páginas e rotas com React Router e Vite.',
  registradora: 'Caixa registradora de terminal em Python: produtos por código, total da compra e forma de pagamento.'
};

/** Descrição para o idioma da página: português quando houver, senão a do GitHub. */
export const repoDescription = (project, language) =>
  (language === 'pt' && REPO_DESCRIPTIONS_PT[(project.repoName || '').toLowerCase()]) ||
  project.description ||
  '';
