import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { isPaletteShortcut, OPEN_PALETTE_EVENT } from './commands';

// A paleta em si (busca, lista, ícones) só baixa na primeira vez que abre.
const CommandPalette = lazy(() =>
  import('./CommandPalette').then((module) => ({ default: module.CommandPalette }))
);

/**
 * Sempre montado (App): ouve Ctrl/⌘+K e o evento global de abrir a paleta
 * (botão do rodapé) e monta a paleta sob demanda. O mesmo atalho fecha.
 */
export const CommandPaletteHost = () => {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isPaletteShortcut(event)) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    const handleOpen = () => setOpen(true);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener(OPEN_PALETTE_EVENT, handleOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(OPEN_PALETTE_EVENT, handleOpen);
    };
  }, []);

  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <CommandPalette onClose={close} />
    </Suspense>
  );
};
