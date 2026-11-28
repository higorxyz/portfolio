// Só linguagens que o GitHub pode reportar como "language" de um repo.
// Cada ícone do react-icons entra inteiro no bundle (alguns têm vários KB
// de path SVG), então a lista fica enxuta e o resto cai no fallback.
import {
  SiJavascript, SiTypescript, SiPython, SiCplusplus, SiC, SiPhp,
  SiKotlin, SiGo, SiRust, SiDart, SiHtml5, SiCss3, SiJupyter, SiGnubash
} from 'react-icons/si';
import { FaDatabase, FaCode, FaHashtag, FaJava } from 'react-icons/fa';
import { VscTerminalPowershell } from 'react-icons/vsc';

export const languageIcons = {
  JavaScript: SiJavascript,
  TypeScript: SiTypescript,
  Python: SiPython,
  Java: FaJava,
  'C++': SiCplusplus,
  'C#': FaHashtag,
  C: SiC,
  PHP: SiPhp,
  Kotlin: SiKotlin,
  Go: SiGo,
  Rust: SiRust,
  Dart: SiDart,
  HTML: SiHtml5,
  CSS: SiCss3,
  'Jupyter Notebook': SiJupyter,
  Shell: SiGnubash,
  PowerShell: VscTerminalPowershell,
  default: FaCode
};

export const getLanguageIcon = (language) => {
  if (!language) return languageIcons.default;
  if (languageIcons[language]) return languageIcons[language];

  const lower = language.toLowerCase();
  if (lower.includes('sql')) return FaDatabase;
  if (lower.includes('notebook')) return SiJupyter;
  if (lower.includes('shell') || lower === 'bash') return SiGnubash;

  return languageIcons.default;
};
