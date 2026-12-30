const TYPES: Record<string, string> = { pdf: 'application/pdf', zip: 'application/zip', jpg: 'image/jpeg', png: 'image/png' };

export function download(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: TYPES[name.split('.').pop()!] }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
