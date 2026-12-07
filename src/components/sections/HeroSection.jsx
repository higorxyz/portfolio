import { Fragment, useEffect, useState } from 'react';
import { Mail, Github, Linkedin, Instagram, ArrowDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useParallax } from '../../hooks/useParallax';
import { sectionNumber } from '../../config/sections';
import { formatLocalTime } from '../../utils/motion';
import { withSemester } from '../../utils/semester';
import { BuildLogCard } from './BuildLogCard';
import { button } from '../ui/buttons';

const SOCIALS = [
  { href: 'https://github.com/higorxyz', label: 'GitHub', Icon: Github, external: true },
  { href: 'https://www.linkedin.com/in/higorbatista', label: 'LinkedIn', Icon: Linkedin, external: true },
  { href: 'https://www.instagram.com/higorxyz/', label: 'Instagram', Icon: Instagram, external: true },
  { href: 'mailto:dev.higorxyz@gmail.com', label: 'Email', Icon: Mail, external: false }
];

// Opções fixas fora do componente: useParallax as tem como dependência, e o
// relógio re-renderiza o hero a cada 30 s.
const GRID_PARALLAX = { mode: 'top', clamp: [-250, 250] };

/** Hora de São Paulo, atualizada a cada 30 s. */
const useSaoPauloTime = (language) => {
  const locale = language === 'en' ? 'en-US' : 'pt-BR';
  const [time, setTime] = useState(() => formatLocalTime(new Date(), locale));

  useEffect(() => {
    const tick = () => setTime(formatLocalTime(new Date(), locale));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [locale]);

  return time;
};

export const HeroSection = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const time = useSaoPauloTime(language);

  // Só o grid de fundo desliza (35% da rolagem); texto e card ficam parados.
  const gridRef = useParallax(0.35, GRID_PARALLAX);

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col pt-20 sm:pt-24 overflow-hidden"
    >
      <div
        ref={gridRef}
        className="absolute -top-48 -bottom-48 inset-x-0 bg-blueprint-grid pointer-events-none will-change-transform"
        aria-hidden="true"
      />

      <div className="relative flex-1 flex flex-col justify-center max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        {/* Uma linha só de status (antes: selo em pílula + relógio separado).
            hero-*: entrada ao abrir o site (index.css, "Entrada do hero"). */}
        <p className="hero-type flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs sm:text-sm text-text-secondary mb-6 sm:mb-8">
          <span className="hero-dot w-1.5 h-1.5 rounded-full bg-accent-signal" aria-hidden="true" />
          <span className="uppercase text-accent-signal-text">{t('hero.now')}:</span>
          <span className="text-text-primary">{withSemester(t('hero.nowText'), language)}</span>
          <span aria-hidden="true">·</span>
          <span>
            {t('hero.localTime')}, <time>{time}</time>
          </span>
        </p>

        <p className="hero-in font-mono text-xs sm:text-sm text-accent-signal-text mb-3" style={{ '--delay': '0.1s' }}>
          {sectionNumber('home')} / {t('hero.eyebrow')}
        </p>
        <h1 className="font-display font-bold text-text-primary whitespace-nowrap leading-[0.95] tracking-tight text-[clamp(2.25rem,11.4vw,7.5rem)] sm:text-[clamp(2.4rem,9vw,7.5rem)] mb-6 sm:mb-8">
          {/* Cada palavra sobe de trás da própria máscara, uma depois da outra.
              Chave pela posição: trocar de idioma só troca o texto. */}
          {t('hero.headline').split(' ').map((word, index) => (
            <Fragment key={index}>
              {index > 0 && ' '}
              <span className="hero-mask">
                <span className="hero-word" style={{ '--word': index }}>{word}</span>
              </span>
            </Fragment>
          ))}
        </h1>

        <div className="grid lg:grid-cols-[1fr_0.95fr] gap-10 lg:gap-16 items-center">
          <div className="min-w-0">
            <p className="hero-in hero-lcp text-base sm:text-lg md:text-xl text-text-secondary mb-7 sm:mb-8 max-w-2xl leading-relaxed">
              {t('hero.description')}
            </p>

            <div className="hero-in flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mb-7 sm:mb-8" style={{ '--delay': '0.45s' }}>
              <button
                type="button"
                onClick={() => onNavigate('projetos')}
                className={`w-full sm:w-auto ${button('primary')}`}
              >
                {t('hero.viewProjects')}
                <ArrowDown size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contato')}
                className={`w-full sm:w-auto ${button('secondary')}`}
              >
                <Mail size={16} aria-hidden="true" /> {t('hero.contact')}
              </button>
            </div>

            <div className="hero-in flex gap-3 sm:gap-4" style={{ '--delay': '0.5s' }}>
              {SOCIALS.map(({ href, label, Icon: SocialIcon, external }) => {
                const Icon = SocialIcon;
                return (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-bg-surface border border-line flex items-center justify-center hover:border-accent-signal transition-colors"
                >
                  <Icon size={20} className="sm:w-6 sm:h-6 text-text-primary" />
                </a>
                );
              })}
            </div>
          </div>

          <div className="hero-in relative min-w-0" style={{ '--delay': '0.55s' }}>
            <BuildLogCard />
          </div>
        </div>

      </div>
    </section>
  );
};
