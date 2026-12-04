import { useLanguage } from '../../hooks/useLanguage';
import { SectionHeader } from '../common/SectionHeader';
import { CodeHighlight } from './CodeHighlight';

export const AboutSection = ({ stats }) => {
  const { t } = useLanguage();
  const codeBlock = t('about.codeBlock').replace('{repos}', stats.publicRepos);

  return (
    <section id="sobre" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="sobre" title={t('about.title')} subtitle={t('about.subtitle')} />

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 items-start">
          <div className="space-y-4 sm:space-y-5 text-text-secondary text-sm sm:text-base leading-relaxed">
            <p>{t('about.card1.text')}</p>
            <p>{t('about.card2.text')}</p>
            <p>{t('about.card3.text')}</p>
          </div>

          <div className="rounded-lg overflow-hidden about-console">
            <div className="px-4 py-2.5 about-console-bar border-b border-line font-mono text-xs text-text-secondary">
              ~/higor/<span className="text-text-primary">about.js</span>
            </div>
            <pre className="p-4 sm:p-6 font-mono text-sm sm:text-base overflow-x-auto whitespace-pre-wrap about-console-code">
              <CodeHighlight code={codeBlock} />
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
