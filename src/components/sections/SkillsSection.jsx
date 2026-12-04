import { SectionHeader } from '../common/SectionHeader';
import { useLanguage } from '../../hooks/useLanguage';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { textLink } from '../ui/buttons';
import { SKILL_PROOF } from '../../config/skillProof';
import { getCaseStudy } from '../../config/caseStudies';

// Lista curada de propósito: mostra a stack técnica completa, não só as
// linguagens que aparecem nos repos do GitHub.
export const SkillsSection = () => {
  const { t, language } = useLanguage();

  const skillsData = [
    {
      title: t('skills.programming'),
      skills: [
        { name: 'Python', icon: 'python' },
        { name: 'C#', icon: 'cs' },
        { name: 'JavaScript', icon: 'js' },
        { name: 'TypeScript', icon: 'ts' },
        { name: 'SQL', mark: 'SQL' }
      ]
    },
    {
      title: t('skills.backend'),
      skills: [
        { name: 'ASP.NET Core', icon: 'dotnet' },
        { name: '.NET', icon: 'dotnet' },
        { name: 'Node.js', icon: 'nodejs' },
        { name: 'REST APIs', mark: 'API' },
        { name: 'Entity Framework Core', mark: 'EF' },
        { name: 'JWT', mark: 'JWT' }
      ]
    },
    {
      title: t('skills.frontend'),
      skills: [
        { name: 'React', icon: 'react' },
        { name: 'Next.js', icon: 'nextjs' },
        { name: 'Vite', icon: 'vite' },
        { name: 'Tailwind CSS', icon: 'tailwind' }
      ]
    },
    {
      title: t('skills.data'),
      skills: [
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'MySQL', icon: 'mysql' },
        { name: 'MongoDB', icon: 'mongodb' },
        { name: 'Machine Learning', mark: 'ML' },
        { name: 'Data Analysis', mark: 'DA' }
      ]
    },
    {
      title: t('skills.tools'),
      skills: [
        { name: 'Git', icon: 'git' },
        { name: 'GitHub', icon: 'github' },
        { name: 'Docker', icon: 'docker' }
      ]
    }
  ];

  return (
    <section id="skills" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="skills" title={t('skills.title')} subtitle={t('skills.subtitle')} />

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-16 items-start">
          <div className="border-t border-line">
            {skillsData.map(({ title, skills }, groupIndex) => (
              <div key={title} className="py-5 sm:py-6 border-b border-line">
                <div className="flex items-center gap-3 mb-4">
                  <span className="font-mono text-xs text-accent-trace-text">
                    0{groupIndex + 1}
                  </span>
                  <h3 className="font-mono text-sm sm:text-base font-semibold text-text-primary">{title}</h3>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 pl-8">
                  {skills.map((skill) => (
                    <span key={skill.name} className="group inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-trace opacity-60 group-hover:opacity-100" />
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:pt-5">
            <p className="font-mono text-xs text-accent-signal-text mb-3">{t('skills.proofLabel')}</p>
            <h3 className="text-2xl sm:text-3xl font-display font-bold leading-tight text-text-primary mb-4">
              {t('skills.proofTitle')}
            </h3>
            <p className="text-text-secondary text-sm sm:text-base leading-relaxed max-w-xl mb-6">
              {t('skills.noteText')}
            </p>
            {/* Prova concreta no lugar de um lema: cada stack leva aos projetos. */}
            <ul className="border-t border-line">
              {SKILL_PROOF.map((item) => (
                <li key={item.stack.en} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 border-b border-line">
                  <span className="text-sm sm:text-base text-text-primary">{item.stack[language]}</span>
                  <span className="flex flex-wrap gap-x-3 gap-y-1">
                    {item.slugs.map((slug) => (
                      <Link key={slug} to={`/projetos/${slug}`} className={textLink(true, 'text-xs sm:text-sm')}>
                        {getCaseStudy(slug).title.split(' — ')[0]} <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};