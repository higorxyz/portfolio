import { createRouter } from './mock/router.js';
import { createInitialState } from './mock/state.js';
import { STATUS_TEXT } from './mock/http.js';
import { registerAuthRoutes } from './mock/handlers/auth.js';
import { registerCategoryRoutes } from './mock/handlers/categories.js';
import { registerTransactionRoutes } from './mock/handlers/transactions.js';
import { registerReportRoutes } from './mock/handlers/reports.js';

// Ponto de troca entre simulação e API real.
//
// Contrato de qualquer transporte:
//   send({ method, path, query?, headers?, body? })
//     → Promise<{ status, statusText, headers, body, durationMs }>
//
// Hoje só existe o transporte simulado. Quando houver uma API hospedada,
// um createHttpTransport(baseUrl) com o mesmo contrato substitui este sem
// mudar a interface do playground.

const randomBetween = ([min, max]) => Math.round(min + Math.random() * (max - min));

export const createMockTransport = ({ now = () => new Date(), latency = [120, 300] } = {}) => {
  const router = createRouter();
  registerAuthRoutes(router);
  registerCategoryRoutes(router);
  registerTransactionRoutes(router);
  registerReportRoutes(router);

  let state = createInitialState(now());

  const send = async (request) => {
    const durationMs = randomBetween(latency);
    if (durationMs > 0) await new Promise((resolve) => setTimeout(resolve, durationMs));

    const result = router.handle(request, { state, now: now() });
    return {
      status: result.status,
      statusText: STATUS_TEXT[result.status] || '',
      headers: result.headers || {},
      body: result.body === undefined ? null : result.body,
      durationMs
    };
  };

  const reset = () => {
    state = createInitialState(now());
  };

  return { send, reset };
};
