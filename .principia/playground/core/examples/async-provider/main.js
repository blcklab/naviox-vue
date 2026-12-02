function element(id) {
  const node = document.getElementById('naviox-vue-' + id);
  if (!node) throw new Error(`Missing Playground element: naviox-vue-${id}`);
  return node;
}

export function run({ module }) {
  const events = new AbortController();
  const topics = ['Lunar atlas', 'Lunar phases', 'Solar position', 'Shader pipeline', 'Shader material', 'World runtime', 'Avatar animation', 'Optical codes'];
  let aborted = 0;
  const nav = module.createNaviox([], {
    providers: {
      debounceMs: 150,
      initial: [{
        id: 'catalog',
        search({ query, signal }) {
          return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
              signal.removeEventListener('abort', cancel);
              const items = topics.filter((title) => title.toLowerCase().includes(query.toLowerCase())).map((title) => ({ id: title.toLowerCase().replaceAll(' ', '-'), title }));
              resolve({ items, nextCursor: null });
            }, Number(element('delay').value));
            function cancel() {
              clearTimeout(timer);
              aborted++;
              element('aborted').textContent = String(aborted);
              reject(new DOMException('Search cancelled', 'AbortError'));
            }
            if (signal.aborted) cancel();
            else signal.addEventListener('abort', cancel, { once: true });
          });
        },
      }],
    },
  });
  function render(state) {
    element('provider').textContent = state.providers.catalog?.status || 'idle';
    element('count').textContent = String(state.totalResults);
    element('results').replaceChildren(...state.results.map((item) => {
      const row = document.createElement('p');
      row.textContent = item.title;
      return row;
    }));
    element('snapshot').textContent = JSON.stringify(state.providers, null, 2);
    element('status').textContent = state.providersLoading ? 'Searching local catalog…' : 'Ready';
  }
  const unsubscribe = nav.subscribe(render);
  nav.open();
  render(nav.getState());
  element('query').addEventListener('input', () => nav.setQuery(element('query').value), { signal: events.signal });
  element('refresh').addEventListener('click', () => { void nav.refreshProviders(); }, { signal: events.signal });
  return () => { events.abort(); unsubscribe(); nav.destroy(); };
}
