function element(id) {
  const node = document.getElementById('naviox-vue-' + id);
  if (!node) throw new Error(`Missing Playground element: naviox-vue-${id}`);
  return node;
}

const projects = [
  ['luna', 'Luna', 'Orbital interfaces', 'Graphics', 'Lu'],
  ['sekai64', 'Sekai64', 'Real-time GPU rendering', 'Graphics', 'Sk'],
  ['anyo', 'Anyo', 'Declarative JSON worlds', 'Graphics', 'An'],
  ['grapheox', 'Grapheox', 'Scientific visualization', 'Developer tools', 'Gr'],
  ['tessiox', 'Tessiox', 'Data-driven identity tiles', 'Developer tools', 'Te'],
  ['yuirinx', 'Yuirinx', 'Synchronous syntax highlighting', 'Developer tools', 'Yu'],
  ['kineox', 'Kineox', 'Cinematic video presentation', 'Media', 'Ki'],
  ['solis', 'Solis', 'Solar-aware application lighting', 'Science', 'So'],
  ['qrypt', 'Qrypt', 'QR code generation and decoding', 'Developer tools', 'Qr'],
  ['omnimatrix', 'OmniMatrix', 'Circular optical data transfer', 'Science', 'Om'],
];

export function run({ module }) {
  const events = new AbortController();
  const catalog = projects.map(([id, title, description, group, symbol]) => ({
    id, title, description, group, keywords: [symbol, group],
    closeOnExecute: false,
    perform: () => { element('status').textContent = `Opened ${title} in this local demonstration.`; },
  }));
  catalog.push(
    { id: 'settings', title: 'Workspace settings', description: 'Nested commands', group: 'Actions' },
    { id: 'settings-reset', parentId: 'settings', title: 'Restore workspace', description: 'A local action', closeOnExecute: false, perform: () => { element('status').textContent = 'Workspace restored.'; } },
    { id: 'settings-about', parentId: 'settings', title: 'About Naviox', description: 'Core version alpha.7', closeOnExecute: false, perform: () => { element('status').textContent = 'Naviox command engine is active.'; } },
  );
  const groups = [...new Set(catalog.map((item) => item.group).filter(Boolean))].map((id) => ({ id, title: id }));
  const memory = new Map();
  const nav = module.createNaviox(catalog, {
    groups, groupResults: true, maxResults: 50, loop: true,
    preferences: { storage: { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) }, key: 'studio', prioritizeOnEmptyQuery: true },
  });
  const input = element('query');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', 'naviox-vue-results');
  input.setAttribute('aria-expanded', 'true');
  element('results').setAttribute('role', 'listbox');

  function render(state) {
    const list = element('results');
    list.replaceChildren();
    if (input.value !== state.query) input.value = state.query;
    const active = state.results.find((item) => item.id === state.activeId);
    for (const item of state.results) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'result';
      row.id = 'naviox-vue-result-' + item.id;
      row.dataset.commandId = item.id;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(item.id === state.activeId));
      const icon = document.createElement('span');
      icon.className = 'result-icon';
      icon.textContent = item.title.slice(0, 2);
      const copy = document.createElement('span');
      copy.className = 'result-copy';
      const title = document.createElement('strong');
      title.textContent = item.title;
      const description = document.createElement('small');
      description.textContent = item.description || item.group || 'Command';
      copy.append(title, description);
      row.append(icon, copy);
      if (state.favoriteIds.includes(item.id)) row.append('★');
      list.append(row);
    }
    if (!state.results.length) list.textContent = 'No matching commands.';
    if (active) input.setAttribute('aria-activedescendant', 'naviox-vue-result-' + active.id);
    else input.removeAttribute('aria-activedescendant');
    element('symbol').textContent = active?.title.slice(0, 2) || 'Nx';
    element('title').textContent = active?.title || 'No selection';
    element('description').textContent = active?.description || 'Search for an application or action.';
    element('count').textContent = `${state.totalResults} matches`;
    element('page').textContent = state.breadcrumbs.map((item) => item.title).join(' / ') || 'Root';
    element('execution').textContent = state.execution.status;
    element('favorites').textContent = String(state.favoriteIds.length);
    element('activate').disabled = !active;
    element('favorite').disabled = !active;
    element('back').disabled = state.pageStack.length === 0;
  }
  const unsubscribe = nav.subscribe(render);
  nav.open();
  render(nav.getState());
  input.addEventListener('input', () => nav.setQuery(input.value), { signal: events.signal });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      nav.move(event.key === 'ArrowDown' ? 1 : -1);
      document.getElementById('naviox-vue-result-' + nav.getState().activeId)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      nav.activate();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (!nav.back()) nav.setQuery('');
    }
  }, { signal: events.signal });
  element('results').addEventListener('click', (event) => {
    const button = event.target.closest('[data-command-id]');
    if (button) { nav.setActive(button.dataset.commandId); input.focus(); }
  }, { signal: events.signal });
  element('activate').addEventListener('click', () => nav.activate(), { signal: events.signal });
  element('favorite').addEventListener('click', () => {
    const id = nav.getState().activeId;
    if (id) nav.toggleFavorite(id);
  }, { signal: events.signal });
  element('back').addEventListener('click', () => nav.back(), { signal: events.signal });
  return () => { events.abort(); unsubscribe(); nav.destroy(); };
}
