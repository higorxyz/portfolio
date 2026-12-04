import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { SectionHeader } from '../common/SectionHeader';
import { textLink } from '../ui/buttons';
import { ABOUT_SNIPPET, tokenizeCSharp } from '../../config/aboutSnippet';

const TOKEN_CLASS = {
  comment: 'text-text-secondary italic',
  decision: 'text-accent-signal-text',
  sink: 'text-accent-trace-text',
  keyword: 'text-text-primary font-semibold',
  plain: 'text-text-primary'
};

// Em vez de um objeto "const developer = {…}" fictício, um trecho de código
// real: a matriz do AlertaSP que decide o que pode chegar à IA.
export const AboutSection = () => {
  const { t } = useLanguage();
  const fileName = ABOUT_SNIPPET.path.split('/').pop();

  return (
    <section id="sobre" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="sobre" title={t('about.title')} subtitle={t('about.subtitle')} />

        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-8 lg:gap-12 items-start">
          <div className="space-y-4 sm:space-y-5 text-text-secondary text-sm sm:text-base leading-relaxed">
            <p>{t('about.card1.text')}</p>
            <p>{t('about.card2.text')}</p>
            <p>{t('about.card3.text')}</p>
          </div>

          <figure className="min-w-0">
            <div className="rounded-lg overflow-hidden about-console">
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 about-console-bar border-b border-line font-mono text-xs text-text-secondary">
                <span className="truncate">
                  {ABOUT_SNIPPET.repo} / <span className="text-text-primary">{fileName}</span>
                </span>
                <span className="shrink-0">C#</span>
              </div>
              <pre className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                <code>
                  {ABOUT_SNIPPET.code.split('\n').map((line, index) => (
                    <span key={index} className="block">
                      {tokenizeCSharp(line).map((token, tokenIndex) => (
                        <span key={tokenIndex} className={TOKEN_CLASS[token.type]}>{token.text}</span>
                      ))}
                      {line === '' ? '\n' : null}
                    </span>
                  ))}
                </code>
              </pre>
            </div>
            <figcaption className="mt-3 text-sm text-text-secondary leading-relaxed">
              {t('about.snippetCaption')}
              <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                <Link to={`/projetos/${ABOUT_SNIPPET.slug}`} className={textLink(false)}>
                  {t('case.viewCaseStudy')} <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <a
                  href={`https://github.com/${ABOUT_SNIPPET.repo}/blob/HEAD/${ABOUT_SNIPPET.path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLink(true)}
                >
                  {t('about.snippetSource')} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};
