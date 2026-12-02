function element(id) {
  const node = document.getElementById('naviox-vue-' + id);
  if (!node) throw new Error(`Missing Playground element: naviox-vue-${id}`);
  return node;
}

const groups = [
  { id: 'graphics', title: 'Graphics & worlds' },
  { id: 'tools', title: 'Developer tools' },
  { id: 'media', title: 'Media & science' },
];

function createItems(onActivate) {
  return [
    ['sekai64', 'Sekai64', 'WebGPU and WebGL2 rendering', 'graphics'],
    ['anyo', 'Anyo', 'Declarative JSON worlds', 'graphics'],
    ['luna', 'Luna', 'Orbital interfaces', 'graphics'],
    ['tessiox', 'Tessiox', 'Identity tile collections', 'tools'],
    ['grapheox', 'Grapheox', 'Scientific visualization', 'tools'],
    ['yuirinx', 'Yuirinx', 'Syntax highlighting', 'tools'],
    ['kineox', 'Kineox', 'Cinematic video', 'media'],
    ['solis', 'Solis', 'Solar-aware lighting', 'media'],
    ['qrypt', 'Qrypt', 'QR codes', 'tools'],
  ].map(([id, title, description, group]) => ({
    id, title, description, group,
    keywords: [group, description],
    closeOnExecute: false,
    perform: () => onActivate(title),
  }));
}

function createStudio(vue, adapter, initialMode = 'palette') {
  const { h, ref } = vue;
  const { NavioxPalette, NavioxMegaMenu, NavioxAutocomplete, navioxPrecisionFlavor } = adapter;
  return {
    setup() {
      const mode = ref(initialMode);
      const theme = ref('nocturne');
      const variant = ref('cinematic');
      const placement = ref('top');
      const lastAction = ref('Choose a project or command');
      const open = ref(false);
      const query = ref('');
      const items = createItems((title) => { lastAction.value = `Activated ${title}`; });
      const navigate = (item) => { lastAction.value = `Selected ${item.title}`; };
      const contextActions = (item) => [
        { id: 'inspect', title: 'Inspect project', group: 'Workspace', perform: () => { lastAction.value = `Inspecting ${item.title}`; } },
        { id: 'pin', title: 'Pin project', group: 'Workspace', perform: () => { lastAction.value = `Pinned ${item.title} for this session`; } },
      ];

      function select(label, model, values) {
        return h('label', [label, h('select', {
          value: model.value,
          onChange: (event) => { model.value = event.target.value; },
        }, values.map((value) => h('option', { value }, value)))]);
      }

      function content() {
        const common = { items, groups, theme: theme.value, navigate };
        if (mode.value === 'mega-menu') return h(NavioxMegaMenu, common);
        if (mode.value === 'autocomplete') return h(NavioxAutocomplete, {
          ...common, modelValue: query.value,
          'onUpdate:modelValue': (value) => { query.value = value; },
          placeholder: 'Find a BLCKLAB project…',
        });
        const precision = mode.value === 'precision';
        return h(NavioxPalette, {
          ...common,
          ...(precision ? navioxPrecisionFlavor : { variant: variant.value, searchPosition: placement.value, searchDivider: false, backdrop: 'dim' }),
          ...(precision ? { contextActions } : {}),
          modelValue: open.value,
          'onUpdate:modelValue': (value) => { open.value = value; },
          placeholder: 'Search projects and actions…',
        });
      }

      return () => h('section', { class: 'studio' }, [
        h('div', { class: 'controls' }, [
          select('Component', mode, ['palette', 'precision', 'mega-menu', 'autocomplete']),
          select('Theme', theme, ['nocturne', 'ink', 'sakura', 'system']),
          select('Palette variant', variant, ['cinematic', 'floating', 'minimal', 'compact', 'spotlight']),
          select('Search position', placement, ['top', 'bottom']),
        ]),
        h('div', { class: 'launch-panel' }, [
          h('small', 'BLCKLAB / WORKSPACE'),
          h('h2', 'Find anything. Go anywhere.'),
          h('p', 'Native Vue components powered by the Naviox core.'),
          ['palette', 'precision'].includes(mode.value)
            ? h('button', { class: 'primary', onClick: () => { open.value = true; } }, 'Open command palette · Ctrl / ⌘ K')
            : null,
          content(),
        ]),
        h('div', { class: 'panel' }, [h('small', 'LAST ACTION'), h('p', { class: 'status', 'aria-live': 'polite' }, lastAction.value)]),
      ]);
    },
  };
}

export function run({ module, imports }) {
  const vue = imports.vue;
  const app = vue.createApp(createStudio(vue, module, 'mega-menu'));
  app.mount(element('host'));
  element('status').textContent = 'Native Vue adapter mounted.';
  return () => app.unmount();
}
