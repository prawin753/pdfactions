import createQpdf from '@neslinesli93/qpdf-wasm';
import wasmUrl from '@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url';
import { qpdfArgs, type PasswordJob } from './password.ts';

self.onmessage = async (event: MessageEvent<PasswordJob>) => {
  const { op, file, password } = event.data;
  try {
    let log = '';
    // This build of qpdf reports errors through console.error and ignores a printErr option.
    console.error = (...args: unknown[]) => { log += `${args.join(' ')}\n`; };
    const options = { locateFile: () => wasmUrl, noInitialRun: true };
    const qpdf = await createQpdf(options);
    const fs = qpdf.FS as unknown as { writeFile(path: string, data: Uint8Array): void; readFile(path: string): Uint8Array };
    fs.writeFile('input.pdf', new Uint8Array(await file.arrayBuffer()));
    const status = qpdf.callMain(qpdfArgs(op, password, crypto.randomUUID()));
    // 3 means qpdf succeeded but repaired something on the way.
    if (status !== 0 && status !== 3) throw new Error(log.includes('invalid password') ? 'invalid password' : log || `qpdf exited with ${status}`);
    const bytes = fs.readFile('output.pdf');
    self.postMessage({ type: 'done', bytes }, { transfer: [bytes.buffer as ArrayBuffer] });
  } catch (error) {
    self.postMessage({ type: 'error', message: (error as Error).message });
  }
};
