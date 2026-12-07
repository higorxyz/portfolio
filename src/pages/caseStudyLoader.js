// Carregamento da página de estudo de caso num módulo à parte: o App a usa
// com lazy(), e os cards da home a pré-carregam no hover/foco (e antes da
// transição de página) sem importar o App, o que criaria um ciclo.
export const loadCaseStudyPage = () => import('./CaseStudyPage');
