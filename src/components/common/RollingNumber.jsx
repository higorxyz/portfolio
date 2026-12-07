import { rollingDigits } from '../../utils/loadingState';

const STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Número que rola dígito a dígito quando o valor muda (o do cache da última
 * visita vira o valor ao vivo). Cada coluna é uma fita de 0 a 9 deslocada
 * pelo dígito atual; a transição só existe com movimento liberado
 * (index.css, "Contador que rola"). O leitor de tela recebe o texto pronto.
 * @param {{ value: string }} props - número já formatado ("1.234")
 */
export const RollingNumber = ({ value }) => (
  <span className="roll-number">
    <span className="sr-only">{value}</span>
    <span className="roll-track" aria-hidden="true">
      {rollingDigits(value).map(({ key, char, digit }) =>
        digit === null ? (
          <span key={key} className="roll-static">{char}</span>
        ) : (
          <span key={key} className="roll-digit">
            <span className="roll-strip" style={{ '--d': digit }}>
              {STRIP.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        )
      )}
    </span>
  </span>
);
