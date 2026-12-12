import { loadMicroPython } from './micropython.mjs';

// The parent creates a fresh worker for each run and can stop a runaway loop.
self.onmessage = async ({data}) => {
  let output = '';
  function write(line) {
    if (output.length < 8000) output += line + '\n';
  }
  try {
    const py = await loadMicroPython({
      url: new URL('./micropython.wasm', import.meta.url).href,
      stdout: write,
      stderr: write
    });
    py.runPython(data);
    self.postMessage({text: output ? output.slice(0,8000) : 'Finished. Use print() to see a result.'});
  } catch (error) {
    self.postMessage({text: output + String(error), failed: true});
  }
};
