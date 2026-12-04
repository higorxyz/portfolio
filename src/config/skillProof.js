// "Na prática" (seção Habilidades): cada stack ligada aos estudos de caso em
// que foi usada. `mustMatch` são palavras que precisam constar na lista de
// tecnologias do estudo de caso (tests/skillProof.test.mjs), para não afirmar
// uma tecnologia num projeto que não a usa.

export const SKILL_PROOF = [
  {
    stack: { pt: '.NET, ASP.NET Core e EF Core', en: '.NET, ASP.NET Core and EF Core' },
    slugs: ['alertasp', 'cleverbudget'],
    mustMatch: ['.NET', 'ASP.NET Core', 'EF Core']
  },
  {
    stack: { pt: 'Next.js, TypeScript e PostgreSQL', en: 'Next.js, TypeScript and PostgreSQL' },
    slugs: ['telaviva', 'ford-vision'],
    mustMatch: ['Next.js', 'TypeScript', 'PostgreSQL']
  },
  {
    stack: { pt: 'Autenticação com JWT', en: 'JWT authentication' },
    slugs: ['ford-vision', 'cleverbudget'],
    mustMatch: ['JWT']
  },
  {
    stack: { pt: 'React, Firebase e Chart.js', en: 'React, Firebase and Chart.js' },
    slugs: ['ecotrack'],
    mustMatch: ['React', 'Firebase', 'Chart.js']
  },
  {
    stack: { pt: 'LLM com proteção de dados pessoais', en: 'LLMs with personal-data protection' },
    slugs: ['alertasp'],
    mustMatch: ['LLM']
  },
  {
    stack: { pt: 'Testes automatizados (xUnit)', en: 'Automated tests (xUnit)' },
    slugs: ['alertasp', 'cleverbudget'],
    mustMatch: ['xUnit']
  }
];
