import { useInView } from '../../hooks/useInView';
import { ScrambleText } from './ScrambleText';

/**
 * Cabeçalho "NN / Título" que se revela ao entrar na tela, em duas partes e
 * até 600 ms: o título sobe de trás de uma máscara e a linha (opcional) se
 * desenha. O número e o subtítulo ficam parados (o cabeçalho é visto seis ou
 * mais vezes por visita). Os estados escondidos só existem com a classe
 * `motion-ok` no <html> (ver index.css, "Revelação de cabeçalhos").
 */
export const RevealHeading = ({
  number,
  title,
  as = 'h2',
  className = '',
  numberClassName = '',
  titleClassName = '',
  subtitle,
  subtitleClassName = '',
  rule = false,
  children
}) => {
  const Tag = as;
  const [ref, inView] = useInView();

  return (
    <div ref={ref} className={`reveal ${inView ? 'is-in' : ''} ${className}`}>
      {/* O número é decorativo para leitor de tela (o título já diz a seção). */}
      <p className={numberClassName} aria-hidden="true">{number} /</p>
      <div className="reveal-mask">
        {/* Ao trocar de idioma, o título embaralha até o texto novo. */}
        <Tag className={titleClassName}>
          {typeof title === 'string' ? <ScrambleText text={title} /> : title}
        </Tag>
      </div>
      {rule && <div className="reveal-rule" aria-hidden="true" />}
      {subtitle && <p className={subtitleClassName}>{subtitle}</p>}
      {children}
    </div>
  );
};
