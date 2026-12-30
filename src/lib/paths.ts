import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const home = import.meta.env.BASE_URL;
export const projectUrl = (id: string) => home + 'work/' + id + '/';

// Keep optional downloads and images out of the HTML until their files exist.
export function publicFile(path: string) {
  if (!path || path.startsWith('/') || path.includes('..') || path.includes('\\')) return;
  if (existsSync(join(process.cwd(), 'public', path))) return home + path;
}
