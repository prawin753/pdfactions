import loadGhostscript from '@okathira/ghostpdl-wasm';
import wasmUrl from '@okathira/ghostpdl-wasm/gs.wasm?url';
import { gsArgs, type Level } from './ghostscript.ts';

self.onmessage = async (event: MessageEvent<{ file: File; level: Level }>) => {
  const { file, level } = event.data;
  try {
    const gs = await loadGhostscript({
      locateFile: () => wasmUrl,
      print: (line: string) => {
        const page = /^Page (\d+)/.exec(line);
        if (page) self.postMessage({ type: 'progress', page: Number(page[1]) });
      },
      printErr: (line: string) => console.warn(line),
    });
    gs.FS.writeFile('input.pdf', new Uint8Array(await file.arrayBuffer()));
    const status = gs.callMain(gsArgs(level));
    if (status !== 0) throw new Error(`Ghostscript exited with code ${status}`);
    const bytes = gs.FS.readFile('output.pdf');
    self.postMessage({ type: 'done', bytes }, { transfer: [bytes.buffer as ArrayBuffer] });
  } catch (error) {
    self.postMessage({ type: 'error', message: (error as Error).message });
  }
};
