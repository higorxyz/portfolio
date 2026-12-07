export const GITHUB_USERNAME = 'higorxyz';

// Um PDF por idioma. Trocar o toggle PT/EN troca automaticamente qual
// arquivo o botão de CV abre/baixa (ver openCV em App.jsx e CVPreviewModal).
export const CV_FILES = {
  pt: {
    path: '/cv/curriculo-higor-batista-pt.pdf',
    fileName: 'Curriculo-Higor-Batista.pdf'
  },
  en: {
    path: '/cv/higor-batista-resume-en.pdf',
    fileName: 'Higor-Batista-Resume.pdf'
  }
};

// Fundo de cada tema: também é a cor da barra do navegador no celular
// (meta theme-color, atualizada pelo ThemeContext e pelo script do index.html).
// Precisa bater com --bg-primary-value em theme.css (há teste).
export const THEME_COLORS = {
  dark: '#0b1420',
  light: '#f2f5f9'
};

// Título da home. Precisa ser igual ao <title> do index.html (há teste):
// a home o reaplica ao montar, porque as páginas de projeto trocam o título.
export const SITE_TITLE = 'Higor Batista — Software Engineering Student';
