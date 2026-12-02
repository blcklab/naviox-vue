function element(id) {
  const node = document.getElementById('naviox-vue-' + id);
  if (!node) throw new Error(`Missing Playground element: naviox-vue-${id}`);
  return node;
}

export function run({ module }) {
  const events = new AbortController();
  const nav = module.createNaviox([
    {
      id: 'analyze', title: 'Analyze workspace', closeOnExecute: false,
      async perform({ signal, reportProgress }) {
        const steps = ['Index files', 'Resolve modules', 'Check references', 'Prepare summary'];
        for (let index = 0; index < steps.length; index++) {
          if (signal.aborted) return;
          reportProgress({ message: steps[index], current: index, total: steps.length });
          await new Promise((resolve) => {
            const timer = setTimeout(done, 500);
            function done() { clearTimeout(timer); signal.removeEventListener('abort', done); resolve(); }
            signal.addEventListener('abort', done, { once: true });
          });
        }
        if (signal.aborted) return;
        reportProgress({ message: 'Complete', current: steps.length, total: steps.length });
        return '4 checks';
      },
    },
  ]);
  const unsubscribe = nav.subscribe((state) => {
    const execution = state.execution;
    const progress = execution.progress;
    element('state').textContent = execution.status;
    element('progress-label').textContent = progress?.message || execution.status;
    element('progress').value = progress?.total > 0 ? 100 * progress.current / progress.total : execution.status === 'success' ? 100 : 0;
    element('snapshot').textContent = JSON.stringify(execution, null, 2);
    element('execute').disabled = execution.status === 'running';
  });
  nav.open();
  element('execute').addEventListener('click', async () => {
    element('result').textContent = '—';
    const result = await nav.execute('analyze');
    if (!events.signal.aborted) element('result').textContent = result.status === 'success' ? String(result.value) : result.status;
  }, { signal: events.signal });
  element('cancel').addEventListener('click', () => nav.cancelExecution(), { signal: events.signal });
  return () => { events.abort(); unsubscribe(); nav.destroy(); };
}
