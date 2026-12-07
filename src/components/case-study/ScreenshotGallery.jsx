import { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import Portal from '../common/Portal';
import { useLanguage } from '../../hooks/useLanguage';
import { useModal } from '../../hooks/useModal';

const Lightbox = ({ shot, onClose }) => {
  const { t, language } = useLanguage();
  const { containerRef, requestClose } = useModal(true, onClose);

  return (
    <Portal>
      <div
        data-modal-backdrop
        className="fixed inset-0 z-[10000] bg-black/85 flex items-center justify-center p-3 sm:p-8 animate-fadeIn"
        onClick={requestClose}
      >
        <div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={shot.alt[language]}
          tabIndex={-1}
          className="relative max-w-full max-h-full outline-none"
          onClick={(event) => event.stopPropagation()}
        >
          <img
            src={shot.src}
            alt={shot.alt[language]}
            width={shot.width}
            height={shot.height}
            className="max-w-full max-h-[85vh] w-auto h-auto rounded-md border border-white/10"
          />
          <button
            type="button"
            onClick={requestClose}
            aria-label={t('case.closeImage')}
            className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-9 h-9 rounded-full bg-bg-surface border border-line text-text-primary flex items-center justify-center hover:border-accent-signal"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </Portal>
  );
};

const Shot = ({ shot, eager, onOpen, className = '', vt }) => {
  const { t, language } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => onOpen(shot)}
      data-vt={vt}
      aria-label={`${t('case.openImage')}: ${shot.alt[language]}`}
      className={`group block w-full overflow-hidden rounded-lg border border-line bg-bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal ${className}`}
    >
      <img
        src={shot.src}
        alt={shot.alt[language]}
        width={shot.width}
        height={shot.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </button>
  );
};

/**
 * Primeira captura desktop em destaque (carregada já), as demais desktop
 * abaixo e as de celular lado a lado. Clique abre em tamanho real.
 */
export const ScreenshotGallery = ({ screenshots }) => {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  const desktop = screenshots.filter((shot) => shot.device === 'desktop');
  const mobile = screenshots.filter((shot) => shot.device === 'mobile');
  const [main, ...restDesktop] = desktop;

  // Só uma captura desktop: as de celular ficam ao lado dela.
  if (restDesktop.length === 0) {
    return (
      <>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-[1fr_auto] items-start">
          {main && <Shot shot={main} eager onOpen={setOpen} vt="case-cover" />}
          {mobile.length > 0 && (
            <div className={`grid gap-3 sm:gap-4 ${mobile.length > 1 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-1'} md:w-[200px]`}>
              {mobile.map((shot) => (
                <Shot key={shot.src} shot={shot} onOpen={setOpen} className="rounded-xl" />
              ))}
            </div>
          )}
        </div>
        {open && <Lightbox shot={open} onClose={close} />}
      </>
    );
  }

  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        {main && <Shot shot={main} eager onOpen={setOpen} vt="case-cover" />}
        <div className="grid gap-4 sm:gap-6 md:grid-cols-[1fr_auto] items-start">
          <div className="space-y-4 sm:space-y-6">
            {restDesktop.map((shot) => (
              <Shot key={shot.src} shot={shot} onOpen={setOpen} />
            ))}
          </div>
          {mobile.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:w-[300px]">
              {mobile.map((shot) => (
                <Shot key={shot.src} shot={shot} onOpen={setOpen} className="rounded-xl" />
              ))}
            </div>
          )}
        </div>
      </div>

      {open && <Lightbox shot={open} onClose={close} />}
    </>
  );
};
