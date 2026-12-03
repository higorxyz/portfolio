// Seções da home, na ordem da página: fonte única para o menu do topo, a
// barra lateral, o scroll-spy e o número "NN /" de cada cabeçalho.
export const SECTIONS = [
  { id: 'home', number: '00', navKey: 'nav.home' },
  { id: 'sobre', number: '01', navKey: 'nav.about' },
  { id: 'trajetoria', number: '02', navKey: 'nav.journey' },
  { id: 'projetos', number: '03', navKey: 'nav.projects' },
  { id: 'skills', number: '04', navKey: 'nav.skills' },
  { id: 'contato', number: '05', navKey: 'nav.contact' }
];

export const SECTION_IDS = SECTIONS.map((section) => section.id);

export const sectionNumber = (id) => SECTIONS.find((section) => section.id === id)?.number ?? '';
