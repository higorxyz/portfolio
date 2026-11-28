import { useState, useEffect } from 'react';

// Compartilhado entre StatsSection e ContributionGraph: a promise fica em
// cache por username, então as duas seções disparam uma única requisição.
const cache = new Map();

const toDateKey = (date) => date.toISOString().split('T')[0];

const fetchFromEventsProxy = async () => {
  // Fallback: /api/github-events (servidor + cache na Vercel). Só cobre os
  // eventos públicos mais recentes, mas é melhor que um gráfico vazio.
  const response = await fetch('/api/github-events');
  if (!response.ok) return null;

  const { events } = await response.json();
  const map = new Map();
  events.forEach((event) => {
    const date = new Date(event.created_at);
    date.setHours(0, 0, 0, 0);
    const key = toDateKey(date);
    map.set(key, (map.get(key) || 0) + 1);
  });
  return map;
};

const fetchContributions = async (username) => {
  try {
    const response = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`
    );
    if (!response.ok) throw new Error(`Status ${response.status}`);

    const data = await response.json();
    const map = new Map();
    data.contributions.forEach(({ date, count }) => map.set(date, count));
    return map;
  } catch (error) {
    console.error('Erro ao buscar contribuições:', error);
    try {
      return await fetchFromEventsProxy();
    } catch (fallbackError) {
      console.error('Erro no fallback de contribuições:', fallbackError);
      return null;
    }
  }
};

const loadContributions = (username) => {
  if (!cache.has(username)) {
    cache.set(username, fetchContributions(username));
  }
  return cache.get(username);
};

/**
 * Retorna { map, total, loading }. `map` é Map<'YYYY-MM-DD', count>;
 * `total` soma só dias até hoje; ambos ficam null se a busca falhar.
 */
export const useContributions = (username = 'higorxyz') => {
  const [state, setState] = useState({ map: null, total: null, loading: true });

  useEffect(() => {
    let isMounted = true;

    loadContributions(username).then((map) => {
      if (!isMounted) return;
      if (!map) {
        setState({ map: null, total: null, loading: false });
        return;
      }
      const todayKey = toDateKey(new Date());
      let total = 0;
      map.forEach((count, key) => {
        if (key <= todayKey) total += count;
      });
      setState({ map, total, loading: false });
    });

    return () => {
      isMounted = false;
    };
  }, [username]);

  return state;
};
