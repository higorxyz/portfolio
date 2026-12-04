import { X } from 'lucide-react';

// Cabeçalho dos modais no formato do visualizador de currículo:
// "RÓTULO / Título" em mono e o botão de fechar à direita.
export const ModalHeader = ({ label, title, onClose, closeLabel, children }) => (
  <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-line bg-bg-surface">
    <h2 className="min-w-0 truncate font-mono text-sm sm:text-base font-medium text-text-primary">
      <span className="text-accent-signal-text">{label} / </span>
      {title}
    </h2>
    <div className="flex items-center gap-1 sm:gap-2 shrink-0">
      {children}
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={closeLabel}
        className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal"
      >
        <X size={18} />
      </button>
    </div>
  </header>
);
