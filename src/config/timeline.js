// Trajetória da home (seção 02), do mais recente ao mais antigo.
// Fatos do currículo (cv/*.tex); módulo ESM puro, testado em
// tests/timeline.test.mjs. Todo texto visível é { pt, en }.

export const TIMELINE = [
  {
    id: 'audac-operator',
    kind: 'work',
    current: true,
    org: 'Audac TMKT',
    place: 'Poá, SP',
    role: { pt: 'Operador de Atendimento', en: 'Customer Support Operator' },
    period: { pt: 'Ago/2025 – presente', en: 'Aug/2025 – present' },
    text: {
      pt: 'Atendimento a lojistas da Vero, a rede de maquininhas e soluções de pagamento do Banrisul. No canal NPS/Fidelização, entro em contato por WhatsApp com lojistas que avaliaram o suporte negativamente, para entender a causa e reverter a experiência, e reporto à Vero/Banrisul os motivos e o que foi feito. Também apoio colegas que estão começando nos procedimentos do produto.',
      en: 'Support for Vero merchants, Banrisul’s card machine and payment network. On the NPS/Retention channel, I reach out via WhatsApp to merchants who gave support a negative rating, to understand the cause and turn the experience around, then report the reasons and the actions taken to Vero/Banrisul. I also help colleagues who are new to the product’s procedures.'
    }
  },
  {
    id: 'fiap',
    kind: 'study',
    current: true,
    org: 'FIAP',
    place: 'São Paulo, SP',
    role: { pt: 'Bacharelado em Engenharia de Software', en: 'Bachelor’s in Software Engineering' },
    period: { pt: '2024 – 2027', en: '2024 – 2027' },
    text: {
      pt: 'Bolsista ProUni integral, no {semester} semestre, com conclusão prevista para dezembro de 2027. Projetos da faculdade, como o AlertaSP (Global Solution 2026) e o Ford Vision (Sprint de Cybersecurity), viraram estudos de caso aqui no portfólio.',
      en: 'Full ProUni scholarship, {semester} semester, expected to graduate in December 2027. College projects such as AlertaSP (Global Solution 2026) and Ford Vision (Cybersecurity sprint) became case studies in this portfolio.'
    },
    links: [
      { slug: 'alertasp', label: 'AlertaSP' },
      { slug: 'ford-vision', label: 'Ford Vision' }
    ]
  },
  {
    id: 'audac-apprentice',
    kind: 'work',
    org: 'Audac TMKT',
    place: 'Poá, SP',
    role: { pt: 'Jovem Aprendiz', en: 'Apprentice' },
    period: { pt: 'Mai/2024 – Ago/2025', en: 'May/2024 – Aug/2025' },
    text: {
      pt: 'Comecei no atendimento receptivo a clientes da Compesa, a companhia de saneamento de Pernambuco. Quando o produto migrou para a Vero, passei ao contato ativo com lojistas para confirmar entregas, manutenções e alterações de domicílio bancário, e depois ao suporte técnico por telefone e WhatsApp. Fui efetivado em agosto de 2025.',
      en: 'I started on inbound support for Compesa, the water and sanitation utility of Pernambuco. When the product moved to Vero, I switched to outbound calls to merchants to confirm deliveries, maintenance and payout bank account changes, and then to technical support by phone and WhatsApp. I was hired full-time in August 2025.'
    }
  },
  {
    id: 'prime-printers',
    kind: 'work',
    org: 'Prime Printers',
    place: 'Suzano, SP',
    role: { pt: 'Estagiário de Manutenção', en: 'Maintenance Intern' },
    period: { pt: 'Fev/2024 – Abr/2024', en: 'Feb/2024 – Apr/2024' },
    text: {
      pt: 'Manutenção preventiva e corretiva de equipamentos de impressão de alta produção, com diagnóstico de falhas e suporte operacional.',
      en: 'Preventive and corrective maintenance on high-volume printing equipment, including fault diagnosis and operational support.'
    }
  }
];
