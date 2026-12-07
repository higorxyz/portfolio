import { useCallback, useState } from 'react';
import { Send } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { useLanguage } from '../../hooks/useLanguage';
import { sendEmail } from '../../config';
import { SectionHeader } from '../common/SectionHeader';
import { button } from '../ui/buttons';
import { CopyButton } from '../common/CopyButton';

const INITIAL_FORM = { name: '', email: '', message: '' };
const EMAIL = 'dev.higorxyz@gmail.com';

const fieldClass =
  'w-full rounded-lg border border-line-strong bg-bg-primary px-3.5 py-2.5 text-sm sm:text-base text-text-primary transition-colors focus:outline-none focus:border-accent-trace';
const labelClass = 'block font-mono text-xs uppercase tracking-wider text-text-secondary mb-2';

export const ContactSection = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formStatus, setFormStatus] = useState('');

  const handleFormChange = useCallback((event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Voltar a digitar depois de um erro limpa o aviso.
    setFormStatus((status) => (status === 'error' ? '' : status));
  }, []);

  const handleFormSubmit = useCallback(async (event) => {
    event.preventDefault();
    setFormStatus('sending');
    try {
      // Os campos se chamam name/email/message: é o que o template do EmailJS espera.
      await sendEmail(emailjs, event.target);
      setFormStatus('success');
      setFormData(INITIAL_FORM);
      setTimeout(() => setFormStatus(''), 5000);
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      // O erro fica até a pessoa voltar a digitar: ele traz o email como saída.
      setFormStatus('error');
    }
  }, []);

  const info = [
    {
      label: t('contact.email'),
      value: (
        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <a href={`mailto:${EMAIL}`} className="text-accent-trace-text hover:underline underline-offset-2">
            {EMAIL}
          </a>
          <CopyButton text={EMAIL} label={t('contact.copy')} doneLabel={t('contact.copied')} fallbackHref={`mailto:${EMAIL}`} />
        </span>
      )
    },
    { label: t('contact.location'), value: t('contact.locationValue') },
    { label: t('contact.availability'), value: t('contact.availabilityValue') }
  ];

  return (
    <section id="contato" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="contato" title={t('contact.title')} subtitle={t('contact.subtitle')} />

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-16 items-start">
          <form onSubmit={handleFormSubmit} className="border border-line bg-bg-surface rounded-lg p-5 sm:p-6 space-y-5">
            <div>
              <label htmlFor="name" className={labelClass}>{t('contact.form.name')}</label>
              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                value={formData.name}
                onChange={handleFormChange}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>{t('contact.form.email')}</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleFormChange}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="message" className={labelClass}>{t('contact.form.message')}</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleFormChange}
                rows="5"
                required
                className={`${fieldClass} resize-y min-h-32`}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="submit"
                disabled={formStatus === 'sending'}
                className={button('primary')}
              >
                {formStatus === 'sending' ? (
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                ) : (
                  <Send size={16} aria-hidden="true" />
                )}
                {formStatus === 'sending' ? t('contact.form.sending') : t('contact.form.send')}
              </button>

              <p role="status" aria-live="polite" className="font-mono text-xs sm:text-sm">
                {formStatus === 'success' && (
                  <span className="text-accent-trace-text">{t('contact.form.success')}</span>
                )}
                {formStatus === 'error' && (
                  <span className="text-accent-signal-text">
                    {t('contact.form.error')}{' '}
                    <a href={`mailto:${EMAIL}`} className="underline underline-offset-2">{EMAIL}</a>.
                  </span>
                )}
              </p>
            </div>
          </form>

          <dl className="border-t border-line">
            {info.map(({ label, value }) => (
              <div key={label} className="py-5 border-b border-line">
                <dt className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-1.5">{label}</dt>
                <dd className="text-text-primary text-sm sm:text-base">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};
