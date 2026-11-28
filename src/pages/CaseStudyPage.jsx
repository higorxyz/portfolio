import { lazy, Suspense, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Github, PlayCircle } from 'lucide-react';
// Imports diretos (não pelos index.js) — o NavigationBar importa do próprio
// index, e reexportá-lo para um chunk lazy cria dependência circular.
import { NavigationBar } from '../components/navigation/NavigationBar';
import { ScrollProgressBar } from '../components/common/ScrollProgressBar';
import { ArchitectureDiagram } from '../components/case-study/ArchitectureDiagram';
import { ScreenshotGallery } from '../components/case-study/ScreenshotGallery';
import { ApiSampleCard } from '../components/case-study/ApiSampleCard';
import { useLanguage } from '../hooks/useLanguage';
import { useCVPreview } from '../hooks/useCVPreview';
import { CASE_STUDIES } from '../config/caseStudies';
import { getFullCaseStudy } from '../config/caseStudyContent';
import NotFoundPage from './NotFoundPage';

// Só a página da CleverBudget baixa o playground (simulação + interface).
const ApiPlayground = lazy(() => import('../features/api-playground/ApiPlayground'));

const Section = ({ index, title, children }) => (
  <section className="py-10 sm:py-14 border-t border-line">
    <div className="grid md:grid-cols-[180px_1fr] gap-4 md:gap-10">
      <div>
        <p className="font-mono text-xs text-accent-signal-text mb-1">{index} /</p>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-text-primary">{title}</h2>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  </section>
);

export default function CaseStudyPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { openCV, cvPreview } = useCVPreview();
  const study = getFullCaseStudy(slug);

  useEffect(() => {
    if (!study) return undefined;
    const previous = document.title;
    document.title = `${study.title} — Higor Batista`;
    return () => {
      document.title = previous;
    };
  }, [study]);

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  }, [language]);

  if (!study) return <NotFoundPage />;

  const index = CASE_STUDIES.findIndex((item) => item.slug === study.slug);
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
  const hasScreens = study.screenshots.length > 0;

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <ScrollProgressBar />
      <NavigationBar
        activeSection="projetos"
        onNavigate={(section) => navigate(`/#${section}`)}
        onDownloadCV={openCV}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-16">
        <Link
          to="/#projetos"
          className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm text-text-secondary hover:text-text-primary transition-colors mb-8"
        >
          <ArrowLeft size={16} /> {t('case.back')}
        </Link>

        <header className="mb-10 sm:mb-14">
          <p className="font-mono text-xs sm:text-sm text-accent-trace-text mb-3">{study.context[language]}</p>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-bold leading-[1.05] mb-4 sm:mb-5">
            {study.title}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-text-secondary leading-relaxed max-w-3xl mb-6">
            {study.tagline[language]}
          </p>
          <ul className="flex flex-wrap gap-2 mb-7" aria-label="Stack">
            {study.tech.map((tech) => (
              <li
                key={tech}
                className="px-2.5 py-1 rounded border border-line font-mono text-xs text-accent-trace-text"
              >
                {tech}
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row gap-3">
            {study.demo && (
              <a
                href={study.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-accent-signal text-on-accent font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <ExternalLink size={16} /> {t('featured.viewLive')}
              </a>
            )}
            <a
              href={study.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-line bg-bg-surface font-semibold text-sm hover:border-accent-signal transition-colors"
            >
              <Github size={16} /> {t('featured.viewCode')}
            </a>
            {study.video && (
              <a
                href={study.video}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-line bg-bg-surface font-semibold text-sm hover:border-accent-signal transition-colors"
              >
                <PlayCircle size={16} /> {t('case.watchVideo')}
              </a>
            )}
          </div>
        </header>

        <div className={`mb-6 sm:mb-10 ${study.screensSecondary ? 'max-w-3xl' : ''}`}>
          {hasScreens ? (
            <ScreenshotGallery screenshots={study.screenshots} />
          ) : (
            <div>
              <p className="text-sm text-text-secondary mb-3">{t('case.noScreens')}</p>
              {study.playground ? (
                <Suspense fallback={<ApiSampleCard />}>
                  <ApiPlayground />
                </Suspense>
              ) : (
                <ApiSampleCard />
              )}
            </div>
          )}
        </div>

        <Section index="01" title={t('case.problem')}>
          <p className="text-text-secondary text-base sm:text-lg leading-relaxed max-w-3xl">
            {study.problem[language]}
          </p>
        </Section>

        <Section index="02" title={t('case.decisions')}>
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
            {study.decisions.map((decision) => (
              <article key={decision.title.en} className="border border-line rounded-lg bg-bg-surface p-4 sm:p-5">
                <h3 className="font-semibold text-text-primary mb-2">{decision.title[language]}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{decision.body[language]}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section index="03" title={t('case.architecture')}>
          <ArchitectureDiagram diagram={study.architecture} />
        </Section>

        <Section index="04" title={t('case.learnings')}>
          <ul className="space-y-3 max-w-3xl">
            {study.learnings.map((learning) => (
              <li key={learning.text.en} className="flex gap-3 text-text-secondary leading-relaxed">
                <span className="mt-2.5 w-1.5 h-1.5 shrink-0 rounded-full bg-accent-signal" aria-hidden="true" />
                <span>{learning.text[language]}</span>
              </li>
            ))}
          </ul>
        </Section>

        <nav className="border-t border-line pt-8 mt-4 flex justify-end" aria-label={t('case.next')}>
          <Link
            to={`/projetos/${next.slug}`}
            className="group text-right"
          >
            <span className="block font-mono text-xs text-text-secondary mb-1">{t('case.next')}</span>
            <span className="inline-flex items-center gap-2 text-lg sm:text-xl font-display font-bold text-text-primary group-hover:text-accent-trace-text transition-colors">
              {next.title} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </span>
          </Link>
        </nav>
      </main>

      <footer className="border-t border-line py-6 px-4 text-center text-text-secondary text-xs sm:text-sm">
        &copy; {new Date().getFullYear()} Higor Batista
      </footer>

      {cvPreview}
    </div>
  );
}
