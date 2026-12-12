(() => {
  const code = document.querySelector('#editor');
  const result = document.querySelector('#stdout');
  const run = document.querySelector('#run');
  const restore = document.querySelector('#restore');
  const status = document.querySelector('#run-status');
  const sample = code.value;
  let worker, timeout;
  function done(text, state) {
    clearTimeout(timeout);
    worker?.terminate();
    worker = null;
    status.textContent = state;
    result.textContent = text;
    run.textContent = 'Run Python';
    run.removeAttribute('aria-busy');
  }
  restore.onclick = () => {
    code.value = sample;
    code.scrollTop = 0;
    done('Predict which batch size will pass, then run the code.', 'Ready');
  };
  run.onclick = () => {
    if (worker) return done('Run stopped. You can edit the code and try again.', 'Stopped');
    run.textContent = 'Stop';
    run.setAttribute('aria-busy','true');
    result.textContent = 'Starting MicroPython in your browser…';
    status.textContent = 'Running';
    try {
      worker = new Worker('python/worker.mjs', {type:'module'});
      worker.onmessage = ({data}) => done(data.text, data.failed ? 'Check your code' : 'Finished');
      worker.onerror = () => done('Unable to start Python. Reload the page or use the downloadable example below.', 'Unavailable');
      timeout = setTimeout(() => done('Stopped after 12 seconds. Check for an infinite loop or a slow connection.', 'Stopped'), 12000);
      worker.postMessage(code.value);
    } catch (err) {done(String(err),'Unavailable');}
  };
  code.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key==='Enter') {e.preventDefault();run.click();}
  });
  const copy = document.querySelector('#copy-api');
  copy.onclick = async () => {
    const snippet = document.querySelector('#api-code');
    try {
      await navigator.clipboard.writeText(snippet.textContent);
      copy.textContent='Copied';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(snippet);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent='Selected for copying';
    }
    setTimeout(()=>copy.textContent='Copy Python',2500);
  };
})();

// Show the full feasible interval, independent of the loop’s search strategy.
const memory = document.querySelector('#memory');
function showLimits() {
  const max = Math.floor(Number(memory.value) / 0.8);
  document.querySelector('#memory-value').textContent = memory.value + ' MB';
  document.querySelector('#max-rows').textContent = max;
  document.querySelector('#memory-bar').style.width = max / 10 + '%';
  const status = document.querySelector('.range-status');
  status.classList.toggle('fail',max<400);
  status.textContent = max<400 ? 'No overlap. You need at least 400 rows but can fit only '+max+'.'
    : max===400 ? 'Only a batch of 400 rows satisfies both limits.'
    : 'Any batch from 400 to '+max+' rows satisfies both limits.';
}
memory.addEventListener('input', showLimits);
showLimits();

const mode = document.querySelector('#mode');
const snippet = document.querySelector('#api-code');
const standard = snippet.textContent;
const note = document.querySelector('#mode-note');
mode.addEventListener('change', () => {
  const fixed = mode.value === 'high';
  snippet.textContent = fixed ? standard.slice(0, standard.indexOf('    tools=')) +
    '    reasoning={"effort": "high"},\n' + standard.slice(standard.indexOf(')\nprint(response.id')) : standard;
  note.textContent = fixed
    ? 'High effort encourages more reasoning tokens. This version omits the persistent deadline and its clock. High effort can still use tools.'
    : 'Persistence uses the hosted clock and a 24-hour deadline. The request leaves effort unset.';
});
