import { useEffect, useState } from 'react';
import { Rocket, Mail, Github, Linkedin, Instagram } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useParallax } from '../../hooks/useParallax';
import { sectionNumber } from '../../config/sections';
import { formatLocalTime } from '../../utils/motion';
import { withSemester } from '../../utils/semester';
import { BuildLogCard } from './BuildLogCard';

// Faixa de tecnologias no pé do hero (mesma stack do currículo). É
// decorativa: a lista completa está na seção de Habilidades.
const STACK = [
  'Python', 'C#', 'TypeScript', 'JavaScript', 'SQL', 'ASP.NET Core', '.NET', 'Node.js',
  'React', 'Next.js', 'Vite', 'Tailwind CSS', 'PostgreSQL', 'MySQL', 'MongoDB',
  'Docker', 'Git', 'GitHub Actions', 'xUnit', 'Playwright'
];

const SOCIALS = [
  { href: 'https://github.com/higorxyz', label: 'GitHub', Icon: Github, external: true },
  { href: 'https://www.linkedin.com/in/higorbatista', label: 'LinkedIn', Icon: Linkedin, external: true },
  { href: 'https://www.instagram.com/higorxyz/', label: 'Instagram', Icon: Instagram, external: true },
  { href: 'mailto:dev.higorxyz@gmail.com', label: 'Email', Icon: Mail, external: false }
];

// Opções fixas fora do componente: useParallax as tem como dependência, e o
// relógio re-renderiza o hero a cada 30 s.
const GRID_PARALLAX = { mode: 'top', clamp: [-250, 250] };
const GLOW_PARALLAX = { mode: 'top', clamp: [-180, 180] };
const CARD_PARALLAX = { mode: 'top', clamp: [-150, 150] };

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

  // Parallax em camadas: o grid desliza a 35% da rolagem, a aura a 24% e o
  // card a 18%; o texto fica parado.
  const gridRef = useParallax(0.35, GRID_PARALLAX);
  const glowRef = useParallax(0.24, GLOW_PARALLAX);
  const cardRef = useParallax(0.18, CARD_PARALLAX);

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
      <div
        ref={glowRef}
        className="absolute top-1/4 -right-24 w-[420px] h-[420px] bg-accent-trace/12 rounded-full blur-3xl pointer-events-none will-change-transform"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-16 left-10 w-96 h-96 bg-accent-signal/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative flex-1 flex flex-col justify-center max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-bg-surface/70 px-3 py-1.5 text-xs sm:text-sm">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inline-flex w-full h-full rounded-full bg-accent-signal opacity-75 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-accent-signal" />
            </span>
            <span className="font-mono uppercase text-accent-signal-text">{t('hero.now')}:</span>
            <span className="text-text-primary">{withSemester(t('hero.nowText'), language)}</span>
          </p>
          <p className="hidden sm:block font-mono text-xs text-text-secondary">
            {t('hero.localTime')} · <time>{time}</time> BRT
          </p>
        </div>

        <p className="font-mono text-xs sm:text-sm text-accent-signal-text mb-3">
          {sectionNumber('home')} / {t('hero.eyebrow')}
        </p>
        <h1 className="font-display font-bold text-text-primary whitespace-nowrap leading-[0.95] tracking-tight text-[clamp(2.25rem,11.4vw,7.5rem)] sm:text-[clamp(2.4rem,9vw,7.5rem)] mb-6 sm:mb-8">
          {t('hero.headline')}
        </h1>

        <div className="grid lg:grid-cols-[1fr_0.95fr] gap-10 lg:gap-16 items-center">
          <div className="min-w-0">
            <p className="text-base sm:text-lg md:text-xl text-text-secondary mb-7 sm:mb-8 max-w-2xl leading-relaxed">
              {t('hero.description')}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mb-7 sm:mb-8">
              <button
                type="button"
                onClick={() => onNavigate('projetos')}
                className="w-full sm:w-auto px-6 py-3 rounded-lg bg-accent-signal text-on-accent font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Rocket size={18} /> {t('hero.viewProjects')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contato')}
                className="w-full sm:w-auto card-motion transform px-6 py-3 rounded-lg border border-line bg-transparent text-text-primary font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-bg-surface"
              >
                <Mail size={18} /> {t('hero.contact')}
              </button>
            </div>

            <div className="flex gap-3 sm:gap-4">
              {SOCIALS.map(({ href, label, Icon: SocialIcon, external }) => {
                const Icon = SocialIcon;
                return (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="card-motion transform w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-bg-surface border border-line flex items-center justify-center hover:border-accent-signal hover:-translate-y-1"
                >
                  <Icon size={20} className="sm:w-6 sm:h-6 text-text-primary" />
                </a>
                );
              })}
            </div>
          </div>

          <div ref={cardRef} className="relative min-w-0 will-change-transform">
            <BuildLogCard />
          </div>
        </div>

      </div>

      <div className="marquee relative border-y border-line bg-bg-surface/50 py-3" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {STACK.map((tech) => (
                <li key={tech} className="flex items-center font-mono text-xs sm:text-sm uppercase tracking-[0.15em] text-text-secondary">
                  <span className="px-5">{tech}</span>
                  <span className="text-accent-signal-text">·</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
};
