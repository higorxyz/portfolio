import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, KeyRound, RotateCcw, Send } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { createMockTransport } from './transport';
import { ENDPOINTS, GROUP_LABELS, exampleBodyText } from './endpoints';
import { buildCurl } from './curl';

const METHOD_STYLES = {
  GET: 'text-accent-trace-text border-accent-trace/50',
  POST: 'text-accent-signal-text border-accent-signal/50',
  // Texto no token do tema (contraste garantido nos dois temas); o vermelho
  // fica só na borda.
  DELETE: 'text-text-primary border-red-500/70'
};

const SHOWN_HEADERS = ['Location', 'WWW-Authenticate', 'Allow', 'Content-Type'];

const MethodBadge = ({ method }) => (
  <span className={`inline-block w-14 shrink-0 text-center px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold ${METHOD_STYLES[method] || ''}`}>
    {method}
  </span>
);

const fieldsFrom = (list = []) => Object.fromEntries(list.map(({ name, example }) => [name, example]));

/**
 * Playground da CleverBudget API: escolhe um endpoint, edita a requisição
 * e vê a resposta da simulação (transport.js). O token do login é guardado
 * e enviado nas rotas protegidas; "Resetar" volta ao estado inicial.
 */
export default function ApiPlayground() {
  const { t, language } = useLanguage();
  const transportRef = useRef(null);
  if (!transportRef.current) transportRef.current = createMockTransport();

  const [selectedId, setSelectedId] = useState(ENDPOINTS[0].id);
  const [pathParams, setPathParams] = useState({});
  const [query, setQuery] = useState({});
  const [bodyText, setBodyText] = useState('');
  const [token, setToken] = useState(null);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState({});
  const [copied, setCopied] = useState(false);

  const endpoint = ENDPOINTS.find((item) => item.id === selectedId);
  const steps = useMemo(() => ENDPOINTS.filter((item) => item.step).sort((a, b) => a.step - b.step), []);
  // Primeiro passo do roteiro ainda não concluído — destacado para guiar o visitante.
  const nextStep = steps.find((step) => !done[step.step])?.step;
  const groups = useMemo(
    () => Object.keys(GROUP_LABELS).map((group) => [group, ENDPOINTS.filter((item) => item.group === group)]),
    []
  );

  const select = useCallback((id) => {
    const next = ENDPOINTS.find((item) => item.id === id);
    setSelectedId(id);
    setPathParams(fieldsFrom(next.pathParams));
    setQuery(fieldsFrom(next.query));
    setBodyText(exampleBodyText(next));
    setCopied(false);
  }, []);

  // Preenche o primeiro endpoint ao montar.
  useEffect(() => {
    select(ENDPOINTS[0].id);
  }, [select]);

  const buildRequest = () => {
    const path = endpoint.path.replace(/\{(\w+)\}/g, (_, name) => encodeURIComponent(pathParams[name] ?? ''));
    const headers = {};
    if (endpoint.auth && token) headers.Authorization = `Bearer ${token}`;
    const hasBody = endpoint.method === 'POST';
    if (hasBody) headers['Content-Type'] = 'application/json';
    const filteredQuery = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ''));
    return { method: endpoint.method, path, query: filteredQuery, headers, body: hasBody ? bodyText : undefined };
  };

  const send = async () => {
    if (loading) return;
    setLoading(true);
    setCopied(false);
    const request = buildRequest();
    try {
      const result = await transportRef.current.send(request);
      setResponse({ ...result, method: request.method, path: request.path });
      if (endpoint.id === 'login' && result.status === 200) setToken(result.body.token);
      if (endpoint.step && result.status >= 200 && result.status < 300) {
        setDone((previous) => ({ ...previous, [endpoint.step]: true }));
      }
    } catch (error) {
      // Erro da própria simulação (não da API): mostra um aviso em vez de
      // deixar o botão preso em "Enviando…".
      console.error('Playground: erro na simulação', error);
      setResponse({ failed: true, method: request.method, path: request.path });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    transportRef.current.reset();
    setToken(null);
    setResponse(null);
    setDone({});
    select(selectedId);
  };

  const copyCurl = async () => {
    try {
      await navigator.clipboard.writeText(buildCurl(buildRequest()));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const statusClass = response
    ? response.status < 300
      ? 'bg-accent-trace/15 text-accent-trace-text border-accent-trace/50'
      : 'bg-accent-signal/15 text-accent-signal-text border-accent-signal/50'
    : '';

  const shownHeaders = response
    ? SHOWN_HEADERS.filter((name) => response.headers[name]).map((name) => [name, response.headers[name]])
    : [];

  return (
    <section className="border border-line rounded-lg bg-bg-surface overflow-hidden" aria-label="CleverBudget API playground">
      {/* Selo de simulação + reset */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 border-b border-line">
        <span className="px-2 py-0.5 rounded border border-accent-signal/60 font-mono text-[11px] font-bold text-accent-signal-text">
          {t('playground.badge')}
        </span>
        <p className="text-xs text-text-secondary flex-1 min-w-[200px]">
          {t('playground.badgeText')}{' '}
          <a
            href="https://github.com/higorxyz/CleverBudget"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-accent-trace-text hover:underline"
          >
            {t('playground.viewCode')} <ExternalLink size={11} />
          </a>
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-line text-xs text-text-secondary hover:text-text-primary hover:border-accent-trace/60"
        >
          <RotateCcw size={13} /> {t('playground.reset')}
        </button>
      </div>

      {/* Roteiro guiado */}
      <div className="px-4 py-3 border-b border-line">
        <p className="font-mono text-[11px] uppercase tracking-wide text-text-secondary mb-2">{t('playground.steps')}</p>
        <ol className="flex flex-wrap gap-2">
          {steps.map((step) => {
            const isNext = step.step === nextStep;
            return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => select(step.id)}
                aria-current={selectedId === step.id ? 'step' : undefined}
                aria-description={isNext ? t('playground.nextStep') : undefined}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-colors ${
                  selectedId === step.id
                    ? 'border-accent-signal text-text-primary'
                    : isNext
                      ? 'border-accent-signal/60 border-dashed text-text-primary'
                      : 'border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {isNext && selectedId !== step.id && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-signal animate-pulse-signal" aria-hidden="true" />
                )}
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[11px] ${
                    done[step.step] ? 'bg-accent-trace text-bg-primary' : 'border border-line'
                  }`}
                  aria-hidden="true"
                >
                  {done[step.step] ? <Check size={12} /> : step.step}
                </span>
                {step.label[language]}
                {done[step.step] && <span className="sr-only">✓</span>}
              </button>
            </li>
            );
          })}
        </ol>
      </div>

      <div className="grid md:grid-cols-[230px_1fr]">
        {/* Lista de endpoints (md+) */}
        <nav aria-label={t('playground.endpoints')} className="hidden md:block border-r border-line p-3">
          {groups.map(([group, items]) => (
            <div key={group} className="mb-3 last:mb-0">
              <p className="font-mono text-[11px] uppercase tracking-wide text-text-secondary px-2 mb-1">
                {GROUP_LABELS[group][language]}
              </p>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => select(item.id)}
                      aria-current={selectedId === item.id ? 'true' : undefined}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-xs transition-colors ${
                        selectedId === item.id ? 'bg-bg-primary text-text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-bg-primary/60'
                      }`}
                    >
                      <MethodBadge method={item.method} />
                      <span className="truncate">{item.label[language]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="min-w-0 p-4 space-y-4">
          {/* Seletor no celular */}
          <label className="md:hidden block">
            <span className="block font-mono text-[11px] uppercase tracking-wide text-text-secondary mb-1">
              {t('playground.selectEndpoint')}
            </span>
            <select
              value={selectedId}
              onChange={(event) => select(event.target.value)}
              className="w-full rounded border border-line bg-bg-primary px-2 py-2 text-sm text-text-primary"
            >
              {ENDPOINTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.method} · {item.label[language]}
                </option>
              ))}
            </select>
          </label>

          {/* Requisição */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-text-secondary mb-2">{t('playground.request')}</p>
            <div className="flex items-center gap-2 min-w-0 rounded border border-line bg-bg-primary px-2 py-2">
              <MethodBadge method={endpoint.method} />
              <code className="font-mono text-xs sm:text-sm text-text-primary truncate">
                {endpoint.path.split(/(\{\w+\})/).map((part) => {
                  const param = /^\{(\w+)\}$/.exec(part);
                  if (!param) return part;
                  return (
                    <input
                      key={param[1]}
                      aria-label={param[1]}
                      value={pathParams[param[1]] ?? ''}
                      onChange={(event) => setPathParams({ ...pathParams, [param[1]]: event.target.value })}
                      className="w-12 mx-0.5 px-1 rounded border border-accent-signal/60 bg-bg-surface text-accent-signal-text text-center"
                    />
                  );
                })}
              </code>
            </div>
            <p className="text-xs text-text-secondary mt-2">{endpoint.description[language]}</p>
            <p className="flex items-center gap-1.5 text-[11px] font-mono mt-2 text-text-secondary">
              <KeyRound size={12} className={token && endpoint.auth ? 'text-accent-trace-text' : ''} />
              {!endpoint.auth
                ? t('playground.noAuth')
                : token
                  ? `${t('playground.tokenAttached')}: Bearer ${token.slice(0, 16)}…`
                  : t('playground.noToken')}
            </p>
          </div>

          {endpoint.query && (
            <fieldset>
              <legend className="font-mono text-[11px] uppercase tracking-wide text-text-secondary mb-2">{t('playground.query')}</legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {endpoint.query.map(({ name }) => (
                  <label key={name} className="block min-w-0">
                    <span className="block font-mono text-[11px] text-text-secondary mb-0.5">{name}</span>
                    <input
                      value={query[name] ?? ''}
                      onChange={(event) => setQuery({ ...query, [name]: event.target.value })}
                      className="w-full rounded border border-line bg-bg-primary px-2 py-1 font-mono text-xs text-text-primary"
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {endpoint.method === 'POST' && (
            <label className="block">
              <span className="flex justify-between font-mono text-[11px] uppercase tracking-wide text-text-secondary mb-1">
                {t('playground.body')}
                <span className="normal-case tracking-normal">{t('playground.shortcut')}</span>
              </span>
              <textarea
                value={bodyText}
                onChange={(event) => setBodyText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                    event.preventDefault();
                    send();
                  }
                }}
                rows={Math.min(10, Math.max(4, bodyText.split('\n').length + 1))}
                spellCheck={false}
                className="w-full rounded border border-line bg-bg-primary px-3 py-2 font-mono text-xs text-text-primary"
              />
            </label>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={send}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-signal text-on-accent font-semibold text-sm hover:opacity-90 disabled:opacity-60"
            >
              <Send size={15} /> {loading ? t('playground.sending') : t('playground.send')}
            </button>
            <button
              type="button"
              onClick={copyCurl}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-line text-sm text-text-primary hover:border-accent-trace/60"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? t('playground.copied') : t('playground.copyCurl')}
            </button>
          </div>

          {/* Resposta */}
          <div aria-busy={loading}>
            <p className="font-mono text-[11px] uppercase tracking-wide text-text-secondary mb-2">{t('playground.response')}</p>
            {!response ? (
              <p className="rounded border border-dashed border-line px-3 py-6 text-center text-xs text-text-secondary">
                {t('playground.responseEmpty')}
              </p>
            ) : response.failed ? (
              <p role="alert" className="rounded border border-accent-signal/50 px-3 py-4 text-xs text-accent-signal-text">
                {t('playground.error')}
              </p>
            ) : (
              <div className="rounded border border-line bg-bg-primary min-w-0">
                {/* Só a linha de status é anunciada; o JSON inteiro seria longo
                    demais para um leitor de tela ler a cada envio. */}
                <div aria-live="polite" className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-line font-mono text-xs">
                  <span className={`px-2 py-0.5 rounded border font-bold ${statusClass}`}>
                    {response.status} {response.statusText}
                  </span>
                  <span className="text-text-secondary">{response.durationMs} ms</span>
                  <span className="text-text-secondary truncate">
                    {response.method} {response.path}
                  </span>
                </div>
                {shownHeaders.length > 0 && (
                  <ul className="px-3 py-2 border-b border-line font-mono text-[11px] text-text-secondary space-y-0.5">
                    {shownHeaders.map(([name, value]) => (
                      <li key={name} className="break-all">
                        <span className="text-text-primary">{name}:</span> {value}
                      </li>
                    ))}
                  </ul>
                )}
                {response.body === null ? (
                  <p className="px-3 py-3 text-xs text-text-secondary">{t('playground.noBody')}</p>
                ) : (
                  <pre className="px-3 py-3 font-mono text-[11px] sm:text-xs leading-relaxed text-text-secondary overflow-auto max-h-96">
                    {JSON.stringify(response.body, null, 2)}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
