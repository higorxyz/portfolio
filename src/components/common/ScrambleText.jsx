import { useScrambledText } from '../../hooks/useScrambledText';

/**
 * Texto que embaralha ao trocar de idioma. Durante a troca, o leitor de tela
 * lê só o texto final (os símbolos ficam aria-hidden); fora dela, é texto comum.
 */
export const ScrambleText = ({ text }) => {
  const { text: shown, scrambling } = useScrambledText(text);
  if (!scrambling) return text;
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{text}</span>
    </>
  );
};
