export type PasswordJob = { op: 'protect' | 'unlock'; file: Blob; password: string };

/** qpdf arguments. `owner` is a throwaway second password that qpdf requires when encrypting. */
export const qpdfArgs = (op: PasswordJob['op'], password: string, owner: string) =>
  op === 'protect'
    ? ['--encrypt', `--user-password=${password}`, `--owner-password=${owner}`, '--bits=256', '--', 'input.pdf', 'output.pdf']
    : [`--password=${password}`, '--decrypt', 'input.pdf', 'output.pdf'];
